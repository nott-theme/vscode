// Interface roles for each variant, built from palette.json.
//
// The palette holds the grounds, the greys and the accents. This file adds what
// the interface needs on top of them: the status colors, the overlays used for
// hover and fields, and the way each variant marks a block. Nótt marks popovers
// and fields with a lifted fill; Dagr, where a lifted fill on white is too faint,
// marks them with a hairline. A block gets a fill or a line, never both.

import { alpha, mix, contrast, TRANSPARENT } from '../scripts/lib/color.mjs';

// The primary button fill from the NOTT site: the core hue, dark enough for
// white text at 4.5:1. Core #F43F5E itself is kept for the caret.
const PRIMARY = '#DF274E';

// Status colors shared with the NOTT console.
const STATUS = {
  nott: { success: '#7DD3A8', warning: '#F0C36A', danger: '#FF8A8A' },
  rokkr: { success: '#7DD3A8', warning: '#F0C36A', danger: '#FF8A8A' },
  dagr: { success: '#3F8F6B', warning: '#A87F2E', danger: '#C0504F' },
};

// Text on a filled color: the darkest or the lightest ink of the variant,
// whichever reads better.
function inkOn(fill, dark, light) {
  return contrast(dark, fill) >= contrast(light, fill) ? dark : light;
}

export default function roles(palette, variant, type) {
  const p = palette.variants[variant];
  const isDark = type === 'dark';
  const core = palette.core;
  const status = STATUS[variant];
  const darkInk = isDark ? p.night : p.fg;
  const lightInk = isDark ? p.fg : p.base;
  const ink = (fill) => inkOn(fill, darkInk, lightInk);

  const r = {
    ...p,
    ...status,
    variant,
    isDark,
    core,
    transparent: TRANSPARENT,

    // Primary buttons: white on the darker rose, 4.6:1; the hover goes darker
    // still, 5.5:1.
    primary: PRIMARY,
    primaryInk: '#FFFFFF',
    primaryHover: mix(PRIMARY, '#000000', 0.1),

    // The keyboard focus ring is neutral.
    focus: p.fg2,

    // Overlays drawn over any ground: sidebars, the editor and popovers.
    hover: alpha(p.fg, isDark ? 0.07 : 0.05),
    pressed: alpha(p.fg, isDark ? 0.12 : 0.09),
    chip: alpha(p.fg, isDark ? 0.08 : 0.06),
    wash: alpha(p.fg, isDark ? 0.1 : 0.08),
    washStrong: alpha(p.fg, isDark ? 0.17 : 0.14),
    faint: alpha(p.fg, isDark ? 0.04 : 0.03),

    // Halfway between the chrome and the editor: hovered tabs and title items.
    chromeHover: mix(p.night, p.base, 0.5),

    // A sunk area inside the editor: peek editors, code blocks, wells.
    well: isDark ? p.raised : p.night,

    // Popovers: menus, hovers, suggestions, the command palette.
    popover: isDark ? p.raised : p.base,
    popoverBorder: isDark ? TRANSPARENT : p.line,

    // Fields: inputs, dropdowns and checkboxes.
    field: isDark ? alpha(p.fg, 0.07) : p.base,
    fieldBorder: isDark ? TRANSPARENT : p.line,

    // Secondary buttons.
    secondary: p.line,
    secondaryHover: mix(p.line, p.fg, isDark ? 0.08 : 0.06),

    // Shadows under popovers and sticky headers.
    shadow: isDark ? '#00000099' : '#0000001F',

    // Selection family: the selection itself, other matches and the current match.
    selectionSoft: alpha(p.selection, 0.5),
    selectionInactive: alpha(p.selection, 0.6),
    matchOther: alpha(p.selection, 0.75),
    matchCurrent: alpha(p.violet, isDark ? 0.4 : 0.35),

    // Version control and diff.
    added: p.emerald,
    modified: p.blue,
    deleted: p.red,
    untracked: p.emerald,
    renamed: p.cyan,
    conflict: p.orange,
    ignored: p.muted,
    submodule: p.violet,
    info: p.blue,
  };

  r.ink = ink;
  return r;
}
