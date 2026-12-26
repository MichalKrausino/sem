// Colours as light: three numbers from a hex value. A leaf of its own, so that every file of effects can use it from the start.
export type RGB = [number, number, number];
export const rgb = (c: number, k = 1): RGB => [((c >> 16) & 255) / 255 * k, ((c >> 8) & 255) / 255 * k, (c & 255) / 255 * k];
