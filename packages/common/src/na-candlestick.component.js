/**
 * NaCandlestickComponent — native OHLC candlestick chart (`<na-candlestick>`).
 *
 * Maps to the canonical `na-candlestick` contract / `Custom:na-candlestick`
 * wire node. The chart data arrives as a JSON **string** through the
 * `attr:bars` attribute; native shells parse it and draw with Canvas.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component } from '@angular/core';
let NaCandlestickComponent = class NaCandlestickComponent {
};
NaCandlestickComponent = __decorate([
    Component({
        selector: 'na-candlestick',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaCandlestickComponent);
export { NaCandlestickComponent };
//# sourceMappingURL=na-candlestick.component.js.map