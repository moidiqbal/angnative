var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaPrimeButtonComponent — native PrimeNG button (`<na-p-button>`).
 *
 * Maps to `na-p-button` / Rust `NodeType::Custom:na-p-button`.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaPrimeButtonComponent = class NaPrimeButtonComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.label = '';
        this.icon = '';
        this.iconPos = 'left';
        this.badge = '';
        this.severity = 'primary';
        this.size = '';
        this.raised = true;
        this.rounded = false;
        this.outlined = false;
        this.text = false;
        this.loading = false;
        this.disabled = false;
        this.type = 'button';
        this.tabIndex = 0;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setStyle(this.element, 'flexWrap', 'nowrap');
        this.renderer.setStyle(this.element, 'border', '1px solid transparent');
        this.renderer.setStyle(this.element, 'cursor', this.disabled ? 'default' : 'pointer');
        this.renderer.setStyle(this.element, 'userSelect', 'none');
        this.renderer.setStyle(this.element, 'fontWeight', '500');
        this.renderer.setStyle(this.element, 'whiteSpace', 'nowrap');
        this.renderer.setStyle(this.element, 'verticalAlign', 'middle');
        this.renderer.setStyle(this.element, 'textDecoration', 'none');
        this.renderer.setProperty(this.element, 'type', this.type);
        // Apply severity-based colors
        const colors = {
            primary: { bg: '#3b82f6', text: '#ffffff', border: '#3b82f6' },
            secondary: { bg: '#6b7280', text: '#ffffff', border: '#6b7280' },
            success: { bg: '#10b981', text: '#ffffff', border: '#10b981' },
            info: { bg: '#06b6d4', text: '#ffffff', border: '#06b6d4' },
            warning: { bg: '#f59e0b', text: '#ffffff', border: '#f59e0b' },
            danger: { bg: '#ef4444', text: '#ffffff', border: '#ef4444' },
            help: { bg: '#8b5cf6', text: '#ffffff', border: '#8b5cf6' },
        };
        const c = colors[this.severity];
        this.renderer.setStyle(this.element, 'backgroundColor', c.bg);
        this.renderer.setStyle(this.element, 'color', c.text);
        this.renderer.setStyle(this.element, 'borderColor', c.border);
        if (this.size === 'small') {
            this.renderer.setStyle(this.element, 'padding', '0.25rem 0.5rem');
            this.renderer.setStyle(this.element, 'fontSize', '0.75rem');
            this.renderer.setStyle(this.element, 'borderRadius', '0.25rem');
        }
        else if (this.size === 'large') {
            this.renderer.setStyle(this.element, 'padding', '0.75rem 1.5rem');
            this.renderer.setStyle(this.element, 'fontSize', '1.125rem');
            this.renderer.setStyle(this.element, 'borderRadius', '0.5rem');
        }
        else {
            this.renderer.setStyle(this.element, 'padding', '0.5rem 1rem');
            this.renderer.setStyle(this.element, 'fontSize', '0.875rem');
            this.renderer.setStyle(this.element, 'borderRadius', '0.375rem');
        }
        if (this.rounded) {
            this.renderer.setStyle(this.element, 'borderRadius', '9999px');
        }
        if (this.outlined) {
            this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
            this.renderer.setStyle(this.element, 'color', c.bg);
            this.renderer.setStyle(this.element, 'borderColor', c.bg);
        }
        if (this.text) {
            this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
            this.renderer.setStyle(this.element, 'borderColor', 'transparent');
            this.renderer.setStyle(this.element, 'color', c.bg);
        }
        if (this.disabled) {
            this.renderer.setStyle(this.element, 'opacity', '0.6');
            this.renderer.setStyle(this.element, 'cursor', 'not-allowed');
        }
    }
};
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "label", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "icon", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "iconPos", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "badge", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "severity", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "size", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "raised", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "rounded", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "outlined", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "text", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "loading", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "type", void 0);
__decorate([
    Input()
], NaPrimeButtonComponent.prototype, "tabIndex", void 0);
NaPrimeButtonComponent = __decorate([
    Component({
        selector: 'na-p-button',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeButtonComponent);
export { NaPrimeButtonComponent };
/**
 * NaPrimeInputTextComponent — native PrimeNG input text (`<na-p-input-text>`).
 */
let NaPrimeInputTextComponent = class NaPrimeInputTextComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = '';
        this.placeholder = '';
        this.type = 'text';
        this.name = '';
        this.disabled = false;
        this.readonly = false;
        this.required = false;
        this.size = '';
        this.fluid = false;
        this.autocomplete = 'off';
        this.maxlength = null;
        this.minlength = null;
        this.pattern = '';
        this.ariaLabel = '';
        this.ariaLabelledby = '';
        this.ariaDescribedby = '';
        this.inputId = '';
        this.inputStyle = {};
        this.inputStyleClass = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'width', this.fluid ? '100%' : 'auto');
        const input = this.renderer.createElement('input');
        this.renderer.setProperty(input, 'type', this.type);
        this.renderer.setProperty(input, 'value', this.value);
        this.renderer.setProperty(input, 'placeholder', this.placeholder);
        this.renderer.setProperty(input, 'disabled', this.disabled);
        this.renderer.setProperty(input, 'readOnly', this.readonly);
        this.renderer.setProperty(input, 'required', this.required);
        this.renderer.setProperty(input, 'name', this.name);
        this.renderer.setProperty(input, 'autocomplete', this.autocomplete);
        this.renderer.setProperty(input, 'maxLength', this.maxlength ?? -1);
        this.renderer.setProperty(input, 'minLength', this.minlength ?? -1);
        this.renderer.setProperty(input, 'pattern', this.pattern);
        this.renderer.setProperty(input, 'id', this.inputId);
        this.renderer.setProperty(input, 'aria-label', this.ariaLabel);
        this.renderer.setProperty(input, 'aria-labelledby', this.ariaLabelledby);
        this.renderer.setProperty(input, 'aria-describedby', this.ariaDescribedby);
        this.renderer.setProperty(input, 'class', 'p-inputtext');
        // Base styles
        this.renderer.setStyle(input, 'fontSize', '1rem');
        this.renderer.setStyle(input, 'fontFamily', 'inherit');
        this.renderer.setStyle(input, 'color', '#1f2937');
        this.renderer.setStyle(input, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(input, 'border', '1px solid #d1d5db');
        this.renderer.setStyle(input, 'borderRadius', '0.375rem');
        this.renderer.setStyle(input, 'transition', 'border-color 0.2s, box-shadow 0.2s');
        this.renderer.setStyle(input, 'outline', 'none');
        this.renderer.setStyle(input, 'width', '100%');
        this.renderer.setStyle(input, 'boxSizing', 'border-box');
        this.renderer.setStyle(input, 'appearance', 'none');
        if (this.size === 'small') {
            this.renderer.setStyle(input, 'padding', '0.25rem 0.5rem');
            this.renderer.setStyle(input, 'fontSize', '0.875rem');
            this.renderer.setStyle(input, 'borderRadius', '0.25rem');
        }
        else if (this.size === 'large') {
            this.renderer.setStyle(input, 'padding', '0.75rem 1rem');
            this.renderer.setStyle(input, 'fontSize', '1.125rem');
            this.renderer.setStyle(input, 'borderRadius', '0.5rem');
        }
        else {
            this.renderer.setStyle(input, 'padding', '0.5rem 0.75rem');
        }
        if (this.disabled) {
            this.renderer.setStyle(input, 'backgroundColor', '#f3f4f6');
            this.renderer.setStyle(input, 'color', '#9ca3af');
            this.renderer.setStyle(input, 'cursor', 'not-allowed');
        }
        // Apply custom styles
        Object.entries(this.inputStyle).forEach(([key, value]) => {
            this.renderer.setStyle(input, key, value);
        });
        if (this.inputStyleClass) {
            this.renderer.setProperty(input, 'class', `p-inputtext ${this.inputStyleClass}`);
        }
        this.renderer.appendChild(this.element, input);
    }
};
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "type", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "name", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "readonly", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "size", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "fluid", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "autocomplete", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "maxlength", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "minlength", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "pattern", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "ariaLabelledby", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "ariaDescribedby", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "inputId", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "inputStyle", void 0);
__decorate([
    Input()
], NaPrimeInputTextComponent.prototype, "inputStyleClass", void 0);
NaPrimeInputTextComponent = __decorate([
    Component({
        selector: 'na-p-input-text',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeInputTextComponent);
export { NaPrimeInputTextComponent };
/**
 * NaPrimeTableComponent — native PrimeNG table (`<na-p-table>`).
 */
let NaPrimeTableComponent = class NaPrimeTableComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = [];
        this.columns = [];
        this.selectionMode = '';
        this.selection = null;
        this.dataKey = '';
        this.paginator = false;
        this.rows = 10;
        this.first = 0;
        this.totalRecords = 0;
        this.rowsPerPageOptions = [10, 25, 50];
        this.sortMode = 'single';
        this.sortField = '';
        this.sortOrder = 1;
        this.multiSortMeta = [];
        this.filterFields = [];
        this.globalFilterFields = [];
        this.filterDelay = 300;
        this.filterMatchMode = 'startsWith';
        this.filterLocale = '';
        this.emptyMessage = 'No records found';
        this.loading = false;
        this.loadingIcon = 'pi pi-spin pi-spinner';
        this.scrollable = false;
        this.scrollHeight = '';
        this.frozenWidth = '';
        this.frozenValue = [];
        this.frozenColumns = [];
        this.resizableColumns = false;
        this.columnResizeMode = 'fit';
        this.reorderableColumns = false;
        this.rowHover = true;
        this.rowExpandMode = 'multiple';
        this.expandedRows = [];
        this.rowGroupMode = 'rowspan';
        this.showGridlines = false;
        this.showColumnHeaders = true;
        this.showRowHover = true;
        this.stripedRows = false;
        this.responsiveLayout = 'scroll';
        this.breakpoints = { '960px': '2', '640px': '1' };
        this.exportFilename = 'data';
        this.style = {};
        this.styleClass = '';
        this.tableStyle = {};
        this.tableStyleClass = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'block');
        this.renderer.setStyle(this.element, 'width', '100%');
        if (this.styleClass) {
            this.renderer.setProperty(this.element, 'class', this.styleClass);
        }
        Object.entries(this.style).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));
        // Create table structure
        const table = this.renderer.createElement('table');
        this.renderer.setStyle(table, 'width', '100%');
        this.renderer.setStyle(table, 'borderCollapse', 'collapse');
        this.renderer.setProperty(table, 'class', 'p-datatable-table');
        Object.entries(this.tableStyle).forEach(([key, val]) => this.renderer.setStyle(table, key, val));
        if (this.tableStyleClass) {
            this.renderer.setProperty(table, 'class', `p-datatable-table ${this.tableStyleClass}`);
        }
        // Header
        if (this.showColumnHeaders && this.columns.length > 0) {
            const thead = this.renderer.createElement('thead');
            const headerRow = this.renderer.createElement('tr');
            this.columns.forEach((col) => {
                const th = this.renderer.createElement('th');
                this.renderer.setStyle(th, 'padding', '0.75rem 1rem');
                this.renderer.setStyle(th, 'textAlign', 'left');
                this.renderer.setStyle(th, 'fontWeight', '600');
                this.renderer.setStyle(th, 'color', '#374151');
                this.renderer.setStyle(th, 'backgroundColor', '#f9fafb');
                this.renderer.setStyle(th, 'borderBottom', '1px solid #e5e7eb');
                this.renderer.setStyle(th, 'whiteSpace', 'nowrap');
                this.renderer.setProperty(th, 'textContent', col.header || col.field || '');
                this.renderer.appendChild(headerRow, th);
            });
            this.renderer.appendChild(thead, headerRow);
            this.renderer.appendChild(table, thead);
        }
        // Body
        const tbody = this.renderer.createElement('tbody');
        this.value.forEach((row, rowIndex) => {
            const tr = this.renderer.createElement('tr');
            if (this.stripedRows && rowIndex % 2 === 1) {
                this.renderer.setStyle(tr, 'backgroundColor', '#f9fafb');
            }
            if (this.rowHover) {
                this.renderer.setStyle(tr, 'cursor', 'pointer');
            }
            this.columns.forEach((col) => {
                const td = this.renderer.createElement('td');
                this.renderer.setStyle(td, 'padding', '0.75rem 1rem');
                this.renderer.setStyle(td, 'borderBottom', '1px solid #e5e7eb');
                this.renderer.setStyle(td, 'verticalAlign', 'top');
                const fieldValue = col.field ? row[col.field] : '';
                this.renderer.setProperty(td, 'textContent', col.body ? col.body(row) : fieldValue);
                this.renderer.appendChild(tr, td);
            });
            this.renderer.appendChild(tbody, tr);
        });
        this.renderer.appendChild(table, tbody);
        this.renderer.appendChild(this.element, table);
        // Paginator placeholder
        if (this.paginator) {
            const paginatorDiv = this.renderer.createElement('div');
            this.renderer.setStyle(paginatorDiv, 'display', 'flex');
            this.renderer.setStyle(paginatorDiv, 'justifyContent', 'center');
            this.renderer.setStyle(paginatorDiv, 'alignItems', 'center');
            this.renderer.setStyle(paginatorDiv, 'gap', '0.5rem');
            this.renderer.setStyle(paginatorDiv, 'padding', '1rem');
            this.renderer.setStyle(paginatorDiv, 'marginTop', '1rem');
            this.renderer.setProperty(paginatorDiv, 'class', 'p-paginator');
            this.renderer.setProperty(paginatorDiv, 'textContent', `Page ${Math.floor(this.first / this.rows) + 1} of ${Math.ceil(this.totalRecords / this.rows)}`);
            this.renderer.appendChild(this.element, paginatorDiv);
        }
        // Empty message
        if (this.value.length === 0 && !this.loading) {
            const emptyDiv = this.renderer.createElement('div');
            this.renderer.setStyle(emptyDiv, 'padding', '2rem');
            this.renderer.setStyle(emptyDiv, 'textAlign', 'center');
            this.renderer.setStyle(emptyDiv, 'color', '#9ca3af');
            this.renderer.setProperty(emptyDiv, 'textContent', this.emptyMessage);
            this.renderer.appendChild(this.element, emptyDiv);
        }
    }
};
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "columns", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "selectionMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "selection", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "dataKey", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "paginator", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "rows", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "first", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "totalRecords", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "rowsPerPageOptions", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "sortMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "sortField", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "sortOrder", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "multiSortMeta", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "filterFields", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "globalFilterFields", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "filterDelay", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "filterMatchMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "filterLocale", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "emptyMessage", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "loading", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "loadingIcon", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "scrollable", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "scrollHeight", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "frozenWidth", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "frozenValue", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "frozenColumns", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "resizableColumns", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "columnResizeMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "reorderableColumns", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "rowHover", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "rowExpandMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "expandedRows", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "rowGroupMode", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "showGridlines", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "showColumnHeaders", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "showRowHover", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "stripedRows", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "responsiveLayout", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "breakpoints", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "exportFilename", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "style", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "styleClass", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "tableStyle", void 0);
__decorate([
    Input()
], NaPrimeTableComponent.prototype, "tableStyleClass", void 0);
NaPrimeTableComponent = __decorate([
    Component({
        selector: 'na-p-table',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeTableComponent);
export { NaPrimeTableComponent };
/**
 * NaPrimeDialogComponent — native PrimeNG dialog (`<na-p-dialog>`).
 */
let NaPrimeDialogComponent = class NaPrimeDialogComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.header = '';
        this.visible = false;
        this.modal = true;
        this.style = {};
        this.styleClass = '';
        this.headerStyle = {};
        this.contentStyle = {};
        this.footerStyle = {};
        this.baseZIndex = 1000;
        this.position = 'center';
        this.showHeader = true;
        this.closeOnEscape = true;
        this.dismissableMask = true;
        this.rtl = false;
        this.closable = true;
        this.draggable = false;
        this.resizable = false;
        this.appendTo = 'body';
        this.autoZIndex = true;
        this.focusOnShow = true;
        this.focusTrap = true;
        this.transitionOptions = '225ms cubic-bezier(0, 0, 0.2, 1)';
        this.maskTransitionOptions = '150ms cubic-bezier(0, 0, 0.2, 1)';
        this.breakpoints = { '960px': '75vw', '640px': '100vw' };
        this.maximizable = false;
        this.minimized = false;
        this.closeIcon = 'pi pi-times';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', this.visible ? 'flex' : 'none');
        this.renderer.setStyle(this.element, 'position', 'fixed');
        this.renderer.setStyle(this.element, 'zIndex', this.baseZIndex.toString());
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setStyle(this.element, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(this.element, 'borderRadius', '0.5rem');
        this.renderer.setStyle(this.element, 'boxShadow', '0 25px 50px -12px rgba(0,0,0,0.25)');
        this.renderer.setStyle(this.element, 'outline', '0');
        this.renderer.setProperty(this.element, 'role', 'dialog');
        this.renderer.setProperty(this.element, 'aria-modal', 'true');
        // Center positioning
        this.renderer.setStyle(this.element, 'top', '50%');
        this.renderer.setStyle(this.element, 'left', '50%');
        this.renderer.setStyle(this.element, 'transform', 'translate(-50%, -50%)');
        if (this.maximizable) {
            this.renderer.setStyle(this.element, 'maxWidth', '90vw');
            this.renderer.setStyle(this.element, 'maxHeight', '90vh');
        }
        // Header
        if (this.showHeader) {
            const header = this.renderer.createElement('div');
            this.renderer.setStyle(header, 'display', 'flex');
            this.renderer.setStyle(header, 'alignItems', 'center');
            this.renderer.setStyle(header, 'justifyContent', 'space-between');
            this.renderer.setStyle(header, 'padding', '1rem 1.5rem');
            this.renderer.setStyle(header, 'borderBottom', '1px solid #e5e7eb');
            this.renderer.setStyle(header, 'backgroundColor', '#f9fafb');
            this.renderer.setStyle(header, 'borderTopLeftRadius', '0.5rem');
            this.renderer.setStyle(header, 'borderTopRightRadius', '0.5rem');
            Object.entries(this.headerStyle).forEach(([key, val]) => this.renderer.setStyle(header, key, val));
            const title = this.renderer.createElement('span');
            this.renderer.setStyle(title, 'fontSize', '1.125rem');
            this.renderer.setStyle(title, 'fontWeight', '600');
            this.renderer.setStyle(title, 'color', '#1f2937');
            this.renderer.setProperty(title, 'textContent', this.header);
            this.renderer.appendChild(header, title);
            // Close button
            if (this.closable) {
                const closeBtn = this.renderer.createElement('button');
                this.renderer.setStyle(closeBtn, 'background', 'none');
                this.renderer.setStyle(closeBtn, 'border', 'none');
                this.renderer.setStyle(closeBtn, 'cursor', 'pointer');
                this.renderer.setStyle(closeBtn, 'padding', '0.25rem');
                this.renderer.setStyle(closeBtn, 'color', '#6b7280');
                this.renderer.setStyle(closeBtn, 'lineHeight', '1');
                this.renderer.setProperty(closeBtn, 'type', 'button');
                this.renderer.setProperty(closeBtn, 'aria-label', 'Close');
                this.renderer.setProperty(closeBtn, 'innerHTML', '×');
                this.renderer.appendChild(header, closeBtn);
            }
            this.renderer.appendChild(this.element, header);
        }
        // Content
        const content = this.renderer.createElement('div');
        this.renderer.setStyle(content, 'padding', '1.5rem');
        this.renderer.setStyle(content, 'overflow', 'auto');
        this.renderer.setStyle(content, 'flex', '1');
        Object.entries(this.contentStyle).forEach(([key, val]) => this.renderer.setStyle(content, key, val));
        this.renderer.appendChild(this.element, content);
        // Footer (slot for footer content)
        const footer = this.renderer.createElement('div');
        this.renderer.setStyle(footer, 'display', 'flex');
        this.renderer.setStyle(footer, 'alignItems', 'center');
        this.renderer.setStyle(footer, 'justifyContent', 'flex-end');
        this.renderer.setStyle(footer, 'padding', '1rem 1.5rem');
        this.renderer.setStyle(footer, 'borderTop', '1px solid #e5e7eb');
        this.renderer.setStyle(footer, 'backgroundColor', '#f9fafb');
        this.renderer.setStyle(footer, 'borderBottomLeftRadius', '0.5rem');
        this.renderer.setStyle(footer, 'borderBottomRightRadius', '0.5rem');
        Object.entries(this.footerStyle).forEach(([key, val]) => this.renderer.setStyle(footer, key, val));
        this.renderer.appendChild(this.element, footer);
    }
};
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "header", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "visible", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "modal", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "style", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "styleClass", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "headerStyle", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "contentStyle", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "footerStyle", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "baseZIndex", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "showHeader", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "closeOnEscape", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "dismissableMask", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "rtl", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "closable", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "draggable", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "resizable", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "appendTo", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "autoZIndex", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "focusOnShow", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "focusTrap", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "transitionOptions", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "maskTransitionOptions", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "breakpoints", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "maximizable", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "minimized", void 0);
__decorate([
    Input()
], NaPrimeDialogComponent.prototype, "closeIcon", void 0);
NaPrimeDialogComponent = __decorate([
    Component({
        selector: 'na-p-dialog',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeDialogComponent);
export { NaPrimeDialogComponent };
/**
 * NaPrimeToastComponent — native PrimeNG toast (`<na-p-toast>`).
 */
let NaPrimeToastComponent = class NaPrimeToastComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.position = 'top-right';
        this.baseZIndex = 10000;
        this.showTransitionOptions = '250ms ease-in-out';
        this.hideTransitionOptions = '150ms ease-in-out';
        this.life = 3000;
        this.progressBar = true;
        this.group = true;
        this.preventDuplicates = false;
        this.closeIcon = 'pi pi-times';
        this.escapeKey = true;
        this.style = {};
        this.styleClass = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'position', 'fixed');
        this.renderer.setStyle(this.element, 'zIndex', this.baseZIndex.toString());
        this.renderer.setStyle(this.element, 'pointerEvents', 'none');
        this.renderer.setProperty(this.element, 'class', 'p-toast');
        // Position mapping
        const positions = {
            'top-left': { top: '1rem', left: '1rem' },
            'top-right': { top: '1rem', right: '1rem' },
            'bottom-left': { bottom: '1rem', left: '1rem' },
            'bottom-right': { bottom: '1rem', right: '1rem' },
            'top-center': { top: '1rem', left: '50%', transform: 'translateX(-50%)' },
            'bottom-center': { bottom: '1rem', left: '50%', transform: 'translateX(-50%)' },
            'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
        };
        const pos = positions[this.position] || positions['top-right'];
        Object.entries(pos).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));
        if (this.styleClass) {
            this.renderer.setProperty(this.element, 'class', `p-toast ${this.styleClass}`);
        }
        Object.entries(this.style).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));
    }
};
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "position", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "baseZIndex", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "showTransitionOptions", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "hideTransitionOptions", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "life", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "progressBar", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "group", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "preventDuplicates", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "closeIcon", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "escapeKey", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "style", void 0);
__decorate([
    Input()
], NaPrimeToastComponent.prototype, "styleClass", void 0);
NaPrimeToastComponent = __decorate([
    Component({
        selector: 'na-p-toast',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeToastComponent);
export { NaPrimeToastComponent };
/**
 * NaPrimeDropdownComponent — native PrimeNG dropdown (`<na-p-dropdown>`).
 */
let NaPrimeDropdownComponent = class NaPrimeDropdownComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.options = [];
        this.optionLabel = 'label';
        this.optionValue = 'value';
        this.optionGroupLabel = 'label';
        this.optionGroupChildren = 'items';
        this.optionDisabled = 'disabled';
        this.defaultLabel = 'Select';
        this.placeholder = '';
        this.disabled = false;
        this.filter = false;
        this.filterBy = '';
        this.filterMatchMode = 'startsWith';
        this.filterPlaceholder = 'Search...';
        this.filterLocale = '';
        this.filterValue = '';
        this.showClear = false;
        this.editable = false;
        this.maxLength = 0;
        this.appendTo = 'body';
        this.autoZIndex = true;
        this.baseZIndex = 1000;
        this.autoOptionFocus = true;
        this.autoWidth = false;
        this.scrollHeight = '200px';
        this.virtualScrollerOptions = {};
        this.style = {};
        this.styleClass = '';
        this.panelStyle = {};
        this.panelStyleClass = '';
        this.optionStyle = {};
        this.optionStyleClass = '';
        this.groupStyle = {};
        this.groupStyleClass = '';
        this.dropdownIcon = 'pi pi-chevron-down';
        this.clearIcon = 'pi pi-times';
        this.filterIcon = 'pi pi-search';
        this.loadingIcon = 'pi pi-spin pi-spinner';
        this.filterInputAutoFocus = false;
        this.autoDisplayFirst = true;
        this.required = false;
        this.name = '';
        this.inputId = '';
        this.ariaLabel = '';
        this.ariaLabelledby = '';
        this.ariaDescribedby = '';
        this.tabIndex = 0;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'class', 'p-dropdown');
        // Main trigger
        const trigger = this.renderer.createElement('div');
        this.renderer.setStyle(trigger, 'display', 'flex');
        this.renderer.setStyle(trigger, 'alignItems', 'center');
        this.renderer.setStyle(trigger, 'justifyContent', 'space-between');
        this.renderer.setStyle(trigger, 'padding', '0.5rem 0.75rem');
        this.renderer.setStyle(trigger, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(trigger, 'border', '1px solid #d1d5db');
        this.renderer.setStyle(trigger, 'borderRadius', '0.375rem');
        this.renderer.setStyle(trigger, 'cursor', this.disabled ? 'not-allowed' : 'pointer');
        this.renderer.setStyle(trigger, 'transition', 'border-color 0.2s, box-shadow 0.2s');
        this.renderer.setStyle(trigger, 'minWidth', '12rem');
        this.renderer.setStyle(trigger, 'width', '100%');
        this.renderer.setProperty(trigger, 'class', 'p-dropdown-trigger');
        // Label
        const label = this.renderer.createElement('span');
        this.renderer.setStyle(label, 'flex', '1');
        this.renderer.setStyle(label, 'overflow', 'hidden');
        this.renderer.setStyle(label, 'textOverflow', 'ellipsis');
        this.renderer.setStyle(label, 'whiteSpace', 'nowrap');
        this.renderer.setProperty(label, 'textContent', this.placeholder || this.defaultLabel);
        this.renderer.setProperty(label, 'class', 'p-dropdown-label');
        this.renderer.appendChild(trigger, label);
        // Dropdown icon
        const icon = this.renderer.createElement('span');
        this.renderer.setStyle(icon, 'display', 'flex');
        this.renderer.setStyle(icon, 'alignItems', 'center');
        this.renderer.setStyle(icon, 'justifyContent', 'center');
        this.renderer.setStyle(icon, 'marginLeft', '0.5rem');
        this.renderer.setStyle(icon, 'color', '#6b7280');
        this.renderer.setProperty(icon, 'class', 'p-dropdown-trigger-icon');
        this.renderer.setProperty(icon, 'innerHTML', '▼');
        this.renderer.appendChild(trigger, icon);
        this.renderer.appendChild(this.element, trigger);
        // Hidden select for form submission
        const select = this.renderer.createElement('select');
        this.renderer.setStyle(select, 'display', 'none');
        this.renderer.setProperty(select, 'name', this.name);
        this.renderer.setProperty(select, 'required', this.required);
        this.renderer.setProperty(select, 'id', this.inputId);
        this.renderer.appendChild(this.element, select);
    }
};
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "options", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionLabel", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionValue", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionGroupLabel", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionGroupChildren", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionDisabled", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "defaultLabel", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filter", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterBy", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterMatchMode", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterPlaceholder", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterLocale", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterValue", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "showClear", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "editable", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "maxLength", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "appendTo", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "autoZIndex", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "baseZIndex", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "autoOptionFocus", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "autoWidth", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "scrollHeight", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "virtualScrollerOptions", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "style", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "styleClass", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "panelStyle", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "panelStyleClass", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionStyle", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "optionStyleClass", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "groupStyle", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "groupStyleClass", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "dropdownIcon", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "clearIcon", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterIcon", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "loadingIcon", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "filterInputAutoFocus", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "autoDisplayFirst", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "name", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "inputId", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "ariaLabelledby", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "ariaDescribedby", void 0);
__decorate([
    Input()
], NaPrimeDropdownComponent.prototype, "tabIndex", void 0);
NaPrimeDropdownComponent = __decorate([
    Component({
        selector: 'na-p-dropdown',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeDropdownComponent);
export { NaPrimeDropdownComponent };
/**
 * NaPrimeCalendarComponent — native PrimeNG calendar (`<na-p-calendar>`).
 */
let NaPrimeCalendarComponent = class NaPrimeCalendarComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.value = null;
        this.selectionMode = 'single';
        this.dateFormat = 'mm/dd/yy';
        this.placeholder = '';
        this.disabled = false;
        this.readonly = false;
        this.required = false;
        this.showIcon = true;
        this.icon = 'pi pi-calendar';
        this.showTime = false;
        this.hourFormat = '12';
        this.timeOnly = false;
        this.stepHour = 1;
        this.stepMinute = 1;
        this.stepSecond = 1;
        this.showSeconds = false;
        this.showButtonBar = true;
        this.todayButtonStyleClass = 'p-button-text';
        this.clearButtonStyleClass = 'p-button-text';
        this.showOtherMonths = true;
        this.selectOtherMonths = false;
        this.defaultDate = null;
        this.minDate = null;
        this.maxDate = null;
        this.disabledDates = [];
        this.disabledDays = [];
        this.view = 'date';
        this.numberOfMonths = 1;
        this.keepInvalid = false;
        this.appendTo = 'body';
        this.autoZIndex = true;
        this.baseZIndex = 1000;
        this.touchUI = false;
        this.style = {};
        this.styleClass = '';
        this.panelStyle = {};
        this.panelStyleClass = '';
        this.inputStyle = {};
        this.inputStyleClass = '';
        this.name = '';
        this.inputId = '';
        this.ariaLabel = '';
        this.ariaLabelledby = '';
        this.ariaDescribedby = '';
        this.tabIndex = 0;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'flexDirection', 'column');
        this.renderer.setProperty(this.element, 'class', 'p-datepicker');
        // Input field
        const input = this.renderer.createElement('input');
        this.renderer.setProperty(input, 'type', 'text');
        this.renderer.setProperty(input, 'readonly', true);
        this.renderer.setProperty(input, 'placeholder', this.placeholder);
        this.renderer.setProperty(input, 'disabled', this.disabled);
        this.renderer.setProperty(input, 'required', this.required);
        this.renderer.setProperty(input, 'name', this.name);
        this.renderer.setProperty(input, 'id', this.inputId);
        this.renderer.setProperty(input, 'aria-label', this.ariaLabel);
        this.renderer.setProperty(input, 'aria-labelledby', this.ariaLabelledby);
        this.renderer.setProperty(input, 'aria-describedby', this.ariaDescribedby);
        this.renderer.setProperty(input, 'tabIndex', this.tabIndex);
        this.renderer.setProperty(input, 'class', 'p-inputtext p-datepicker-input');
        this.renderer.setStyle(input, 'flex', '1');
        this.renderer.setStyle(input, 'fontSize', '1rem');
        this.renderer.setStyle(input, 'fontFamily', 'inherit');
        this.renderer.setStyle(input, 'color', '#1f2937');
        this.renderer.setStyle(input, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(input, 'border', '1px solid #d1d5db');
        this.renderer.setStyle(input, 'borderRadius', '0.375rem');
        this.renderer.setStyle(input, 'padding', '0.5rem 0.75rem');
        this.renderer.setStyle(input, 'transition', 'border-color 0.2s, box-shadow 0.2s');
        this.renderer.setStyle(input, 'outline', 'none');
        this.renderer.setStyle(input, 'cursor', this.disabled ? 'not-allowed' : 'text');
        if (this.value) {
            const formatDate = (date) => {
                return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
            };
            if (Array.isArray(this.value)) {
                this.renderer.setProperty(input, 'value', this.value.map(formatDate).join(', '));
            }
            else {
                this.renderer.setProperty(input, 'value', formatDate(this.value));
            }
        }
        Object.entries(this.inputStyle).forEach(([key, val]) => this.renderer.setStyle(input, key, val));
        if (this.inputStyleClass) {
            this.renderer.setProperty(input, 'class', `p-inputtext p-datepicker-input ${this.inputStyleClass}`);
        }
        this.renderer.appendChild(this.element, input);
        // Calendar icon button
        if (this.showIcon && !this.disabled) {
            const iconBtn = this.renderer.createElement('button');
            this.renderer.setProperty(iconBtn, 'type', 'button');
            this.renderer.setStyle(iconBtn, 'display', 'flex');
            this.renderer.setStyle(iconBtn, 'alignItems', 'center');
            this.renderer.setStyle(iconBtn, 'justifyContent', 'center');
            this.renderer.setStyle(iconBtn, 'padding', '0.5rem');
            this.renderer.setStyle(iconBtn, 'backgroundColor', 'transparent');
            this.renderer.setStyle(iconBtn, 'border', 'none');
            this.renderer.setStyle(iconBtn, 'cursor', 'pointer');
            this.renderer.setStyle(iconBtn, 'color', '#6b7280');
            this.renderer.setStyle(iconBtn, 'marginLeft', '-2.5rem');
            this.renderer.setProperty(iconBtn, 'class', 'p-datepicker-trigger');
            this.renderer.setProperty(iconBtn, 'innerHTML', '📅');
            this.renderer.appendChild(this.element, iconBtn);
        }
        Object.entries(this.style).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));
        if (this.styleClass) {
            this.renderer.setProperty(this.element, 'class', `p-datepicker ${this.styleClass}`);
        }
    }
};
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "value", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "selectionMode", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "dateFormat", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "placeholder", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "disabled", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "readonly", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "required", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "showIcon", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "icon", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "showTime", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "hourFormat", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "timeOnly", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "stepHour", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "stepMinute", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "stepSecond", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "showSeconds", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "showButtonBar", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "todayButtonStyleClass", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "clearButtonStyleClass", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "showOtherMonths", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "selectOtherMonths", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "defaultDate", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "minDate", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "maxDate", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "disabledDates", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "disabledDays", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "view", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "numberOfMonths", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "keepInvalid", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "appendTo", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "autoZIndex", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "baseZIndex", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "touchUI", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "style", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "styleClass", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "panelStyle", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "panelStyleClass", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "inputStyle", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "inputStyleClass", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "name", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "inputId", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "ariaLabel", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "ariaLabelledby", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "ariaDescribedby", void 0);
__decorate([
    Input()
], NaPrimeCalendarComponent.prototype, "tabIndex", void 0);
NaPrimeCalendarComponent = __decorate([
    Component({
        selector: 'na-p-calendar',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaPrimeCalendarComponent);
export { NaPrimeCalendarComponent };
//# sourceMappingURL=na-prime-components.component.js.map