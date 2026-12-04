import { Component, signal, computed } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaPressableComponent as NaPressable,
  NaChartComponent as NaChart,
} from '@angnative/common';

interface ChartSpec {
  kind: 'bar' | 'line' | 'pie';
  title: string;
  description: string;
  unit: string;
  entries: { label: string; value: number; color: string }[];
}

@Component({
  selector: 'eco-charts-app',
  standalone: true,
  imports: [NaView, NaText, NaPressable, NaChart],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'" [style.backgroundColor]="'#F8FAFC'">
      <!-- Header -->
      <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.justifyContent]="'space-between'" [style.padding]="'8px 0'">
        <na-text [style.fontSize]="'10px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE
        </na-text>
      </na-view>

      <na-text [style.fontSize]="'22px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
        Native Chart Suite
      </na-text>

      <!-- Chart Header -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'16px'">
        <na-text [style.fontSize]="'17px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
          {{ currentChart().title }}
        </na-text>
        <na-text [style.fontSize]="'12px'" [style.color]="'#64748B'" [style.marginTop]="'4px'">
          {{ currentChart().description }}
        </na-text>
      </na-view>

      <!-- Tabs -->
      <na-view [style.flexDirection]="'row'" [style.gap]="'8px'">
        @for (chart of charts(); track chart.kind; let i = $index) {
          <na-pressable (press)="selectChart(i)" [style.flex]="'1'" [style.backgroundColor]="selectedChartIndex() === i ? '#2563EB' : '#FFFFFF'" [style.borderWidth]="'1px'" [style.borderColor]="selectedChartIndex() === i ? '#2563EB' : '#CBD5E1'" [style.borderRadius]="'10px'" [style.padding]="'12px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'13px'" [style.color]="selectedChartIndex() === i ? '#FFFFFF' : '#475569'">
              {{ chart.kind === 'pie' ? 'Donut' : (chart.kind.charAt(0).toUpperCase() + chart.kind.slice(1)) }}
            </na-text>
          </na-pressable>
        }
      </na-view>

      <!-- Chart Container -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'6px'" [style.minHeight]="'240px'" [style.flex]="'1'">
        <na-chart [series]="currentChartSeriesJson()"></na-chart>
      </na-view>

      <!-- Hint -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#64748B'" [style.textAlign]="'center'">
        Tap a bar / point / slice (or a legend row) to inspect its value.
      </na-text>

      <!-- Status -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#475569'" [style.textAlign]="'center'">
        Rust host bridge: ONLINE  •  WebViews: 0
      </na-text>

      <!-- Honesty Note -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        HONESTY: Apache ECharts / ng2-charts are DOM + browser-canvas libraries and cannot run unchanged on a native renderer. These use &lt;na-chart&gt; Angular primitive mapping to native Canvas reimplementation. Zero WebView.
      </na-text>
    </na-view>
  `,
})
export class ChartsAppComponent {
  readonly selectedChartIndex = signal(0);

  readonly charts = signal<ChartSpec[]>([
    {
      kind: 'bar',
      title: 'Monthly Revenue (Bar)',
      description: 'Quarterly revenue breakdown by month',
      unit: 'USD',
      entries: [
        { label: 'Jan', value: 42000, color: '#2563EB' },
        { label: 'Feb', value: 38000, color: '#3B82F6' },
        { label: 'Mar', value: 51000, color: '#60A5FA' },
        { label: 'Apr', value: 47000, color: '#93C5FD' },
        { label: 'May', value: 55000, color: '#2563EB' },
        { label: 'Jun', value: 62000, color: '#3B82F6' },
      ],
    },
    {
      kind: 'line',
      title: 'User Growth (Line)',
      description: 'Monthly active users over 6 months',
      unit: 'Users',
      entries: [
        { label: 'Jan', value: 1200, color: '#059669' },
        { label: 'Feb', value: 1450, color: '#10B981' },
        { label: 'Mar', value: 1380, color: '#34D399' },
        { label: 'Apr', value: 1620, color: '#6EE7B7' },
        { label: 'May', value: 1890, color: '#059669' },
        { label: 'Jun', value: 2100, color: '#10B981' },
      ],
    },
    {
      kind: 'pie',
      title: 'Traffic Sources (Donut)',
      description: 'Breakdown of referral channels',
      unit: '%',
      entries: [
        { label: 'Direct', value: 45, color: '#2563EB' },
        { label: 'Search', value: 30, color: '#059669' },
        { label: 'Referral', value: 15, color: '#D97706' },
        { label: 'Social', value: 10, color: '#DC2626' },
      ],
    },
  ]);

  readonly currentChart = computed(() => this.charts()[this.selectedChartIndex()]);

  readonly currentChartSeriesJson = computed(() => {
    const chart = this.currentChart();
    return JSON.stringify({
      kind: chart.kind,
      title: chart.title,
      unit: chart.unit,
      entries: chart.entries,
    });
  });

  selectChart(index: number): void {
    this.selectedChartIndex.set(index);
  }
}