var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatSelectComponent — native Material select (`<na-mat-select>`).
 *
 * Maps to `na-mat-select` / Rust `NodeType::Custom:na-mat-select`.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatSelectComponent = class NaMatSelectComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = null;
        this.placeholder = '';
        this.disabled = false;
        this.required = false;
        this.multiple = false;
        this.panelClass = '';
        this.selectionChange = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'space-between');
        this.renderer.setStyle(this.element, 'minHeight', '48px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'border', '1px solid rgba(0,0,0,0.23)');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'fontSize', '16px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        this.renderer.setProperty(this.element, 'required', this.required);
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            // In a real implementation, this would open the options panel
            this.selectionChange.emit(this.value);
        });
        this.element.__pressUnlisten = unlisten;
    }
};
__decorate([
    Input()
], NaMatSelectComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatSelectComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaMatSelectComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatSelectComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaMatSelectComponent.prototype, "multiple", void 0);
__decorate([
    Input()
], NaMatSelectComponent.prototype, "panelClass", void 0);
__decorate([
    Output()
], NaMatSelectComponent.prototype, "selectionChange", void 0);
NaMatSelectComponent = __decorate([
    Component({
        selector: 'na-mat-select',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSelectComponent);
export { NaMatSelectComponent };
/**
 * NaMatOptionComponent — select option (`<na-mat-option>`).
 */
let NaMatOptionComponent = class NaMatOptionComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'minHeight', '48px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setStyle(this.element, 'fontSize', '16px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
    }
};
__decorate([
    Input()
], NaMatOptionComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaMatOptionComponent.prototype, "disabled", void 0);
NaMatOptionComponent = __decorate([
    Component({
        selector: 'na-mat-option',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatOptionComponent);
export { NaMatOptionComponent };
/**
 * NaMatIconComponent — native Material icon (`<na-mat-icon>`).
 */
let NaMatIconComponent = class NaMatIconComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.fontSet = 'material-icons';
        this.inline = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', this.inline ? 'inline-flex' : 'flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setStyle(this.element, 'width', '24px');
        this.renderer.setStyle(this.element, 'height', '24px');
        this.renderer.setStyle(this.element, 'fontSize', '24px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.54)');
        this.renderer.setProperty(this.element, 'fontFamily', this.fontSet);
        if (this.fontIcon) {
            this.renderer.setValue(this.element, this.fontIcon);
        }
    }
};
__decorate([
    Input()
], NaMatIconComponent.prototype, "fontSet", void 0);
__decorate([
    Input()
], NaMatIconComponent.prototype, "fontIcon", void 0);
__decorate([
    Input()
], NaMatIconComponent.prototype, "inline", void 0);
NaMatIconComponent = __decorate([
    Component({
        selector: 'na-mat-icon',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatIconComponent);
export { NaMatIconComponent };
/**
 * NaMatCheckboxComponent — native Material checkbox (`<na-mat-checkbox>`).
 */
let NaMatCheckboxComponent = class NaMatCheckboxComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.checked = false;
        this.disabled = false;
        this.indeterminate = false;
        this.color = 'primary';
        this.change = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '18px');
        this.renderer.setStyle(this.element, 'height', '18px');
        this.renderer.setStyle(this.element, 'borderRadius', '2px');
        this.renderer.setStyle(this.element, 'border', '2px solid rgba(0,0,0,0.54)');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setProperty(this.element, 'checked', this.checked);
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        this.renderer.setProperty(this.element, 'indeterminate', this.indeterminate);
        this.renderer.setProperty(this.element, 'role', 'checkbox');
        this.renderer.setProperty(this.element, 'aria-checked', this.checked);
        this.updateCheckedState();
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            if (this.disabled)
                return;
            this.checked = !this.checked;
            this.updateCheckedState();
            this.change.emit(this.checked);
        });
        this.element.__pressUnlisten = unlisten;
    }
    updateCheckedState() {
        if (this.indeterminate) {
            this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
            this.renderer.setStyle(this.element, 'borderColor', this.getColorValue());
            this.renderer.setValue(this.element, '−');
        }
        else if (this.checked) {
            this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue());
            this.renderer.setStyle(this.element, 'borderColor', this.getColorValue());
            this.renderer.setValue(this.element, '✓');
        }
        else {
            this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
            this.renderer.setStyle(this.element, 'borderColor', 'rgba(0,0,0,0.54)');
            this.renderer.setValue(this.element, '');
        }
        this.renderer.setProperty(this.element, 'aria-checked', this.checked ? 'true' : this.indeterminate ? 'mixed' : 'false');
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
], NaMatCheckboxComponent.prototype, "checked", void 0);
__decorate([
    Input()
], NaMatCheckboxComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatCheckboxComponent.prototype, "indeterminate", void 0);
__decorate([
    Input()
], NaMatCheckboxComponent.prototype, "color", void 0);
__decorate([
    Output()
], NaMatCheckboxComponent.prototype, "change", void 0);
NaMatCheckboxComponent = __decorate([
    Component({
        selector: 'na-mat-checkbox',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCheckboxComponent);
export { NaMatCheckboxComponent };
//# sourceMappingURL=na-mat-select.component.js.map