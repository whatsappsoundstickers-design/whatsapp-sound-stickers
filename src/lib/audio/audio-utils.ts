export function hasAudibleChannelSamples(
  channels: ReadonlyArray<ArrayLike<number>>,
  threshold = 0.0002
): boolean {
  for (const data of channels) {
    const len = data.length;
    if (!len) continue;
    const step = Math.max(1, Math.floor(len / 6000));
    for (let i = 0; i < len; i += step) {
      if (Math.abs(data[i]) >= threshold) {
        return true;
      }
    }
    if (Math.abs(data[len - 1]) >= threshold) {
      return true;
    }
  }
  return false;
}

export function inferAudioFileExtension(
  name: string,
  mimeType: string
): "wav" | "mp3" | "ogg" | "m4a" | "mov" | "mp4" | "webm" {
  const lower = name.toLowerCase();
  const mime = mimeType.toLowerCase();
  if (lower.endsWith(".wav") || mime.includes("wav")) return "wav";
  if (lower.endsWith(".mp3") || mime.includes("mpeg")) return "mp3";
  if (lower.endsWith(".ogg") || mime.includes("ogg")) return "ogg";
  if (lower.endsWith(".m4a") || mime.includes("audio/mp4")) return "m4a";
  if (lower.endsWith(".mov") || mime.includes("quicktime")) return "mov";
  if (lower.endsWith(".mp4") || mime.includes("video/mp4")) return "mp4";
  return "webm";
}
