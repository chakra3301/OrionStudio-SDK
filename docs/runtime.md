# Plugin runtime: local UI preview

`window.orion` is supplied inside an installed plugin, not when you open its HTML in a browser. Keep your UI usable if the runtime is unavailable. Only request the capabilities you need; Studio shows requested permissions during review. Appearance does not require a permission.

| API | Manifest permission | What it does |
| --- | --- | --- |
| `orion.request('host.getInfo')` | None | Read host and plugin identity information |
| `orion.storage.get(key)` | `storage.plugin` | Read a value in your plugin’s own namespace |
| `orion.storage.set(key, value)` | `storage.plugin` | Write a JSON value in your namespace |
| `orion.storage.delete(key)` | `storage.plugin` | Delete a key in your namespace |
| `orion.notifications.show(title, body)` | `notifications` | Ask Studio to show a notification |

For example, declare `"permissions": ["storage.plugin"]` in `orion-plugin.json` before offering saved preferences:

```js
const storage = window.orion?.storage;
try {
  const saved = await storage?.get('preferences');
  if (storage && saved == null) {
    await storage.set('preferences', { compact: false });
  }
} catch {
  // Leave the current UI usable. Show that preferences couldn’t be loaded or saved.
}
```

Use `await` in an async function or async event handler; plugin scripts are classic scripts, not modules. Storage is limited to 256 keys and 1 MiB per plugin, with a 64 KiB value/request limit. Notifications accept a title up to 100 characters and a body up to 500 characters. Treat each call as fallible and let users know when a save fails. The Hello Orion sample intentionally does not request these capabilities.

Do not depend on direct access to Studio’s filesystem, network, shell DOM, native APIs, or other plugins. This page documents a small starter subset of the runtime, not a guarantee that every host build supports other capabilities.
