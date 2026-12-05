import { bootstrapApplication } from '@angular/platform-browser';
import { provideAngNative } from '@angnative/core';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideAngNative({
      domShim: true,
      consoleForwarding: true,
      errorReporting: true,
    }),
  ],
}).catch((err) => console.error('AngNative bootstrap failed:', err));