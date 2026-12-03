import type { SquareCropBox } from "@/types/sticker";

export const DEFAULT_CROP_BOX: SquareCropBox = {
  x: 0.5,
  y: 0.5,
  size: 1,
};

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function clampCropBox(box?: SquareCropBox): SquareCropBox {
  if (!box) return { ...DEFAULT_CROP_BOX };
  return {
    x: clampNumber(box.x, 0, 1),
    y: clampNumber(box.y, 0, 1),
    size: clampNumber(box.size, 0.25, 1),
  };
}

export interface SquareCropRect {
  cropX: number;
  cropY: number;
  cropSizePx: number;
  srcW: number;
  srcH: number;
  maxX: number;
  maxY: number;
}

/**
 * Computes an exact pixel-aligned square region guaranteed to remain within
 * the source media bounds across CSS preview, HTML5 Canvas, and FFmpeg filters.
 */
export function computeSquareCropRect(
  width: number,
  height: number,
  box?: SquareCropBox
): SquareCropRect {
  const srcW = Math.max(16, Math.round(width || 512));
  const srcH = Math.max(16, Math.round(height || 512));
  const safeBox = clampCropBox(box);
  const minDim = Math.min(srcW, srcH);
  const cropSizePx = Math.max(
    16,
    Math.min(minDim, Math.round(minDim * safeBox.size))
  );
  const maxX = Math.max(0, srcW - cropSizePx);
  const maxY = Math.max(0, srcH - cropSizePx);
  const cropX = Math.max(0, Math.min(maxX, Math.round(safeBox.x * maxX)));
  const cropY = Math.max(0, Math.min(maxY, Math.round(safeBox.y * maxY)));

  return { cropX, cropY, cropSizePx, srcW, srcH, maxX, maxY };
}

export interface CropOverlayAndPreviewPct {
  boxLeftPct: number;
  boxTopPct: number;
  boxWidthPct: number;
  boxHeightPct: number;
  imgWidthPct: number;
  imgHeightPct: number;
  imgLeftPct: number;
  imgTopPct: number;
}

export function computeCropPercentages(
  width: number,
  height: number,
  box?: SquareCropBox
): CropOverlayAndPreviewPct {
  const { cropX, cropY, cropSizePx, srcW, srcH } = computeSquareCropRect(
    width,
    height,
    box
  );
  return {
    boxLeftPct: (cropX / srcW) * 100,
    boxTopPct: (cropY / srcH) * 100,
    boxWidthPct: (cropSizePx / srcW) * 100,
    boxHeightPct: (cropSizePx / srcH) * 100,
    imgWidthPct: (srcW / cropSizePx) * 100,
    imgHeightPct: (srcH / cropSizePx) * 100,
    imgLeftPct: -((cropX / cropSizePx) * 100),
    imgTopPct: -((cropY / cropSizePx) * 100),
  };
}
