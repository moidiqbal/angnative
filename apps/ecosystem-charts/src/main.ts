import { bootstrapNativeAngularApp } from '@angnative/platform';
import { ChartsAppComponent } from './charts-app.component';

bootstrapNativeAngularApp(ChartsAppComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] ecosystem-charts bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});