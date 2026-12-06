/**
 * NaMatTableComponent — native Material table (`<na-mat-table>`).
 *
 * Maps to `na-mat-table` / Rust `NodeType::Custom:na-mat-table`.
 * Virtualized data table with sorting and pagination support.
 */
import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit, RendererFactory2} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement, ANGNATIVE_RENDERER_FACTORY} from '@angnative/core';

@Component({
  selector: 'na-mat-table',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTableComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() dataSource: any[] = [];
  @Input() trackBy: (index: number, item: any) => any = (_, item) => item;
  @Input() multiTemplateDataRows = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'borderCollapse', 'collapse');
    this.renderer.setProperty(this.element, 'role', 'grid');
  }
}

/**
 * NaMatTableContainerComponent — scrollable table container.
 */
@Component({
  selector: 'na-mat-table-container',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTableContainerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'overflow', 'auto');
    this.renderer.setStyle(this.element, 'maxHeight', '100%');
  }
}

/**
 * NaMatHeaderRowComponent — table header row.
 */
@Component({
  selector: 'na-mat-header-row',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatHeaderRowComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() columns: string[] = [];

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.04)');
    this.renderer.setProperty(this.element, 'role', 'row');
  }
}

/**
 * NaMatRowComponent — table data row.
 */
@Component({
  selector: 'na-mat-row',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatRowComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() columns: string[] = [];
  @Input() index = 0;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setProperty(this.element, 'role', 'row');
    this.renderer.setProperty(this.element, 'aria-rowindex', this.index + 1);
  }
}

/**
 * NaMatCellComponent — table data cell.
 */
@Component({
  selector: 'na-mat-cell',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatCellComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() column: string = '';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'padding', '12px 16px');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'borderBottom', '1px solid rgba(0,0,0,0.12)');
    this.renderer.setProperty(this.element, 'role', 'gridcell');
  }
}

/**
 * NaMatHeaderCellComponent — table header cell.
 */
@Component({
  selector: 'na-mat-header-cell',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatHeaderCellComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() column: string = '';
  @Input() sortable = false;

  ngOnInit(): void {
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
}

/**
 * NaMatColumnDefComponent — column definition.
 */
@Component({
  selector: 'na-mat-column-def',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatColumnDefComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() name: string = '';

  ngOnInit(): void {
    this.renderer.setProperty(this.element, 'data-column-name', this.name);
  }
}

/**
 * NaMatSortComponent — table sorting directive.
 */
@Component({
  selector: 'na-mat-sort',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSortComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() active: string = '';
  @Input() direction: 'asc' | 'desc' = 'asc';

  ngOnInit(): void {
    // Sort directive - logic handled by parent table
  }
}

/**
 * NaMatSortHeaderComponent — sortable header.
 */
@Component({
  selector: 'na-mat-sort-header',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSortHeaderComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() start: 'asc' | 'desc' = 'asc';
  @Input() disableClear = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'gap', '4px');
    this.renderer.setStyle(this.element, 'cursor', 'pointer');
  }
}

/**
 * NaMatPaginatorComponent — table pagination.
 */
@Component({
  selector: 'na-mat-paginator',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatPaginatorComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() length = 0;
  @Input() pageSize = 50;
  @Input() pageSizeOptions = [5, 10, 25, 100];
  @Input() showFirstLastButtons = false;
  @Input() hidePageSize = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', 'space-between');
    this.renderer.setStyle(this.element, 'minHeight', '56px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'borderTop', '1px solid rgba(0,0,0,0.12)');
  }
}