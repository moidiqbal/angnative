/**
 * NaPrimeButtonComponent — native PrimeNG button (`<na-p-button>`).
 *
 * Maps to `na-p-button` / Rust `NodeType::Custom:na-p-button`.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, type OnInit } from '@angular/core';
import { NativeElement, ANGNATIVE_RENDERER_FACTORY } from '@angnative/core';
import { RendererFactory2 } from '@angular/core';

type PrimeButtonType = 'button' | 'submit' | 'reset';
type PrimeButtonSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'help';
type PrimeButtonSize = 'small' | 'large' | '';

@Component({
  selector: 'na-p-button',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeButtonComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() label = '';
  @Input() icon = '';
  @Input() iconPos: 'left' | 'right' = 'left';
  @Input() badge = '';
  @Input() severity: PrimeButtonSeverity = 'primary';
  @Input() size: PrimeButtonSize = '';
  @Input() raised = true;
  @Input() rounded = false;
  @Input() outlined = false;
  @Input() text = false;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() type: PrimeButtonType = 'button';
  @Input() tabIndex = 0;

  ngOnInit(): void {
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
    const colors: Record<PrimeButtonSeverity, { bg: string; text: string; border: string }> = {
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
    } else if (this.size === 'large') {
      this.renderer.setStyle(this.element, 'padding', '0.75rem 1.5rem');
      this.renderer.setStyle(this.element, 'fontSize', '1.125rem');
      this.renderer.setStyle(this.element, 'borderRadius', '0.5rem');
    } else {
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
}

/**
 * NaPrimeInputTextComponent — native PrimeNG input text (`<na-p-input-text>`).
 */
