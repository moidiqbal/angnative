import { expect, it } from 'vitest';
import { AngNativeRenderer } from './renderer';

it('reads projected text in tree order, omitting comments and following updates', () => {
  const renderer = new AngNativeRenderer();
  try {
    const span = renderer.createElement('span');
    const nested = renderer.createElement(span, 'strong');
    const title = renderer.createText('First');
    const tail = renderer.createText(' second');
    renderer.appendChild(nested, title);
    renderer.appendChild(span, renderer.createComment('internal'));
    renderer.appendChild(span, tail);
    expect(span.textContent).toBe('First second');
    renderer.setValue(title, 'Updated');
    expect(span.textContent).toBe('Updated second');
    renderer.insertBefore(span, tail, nested);
    expect(span.textContent).toBe(' secondUpdated');
    renderer.removeChild(span, tail);
    expect(span.textContent).toBe('Updated');
  } finally {
    renderer.destroy();
  }
});

it('reflects Angular id property and attribute writes independently of the native handle', () => {
  const renderer = new AngNativeRenderer();
  try {
    const host = renderer.createElement('div');
    const label = renderer.createElement(host, 'label');
    const handle = label.id;
    renderer.setProperty(label, 'id', 'food');
    expect(host.querySelector('#food')).toBe(label);
    renderer.setAttribute(label, 'id', 'updated');
    expect(label.getAttribute('id')).toBe('updated');
    expect(host.querySelector('#food')).toBeNull();
    renderer.removeAttribute(label, 'id');
    expect(label.hasAttribute('id')).toBe(false);
    expect(label.id).toBe(handle);
  } finally {
    renderer.destroy();
  }
});
