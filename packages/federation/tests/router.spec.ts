// @vitest-environment happy-dom
import '@angular/platform-browser-dynamic';
import { Component, InjectionToken, inject, VERSION, provideZonelessChangeDetection } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { expect, it } from 'vitest';
import { Federation } from '../src/index';

const token = new InjectionToken<string>('Department');
@Component({ standalone: true, template: '{{ name }}' })
class Panel { name = inject(token); }
@Component({ standalone: true, selector: 'demo-shell', imports: [RouterOutlet], template: '<router-outlet/>' })
class Shell {}

it('lazy-loads route providers into independent Angular injectors', async () => {
  const loaded: string[] = [];
  const entries = ['finance', 'stock'].map((path, i) => ({
    path, name: path, version: '1.0.0', angular: VERSION.full, sha256: String(i).repeat(64),
  }));
  const runtime = new Federation({ protocol: 1, entries }, async entry => {
    loaded.push(entry.path);
    return () => ({ component: Panel, providers: [{ provide: token, useValue: entry.name }] });
  }, () => () => {});
  const app = await createApplication({ providers: [
    provideZonelessChangeDetection(), provideRouter(runtime.routes()),
    { provide: token, useValue: 'shell' },
  ] });
  const root = document.createElement('demo-shell');
  document.body.appendChild(root);
  try {
    app.bootstrap(Shell);
    const router = app.injector.get(Router);
    for (const path of ['finance', 'stock', 'finance']) {
      await router.navigateByUrl('/' + path);
      app.tick();
      expect(root.textContent).toBe(path);
      expect(app.injector.get(token)).toBe('shell');
    }
    expect(loaded).toEqual(['finance', 'stock']);
  } finally {
    app.destroy();
    runtime.close();
    root.remove();
  }
});
