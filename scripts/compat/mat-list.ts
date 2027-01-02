import '@angular/compiler';
import assert from 'node:assert/strict';
import { CommonModule } from '@angular/common';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler, ɵINJECTOR_SCOPE } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { ErrorStateMatcher, MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { BehaviorSubject } from 'rxjs';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { ElementRegistry, NativeElement } from '../../packages/core/dist/native-element';

class MaterialListProbe {
  items = new BehaviorSubject([{ name: 'Alice' }, { name: 'Bob' }]);
}
Component({
  standalone: true,
  imports: [CommonModule, MatListModule],
  template: `
    <mat-list>
      <mat-list-item *ngFor="let item of items | async">{{item.name}}</mat-list-item>
    </mat-list>`,
})(MaterialListProbe);

function hasAncestor(el: NativeElement, ancestor: NativeElement, registry: ElementRegistry): boolean {
  let current: NativeElement | null = el;
  while (current && current.parentId !== null) {
    const parent = registry.get(current.parentId);
    if (parent === ancestor) return true;
    current = parent;
  }
  return false;
}

function textOf(el: NativeElement, registry: ElementRegistry): string {
  if (el.textContent !== null) return el.textContent;
  return el.children.map(id => textOf(registry.get(id), registry)).join('');
}

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const registry = renderer.getRegistry();
  const host = renderer.createElement('material-list-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-list-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ɵINJECTOR_SCOPE, useValue: 'root' }, Platform,
    AutofillMonitor,
    _IdGenerator,
    ErrorStateMatcher,
    Directionality,
    SharedResizeObserver,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
  ], Injector.NULL as any);

  const ref = createComponent(MaterialListProbe, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const lists = host.querySelectorAll('mat-list');
    assert.equal(lists.length, 1, 'expected exactly one mat-list element');
    const list = lists[0];

    const renderedItems = () => host.querySelectorAll('mat-list-item').map(item => textOf(item, registry));

    assert.deepEqual(renderedItems(), ['Alice', 'Bob']);
    for (const item of host.querySelectorAll('mat-list-item')) {
      assert.ok(hasAncestor(item, list, registry), 'expected mat-list-item to render inside mat-list');
    }

    ref.instance.items.next([{ name: 'Updated' }]);
    await tick();
    assert.deepEqual(renderedItems(), ['Updated']);

    ref.instance.items.next([{ name: 'Carol' }, { name: 'Dave' }, { name: 'Erin' }]);
    await tick();
    assert.deepEqual(renderedItems(), ['Carol', 'Dave', 'Erin']);

    ref.instance.items.next([]);
    await tick();
    assert.deepEqual(renderedItems(), []);

    console.log('PASS real MatList dynamic items, replacement and removal');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
