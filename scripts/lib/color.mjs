// Small color helpers shared by the build, validation and contrast scripts.

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export const TRANSPARENT = '#00000000';

export function isHex(value) {
  return typeof value === 'string' && HEX.test(value);
}

// Returns [r, g, b, a] with channels 0-255 and alpha 0-1.
export function parse(hex) {
  if (!isHex(hex)) throw new Error(`Not a hex color: ${hex}`);
  let h = hex.slice(1);
  if (h.length <= 4) h = [...h].map((c) => c + c).join('');
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
}

const byte = (x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0');

export function format(r, g, b, a = 1) {
  const rgb = `#${byte(r)}${byte(g)}${byte(b)}`;
  return (a >= 1 ? rgb : rgb + byte(a * 255)).toUpperCase();
}

// The color with its alpha set, for overlays drawn over other surfaces.
export function alpha(hex, a) {
  const [r, g, b] = parse(hex);
  return format(r, g, b, a);
}

// An opaque mix of two colors: t = 0 gives a, t = 1 gives b.
export function mix(a, b, t) {
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return format(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

// The opaque color seen when a translucent color is drawn over a ground.
export function over(top, ground) {
  const [r, g, b, a] = parse(top);
  const [R, G, B] = parse(ground);
  return format(R + (r - R) * a, G + (g - G) * a, B + (b - B) * a);
}

export function isOpaque(hex) {
  return parse(hex)[3] >= 1;
}

const channel = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

export function luminance(hex) {
  const [r, g, b] = parse(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

// WCAG 2 contrast ratio between two opaque colors.
export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
