import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const sample = new URL('examples/hello-orion.orion-plugin/', root);

test('starter is current, inline, permission-free, and carries the MIT notice', async () => {
  execFileSync(process.execPath, ['scripts/build-example.mjs', '--check'], { cwd: root });
  assert.deepEqual((await readdir(sample)).sort(), ['orion-plugin.json', 'ui.html']);
  const manifest = JSON.parse(await readFile(new URL('orion-plugin.json', sample), 'utf8'));
  const [app] = manifest.contributes.apps;
  assert.deepEqual(manifest.activationEvents, [`onApp:${app.id}`]);
  assert.ok(manifest.contributes.commands.every(command => command.app === app.id));
  assert.equal(manifest.apiVersion, '1');
  assert.deepEqual(manifest.permissions, []);
  assert.deepEqual(manifest.entrypoints, { ui: 'ui.html' });
  const html = await readFile(new URL(manifest.entrypoints.ui, sample), 'utf8');
  assert.ok(html.includes((await readFile(new URL('LICENSE', root), 'utf8')).trimEnd()));
  assert.match(html, /<body data-orion-appearance="v1" data-orion-skin="standard">/);
  assert.doesNotMatch(html, /<\s*(?:link|iframe|form)\b|<\s*script\s+|\son\w+\s*=|@import/);
  const script = /<script>([\s\S]+)<\/script>/.exec(html)?.[1];
  assert.ok(script);
  assert.doesNotThrow(() => new vm.Script(script));
});

test('appearance adapter scopes theme changes, restores Original, and unsubscribes', async () => {
  const css = new Map();
  const style = { setProperty: (name, value) => css.set(name, value) };
  const rootElement = { dataset: {} };
  let removed = false;
  const sheet = { sheet: { cssRules: [{ style }], insertRule: () => 0 }, remove: () => { removed = true; } };
  const document = { documentElement: rootElement, createElement: () => sheet, head: { append() {} } };
  const window = {};
  const context = { window, document };
  vm.runInNewContext(await readFile(new URL('kit/appearance.js', root), 'utf8'), context);
  assert.doesNotThrow(context.connectOrionAppearance());
  assert.deepEqual(rootElement.dataset, {});

  const colors = {
    background: '#111', panel: '#222', raised: '#333', text: '#eee', secondary: '#ddd',
    muted: '#ccc', line: '#555', hover: '#444', accent: '#ffd', onAccent: '#121', error: '#faa',
  };
  const dark = { version: 1, mode: 'orion', colorScheme: 'dark', colors, radii: { small: 3, medium: 6, large: 9 } };
  let notify;
  const stop = context.connectOrionAppearance({ get: () => null, subscribe(listener) {
    notify = listener;
    return () => { notify = undefined; };
  } });
  assert.deepEqual(rootElement.dataset, {});
  notify(dark);
  assert.equal(rootElement.dataset.osdkTheme, 'orion');
  assert.equal(style.colorScheme, 'dark');
  assert.equal(css.get('--osdk-on-accent'), '#121');
  assert.equal(css.get('--osdk-surface-reading'), colors.panel);
  assert.equal(css.get('--osdk-radius-medium'), '6px');
  const surfaces = { reading: '#7777', control: '#8888' };
  notify({ ...dark, surfaces, colorScheme: 'light' });
  assert.equal(style.colorScheme, 'light');
  assert.equal(css.get('--osdk-surface-control'), '#8888');
  notify({ ...dark, surfaces, reduceTransparency: true });
  assert.equal(css.get('--osdk-surface-control'), colors.raised);
  notify({ ...dark, mode: 'original' });
  assert.deepEqual(rootElement.dataset, {});
  notify(dark);
  stop();
  assert.deepEqual(rootElement.dataset, {});
  assert.equal(notify, undefined);
  assert.equal(removed, true);
});
