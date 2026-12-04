import { bootstrapNativeAngularApp } from '@angnative/platform';
import { CalendarAppComponent } from './calendar-app.component';

bootstrapNativeAngularApp(CalendarAppComponent, {
  providers: [],
  zoneless: true,
}).then((ref) => {
  console.log('[angnative] ecosystem-calendar bootstrapped on native renderer');
}).catch((err) => {
  console.error('[angnative] bootstrap failed:', err);
});