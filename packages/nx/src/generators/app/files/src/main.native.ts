import { bootstrapAngNative } from '@angnative/platform';
import { AppComponent } from './app/app.component';
import { provideAngNative } from '@angnative/core';

bootstrapAngNative(AppComponent, {
  providers: [
    provideAngNative({
      domShim: true,
      consoleForwarding: true,
      errorReporting: true,
    }),
  ],
}).catch((err) => console.error('AngNative bootstrap failed:', err));