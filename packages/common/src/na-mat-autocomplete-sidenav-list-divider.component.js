var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatAutocompleteComponent — native Material autocomplete (`<na-mat-autocomplete>`).
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatAutocompleteComponent = class NaMatAutocompleteComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.panelClass = '';
        this.autoActiveFirstOption = false;
        this.requireSelection = false;
        this.displayWith = (v) => v?.toString() ?? '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'minWidth', '112px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
        this.renderer.setStyle(this.element, 'padding', '8px 0');
        this.renderer.setProperty(this.element, 'role', 'listbox');
    }
};
__decorate([
    Input()
], NaMatAutocompleteComponent.prototype, "panelClass", void 0);
__decorate([
    Input()
], NaMatAutocompleteComponent.prototype, "autoActiveFirstOption", void 0);
__decorate([
    Input()
], NaMatAutocompleteComponent.prototype, "requireSelection", void 0);
__decorate([
    Input()
], NaMatAutocompleteComponent.prototype, "displayWith", void 0);
NaMatAutocompleteComponent = __decorate([
    Component({
        selector: 'na-mat-autocomplete',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatAutocompleteComponent);
export { NaMatAutocompleteComponent };
/**
 * NaMatAutocompleteTriggerComponent — autocomplete trigger (`<na-mat-autocomplete-trigger>`).
 */
let NaMatAutocompleteTriggerComponent = class NaMatAutocompleteTriggerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.matAutocompleteDisabled = false;
    }
    ngOnInit() {
        this.renderer.setProperty(this.element, 'aria-haspopup', 'listbox');
        this.renderer.setProperty(this.element, 'aria-expanded', 'false');
        this.renderer.setProperty(this.element, 'aria-autocomplete', 'list');
    }
};
__decorate([
    Input()
], NaMatAutocompleteTriggerComponent.prototype, "matAutocomplete", void 0);
__decorate([
    Input()
], NaMatAutocompleteTriggerComponent.prototype, "matAutocompleteDisabled", void 0);
NaMatAutocompleteTriggerComponent = __decorate([
    Component({
        selector: 'na-mat-autocomplete-trigger',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatAutocompleteTriggerComponent);
export { NaMatAutocompleteTriggerComponent };
/**
 * NaMatSidenavContainerComponent — sidenav container (`<na-mat-sidenav-container>`).
 */
let NaMatSidenavContainerComponent = class NaMatSidenavContainerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.autosize = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'height', '100%');
        this.renderer.setStyle(this.element, 'overflow', 'hidden');
    }
};
__decorate([
    Input()
], NaMatSidenavContainerComponent.prototype, "autosize", void 0);
NaMatSidenavContainerComponent = __decorate([
    Component({
        selector: 'na-mat-sidenav-container',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSidenavContainerComponent);
export { NaMatSidenavContainerComponent };
/**
 * NaMatSidenavComponent — side navigation (`<na-mat-sidenav>`).
 */
let NaMatSidenavComponent = class NaMatSidenavComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.mode = 'over';
        this.opened = false;
        this.disableClose = false;
        this.position = 'start';
        this.autoFocus = true;
        this.trapFocus = true;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '280px');
        this.renderer.setStyle(this.element, 'height', '100%');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'transition', 'transform 300ms cubic-bezier(0.4, 0.0, 0.2, 1)');
        this.renderer.setProperty(this.element, 'role', 'navigation');
    }
};
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "mode", void 0);
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "opened", void 0);
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "disableClose", void 0);
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "autoFocus", void 0);
__decorate([
    Input()
], NaMatSidenavComponent.prototype, "trapFocus", void 0);
NaMatSidenavComponent = __decorate([
    Component({
        selector: 'na-mat-sidenav',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSidenavComponent);
export { NaMatSidenavComponent };
/**
 * NaMatSidenavContentComponent — main content area (`<na-mat-sidenav-content>`).
 */
let NaMatSidenavContentComponent = class NaMatSidenavContentComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'flex', '1');
        this.renderer.setStyle(this.element, 'overflow', 'auto');
        this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.02)');
    }
};
NaMatSidenavContentComponent = __decorate([
    Component({
        selector: 'na-mat-sidenav-content',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSidenavContentComponent);
export { NaMatSidenavContentComponent };
/**
 * NaMatListComponent — Material list (`<na-mat-list>`).
 */
let NaMatListComponent = class NaMatListComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.dense = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'padding', this.dense ? '4px 0' : '8px 0');
    }
};
__decorate([
    Input()
], NaMatListComponent.prototype, "dense", void 0);
NaMatListComponent = __decorate([
    Component({
        selector: 'na-mat-list',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatListComponent);
export { NaMatListComponent };
/**
 * NaMatListItemComponent — list item (`<na-mat-list-item>`).
 */
let NaMatListItemComponent = class NaMatListItemComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.disabled = false;
        this.lines = 1;
        this.dense = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'minHeight', this.dense ? '40px' : '48px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setProperty(this.element, 'role', 'listitem');
        this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    }
};
__decorate([
    Input()
], NaMatListItemComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaMatListItemComponent.prototype, "lines", void 0);
__decorate([
    Input()
], NaMatListItemComponent.prototype, "dense", void 0);
NaMatListItemComponent = __decorate([
    Component({
        selector: 'na-mat-list-item',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatListItemComponent);
export { NaMatListItemComponent };
/**
 * NaMatDividerComponent — Material divider (`<na-mat-divider>`).
 */
let NaMatDividerComponent = class NaMatDividerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.vertical = false;
        this.inset = false;
    }
    ngOnInit() {
        if (this.vertical) {
            this.renderer.setStyle(this.element, 'width', '1px');
            this.renderer.setStyle(this.element, 'height', '100%');
        }
        else {
            this.renderer.setStyle(this.element, 'width', '100%');
            this.renderer.setStyle(this.element, 'height', '1px');
        }
        this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.12)');
        if (this.inset && !this.vertical) {
            this.renderer.setStyle(this.element, 'marginLeft', '72px');
        }
    }
};
__decorate([
    Input()
], NaMatDividerComponent.prototype, "vertical", void 0);
__decorate([
    Input()
], NaMatDividerComponent.prototype, "inset", void 0);
NaMatDividerComponent = __decorate([
    Component({
        selector: 'na-mat-divider',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDividerComponent);
export { NaMatDividerComponent };
//# sourceMappingURL=na-mat-autocomplete-sidenav-list-divider.component.js.map