/**
 * EXPERIMENTAL MODULE — WhatsApp Sound Sticker WebP EXIF Metadata Inspector & Injector
 *
 * Isolates reverse-engineered RIFF/WEBP + VP8X + TIFF LE (tag 0x5741) metadata logic.
 * IMPORTANT: Embedding this metadata in an exported WebP does NOT guarantee that
 * WhatsApp will treat a browser-shared file as a native sound sticker. WhatsApp
 * native sticker packs use platform-specific import APIs (ContentProvider on Android,
 * UIPasteboard on iOS) and server-backed sticker messages.
 */

export interface WhatsAppStickerExifPayload {
  "sticker-pack-id": string;
  "sticker-pack-name": string;
  "sticker-pack-publisher": string;
  emojis: string[];
  "sound-sha256"?: string;
}

export interface WebpChunkInfo {
  fourCC: string;
  offset: number;
  size: number;
  paddedSize: number;
}

export interface WebpExifVerificationResult {
  validRiffWebp: boolean;
  hasVp8x: boolean;
  vp8xExifFlagSet: boolean;
  vp8xAnimationFlagSet: boolean;
  width: number;
  height: number;
  exifChunkCount: number;
  chunks: WebpChunkInfo[];
  hasTiffLittleEndianHeader: boolean;
  hasWhatsAppTag0x5741: boolean;
  headerByteLength: number;
  payload: WhatsAppStickerExifPayload | null;
  soundSha256MatchesOgg: boolean | null;
  errors: string[];
}

const VP8X_FLAG_ICCP = 0x20;
const VP8X_FLAG_ALPHA = 0x10;
const VP8X_FLAG_EXIF = 0x08;
const VP8X_FLAG_XMP = 0x04;
const VP8X_FLAG_ANIM = 0x02;

function readFourCC(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  );
}

function writeFourCC(bytes: Uint8Array, offset: number, fourCC: string): void {
  for (let i = 0; i < 4; i++) {
    bytes[offset + i] = fourCC.charCodeAt(i);
  }
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function writeUint32LE(bytes: Uint8Array, offset: number, value: number): void {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >>> 8) & 0xff;
  bytes[offset + 2] = (value >>> 16) & 0xff;
  bytes[offset + 3] = (value >>> 24) & 0xff;
}

function writeUint16LE(bytes: Uint8Array, offset: number, value: number): void {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >>> 8) & 0xff;
}

function readUint16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUint24LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
}

function writeUint24LE(bytes: Uint8Array, offset: number, value: number): void {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >>> 8) & 0xff;
  bytes[offset + 2] = (value >>> 16) & 0xff;
}

