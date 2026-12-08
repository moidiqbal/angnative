import { bootstrapNativeAngularApp } from '@angnative/platform';
import { GSAPDemoComponent } from './gsap-demo.component';

bootstrapNativeAngularApp(GSAPDemoComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] GSAP demo bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});