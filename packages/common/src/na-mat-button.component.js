var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatButtonComponent — native Material button (`<na-mat-button>`).
 *
 * Maps to `na-mat-button` / Rust `NodeType::Custom:na-mat-button`.
 * Implements Material button variants: filled, outlined, text, icon.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatButtonComponent = class NaMatButtonComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.variant = 'filled';
        this.color = 'primary';
        this.disabled = false;
        this.disableRipple = false;
        this.click = new EventEmitter();
    }
    ngOnInit() {
        this.applyVariantStyles();
        this.applyColorStyles();
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.click.emit();
        });
        this.element.__pressUnlisten = unlisten;
    }
    applyVariantStyles() {
        const baseStyles = {
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: '500',
            textTransform: 'uppercase',
            letterSpacing: '0.02857em',
            minHeight: '36px',
            padding: '0 16px',
        };
        switch (this.variant) {
            case 'filled':
                this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
                this.renderer.setStyle(this.element, 'color', 'white');
                this.renderer.setStyle(this.element, 'border', 'none');
                break;
            case 'outlined':
                this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
                this.renderer.setStyle(this.element, 'color', this.getColorValue());
                this.renderer.setStyle(this.element, 'border', `1px solid ${this.getColorValue()}`);
                break;
            case 'text':
                this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
                this.renderer.setStyle(this.element, 'color', this.getColorValue());
                this.renderer.setStyle(this.element, 'border', 'none');
                break;
            case 'icon':
                this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
                this.renderer.setStyle(this.element, 'color', this.getColorValue());
                this.renderer.setStyle(this.element, 'border', 'none');
                this.renderer.setStyle(this.element, 'padding', '8px');
                this.renderer.setStyle(this.element, 'minWidth', '40px');
                break;
        }
        Object.entries(baseStyles).forEach(([prop, value]) => {
            this.renderer.setStyle(this.element, prop, value);
        });
    }
    applyColorStyles() {
        // Color is applied in applyVariantStyles based on variant
    }
    getColorValue() {
        switch (this.color) {
            case 'primary': return '#3f51b5';
            case 'accent': return '#ff4081';
            case 'warn': return '#f44336';
            default: return '#3f51b5';
        }
    }
};
__decorate([
    Input()
], NaMatButtonComponent.prototype, "variant", void 0);
__decorate([
    Input()
], NaMatButtonComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaMatButtonComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatButtonComponent.prototype, "disableRipple", void 0);
__decorate([
    Output()
], NaMatButtonComponent.prototype, "click", void 0);
NaMatButtonComponent = __decorate([
    Component({
        selector: 'na-mat-button',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatButtonComponent);
export { NaMatButtonComponent };
//# sourceMappingURL=na-mat-button.component.js.map