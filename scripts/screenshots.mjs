// Renders the README images from the built themes.
//
//   npm run screenshots
//
// Code is highlighted with shiki, which loads themes/*.json as they are. The
// window around the code is drawn with the same theme's workbench colors. The
// pages go to .shots/; each one is then captured at twice its CSS size with
// headless Firefox (set FIREFOX to its binary if it is not in the usual place).
// Without Firefox, open the pages and capture them at 2x by hand.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { createHighlighter } from 'shiki';
import { VARIANTS, themePath } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '.shots');
const images = join(root, 'images');

const MONO = '"Geist Mono", "GeistMono NFM", ui-monospace, "SF Mono", Menlo, monospace';
const UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const LANGS = {
  ts: 'typescript', js: 'javascript', py: 'python', go: 'go', rs: 'rust', css: 'css',
  html: 'html', json: 'json', yaml: 'yaml', md: 'markdown', diff: 'diff', sh: 'shellscript',
};

const themes = Object.fromEntries(VARIANTS.map((v) => [v.id, JSON.parse(readFileSync(themePath(v), 'utf8'))]));
const highlighter = await createHighlighter({ themes: Object.values(themes), langs: Object.values(LANGS) });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sample = (file) => readFileSync(join(root, 'samples', file), 'utf8').replace(/\n$/, '');

// Highlighted lines as HTML. A decoration is { line, text, nth, cls }: the nth
// occurrence of text on that 1-based line. A caret goes after its text.
function highlight(file, variant, { from = 1, to = Infinity, decorations = [] } = {}) {
  const theme = themes[variant];
  const lang = LANGS[file.split('.').pop()];
  const source = sample(file);
  const rows = source.split('\n');
  decorations = decorations.map((d) => {
    let at = -1;
    for (let k = 0; k < (d.nth ?? 1); k++) at = rows[d.line - 1].indexOf(d.text, at + 1);
    if (at < 0) throw new Error(`${file}:${d.line}: "${d.text}" not found`);
    const end = at + d.text.length;
    return d.cls === 'caret' ? { ...d, from: end, to: end } : { ...d, from: at, to: end };
  });
  const { tokens } = highlighter.codeToTokens(source, { lang, theme: theme.name });
  return tokens.slice(from - 1, to).map((line, i) => {
    const n = from + i;
    const marks = decorations.filter((d) => d.line === n);
    let col = 0;
    let html = '';
    for (const t of line) {
      const style = [`color:${t.color}`];
      if (t.fontStyle & 1) style.push('font-style:italic');
      if (t.fontStyle & 2) style.push('font-weight:600');
      if (t.fontStyle & 4) style.push('text-decoration:underline');
      if (t.fontStyle & 8) style.push('text-decoration:line-through');
      // Split the token where a decoration starts or ends.
      const cuts = new Set([0, t.content.length]);
      for (const m of marks) for (const c of [m.from - col, m.to - col]) if (c > 0 && c < t.content.length) cuts.add(c);
      const points = [...cuts].sort((a, b) => a - b);
      for (let k = 0; k < points.length - 1; k++) {
        const text = t.content.slice(points[k], points[k + 1]);
        const at = col + points[k];
        const cls = marks.filter((m) => at >= m.from && at < m.to).map((m) => m.cls).join(' ');
        if (marks.some((m) => m.cls === 'caret' && m.from === at && at > 0)) html += '<i class="caret"></i>';
        html += `<span${cls ? ` class="${cls}"` : ''} style="${style.join(';')}">${esc(text)}</span>`;
      }
      col += t.content.length;
    }
    if (marks.some((m) => m.cls === 'caret' && m.from >= col)) html += '<i class="caret"></i>';
    return { n, html };
  });
}

