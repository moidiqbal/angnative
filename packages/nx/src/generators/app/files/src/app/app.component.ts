import { Component, signal } from '@angular/core';
import { NaViewComponent, NaTextComponent, NaButtonComponent } from '@angnative/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent],
  template: `
    <na-view style="flex: 1; padding: 16px; flex-direction: column; gap: 16px;">
      <na-text style="font-size: 24px; font-weight: 600; color: #1a1a1a;">
        Welcome to AngNative!
      </na-text>
      <na-text style="font-size: 16px; color: #666;">
        Running natively on {{ platform() }} via QuickJS
      </na-text>
      <na-button (click)="onClick()" style="align-self: center;">
        Tap Me
      </na-button>
    </na-view>
  `,
  styles: [`
    :host { display: block; height: 100vh; }
  `],
})
export class AppComponent {
  platform = signal('web');
  count = signal(0);

  onClick() {
    this.count.update(c => c + 1);
    this.platform.set(`Clicked ${this.count()} times`);
  }
}