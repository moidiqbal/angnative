import { createEnvironmentInjector, Injector } from '@angular/core';
import { Federation, angularMount } from '../packages/federation/dist/index.js';

export function start(factory, browser, manifest, loader, refresh) {
  const renderer = factory.getRenderer();
  const root = browser ? renderer.selectRootElement('angnative-root') : renderer.createElement('na-view');
  const parent = createEnvironmentInjector([], Injector.NULL);
  const create = (tag, label) => {
    const node = renderer.createElement(tag);
    renderer.appendChild(root, node);
    if (label) renderer.setValue(node, label);
    return node;
  };
  if (!browser) {
    renderer.setStyle(root, 'flex-direction', 'column');
    renderer.setStyle(root, 'gap', '12px');
  }
  const status = create('p', 'Operations');
  const buttons = manifest.entries.map(entry => {
    const button = create('button', entry.name[0].toUpperCase() + entry.name.slice(1));
    if (!browser) {
      renderer.setStyle(button, 'height', '52px');
      renderer.setStyle(button, 'width', '240px');
    }
    return { button, entry };
  });
  const refreshButton = browser && create('button', 'Check updates');
  const rollbackButton = browser && create('button', 'Rollback');
  const outlet = create('section');
  const app = new Federation(manifest, loader, angularMount(parent, factory, outlet));
  let request = 0;
  async function navigate(path) {
    const id = ++request;
    try {
      if (await app.navigate(path)) renderer.setValue(status, 'Operations / ' + app.current.version);
    } catch (error) {
      if (request === id) renderer.setValue(status, 'Unavailable: ' + error.message);
    }
    factory.end();
  }
  if (browser) {
    const showError = error => {
      renderer.setValue(status, 'Unavailable: ' + error.message);
      factory.end();
    };
    renderer.listen(refreshButton, 'click', async () => {
      try {
        const updated = await refresh();
        app.update(updated);
        await navigate(app.current?.path ?? updated.entries[0].path);
      } catch (error) { showError(error); }
    });
    renderer.listen(rollbackButton, 'click', async () => {
      if (!app.current) return;
      try {
        if (await app.rollback(app.current.path)) {
          renderer.setValue(status, 'Operations / ' + app.current.version);
          factory.end();
        }
      } catch (error) { showError(error); }
    });
  }
  for (const { button, entry } of buttons) renderer.listen(button, 'click', () => navigate(entry.path));
  factory.end();
  if (buttons.length) return navigate(buttons[0].entry.path);
}
