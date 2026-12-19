// Refreshes scripts/data/theme-colors.json from the VS Code theme color
// reference. Run it when VS Code adds or removes keys, then run validate.
//
//   npm run update-keys

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/references/theme-color.md';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'data/theme-colors.json');

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`${SOURCE}: HTTP ${res.status}`);
const text = await res.text();

const approved = text.match(/^DateApproved:\s*(.+)$/m)?.[1].trim() ?? '';
const keys = [];
let section = '';
for (const line of text.split('\n')) {
  const heading = line.match(/^##+\s+(.+)/);
  if (heading) {
    section = heading[1].trim();
    continue;
  }
  const item = line.match(/^- `([A-Za-z0-9_.-]+)`:?\s*(.*)$/);
  if (!item) continue;
  const [, key, description] = item;
  keys.push({
    key,
    section,
    // The reference says which colors must stay translucent so they do not
    // hide what is under them.
    translucent: /must not be opaque/i.test(description),
  });
}

if (keys.length < 500) throw new Error(`Only ${keys.length} keys found; the page format may have changed.`);

writeFileSync(OUT, `${JSON.stringify({ source: SOURCE, approved, keys }, null, 2)}\n`);
console.log(`${keys.length} keys written to ${OUT}`);
