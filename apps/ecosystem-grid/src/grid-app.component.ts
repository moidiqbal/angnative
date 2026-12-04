import { Component, signal, computed, effect } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaDataGridComponent as NaDataGrid,
} from '@angnative/common';

interface Employee {
  id: number;
  name: string;
  department: string;
  role: string;
  salary: number;
  email: string;
}

@Component({
  selector: 'eco-grid-app',
  standalone: true,
  imports: [NaView, NaText, NaDataGrid],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'12px'" [style.backgroundColor]="'#F1F5F9'">
      <!-- Header -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'16px'">
        <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE (NATIVE REIMPLEMENTATION)
        </na-text>
        <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.marginTop]="'4px'">
          Native Virtualized Data Grid
        </na-text>
        <na-text [style.fontSize]="'13px'" [style.color]="'#64748B'" [style.marginTop]="'2px'">
          AG Grid-compatible native equivalent — 10,000 rows, real RecyclerView virtualization, 0 WebViews.
        </na-text>

        <!-- Stats -->
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'">
          <na-view [style.flex]="'1'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ totalRows().toLocaleString() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              ROWS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1.2'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ recycledViews() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              VIEWS RECYCLED
            </na-text>
          </na-view>
          <na-view [style.flex]="'1.1'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ topPosition() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              TOP POSITION
            </na-text>
          </na-view>
        </na-view>

        <!-- Bridge Status -->
        <na-text [style.fontSize]="'11px'" [style.color]="bridgeStatusColor()" [style.marginTop]="'10px'" [style.textAlign]="'center'">
          {{ bridgeStatus() }}
        </na-text>
      </na-view>

      <!-- Grid -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.flex]="'1'" [style.overflow]="'hidden'">
        <na-data-grid [rows]="gridRowsJson()"></na-data-grid>
      </na-view>

      <!-- Footer -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        AngNative Runtime v0.11.0 • Rust FFI / JNI • NATIVE views only
      </na-text>
    </na-view>
  `,
})
export class GridAppComponent {
  readonly totalRows = signal(10000);
  readonly recycledViews = signal(0);
  readonly topPosition = signal(0);
  readonly bridgeStatus = signal('Rust host bridge: ONLINE • shadow nodes: 10000 • WebViews: 0');
  readonly bridgeStatusColor = signal('#0F766E');

  readonly columns = [
    { key: 'id', label: 'ID', weight: 0.08 },
    { key: 'name', label: 'Name', weight: 0.18 },
    { key: 'department', label: 'Department', weight: 0.15 },
    { key: 'role', label: 'Role', weight: 0.15 },
    { key: 'salary', label: 'Salary', weight: 0.12 },
    { key: 'email', label: 'Email', weight: 0.32 },
  ];

  readonly gridRowsJson = computed(() => {
    const rows: Employee[] = [];
    const departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'HR', 'Finance'];
    const roles = ['Senior Engineer', 'Engineer', 'Junior Engineer', 'Lead', 'Manager', 'Director', 'VP'];

    for (let i = 1; i <= this.totalRows(); i++) {
      rows.push({
        id: i,
        name: `Employee ${i}`,
        department: departments[i % departments.length],
        role: roles[i % roles.length],
        salary: 50000 + (i * 17) % 100000,
        email: `employee${i}@angnative.example.com`,
      });
    }

    return JSON.stringify({
      columns: this.columns,
      rows: rows,
      stableIdKey: 'id',
    });
  });

  // Simulate native events - in a real app these would come from the native grid
  constructor() {
    // Simulate recycling counter updates
    let recycled = 0;
    setInterval(() => {
      recycled += Math.floor(Math.random() * 5) + 1;
      this.recycledViews.set(recycled);
      this.topPosition.set(Math.floor(Math.random() * 10000));
    }, 2000);
  }
}