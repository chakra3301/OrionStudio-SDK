# Orion Studio Plugin SDK

Build local plugins for [Orion Studio](https://github.com/chakra3301/OrionStudio) and make them fit the user’s theme. This is a **developer preview**: it contains the author-facing API, a small UI kit, and **Hello Orion**, a working scratchpad example. It does not contain Studio’s source code, frontend, brand assets, or installers.

- **[Build your first plugin](docs/getting-started.md)** — package layout, local install, and compatibility.
- **[Appearance API and UI Kit](docs/appearance.md)** — live themes, design tokens, and controls.
- **[Runtime API](docs/runtime.md)** — host information, private storage, and notifications.
- **[Hello Orion starter](examples/hello-orion.orion-plugin/)** — copy the folder, change the manifest, and make it yours.
- **[Ownership and credit](docs/community.md)** — what belongs to the author and how to mention Studio.

## Try the sample

In a compatible Studio developer build, open **Control Panel → Plugins → Install package** and select `examples/hello-orion.orion-plugin`. The sample asks for no permissions and keeps notes only for the current session. Switch between **Orion** (follow Studio) and **Original** (keep the plugin’s own look) without losing an open note.

No Studio build? Open `examples/hello-orion.orion-plugin/ui.html` directly to use the standalone sample. To also try light, dark, custom, and Original appearance, run this in the repo and open <http://127.0.0.1:8091/preview/>:

```sh
python3 -m http.server 8091 --bind 127.0.0.1
```

The browser preview uses simulated appearance values. The manifest passed Studio’s validator; installation and live appearance for this exact package have not yet been verified in a Studio build.

## Edit the sample

Edit `example-src/` or `kit/`, then use Node.js 20+ to regenerate the single-file plugin and run the tests:

```sh
node scripts/build-example.mjs
node --test
```

The SDK kit and sample are [MIT-licensed](LICENSE). The license does not grant rights to Orion Studio’s app or branding. Your plugin is yours.
