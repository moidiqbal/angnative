import '@angular/compiler';
import assert from 'node:assert/strict';
import { ChangeDetectionStrategy, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class PlaylistForm {
  items = new FormArray<FormControl<string>>([
    new FormControl<string>('alpha', { nonNullable: true }),
    new FormControl<string>('beta', { nonNullable: true }),
    new FormControl<string>('gamma', { nonNullable: true }),
  ]);
}
Component({
  standalone: true, changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule],
  template: `
    @for (control of items.controls; track control) {
      <input [formControl]="control">
    }
  `,
})(PlaylistForm);

function tagNameOf(node: any): string {
  const raw = node && (node.tagName || node.tag || node.nodeName);
  return typeof raw === 'string' ? raw.toUpperCase() : '';
}

function collectInputs(root: any): any[] {
  if (root && typeof root.querySelectorAll === 'function') {
    const list = root.querySelectorAll('input');
    if (list && list.length) return Array.from(list);
  }
  const found: any[] = [];
  const visit = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (tagNameOf(node) === 'INPUT') {
      found.push(node);
      return;
    }
    const children = node.childNodes || node.children || [];
    if (children && typeof children.length === 'number') {
      for (let i = 0; i < children.length; i += 1) visit(children[i]);
    }
  };
  visit(root);
  return found;
}

function renderedValue(field: any): string {
  const props = field && field.properties;
  if (props && typeof props.get === 'function') {
    const value = props.get('value');
    if (value !== undefined && value !== null) return String(value);
  }
  return String(field && field.value !== undefined ? field.value : '');
}

function assertRenderedOrder(host: any, form: PlaylistForm, expected: string[], label: string): void {
  const fields = collectInputs(host);
  assert.equal(fields.length, expected.length, `${label}: rendered input count`);
  assert.equal(form.items.length, expected.length, `${label}: FormArray length`);
  assert.deepEqual(fields.map(renderedValue), expected, `${label}: rendered input order`);
  assert.deepEqual(form.items.value, expected, `${label}: FormArray value order`);
  for (let i = 0; i < expected.length; i += 1) {
    assert.equal(form.items.at(i)!.value, expected[i], `${label}: control at index ${i}`);
  }
}

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('playlist-form-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(PlaylistForm, { environmentInjector: env, hostElement: host });
  const form = ref.instance;

  const render = async () => {
    ref.changeDetectorRef.markForCheck();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await render();
    assertRenderedOrder(host, form, ['alpha', 'beta', 'gamma'], 'initial');

    const initialFields = collectInputs(host);
    renderer.dispatchNativeEvent(initialFields[1].id, 'input', { target: { value: 'beta-native' } });
    assert.equal(form.items.at(1)!.value, 'beta-native');
    assert.equal(form.items.at(0)!.value, 'alpha');
    assert.equal(form.items.at(2)!.value, 'gamma');
    await render();
    assertRenderedOrder(host, form, ['alpha', 'beta-native', 'gamma'], 'after native input');

    form.items.push(new FormControl<string>('delta', { nonNullable: true }));
    await render();
    assertRenderedOrder(host, form, ['alpha', 'beta-native', 'gamma', 'delta'], 'after push');

    form.items.insert(1, new FormControl<string>('epsilon', { nonNullable: true }));
    await render();
    assertRenderedOrder(host, form, ['alpha', 'epsilon', 'beta-native', 'gamma', 'delta'], 'after insert at 1');

    const movedControl = form.items.at(4)!;
    const movedId = collectInputs(host)[4].id;
    form.items.removeAt(4);
    form.items.insert(0, movedControl);
    await render();
    assertRenderedOrder(host, form, ['delta', 'alpha', 'epsilon', 'beta-native', 'gamma'], 'after reorder to front');
    const reordered = collectInputs(host);
    assert.equal(reordered[0].id, movedId, 'reordered control keeps its rendered input element');

    renderer.dispatchNativeEvent(reordered[2].id, 'input', { target: { value: 'epsilon-native' } });
    assert.equal(form.items.at(2)!.value, 'epsilon-native');
    assert.equal(form.items.at(0)!.value, 'delta');
    await render();
    assertRenderedOrder(host, form, ['delta', 'alpha', 'epsilon-native', 'beta-native', 'gamma'], 'after post-reorder native input');

    renderer.dispatchNativeEvent(reordered[1].id, 'blur', {});
    assert.equal(form.items.at(1)!.touched, true);
    assert.equal(form.items.at(0)!.touched, false);

    form.items.removeAt(1);
    await render();
    assertRenderedOrder(host, form, ['delta', 'epsilon-native', 'beta-native', 'gamma'], 'after removeAt(1)');

    form.items.removeAt(3);
    await render();
    assertRenderedOrder(host, form, ['delta', 'epsilon-native', 'beta-native'], 'after removeAt(last)');

    console.log('PASS JIT compiled ReactiveFormsModule FormArray add remove reorder and rendered input order');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