export function sha256FallbackBytes(data: Uint8Array): Uint8Array {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  const bitLen = data.length * 8;
  const padLen = ((data.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(padLen);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < padLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) outView.setUint32(i * 4, H[i], false);
  return out;
}

export async function computeBase64Sha256(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  let digestBytes: Uint8Array;
  if (globalThis.crypto && globalThis.crypto.subtle) {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", copy.buffer);
    digestBytes = new Uint8Array(digest);
  } else {
    // Fallback for non-HTTPS local LAN testing (e.g. http://192.168.x.x:3000 on mobile)
    digestBytes = sha256FallbackBytes(copy);
  }
  let binary = "";
  for (let i = 0; i < digestBytes.length; i++) {
    binary += String.fromCharCode(digestBytes[i]);
  }
  if (typeof btoa === "function") {
    return btoa(binary);
  }
  return Buffer.from(digestBytes).toString("base64");
}

function parseRiffChunks(webpBytes: Uint8Array): {
  validHeader: boolean;
  declaredRiffSize: number;
  chunks: Array<{ fourCC: string; offset: number; size: number; data: Uint8Array }>;
  errors: string[];
} {
  const errors: string[] = [];
  if (webpBytes.length < 12) {
    return {
      validHeader: false,
      declaredRiffSize: 0,
      chunks: [],
      errors: ["File too small to be a RIFF/WEBP container."],
    };
  }

  const riff = readFourCC(webpBytes, 0);
  const declaredRiffSize = readUint32LE(webpBytes, 4);
  const webp = readFourCC(webpBytes, 8);

  if (riff !== "RIFF" || webp !== "WEBP") {
    return {
      validHeader: false,
      declaredRiffSize,
      chunks: [],
      errors: [`Invalid container signature: ${riff}/${webp}`],
    };
  }

  if (declaredRiffSize + 8 !== webpBytes.length) {
    errors.push(
      `RIFF size mismatch: header declares ${declaredRiffSize + 8} bytes, actual ${webpBytes.length} bytes.`
    );
  }

  const chunks: Array<{
    fourCC: string;
    offset: number;
    size: number;
    data: Uint8Array;
  }> = [];

  let cursor = 12;
  while (cursor + 8 <= webpBytes.length) {
    const fourCC = readFourCC(webpBytes, cursor);
    const size = readUint32LE(webpBytes, cursor + 4);
    const dataStart = cursor + 8;
    const dataEnd = dataStart + size;
    if (dataEnd > webpBytes.length) {
      errors.push(`Chunk ${fourCC} at offset ${cursor} exceeds buffer length.`);
      break;
    }
    chunks.push({
      fourCC,
      offset: cursor,
      size,
      data: webpBytes.slice(dataStart, dataEnd),
    });
    const padded = size + (size % 2);
    cursor = dataStart + padded;
  }

  return {
    validHeader: true,
    declaredRiffSize,
    chunks,
    errors,
  };
}

function extractDimensionsFromSimpleChunk(
  fourCC: string,
  data: Uint8Array
): { width: number; height: number; hasAlpha: boolean } {
  if (fourCC === "VP8 " && data.length >= 10) {
    // Keyframe start code 0x9d 0x01 0x2a at bytes 3..5
    if (data[3] === 0x9d && data[4] === 0x01 && data[5] === 0x2a) {
      const w = readUint16LE(data, 6) & 0x3fff;
      const h = readUint16LE(data, 8) & 0x3fff;
      return { width: w, height: h, hasAlpha: false };
    }
  }
  if (fourCC === "VP8L" && data.length >= 5 && data[0] === 0x2f) {
    const bits = readUint32LE(data, 1);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >>> 14) & 0x3fff) + 1;
    const hasAlpha = ((bits >>> 28) & 1) === 1;
    return { width: w, height: h, hasAlpha };
  }
  return { width: 512, height: 512, hasAlpha: false };
}

/**
 * Builds the 26-byte little-endian TIFF header + IFD0 with WhatsApp tag 0x5741
 * followed by UTF-8 JSON bytes.
 */
export function buildWhatsAppExifChunkData(
  payload: WhatsAppStickerExifPayload
): Uint8Array {
  const jsonText = JSON.stringify(payload);
  const jsonBytes = new TextEncoder().encode(jsonText);

  const headerSize = 26;
  const out = new Uint8Array(headerSize + jsonBytes.length);

  // TIFF Little-Endian Header (8 bytes)
  out[0] = 0x49; // 'I'
  out[1] = 0x49; // 'I'
  writeUint16LE(out, 2, 0x002a); // TIFF magic 42
  writeUint32LE(out, 4, 8); // Offset to IFD0

  // IFD0: 1 entry (2 bytes count + 12 bytes entry + 4 bytes next IFD offset = 18 bytes; 8 + 18 = 26)
  writeUint16LE(out, 8, 1);
  writeUint16LE(out, 10, 0x5741); // WhatsApp EXIF Tag ('WA')
  writeUint16LE(out, 12, 7); // Type 7: UNDEFINED bytes
  writeUint32LE(out, 14, jsonBytes.length);
  writeUint32LE(out, 18, headerSize); // Data starts at byte 26
  writeUint32LE(out, 22, 0); // Next IFD offset = 0

  out.set(jsonBytes, headerSize);
  return out;
}

