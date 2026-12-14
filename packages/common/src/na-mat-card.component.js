var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatCardComponent — native Material card (`<na-mat-card>`).
 *
 * Maps to `na-mat-card` / Rust `NodeType::Custom:na-mat-card`.
 * Container component for card content.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatCardComponent = class NaMatCardComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.appearance = 'raised';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'borderRadius', '4px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        if (this.appearance === 'raised') {
            this.renderer.setStyle(this.element, 'boxShadow', '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)');
        }
        else {
            this.renderer.setStyle(this.element, 'border', '1px solid rgba(0,0,0,0.12)');
        }
    }
};
__decorate([
    Input()
], NaMatCardComponent.prototype, "appearance", void 0);
NaMatCardComponent = __decorate([
    Component({
        selector: 'na-mat-card',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardComponent);
export { NaMatCardComponent };
/**
 * NaMatCardHeaderComponent — card header section.
 */
let NaMatCardHeaderComponent = class NaMatCardHeaderComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'flex-start');
        this.renderer.setStyle(this.element, 'padding', '16px');
    }
};
NaMatCardHeaderComponent = __decorate([
    Component({
        selector: 'na-mat-card-header',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardHeaderComponent);
export { NaMatCardHeaderComponent };
/**
 * NaMatCardTitleComponent — card title.
 */
let NaMatCardTitleComponent = class NaMatCardTitleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '20px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'lineHeight', '1.25');
    }
};
NaMatCardTitleComponent = __decorate([
    Component({
        selector: 'na-mat-card-title',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardTitleComponent);
export { NaMatCardTitleComponent };
/**
 * NaMatCardSubtitleComponent — card subtitle.
 */
let NaMatCardSubtitleComponent = class NaMatCardSubtitleComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
        this.renderer.setStyle(this.element, 'marginTop', '4px');
        this.renderer.setStyle(this.element, 'lineHeight', '1.43');
    }
};
NaMatCardSubtitleComponent = __decorate([
    Component({
        selector: 'na-mat-card-subtitle',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardSubtitleComponent);
export { NaMatCardSubtitleComponent };
/**
 * NaMatCardContentComponent — card content area.
 */
let NaMatCardContentComponent = class NaMatCardContentComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '16px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'lineHeight', '1.43');
    }
};
NaMatCardContentComponent = __decorate([
    Component({
        selector: 'na-mat-card-content',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardContentComponent);
export { NaMatCardContentComponent };
/**
 * NaMatCardActionsComponent — card action buttons.
 */
let NaMatCardActionsComponent = class NaMatCardActionsComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.align = 'end';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', this.align === 'start' ? 'flex-start' : 'flex-end');
        this.renderer.setStyle(this.element, 'padding', '8px');
        this.renderer.setStyle(this.element, 'margin', '8px');
    }
};
__decorate([
    Input()
], NaMatCardActionsComponent.prototype, "align", void 0);
NaMatCardActionsComponent = __decorate([
    Component({
        selector: 'na-mat-card-actions',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardActionsComponent);
export { NaMatCardActionsComponent };
/**
 * NaMatCardFooterComponent — card footer.
 */
let NaMatCardFooterComponent = class NaMatCardFooterComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '16px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
        this.renderer.setStyle(this.element, 'borderTop', '1px solid rgba(0,0,0,0.12)');
    }
};
NaMatCardFooterComponent = __decorate([
    Component({
        selector: 'na-mat-card-footer',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCardFooterComponent);
export { NaMatCardFooterComponent };
//# sourceMappingURL=na-mat-card.component.js.map