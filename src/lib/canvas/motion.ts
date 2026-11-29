import type { MotionPreset } from "@/types/sticker";

export interface MotionTransform {
  translateX: number;
  translateY: number;
  scale: number;
  rotateDeg: number;
}

export const MOTION_PRESETS: ReadonlyArray<{
  id: MotionPreset;
  label: string;
  emoji: string;
}> = [
  { id: "none", label: "Still", emoji: "🖼️" },
  { id: "bounce", label: "Bounce", emoji: "🏀" },
  { id: "shake", label: "Shake", emoji: "⚡" },
  { id: "pulse", label: "Pulse", emoji: "💓" },
  { id: "zoom", label: "Zoom", emoji: "🔍" },
  { id: "spin", label: "Spin", emoji: "🌀" },
];

/**
 * Deterministic normalized motion curve for t in [0, 1) over a 1.5s cycle.
 * Shared between live preview and Canvas->FFmpeg animated export.
 */
export function computeMotionTransform(
  preset: MotionPreset,
  cycleT: number
): MotionTransform {
  const t = ((cycleT % 1) + 1) % 1;
  const twoPi = Math.PI * 2;

  switch (preset) {
    case "bounce": {
      const jump = Math.abs(Math.sin(t * twoPi));
      return {
        translateX: 0,
        translateY: -34 * jump,
        scale: 0.94 + 0.06 * jump,
        rotateDeg: 0,
      };
    }
    case "shake": {
      return {
        translateX: Math.sin(t * twoPi * 3) * 18,
        translateY: Math.cos(t * twoPi * 2) * 5,
        scale: 0.95,
        rotateDeg: Math.sin(t * twoPi * 3) * 7,
      };
    }
    case "pulse": {
      const s = 1 + 0.14 * Math.sin(t * twoPi);
      return {
        translateX: 0,
        translateY: 0,
        scale: s * 0.92,
        rotateDeg: 0,
      };
    }
    case "zoom": {
      const wave = 0.5 - 0.5 * Math.cos(t * twoPi);
      return {
        translateX: 0,
        translateY: 0,
        scale: 0.84 + 0.28 * wave,
        rotateDeg: 0,
      };
    }
    case "spin": {
      return {
        translateX: 0,
        translateY: 0,
        scale: 0.9,
        rotateDeg: t * 360,
      };
    }
    case "none":
    default:
      return {
        translateX: 0,
        translateY: 0,
        scale: 1,
        rotateDeg: 0,
      };
  }
}
