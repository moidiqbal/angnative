/**
 * NaTextComponent — native text (`<na-text>`).
 *
 * Maps to `na-text` / Rust `NodeType::Text`. Renders text content via
 * `renderer.setValue`, with @Input() text style bindings.
 *
 * The `text` input is reactive: signal/template changes after init are
 * pushed to the native element through an input setter.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaTextComponent = class NaTextComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    set text(value) {
        this._text = value;
        this.renderer.setValue(this.element, String(value ?? ''));
    }
    get text() {
        return this._text;
    }
    ngOnInit() {
        if (this._text !== undefined && this._text !== null) {
            this.renderer.setValue(this.element, String(this._text));
        }
        this.setStyle('color', this.color);
        this.setStyle('fontSize', this.fontSize);
        this.setStyle('fontWeight', this.fontWeight);
        this.setStyle('fontStyle', this.fontStyle);
        this.setStyle('fontFamily', this.fontFamily);
        this.setStyle('textAlign', this.textAlign);
        this.setStyle('textDecoration', this.textDecoration);
        this.setStyle('lineHeight', this.lineHeight);
        this.setStyle('letterSpacing', this.letterSpacing);
    }
    setStyle(key, value) {
        if (value === undefined || value === null)
            return;
        this.renderer.setStyle(this.element, key, value);
    }
};
__decorate([
    Input()
], NaTextComponent.prototype, "text", null);
__decorate([
    Input()
], NaTextComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "fontSize", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "fontWeight", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "fontStyle", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "fontFamily", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "textAlign", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "textDecoration", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "lineHeight", void 0);
__decorate([
    Input()
], NaTextComponent.prototype, "letterSpacing", void 0);
NaTextComponent = __decorate([
    Component({
        selector: 'na-text',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaTextComponent);
export { NaTextComponent };
//# sourceMappingURL=na-text.component.js.map