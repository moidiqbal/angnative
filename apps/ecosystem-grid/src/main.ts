import { bootstrapNativeAngularApp } from '@angnative/platform';
import { GridAppComponent } from './grid-app.component';

bootstrapNativeAngularApp(GridAppComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] ecosystem-grid bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});