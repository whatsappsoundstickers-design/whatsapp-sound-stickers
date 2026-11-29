import { proto } from "@whiskeysockets/baileys";
import protobuf from "protobufjs";

/**
 * Encodes a WhatsApp Sound Sticker (`Message.audioStickerMessage`, field 134)
 * from already-uploaded `StickerMessage` and `AudioMessage` objects.
 *
 * `@whiskeysockets/baileys` ships an older WAProto that omits field 134 on
 * `Message` and fields 24..26 on `StickerMessage`, so we append those exact
 * protobuf wire fields directly on top of Baileys' `WAProto` encoders.
 */
export function encodeAudioStickerMessage({ stickerMessage, audioMessage, emojis }) {
  if (!stickerMessage || !audioMessage) {
    throw new Error("Both stickerMessage and audioMessage are required.");
  }

  const audioBytes = proto.Message.AudioMessage.encode(audioMessage).finish();

  const stickerWriter = protobuf.Writer.create();
  proto.Message.StickerMessage.encode(stickerMessage, stickerWriter);
  // StickerMessage.premium = 24 (varint 0)
  stickerWriter.uint32((24 << 3) | 0).int32(0);

  const emojiString = Array.isArray(emojis)
    ? emojis
        .map((e) => String(e || "").trim())
        .filter(Boolean)
        .join("")
    : typeof emojis === "string"
      ? emojis.trim()
      : "";
  if (emojiString) {
    // StickerMessage.emojis = 25 (UTF-8 string)
    stickerWriter.uint32((25 << 3) | 2).string(emojiString);
  }

  // StickerMessage.audioMessage = 26 (Message.AudioMessage)
  stickerWriter.uint32((26 << 3) | 2).bytes(audioBytes);
  const fullStickerBytes = stickerWriter.finish();

  // Inner Message { optional StickerMessage stickerMessage = 26; }
  const innerMessageWriter = protobuf.Writer.create();
  innerMessageWriter.uint32((26 << 3) | 2).bytes(fullStickerBytes);
  const innerMessageBytes = innerMessageWriter.finish();

  // FutureProofMessage { optional Message message = 1; }
  const futureProofWriter = protobuf.Writer.create();
  futureProofWriter.uint32((1 << 3) | 2).bytes(innerMessageBytes);
  const futureProofBytes = futureProofWriter.finish();

  // Outer Message { optional FutureProofMessage audioStickerMessage = 134; }
  const outerMessageWriter = protobuf.Writer.create();
  outerMessageWriter.uint32((134 << 3) | 2).bytes(futureProofBytes);
  return outerMessageWriter.finish();
}

/**
 * Decodes an encoded `Message.audioStickerMessage` byte buffer for verification/tests.
 */
export function decodeAudioStickerMessage(bytes) {
  const outerReader = protobuf.Reader.create(bytes);
  let futureProofBytes = null;
  while (outerReader.pos < outerReader.len) {
    const tag = outerReader.uint32();
    if ((tag >>> 3) === 134 && (tag & 7) === 2) {
      futureProofBytes = outerReader.bytes();
    } else {
      outerReader.skipType(tag & 7);
    }
  }
  if (!futureProofBytes) return null;

  const fpReader = protobuf.Reader.create(futureProofBytes);
  let innerMsgBytes = null;
  while (fpReader.pos < fpReader.len) {
    const tag = fpReader.uint32();
    if ((tag >>> 3) === 1 && (tag & 7) === 2) {
      innerMsgBytes = fpReader.bytes();
    } else {
      fpReader.skipType(tag & 7);
    }
  }
  if (!innerMsgBytes) return null;

  const innerReader = protobuf.Reader.create(innerMsgBytes);
  let stickerBytes = null;
  while (innerReader.pos < innerReader.len) {
    const tag = innerReader.uint32();
    if ((tag >>> 3) === 26 && (tag & 7) === 2) {
      stickerBytes = innerReader.bytes();
    } else {
      innerReader.skipType(tag & 7);
    }
  }
  if (!stickerBytes) return null;

  const stickerMessage = proto.Message.StickerMessage.toObject(
    proto.Message.StickerMessage.decode(stickerBytes),
    { bytes: Buffer }
  );

  let premium;
  let emojis;
  let audioMessage = null;
  const stickerReader = protobuf.Reader.create(stickerBytes);
  while (stickerReader.pos < stickerReader.len) {
    const tag = stickerReader.uint32();
    const fieldNo = tag >>> 3;
    const wireType = tag & 7;
    if (fieldNo === 24 && wireType === 0) {
      premium = stickerReader.int32();
    } else if (fieldNo === 25 && wireType === 2) {
      emojis = stickerReader.string();
    } else if (fieldNo === 26 && wireType === 2) {
      audioMessage = proto.Message.AudioMessage.toObject(
        proto.Message.AudioMessage.decode(stickerReader.bytes()),
        { bytes: Buffer }
      );
    } else {
      stickerReader.skipType(wireType);
    }
  }

  return { stickerMessage, premium, emojis, audioMessage };
}

/**
 * Recursively dumps raw protobuf wire fields (without needing updated .proto).
 */
export function inspectProtobufWire(bytes, depth = 0, maxDepth = 4) {
  const reader = protobuf.Reader.create(Buffer.from(bytes));
  const fields = [];
  while (reader.pos < reader.len) {
    let tag;
    try {
      tag = reader.uint32();
    } catch {
      return null;
    }
    const fieldNo = tag >>> 3;
    const wireType = tag & 7;
    if (fieldNo === 0) return null;
    if (wireType === 0) {
      const val = reader.int64();
      fields.push({ field: fieldNo, wire: "varint", value: val.toString() });
    } else if (wireType === 1) {
      reader.skipType(1);
      fields.push({ field: fieldNo, wire: "fixed64" });
    } else if (wireType === 2) {
      const slice = reader.bytes();
      const buf = Buffer.from(slice);
      let nested = null;
      if (depth < maxDepth && buf.length >= 2) {
        nested = inspectProtobufWire(buf, depth + 1, maxDepth);
      }
      const printable = buf.toString("utf8");
      const isReadable =
        buf.length > 0 &&
        buf.length <= 256 &&
        /^[\x20-\x7E\u00A0-\uFFFF]+$/.test(printable);
      fields.push({
        field: fieldNo,
        wire: "bytes",
        len: buf.length,
        ...(isReadable ? { utf8: printable } : {}),
        ...(nested && nested.length > 0 ? { nested } : {}),
      });
    } else if (wireType === 5) {
      reader.skipType(5);
      fields.push({ field: fieldNo, wire: "fixed32" });
    } else {
      return null;
    }
  }
  return fields;
}
