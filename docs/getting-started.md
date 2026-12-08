# Build your first plugin

This preview installs **local directory packages**, not ZIP files, remote repos, or marketplace entries. You need an Orion Studio developer build with local plugin installation; live appearance additionally requires appearance v1. Manifest `apiVersion: "1"` and `engines.orion: "*"` alone do not guarantee appearance support. If the API is missing, the sample uses its own styling. The steps below describe local installation on compatible developer builds; the exact starter has not yet been smoke-tested in Studio.

## Install Hello Orion

1. Download or clone this SDK. Keep the two files in `examples/hello-orion.orion-plugin/` together.
2. In Studio, open **Control Panel → Plugins → Install package** and select the folder. Review the package before installing. Hello Orion requests no permissions.
3. Launch **Hello Orion** from Spotlight. Add a note, then switch between **Orion** and **Original** in Studio’s plugin appearance controls, when available. The document and notes stay in place during an appearance change. Closing the plugin or reloading it clears its notes.

## Make your own

```text
my-plugin.orion-plugin/
├── orion-plugin.json
└── ui.html
```

Copy the [starter manifest](../examples/hello-orion.orion-plugin/orion-plugin.json) and set your own reverse-domain `id` (for example, `dev.example.scratchpad`), `name`, `publisher`, and version. Set the app ID in `contributes.apps`, the matching `onApp:<id>` activation event, and the `app` reference in each command. Set `entrypoints.ui` to the relative path to your entrypoint. Keep `permissions` empty unless you use a supported capability that needs one. Unknown manifest keys and unsupported contributions can prevent installation.

Use a self-contained HTML entrypoint with inline CSS and classic scripts. Attach event handlers with `addEventListener`. Don’t rely on external scripts, style sheets, ES module imports, inline `onclick` attributes, form submission, nested frames, or network access. UI plugins are isolated from Studio’s shell, native APIs, and filesystem. Use regular files with relative paths inside the directory; symlinks aren’t supported. The preview accepts at most 512 files, 5 MiB per file, 64 KiB for the manifest, and 25 MiB total.

See [Appearance](appearance.md) to adopt the host’s colors and controls, or [Runtime](runtime.md) to add private storage and notifications. The kit only covers UI and does not add runtime capabilities.
