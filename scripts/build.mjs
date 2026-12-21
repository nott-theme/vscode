// Builds themes/*.json from src/palette.json and the mappings in src/.
//
//   npm run build

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import roles from '../src/roles.mjs';
import workbench from '../src/workbench.mjs';
import syntax from '../src/syntax.mjs';
import semantic from '../src/semantic.mjs';
import { isHex } from './lib/color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const VARIANTS = [
  { id: 'nott', name: 'NOTT Nótt', type: 'dark', file: 'themes/nott-color-theme.json' },
  { id: 'rokkr', name: 'NOTT Rökkr', type: 'dark', file: 'themes/rokkr-color-theme.json' },
  { id: 'dagr', name: 'NOTT Dagr', type: 'light', file: 'themes/dagr-color-theme.json' },
];

export function loadPalette() {
  return JSON.parse(readFileSync(join(root, 'src/palette.json'), 'utf8'));
}

function check(where, value) {
  if (!isHex(value)) throw new Error(`${where}: expected a hex color, got ${JSON.stringify(value)}`);
}

export function buildTheme(variant, palette = loadPalette()) {
  const c = roles(palette, variant.id, variant.type);

  const colors = workbench(c);
  for (const [key, value] of Object.entries(colors)) check(`${variant.id} colors.${key}`, value);

  const tokenColors = syntax(c);
  const semanticTokenColors = semantic(c);
  for (const [key, value] of Object.entries(semanticTokenColors)) {
    const fg = typeof value === 'string' ? value : value.foreground;
    if (fg !== undefined) check(`${variant.id} semanticTokenColors.${key}`, fg);
  }

  return {
    $schema: 'vscode://schemas/color-theme',
    name: variant.name,
    type: variant.type,
    semanticHighlighting: true,
    colors,
    tokenColors,
    semanticTokenColors,
  };
}

export function serialize(theme) {
  return `${JSON.stringify(theme, null, 2)}\n`;
}

export function themePath(variant) {
  return join(root, variant.file);
}

function main() {
  const palette = loadPalette();
  for (const variant of VARIANTS) {
    const theme = buildTheme(variant, palette);
    const path = themePath(variant);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, serialize(theme));
    console.log(`${variant.file}  ${Object.keys(theme.colors).length} colors, ${theme.tokenColors.length} token rules`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
