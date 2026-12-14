var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatExpansionPanelComponent — native Material expansion panel (`<na-mat-expansion-panel>`).
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, Output, EventEmitter } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatExpansionPanelComponent = class NaMatExpansionPanelComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.expanded = false;
        this.disabled = false;
        this.hideToggle = false;
        this.displayMode = 'default';
        this.opened = new EventEmitter();
        this.closed = new EventEmitter();
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'boxShadow', '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)');
        this.renderer.setStyle(this.element, 'overflow', 'hidden');
        this.updateExpandedState();
    }
    updateExpandedState() {
        // In a real implementation, this would animate the content height
        if (this.expanded) {
            this.opened.emit();
        }
        else {
            this.closed.emit();
        }
    }
};
__decorate([
    Input()
], NaMatExpansionPanelComponent.prototype, "expanded", void 0);
__decorate([
    Input()
], NaMatExpansionPanelComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatExpansionPanelComponent.prototype, "hideToggle", void 0);
__decorate([
    Input()
], NaMatExpansionPanelComponent.prototype, "displayMode", void 0);
__decorate([
    Output()
], NaMatExpansionPanelComponent.prototype, "opened", void 0);
__decorate([
    Output()
], NaMatExpansionPanelComponent.prototype, "closed", void 0);
NaMatExpansionPanelComponent = __decorate([
    Component({
        selector: 'na-mat-expansion-panel',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatExpansionPanelComponent);
export { NaMatExpansionPanelComponent };
/**
 * NaMatExpansionPanelHeaderComponent — expansion panel header (`<na-mat-expansion-panel-header>`).
 */
let NaMatExpansionPanelHeaderComponent = class NaMatExpansionPanelHeaderComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.expanded = false;
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'padding', '16px');
        this.renderer.setProperty(this.element, 'role', 'button');
        this.renderer.setProperty(this.element, 'aria-expanded', this.expanded);
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
    }
};
__decorate([
    Input()
], NaMatExpansionPanelHeaderComponent.prototype, "expanded", void 0);
__decorate([
    Input()
], NaMatExpansionPanelHeaderComponent.prototype, "disabled", void 0);
NaMatExpansionPanelHeaderComponent = __decorate([
    Component({
        selector: 'na-mat-expansion-panel-header',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatExpansionPanelHeaderComponent);
export { NaMatExpansionPanelHeaderComponent };
/**
 * NaMatExpansionPanelTitleComponent — expansion panel title (`<na-mat-expansion-panel-title>`).
 */
let NaMatExpansionPanelTitleComponent = class NaMatExpansionPanelTitleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '16px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'flex', '1');
    }
};
NaMatExpansionPanelTitleComponent = __decorate([
    Component({
        selector: 'na-mat-expansion-panel-title',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatExpansionPanelTitleComponent);
export { NaMatExpansionPanelTitleComponent };
/**
 * NaMatExpansionPanelDescriptionComponent — expansion panel description (`<na-mat-expansion-panel-description>`).
 */
let NaMatExpansionPanelDescriptionComponent = class NaMatExpansionPanelDescriptionComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
        this.renderer.setStyle(this.element, 'marginTop', '4px');
        this.renderer.setStyle(this.element, 'flex', '1');
    }
};
NaMatExpansionPanelDescriptionComponent = __decorate([
    Component({
        selector: 'na-mat-expansion-panel-description',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatExpansionPanelDescriptionComponent);
export { NaMatExpansionPanelDescriptionComponent };
/**
 * NaMatStepperComponent — native Material stepper (`<na-mat-stepper>`).
 */
let NaMatStepperComponent = class NaMatStepperComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.linear = true;
        this.orientation = 'horizontal';
        this.labelPosition = 'bottom';
        this.selectedIndex = 0;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', this.orientation === 'horizontal' ? 'column' : 'row');
        this.renderer.setProperty(this.element, 'role', 'navigation');
        this.renderer.setProperty(this.element, 'aria-orientation', this.orientation);
    }
};
__decorate([
    Input()
], NaMatStepperComponent.prototype, "linear", void 0);
__decorate([
    Input()
], NaMatStepperComponent.prototype, "orientation", void 0);
__decorate([
    Input()
], NaMatStepperComponent.prototype, "labelPosition", void 0);
__decorate([
    Input()
], NaMatStepperComponent.prototype, "selectedIndex", void 0);
NaMatStepperComponent = __decorate([
    Component({
        selector: 'na-mat-stepper',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatStepperComponent);
export { NaMatStepperComponent };
/**
 * NaMatStepComponent — stepper step (`<na-mat-step>`).
 */
let NaMatStepComponent = class NaMatStepComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.label = '';
        this.completed = false;
        this.editable = true;
        this.optional = false;
        this.state = 'number';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
    }
};
__decorate([
    Input()
], NaMatStepComponent.prototype, "label", void 0);
__decorate([
    Input()
], NaMatStepComponent.prototype, "errorMessage", void 0);
__decorate([
    Input()
], NaMatStepComponent.prototype, "completed", void 0);
__decorate([
    Input()
], NaMatStepComponent.prototype, "editable", void 0);
__decorate([
    Input()
], NaMatStepComponent.prototype, "optional", void 0);
__decorate([
    Input()
], NaMatStepComponent.prototype, "state", void 0);
NaMatStepComponent = __decorate([
    Component({
        selector: 'na-mat-step',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatStepComponent);
export { NaMatStepComponent };
/**
 * NaMatTabsComponent — native Material tabs (`<na-mat-tabs>`).
 */
let NaMatTabsComponent = class NaMatTabsComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.selectedIndex = 0;
        this.animationDuration = 300;
        this.disableRipple = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'role', 'tablist');
    }
};
__decorate([
    Input()
], NaMatTabsComponent.prototype, "selectedIndex", void 0);
__decorate([
    Input()
], NaMatTabsComponent.prototype, "animationDuration", void 0);
__decorate([
    Input()
], NaMatTabsComponent.prototype, "disableRipple", void 0);
NaMatTabsComponent = __decorate([
    Component({
        selector: 'na-mat-tabs',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTabsComponent);
export { NaMatTabsComponent };
/**
 * NaMatTabGroupComponent — tab group (`<na-mat-tab-group>`).
 */
let NaMatTabGroupComponent = class NaMatTabGroupComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.selectedIndex = 0;
        this.dynamicHeight = false;
        this.preserveContent = false;
        this.animationDuration = 300;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'role', 'tablist');
    }
};
__decorate([
    Input()
], NaMatTabGroupComponent.prototype, "selectedIndex", void 0);
__decorate([
    Input()
], NaMatTabGroupComponent.prototype, "dynamicHeight", void 0);
__decorate([
    Input()
], NaMatTabGroupComponent.prototype, "preserveContent", void 0);
__decorate([
    Input()
], NaMatTabGroupComponent.prototype, "animationDuration", void 0);
NaMatTabGroupComponent = __decorate([
    Component({
        selector: 'na-mat-tab-group',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTabGroupComponent);
export { NaMatTabGroupComponent };
/**
 * NaMatTabComponent — individual tab (`<na-mat-tab>`).
 */
let NaMatTabComponent = class NaMatTabComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.label = '';
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'role', 'tabpanel');
    }
};
__decorate([
    Input()
], NaMatTabComponent.prototype, "label", void 0);
__decorate([
    Input()
], NaMatTabComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatTabComponent.prototype, "icon", void 0);
NaMatTabComponent = __decorate([
    Component({
        selector: 'na-mat-tab',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTabComponent);
export { NaMatTabComponent };
/**
 * NaMatTabLabelComponent — tab label (`<na-mat-tab-label>`).
 */
let NaMatTabLabelComponent = class NaMatTabLabelComponent {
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
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setStyle(this.element, 'minHeight', '48px');
        this.renderer.setStyle(this.element, 'padding', '0 24px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'textTransform', 'uppercase');
        this.renderer.setStyle(this.element, 'letterSpacing', '0.02857em');
        this.renderer.setStyle(this.element, 'cursor', this.disabled ? 'default' : 'pointer');
        this.renderer.setProperty(this.element, 'role', 'tab');
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
        this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
    }
};
__decorate([
    Input()
], NaMatTabLabelComponent.prototype, "disabled", void 0);
NaMatTabLabelComponent = __decorate([
    Component({
        selector: 'na-mat-tab-label',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTabLabelComponent);
export { NaMatTabLabelComponent };
//# sourceMappingURL=na-mat-expansion-stepper-tabs.component.js.map