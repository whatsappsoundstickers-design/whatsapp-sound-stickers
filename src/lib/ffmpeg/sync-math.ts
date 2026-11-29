export interface HybridSeekPlan {
  preSeekSec: number;
  fineSeekStr: string;
  targetDurationSec: number;
}

export function computeHybridSeek(
  startSec: number,
  durationSec: number
): HybridSeekPlan {
  const safeStart = Math.max(0, Number.isFinite(startSec) ? startSec : 0);
  const safeDuration = Math.max(
    0.4,
    Math.min(10, Number.isFinite(durationSec) ? durationSec : 5)
  );
  const preSeekSec = Math.max(0, Math.floor((safeStart - 3) * 100) / 100);
  const fineSeekStr = Math.max(0, safeStart - preSeekSec).toFixed(3);
  return {
    preSeekSec,
    fineSeekStr,
    targetDurationSec: Number(safeDuration.toFixed(3)),
  };
}

export const WEBP_ADAPTIVE_TIERS: ReadonlyArray<{ fps: number; quality: number }> = [
  { fps: 12, quality: 55 },
  { fps: 10, quality: 42 },
  { fps: 8, quality: 32 },
  { fps: 6, quality: 25 },
];

export const WEBP_MAX_TARGET_BYTES = 950 * 1024;
