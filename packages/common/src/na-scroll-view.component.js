/**
 * NaScrollViewComponent — native scroll view (`<na-scroll-view>`).
 *
 * Maps to `na-scroll-view` / Rust `NodeType::ScrollView`. A scrollable
 * container that accepts any children.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaScrollViewComponent = class NaScrollViewComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        if (this.width)
            this.renderer.setStyle(this.element, 'width', this.width);
        if (this.height)
            this.renderer.setStyle(this.element, 'height', this.height);
    }
};
__decorate([
    Input()
], NaScrollViewComponent.prototype, "width", void 0);
__decorate([
    Input()
], NaScrollViewComponent.prototype, "height", void 0);
NaScrollViewComponent = __decorate([
    Component({
        selector: 'na-scroll-view',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaScrollViewComponent);
export { NaScrollViewComponent };
//# sourceMappingURL=na-scroll-view.component.js.map