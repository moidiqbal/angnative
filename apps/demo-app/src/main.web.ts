/**
 * main.web.ts — browser entry for the demo app using @angnative/web.
 *
 * The same Angular components render through a DOM-backed PlatformOp adapter.
 * This entry is compiled with ngc via tsconfig.aot.web.json, so the browser
 * receives Ivy component definitions and never loads @angular/compiler.
 *
 * HMR is opt-in via `?hmr=1`: the static `pnpm start` server has no `/hmr`
 * endpoint, while the CLI dev server does. This keeps production/static loads
 * free of a 404 SSE connection while wiring the real client into the shipped
 * demo entry. No product auto-reload claim is made without a dev-server run.
 */
import { bootstrapWebApp, HmrRuntime, loadWebHmrModule, startWebHmr } from '@angnative/web';
import { AppComponent } from './app.component';

async function bootstrap(): Promise<void> {
  const app = await bootstrapWebApp(AppComponent);

  if (new URLSearchParams(window.location.search).get('hmr') !== '1') return;

  const runtime = new HmrRuntime();
  const initial = await loadWebHmrModule({
    type: 'hmr',
    moduleId: 'root',
    version: 0,
    bundles: { web: '/dev-bundle.js', native: '/dev-bundle.native.js' },
  });
  runtime.register('root', initial.factory, initial.hooks);

  const unsubscribe = startWebHmr({
    runtime,
    moduleId: 'root',
    onApplied: () => app.tick(),
  });
  window.addEventListener('beforeunload', unsubscribe);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[angnative demo] web bootstrap failed:', err);
});
