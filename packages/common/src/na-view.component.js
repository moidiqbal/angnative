/**
 * NaViewComponent — native view container (`<na-view>`).
 *
 * Maps to `na-view` / Rust `NodeType::View`. A layout container that accepts
 * any children and forwards @Input() style bindings to the native renderer.
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaViewComponent = class NaViewComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.setStyle('width', this.width);
        this.setStyle('height', this.height);
        this.setStyle('minWidth', this.minWidth);
        this.setStyle('minHeight', this.minHeight);
        this.setStyle('maxWidth', this.maxWidth);
        this.setStyle('maxHeight', this.maxHeight);
        this.setStyle('flex', this.flex);
        this.setStyle('flexGrow', this.flexGrow);
        this.setStyle('flexShrink', this.flexShrink);
        this.setStyle('flexBasis', this.flexBasis);
        this.setStyle('flexDirection', this.flexDirection);
        this.setStyle('flexWrap', this.flexWrap);
        this.setStyle('justifyContent', this.justifyContent);
        this.setStyle('alignItems', this.alignItems);
        this.setStyle('alignSelf', this.alignSelf);
        this.setStyle('alignContent', this.alignContent);
        this.setStyle('gap', this.gap);
        this.setStyle('margin', this.margin);
        this.setStyle('padding', this.padding);
        this.setStyle('position', this.position);
        this.setStyle('top', this.top);
        this.setStyle('right', this.right);
        this.setStyle('bottom', this.bottom);
        this.setStyle('left', this.left);
        this.setStyle('opacity', this.opacity);
        this.setStyle('backgroundColor', this.backgroundColor);
        this.setStyle('borderWidth', this.borderWidth);
        this.setStyle('borderColor', this.borderColor);
        this.setStyle('borderRadius', this.borderRadius);
    }
    setStyle(key, value) {
        if (value === undefined || value === null)
            return;
        this.renderer.setStyle(this.element, key, String(value));
    }
};
__decorate([
    Input()
], NaViewComponent.prototype, "width", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "height", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "minWidth", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "minHeight", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "maxWidth", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "maxHeight", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flex", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flexGrow", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flexShrink", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flexBasis", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flexDirection", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "flexWrap", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "justifyContent", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "alignItems", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "alignSelf", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "alignContent", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "gap", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "margin", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "padding", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "top", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "right", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "bottom", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "left", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "opacity", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "backgroundColor", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "borderWidth", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "borderColor", void 0);
__decorate([
    Input()
], NaViewComponent.prototype, "borderRadius", void 0);
NaViewComponent = __decorate([
    Component({
        selector: 'na-view',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaViewComponent);
export { NaViewComponent };
//# sourceMappingURL=na-view.component.js.map