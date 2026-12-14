var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatToolbarComponent — native Material toolbar (`<na-mat-toolbar>`).
 *
 * Maps to `na-mat-toolbar` / Rust `NodeType::Custom:na-mat-toolbar`.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatToolbarComponent = class NaMatToolbarComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.color = 'primary';
        this.dense = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'height', this.dense ? '48px' : '64px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setStyle(this.element, 'color', 'white');
        this.renderer.setStyle(this.element, 'fontSize', '20px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        switch (this.color) {
            case 'primary':
                this.renderer.setStyle(this.element, 'backgroundColor', '#3f51b5');
                break;
            case 'accent':
                this.renderer.setStyle(this.element, 'backgroundColor', '#ff4081');
                break;
            case 'warn':
                this.renderer.setStyle(this.element, 'backgroundColor', '#f44336');
                break;
        }
    }
};
__decorate([
    Input()
], NaMatToolbarComponent.prototype, "color", void 0);
__decorate([
    Input()
], NaMatToolbarComponent.prototype, "dense", void 0);
NaMatToolbarComponent = __decorate([
    Component({
        selector: 'na-mat-toolbar',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatToolbarComponent);
export { NaMatToolbarComponent };
/**
 * NaMatDialogComponent — native Material dialog (`<na-mat-dialog>`).
 */
let NaMatDialogComponent = class NaMatDialogComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.id = '';
        this.role = 'dialog';
        this.ariaModal = true;
        this.ariaLabel = '';
        this.ariaLabelledby = '';
        this.ariaDescribedby = '';
        this.disableClose = false;
        this.hasBackdrop = true;
        this.panelClass = '';
        this.width = '';
        this.height = '';
        this.minWidth = '';
        this.minHeight = '';
        this.maxWidth = '80vw';
        this.maxHeight = '80vh';
        this.position = {};
        this.autoFocus = true;
        this.restoreFocus = true;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'boxShadow', '0 11px 15px -7px rgba(0,0,0,0.2), 0 24px 38px 3px rgba(0,0,0,0.14), 0 9px 46px 8px rgba(0,0,0,0.12)');
        this.renderer.setStyle(this.element, 'outline', '0');
        this.renderer.setStyle(this.element, 'maxWidth', this.maxWidth);
        this.renderer.setStyle(this.element, 'maxHeight', this.maxHeight);
        if (this.width)
            this.renderer.setStyle(this.element, 'width', this.width);
        if (this.height)
            this.renderer.setStyle(this.element, 'height', this.height);
        if (this.minWidth)
            this.renderer.setStyle(this.element, 'minWidth', this.minWidth);
        if (this.minHeight)
            this.renderer.setStyle(this.element, 'minHeight', this.minHeight);
        if (this.position.top)
            this.renderer.setStyle(this.element, 'top', this.position.top);
        if (this.position.bottom)
            this.renderer.setStyle(this.element, 'bottom', this.position.bottom);
        if (this.position.left)
            this.renderer.setStyle(this.element, 'left', this.position.left);
        if (this.position.right)
            this.renderer.setStyle(this.element, 'right', this.position.right);
        this.renderer.setProperty(this.element, 'role', this.role);
        this.renderer.setProperty(this.element, 'aria-modal', this.ariaModal);
        if (this.ariaLabel)
            this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
        if (this.ariaLabelledby)
            this.renderer.setProperty(this.element, 'aria-labelledby', this.ariaLabelledby);
        if (this.ariaDescribedby)
            this.renderer.setProperty(this.element, 'aria-describedby', this.ariaDescribedby);
    }
};
__decorate([
    Input()
], NaMatDialogComponent.prototype, "id", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "role", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "ariaModal", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "ariaLabelledby", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "ariaDescribedby", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "disableClose", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "hasBackdrop", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "panelClass", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "width", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "height", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "minWidth", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "minHeight", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "maxWidth", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "maxHeight", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "autoFocus", void 0);
__decorate([
    Input()
], NaMatDialogComponent.prototype, "restoreFocus", void 0);
NaMatDialogComponent = __decorate([
    Component({
        selector: 'na-mat-dialog',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDialogComponent);
export { NaMatDialogComponent };
/**
 * NaMatDialogTitleComponent — dialog title (`<na-mat-dialog-title>`).
 */
let NaMatDialogTitleComponent = class NaMatDialogTitleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '16px 24px');
        this.renderer.setStyle(this.element, 'fontSize', '20px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'lineHeight', '1.3');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    }
};
NaMatDialogTitleComponent = __decorate([
    Component({
        selector: 'na-mat-dialog-title',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDialogTitleComponent);
export { NaMatDialogTitleComponent };
/**
 * NaMatDialogContentComponent — dialog content (`<na-mat-dialog-content>`).
 */
let NaMatDialogContentComponent = class NaMatDialogContentComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '0 24px 16px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'lineHeight', '1.5');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'overflow', 'auto');
    }
};
NaMatDialogContentComponent = __decorate([
    Component({
        selector: 'na-mat-dialog-content',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDialogContentComponent);
export { NaMatDialogContentComponent };
/**
 * NaMatDialogActionsComponent — dialog actions (`<na-mat-dialog-actions>`).
 */
let NaMatDialogActionsComponent = class NaMatDialogActionsComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.align = 'end';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '8px 16px 8px 8px');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexWrap', 'wrap');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', this.align === 'end' ? 'flex-end' : this.align === 'center' ? 'center' : 'flex-start');
        this.renderer.setStyle(this.element, 'gap', '8px');
    }
};
__decorate([
    Input()
], NaMatDialogActionsComponent.prototype, "align", void 0);
NaMatDialogActionsComponent = __decorate([
    Component({
        selector: 'na-mat-dialog-actions',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDialogActionsComponent);
export { NaMatDialogActionsComponent };
/**
 * NaMatDialogCloseComponent — dialog close button (`<na-mat-dialog-close>`).
 */
let NaMatDialogCloseComponent = class NaMatDialogCloseComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setProperty(this.element, 'type', 'button');
    }
};
__decorate([
    Input()
], NaMatDialogCloseComponent.prototype, "dialogResult", void 0);
NaMatDialogCloseComponent = __decorate([
    Component({
        selector: 'na-mat-dialog-close',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatDialogCloseComponent);
export { NaMatDialogCloseComponent };
/**
 * NaMatToolbarRowComponent — toolbar row for multi-row toolbars.
 */
let NaMatToolbarRowComponent = class NaMatToolbarRowComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'width', '100%');
    }
};
NaMatToolbarRowComponent = __decorate([
    Component({
        selector: 'na-mat-toolbar-row',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatToolbarRowComponent);
export { NaMatToolbarRowComponent };
/**
 * NaMatSnackBarComponent — native Material snackbar (`<na-mat-snack-bar>`).
 */
let NaMatSnackBarComponent = class NaMatSnackBarComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.horizontalPosition = 'center';
        this.verticalPosition = 'bottom';
        this.duration = 5000;
        this.panelClass = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'minWidth', '288px');
        this.renderer.setStyle(this.element, 'maxWidth', '568px');
        this.renderer.setStyle(this.element, 'minHeight', '48px');
        this.renderer.setStyle(this.element, 'padding', '14px 16px');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'backgroundColor', '#323232');
        this.renderer.setStyle(this.element, 'color', 'white');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'fontWeight', '400');
        this.renderer.setStyle(this.element, 'lineHeight', '1.42857');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setProperty(this.element, 'role', 'alert');
        this.renderer.setProperty(this.element, 'aria-live', 'polite');
        this.renderer.setProperty(this.element, 'aria-atomic', 'true');
    }
};
__decorate([
    Input()
], NaMatSnackBarComponent.prototype, "horizontalPosition", void 0);
__decorate([
    Input()
], NaMatSnackBarComponent.prototype, "verticalPosition", void 0);
__decorate([
    Input()
], NaMatSnackBarComponent.prototype, "duration", void 0);
__decorate([
    Input()
], NaMatSnackBarComponent.prototype, "panelClass", void 0);
NaMatSnackBarComponent = __decorate([
    Component({
        selector: 'na-mat-snack-bar',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSnackBarComponent);
export { NaMatSnackBarComponent };
/**
 * NaMatSnackBarContainerComponent — snackbar container.
 */
let NaMatSnackBarContainerComponent = class NaMatSnackBarContainerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'gap', '8px');
        this.renderer.setStyle(this.element, 'padding', '16px');
        this.renderer.setStyle(this.element, 'position', 'fixed');
        this.renderer.setStyle(this.element, 'zIndex', '10000');
    }
};
NaMatSnackBarContainerComponent = __decorate([
    Component({
        selector: 'na-mat-snack-bar-container',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSnackBarContainerComponent);
export { NaMatSnackBarContainerComponent };
/**
 * NaMatTooltipComponent — native Material tooltip (`<na-mat-tooltip>`).
 */
let NaMatTooltipComponent = class NaMatTooltipComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.message = '';
        this.position = 'below';
        this.showDelay = 0;
        this.hideDelay = 0;
        this.disabled = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'maxWidth', '280px');
        this.renderer.setStyle(this.element, 'padding', '8px 16px');
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(97,97,97,0.9)');
        this.renderer.setStyle(this.element, 'color', 'white');
        this.renderer.setStyle(this.element, 'fontSize', '12px');
        this.renderer.setStyle(this.element, 'fontWeight', '400');
        this.renderer.setStyle(this.element, 'lineHeight', '1.42857');
        this.renderer.setStyle(this.element, 'zIndex', '1000');
        this.renderer.setStyle(this.element, 'position', 'absolute');
        this.renderer.setProperty(this.element, 'role', 'tooltip');
    }
};
__decorate([
    Input()
], NaMatTooltipComponent.prototype, "message", void 0);
__decorate([
    Input()
], NaMatTooltipComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaMatTooltipComponent.prototype, "showDelay", void 0);
__decorate([
    Input()
], NaMatTooltipComponent.prototype, "hideDelay", void 0);
__decorate([
    Input()
], NaMatTooltipComponent.prototype, "disabled", void 0);
NaMatTooltipComponent = __decorate([
    Component({
        selector: 'na-mat-tooltip',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTooltipComponent);
export { NaMatTooltipComponent };
//# sourceMappingURL=na-mat-toolbar-snackbar-tooltip.component.js.map