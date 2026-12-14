/**
 * NaImageComponent — native image (`<na-image>`).
 *
 * Maps to `na-image` / Rust `NodeType::Image`. Loads from `src` URI.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaImageComponent = class NaImageComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        if (this.src) {
            this.renderer.setProperty(this.element, 'src', this.src);
        }
        if (this.width)
            this.renderer.setStyle(this.element, 'width', this.width);
        if (this.height)
            this.renderer.setStyle(this.element, 'height', this.height);
    }
};
__decorate([
    Input()
], NaImageComponent.prototype, "src", void 0);
__decorate([
    Input()
], NaImageComponent.prototype, "width", void 0);
__decorate([
    Input()
], NaImageComponent.prototype, "height", void 0);
NaImageComponent = __decorate([
    Component({
        selector: 'na-image',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaImageComponent);
export { NaImageComponent };
//# sourceMappingURL=na-image.component.js.map