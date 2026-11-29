import { SampleTemplate } from "@/types/sticker";

function createStickerSvgDataUrl(opts: {
  bg: string;
  accent: string;
  emoji: string;
}): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="96" fill="${opts.bg}"/>
    <circle cx="256" cy="242" r="170" fill="${opts.accent}" stroke="#17172D" stroke-width="14"/>
    <text x="256" y="268" font-size="196" text-anchor="middle" dominant-baseline="middle">${opts.emoji}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_TEMPLATES: SampleTemplate[] = [
  {
    id: "sample-shocked-cat",
    name: "Huh?! Cat",
    emoji: "🙀",
    kind: "image",
    previewDataUrl: createStickerSvgDataUrl({
      bg: "#FFD43B",
      accent: "#FFF9EC",
      emoji: "🙀",
    }),
    defaultSoundId: "huh-cat",
    defaultCaption: "HUH?!",
  },
  {
    id: "sample-ba-dum",
    name: "Comedy Drum",
    emoji: "🥁",
    kind: "image",
    previewDataUrl: createStickerSvgDataUrl({
      bg: "#F45C9A",
      accent: "#FFD43B",
      emoji: "😂",
    }),
    defaultSoundId: "ba-dum-tss",
    defaultCaption: "BA-DUM-TSS!",
  },
  {
    id: "sample-bruh",
    name: "Bruh Moment",
    emoji: "🗿",
    kind: "image",
    previewDataUrl: createStickerSvgDataUrl({
      bg: "#3155E8",
      accent: "#A8E6C2",
      emoji: "🗿",
    }),
    defaultSoundId: "bruh-drop",
    defaultCaption: "BRUH...",
  },
  {
    id: "sample-gg",
    name: "GG Level Up",
    emoji: "🎮",
    kind: "image",
    previewDataUrl: createStickerSvgDataUrl({
      bg: "#A8E6C2",
      accent: "#FFFFFF",
      emoji: "🎮",
    }),
    defaultSoundId: "level-up",
    defaultCaption: "GG EZ!",
  },
];

export async function renderSampleToPngFile(
  sample: SampleTemplate
): Promise<File> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not render sample template"));
    img.src = sample.previewDataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(img, 0, 0, 512, 512);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode PNG"))),
      "image/png"
    );
  });

  return new File([blob], `${sample.id}.png`, { type: "image/png" });
}
