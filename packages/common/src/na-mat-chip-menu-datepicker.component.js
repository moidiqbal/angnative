var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatChipComponent — native Material chip (`<na-mat-chip>`).
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatChipComponent = class NaMatChipComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.selected = false;
        this.selectable = true;
        this.removable = false;
        this.color = 'primary';
        this.disabled = false;
        this.removed = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'borderRadius', '16px');
        this.renderer.setStyle(this.element, 'padding', '0 12px');
        this.renderer.setStyle(this.element, 'height', '32px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setProperty(this.element, 'role', this.selectable ? 'option' : 'button');
        this.renderer.setProperty(this.element, 'aria-selected', this.selected);
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.updateSelectedState();
        if (this.removable) {
            // In a real implementation, this would render a remove icon
        }
    }
    updateSelectedState() {
        if (this.selected) {
            this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue() + '80');
            this.renderer.setStyle(this.element, 'color', this.getColorValue());
        }
        else {
            this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.08)');
            this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        }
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
], NaMatChipComponent.prototype, "selected", void 0);
__decorate([
    Input()
], NaMatChipComponent.prototype, "selectable", void 0);
__decorate([
    Input()
], NaMatChipComponent.prototype, "removable", void 0);
__decorate([
    Input()
], NaMatChipComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaMatChipComponent.prototype, "disabled", void 0);
__decorate([
    Output()
], NaMatChipComponent.prototype, "removed", void 0);
NaMatChipComponent = __decorate([
    Component({
        selector: 'na-mat-chip',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatChipComponent);
export { NaMatChipComponent };
/**
 * NaMatChipListComponent — chip list container (`<na-mat-chip-list>`).
 */
let NaMatChipListComponent = class NaMatChipListComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'flexWrap', 'wrap');
        this.renderer.setStyle(this.element, 'gap', '8px');
        if (this.ariaLabel)
            this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
    }
};
__decorate([
    Input()
], NaMatChipListComponent.prototype, "ariaLabel", void 0);
NaMatChipListComponent = __decorate([
    Component({
        selector: 'na-mat-chip-list',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatChipListComponent);
export { NaMatChipListComponent };
/**
 * NaMatMenuComponent — native Material menu (`<na-mat-menu>`).
 */
let NaMatMenuComponent = class NaMatMenuComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.xPosition = 'after';
        this.yPosition = 'below';
        this.overlapTrigger = true;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'minWidth', '112px');
        this.renderer.setStyle(this.element, 'maxWidth', '280px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
        this.renderer.setStyle(this.element, 'padding', '8px 0');
        this.renderer.setProperty(this.element, 'role', 'menu');
    }
};
__decorate([
    Input()
], NaMatMenuComponent.prototype, "xPosition", void 0);
__decorate([
    Input()
], NaMatMenuComponent.prototype, "yPosition", void 0);
__decorate([
    Input()
], NaMatMenuComponent.prototype, "overlapTrigger", void 0);
NaMatMenuComponent = __decorate([
    Component({
        selector: 'na-mat-menu',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatMenuComponent);
export { NaMatMenuComponent };
/**
 * NaMatMenuTriggerComponent — menu trigger directive (`<na-mat-menu-trigger>`).
 */
let NaMatMenuTriggerComponent = class NaMatMenuTriggerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setProperty(this.element, 'aria-haspopup', 'true');
        this.renderer.setProperty(this.element, 'aria-expanded', 'false');
        const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
            // In a real implementation, this would open the menu
            this.renderer.setProperty(this.element, 'aria-expanded', 'true');
        });
        this.element.__pressUnlisten = unlisten;
    }
};
__decorate([
    Input()
], NaMatMenuTriggerComponent.prototype, "matMenuTriggerFor", void 0);
NaMatMenuTriggerComponent = __decorate([
    Component({
        selector: 'na-mat-menu-trigger',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatMenuTriggerComponent);
export { NaMatMenuTriggerComponent };
/**
 * NaMatMenuItemComponent — menu item (`<na-mat-menu-item>`).
 */
let NaMatMenuItemComponent = class NaMatMenuItemComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'minHeight', '48px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setProperty(this.element, 'role', 'menuitem');
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
    }
};
__decorate([
    Input()
], NaMatMenuItemComponent.prototype, "disabled", void 0);
NaMatMenuItemComponent = __decorate([
    Component({
        selector: 'na-mat-menu-item',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatMenuItemComponent);
export { NaMatMenuItemComponent };
/**
 * NaMatDatepickerComponent — native Material datepicker (`<na-mat-datepicker>`).
 */
let NaMatDatepickerComponent = class NaMatDatepickerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.startView = 'month';
        this.touchUi = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'role', 'dialog');
        this.renderer.setProperty(this.element, 'aria-label', 'Choose date');
    }
};
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "startView", void 0);
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "startAt", void 0);
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "minDate", void 0);
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "maxDate", void 0);
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "dateFilter", void 0);
__decorate([
    Input()
], NaMatDatepickerComponent.prototype, "touchUi", void 0);
NaMatDatepickerComponent = __decorate([
    Component({
        selector: 'na-mat-datepicker',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDatepickerComponent);
export { NaMatDatepickerComponent };
/**
 * NaMatDatepickerInputComponent — datepicker input (`<na-mat-datepicker-input>`).
 */
let NaMatDatepickerInputComponent = class NaMatDatepickerInputComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.placeholder = '';
        this.disabled = false;
        this.required = false;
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
        this.renderer.setProperty(this.element, 'type', 'text');
        this.renderer.setProperty(this.element, 'placeholder', this.placeholder);
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
        this.renderer.setProperty(this.element, 'required', this.required);
        this.renderer.setProperty(this.element, 'readonly', true);
        this.renderer.setProperty(this.element, 'aria-haspopup', 'dialog');
    }
};
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "matDatepicker", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "matDatepickerFilter", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "min", void 0);
__decorate([
    Input()
], NaMatDatepickerInputComponent.prototype, "max", void 0);
NaMatDatepickerInputComponent = __decorate([
    Component({
        selector: 'na-mat-datepicker-input',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDatepickerInputComponent);
export { NaMatDatepickerInputComponent };
/**
 * NaMatDatepickerToggleComponent — datepicker toggle button (`<na-mat-datepicker-toggle>`).
 */
let NaMatDatepickerToggleComponent = class NaMatDatepickerToggleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '40px');
        this.renderer.setStyle(this.element, 'height', '40px');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setProperty(this.element, 'type', 'button');
        this.renderer.setProperty(this.element, 'aria-label', 'Open calendar');
        this.renderer.setProperty(this.element, 'disabled', this.disabled);
    }
};
__decorate([
    Input()
], NaMatDatepickerToggleComponent.prototype, "matDatepicker", void 0);
__decorate([
    Input()
], NaMatDatepickerToggleComponent.prototype, "disabled", void 0);
NaMatDatepickerToggleComponent = __decorate([
    Component({
        selector: 'na-mat-datepicker-toggle',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDatepickerToggleComponent);
export { NaMatDatepickerToggleComponent };
//# sourceMappingURL=na-mat-chip-menu-datepicker.component.js.map