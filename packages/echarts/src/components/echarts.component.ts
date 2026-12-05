/**
 * ECharts Native Component
 *
 * Native ECharts implementation for AngNative.
 * Maps to `na-echarts` / Rust `NodeType::Custom:na-echarts`.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  Output,
  type OnInit,
  type OnDestroy,
  EventEmitter,
  ViewChild,
  Renderer2,
} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement,
} from '@angnative/core';
import type { EChartsOption, EChartsInstance, EChartsInitOptions } from '../interfaces/index.js';

@Component({
  selector: 'na-echarts',
  standalone: true,
  template: `<div #chartContainer style="width: 100%; height: 100%;"></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EChartsComponent implements OnInit, OnDestroy {
  private readonly rendererFactory: AngNativeRendererFactory2 = inject(AngNativeRendererFactory2);
  private readonly renderer: Renderer2 = this.rendererFactory.createRenderer(null, null) as Renderer2;
  private readonly container = inject(ElementRef).nativeElement as NativeElement;
  private chartInstance: EChartsInstance | null = null;
  private chartOptions: EChartsOption = {};
  private resizeObserver: ResizeObserver | null = null;

  @Input() options: EChartsOption = {};
  @Input() theme: string | object = 'default';
  @Input() opts: EChartsInitOptions = {};
  @Input() loading = false;
  @Input() loadingOptions: any = {};

  @Output() chartInit = new EventEmitter<EChartsInstance>();
  @Output() chartClick = new EventEmitter<any>();
  @Output() chartDblClick = new EventEmitter<any>();
  @Output() chartMouseDown = new EventEmitter<any>();
  @Output() chartMouseUp = new EventEmitter<any>();
  @Output() chartMouseOver = new EventEmitter<any>();
  @Output() chartMouseOut = new EventEmitter<any>();
  @Output() chartGlobalOut = new EventEmitter<any>();
  @Output() chartContextMenu = new EventEmitter<any>();
  @Output() chartLegendSelectChanged = new EventEmitter<any>();
  @Output() chartLegendSelected = new EventEmitter<any>();
  @Output() chartLegendUnselected = new EventEmitter<any>();
  @Output() chartDataZoom = new EventEmitter<any>();
  @Output() chartDataRangeSelected = new EventEmitter<any>();
  @Output() chartTimelineChanged = new EventEmitter<any>();
  @Output() chartTimelinePlayChanged = new EventEmitter<any>();
  @Output() chartRestore = new EventEmitter<any>();
  @Output() chartDataViewChanged = new EventEmitter<any>();
  @Output() chartMagicTypeChanged = new EventEmitter<any>();
  @Output() chartPieSelect = new EventEmitter<any>();
  @Output() chartPieUnselect = new EventEmitter<any>();
  @Output() chartMapSelect = new EventEmitter<any>();
  @Output() chartMapUnselect = new EventEmitter<any>();
  @Output() chartAxisAreaSelected = new EventEmitter<any>();
  @Output() chartFocusNodeAdjacency = new EventEmitter<any>();
  @Output() chartUnfocusNodeAdjacency = new EventEmitter<any>();
  @Output() chartBrush = new EventEmitter<any>();
  @Output() chartBrushSelected = new EventEmitter<any>();
  @Output() chartRendered = new EventEmitter<any>();
  @Output() chartFinished = new EventEmitter<any>;

  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef<HTMLDivElement>;

  ngOnInit(): void {
    this.initChart();
  }

  ngOnDestroy(): void {
    this.destroyChart();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private destroyChart(): void {
    if (this.chartInstance) {
      this.chartInstance.dispose();
      this.chartInstance = null;
    }
  }

  ngOnChanges(changes: any): void {
    if (changes.options && this.chartInstance) {
      this.updateOptions(this.options);
    }
    if (changes.loading && this.chartInstance) {
      if (this.loading) {
        this.showLoading(this.loadingOptions);
      } else {
        this.hideLoading();
      }
    }
  }

  private async initChart(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 0));

    const container = this.chartContainer?.nativeElement;
    if (!container) {
      console.error('ECharts: Container element not found');
      return;
    }

    try {
      // In a real implementation, this would call the native ECharts module
      // For now, we'll create a basic canvas as a fallback
      this.renderFallbackChart();
      
      this.chartInit.emit(this.getMockInstance());
    } catch (error) {
      console.error('ECharts initialization failed:', error);
    }
  }

  private renderFallbackChart(): void {
    const container = this.chartContainer?.nativeElement;
    if (!container) return;

    // Create canvas element
    const canvas = this.renderer.createElement('canvas');
    this.renderer.setAttribute(canvas, 'width', '100%');
    this.renderer.setAttribute(canvas, 'height', '100%');
    this.renderer.setStyle(canvas, 'width', '100%');
    this.renderer.setStyle(canvas, 'height', '100%');
    this.renderer.setStyle(canvas, 'display', 'block');

    // Clear container and append canvas
    container.innerHTML = '';
    this.renderer.appendChild(container, canvas);

    // Setup resize observer
    this.resizeObserver = new ResizeObserver(() => {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    });
    this.resizeObserver.observe(container);
  }

  private getMockInstance(): EChartsInstance {
    return {
      setOption: (option: any, notMerge?: boolean, lazyUpdate?: boolean) => {
        this.chartOptions = { ...this.chartOptions, ...option };
        this.refresh();
      },
      getOption: () => this.chartOptions,
      getWidth: () => this.chartContainer?.nativeElement?.clientWidth || 0,
      getHeight: () => this.chartContainer?.nativeElement?.clientHeight || 0,
      getDom: () => this.chartContainer?.nativeElement || document.createElement('div'),
      getZr: () => ({}),
      resize: (opts?: any) => this.resize(opts),
      dispatchAction: (action: any) => {},
      convertFromPixel: () => null,
      convertToPixel: () => null,
      containPixel: () => false,
      getDataURL: () => '',
      getConnectedDataURL: () => '',
      appendData: () => {},
      clear: () => {},
      dispose: () => { this.chartInstance = null; },
      isDisposed: () => false,
      getModel: () => ({}),
      getCoordinateSystems: () => [],
      getChartById: () => null,
      updateLocale: () => {},
    };
  }

  private updateOptions(options: EChartsOption): void {
    if (this.chartInstance) {
      this.chartInstance.setOption(options, true, false);
    }
  }

  private showLoading(options?: any): void {
    // Implementation would show loading indicator
  }

  private hideLoading(): void {
    // Implementation would hide loading indicator
  }

  private resize(opts?: { width?: number; height?: number; silent?: boolean }): void {
    if (this.chartInstance) {
      // Resize logic
    }
  }

  private refresh(): void {
    if (this.chartContainer?.nativeElement) {
      const chartDiv = this.chartContainer.nativeElement;
      chartDiv.innerHTML = '';
      this.renderFallbackChart();
    }
  }
}