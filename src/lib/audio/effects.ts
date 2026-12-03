import { AudioInput, VoiceEffect } from "@/types/sticker";
import { audioBufferToWavBlob, extractPeaksFromBuffer } from "./synth-engine";
import { hasAudibleChannelSamples } from "./audio-utils";

export interface CodecSupportReport {
  webAudio: boolean;
  mediaRecorder: boolean;
  recorderMimeTypes: string[];
  audioDecodeTypes: Record<string, boolean>;
}

export function checkBrowserAudioCapabilities(): CodecSupportReport {
  if (typeof window === "undefined") {
    return {
      webAudio: false,
      mediaRecorder: false,
      recorderMimeTypes: [],
      audioDecodeTypes: {},
    };
  }

  const audioEl = document.createElement("audio");
  const candidateMime = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];

  const recorderMimeTypes =
    typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
      ? candidateMime.filter((m) => MediaRecorder.isTypeSupported(m))
      : [];

  return {
    webAudio: Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
    ),
    mediaRecorder: typeof MediaRecorder !== "undefined",
    recorderMimeTypes,
    audioDecodeTypes: {
      mp3: audioEl.canPlayType("audio/mpeg") !== "",
      wav: audioEl.canPlayType("audio/wav") !== "",
      m4a: audioEl.canPlayType("audio/mp4") !== "",
      ogg: audioEl.canPlayType('audio/ogg; codecs="opus"') !== "" || audioEl.canPlayType("audio/ogg") !== "",
    },
  };
}

export async function decodeAudioBlob(
  blob: Blob
): Promise<{ buffer: AudioBuffer; durationSec: number; peaks: number[] }> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error("Web Audio API is not supported in this browser.");
  }

  const ctx = new AudioCtx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const peaks = extractPeaksFromBuffer(audioBuffer, 64);
    return {
      buffer: audioBuffer,
      durationSec: Number(audioBuffer.duration.toFixed(2)),
      peaks,
    };
  } catch {
    throw new Error(
      "Could not decode this audio file in the browser. Try MP3, WAV, M4A, or OGG Opus."
    );
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

/**
 * Renders trimmed + volume-adjusted + voice-effect audio to a 44.1kHz WAV Blob
 * via OfflineAudioContext so browser preview and FFmpeg export remain identical.
 */
export async function renderProcessedAudioWav(params: {
  sourceBlob: Blob;
  startSec: number;
  endSec: number;
  volume: number;
  playbackSpeed: number;
  effect: VoiceEffect;
}): Promise<{ wavBlob: Blob; durationSec: number; peaks: number[] }> {
  const { buffer } = await decodeAudioBlob(params.sourceBlob);
  const clampedStart = Math.max(0, Math.min(params.startSec, Math.max(0, buffer.duration - 0.4)));
  const rawSegment = Math.max(0.4, Math.min(10, params.endSec - clampedStart));

  // Chipmunk & Deep shift pitch via playback rate when rendered, or speed multiplier
  const effectRate =
    params.effect === "chipmunk" ? 1.42 : params.effect === "deep" ? 0.72 : 1.0;
  const combinedRate = Math.max(0.5, Math.min(2.0, params.playbackSpeed * effectRate));

  // Output duration targets the user's selected window (0.4 - 10.0s)
  const outDuration = Math.max(0.4, Math.min(10, rawSegment));
  const sampleRate = 44100;
  const totalFrames = Math.ceil(outDuration * sampleRate);

  const offline = new OfflineAudioContext(1, totalFrames, sampleRate);
  const src = offline.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = combinedRate;

  const gain = offline.createGain();
  gain.gain.value = Math.max(0.1, Math.min(2.5, params.volume));

  if (params.effect === "echo") {
    const dryGain = offline.createGain();
    dryGain.gain.value = 0.85;

    const delay = offline.createDelay(1.0);
    delay.delayTime.value = 0.22;

    const feedback = offline.createGain();
    feedback.gain.value = 0.36;

    const wetGain = offline.createGain();
    wetGain.gain.value = 0.45;

    src.connect(gain);
    gain.connect(dryGain);
    dryGain.connect(offline.destination);

    gain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(offline.destination);
  } else {
    src.connect(gain);
    gain.connect(offline.destination);
  }

  // Read up to enough source audio to fill outDuration at combinedRate
  const sourceReadDuration = Math.min(
    buffer.duration - clampedStart,
    outDuration * combinedRate
  );
  src.start(0, clampedStart, Math.max(0.1, sourceReadDuration));

  const rendered = await offline.startRendering();
  const wavBlob = audioBufferToWavBlob(rendered);
  const peaks = extractPeaksFromBuffer(rendered, 48);

  return {
    wavBlob,
    durationSec: outDuration,
    peaks,
  };
}

export function buildFfmpegAudioFilter(params: {
  volume: number;
  effect: VoiceEffect;
  playbackSpeed: number;
}): string {
  const filters: string[] = [];
  const safeVol = Math.max(0.1, Math.min(2.5, params.volume));
  filters.push(`volume=${safeVol.toFixed(2)}`);

  if (params.effect === "chipmunk") {
    filters.push("asetrate=44100*1.38,aresample=44100,atempo=0.78");
  } else if (params.effect === "deep") {
    filters.push("asetrate=44100*0.74,aresample=44100,atempo=1.25");
  } else if (params.effect === "echo") {
    filters.push("aecho=0.8:0.85:220:0.4");
  }

  if (Math.abs(params.playbackSpeed - 1) > 0.02) {
    const clampedSpeed = Math.max(0.5, Math.min(2.0, params.playbackSpeed));
    filters.push(`atempo=${clampedSpeed.toFixed(2)}`);
  }

  return filters.join(",");
}

/**
 * Extracts and validates an uploaded video file's built-in audio track locally
 * in browser memory. Returns null cleanly for muted/silent videos or codecs
 * without audible tracks so Studio never crashes on silent clips.
 */
export async function extractVideoAudioInput(
  videoFile: File
): Promise<AudioInput | null> {
  if (typeof window === "undefined") return null;

  try {
    const { buffer, durationSec, peaks } = await decodeAudioBlob(videoFile);
    if (buffer.numberOfChannels < 1 || durationSec < 0.4) {
      return null;
    }

    const channels: Float32Array[] = [];
    for (let c = 0; c < Math.min(2, buffer.numberOfChannels); c++) {
      channels.push(buffer.getChannelData(c));
    }
    if (!hasAudibleChannelSamples(channels)) {
      return null;
    }

    const baseName =
      videoFile.name.replace(/\.[^/.]+$/, "").trim() || "video";

    // Convert short-to-medium clips (<= 60s) to standalone PCM WAV so playback and
    // FFmpeg export don't re-parse large MP4 containers in memory.
    let audioFile: File = videoFile;
    let mimeType = videoFile.type || "video/mp4";
    if (durationSec <= 60) {
      const wavBlob = audioBufferToWavBlob(buffer);
      audioFile = new File([wavBlob], `${baseName}-audio.wav`, {
        type: "audio/wav",
      });
      mimeType = "audio/wav";
    }

    return {
      id: `vid-aud-${Date.now()}`,
      name: `Video Audio (${baseName})`,
      source: "video",
      mimeType,
      file: audioFile,
      objectUrl: URL.createObjectURL(audioFile),
      durationSec,
      peaks,
    };
  } catch {
    return null;
  }
}
