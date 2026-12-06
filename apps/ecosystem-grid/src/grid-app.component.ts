import { Component, signal, computed, effect, ViewChild } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaButtonComponent as NaButton,
} from '@angnative/common';
import { AgGridComponent, type AgGridApi, type AgGridColDef, type AgGridConfig } from '@angnative/ag-grid';

interface Employee {
  id: number;
  name: string;
  department: string;
  role: string;
  salary: number;
  email: string;
}

interface BenchmarkResult {
  name: string;
  durationMs: number;
  rowsPerSecond: number;
  timestamp: number;
}

@Component({
  selector: 'eco-grid-app',
  standalone: true,
  imports: [NaView, NaText, NaButton, AgGridComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'12px'" [style.backgroundColor]="'#F1F5F9'">
      <!-- Header -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'16px'">
        <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE (NATIVE REIMPLEMENTATION)
        </na-text>
        <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.marginTop]="'4px'">
          AG Grid 10K Row Benchmark
        </na-text>
        <na-text [style.fontSize]="'13px'" [style.color]="'#64748B'" [style.marginTop]="'2px'">
          Native AG Grid-compatible — 10,000 rows, virtualization, sorting, filtering, editing, 0 WebViews.
        </na-text>

        <!-- Stats Bar -->
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'" [style.flexWrap]="'wrap'">
          <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ totalRows().toLocaleString() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              ROWS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ renderTimeMs() }}ms
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              INIT TIME
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ scrollFps() }} FPS
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              SCROLL FPS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ visibleRows() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              VISIBLE ROWS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ selectedCount() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              SELECTED
            </na-text>
          </na-view>
        </na-view>

        <!-- Controls -->
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'" [style.flexWrap]="'wrap'">
          <na-button (click)="runInitBenchmark()" [style.backgroundColor]="'#2563EB'" [style.color]="'white'">
            Run Init Benchmark (10K)
          </na-button>
          <na-button (click)="runScrollBenchmark()" [style.backgroundColor]="'#059669'" [style.color]="'white'">
            Run Scroll Benchmark
          </na-button>
          <na-button (click)="runSortBenchmark()" [style.backgroundColor]="'#D97706'" [style.color]="'white'">
            Run Sort Benchmark
          </na-button>
          <na-button (click)="runFilterBenchmark()" [style.backgroundColor]="'#7C3AED'" [style.color]="'white'">
            Run Filter Benchmark
          </na-button>
          <na-button (click)="clearResults()" [style.backgroundColor]="'#DC2626'" [style.color]="'white'">
            Clear Results
          </na-button>
        </na-view>

        <!-- Benchmark Results -->
        <na-view *ngIf="benchmarkResults().length > 0" [style.marginTop]="'12px'" [style.maxHeight]="'200px'" [style.overflow]="'auto'">
          <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.marginBottom]="'8px'">
            Benchmark Results
          </na-text>
          <na-view *ngFor="let result of benchmarkResults()" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'8px'" [style.padding]="'8px'" [style.marginBottom]="'4px'">
            <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'">
              <na-text [style.fontSize]="'12px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
                {{ result.name }}
              </na-text>
              <na-text [style.fontSize]="'12px'" [style.color]="'#059669'">
                {{ result.durationMs }}ms ({{ result.rowsPerSecond }} rows/sec)
              </na-text>
            </na-view>
          </na-view>
        </na-view>

        <!-- Bridge Status -->
        <na-text [style.fontSize]="'11px'" [style.color]="bridgeStatusColor()" [style.marginTop]="'10px'" [style.textAlign]="'center'">
          {{ bridgeStatus() }}
        </na-text>
      </na-view>

      <!-- Grid -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.flex]="'1'" [style.overflow]="'hidden'" [style.display]="'flex'" [style.flexDirection]="'column'">
        <ag-grid #agGrid [config]="gridConfig()" [columnDefs]="columnDefs()" [rowData]="rowData()" (gridReady)="onGridReady($event)" (rowClicked)="onRowClicked($event)" (selectionChanged)="onSelectionChanged($event)" (cellValueChanged)="onCellValueChanged($event)"></ag-grid>
      </na-view>

      <!-- Footer -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        AngNative Runtime v0.13.2 • Rust FFI / JNI • AG Grid Native • NATIVE views only
      </na-text>
    </na-view>
  `,
})
export class GridAppComponent {
  @ViewChild(AgGridComponent) agGrid!: AgGridComponent;

  private gridApi: AgGridApi | null = null;

  readonly totalRows = signal(10000);
  readonly rowData = signal<Employee[]>([]);
  readonly columnDefs = signal<AgGridColDef[]>([]);
  readonly gridConfig = signal<AgGridConfig>({});

  // Benchmark metrics
  readonly renderTimeMs = signal(0);
  readonly scrollFps = signal(0);
  readonly visibleRows = signal(0);
  readonly selectedCount = signal(0);
  readonly benchmarkResults = signal<BenchmarkResult[]>([]);
  readonly bridgeStatus = signal('AG Grid Native: Ready');
  readonly bridgeStatusColor = signal('#05966E');

  readonly departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'HR', 'Finance'];
  readonly roles = ['Senior Engineer', 'Engineer', 'Junior Engineer', 'Lead', 'Manager', 'Director', 'VP'];

  constructor() {
    this.generateData();
    this.setupGrid();
  }

  private generateData(): void {
    const rows: Employee[] = [];
    const deptCount = this.departments.length;
    const roleCount = this.roles.length;
    for (let i = 1; i <= this.totalRows(); i++) {
      const deptIndex = i % deptCount;
      const roleIndex = i % roleCount;
      rows.push({
        id: i,
        name: `Employee ${i}`,
        department: this.departments[deptIndex]!,
        role: this.roles[roleIndex]!,
        salary: 50000 + (i * 17) % 100000,
        email: `employee${i}@angnative.example.com`,
      });
    }
    this.rowData.set(rows);
  }

  private setupGrid(): void {
    this.columnDefs.set([
      {
        field: 'id',
        headerName: 'ID',
        width: 80,
        sortable: true,
        filter: true,
        editable: false,
      },
      {
        field: 'name',
        headerName: 'Name',
        width: 180,
        sortable: true,
        filter: true,
        editable: true,
      },
      {
        field: 'department',
        headerName: 'Department',
        width: 140,
        sortable: true,
        filter: true,
        editable: true,
      },
      {
        field: 'role',
        headerName: 'Role',
        width: 140,
        sortable: true,
        filter: true,
        editable: true,
      },
      {
        field: 'salary',
        headerName: 'Salary',
        width: 110,
        sortable: true,
        filter: true,
        editable: true,
        valueFormatter: (params: any) => '$' + params.value.toLocaleString(),
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1,
        sortable: true,
        filter: true,
        editable: true,
      },
    ]);

    this.gridConfig.set({
      rowSelection: 'multiple',
      rowMultiSelectWithClick: true,
      animateRows: true,
      pagination: true,
      paginationPageSize: 50,
      defaultColDef: {
        resizable: true,
        sortable: true,
        filter: true,
        editable: false,
        minWidth: 80,
      },
    });
  }

  onGridReady(event: any): void {
    this.gridApi = event.api;
    this.bridgeStatus.set('AG Grid Native: Connected • API Ready');
    this.bridgeStatusColor.set('#05966E');
  }

  onRowClicked(event: any): void {
    // Row clicked
  }

  onSelectionChanged(event: any): void {
    if (this.gridApi) {
      const selected = this.gridApi.getSelectedRows();
      this.selectedCount.set(selected.length);
    }
  }

  onCellValueChanged(event: any): void {
    // Cell value changed
  }

  runInitBenchmark(): void {
    const start = performance.now();
    this.generateData();
    const end = performance.now();
    const duration = end - start;
    const rowsPerSec = Math.round((this.totalRows() / duration) * 1000);
    this.renderTimeMs.set(Math.round(duration * 100) / 100);
    this.addBenchmarkResult('Data Generation (10K rows)', duration, rowsPerSec);
  }

  runScrollBenchmark(): void {
    if (!this.gridApi) return;

    const start = performance.now();
    // Simulate scrolling through all rows by jumping to bottom and back
    const totalRows = this.totalRows();
    const pageSize = 50;

    // Scroll to last row
    this.gridApi.ensureIndexVisible(totalRows - 1, 'end');

    // Simulate frame timing
    let frames = 0;
    let lastTime = performance.now();

    const measureFrame = () => {
      frames++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        this.scrollFps.set(frames);
        frames = 0;
        lastTime = now;
      }
      if (frames < 60) {
        requestAnimationFrame(measureFrame);
      } else {
        const end = performance.now();
        const duration = end - start;
        this.addBenchmarkResult('Scroll to Bottom (10K rows)', duration, Math.round((totalRows / duration) * 1000));
      }
    };

    requestAnimationFrame(measureFrame);
  }

  runSortBenchmark(): void {
    if (!this.gridApi) return;

    const start = performance.now();
    // Sort by salary descending
    this.gridApi.setSortModel([{ colId: 'salary', sort: 'desc' }]);

    // Measure sort completion (in real implementation, would wait for sort event)
    setTimeout(() => {
      const end = performance.now();
      const duration = end - start;
      const rowsPerSec = Math.round((this.totalRows() / duration) * 1000);
      this.addBenchmarkResult('Sort by Salary (10K rows)', duration, rowsPerSec);
    }, 100);
  }

  runFilterBenchmark(): void {
    if (!this.gridApi) return;

    const start = performance.now();
    // Apply filter on department
    this.gridApi.setFilterModel({
      department: { type: 'equals', filter: 'Engineering' },
    });

    setTimeout(() => {
      const end = performance.now();
      const duration = end - start;
      const rowsPerSec = Math.round((this.totalRows() / duration) * 1000);
      this.addBenchmarkResult('Filter by Department (10K rows)', duration, rowsPerSec);
    }, 100);
  }

  clearResults(): void {
    this.benchmarkResults.set([]);
    this.renderTimeMs.set(0);
    this.scrollFps.set(0);
    this.visibleRows.set(0);
    this.selectedCount.set(0);
  }

  private addBenchmarkResult(name: string, durationMs: number, rowsPerSecond: number): void {
    this.benchmarkResults.update(results => [
      ...results,
      { name, durationMs: Math.round(durationMs * 100) / 100, rowsPerSecond, timestamp: Date.now() },
    ]);
  }
}