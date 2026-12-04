import { bootstrapNativeAngularApp } from '@angnative/platform';
import { RichTextAppComponent } from './richtext-app.component';

bootstrapNativeAngularApp(RichTextAppComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] ecosystem-richtext bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});