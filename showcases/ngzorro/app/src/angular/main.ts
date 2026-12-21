import { bootstrapNativeAngularApp } from '@angnative/platform';
import { AppComponent } from './app.component';

bootstrapNativeAngularApp(AppComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] NG-ZORRO showcase bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});