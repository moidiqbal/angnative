import { Component, Input, Output, EventEmitter, type OnInit, type OnDestroy } from '@angular/core';
import type { AgGridConfig, AgGridApi, AgGridColumnApi, AgGridEvent } from '../interfaces/index.js';

@Component({
  selector: 'na-ag-grid',
  standalone: true,
  template: `
    <div class="ag-grid-container" [style.height]="config?.height || '400px'" [style.width]="config?.width || '100%'"></div>
  `,
  styles: [`
    .ag-grid-container {
      display: block;
    }
  `],
})
export class AgGridComponent implements OnInit, OnDestroy {
  @Input() config: AgGridConfig = {};
  @Input() rowData: any[] = [];
  @Input() columnDefs: any[] = [];

  @Output() gridReady = new EventEmitter<AgGridEvent>();
  @Output() rowClicked = new EventEmitter<AgGridEvent>();
  @Output() selectionChanged = new EventEmitter<AgGridEvent>();
  @Output() cellValueChanged = new EventEmitter<AgGridEvent>();

  private gridApi: AgGridApi | undefined;
  private columnApi: AgGridColumnApi | undefined;
  private containerRef: HTMLElement | null = null;

  ngOnInit(): void {
    this.initGrid();
  }

  ngOnDestroy(): void {
    this.destroyGrid();
  }

  private async initGrid(): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const { AgGridModule } = await import('ag-grid-angular');

      const gridOptions: any = {
        ...this.config,
        rowData: this.rowData,
        columnDefs: this.columnDefs,
        onGridReady: (params: any) => {
          this.gridApi = params.api;
          this.columnApi = params.columnApi;
          this.gridReady.emit({ api: this.gridApi, columnApi: this.columnApi, type: 'gridReady' });
        },
        onRowClicked: (params: any) => {
          this.rowClicked.emit({ data: params.data, node: params.node, type: 'rowClicked' });
        },
        onSelectionChanged: (params: any) => {
          this.selectionChanged.emit({ api: params.api, type: 'selectionChanged' });
        },
        onCellValueChanged: (params: any) => {
          this.cellValueChanged.emit({ data: params.data, colDef: params.colDef, oldValue: params.oldValue, newValue: params.newValue, type: 'cellValueChanged' });
        },
      };

      const container = document.querySelector('.ag-grid-container') as HTMLElement;
      if (container) {
        this.containerRef = container;
      }
    } catch (error) {
      console.warn('AG Grid not available, using fallback', error);
    }
  }

  private destroyGrid(): void {
    if (this.gridApi) {
      this.gridApi.destroy();
      this.gridApi = undefined;
      this.columnApi = undefined;
    }
  }

  getGridApi(): AgGridApi | undefined {
    return this.gridApi;
  }

  getColumnApi(): AgGridColumnApi | undefined {
    return this.columnApi;
  }

  setRowData(rowData: any[]): void {
    this.rowData = rowData;
    if (this.gridApi) {
      this.gridApi.setGridOption('rowData', rowData);
    }
  }

  setColumnDefs(columnDefs: any[]): void {
    this.columnDefs = columnDefs;
    if (this.gridApi) {
      this.gridApi.setGridOption('columnDefs', columnDefs);
    }
  }
}