// @vitest-environment happy-dom
import '@angular/platform-browser-dynamic';
import { InjectionToken, inject, provideZonelessChangeDetection } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { expect, it } from 'vitest';
import { provideNativeRouter, NATIVE_NAVIGATION_OPTIONS } from '../src/native-router.ts';

it('resolves guard dependencies and navigates through Angular Router', async () => {
  const access = new InjectionToken<boolean>('Access');
  const app = await createApplication({ providers: [
    provideZonelessChangeDetection(),
    { provide: access, useValue: true },
    provideNativeRouter({
      routes: [{ path: 'profile', children: [], canActivate: [() => inject(access)] }],
      nativeOptions: { defaultTransition: 'fade' },
    }),
  ] });
  try {
    expect(app.injector.get(NATIVE_NAVIGATION_OPTIONS).defaultTransition).toBe('fade');
    const router = app.injector.get(Router);
    expect(await router.navigateByUrl('/profile')).toBe(true);
    expect(router.url).toBe('/profile');
  } finally {
    app.destroy();
  }
});
