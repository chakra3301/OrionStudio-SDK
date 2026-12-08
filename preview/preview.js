// This browser-only fixture mocks the public appearance API, not Studio's runtime.
function mockAppearance() {
  const dark = {
    background: '#161b1c', panel: '#222a2a', raised: '#303b3a', text: '#edf4ef',
    secondary: '#c6d4cd', muted: '#a9b8af', line: '#788881', hover: '#34413e',
    accent: '#9cddd0', onAccent: '#162927', error: '#ffb4c0',
  };
  const light = {
    background: '#ecf1f4', panel: '#f8fafb', raised: '#e1e9ee', text: '#172c39',
    secondary: '#3e5563', muted: '#566976', line: '#8b9ea9', hover: '#d3e0e7',
    accent: '#235774', onAccent: '#fff', error: '#9a2d44',
  };
  let revision = 1;
  const listeners = new Set();
  const snapshot = theme => ({
    version: 1, revision, mode: theme === 'original' ? 'original' : 'orion',
    colorScheme: theme === 'light' ? 'light' : 'dark', material: theme === 'reduced' ? 'glass' : 'solid',
    reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    reduceTransparency: theme === 'reduced',
    colors: theme === 'light' ? light : theme === 'custom'
      ? { ...dark, accent: '#f6bf81', onAccent: '#332007' } : dark,
    radii: { small: 6, medium: 9, large: 12 },
    ...(theme === 'reduced' && { surfaces: {
      navigation: '#303b3a66', reading: '#303b3a66', raised: '#303b3a66',
      transient: '#303b3a66', control: '#303b3a66',
    } }),
  });
  let current = snapshot('dark');
  const copy = () => JSON.parse(JSON.stringify(current));
  window.orion = { appearance: {
    get: copy,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  } };
  window.addEventListener('message', event => {
    const theme = event.data?.theme;
    if (event.source !== parent || event.data?.type !== 'preview-theme' ||
        !['dark', 'light', 'custom', 'reduced', 'original'].includes(theme)) return;
    revision += 1;
    current = snapshot(theme);
    for (const listener of listeners) listener(copy());
  });
}

const frame = document.querySelector('#sample-frame');
const selector = document.querySelector('#theme');
const status = document.querySelector('#preview-status');
function sendTheme() {
  // The local preview frame has an opaque origin. Only fixture names are sent.
  frame.contentWindow.postMessage({ type: 'preview-theme', theme: selector.value }, '*');
}
async function loadSample() {
  const response = await fetch('../examples/hello-orion.orion-plugin/ui.html');
  if (!response.ok) throw new Error('Could not load Hello Orion');
  const html = await response.text();
  const scriptStart = html.indexOf('<script>');
  if (scriptStart < 0) throw new Error('Starter script missing');
  frame.addEventListener('load', () => {
    sendTheme();
    selector.disabled = false;
    status.textContent = 'Browser demo with sample palettes. Add a note, then switch themes: your note stays.';
  }, { once: true });
  selector.addEventListener('change', sendTheme);
  frame.srcdoc = `${html.slice(0, scriptStart)}<script>(${mockAppearance.toString()})();</script>${html.slice(scriptStart)}`;
}
loadSample().catch(() => {
  status.textContent = 'Could not load the sample. Serve the SDK over local HTTP and open /preview/.';
});