@Component({
  selector: 'na-p-input-text',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeInputTextComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value = '';
  @Input() placeholder = '';
  @Input() type: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' = 'text';
  @Input() name = '';
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() required = false;
  @Input() size: 'small' | 'large' | '' = '';
  @Input() fluid = false;
  @Input() autocomplete = 'off';
  @Input() maxlength: number | null = null;
  @Input() minlength: number | null = null;
  @Input() pattern = '';
  @Input() ariaLabel = '';
  @Input() ariaLabelledby = '';
  @Input() ariaDescribedby = '';
  @Input() inputId = '';
  @Input() inputStyle: Record<string, string> = {};
  @Input() inputStyleClass = '';

  ngOnInit(): void {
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
    } else if (this.size === 'large') {
      this.renderer.setStyle(input, 'padding', '0.75rem 1rem');
      this.renderer.setStyle(input, 'fontSize', '1.125rem');
      this.renderer.setStyle(input, 'borderRadius', '0.5rem');
    } else {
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
}

/**
 * NaPrimeTableComponent — native PrimeNG table (`<na-p-table>`).
 */
@Component({
  selector: 'na-p-table',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeTableComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: any[] = [];
  @Input() columns: any[] = [];
  @Input() selectionMode: 'single' | 'multiple' | '' = '';
  @Input() selection: any = null;
  @Input() dataKey = '';
  @Input() paginator = false;
  @Input() rows = 10;
  @Input() first = 0;
  @Input() totalRecords = 0;
  @Input() rowsPerPageOptions: number[] = [10, 25, 50];
  @Input() sortMode: 'single' | 'multiple' = 'single';
  @Input() sortField = '';
  @Input() sortOrder = 1;
  @Input() multiSortMeta: any[] = [];
  @Input() filterFields: string[] = [];
  @Input() globalFilterFields: string[] = [];
  @Input() filterDelay = 300;
  @Input() filterMatchMode: 'startsWith' | 'contains' | 'endsWith' | 'equals' | 'notEquals' | 'in' | 'lt' | 'lte' | 'gt' | 'gte' = 'startsWith';
  @Input() filterLocale = '';
  @Input() emptyMessage = 'No records found';
  @Input() loading = false;
  @Input() loadingIcon = 'pi pi-spin pi-spinner';
  @Input() scrollable = false;
  @Input() scrollHeight = '';
  @Input() frozenWidth = '';
  @Input() frozenValue: any[] = [];
  @Input() frozenColumns: any[] = [];
  @Input() resizableColumns = false;
  @Input() columnResizeMode: 'fit' | 'expand' = 'fit';
  @Input() reorderableColumns = false;
  @Input() rowHover = true;
  @Input() rowExpandMode: 'single' | 'multiple' = 'multiple';
  @Input() expandedRows: any[] = [];
  @Input() rowGroupMode: 'rowspan' | 'subheader' = 'rowspan';
  @Input() showGridlines = false;
  @Input() showColumnHeaders = true;
  @Input() showRowHover = true;
  @Input() stripedRows = false;
  @Input() responsiveLayout: 'scroll' | 'stack' = 'scroll';
  @Input() breakpoints: Record<string, string> = { '960px': '2', '640px': '1' };
  @Input() exportFilename = 'data';
  @Input() style: Record<string, string> = {};
  @Input() styleClass = '';
  @Input() tableStyle: Record<string, string> = {};
  @Input() tableStyleClass = '';

  ngOnInit(): void {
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
      this.columns.forEach((col: any) => {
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
    this.value.forEach((row: any, rowIndex: number) => {
      const tr = this.renderer.createElement('tr');
      if (this.stripedRows && rowIndex % 2 === 1) {
        this.renderer.setStyle(tr, 'backgroundColor', '#f9fafb');
      }
      if (this.rowHover) {
        this.renderer.setStyle(tr, 'cursor', 'pointer');
      }
      this.columns.forEach((col: any) => {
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
}

/**
 * NaPrimeDialogComponent — native PrimeNG dialog (`<na-p-dialog>`).
 */
@Component({
  selector: 'na-p-dialog',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeDialogComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() header = '';
  @Input() visible = false;
  @Input() modal = true;
  @Input() style: Record<string, string> = {};
  @Input() styleClass = '';
  @Input() headerStyle: Record<string, string> = {};
  @Input() contentStyle: Record<string, string> = {};
  @Input() footerStyle: Record<string, string> = {};
  @Input() baseZIndex = 1000;
  @Input() position: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright' = 'center';
  @Input() showHeader = true;
  @Input() closeOnEscape = true;
  @Input() dismissableMask = true;
  @Input() rtl = false;
  @Input() closable = true;
  @Input() draggable = false;
  @Input() resizable = false;
  @Input() appendTo: 'body' | HTMLElement = 'body';
  @Input() autoZIndex = true;
  @Input() focusOnShow = true;
  @Input() focusTrap = true;
  @Input() transitionOptions = '225ms cubic-bezier(0, 0, 0.2, 1)';
  @Input() maskTransitionOptions = '150ms cubic-bezier(0, 0, 0.2, 1)';
  @Input() breakpoints: Record<string, string> = { '960px': '75vw', '640px': '100vw' };
  @Input() maximizable = false;
  @Input() minimized = false;
  @Input() closeIcon = 'pi pi-times';

  ngOnInit(): void {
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
}

/**
 * NaPrimeToastComponent — native PrimeNG toast (`<na-p-toast>`).
 */
@Component({
  selector: 'na-p-toast',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeToastComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center' | 'center' = 'top-right';
  @Input() baseZIndex = 10000;
  @Input() showTransitionOptions = '250ms ease-in-out';
  @Input() hideTransitionOptions = '150ms ease-in-out';
  @Input() life = 3000;
  @Input() progressBar = true;
  @Input() group = true;
  @Input() preventDuplicates = false;
  @Input() closeIcon = 'pi pi-times';
  @Input() escapeKey = true;
  @Input() style: Record<string, string> = {};
  @Input() styleClass = '';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'position', 'fixed');
    this.renderer.setStyle(this.element, 'zIndex', this.baseZIndex.toString());
    this.renderer.setStyle(this.element, 'pointerEvents', 'none');
    this.renderer.setProperty(this.element, 'class', 'p-toast');

    // Position mapping
    const positions: Record<string, { top?: string; bottom?: string; left?: string; right?: string; transform?: string }> = {
      'top-left': { top: '1rem', left: '1rem' },
      'top-right': { top: '1rem', right: '1rem' },
      'bottom-left': { bottom: '1rem', left: '1rem' },
      'bottom-right': { bottom: '1rem', right: '1rem' },
      'top-center': { top: '1rem', left: '50%', transform: 'translateX(-50%)' },
      'bottom-center': { bottom: '1rem', left: '50%', transform: 'translateX(-50%)' },
      'center': { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
    };
    const pos = positions[this.position] || positions['top-right'];
    Object.entries(pos!).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));

    if (this.styleClass) {
      this.renderer.setProperty(this.element, 'class', `p-toast ${this.styleClass}`);
    }
    Object.entries(this.style).forEach(([key, val]) => this.renderer.setStyle(this.element, key, val));
  }
}

/**
 * NaPrimeDropdownComponent — native PrimeNG dropdown (`<na-p-dropdown>`).
 */
@Component({
  selector: 'na-p-dropdown',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeDropdownComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() options: any[] = [];
  @Input() optionLabel = 'label';
  @Input() optionValue = 'value';
  @Input() optionGroupLabel = 'label';
  @Input() optionGroupChildren = 'items';
  @Input() optionDisabled = 'disabled';
  @Input() defaultLabel = 'Select';
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() filter = false;
  @Input() filterBy = '';
  @Input() filterMatchMode: 'startsWith' | 'contains' | 'endsWith' | 'equals' | 'custom' = 'startsWith';
  @Input() filterPlaceholder = 'Search...';
  @Input() filterLocale = '';
  @Input() filterValue = '';
  @Input() showClear = false;
  @Input() editable = false;
  @Input() maxLength = 0;
  @Input() appendTo: 'body' | HTMLElement = 'body';
  @Input() autoZIndex = true;
  @Input() baseZIndex = 1000;
  @Input() autoOptionFocus = true;
  @Input() autoWidth = false;
  @Input() scrollHeight = '200px';
  @Input() virtualScrollerOptions: any = {};
  @Input() style: Record<string, string> = {};
  @Input() styleClass = '';
  @Input() panelStyle: Record<string, string> = {};
  @Input() panelStyleClass = '';
  @Input() optionStyle: Record<string, string> = {};
  @Input() optionStyleClass = '';
  @Input() groupStyle: Record<string, string> = {};
  @Input() groupStyleClass = '';
  @Input() dropdownIcon = 'pi pi-chevron-down';
  @Input() clearIcon = 'pi pi-times';
  @Input() filterIcon = 'pi pi-search';
  @Input() loadingIcon = 'pi pi-spin pi-spinner';
  @Input() filterInputAutoFocus = false;
  @Input() autoDisplayFirst = true;
  @Input() required = false;
  @Input() name = '';
  @Input() inputId = '';
  @Input() ariaLabel = '';
  @Input() ariaLabelledby = '';
  @Input() ariaDescribedby = '';
  @Input() tabIndex = 0;

  ngOnInit(): void {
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
}

/**
 * NaPrimeCalendarComponent — native PrimeNG calendar (`<na-p-calendar>`).
 */
@Component({
  selector: 'na-p-calendar',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaPrimeCalendarComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() value: Date | Date[] | null = null;
  @Input() selectionMode: 'single' | 'multiple' | 'range' = 'single';
  @Input() dateFormat = 'mm/dd/yy';
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() required = false;
  @Input() showIcon = true;
  @Input() icon = 'pi pi-calendar';
  @Input() showTime = false;
  @Input() hourFormat = '12';
  @Input() timeOnly = false;
  @Input() stepHour = 1;
  @Input() stepMinute = 1;
  @Input() stepSecond = 1;
  @Input() showSeconds = false;
  @Input() showButtonBar = true;
  @Input() todayButtonStyleClass = 'p-button-text';
  @Input() clearButtonStyleClass = 'p-button-text';
  @Input() showOtherMonths = true;
  @Input() selectOtherMonths = false;
  @Input() defaultDate: Date | null = null;
  @Input() minDate: Date | null = null;
  @Input() maxDate: Date | null = null;
  @Input() disabledDates: any[] = [];
  @Input() disabledDays: number[] = [];
  @Input() view: 'date' | 'month' | 'year' | 'time' = 'date';
  @Input() numberOfMonths = 1;
  @Input() keepInvalid = false;
  @Input() appendTo: 'body' | HTMLElement = 'body';
  @Input() autoZIndex = true;
  @Input() baseZIndex = 1000;
  @Input() touchUI = false;
  @Input() style: Record<string, string> = {};
  @Input() styleClass = '';
  @Input() panelStyle: Record<string, string> = {};
  @Input() panelStyleClass = '';
  @Input() inputStyle: Record<string, string> = {};
  @Input() inputStyleClass = '';
  @Input() name = '';
  @Input() inputId = '';
  @Input() ariaLabel = '';
  @Input() ariaLabelledby = '';
  @Input() ariaDescribedby = '';
  @Input() tabIndex = 0;

  ngOnInit(): void {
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
      const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
      };
      if (Array.isArray(this.value)) {
        this.renderer.setProperty(input, 'value', this.value.map(formatDate).join(', '));
      } else {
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
}