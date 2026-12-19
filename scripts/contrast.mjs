// Prints WCAG contrast ratios for the main text and ground pairs of each theme,
// read from the built theme files.
//
//   npm run contrast

import { readFileSync } from 'node:fs';
import { VARIANTS, themePath } from './build.mjs';
import { contrast, over, isOpaque } from './lib/color.mjs';

// [label, text key, ground key, ground under a translucent ground, note]
const PAIRS = [
  ['Editor text', 'editor.foreground', 'editor.background'],
  ['Comments', '@comment', 'editor.background'],
  ['Line numbers', 'editorLineNumber.foreground', 'editor.background', null, 'by design, not body text'],
  ['Active line number', 'editorLineNumber.activeForeground', 'editor.lineHighlightBackground'],
  ['Text on the current line', 'editor.foreground', 'editor.lineHighlightBackground'],
  ['Text on the selection', 'editor.foreground', 'editor.selectionBackground'],
  ['Text on the current find match', 'editor.foreground', 'editor.findMatchBackground', 'editor.background'],
  ['Side bar text', 'sideBar.foreground', 'sideBar.background'],
  ['Selected list item', 'list.activeSelectionForeground', 'list.activeSelectionBackground'],
  ['Active tab', 'tab.activeForeground', 'tab.activeBackground'],
  ['Inactive tab', 'tab.inactiveForeground', 'tab.inactiveBackground'],
  ['Title bar text', 'titleBar.activeForeground', 'titleBar.activeBackground'],
  ['Status bar text', 'statusBar.foreground', 'statusBar.background'],
  ['Panel title', 'panelTitle.activeForeground', 'panel.background'],
  ['Terminal text', 'terminal.foreground', 'terminal.background'],
  ['Input text', 'input.foreground', 'input.background', 'sideBar.background'],
  ['Input placeholder', 'input.placeholderForeground', 'input.background', 'sideBar.background'],
  ['Popover text', 'editorWidget.foreground', 'editorWidget.background'],
  ['Primary button text', 'button.foreground', 'button.background'],
  ['Primary button text, hover', 'button.foreground', 'button.hoverBackground'],
  ['Secondary button text', 'button.secondaryForeground', 'button.secondaryBackground'],
  ['Activity bar badge', 'activityBarBadge.foreground', 'activityBarBadge.background'],
  ['Focus ring on the editor', 'focusBorder', 'editor.background', null, 'non-text, 3:1 needed'],
  ['Focus ring on the side bar', 'focusBorder', 'sideBar.background', null, 'non-text, 3:1 needed'],
];

const ACCENTS = ['rose', 'red', 'orange', 'yellow', 'emerald', 'cyan', 'blue', 'violet'];

const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'below');
const pad = (s, n) => String(s).padEnd(n);
const palette = JSON.parse(readFileSync(new URL('../src/palette.json', import.meta.url), 'utf8'));

for (const variant of VARIANTS) {
  const theme = JSON.parse(readFileSync(themePath(variant), 'utf8'));
  const col = theme.colors;
  const p = palette.variants[variant.id];
  const get = (key) => (key.startsWith('@') ? p[key.slice(1)] : col[key]);

  console.log(`\n${variant.name}`);
  console.log(`${pad('Pair', 32)}${pad('Text', 11)}${pad('Ground', 11)}${pad('Ratio', 9)}Level`);
  for (const [label, textKey, groundKey, underKey, note] of PAIRS) {
    let ground = get(groundKey);
    if (!isOpaque(ground)) ground = over(ground, get(underKey ?? 'editor.background'));
    const text = get(textKey);
    const r = contrast(text, ground);
    console.log(`${pad(label, 32)}${pad(text, 11)}${pad(ground, 11)}${pad(r.toFixed(2) + ':1', 9)}${grade(r)}${note ? `  (${note})` : ''}`);
  }
  const accents = ACCENTS.map((k) => [k, contrast(p[k], p.base)]);
  const low = accents.reduce((a, b) => (b[1] < a[1] ? b : a));
  console.log(`${pad('Syntax accents on the editor', 32)}${accents.map(([k, r]) => `${k} ${r.toFixed(1)}`).join(', ')}`);
  console.log(`${pad('Lowest accent', 32)}${low[0]} ${low[1].toFixed(2)}:1 ${grade(low[1])}`);
}
console.log(`\nCore rose ${palette.core} is the caret only: white text on it would be ${contrast('#FFFFFF', palette.core).toFixed(2)}:1.`);
