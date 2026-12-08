# Appearance API and UI Kit v1

Plugin UI can opt into Studio appearance without requesting additional permissions. Users choose **Orion** to follow Studio or **Original** to use your styling. Switching preserves the current document and in-memory state.

```html
<body data-orion-appearance="v1" data-orion-skin="standard">
  <main data-orion-ui="panel">
    <h1 data-orion-ui="title">My plugin</h1>
    <button type="button" data-orion-ui="button">Continue</button>
  </main>
</body>
```

## Choose how to style your plugin

- **Host roles:** Studio styles `panel`, `toolbar`, `title`, `muted`, `input`, and `button` when the mode is Orion. Add your own fallback CSS for Original and older builds. Unmarked controls and custom canvas/SVG content are not automatically restyled.
- **Portable kit:** Inline [`tokens.css`](../kit/tokens.css), [`controls.css`](../kit/controls.css), and [`appearance.js`](../kit/appearance.js) as shown in the starter. Call `connectOrionAppearance()` once per document and call its returned cleanup function if your UI unmounts. The kit uses its own `--osdk-` variables and opt-in classes. Don’t apply host roles and portable kit classes to the same control unless you intend for host styles to take precedence. The kit stylesheet is public; the Studio shell and default host stylesheet are not part of it.

| Use | Kit tokens or classes |
| --- | --- |
| Page and surfaces | `--osdk-background`, `--osdk-panel`, `--osdk-raised`, optional material roles exposed as `--osdk-surface-*` |
| Content | `--osdk-text` for primary text, `--osdk-secondary` for captions, `--osdk-muted` for low emphasis, `--osdk-line` for separators, `--osdk-hover` for hover fills |
| Actions | `--osdk-accent` with `--osdk-on-accent` for text placed on a filled accent; `--osdk-error` for errors (include a text message) |
| Corners | `--osdk-radius-small`, `--osdk-radius-medium`, `--osdk-radius-large` |
| Spacing and type | `--osdk-space-1/2/3/4/6` (`4/8/12/16/24px`); `--osdk-font` defaults to system UI. These are kit defaults, not host values. |
| Controls | `.osdk-panel`, `.osdk-toolbar`, `.osdk-button`, `.osdk-button--primary`, `.osdk-input`, `.osdk-empty` |

Use native, labeled controls and test readable contrast on light, dark, and custom palettes. Keep focus visible and use solid colors if material surfaces are absent or transparency is reduced. Treat the kit’s fallback palette as a starting point for your Original look, not as an official Studio theme.

## Read the host snapshot

```js
const appearance = window.orion?.appearance;
function render(snapshot) {
  if (snapshot?.version !== 1 || snapshot.mode !== 'orion') {
    // Render with your own theme.
    return;
  }
  // Use snapshot.colors for custom drawing and snapshot.surfaces for material fills.
}
render(appearance?.get());
const unsubscribe = appearance?.subscribe(render);
// Call unsubscribe?.() when your view unmounts.
```

`get()` can return `null` before a snapshot is ready. `subscribe(listener)` delivers later updates; it does not replace the initial read. Values are detached copies, and the host allows up to 32 subscriptions per frame. In v1:

| Field | Meaning |
| --- | --- |
| `version`, `revision` | Numeric `1` and a monotonic revision |
| `mode` | `orion` or `original` |
| `colorScheme`, `material` | `light` / `dark`; `solid` / `glass` |
| `reduceMotion`, `reduceTransparency` | Boolean preferences; honor them in custom rendering |
| `colors` | `background`, `panel`, `raised`, `text`, `secondary`, `muted`, `line`, `hover`, `accent`, `onAccent`, `error` |
| `surfaces` | Optional: `navigation`, `reading`, `raised`, `transient`, `control` |
| `radii` | `small`, `medium`, `large` in pixels |
