<p align="center">
  <img src="icon.png" width="128" height="128" alt="Nótt, the mascot of the NOTT theme">
</p>

# NOTT Theme for Visual Studio Code

Three color themes from [NOTT](https://nottlab.org):

- NOTT Nótt is the dark theme. Nótt is the night in Norse myth.
- NOTT Rökkr is the graphite theme, on the greys of the NOTT console. Rökkr is the twilight between night and day.
- NOTT Dagr is the light theme. Dagr is the day.

The palette and its spec are at [nottlab.org/theme](https://nottlab.org/theme).

![NOTT Nótt in Visual Studio Code](images/hero-nott.png)

![NOTT Rökkr in Visual Studio Code](images/hero-rokkr.png)

![NOTT Dagr in Visual Studio Code](images/hero-dagr.png)

![Python, Go, Rust and shell in Nótt; CSS, HTML, YAML and Markdown in Dagr](images/languages.png)

## Install

### Visual Studio Marketplace

1. Open the Extensions view: `Ctrl+Shift+X`, or `Cmd+Shift+X` on macOS.
2. Search for **NOTT Theme** and select **Install**.
3. Run **Preferences: Color Theme** from the Command Palette and choose **NOTT Nótt**, **NOTT Rökkr** or **NOTT Dagr**.

From a terminal:

```sh
code --install-extension nott-theme.nott-theme
```

The listing is [nott-theme.nott-theme](https://marketplace.visualstudio.com/items?itemName=nott-theme.nott-theme).

### Open VSX

VSCodium and other editors that install from Open VSX can find the theme at [open-vsx.org/extension/nott-theme/nott-theme](https://open-vsx.org/extension/nott-theme/nott-theme), or install it from a terminal:

```sh
codium --install-extension nott-theme.nott-theme
```

### From a .vsix file

1. Download `nott-theme-<version>.vsix` from the [releases page](https://github.com/nott-theme/vscode/releases).
2. In the Extensions view, open the **...** menu and choose **Install from VSIX...**, or run:

```sh
code --install-extension nott-theme-1.1.0.vsix
```

## Follow the system appearance

To have VS Code use Nótt when your system is in dark mode and Dagr when it is in light mode, add this to `settings.json`:

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredDarkColorTheme": "NOTT Nótt",
  "workbench.preferredLightColorTheme": "NOTT Dagr"
}
```

For the graphite dark, set `workbench.preferredDarkColorTheme` to `NOTT Rökkr`.

## Colors

| Role | Nótt | Rökkr | Dagr | Used for |
| --- | --- | --- | --- | --- |
| Rose | `#FD86A6` | `#FD86A6` | `#BC1F4F` | Keywords, storage, control flow |
| Emerald | `#71E5AC` | `#71E5AC` | `#0D7C59` | Functions and methods |
| Blue | `#99C1FD` | `#99C1FD` | `#3764CD` | Classes, types, interfaces, links |
| Cyan | `#61EDED` | `#61EDED` | `#137C96` | Built-ins, primitive types, regex, escapes, tags |
| Yellow | `#F6D768` | `#F6D768` | `#8E6C0B` | Strings |
| Orange | `#FDA66F` | `#FDA66F` | `#954808` | Numbers, booleans, null; parameters in italic |
| Violet | `#9E95FC` | `#9E95FC` | `#793CBB` | `this`, `self`, constants and generics, in italic |
| Comment | `#828FA1` | `#8F9CAE` | `#5B697B` | Comments, in italic |
| Red | `#FD7D55` | `#FD7D55` | `#D33E0D` | Errors, invalid code, deletions |
| Text | `#ECECF0` | `#EEEEEE` | `#17171B` | Variables and punctuation |

The editor background is `#151517` in Nótt, `#242424` in Rökkr and `#FFFFFF` in Dagr. Against it, each accent has a contrast ratio of at least 7:1 in Nótt, 6:1 in Rökkr and 4.5:1 in Dagr. The caret is the NOTT rose, `#F43F5E`. Primary buttons use a darker rose, `#DF274E`, so their white labels reach 4.6:1.

## Development

The files in `themes/` are built from `src/palette.json` and the mappings in `src/`. Edit those, not the built files.

```sh
npm ci
npm run build        # write themes/*.json
npm run validate     # check every key against the VS Code theme color reference
npm run contrast     # print contrast ratios for the main pairs
npm run screenshots  # render the images in images/
npx @vscode/vsce package
```

`samples/` has a short file in each language the theme is checked against. When VS Code adds theme keys, run `npm run update-keys` to refresh the reference list; `npm run validate` then lists the new keys.

## License

[MIT](LICENSE)
