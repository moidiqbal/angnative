/**
 * NaCardComponent — native composite card surface (`<na-card>`).
 *
 * Maps to `Custom:na-card`. `attr:card` is an HTML-free JSON string describing
 * title/subtitle/actions; hosts may build real native widgets via viewCreator.
 * No DOM, WebView or third-party design-library runtime is bundled.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { primitiveErrorKey, validatePrimitivePayload } from '@angnative/contract';
let NaCardComponent = class NaCardComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        /** JSON string: { title, subtitle?, actions?: [{ id, label }] }. */
        this.card = '{"title":"","subtitle":"","actions":[]}';
    }
    ngOnInit() {
        this.emit();
    }
    ngOnChanges(changes) {
        if (changes['card'] && !changes['card'].firstChange) {
            this.emit();
        }
    }
    emit() {
        this.renderer.setProperty(this.element, 'attr:card', this.card);
        const result = validatePrimitivePayload('card', this.card);
        this.renderer.setProperty(this.element, primitiveErrorKey('card'), result.ok ? null : JSON.stringify(result.errors));
    }
};
__decorate([
    Input()
], NaCardComponent.prototype, "card", void 0);
NaCardComponent = __decorate([
    Component({
        selector: 'na-card',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaCardComponent);
export { NaCardComponent };
//# sourceMappingURL=na-card.component.js.map