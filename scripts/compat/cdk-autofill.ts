import '@angular/compiler';
import assert from 'node:assert/strict';
import { ElementRef, Injector, NgZone, RendererFactory2 } from '@angular/core';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { Platform } from '@angular/cdk/platform';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { AngNativeRenderer } from '../../packages/core/dist/renderer';

const renderer = new AngNativeRenderer();
const field = renderer.createElement('input');
const run = (fn: () => unknown) => fn();
// Exercise the browser path. The test supplies CSS animation events directly.
const injector = Injector.create({ providers: [
  AutofillMonitor,
  { provide: Platform, useValue: { isBrowser: true } },
  { provide: NgZone, useValue: { run, runOutsideAngular: run } },
  { provide: RendererFactory2, useValue: { createRenderer: () => renderer } },
  { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
] });
try {
  const monitor = injector.get(AutofillMonitor);
  const ref = new ElementRef(field);
  const events: boolean[] = [];
  const sub = monitor.monitor(ref).subscribe(event => events.push(event.isAutofilled));
  assert(field.classList.contains('cdk-text-field-autofill-monitored'));
  for (const phase of ['start', 'start', 'end']) {
    renderer.dispatchNativeEvent(field.id, 'animationstart', {
      target: field, animationName: 'cdk-text-field-autofill-' + phase,
    });
    assert.equal(field.classList.contains('cdk-text-field-autofilled'), phase === 'start');
  }
  assert.deepEqual(events, [true, false]);
  monitor.stopMonitoring(ref);
  assert(sub.closed);
  assert.equal(field.classList.length, 0);
  console.log('PASS CDK AutofillMonitor class updates, duplicate suppression and cleanup');
} finally {
  injector.destroy();
  renderer.destroy();
}