/**
 * Injects WhatsApp sticker + sound-sha256 EXIF metadata into a RIFF/WEBP image.
 * Preserves existing image/animation chunks, removes duplicate EXIF chunks,
 * updates/synthesizes VP8X flags, pads odd chunks, and recalculates RIFF size.
 */
export function injectWhatsAppWebpExif(
  webpBytes: Uint8Array,
  payload: WhatsAppStickerExifPayload
): Uint8Array {
  const parsed = parseRiffChunks(webpBytes);
  if (!parsed.validHeader) {
    throw new Error(parsed.errors.join("; ") || "Invalid WebP container.");
  }

  // Strip any existing EXIF chunks to avoid duplicates
  const filteredChunks = parsed.chunks.filter((c) => c.fourCC !== "EXIF");

  let vp8xChunk = filteredChunks.find((c) => c.fourCC === "VP8X");
  const otherChunks = filteredChunks.filter((c) => c.fourCC !== "VP8X");

  if (vp8xChunk) {
    if (vp8xChunk.data.length !== 10) {
      throw new Error(`Invalid VP8X payload length: ${vp8xChunk.data.length}`);
    }
    const newData = new Uint8Array(vp8xChunk.data);
    newData[0] = newData[0] | VP8X_FLAG_EXIF;
    vp8xChunk = { ...vp8xChunk, data: newData, size: 10 };
  } else {
    // Synthesize VP8X if source WebP was simple VP8 / VP8L
    const firstImg = otherChunks.find(
      (c) => c.fourCC === "VP8 " || c.fourCC === "VP8L"
    );
    const dims = firstImg
      ? extractDimensionsFromSimpleChunk(firstImg.fourCC, firstImg.data)
      : { width: 512, height: 512, hasAlpha: false };

    const vp8xData = new Uint8Array(10);
    let flags = VP8X_FLAG_EXIF;
    if (dims.hasAlpha || otherChunks.some((c) => c.fourCC === "ALPH")) {
      flags |= VP8X_FLAG_ALPHA;
    }
    if (otherChunks.some((c) => c.fourCC === "ANIM")) {
      flags |= VP8X_FLAG_ANIM;
    }
    if (otherChunks.some((c) => c.fourCC === "ICCP")) {
      flags |= VP8X_FLAG_ICCP;
    }
    if (otherChunks.some((c) => c.fourCC === "XMP ")) {
      flags |= VP8X_FLAG_XMP;
    }
    vp8xData[0] = flags;
    writeUint24LE(vp8xData, 4, Math.max(0, dims.width - 1));
    writeUint24LE(vp8xData, 7, Math.max(0, dims.height - 1));
    vp8xChunk = { fourCC: "VP8X", offset: 12, size: 10, data: vp8xData };
  }

  const exifData = buildWhatsAppExifChunkData(payload);
  const finalChunks = [
    vp8xChunk,
    ...otherChunks,
    { fourCC: "EXIF", offset: 0, size: exifData.length, data: exifData },
  ];

  // Calculate total RIFF byte length
  let bodyLength = 4; // "WEBP"
  for (const ch of finalChunks) {
    const padded = ch.data.length + (ch.data.length % 2);
    bodyLength += 8 + padded;
  }

  const out = new Uint8Array(8 + bodyLength);
  writeFourCC(out, 0, "RIFF");
  writeUint32LE(out, 4, bodyLength);
  writeFourCC(out, 8, "WEBP");

  let cursor = 12;
  for (const ch of finalChunks) {
    writeFourCC(out, cursor, ch.fourCC);
    writeUint32LE(out, cursor + 4, ch.data.length);
    out.set(ch.data, cursor + 8);
    const pad = ch.data.length % 2;
    if (pad === 1) {
      out[cursor + 8 + ch.data.length] = 0x00;
    }
    cursor += 8 + ch.data.length + pad;
  }

  return out;
}

