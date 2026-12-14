var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatRadioGroupComponent — native Material radio group (`<na-mat-radio-group>`).
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatRadioGroupComponent = class NaMatRadioGroupComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = null;
        this.disabled = false;
        this.change = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'gap', '8px');
        this.renderer.setProperty(this.element, 'role', 'radiogroup');
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        if (this.ariaLabel)
            this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
        if (this.ariaLabelledby)
            this.renderer.setProperty(this.element, 'aria-labelledby', this.ariaLabelledby);
    }
};
__decorate([
    Input()
], NaMatRadioGroupComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatRadioGroupComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatRadioGroupComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaMatRadioGroupComponent.prototype, "ariaLabelledby", void 0);
__decorate([
    Output()
], NaMatRadioGroupComponent.prototype, "change", void 0);
NaMatRadioGroupComponent = __decorate([
    Component({
        selector: 'na-mat-radio-group',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatRadioGroupComponent);
export { NaMatRadioGroupComponent };
/**
 * NaMatRadioButtonComponent — native Material radio button (`<na-mat-radio-button>`).
 */
let NaMatRadioButtonComponent = class NaMatRadioButtonComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
        this.color = 'primary';
        this.change = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'gap', '8px');
        this.renderer.setProperty(this.element, 'role', 'radio');
        this.renderer.setProperty(this.element, 'aria-checked', 'false');
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.change.emit(this.value);
        });
        this.element.__pressUnlisten = unlisten;
    }
};
__decorate([
    Input()
], NaMatRadioButtonComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatRadioButtonComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatRadioButtonComponent.prototype, "color", void 0);
__decorate([
    Output()
], NaMatRadioButtonComponent.prototype, "change", void 0);
NaMatRadioButtonComponent = __decorate([
    Component({
        selector: 'na-mat-radio-button',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatRadioButtonComponent);
export { NaMatRadioButtonComponent };
/**
 * NaMatSlideToggleComponent — native Material slide toggle (`<na-mat-slide-toggle>`).
 */
let NaMatSlideToggleComponent = class NaMatSlideToggleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.checked = false;
        this.disabled = false;
        this.color = 'primary';
        this.labelPosition = 'after';
        this.change = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', this.labelPosition === 'before' ? 'row-reverse' : 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'gap', '16px');
        this.renderer.setStyle(this.element, 'width', '58px');
        this.renderer.setStyle(this.element, 'height', '28px');
        this.renderer.setProperty(this.element, 'role', 'switch');
        this.renderer.setProperty(this.element, 'aria-checked', this.checked);
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.updateThumb();
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.checked = !this.checked;
            this.updateThumb();
            this.change.emit(this.checked);
        });
        this.element.__pressUnlisten = unlisten;
    }
    updateThumb() {
        const color = this.getColorValue();
        if (this.checked) {
            this.renderer.setStyle(this.element, 'backgroundColor', `${color}80`);
            this.renderer.setStyle(this.element, 'borderColor', color);
        }
        else {
            this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.26)');
            this.renderer.setStyle(this.element, 'borderColor', 'transparent');
        }
        this.renderer.setProperty(this.element, 'aria-checked', this.checked);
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
], NaMatSlideToggleComponent.prototype, "checked", void 0);
__decorate([
    Input()
], NaMatSlideToggleComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatSlideToggleComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaMatSlideToggleComponent.prototype, "labelPosition", void 0);
__decorate([
    Output()
], NaMatSlideToggleComponent.prototype, "change", void 0);
NaMatSlideToggleComponent = __decorate([
    Component({
        selector: 'na-mat-slide-toggle',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSlideToggleComponent);
export { NaMatSlideToggleComponent };
/**
 * NaMatSliderComponent — native Material slider (`<na-mat-slider>`).
 */
let NaMatSliderComponent = class NaMatSliderComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = 0;
        this.min = 0;
        this.max = 100;
        this.step = 1;
        this.disabled = false;
        this.invert = false;
        this.thumbLabel = false;
        this.tickInterval = 0;
        this.input = new EventEmitter();
        this.change = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'height', '56px');
        this.renderer.setProperty(this.element, 'role', 'slider');
        this.renderer.setProperty(this.element, 'aria-valuemin', this.min);
        this.renderer.setProperty(this.element, 'aria-valuemax', this.max);
        this.renderer.setProperty(this.element, 'aria-valuenow', this.value);
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.renderer.setProperty(this.element, 'aria-orientation', 'horizontal');
    }
};
__decorate([
    Input()
], NaMatSliderComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "min", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "max", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "step", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "invert", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "thumbLabel", void 0);
__decorate([
    Input()
], NaMatSliderComponent.prototype, "tickInterval", void 0);
__decorate([
    Output()
], NaMatSliderComponent.prototype, "input", void 0);
__decorate([
    Output()
], NaMatSliderComponent.prototype, "change", void 0);
NaMatSliderComponent = __decorate([
    Component({
        selector: 'na-mat-slider',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSliderComponent);
export { NaMatSliderComponent };
/**
 * NaMatProgressSpinnerComponent — native Material progress spinner (`<na-mat-progress-spinner>`).
 */
let NaMatProgressSpinnerComponent = class NaMatProgressSpinnerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = null;
        this.mode = 'indeterminate';
        this.diameter = 40;
        this.strokeWidth = 3;
        this.color = 'primary';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', `${this.diameter}px`);
        this.renderer.setStyle(this.element, 'height', `${this.diameter}px`);
        this.renderer.setStyle(this.element, 'border', `${this.strokeWidth}px solid currentColor`);
        this.renderer.setStyle(this.element, 'borderTopColor', 'transparent');
        this.renderer.setStyle(this.element, 'borderRadius', '50%');
        this.renderer.setProperty(this.element, 'role', 'progressbar');
        this.renderer.setProperty(this.element, 'aria-valuemin', 0);
        this.renderer.setProperty(this.element, 'aria-valuemax', 100);
        this.renderer.setProperty(this.element, 'aria-valuenow', this.value ?? 0);
        const color = this.getColorValue();
        this.renderer.setStyle(this.element, 'color', color);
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
], NaMatProgressSpinnerComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatProgressSpinnerComponent.prototype, "mode", void 0);
__decorate([
    Input()
], NaMatProgressSpinnerComponent.prototype, "diameter", void 0);
__decorate([
    Input()
], NaMatProgressSpinnerComponent.prototype, "strokeWidth", void 0);
__decorate([
    Input()
], NaMatProgressSpinnerComponent.prototype, "color", void 0);
NaMatProgressSpinnerComponent = __decorate([
    Component({
        selector: 'na-mat-progress-spinner',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatProgressSpinnerComponent);
export { NaMatProgressSpinnerComponent };
/**
 * NaMatProgressBarComponent — native Material progress bar (`<na-mat-progress-bar>`).
 */
let NaMatProgressBarComponent = class NaMatProgressBarComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = null;
        this.bufferValue = null;
        this.mode = 'indeterminate';
        this.color = 'primary';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'height', '4px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.12)');
        this.renderer.setStyle(this.element, 'borderRadius', '2px');
        this.renderer.setStyle(this.element, 'overflow', 'hidden');
        this.renderer.setProperty(this.element, 'role', 'progressbar');
        this.renderer.setProperty(this.element, 'aria-valuemin', 0);
        this.renderer.setProperty(this.element, 'aria-valuemax', 100);
        this.renderer.setProperty(this.element, 'aria-valuenow', this.value ?? 0);
        const color = this.getColorValue();
        this.renderer.setStyle(this.element, 'backgroundColor', color);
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
], NaMatProgressBarComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatProgressBarComponent.prototype, "bufferValue", void 0);
__decorate([
    Input()
], NaMatProgressBarComponent.prototype, "mode", void 0);
__decorate([
    Input()
], NaMatProgressBarComponent.prototype, "color", void 0);
NaMatProgressBarComponent = __decorate([
    Component({
        selector: 'na-mat-progress-bar',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatProgressBarComponent);
export { NaMatProgressBarComponent };
//# sourceMappingURL=na-mat-radio-slide-progress.component.js.map