// Small outline icons for the activity bar, drawn for these images.
const ICONS = {
  files: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.5 14.5l5 5"/>',
  branch: '<circle cx="7" cy="5.5" r="2"/><circle cx="7" cy="18.5" r="2"/><circle cx="17" cy="8.5" r="2"/><path d="M7 7.5v9M17 10.5c0 4-10 2-10 6"/>',
  debug: '<path d="M8 5.5l11 6.5-11 6.5z"/>',
  blocks: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" transform="rotate(12 16.75 7.25)"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${ICONS[name]}</svg>`;

function page(title, width, height, css, body) {
  return `<!DOCTYPE html>
<html lang="en" style="zoom:2">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<style>
*{box-sizing:border-box;margin:0}
html,body{width:${width}px;height:${height}px;overflow:hidden}
body{font:13px/1.4 ${UI};-webkit-font-smoothing:antialiased}
pre,code,.mono{font-family:${MONO};font-variant-ligatures:none}
.code,.term{tab-size:4}
${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

// A workbench window: title bar, activity bar, explorer, editor, terminal, status bar.
function hero(variant, spec) {
  const c = themes[variant].colors;
  const t = themes[variant];
  const lines = highlight(spec.file, variant, { from: spec.from, to: spec.to, decorations: spec.decorations });
  const ansi = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White']
    .flatMap((n) => [`terminal.ansi${n}`, `terminal.ansiBright${n}`]);
  const term = spec.terminal
    .map((l) => esc(l).replace(/«(\w+)\|([^»]*)»/g, (_, k, s) => `<span style="color:${c[`terminal.ansi${k}`]}">${s}</span>`))
    .join('\n');
  const width = 1280;
  const height = 800;

  const css = `
body{background:${c['titleBar.activeBackground']};color:${c.foreground}}
.win{display:grid;grid-template-rows:38px 1fr 24px;height:100%}
.title{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 14px;color:${c['titleBar.activeForeground']};background:${c['titleBar.activeBackground']}}
.dots{display:flex;gap:8px}.dots i{width:12px;height:12px;border-radius:50%;background:${c['tab.inactiveForeground']};opacity:.35}
.cc{width:420px;height:24px;border-radius:6px;background:${c['commandCenter.background']};color:${c['commandCenter.foreground']};display:flex;align-items:center;justify-content:center;font-size:12.5px}
.main{display:grid;grid-template-columns:48px 248px 1fr;min-height:0}
.act{background:${c['activityBar.background']};display:flex;flex-direction:column;align-items:center;padding-top:6px;gap:4px}
.act span{width:48px;height:46px;display:grid;place-items:center;color:${c['activityBar.inactiveForeground']};position:relative}
.act span.on{color:${c['activityBar.foreground']}}
.act span.on::before{content:"";position:absolute;left:0;top:11px;bottom:11px;width:2px;background:${c['activityBar.activeBorder']}}
.act b{position:absolute;right:8px;bottom:9px;min-width:16px;height:16px;border-radius:8px;font:600 9.5px/16px ${UI};text-align:center;background:${c['activityBarBadge.background']};color:${c['activityBarBadge.foreground']}}
.side{background:${c['sideBar.background']};color:${c['sideBar.foreground']};font-size:13px;min-width:0}
.side h2{font:500 11px/35px ${UI};letter-spacing:.06em;text-transform:uppercase;padding-left:20px;color:${c['sideBarTitle.foreground']}}
.side h3{font:600 11px/22px ${UI};letter-spacing:.04em;text-transform:uppercase;padding-left:8px;color:${c['sideBarSectionHeader.foreground']}}
.row{height:22px;display:flex;align-items:center;gap:6px;white-space:nowrap;position:relative}
.row .tw{width:16px;text-align:center;color:${c['icon.foreground']};font-size:10px}
.row .g{margin-left:auto;padding-right:14px;font-size:12px}
.row.sel{background:${c['list.activeSelectionBackground']};color:${c['list.activeSelectionForeground']}}
.row.hov{background:${c['list.hoverBackground']}}
.row .guide{position:absolute;left:19px;top:0;bottom:0;border-left:1px solid ${c['tree.indentGuidesStroke']}}
.ext{display:inline-block;width:14px;font:600 8.5px/1 ${UI};text-align:center}
.ed{display:grid;grid-template-rows:35px 22px 1fr auto;min-width:0;background:${c['editor.background']}}
.tabs{display:flex;background:${c['editorGroupHeader.tabsBackground']}}
.tab{display:flex;align-items:center;gap:8px;padding:0 12px 0 14px;font-size:13px;color:${c['tab.inactiveForeground']};background:${c['tab.inactiveBackground']};border-right:1px solid ${c['tab.border']}}
.tab.on{background:${c['tab.activeBackground']};color:${c['tab.activeForeground']}}
.tab .x{width:16px;text-align:center;color:${c['tab.inactiveForeground']};font-size:13px}
.tab .dot{width:8px;height:8px;border-radius:50%;background:${c['tab.inactiveForeground']};margin:0 4px}
.crumbs{display:flex;align-items:center;gap:6px;padding-left:16px;font-size:12.5px;color:${c['breadcrumb.foreground']};background:${c['breadcrumb.background']}}
.crumbs .sep{opacity:.7}
.code{position:relative;min-height:0;padding-top:2px;overflow:hidden;font:13px/20px ${MONO};color:${c['editor.foreground']}}
.ln{display:flex;height:20px;white-space:pre;position:relative}
.ln .no{flex:none;width:50px;text-align:right;color:${c['editorLineNumber.foreground']}}
.ln .gw{flex:none;width:26px;position:relative}
.ln.cur{background:${c['editor.lineHighlightBackground']}}
.ln.cur .no{color:${c['editorLineNumber.activeForeground']}}
.ln .gut{position:absolute;left:9px;top:0;width:3px;height:20px}
.ln .gut.mod{background:${c['editorGutter.modifiedBackground']}}
.ln .gut.add{background:${c['editorGutter.addedBackground']}}
.ln .txt{position:relative}
.ig{position:absolute;top:0;bottom:0;border-left:1px solid ${c['editorIndentGuide.background1']}}
.ig.on{border-color:${c['editorIndentGuide.activeBackground1']}}
.sel{background:${c['editor.selectionBackground']}}
.hl{background:${c['editor.selectionHighlightBackground']}}
.caret{display:inline-block;width:2px;height:18px;margin-right:-2px;vertical-align:-4px;background:${c['editorCursor.foreground']}}
.panel{border-top:1px solid ${c['panel.border']};background:${c['panel.background']};height:214px;display:grid;grid-template-rows:35px 1fr}
.ptabs{display:flex;gap:20px;padding-left:20px;font:500 11px/35px ${UI};letter-spacing:.04em;text-transform:uppercase;color:${c['panelTitle.inactiveForeground']}}
.ptabs .on{color:${c['panelTitle.activeForeground']};box-shadow:inset 0 -1px ${c['panelTitle.activeBorder']}}
.term{padding:4px 20px;font:13px/19px ${MONO};color:${c['terminal.foreground']};background:${c['terminal.background']};white-space:pre}
.tcur{display:inline-block;width:8px;height:16px;vertical-align:-3px;background:${c['terminalCursor.foreground']}}
.status{display:flex;align-items:center;gap:16px;padding:0 12px;font-size:12px;color:${c['statusBar.foreground']};background:${c['statusBar.background']}}
.status .r{margin-left:auto;display:flex;gap:18px}
`;

  // Indent guides from leading spaces, two per level.
  const guides = (html, n) => {
    const text = html.replace(/<[^>]+>/g, '');
    const lead = text.length - text.trimStart().length;
    const unit = spec.indent ?? 2;
    const depth = text.trim() ? Math.floor(lead / unit) : spec.blankDepth?.[n] ?? 0;
    let g = '';
    for (let d = 0; d < depth; d++) {
      const on = spec.activeGuide && d === spec.activeGuide.depth && n >= spec.activeGuide.from && n <= spec.activeGuide.to;
      g += `<i class="ig${on ? ' on' : ''}" style="left:calc(${d * unit}ch)"></i>`;
    }
    return g;
  };

  const code = lines
    .map(({ n, html }) => {
      const cur = n === spec.current ? ' cur' : '';
      const gut = spec.gutter?.[n] ? `<i class="gut ${spec.gutter[n]}"></i>` : '';
      return `<div class="ln${cur}"><span class="no">${n}</span><span class="gw">${gut}</span><span class="txt">${guides(html, n)}${html}</span></div>`;
    })
    .join('');

  const tree = spec.tree
    .map(([depth, label, kind, git]) => {
      const pad = 8 + depth * 12;
      const tw = kind === 'dir' ? '⌄' : '';
      const color = git ? c[`gitDecoration.${git}ResourceForeground`] : '';
      const letter = { modified: 'M', untracked: 'U', added: 'A', ignored: '' }[git] ?? '';
      const cls = kind === 'sel' ? ' sel' : '';
      const guide = depth > 0 ? '<i class="guide"></i>' : '';
      return `<div class="row${cls}" style="padding-left:${pad}px">${guide}<span class="tw">${tw}</span><span${color ? ` style="color:${color}"` : ''}>${esc(label)}</span><span class="g" style="color:${color}">${letter}</span></div>`;
    })
    .join('');

  const tabs = spec.tabs
    .map((name, i) => `<div class="tab${i === 0 ? ' on' : ''}"><span>${esc(name)}</span>${i === 0 ? '<span class="x">×</span>' : i === 1 ? '<span class="dot"></span>' : '<span class="x"></span>'}</div>`)
    .join('');

  const body = `
<div class="win">
  <div class="title"><div class="dots"><i></i><i></i><i></i></div><div class="cc">${esc(spec.project)}</div><div></div></div>
  <div class="main">
    <nav class="act">
      <span class="on">${icon('files')}</span><span>${icon('search')}</span><span>${icon('branch')}<b>3</b></span><span>${icon('debug')}</span><span>${icon('blocks')}</span>
    </nav>
    <aside class="side"><h2>Explorer</h2><h3>⌄ ${esc(spec.project)}</h3>${tree}</aside>
    <section class="ed">
      <div class="tabs">${tabs}</div>
      <div class="crumbs">${spec.crumbs.map(esc).join('<span class="sep">›</span>')}</div>
      <div class="code">${code}</div>
      <div class="panel"><div class="ptabs"><span>Problems</span><span>Output</span><span class="on">Terminal</span><span>Ports</span></div><div class="term">${term}</div></div>
    </section>
  </div>
  <footer class="status"><span>${esc(spec.branch)}</span><span>0 problems</span><div class="r">${spec.status.map((s) => `<span>${esc(s)}</span>`).join('')}</div></footer>
</div>`;
  return { html: page(`${t.name}`, width, height, css, body), width, height };
}

// A grid of small editors, one language each.
function grid(cells, columns) {
  const cellW = 470;
  const cellH = 290;
  const gap = 0;
  const width = columns * cellW + (columns - 1) * gap;
  const rows = Math.ceil(cells.length / columns);
  const height = rows * cellH + (rows - 1) * gap;
  const css = `
body{display:grid;grid-template-columns:repeat(${columns},${cellW}px);gap:${gap}px;background:#000}
.cell{height:${cellH}px;display:grid;grid-template-rows:30px 1fr;overflow:hidden}
.bar{display:flex;align-items:flex-end;justify-content:space-between;padding:0 14px 0 0}
.bar .tab{height:30px;display:flex;align-items:center;padding:0 14px;font-size:12px}
.bar .who{font-size:11.5px;line-height:30px}
.code{padding-top:10px;font:12px/19px ${MONO};overflow:hidden;clip-path:inset(0 18px 0 0);tab-size:4}
.ln{display:flex;white-space:pre}
.ln .no{flex:none;width:40px;padding-right:14px;text-align:right}
`;
  const body = cells
    .map(({ variant, file, from, to }) => {
      const c = themes[variant].colors;
      const lines = highlight(file, variant, { from, to });
      const code = lines.map(({ n, html }) => `<div class="ln"><span class="no" style="color:${c['editorLineNumber.foreground']}">${n}</span><span>${html}</span></div>`).join('');
      return `<div class="cell" style="background:${c['editor.background']};color:${c['editor.foreground']}">
  <div class="bar" style="background:${c['editorGroupHeader.tabsBackground']}"><span class="tab" style="background:${c['tab.activeBackground']};color:${c['tab.activeForeground']}">${esc(file)}</span><span class="who" style="color:${c['tab.inactiveForeground']}">${variant === 'nott' ? 'Nótt' : 'Dagr'}</span></div>
  <div class="code">${code}</div>
</div>`;
    })
    .join('\n');
  return { html: page('Languages', width, height, css, body), width, height };
}

// The TypeScript hero, shared by the two dark variants.
const WATCH_HERO = {
  file: 'watch.ts',
  from: 12,
  to: 33,
  project: 'nott-radar',
  tabs: ['watch.ts', 'radar.ts', 'stock.py'],
  crumbs: ['src', 'watch.ts', 'Watch', 'check'],
  current: 25,
  decorations: [
    { line: 25, text: 'last', cls: 'sel' },
    { line: 25, text: 'last', cls: 'caret' },
    { line: 26, text: 'last', cls: 'hl' },
    { line: 26, text: 'last', nth: 2, cls: 'hl' },
  ],
  gutter: { 25: 'mod', 26: 'mod', 27: 'add' },
  activeGuide: { depth: 2, from: 23, to: 31 },
  blankDepth: { 20: 1, 22: 2, 24: 2, 28: 2 },
  tree: [
    [0, 'src', 'dir'],
    [1, 'radar.ts', 'file', 'modified'],
    [1, 'watch.ts', 'sel', 'modified'],
    [1, 'cap.test.ts', 'file', 'untracked'],
    [1, 'stock.py', 'file'],
    [0, 'feeds', 'dir', 'ignored'],
    [1, 'nightly.csv', 'file', 'ignored'],
    [0, 'package.json', 'file'],
    [0, 'README.md', 'file'],
    [0, 'tsconfig.json', 'file'],
  ],
  terminal: [
    '«Blue|~/nott-radar» «Magenta|main» «BrightBlack|*»',
    '«Magenta|❯» git status --short',
    ' «Yellow|M» src/watch.ts',
    '«Red|??» src/cap.test.ts',
    '«Magenta|❯» npm test',
    ' «Green|✓» flags a 15% drift       «BrightBlack|2 ms»',
    ' «Red|✗» reads the last price     «BrightBlack|3 ms»',
    '   «BrightBlack|expected» «Green|119.00» «BrightBlack|received» «Red|121.40»',
    '«Magenta|❯» ',
  ],
  branch: 'main*',
  status: ['Ln 25, Col 15', 'Spaces: 2', 'UTF-8', 'TypeScript'],
};

const pages = {
  'hero-nott': hero('nott', WATCH_HERO),
  'hero-rokkr': hero('rokkr', WATCH_HERO),
  'hero-dagr': hero('dagr', {
    file: 'stock.py',
    indent: 4,
    from: 13,
    to: 36,
    project: 'nott-radar',
    tabs: ['stock.py', 'watch.ts', 'radar.go'],
    crumbs: ['src', 'stock.py', 'Warehouse', 'low'],
    current: 30,
    decorations: [
      { line: 30, text: 'Item', cls: 'sel' },
      { line: 30, text: 'Item', cls: 'caret' },
      { line: 14, text: 'Item', cls: 'hl' },
      { line: 25, text: 'Item', cls: 'hl' },
      { line: 32, text: 'Item', cls: 'hl' },
    ],
    gutter: { 29: 'mod', 30: 'mod', 31: 'mod' },
    activeGuide: { depth: 1, from: 30, to: 30 },
    blankDepth: { 18: 1, 27: 1, 31: 1 },
    tree: [
      [0, 'src', 'dir'],
      [1, 'radar.go', 'file'],
      [1, 'stock.py', 'sel', 'modified'],
      [1, 'watch.ts', 'file', 'modified'],
      [1, 'test_stock.py', 'file', 'untracked'],
      [0, 'feeds', 'dir', 'ignored'],
      [1, 'nightly.csv', 'file', 'ignored'],
      [0, 'pyproject.toml', 'file'],
      [0, 'README.md', 'file'],
    ],
    terminal: [
      '«Blue|~/nott-radar» «Magenta|main» «BrightBlack|*»',
      '«Magenta|❯» python -m pytest -q',
      '«Green|..»«Red|F»«Green|.....»                                   «BrightBlack|[100%]»',
      '«Red|FAILED» test_stock.py::test_low_sorts_by_stock',
      '«Red|1 failed», «Green|7 passed» «BrightBlack|in 0.08s»',
      '«Magenta|❯» ',
    ],
    branch: 'main*',
    status: ['Ln 30, Col 24', 'Spaces: 4', 'UTF-8', 'Python'],
  }),
  languages: grid(
    [
      { variant: 'nott', file: 'stock.py', from: 13, to: 25 },
      { variant: 'nott', file: 'radar.go', from: 14, to: 26 },
      { variant: 'nott', file: 'gtin.rs', from: 1, to: 13 },
      { variant: 'nott', file: 'sync.sh', from: 1, to: 13 },
      { variant: 'dagr', file: 'panel.css', from: 10, to: 22 },
      { variant: 'dagr', file: 'index.html', from: 1, to: 13 },
      { variant: 'dagr', file: 'watch.yaml', from: 1, to: 13 },
      { variant: 'dagr', file: 'notes.md', from: 1, to: 13 },
    ],
    4,
  ),
};

function firefox() {
  const candidates = [process.env.FIREFOX, '/Applications/Firefox.app/Contents/MacOS/firefox', '/usr/bin/firefox', '/usr/local/bin/firefox'];
  return candidates.find((p) => p && existsSync(p));
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
mkdirSync(images, { recursive: true });
const ff = firefox();
const profile = join(tmpdir(), 'nott-theme-shots');
mkdirSync(profile, { recursive: true });

for (const [name, { html, width, height }] of Object.entries(pages)) {
  const file = join(out, `${name}.html`);
  writeFileSync(file, html);
  if (!ff) {
    console.log(`${file}  ${width}x${height}, capture at 2x`);
    continue;
  }
  const png = join(images, `${name}.png`);
  execFileSync(ff, ['--headless', '--no-remote', '--profile', profile, '--screenshot', png, `--window-size=${width * 2},${height * 2}`, pathToFileURL(file).href], { stdio: 'ignore' });
  console.log(`images/${name}.png  ${width * 2}x${height * 2}`);
}