export async function verifyWhatsAppWebpExif(
  webpBytes: Uint8Array,
  expectedOggBytes?: Uint8Array
): Promise<WebpExifVerificationResult> {
  const parsed = parseRiffChunks(webpBytes);
  const errors = [...parsed.errors];

  const chunkInfos: WebpChunkInfo[] = parsed.chunks.map((c) => ({
    fourCC: c.fourCC,
    offset: c.offset,
    size: c.size,
    paddedSize: c.size + (c.size % 2),
  }));

  const vp8x = parsed.chunks.find((c) => c.fourCC === "VP8X");
  const exifChunks = parsed.chunks.filter((c) => c.fourCC === "EXIF");

  let width = 0;
  let height = 0;
  let vp8xExifFlagSet = false;
  let vp8xAnimationFlagSet = false;

  if (vp8x && vp8x.data.length >= 10) {
    const flags = vp8x.data[0];
    vp8xExifFlagSet = (flags & VP8X_FLAG_EXIF) !== 0;
    vp8xAnimationFlagSet = (flags & VP8X_FLAG_ANIM) !== 0;
    width = readUint24LE(vp8x.data, 4) + 1;
    height = readUint24LE(vp8x.data, 7) + 1;
  } else {
    errors.push("Missing or malformed VP8X chunk.");
  }

  if (exifChunks.length === 0) {
    errors.push("No EXIF chunk found.");
  } else if (exifChunks.length > 1) {
    errors.push(`Duplicate EXIF chunks found (${exifChunks.length}).`);
  }

  let hasTiffLittleEndianHeader = false;
  let hasWhatsAppTag0x5741 = false;
  let headerByteLength = 0;
  let payload: WhatsAppStickerExifPayload | null = null;

  if (exifChunks.length >= 1) {
    const exif = exifChunks[0].data;
    if (exif.length >= 26) {
      const isII = exif[0] === 0x49 && exif[1] === 0x49;
      const magic42 = readUint16LE(exif, 2) === 0x002a;
      const ifdOffset = readUint32LE(exif, 4);
      hasTiffLittleEndianHeader = isII && magic42 && ifdOffset === 8;

      const entryCount = readUint16LE(exif, 8);
      const tag = readUint16LE(exif, 10);
      const dataLen = readUint32LE(exif, 14);
      const dataOffset = readUint32LE(exif, 18);
      hasWhatsAppTag0x5741 = entryCount >= 1 && tag === 0x5741;
      headerByteLength = dataOffset;

      if (hasTiffLittleEndianHeader && hasWhatsAppTag0x5741 && dataOffset + dataLen <= exif.length) {
        const jsonSlice = exif.slice(dataOffset, dataOffset + dataLen);
        try {
          payload = JSON.parse(new TextDecoder().decode(jsonSlice)) as WhatsAppStickerExifPayload;
        } catch {
          errors.push("EXIF tag 0x5741 payload is not valid JSON.");
        }
      } else {
        errors.push("Invalid TIFF little-endian 26-byte header or missing 0x5741 tag.");
      }
    } else {
      errors.push(`EXIF chunk too short (${exif.length} bytes < 26).`);
    }
  }

  let soundSha256MatchesOgg: boolean | null = null;
  if (expectedOggBytes && payload?.["sound-sha256"]) {
    const computed = await computeBase64Sha256(expectedOggBytes);
    soundSha256MatchesOgg = computed === payload["sound-sha256"];
    if (!soundSha256MatchesOgg) {
      errors.push(
        `sound-sha256 mismatch: EXIF has ${payload["sound-sha256"]}, OGG computed ${computed}`
      );
    }
  }

  return {
    validRiffWebp: parsed.validHeader && parsed.errors.length === 0,
    hasVp8x: Boolean(vp8x),
    vp8xExifFlagSet,
    vp8xAnimationFlagSet,
    width,
    height,
    exifChunkCount: exifChunks.length,
    chunks: chunkInfos,
    hasTiffLittleEndianHeader,
    hasWhatsAppTag0x5741,
    headerByteLength,
    payload,
    soundSha256MatchesOgg,
    errors,
  };
}
