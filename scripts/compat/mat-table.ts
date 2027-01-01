import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { ErrorStateMatcher } from '@angular/material/core';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { ElementRegistry, NativeElement } from '../../packages/core/dist/native-element';

import { MatTableModule } from '@angular/material/table';
import { ɵINJECTOR_SCOPE } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
class MaterialTableForm {
  dataSource = new BehaviorSubject([{ name: 'Alice' }, { name: 'Bob' }]);
}
Component({
  standalone: true,
  imports: [MatTableModule],
  template: `
    <mat-table [dataSource]="dataSource">
      <ng-container matColumnDef="name">
        <mat-cell *matCellDef="let row">{{row.name}}</mat-cell>
      </ng-container>
      <mat-row *matRowDef="let row; columns: ['name']"></mat-row>
    </mat-table>`,
})(MaterialTableForm);

function descendants(root: NativeElement, registry: ElementRegistry): NativeElement[] {
  const result: NativeElement[] = [];
  const visit = (el: NativeElement) => {
    for (const id of el.children) {
      const child = registry.get(id);
      result.push(child);
      visit(child);
    }
  };
  visit(root);
  return result;
}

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
  const host = renderer.createElement('material-field-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-field-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ɵINJECTOR_SCOPE, useValue: "root" }, Platform,
    AutofillMonitor,
    _IdGenerator,
    ErrorStateMatcher,
    Directionality,
    SharedResizeObserver,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
  ], Injector.NULL as any);

  const ref = createComponent(MaterialTableForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const cells = () => host.querySelectorAll('mat-cell').map(cell => textOf(cell, registry));
    assert.deepEqual(cells(), ['Alice', 'Bob']);
    ref.instance.dataSource.next([{ name: 'Updated' }]);
    await tick();
    assert.deepEqual(cells(), ['Updated']);
    console.log('PASS real MatTable row text, replacement and removal');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
