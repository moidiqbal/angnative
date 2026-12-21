import { Component } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
} from '@angnative/common';

@Component({
  selector: 'demo-app',
  standalone: true,
  imports: [NaView, NaText],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'24px'" [style.gap]="'16px'">
      <na-text [style.fontSize]="'20px'" [style.fontWeight]="'bold'">Welcome to AngNative</na-text>
      <na-text [style.color]="'#666'">Angular running natively — no WebView.</na-text>
    </na-view>
  `,
})
export class AppComponent {}
