var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatFormFieldComponent — native Material form field (`<na-mat-form-field>`).
 *
 * Maps to `na-mat-form-field` / Rust `NodeType::Custom:na-mat-form-field`.
 * Wrapper for form field components (label, input, hint, error).
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatFormFieldComponent = class NaMatFormFieldComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.appearance = 'fill';
        this.color = 'primary';
        this.floatLabel = 'auto';
        this.hideRequiredMarker = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'position', 'relative');
        if (this.appearance === 'fill') {
            this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.04)');
            this.renderer.setStyle(this.element, 'borderRadius', '4px 4px 0 0');
        }
        else if (this.appearance === 'outline') {
            this.renderer.setStyle(this.element, 'border', '1px solid rgba(0,0,0,0.23)');
            this.renderer.setStyle(this.element, 'borderRadius', '4px');
        }
    }
};
__decorate([
    Input()
], NaMatFormFieldComponent.prototype, "appearance", void 0);
__decorate([
    Input()
], NaMatFormFieldComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaMatFormFieldComponent.prototype, "floatLabel", void 0);
__decorate([
    Input()
], NaMatFormFieldComponent.prototype, "hideRequiredMarker", void 0);
NaMatFormFieldComponent = __decorate([
    Component({
        selector: 'na-mat-form-field',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatFormFieldComponent);
export { NaMatFormFieldComponent };
/**
 * NaMatLabelComponent — form field label.
 */
let NaMatLabelComponent = class NaMatLabelComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
        this.renderer.setStyle(this.element, 'marginBottom', '4px');
        this.renderer.setStyle(this.element, 'fontWeight', '400');
    }
};
NaMatLabelComponent = __decorate([
    Component({
        selector: 'na-mat-label',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatLabelComponent);
export { NaMatLabelComponent };
/**
 * NaMatInputComponent — native Material input (`<na-mat-input>`).
 *
 * Maps to `na-mat-input` / Rust `NodeType::Custom:na-mat-input`.
 */
let NaMatInputComponent = class NaMatInputComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.type = 'text';
        this.placeholder = '';
        this.value = '';
        this.disabled = false;
        this.required = false;
        this.readonly = false;
        this.autocomplete = 'off';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'height', '48px');
        this.renderer.setStyle(this.element, 'fontSize', '16px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
        this.renderer.setStyle(this.element, 'border', 'none');
        this.renderer.setStyle(this.element, 'outline', 'none');
        this.renderer.setStyle(this.element, 'padding', '0');
        this.renderer.setStyle(this.element, 'fontFamily', 'inherit');
        this.renderer.setProperty(this.element, 'type', this.type);
        this.renderer.setProperty(this.element, 'placeholder', this.placeholder);
        this.renderer.setProperty(this.element, 'value', this.value);
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        this.renderer.setProperty(this.element, 'required', this.required);
        this.renderer.setProperty(this.element, 'readOnly', this.readonly);
        this.renderer.setProperty(this.element, 'autocomplete', this.autocomplete);
        if (this.maxLength)
            this.renderer.setProperty(this.element, 'maxLength', this.maxLength);
        if (this.minLength)
            this.renderer.setProperty(this.element, 'minLength', this.minLength);
        if (this.pattern)
            this.renderer.setProperty(this.element, 'pattern', this.pattern);
        if (this.ariaLabel)
            this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
        if (this.ariaDescribedBy)
            this.renderer.setProperty(this.element, 'aria-describedby', this.ariaDescribedBy);
    }
};
__decorate([
    Input()
], NaMatInputComponent.prototype, "type", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "readonly", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "autocomplete", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "maxLength", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "minLength", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "pattern", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaMatInputComponent.prototype, "ariaDescribedBy", void 0);
NaMatInputComponent = __decorate([
    Component({
        selector: 'na-mat-input',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatInputComponent);
export { NaMatInputComponent };
/**
 * NaMatHintComponent — form field hint text.
 */
let NaMatHintComponent = class NaMatHintComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.align = 'start';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '12px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.38)');
        this.renderer.setStyle(this.element, 'marginTop', '4px');
        this.renderer.setStyle(this.element, 'textAlign', this.align === 'start' ? 'left' : 'right');
    }
};
__decorate([
    Input()
], NaMatHintComponent.prototype, "align", void 0);
NaMatHintComponent = __decorate([
    Component({
        selector: 'na-mat-hint',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatHintComponent);
export { NaMatHintComponent };
/**
 * NaMatErrorComponent — form field error text.
 */
let NaMatErrorComponent = class NaMatErrorComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '12px');
        this.renderer.setStyle(this.element, 'color', '#f44336');
        this.renderer.setStyle(this.element, 'marginTop', '4px');
    }
};
NaMatErrorComponent = __decorate([
    Component({
        selector: 'na-mat-error',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatErrorComponent);
export { NaMatErrorComponent };
//# sourceMappingURL=na-mat-form-field.component.js.map