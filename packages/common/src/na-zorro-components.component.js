var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
 * NaZorroButtonComponent — native NG-ZORRO button (`<na-nz-button>`).
 *
 * Maps to `na-nz-button` / Rust `NodeType::Custom:na-nz-button`.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';
import { ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
let NaZorroButtonComponent = class NaZorroButtonComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzType = 'default';
        this.nzShape = 'default';
        this.nzSize = 'default';
        this.nzLoading = false;
        this.nzDisabled = false;
        this.nzGhost = false;
        this.nzDanger = false;
        this.nzBlock = false;
        this.nzIcon = '';
        this.nzSearch = false;
        this.nzTitle = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'alignItems', 'center');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setStyle(this.element, 'fontWeight', '400');
        this.renderer.setStyle(this.element, 'whiteSpace', 'nowrap');
        this.renderer.setStyle(this.element, 'textAlign', 'center');
        this.renderer.setStyle(this.element, 'cursor', this.nzDisabled || this.nzLoading ? 'not-allowed' : 'pointer');
        this.renderer.setStyle(this.element, 'userSelect', 'none');
        this.renderer.setStyle(this.element, 'transition', 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)');
        this.renderer.setStyle(this.element, 'textDecoration', 'none');
        this.renderer.setProperty(this.element, 'type', 'button');
        // Base colors by type
        const typeColors = {
            default: { bg: '#ffffff', border: '#d9d9d9', color: '#000000d9' },
            primary: { bg: '#1677ff', border: '#1677ff', color: '#ffffff' },
            dashed: { bg: '#ffffff', border: '#d9d9d9', color: '#000000d9' },
            text: { bg: 'transparent', border: 'transparent', color: '#1677ff' },
            link: { bg: 'transparent', border: 'transparent', color: '#1677ff' },
        };
        // Size styles
        const sizeStyles = {
            large: { height: '40px', padding: '0 24px', fontSize: '16px', borderRadius: '8px' },
            small: { height: '24px', padding: '0 8px', fontSize: '12px', borderRadius: '4px' },
            default: { height: '32px', padding: '0 16px', fontSize: '14px', borderRadius: '6px' },
        };
        const colors = typeColors[this.nzType];
        const sizes = sizeStyles[this.nzSize];
        this.renderer.setStyle(this.element, 'backgroundColor', colors.bg);
        this.renderer.setStyle(this.element, 'borderColor', colors.border);
        this.renderer.setStyle(this.element, 'color', colors.color);
        this.renderer.setStyle(this.element, 'borderWidth', '1px');
        this.renderer.setStyle(this.element, 'borderStyle', this.nzType === 'dashed' ? 'dashed' : 'solid');
        this.renderer.setStyle(this.element, 'height', sizes.height);
        this.renderer.setStyle(this.element, 'padding', sizes.padding);
        this.renderer.setStyle(this.element, 'fontSize', sizes.fontSize);
        if (this.nzShape === 'circle') {
            this.renderer.setStyle(this.element, 'borderRadius', '50%');
            this.renderer.setStyle(this.element, 'padding', '0');
            this.renderer.setStyle(this.element, 'width', sizes.height);
        }
        else if (this.nzShape === 'round') {
            this.renderer.setStyle(this.element, 'borderRadius', '100px');
        }
        else {
            this.renderer.setStyle(this.element, 'borderRadius', sizes.borderRadius);
        }
        if (this.nzGhost) {
            this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
            this.renderer.setStyle(this.element, 'borderColor', colors.color);
            this.renderer.setStyle(this.element, 'color', colors.color);
        }
        if (this.nzDanger && this.nzType !== 'link' && this.nzType !== 'text') {
            this.renderer.setStyle(this.element, 'backgroundColor', '#ff4d4f');
            this.renderer.setStyle(this.element, 'borderColor', '#ff4d4f');
            this.renderer.setStyle(this.element, 'color', '#ffffff');
        }
        if (this.nzBlock) {
            this.renderer.setStyle(this.element, 'width', '100%');
        }
        if (this.nzLoading) {
            this.renderer.setStyle(this.element, 'opacity', '0.65');
            this.renderer.setStyle(this.element, 'cursor', 'not-allowed');
        }
        if (this.nzDisabled) {
            this.renderer.setStyle(this.element, 'opacity', '0.4');
            this.renderer.setStyle(this.element, 'cursor', 'not-allowed');
        }
        if (this.nzSearch) {
            this.renderer.setStyle(this.element, 'borderEndStartRadius', '0');
            this.renderer.setStyle(this.element, 'borderStartEndRadius', '0');
            this.renderer.setStyle(this.element, 'borderEndEndRadius', '0');
            this.renderer.setStyle(this.element, 'borderStartStartRadius', '0');
        }
    }
};
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzType", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzShape", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzSize", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzLoading", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzDisabled", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzGhost", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzDanger", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzBlock", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzIcon", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzSearch", void 0);
__decorate([
    Input()
], NaZorroButtonComponent.prototype, "nzTitle", void 0);
NaZorroButtonComponent = __decorate([
    Component({
        selector: 'na-nz-button',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroButtonComponent);
export { NaZorroButtonComponent };
/**
 * NaZorroInputComponent — native NG-ZORRO input (`<na-nz-input>`).
 */
let NaZorroInputComponent = class NaZorroInputComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzValue = '';
        this.nzPlaceholder = '';
        this.nzType = 'text';
        this.nzSize = 'default';
        this.nzDisabled = false;
        this.nzReadOnly = false;
        this.nzMaxLength = null;
        this.nzShowCount = false;
        this.nzAutoSize = false;
        this.nzMinRows = 2;
        this.nzMaxRows = 6;
        this.nzAddOnBefore = '';
        this.nzAddOnAfter = '';
        this.nzPrefix = '';
        this.nzSuffix = '';
        this.nzAllowClear = false;
        this.nzStatus = '';
        this.nzBorderless = false;
        this.nzAutocomplete = 'off';
        this.nzEnterSubmit = false;
        this.nzInputMode = 'text';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'verticalAlign', 'middle');
        const isTextarea = this.nzType === 'textarea';
        if (isTextarea) {
            const textarea = this.renderer.createElement('textarea');
            this.renderer.setProperty(textarea, 'value', this.nzValue);
            this.renderer.setProperty(textarea, 'placeholder', this.nzPlaceholder);
            this.renderer.setProperty(textarea, 'disabled', this.nzDisabled);
            this.renderer.setProperty(textarea, 'readOnly', this.nzReadOnly);
            this.renderer.setProperty(textarea, 'maxLength', this.nzMaxLength ?? -1);
            this.renderer.setProperty(textarea, 'autocomplete', this.nzAutocomplete);
            this.renderer.setProperty(textarea, 'rows', this.nzAutoSize ? this.nzMinRows : 3);
            this.renderer.setProperty(textarea, 'inputMode', this.nzInputMode);
            this.renderer.setStyle(textarea, 'width', '100%');
            this.renderer.setStyle(textarea, 'fontSize', '14px');
            this.renderer.setStyle(textarea, 'lineHeight', '1.5715');
            this.renderer.setStyle(textarea, 'color', '#000000d9');
            this.renderer.setStyle(textarea, 'backgroundColor', '#ffffff');
            this.renderer.setStyle(textarea, 'border', '1px solid #d9d9d9');
            this.renderer.setStyle(textarea, 'borderRadius', '6px');
            this.renderer.setStyle(textarea, 'padding', '8px 12px');
            this.renderer.setStyle(textarea, 'transition', 'all 0.3s');
            this.renderer.setStyle(textarea, 'outline', 'none');
            this.renderer.setStyle(textarea, 'resize', this.nzAutoSize ? 'none' : 'vertical');
            this.renderer.setStyle(textarea, 'minHeight', `${this.nzMinRows * 24}px`);
            this.renderer.setStyle(textarea, 'maxHeight', `${this.nzMaxRows * 24}px`);
            this.renderer.setStyle(textarea, 'boxSizing', 'border-box');
            if (this.nzBorderless) {
                this.renderer.setStyle(textarea, 'backgroundColor', 'transparent');
                this.renderer.setStyle(textarea, 'border', 'none');
                this.renderer.setStyle(textarea, 'boxShadow', 'none');
            }
            if (this.nzStatus === 'error') {
                this.renderer.setStyle(textarea, 'borderColor', '#ff4d4f');
                this.renderer.setStyle(textarea, 'boxShadow', '0 0 0 2px rgba(255, 77, 79, 0.2)');
            }
            else if (this.nzStatus === 'warning') {
                this.renderer.setStyle(textarea, 'borderColor', '#faad14');
                this.renderer.setStyle(textarea, 'boxShadow', '0 0 0 2px rgba(250, 173, 20, 0.2)');
            }
            this.renderer.appendChild(this.element, textarea);
            if (this.nzShowCount && this.nzMaxLength) {
                const count = this.renderer.createElement('div');
                this.renderer.setStyle(count, 'textAlign', 'end');
                this.renderer.setStyle(count, 'marginTop', '4px');
                this.renderer.setStyle(count, 'fontSize', '12px');
                this.renderer.setStyle(count, 'color', '#8c8c8c');
                this.renderer.setProperty(count, 'textContent', `${this.nzValue.length}/${this.nzMaxLength}`);
                this.renderer.appendChild(this.element, count);
            }
        }
        else {
            const input = this.renderer.createElement('input');
            this.renderer.setProperty(input, 'type', this.nzType);
            this.renderer.setProperty(input, 'value', this.nzValue);
            this.renderer.setProperty(input, 'placeholder', this.nzPlaceholder);
            this.renderer.setProperty(input, 'disabled', this.nzDisabled);
            this.renderer.setProperty(input, 'readOnly', this.nzReadOnly);
            this.renderer.setProperty(input, 'maxLength', this.nzMaxLength ?? -1);
            this.renderer.setProperty(input, 'autocomplete', this.nzAutocomplete);
            this.renderer.setProperty(input, 'inputMode', this.nzInputMode);
            this.renderer.setStyle(input, 'width', '100%');
            this.renderer.setStyle(input, 'fontSize', this.nzSize === 'large' ? '16px' : this.nzSize === 'small' ? '12px' : '14px');
            this.renderer.setStyle(input, 'height', this.nzSize === 'large' ? '40px' : this.nzSize === 'small' ? '24px' : '32px');
            this.renderer.setStyle(input, 'padding', this.nzSize === 'large' ? '0 12px' : this.nzSize === 'small' ? '0 8px' : '0 11px');
            this.renderer.setStyle(input, 'color', '#000000d9');
            this.renderer.setStyle(input, 'backgroundColor', '#ffffff');
            this.renderer.setStyle(input, 'border', '1px solid #d9d9d9');
            this.renderer.setStyle(input, 'borderRadius', '6px');
            this.renderer.setStyle(input, 'transition', 'all 0.3s');
            this.renderer.setStyle(input, 'outline', 'none');
            this.renderer.setStyle(input, 'boxSizing', 'border-box');
            if (this.nzBorderless) {
                this.renderer.setStyle(input, 'backgroundColor', 'transparent');
                this.renderer.setStyle(input, 'border', 'none');
                this.renderer.setStyle(input, 'boxShadow', 'none');
            }
            if (this.nzStatus === 'error') {
                this.renderer.setStyle(input, 'borderColor', '#ff4d4f');
                this.renderer.setStyle(input, 'boxShadow', '0 0 0 2px rgba(255, 77, 79, 0.2)');
            }
            else if (this.nzStatus === 'warning') {
                this.renderer.setStyle(input, 'borderColor', '#faad14');
                this.renderer.setStyle(input, 'boxShadow', '0 0 0 2px rgba(250, 173, 20, 0.2)');
            }
            if (this.nzAllowClear && this.nzValue) {
                // Add clear button logic would go here
            }
            this.renderer.appendChild(this.element, input);
        }
    }
};
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzValue", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzPlaceholder", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzType", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzSize", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzDisabled", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzReadOnly", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzMaxLength", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzShowCount", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzAutoSize", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzMinRows", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzMaxRows", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzAddOnBefore", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzAddOnAfter", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzPrefix", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzSuffix", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzAllowClear", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzStatus", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzBorderless", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzAutocomplete", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzEnterSubmit", void 0);
__decorate([
    Input()
], NaZorroInputComponent.prototype, "nzInputMode", void 0);
NaZorroInputComponent = __decorate([
    Component({
        selector: 'na-nz-input',
        standalone: true,
        template: ``,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroInputComponent);
export { NaZorroInputComponent };
/**
 * NaZorroTableComponent — native NG-ZORRO table (`<na-nz-table>`).
 */
let NaZorroTableComponent = class NaZorroTableComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzData = [];
        this.nzColumns = [];
        this.nzPageSize = 10;
        this.nzPageIndex = 1;
        this.nzTotal = 0;
        this.nzShowPagination = true;
        this.nzShowSizeChanger = true;
        this.nzPageSizeOptions = [10, 20, 30, 40, 50];
        this.nzFrontEndPagination = true;
        this.nzShowQuickJumper = false;
        this.nzLoading = false;
        this.nzBordered = false;
        this.nzSize = 'middle';
        this.nzTitle = '';
        this.nzFooter = '';
        this.nzNoResult = 'No Data';
        this.nzScroll = {};
        this.nzShowHeader = true;
        this.nzTableLayout = 'auto';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'display', 'block');
        if (this.nzTitle) {
            const title = this.renderer.createElement('div');
            this.renderer.setStyle(title, 'padding', '16px');
            this.renderer.setStyle(title, 'fontSize', '16px');
            this.renderer.setStyle(title, 'fontWeight', '500');
            this.renderer.setProperty(title, 'textContent', this.nzTitle);
            this.renderer.appendChild(this.element, title);
        }
        const wrapper = this.renderer.createElement('div');
        this.renderer.setStyle(wrapper, 'overflow', 'auto');
        if (this.nzScroll.x) {
            this.renderer.setStyle(wrapper, 'width', this.nzScroll.x);
        }
        if (this.nzScroll.y) {
            this.renderer.setStyle(wrapper, 'maxHeight', this.nzScroll.y);
        }
        this.renderer.appendChild(this.element, wrapper);
        const table = this.renderer.createElement('table');
        this.renderer.setStyle(table, 'width', '100%');
        this.renderer.setStyle(table, 'borderCollapse', this.nzBordered ? 'collapse' : 'separate');
        this.renderer.setStyle(table, 'borderSpacing', '0');
        this.renderer.setStyle(table, 'tableLayout', this.nzTableLayout);
        if (this.nzSize === 'small') {
            this.renderer.setStyle(table, 'fontSize', '12px');
        }
        else if (this.nzSize === 'large') {
            this.renderer.setStyle(table, 'fontSize', '16px');
        }
        if (this.nzBordered) {
            this.renderer.setStyle(table, 'border', '1px solid #f0f0f0');
        }
        this.renderer.appendChild(wrapper, table);
        if (this.nzShowHeader && this.nzColumns.length > 0) {
            const thead = this.renderer.createElement('thead');
            const headerRow = this.renderer.createElement('tr');
            this.nzColumns.forEach((col) => {
                const th = this.renderer.createElement('th');
                this.renderer.setStyle(th, 'padding', '12px 16px');
                this.renderer.setStyle(th, 'textAlign', col.nzAlign || 'left');
                this.renderer.setStyle(th, 'fontWeight', '500');
                this.renderer.setStyle(th, 'color', 'rgba(0, 0, 0, 0.85)');
                this.renderer.setStyle(th, 'backgroundColor', '#fafafa');
                this.renderer.setStyle(th, 'borderBottom', '1px solid #f0f0f0');
                this.renderer.setStyle(th, 'whiteSpace', 'nowrap');
                if (col.nzWidth) {
                    this.renderer.setStyle(th, 'width', col.nzWidth);
                }
                this.renderer.setProperty(th, 'textContent', col.nzTitle || col.title || '');
                this.renderer.appendChild(headerRow, th);
            });
            this.renderer.appendChild(thead, headerRow);
            this.renderer.appendChild(table, thead);
        }
        const tbody = this.renderer.createElement('tbody');
        const data = this.nzFrontEndPagination
            ? this.nzData.slice((this.nzPageIndex - 1) * this.nzPageSize, this.nzPageIndex * this.nzPageSize)
            : this.nzData;
        data.forEach((row, rowIndex) => {
            const tr = this.renderer.createElement('tr');
            if (this.nzBordered) {
                this.renderer.setStyle(tr, 'borderBottom', '1px solid #f0f0f0');
            }
            this.nzColumns.forEach((col) => {
                const td = this.renderer.createElement('td');
                this.renderer.setStyle(td, 'padding', '12px 16px');
                this.renderer.setStyle(td, 'textAlign', col.nzAlign || 'left');
                this.renderer.setStyle(td, 'color', 'rgba(0, 0, 0, 0.85)');
                if (this.nzBordered) {
                    this.renderer.setStyle(td, 'borderBottom', '1px solid #f0f0f0');
                }
                const fieldValue = col.nzField ? row[col.nzField] : '';
                this.renderer.setProperty(td, 'textContent', col.nzRender ? col.nzRender(row) : fieldValue);
                this.renderer.appendChild(tr, td);
            });
            this.renderer.appendChild(tbody, tr);
        });
        this.renderer.appendChild(table, tbody);
        if (this.nzFooter) {
            const footer = this.renderer.createElement('div');
            this.renderer.setStyle(footer, 'padding', '16px');
            this.renderer.setProperty(footer, 'textContent', this.nzFooter);
            this.renderer.appendChild(this.element, footer);
        }
        if (this.nzShowPagination) {
            const pagination = this.renderer.createElement('div');
            this.renderer.setStyle(pagination, 'display', 'flex');
            this.renderer.setStyle(pagination, 'justifyContent', 'flex-end');
            this.renderer.setStyle(pagination, 'alignItems', 'center');
            this.renderer.setStyle(pagination, 'padding', '16px');
            this.renderer.setStyle(pagination, 'gap', '8px');
            this.renderer.setProperty(pagination, 'textContent', `Page ${this.nzPageIndex} of ${Math.ceil(this.nzTotal / this.nzPageSize)} | Total ${this.nzTotal}`);
            this.renderer.appendChild(this.element, pagination);
        }
        if (data.length === 0 && !this.nzLoading) {
            const empty = this.renderer.createElement('div');
            this.renderer.setStyle(empty, 'textAlign', 'center');
            this.renderer.setStyle(empty, 'padding', '32px');
            this.renderer.setStyle(empty, 'color', '#8c8c8c');
            this.renderer.setProperty(empty, 'textContent', this.nzNoResult);
            this.renderer.appendChild(this.element, empty);
        }
    }
};
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzData", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzColumns", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzPageSize", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzPageIndex", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzTotal", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzShowPagination", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzShowSizeChanger", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzPageSizeOptions", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzFrontEndPagination", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzShowQuickJumper", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzLoading", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzBordered", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzSize", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzTitle", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzFooter", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzNoResult", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzScroll", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzShowHeader", void 0);
__decorate([
    Input()
], NaZorroTableComponent.prototype, "nzTableLayout", void 0);
NaZorroTableComponent = __decorate([
    Component({
        selector: 'na-nz-table',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroTableComponent);
export { NaZorroTableComponent };
/**
 * NaZorroModalComponent — native NG-ZORRO modal (`<na-nz-modal>`).
 */
let NaZorroModalComponent = class NaZorroModalComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzTitle = '';
        this.nzContent = '';
        this.nzVisible = false;
        this.nzWidth = 520;
        this.nzClosable = true;
        this.nzCloseIcon = '';
        this.nzMask = true;
        this.nzMaskClosable = true;
        this.nzKeyboard = true;
        this.nzCentered = false;
        this.nzBodyStyle = {};
        this.nzWrapClassName = '';
        this.nzZIndex = 1000;
        this.nzOkText = 'OK';
        this.nzCancelText = 'Cancel';
        this.nzOkType = 'primary';
        this.nzOkDanger = false;
        this.nzOkLoading = false;
        this.nzOnOk = null;
        this.nzOnCancel = null;
        this.nzAfterClose = null;
        this.nzFooter = null;
        this.nzCloseOnNavigation = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', this.nzVisible ? 'flex' : 'none');
        this.renderer.setStyle(this.element, 'position', 'fixed');
        this.renderer.setStyle(this.element, 'top', '0');
        this.renderer.setStyle(this.element, 'left', '0');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setStyle(this.element, 'height', '100%');
        this.renderer.setStyle(this.element, 'zIndex', this.nzZIndex.toString());
        this.renderer.setStyle(this.element, 'alignItems', this.nzCentered ? 'center' : 'flex-start');
        this.renderer.setStyle(this.element, 'justifyContent', 'center');
        this.renderer.setStyle(this.element, 'padding', '24px 16px');
        this.renderer.setProperty(this.element, 'role', 'dialog');
        this.renderer.setProperty(this.element, 'aria-modal', 'true');
        if (this.nzMask) {
            const mask = this.renderer.createElement('div');
            this.renderer.setStyle(mask, 'position', 'fixed');
            this.renderer.setStyle(mask, 'top', '0');
            this.renderer.setStyle(mask, 'left', '0');
            this.renderer.setStyle(mask, 'width', '100%');
            this.renderer.setStyle(mask, 'height', '100%');
            this.renderer.setStyle(mask, 'backgroundColor', 'rgba(0, 0, 0, 0.45)');
            this.renderer.setStyle(mask, 'zIndex', (this.nzZIndex - 1).toString());
            if (this.nzMaskClosable) {
                this.renderer.setStyle(mask, 'cursor', 'pointer');
            }
            this.renderer.appendChild(this.element, mask);
        }
        const wrap = this.renderer.createElement('div');
        this.renderer.setStyle(wrap, 'width', `${this.nzWidth}px`);
        this.renderer.setStyle(wrap, 'maxWidth', 'calc(100% - 32px)');
        this.renderer.setStyle(wrap, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(wrap, 'borderRadius', '8px');
        this.renderer.setStyle(wrap, 'boxShadow', '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)');
        this.renderer.setStyle(wrap, 'overflow', 'hidden');
        if (this.nzWrapClassName) {
            this.renderer.setProperty(wrap, 'class', this.nzWrapClassName);
        }
        if (this.nzCentered) {
            this.renderer.setStyle(wrap, 'margin', 'auto');
        }
        this.renderer.appendChild(this.element, wrap);
        // Header
        const header = this.renderer.createElement('div');
        this.renderer.setStyle(header, 'display', 'flex');
        this.renderer.setStyle(header, 'alignItems', 'center');
        this.renderer.setStyle(header, 'justifyContent', 'space-between');
        this.renderer.setStyle(header, 'padding', '16px 24px');
        this.renderer.setStyle(header, 'borderBottom', '1px solid #f0f0f0');
        this.renderer.appendChild(wrap, header);
        const title = this.renderer.createElement('span');
        this.renderer.setStyle(title, 'fontSize', '16px');
        this.renderer.setStyle(title, 'fontWeight', '500');
        this.renderer.setStyle(title, 'color', 'rgba(0, 0, 0, 0.85)');
        this.renderer.setProperty(title, 'textContent', this.nzTitle);
        this.renderer.appendChild(header, title);
        if (this.nzClosable) {
            const closeBtn = this.renderer.createElement('button');
            this.renderer.setProperty(closeBtn, 'type', 'button');
            this.renderer.setStyle(closeBtn, 'background', 'transparent');
            this.renderer.setStyle(closeBtn, 'border', 'none');
            this.renderer.setStyle(closeBtn, 'cursor', 'pointer');
            this.renderer.setStyle(closeBtn, 'padding', '0');
            this.renderer.setStyle(closeBtn, 'color', 'rgba(0, 0, 0, 0.45)');
            this.renderer.setStyle(closeBtn, 'fontSize', '20px');
            this.renderer.setStyle(closeBtn, 'lineHeight', '1');
            this.renderer.setProperty(closeBtn, 'innerHTML', this.nzCloseIcon || '×');
            this.renderer.setProperty(closeBtn, 'aria-label', 'Close');
            this.renderer.appendChild(header, closeBtn);
        }
        // Body
        const body = this.renderer.createElement('div');
        this.renderer.setStyle(body, 'padding', '24px');
        this.renderer.setStyle(body, 'overflow', 'auto');
        Object.entries(this.nzBodyStyle).forEach(([key, val]) => this.renderer.setStyle(body, key, val));
        this.renderer.setProperty(body, 'textContent', this.nzContent);
        this.renderer.appendChild(wrap, body);
        // Footer
        if (this.nzFooter !== null) {
            const footer = this.renderer.createElement('div');
            this.renderer.setStyle(footer, 'display', 'flex');
            this.renderer.setStyle(footer, 'justifyContent', 'flex-end');
            this.renderer.setStyle(footer, 'padding', '16px 24px');
            this.renderer.setStyle(footer, 'borderTop', '1px solid #f0f0f0');
            this.renderer.setStyle(footer, 'backgroundColor', '#fafafa');
            this.renderer.setStyle(footer, 'borderRadius', '0 0 8px 8px');
            if (this.nzFooter && typeof this.nzFooter === 'object') {
                // Custom footer content
                this.renderer.setProperty(footer, 'textContent', '');
            }
            else {
                const cancelBtn = this.renderer.createElement('button');
                this.renderer.setProperty(cancelBtn, 'type', 'button');
                this.renderer.setStyle(cancelBtn, 'height', '32px');
                this.renderer.setStyle(cancelBtn, 'padding', '0 15px');
                this.renderer.setStyle(cancelBtn, 'fontSize', '14px');
                this.renderer.setStyle(cancelBtn, 'borderRadius', '6px');
                this.renderer.setStyle(cancelBtn, 'border', '1px solid #d9d9d9');
                this.renderer.setStyle(cancelBtn, 'backgroundColor', '#ffffff');
                this.renderer.setStyle(cancelBtn, 'color', 'rgba(0, 0, 0, 0.85)');
                this.renderer.setStyle(cancelBtn, 'cursor', 'pointer');
                this.renderer.setStyle(cancelBtn, 'marginLeft', '8px');
                this.renderer.setProperty(cancelBtn, 'textContent', this.nzCancelText);
                this.renderer.appendChild(footer, cancelBtn);
                const okBtn = this.renderer.createElement('button');
                this.renderer.setProperty(okBtn, 'type', 'button');
                this.renderer.setStyle(okBtn, 'height', '32px');
                this.renderer.setStyle(okBtn, 'padding', '0 15px');
                this.renderer.setStyle(okBtn, 'fontSize', '14px');
                this.renderer.setStyle(okBtn, 'borderRadius', '6px');
                this.renderer.setStyle(okBtn, 'cursor', 'pointer');
                this.renderer.setStyle(okBtn, 'marginLeft', '8px');
                if (this.nzOkType === 'primary') {
                    this.renderer.setStyle(okBtn, 'backgroundColor', '#1677ff');
                    this.renderer.setStyle(okBtn, 'borderColor', '#1677ff');
                    this.renderer.setStyle(okBtn, 'color', '#ffffff');
                }
                else if (this.nzOkType === 'dashed') {
                    this.renderer.setStyle(okBtn, 'borderStyle', 'dashed');
                }
                else {
                    this.renderer.setStyle(okBtn, 'backgroundColor', '#ffffff');
                    this.renderer.setStyle(okBtn, 'borderColor', '#d9d9d9');
                    this.renderer.setStyle(okBtn, 'color', 'rgba(0, 0, 0, 0.85)');
                }
                if (this.nzOkDanger) {
                    this.renderer.setStyle(okBtn, 'backgroundColor', '#ff4d4f');
                    this.renderer.setStyle(okBtn, 'borderColor', '#ff4d4f');
                    this.renderer.setStyle(okBtn, 'color', '#ffffff');
                }
                if (this.nzOkLoading) {
                    this.renderer.setStyle(okBtn, 'opacity', '0.65');
                    this.renderer.setStyle(okBtn, 'cursor', 'not-allowed');
                }
                this.renderer.setProperty(okBtn, 'textContent', this.nzOkText);
                this.renderer.appendChild(footer, okBtn);
            }
            this.renderer.appendChild(wrap, footer);
        }
    }
};
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzTitle", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzContent", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzVisible", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzWidth", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzClosable", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzCloseIcon", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzMask", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzMaskClosable", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzKeyboard", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzCentered", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzBodyStyle", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzWrapClassName", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzZIndex", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOkText", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzCancelText", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOkType", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOkDanger", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOkLoading", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOnOk", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzOnCancel", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzAfterClose", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzFooter", void 0);
__decorate([
    Input()
], NaZorroModalComponent.prototype, "nzCloseOnNavigation", void 0);
NaZorroModalComponent = __decorate([
    Component({
        selector: 'na-nz-modal',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroModalComponent);
export { NaZorroModalComponent };
/**
 * NaZorroMessageComponent — native NG-ZORRO message (`<na-nz-message>`).
 */
let NaZorroMessageComponent = class NaZorroMessageComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzTop = 24;
        this.nzDuration = 3;
        this.nzMaxCount = 7;
        this.nzPauseOnHover = true;
        this.nzRtl = false;
        this.nzPrefixCls = 'ant-message';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'position', 'fixed');
        this.renderer.setStyle(this.element, 'top', `${this.nzTop}px`);
        this.renderer.setStyle(this.element, 'left', '50%');
        this.renderer.setStyle(this.element, 'transform', 'translateX(-50%)');
        this.renderer.setStyle(this.element, 'zIndex', '1010');
        this.renderer.setStyle(this.element, 'pointerEvents', 'none');
        this.renderer.setProperty(this.element, 'class', this.nzPrefixCls);
    }
};
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzTop", void 0);
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzDuration", void 0);
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzMaxCount", void 0);
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzPauseOnHover", void 0);
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzRtl", void 0);
__decorate([
    Input()
], NaZorroMessageComponent.prototype, "nzPrefixCls", void 0);
NaZorroMessageComponent = __decorate([
    Component({
        selector: 'na-nz-message',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroMessageComponent);
export { NaZorroMessageComponent };
/**
 * NaZorroSelectComponent — native NG-ZORRO select (`<na-nz-select>`).
 */
let NaZorroSelectComponent = class NaZorroSelectComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzOptions = [];
        this.nzPlaceHolder = '';
        this.nzValue = null;
        this.nzMode = 'default';
        this.nzDisabled = false;
        this.nzAllowClear = true;
        this.nzShowSearch = false;
        this.nzFilterOption = true;
        this.nzServerSearch = false;
        this.nzShowArrow = true;
        this.nzLoading = false;
        this.nzSize = 'default';
        this.nzDropdownMatchSelectWidth = true;
        this.nzDropdownStyle = {};
        this.nzDropdownClassName = '';
        this.nzMaxTagCount = 0;
        this.nzMaxTagPlaceholder = null;
        this.nzNotFoundContent = 'Not Found';
        this.nzCustomFilter = null;
        this.nzAutoFocus = false;
        this.nzBackfill = false;
        this.nzStatus = '';
        this.nzBorderless = false;
        this.nzVirtual = false;
        this.nzOptionLabelProp = 'label';
        this.nzOptionValueProp = 'value';
        this.nzOptionGroupLabelProp = 'label';
        this.nzOptionGroupChildrenProp = 'children';
        this.nzSuffixIcon = '';
        this.nzRemoveIcon = '';
        this.nzClearIcon = '';
        this.nzMenuItemSelectedIcon = '';
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setProperty(this.element, 'class', 'ant-select');
        const selector = this.renderer.createElement('div');
        this.renderer.setStyle(selector, 'display', 'flex');
        this.renderer.setStyle(selector, 'alignItems', 'center');
        this.renderer.setStyle(selector, 'justifyContent', 'space-between');
        this.renderer.setStyle(selector, 'height', this.nzSize === 'large' ? '40px' : this.nzSize === 'small' ? '24px' : '32px');
        this.renderer.setStyle(selector, 'padding', this.nzSize === 'large' ? '0 12px' : this.nzSize === 'small' ? '0 8px' : '0 11px');
        this.renderer.setStyle(selector, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(selector, 'border', '1px solid #d9d9d9');
        this.renderer.setStyle(selector, 'borderRadius', '6px');
        this.renderer.setStyle(selector, 'cursor', this.nzDisabled ? 'not-allowed' : 'pointer');
        this.renderer.setStyle(selector, 'transition', 'all 0.3s');
        this.renderer.setStyle(selector, 'width', '100%');
        this.renderer.setProperty(selector, 'class', 'ant-select-selector');
        if (this.nzBorderless) {
            this.renderer.setStyle(selector, 'backgroundColor', 'transparent');
            this.renderer.setStyle(selector, 'border', 'none');
            this.renderer.setStyle(selector, 'boxShadow', 'none');
        }
        if (this.nzStatus === 'error') {
            this.renderer.setStyle(selector, 'borderColor', '#ff4d4f');
            this.renderer.setStyle(selector, 'boxShadow', '0 0 0 2px rgba(255, 77, 79, 0.2)');
        }
        else if (this.nzStatus === 'warning') {
            this.renderer.setStyle(selector, 'borderColor', '#faad14');
            this.renderer.setStyle(selector, 'boxShadow', '0 0 0 2px rgba(250, 173, 20, 0.2)');
        }
        // Selection display
        const selection = this.renderer.createElement('div');
        this.renderer.setStyle(selection, 'display', 'flex');
        this.renderer.setStyle(selection, 'flexWrap', 'wrap');
        this.renderer.setStyle(selection, 'alignItems', 'center');
        this.renderer.setStyle(selection, 'flex', '1');
        this.renderer.setStyle(selection, 'overflow', 'hidden');
        this.renderer.setProperty(selection, 'class', 'ant-select-selection-overflow');
        if (this.nzMode === 'multiple' || this.nzMode === 'tags') {
            const values = Array.isArray(this.nzValue) ? this.nzValue : (this.nzValue ? [this.nzValue] : []);
            const displayValues = values.slice(0, this.nzMaxTagCount || values.length);
            displayValues.forEach((val, idx) => {
                const tag = this.renderer.createElement('span');
                this.renderer.setStyle(tag, 'display', 'inline-flex');
                this.renderer.setStyle(tag, 'alignItems', 'center');
                this.renderer.setStyle(tag, 'height', '20px');
                this.renderer.setStyle(tag, 'padding', '0 8px');
                this.renderer.setStyle(tag, 'fontSize', '12px');
                this.renderer.setStyle(tag, 'borderRadius', '2px');
                this.renderer.setStyle(tag, 'backgroundColor', '#e6f7ff');
                this.renderer.setStyle(tag, 'border', '1px solid #91d5ff');
                this.renderer.setStyle(tag, 'color', '#1677ff');
                this.renderer.setStyle(tag, 'marginRight', '4px');
                this.renderer.setStyle(tag, 'marginBottom', '4px');
                this.renderer.setProperty(tag, 'textContent', val[this.nzOptionLabelProp] || val);
                if (this.nzAllowClear) {
                    const close = this.renderer.createElement('span');
                    this.renderer.setStyle(close, 'marginLeft', '4px');
                    this.renderer.setStyle(close, 'cursor', 'pointer');
                    this.renderer.setProperty(close, 'textContent', '×');
                    this.renderer.appendChild(tag, close);
                }
                this.renderer.appendChild(selection, tag);
            });
            if (values.length > (this.nzMaxTagCount || values.length) && this.nzMaxTagPlaceholder) {
                const more = this.renderer.createElement('span');
                this.renderer.setProperty(more, 'textContent', this.nzMaxTagPlaceholder(values.slice(this.nzMaxTagCount)));
                this.renderer.appendChild(selection, more);
            }
        }
        else {
            const label = this.renderer.createElement('span');
            this.renderer.setStyle(label, 'flex', '1');
            this.renderer.setStyle(label, 'overflow', 'hidden');
            this.renderer.setStyle(label, 'textOverflow', 'ellipsis');
            this.renderer.setStyle(label, 'whiteSpace', 'nowrap');
            const selectedOption = this.nzOptions.find((o) => o[this.nzOptionValueProp] === this.nzValue);
            this.renderer.setProperty(label, 'textContent', selectedOption ? selectedOption[this.nzOptionLabelProp] : this.nzPlaceHolder);
            this.renderer.setStyle(label, 'color', selectedOption ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.25)');
            this.renderer.appendChild(selection, label);
        }
        this.renderer.appendChild(selector, selection);
        // Arrow icon
        if (this.nzShowArrow) {
            const arrow = this.renderer.createElement('span');
            this.renderer.setStyle(arrow, 'display', 'flex');
            this.renderer.setStyle(arrow, 'alignItems', 'center');
            this.renderer.setStyle(arrow, 'justifyContent', 'center');
            this.renderer.setStyle(arrow, 'width', '16px');
            this.renderer.setStyle(arrow, 'height', '16px');
            this.renderer.setStyle(arrow, 'color', 'rgba(0, 0, 0, 0.45)');
            this.renderer.setProperty(arrow, 'class', 'ant-select-arrow');
            this.renderer.setProperty(arrow, 'innerHTML', '▼');
            this.renderer.appendChild(selector, arrow);
        }
        // Loading indicator
        if (this.nzLoading) {
            const loading = this.renderer.createElement('span');
            this.renderer.setStyle(loading, 'display', 'flex');
            this.renderer.setStyle(loading, 'alignItems', 'center');
            this.renderer.setStyle(loading, 'justifyContent', 'center');
            this.renderer.setStyle(loading, 'width', '16px');
            this.renderer.setStyle(loading, 'height', '16px');
            this.renderer.setStyle(loading, 'color', '#1677ff');
            this.renderer.setProperty(loading, 'class', 'ant-select-loading');
            this.renderer.setProperty(loading, 'innerHTML', '⟳');
            this.renderer.appendChild(selector, loading);
        }
        this.renderer.appendChild(this.element, selector);
        // Hidden select for form submission
        const hiddenSelect = this.renderer.createElement('select');
        this.renderer.setStyle(hiddenSelect, 'display', 'none');
        if (this.nzMode === 'multiple') {
            this.renderer.setProperty(hiddenSelect, 'multiple', true);
        }
        this.renderer.appendChild(this.element, hiddenSelect);
    }
};
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzOptions", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzPlaceHolder", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzValue", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzMode", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzDisabled", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzAllowClear", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzShowSearch", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzFilterOption", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzServerSearch", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzShowArrow", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzLoading", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzSize", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzDropdownMatchSelectWidth", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzDropdownStyle", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzDropdownClassName", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzMaxTagCount", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzMaxTagPlaceholder", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzNotFoundContent", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzCustomFilter", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzAutoFocus", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzBackfill", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzStatus", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzBorderless", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzVirtual", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzOptionLabelProp", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzOptionValueProp", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzOptionGroupLabelProp", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzOptionGroupChildrenProp", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzSuffixIcon", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzRemoveIcon", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzClearIcon", void 0);
__decorate([
    Input()
], NaZorroSelectComponent.prototype, "nzMenuItemSelectedIcon", void 0);
NaZorroSelectComponent = __decorate([
    Component({
        selector: 'na-nz-select',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroSelectComponent);
export { NaZorroSelectComponent };
/**
 * NaZorroDatePickerComponent — native NG-ZORRO date picker (`<na-nz-date-picker>`).
 */
let NaZorroDatePickerComponent = class NaZorroDatePickerComponent {
    constructor() {
        this.rendererFactory = inject(ANGNATIVE_RENDERER_FACTORY);
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.element = inject(ElementRef).nativeElement;
        this.nzValue = null;
        this.nzPlaceHolder = '';
        this.nzFormat = 'YYYY-MM-DD';
        this.nzDisabled = false;
        this.nzDisabledDate = null;
        this.nzMode = 'date';
        this.nzPicker = 'date';
        this.nzSize = 'default';
        this.nzAllowClear = true;
        this.nzShowNow = false;
        this.nzShowTime = null;
        this.nzShowWeek = false;
        this.nzLocale = null;
        this.nzDropdownClassName = '';
        this.nzDropdownStyle = {};
        this.nzSuffixIcon = '';
        this.nzClearIcon = '';
        this.nzSuperNextIcon = '';
        this.nzSuperPrevIcon = '';
        this.nzNextIcon = '';
        this.nzPrevIcon = '';
        this.nzCellRender = null;
        this.nzDateRender = null;
        this.nzRenderExtraFooter = null;
        this.nzStatus = '';
        this.nzBorderless = false;
        this.nzInputReadOnly = false;
    }
    ngOnInit() {
        this.renderer.setStyle(this.element, 'display', 'inline-flex');
        this.renderer.setStyle(this.element, 'width', '100%');
        this.renderer.setProperty(this.element, 'class', 'ant-picker');
        const input = this.renderer.createElement('input');
        this.renderer.setProperty(input, 'type', 'text');
        this.renderer.setProperty(input, 'readOnly', true);
        this.renderer.setProperty(input, 'disabled', this.nzDisabled);
        this.renderer.setProperty(input, 'placeholder', this.nzPlaceHolder);
        this.renderer.setProperty(input, 'value', this.nzValue ? this.formatDate(this.nzValue) : '');
        this.renderer.setProperty(input, 'class', 'ant-picker-input');
        this.renderer.setStyle(input, 'flex', '1');
        this.renderer.setStyle(input, 'fontSize', this.nzSize === 'large' ? '16px' : this.nzSize === 'small' ? '12px' : '14px');
        this.renderer.setStyle(input, 'height', this.nzSize === 'large' ? '40px' : this.nzSize === 'small' ? '24px' : '32px');
        this.renderer.setStyle(input, 'padding', this.nzSize === 'large' ? '0 12px' : this.nzSize === 'small' ? '0 8px' : '0 11px');
        this.renderer.setStyle(input, 'color', 'rgba(0, 0, 0, 0.85)');
        this.renderer.setStyle(input, 'backgroundColor', '#ffffff');
        this.renderer.setStyle(input, 'border', '1px solid #d9d9d9');
        this.renderer.setStyle(input, 'borderRadius', '6px');
        this.renderer.setStyle(input, 'transition', 'all 0.3s');
        this.renderer.setStyle(input, 'outline', 'none');
        this.renderer.setStyle(input, 'cursor', this.nzDisabled ? 'not-allowed' : 'text');
        if (this.nzBorderless) {
            this.renderer.setStyle(input, 'backgroundColor', 'transparent');
            this.renderer.setStyle(input, 'border', 'none');
            this.renderer.setStyle(input, 'boxShadow', 'none');
        }
        if (this.nzStatus === 'error') {
            this.renderer.setStyle(input, 'borderColor', '#ff4d4f');
            this.renderer.setStyle(input, 'boxShadow', '0 0 0 2px rgba(255, 77, 79, 0.2)');
        }
        else if (this.nzStatus === 'warning') {
            this.renderer.setStyle(input, 'borderColor', '#faad14');
            this.renderer.setStyle(input, 'boxShadow', '0 0 0 2px rgba(250, 173, 20, 0.2)');
        }
        this.renderer.appendChild(this.element, input);
        // Suffix icon
        const suffix = this.renderer.createElement('span');
        this.renderer.setStyle(suffix, 'display', 'flex');
        this.renderer.setStyle(suffix, 'alignItems', 'center');
        this.renderer.setStyle(suffix, 'justifyContent', 'center');
        this.renderer.setStyle(suffix, 'width', '32px');
        this.renderer.setStyle(suffix, 'height', '100%');
        this.renderer.setStyle(suffix, 'color', 'rgba(0, 0, 0, 0.25)');
        this.renderer.setStyle(suffix, 'cursor', this.nzDisabled ? 'not-allowed' : 'pointer');
        this.renderer.setProperty(suffix, 'class', 'ant-picker-suffix');
        this.renderer.setProperty(suffix, 'innerHTML', this.nzSuffixIcon || '📅');
        this.renderer.appendChild(this.element, suffix);
        // Clear icon
        if (this.nzAllowClear && this.nzValue && !this.nzDisabled) {
            const clear = this.renderer.createElement('span');
            this.renderer.setStyle(clear, 'display', 'flex');
            this.renderer.setStyle(clear, 'alignItems', 'center');
            this.renderer.setStyle(clear, 'justifyContent', 'center');
            this.renderer.setStyle(clear, 'width', '24px');
            this.renderer.setStyle(clear, 'height', '24px');
            this.renderer.setStyle(clear, 'borderRadius', '50%');
            this.renderer.setStyle(clear, 'color', 'rgba(0, 0, 0, 0.45)');
            this.renderer.setStyle(clear, 'cursor', 'pointer');
            this.renderer.setProperty(clear, 'class', 'ant-picker-clear');
            this.renderer.setProperty(clear, 'innerHTML', '×');
            this.renderer.appendChild(this.element, clear);
        }
    }
    formatDate(date) {
        if (Array.isArray(date)) {
            return date.map(d => this.formatSingleDate(d)).join(', ');
        }
        return this.formatSingleDate(date);
    }
    formatSingleDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
};
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzValue", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzPlaceHolder", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzFormat", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzDisabled", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzDisabledDate", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzMode", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzPicker", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzSize", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzAllowClear", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzShowNow", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzShowTime", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzShowWeek", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzLocale", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzDropdownClassName", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzDropdownStyle", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzSuffixIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzClearIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzSuperNextIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzSuperPrevIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzNextIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzPrevIcon", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzCellRender", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzDateRender", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzRenderExtraFooter", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzStatus", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzBorderless", void 0);
__decorate([
    Input()
], NaZorroDatePickerComponent.prototype, "nzInputReadOnly", void 0);
NaZorroDatePickerComponent = __decorate([
    Component({
        selector: 'na-nz-date-picker',
        standalone: true,
        template: `<ng-content></ng-content>`,
        changeDetection: ChangeDetectionStrategy.OnPush,
    })
], NaZorroDatePickerComponent);
export { NaZorroDatePickerComponent };
//# sourceMappingURL=na-zorro-components.component.js.map