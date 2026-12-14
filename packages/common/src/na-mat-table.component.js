var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaMatTableComponent — native Material table (`<na-mat-table>`).
 *
 * Maps to `na-mat-table` / Rust `NodeType::Custom:na-mat-table`.
 * Virtualized data table with sorting and pagination support.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaMatTableComponent = class NaMatTableComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.dataSource = [];
        this.trackBy = (_, item) => item;
        this.multiTemplateDataRows = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'borderCollapse', 'collapse');
        this.renderer.setProperty(this.element, 'role', 'grid');
    }
};
__decorate([
    Input()
], NaMatTableComponent.prototype, "dataSource", void 0);
__decorate([
    Input()
], NaMatTableComponent.prototype, "trackBy", void 0);
__decorate([
    Input()
], NaMatTableComponent.prototype, "multiTemplateDataRows", void 0);
NaMatTableComponent = __decorate([
    Component({
        selector: 'na-mat-table',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTableComponent);
export { NaMatTableComponent };
/**
 * NaMatTableContainerComponent — scrollable table container.
 */
let NaMatTableContainerComponent = class NaMatTableContainerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'overflow', 'auto');
        this.renderer.setStyle(this.element, 'maxHeight', '100%');
    }
};
NaMatTableContainerComponent = __decorate([
    Component({
        selector: 'na-mat-table-container',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatTableContainerComponent);
export { NaMatTableContainerComponent };
/**
 * NaMatHeaderRowComponent — table header row.
 */
let NaMatHeaderRowComponent = class NaMatHeaderRowComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.columns = [];
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.04)');
        this.renderer.setProperty(this.element, 'role', 'row');
    }
};
__decorate([
    Input()
], NaMatHeaderRowComponent.prototype, "columns", void 0);
NaMatHeaderRowComponent = __decorate([
    Component({
        selector: 'na-mat-header-row',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatHeaderRowComponent);
export { NaMatHeaderRowComponent };
/**
 * NaMatRowComponent — table data row.
 */
let NaMatRowComponent = class NaMatRowComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.columns = [];
        this.index = 0;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setProperty(this.element, 'role', 'row');
        this.renderer.setProperty(this.element, 'aria-rowindex', this.index + 1);
    }
};
__decorate([
    Input()
], NaMatRowComponent.prototype, "columns", void 0);
__decorate([
    Input()
], NaMatRowComponent.prototype, "index", void 0);
NaMatRowComponent = __decorate([
    Component({
        selector: 'na-mat-row',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatRowComponent);
export { NaMatRowComponent };
/**
 * NaMatCellComponent — table data cell.
 */
let NaMatCellComponent = class NaMatCellComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.column = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '12px 16px');
        this.renderer.setStyle(this.element, 'fontSize', '14px');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
        this.renderer.setStyle(this.element, 'borderBottom', '1px solid rgba(0,0,0,0.12)');
        this.renderer.setProperty(this.element, 'role', 'gridcell');
    }
};
__decorate([
    Input()
], NaMatCellComponent.prototype, "column", void 0);
NaMatCellComponent = __decorate([
    Component({
        selector: 'na-mat-cell',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatCellComponent);
export { NaMatCellComponent };
/**
 * NaMatHeaderCellComponent — table header cell.
 */
let NaMatHeaderCellComponent = class NaMatHeaderCellComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.column = '';
        this.sortable = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'padding', '12px 16px');
        this.renderer.setStyle(this.element, 'fontSize', '12px');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.54)');
        this.renderer.setStyle(this.element, 'textTransform', 'uppercase');
        this.renderer.setStyle(this.element, 'letterSpacing', '0.02857em');
        this.renderer.setStyle(this.element, 'borderBottom', '1px solid rgba(0,0,0,0.12)');
        this.renderer.setProperty(this.element, 'role', 'columnheader');
        this.renderer.setProperty(this.element, 'aria-sort', 'none');
        if (this.sortable) {
            this.renderer.setStyle(this.element, 'cursor', 'pointer');
            this.renderer.setProperty(this.element, 'aria-sort', 'ascending');
        }
    }
};
__decorate([
    Input()
], NaMatHeaderCellComponent.prototype, "column", void 0);
__decorate([
    Input()
], NaMatHeaderCellComponent.prototype, "sortable", void 0);
NaMatHeaderCellComponent = __decorate([
    Component({
        selector: 'na-mat-header-cell',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatHeaderCellComponent);
export { NaMatHeaderCellComponent };
/**
 * NaMatColumnDefComponent — column definition.
 */
let NaMatColumnDefComponent = class NaMatColumnDefComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.name = '';
    }
    ngOnInit() {
        this.renderer.setProperty(this.element, 'data-column-name', this.name);
    }
};
__decorate([
    Input()
], NaMatColumnDefComponent.prototype, "name", void 0);
NaMatColumnDefComponent = __decorate([
    Component({
        selector: 'na-mat-column-def',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatColumnDefComponent);
export { NaMatColumnDefComponent };
/**
 * NaMatSortComponent — table sorting directive.
 */
let NaMatSortComponent = class NaMatSortComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.active = '';
        this.direction = 'asc';
    }
    ngOnInit() {
        // Sort directive - logic handled by parent table
    }
};
__decorate([
    Input()
], NaMatSortComponent.prototype, "active", void 0);
__decorate([
    Input()
], NaMatSortComponent.prototype, "direction", void 0);
NaMatSortComponent = __decorate([
    Component({
        selector: 'na-mat-sort',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSortComponent);
export { NaMatSortComponent };
/**
 * NaMatSortHeaderComponent — sortable header.
 */
let NaMatSortHeaderComponent = class NaMatSortHeaderComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.start = 'asc';
        this.disableClear = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'gap', '4px');
        this.renderer.setStyle(this.element, 'cursor', 'pointer');
    }
};
__decorate([
    Input()
], NaMatSortHeaderComponent.prototype, "start", void 0);
__decorate([
    Input()
], NaMatSortHeaderComponent.prototype, "disableClear", void 0);
NaMatSortHeaderComponent = __decorate([
    Component({
        selector: 'na-mat-sort-header',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatSortHeaderComponent);
export { NaMatSortHeaderComponent };
/**
 * NaMatPaginatorComponent — table pagination.
 */
let NaMatPaginatorComponent = class NaMatPaginatorComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.length = 0;
        this.pageSize = 50;
        this.pageSizeOptions = [5, 10, 25, 100];
        this.showFirstLastButtons = false;
        this.hidePageSize = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'row');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'space-between');
        this.renderer.setStyle(this.element, 'minHeight', '56px');
        this.renderer.setStyle(this.element, 'padding', '0 16px');
        this.renderer.setStyle(this.element, 'backgroundColor', 'white');
        this.renderer.setStyle(this.element, 'borderTop', '1px solid rgba(0,0,0,0.12)');
    }
};
__decorate([
    Input()
], NaMatPaginatorComponent.prototype, "length", void 0);
__decorate([
    Input()
], NaMatPaginatorComponent.prototype, "pageSize", void 0);
__decorate([
    Input()
], NaMatPaginatorComponent.prototype, "pageSizeOptions", void 0);
__decorate([
    Input()
], NaMatPaginatorComponent.prototype, "showFirstLastButtons", void 0);
__decorate([
    Input()
], NaMatPaginatorComponent.prototype, "hidePageSize", void 0);
NaMatPaginatorComponent = __decorate([
    Component({
        selector: 'na-mat-paginator',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaMatPaginatorComponent);
export { NaMatPaginatorComponent };
//# sourceMappingURL=na-mat-table.component.js.map