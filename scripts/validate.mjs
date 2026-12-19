// Checks the built themes:
//   - every workbench key is in the VS Code theme color reference;
//   - every key in the reference is either set or listed below as left to VS Code;
//   - every value is a hex color, and colors the reference wants translucent are;
//   - syntax colors come from the palette and use known font styles;
//   - themes/*.json match a fresh build of src/.
//
//   npm run validate

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VARIANTS, buildTheme, serialize, themePath, loadPalette } from './build.mjs';
import { isHex, isOpaque } from './lib/color.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const reference = JSON.parse(readFileSync(join(here, 'data/theme-colors.json'), 'utf8'));

// Keys the themes do not set, and why.
const LEFT_TO_VSCODE = {
  // Used by high contrast themes only. Setting them adds outlines everywhere.
  contrastActiveBorder: 'high contrast',
  contrastBorder: 'high contrast',
  'editor.selectionForeground': 'high contrast',
  'editorUnnecessaryCode.border': 'high contrast',
  // Window outline drawn with a custom title bar; NOTT draws no window border.
  'window.activeBorder': 'no window outline',
  'window.inactiveBorder': 'no window outline',
  // Outlines around highlights. Highlights in NOTT are fills, never fill and line.
  'editor.selectionHighlightBorder': 'fill only',
  'editor.wordHighlightBorder': 'fill only',
  'editor.wordHighlightStrongBorder': 'fill only',
  'editor.wordHighlightTextBorder': 'fill only',
  'editor.findMatchBorder': 'fill only',
  'editor.findMatchHighlightBorder': 'fill only',
  'editor.findRangeHighlightBorder': 'fill only',
  'editor.rangeHighlightBorder': 'fill only',
  'editor.symbolHighlightBorder': 'fill only',
  'searchEditor.findMatchBorder': 'fill only',
  'peekViewEditor.matchHighlightBorder': 'fill only',
  'terminal.findMatchBorder': 'fill only',
  'terminal.findMatchHighlightBorder': 'fill only',
  'diffEditor.insertedTextBorder': 'fill only',
  'diffEditor.removedTextBorder': 'fill only',
  'editorError.border': 'squiggles only',
  'editorWarning.border': 'squiggles only',
  'editorInfo.border': 'squiggles only',
  'editorHint.border': 'squiggles only',
  // Text keeps its syntax color inside matches, selections and bracket boxes.
  'editor.findMatchForeground': 'keep syntax color',
  'editor.findMatchHighlightForeground': 'keep syntax color',
  'editorBracketMatch.foreground': 'keep syntax color',
  'terminal.selectionForeground': 'keep ANSI color',
};

const FONT_STYLES = new Set(['', 'italic', 'bold', 'underline', 'strikethrough']);
const known = new Map(reference.keys.map((k) => [k.key, k]));
const errors = [];
const fail = (msg) => errors.push(msg);

for (const key of Object.keys(LEFT_TO_VSCODE)) {
  if (!known.has(key)) fail(`LEFT_TO_VSCODE lists ${key}, which is not in the reference`);
}

const palette = loadPalette();

for (const variant of VARIANTS) {
  const label = variant.file;
  const onDisk = readFileSync(themePath(variant), 'utf8');
  const fresh = buildTheme(variant, palette);
  if (onDisk !== serialize(fresh)) fail(`${label} is out of date: run npm run build`);

  const theme = JSON.parse(onDisk);
  const colors = theme.colors;
  const set = new Set(Object.keys(colors));

  for (const [key, value] of Object.entries(colors)) {
    const ref = known.get(key);
    if (!ref) fail(`${label}: unknown key ${key}`);
    if (!isHex(value)) fail(`${label}: ${key} is not a hex color: ${value}`);
    else if (ref?.translucent && isOpaque(value)) fail(`${label}: ${key} must be translucent, got ${value}`);
    if (key in LEFT_TO_VSCODE) fail(`${label}: ${key} is set but listed as left to VS Code`);
  }

  const missing = reference.keys.map((k) => k.key).filter((k) => !set.has(k) && !(k in LEFT_TO_VSCODE));
  for (const key of missing) fail(`${label}: ${key} is neither set nor listed as left to VS Code`);

  // Syntax colors must come from the palette.
  const v = palette.variants[variant.id];
  const allowed = new Set(
    [...Object.entries(v).filter(([k]) => k !== 'ansi').map(([, h]) => h), palette.core].map((h) => h.toUpperCase()),
  );
  for (const rule of theme.tokenColors) {
    const { foreground, fontStyle } = rule.settings;
    if (!allowed.has(String(foreground).toUpperCase())) fail(`${label}: token rule "${rule.name}" uses ${foreground}, not a palette color`);
    for (const part of String(fontStyle ?? '').split(' ')) {
      if (!FONT_STYLES.has(part)) fail(`${label}: token rule "${rule.name}" has font style "${fontStyle}"`);
    }
    const scopes = Array.isArray(rule.scope) ? rule.scope : [rule.scope];
    if (!scopes.length || scopes.some((s) => typeof s !== 'string' || !s.trim())) fail(`${label}: token rule "${rule.name}" has an empty scope`);
  }
  for (const [selector, value] of Object.entries(theme.semanticTokenColors)) {
    const fg = typeof value === 'string' ? value : value.foreground;
    if (fg !== undefined && !allowed.has(fg.toUpperCase())) fail(`${label}: semantic token ${selector} uses ${fg}, not a palette color`);
  }

  const total = reference.keys.length;
  console.log(
    `${label}: ${set.size} of ${total} keys set, ${Object.keys(LEFT_TO_VSCODE).length} left to VS Code, ` +
      `${theme.tokenColors.length} token rules, ${Object.keys(theme.semanticTokenColors).length} semantic rules`,
  );
}

// The same scope must not appear twice within one theme's token rules.
{
  const theme = JSON.parse(readFileSync(themePath(VARIANTS[0]), 'utf8'));
  const seen = new Map();
  for (const rule of theme.tokenColors) {
    for (const scope of [rule.scope].flat()) {
      if (seen.has(scope)) fail(`scope "${scope}" appears in "${seen.get(scope)}" and "${rule.name}"`);
      seen.set(scope, rule.name);
    }
  }
}

console.log(`Reference: ${reference.source} (approved ${reference.approved})`);
if (errors.length) {
  for (const e of errors) console.error(`  ${e}`);
  console.error(`${errors.length} problem${errors.length === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log('OK');
