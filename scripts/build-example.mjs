import { readFile, writeFile } from 'node:fs/promises';

const source = new URL('../example-src/', import.meta.url);
const kit = new URL('../kit/', import.meta.url);
const output = new URL('../examples/hello-orion.orion-plugin/ui.html', import.meta.url);
const inputs = new Map([
  ['tokens.css', kit], ['controls.css', kit], ['appearance.js', kit],
  ['sample.css', source], ['sample.js', source],
]);

let html = await readFile(new URL('ui.template.html', source), 'utf8');
const license = (await readFile(new URL('../LICENSE', import.meta.url), 'utf8')).trimEnd();
if (license.includes('-->') || html.split('@inline LICENSE').length !== 2) {
  throw new Error('Expected one license marker and a comment-safe license');
}
html = html.replace('@inline LICENSE', () => license);
for (const [file, dir] of inputs) {
  const marker = `/* @inline ${file} */`;
  if (html.split(marker).length !== 2) throw new Error(`Expected exactly one ${marker}`);
  const text = (await readFile(new URL(file, dir), 'utf8')).trimEnd();
  if (new RegExp(`</${file.endsWith('.js') ? 'script' : 'style'}`, 'i').test(text)) {
    throw new Error(`Unexpected inline closing tag in ${file}`);
  }
  html = html.replace(marker, () => text);
}
if (process.argv.includes('--check')) {
  if (html !== await readFile(output, 'utf8')) throw new Error('Rebuild with node scripts/build-example.mjs');
} else {
  await writeFile(output, html);
}
