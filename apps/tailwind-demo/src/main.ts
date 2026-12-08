import { bootstrapNativeAngularApp } from '@angnative/platform';
import { TailwindDemoComponent } from './tailwind-demo.component';

bootstrapNativeAngularApp(TailwindDemoComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] Tailwind demo bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});