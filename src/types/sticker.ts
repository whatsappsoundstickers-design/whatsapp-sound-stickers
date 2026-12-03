export type MediaKind = "image" | "gif" | "webp-animated" | "video";

export type VoiceEffect = "normal" | "chipmunk" | "deep" | "echo";

export type BackgroundStyle =
  | "transparent"
  | "cream"
  | "dark"
  | "yellow"
  | "pink"
  | "blue";

export type CropMode = "contain" | "cover";

export interface SquareCropBox {
  /** Offset ratio along horizontal slack [0..1], 0.5 = centered */
  x: number;
  /** Offset ratio along vertical slack [0..1], 0.5 = centered */
  y: number;
  /** Square size ratio relative to min(width, height) in [0.25..1] */
  size: number;
}

export type MotionPreset =
  | "none"
  | "bounce"
  | "shake"
  | "pulse"
  | "zoom"
  | "spin";

export type SoundCategory =
  | "Popular"
  | "Funny"
  | "Memes"
  | "Anime"
  | "Reactions"
  | "Animals"
  | "Cartoon"
  | "Emotional"
  | "Tamil"
  | "Sinhala"
  | "Gaming"
  | "Notifications";

export interface SoundPreset {
  id: string;
  name: string;
  emoji: string;
  category: SoundCategory;
  tags: string[];
  durationSec: number;
  description: string;
  /** Either a static file under /sounds/ or a Web Audio synth recipe key */
  audioUrl?: string;
  synthRecipe: string;
  waveformPeaks: number[];
}

export interface SampleTemplate {
  id: string;
  name: string;
  emoji: string;
  kind: MediaKind;
  previewDataUrl: string;
  defaultSoundId: string;
  defaultCaption: string;
}

export interface VisualInput {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: MediaKind;
  file: File | Blob;
  objectUrl: string;
  width: number;
  height: number;
  durationSec?: number;
  isAnimated: boolean;
}

export interface AudioInput {
  id: string;
  name: string;
  source: "library" | "upload" | "recording" | "video";
  mimeType: string;
  file: File | Blob;
  objectUrl: string;
  durationSec: number;
  peaks: number[];
}

export interface StickerProjectSettings {
  audioStartSec: number;
  audioEndSec: number;
  videoStartSec: number;
  volume: number; // 0.2 to 2.5
  playbackSpeed: number; // 0.75 to 1.5
  voiceEffect: VoiceEffect;
  background: BackgroundStyle;
  cropMode: CropMode;
  cropBox?: SquareCropBox;
  motionPreset: MotionPreset;
  caption: string;
  captionPosition: "top" | "bottom";
  coverFrameSec: number;
  packName: string;
  publisher: string;
  emojis: string[];
}

export interface ExportBundle {
  coverJpg: Blob;
  audioMp3: Blob;
  audioOgg: Blob;
  stickerMp4: Blob;
  stickerWebp: Blob;
  stickerWebpExperimental?: Blob;
  durationSec: number;
  soundSha256Base64: string;
  webpFpsUsed: number;
  webpQualityUsed: number;
  metadataVerified: boolean;
  warnings: string[];
  createdAt: string;
}
