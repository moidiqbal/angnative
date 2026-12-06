import { bootstrapNativeAngularApp } from '@angnative/platform';
import { FormlyShowcaseComponent } from './formly-showcase.component';

bootstrapNativeAngularApp(FormlyShowcaseComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] ecosystem-formly bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});