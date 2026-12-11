export const CAPTION_ALIGNS = ['left', 'center', 'right'] as const;

export type CaptionAlign = (typeof CAPTION_ALIGNS)[number];

export function isCaptionAlign(value: unknown): value is CaptionAlign {
  return CAPTION_ALIGNS.includes(value as CaptionAlign);
}
