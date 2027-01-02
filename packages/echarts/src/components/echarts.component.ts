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
} from '@angular/core';
import {
  NativeElement,
} from '@angnative/core';
import {
  type EChartsOption,
  type EChartsInstance,
  type EChartsInitOptions,
  type NativeEChartsConfig,
  type NativeEChartsInstance,
  createNativeEChartsChart,
  destroyNativeEChartsChart,
  getEChartsVersion,
} from '../index.js';

@Component({
  selector: 'na-echarts',
  standalone: true,
  template: `<div #chartContainer style="width: 100%; height: 100%;"></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EChartsComponent implements OnInit, OnDestroy {
  private readonly container = inject(ElementRef).nativeElement as NativeElement;
  private nativeInstance: NativeEChartsInstance | null = null;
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
  @Output() chartFinished = new EventEmitter<any>();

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

  private async initChart(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 0));

    const container = this.chartContainer?.nativeElement;
    if (!container) {
      console.error('ECharts: Container element not found');
      return;
    }

    try {
      // Build native config from inputs
      const config: NativeEChartsConfig = {
        renderer: this.opts.renderer || 'canvas',
        devicePixelRatio: this.opts.devicePixelRatio || window.devicePixelRatio || 1,
        width: this.opts.width || '100%',
        height: this.opts.height || '100%',
        locale: this.opts.locale || 'en',
        useDirtyRect: this.opts.useDirtyRect || false,
        useCoarsePointer: this.opts.useCoarsePointer || false,
        pointerSize: this.opts.pointerSize || 10,
      };

      // Create native chart instance
      // In AngNative the template host is a NativeElement; in a browser it is an HTMLDivElement.
      this.nativeInstance = await createNativeEChartsChart(container as unknown as NativeElement, this.options, config);
      
      // Create wrapper instance that conforms to EChartsInstance interface
      const wrapperInstance = this.createWrapperInstance();
      this.chartInstance = wrapperInstance;
      
      // Set initial options if provided
      if (this.options && Object.keys(this.options).length > 0) {
        this.nativeInstance!.setOption(this.options, false, false);
      }

      // Set theme
      if (this.theme && this.theme !== 'default') {
        this.nativeInstance!.setOption({ theme: this.theme }, true, false);
      }

      // Set up event listeners
      this.setupEventListeners();

      // Handle initial loading state
      if (this.loading) {
        this.nativeInstance!.showLoading('default', this.loadingOptions);
      }

      this.chartInit.emit(this.chartInstance!);
    } catch (error) {
      console.error('ECharts initialization failed:', error);
      // Fallback to mock instance
      this.chartInstance = this.getMockInstance();
      this.chartInit.emit(this.chartInstance!);
    }
  }

  private setupEventListeners(): void {
    if (!this.nativeInstance) return;

    const eventMap: Record<string, string> = {
      'click': 'chartClick',
      'dblclick': 'chartDblClick',
      'mousedown': 'chartMouseDown',
      'mouseup': 'chartMouseUp',
      'mouseover': 'chartMouseOver',
      'mouseout': 'chartMouseOut',
      'globalout': 'chartGlobalOut',
      'contextmenu': 'chartContextMenu',
      'legendselectchanged': 'chartLegendSelectChanged',
      'legendselected': 'chartLegendSelected',
      'legendunselected': 'chartLegendUnselected',
      'datazoom': 'chartDataZoom',
      'datarangeselected': 'chartDataRangeSelected',
      'timelinechanged': 'chartTimelineChanged',
      'timelineplaychanged': 'chartTimelinePlayChanged',
      'restore': 'chartRestore',
      'dataviewchanged': 'chartDataViewChanged',
      'magictypechanged': 'chartMagicTypeChanged',
      'pieselect': 'chartPieSelect',
      'pieunselect': 'chartPieUnselect',
      'mapselect': 'chartMapSelect',
      'mapunselect': 'chartMapUnselect',
      'axisareaselected': 'chartAxisAreaSelected',
      'focusnodeadjacency': 'chartFocusNodeAdjacency',
      'unfocusnodeadjacency': 'chartUnfocusNodeAdjacency',
      'brush': 'chartBrush',
      'brushselected': 'chartBrushSelected',
      'rendered': 'chartRendered',
      'finished': 'chartFinished',
    };

    for (const [nativeEvent, outputEvent] of Object.entries(eventMap)) {
      this.nativeInstance!.on(nativeEvent, (payload: any) => {
        const emitter = (this as any)[outputEvent];
        if (emitter && typeof emitter.emit === 'function') {
          emitter.emit(payload);
        }
      });
    }
  }

  ngOnChanges(changes: any): void {
    if (changes.options && this.nativeInstance) {
      this.updateOptions(this.options);
    }
    if (changes.loading && this.nativeInstance) {
      if (this.loading) {
        this.nativeInstance.showLoading('default', this.loadingOptions);
      } else {
        this.nativeInstance.hideLoading();
      }
    }
    if (changes.theme && this.nativeInstance) {
      this.nativeInstance.setOption({ theme: this.theme }, true, false);
    }
  }

  private destroyChart(): void {
    if (this.nativeInstance) {
      this.nativeInstance.dispose();
      this.nativeInstance = null;
    }
  }

  private createWrapperInstance(): EChartsInstance {
    if (!this.nativeInstance) return this.getMockInstance();

    return {
      setOption: (option: any, notMerge?: boolean, lazyUpdate?: boolean) => {
        if (this.nativeInstance) {
          this.nativeInstance.setOption(option, notMerge, lazyUpdate);
        }
      },
      getOption: () => {
        return this.nativeInstance?.getOption() || {};
      },
      getWidth: () => this.chartContainer?.nativeElement?.clientWidth || 0,
      getHeight: () => this.chartContainer?.nativeElement?.clientHeight || 0,
      getDom: () => this.chartContainer?.nativeElement || document.createElement('div'),
      getZr: () => this.nativeInstance?.getZr() || {},
      resize: (opts?: any) => this.resize(opts),
      dispatchAction: (action: any) => this.nativeInstance?.dispatchAction(action),
      convertFromPixel: (finder: any, value: any) => this.nativeInstance?.convertFromPixel(finder, value) || null,
      convertToPixel: (finder: any, value: any) => this.nativeInstance?.convertToPixel(finder, value) || null,
      containPixel: (finder: any, value: any) => this.nativeInstance?.containPixel(finder, value) || false,
      getDataURL: (opts?: any) => this.nativeInstance?.getDataURL(opts) || '',
      getConnectedDataURL: (opts?: any) => this.nativeInstance?.getConnectedDataURL(opts) || '',
      appendData: (params: any) => this.nativeInstance?.appendData(params),
      clear: () => this.nativeInstance?.clear(),
      dispose: () => this.destroyChart(),
      isDisposed: () => !this.nativeInstance,
      getModel: () => this.nativeInstance?.getModel() || {},
      getCoordinateSystems: () => this.nativeInstance?.getCoordinateSystems() || [],
      getChartById: (id: string) => this.nativeInstance?.getChartById(id) || null,
      updateLocale: (locale: string) => this.nativeInstance?.updateLocale(locale),
      getTheme: () => this.nativeInstance?.getTheme() || this.theme,
      getVersion: () => this.nativeInstance?.getVersion() || getEChartsVersion(),
      on: (eventName: string, handler: Function, context?: any) => this.nativeInstance?.on(eventName, handler, context),
      off: (eventName: string, handler?: Function, context?: any) => this.nativeInstance?.off(eventName, handler, context),
      group: this.nativeInstance?.group || '',
      connect: (group: string) => this.nativeInstance?.connect(group),
      disconnect: (group: string) => this.nativeInstance?.disconnect(group),
      isConnected: () => this.nativeInstance?.isConnected() || false,
      setBackgroundColor: (color: string) => this.nativeInstance?.setBackgroundColor(color),
      getBackgroundColor: () => this.nativeInstance?.getBackgroundColor() || '#ffffff',
      getRenderedCanvas: (opts?: any) => this.nativeInstance?.getRenderedCanvas(opts) || document.createElement('canvas'),
      getSvgDataURL: (opts?: any) => this.nativeInstance?.getSvgDataURL(opts) || '',
      showLoading: (type?: string, opts?: any) => this.nativeInstance?.showLoading(type, opts),
      hideLoading: () => this.nativeInstance?.hideLoading(),
      setCustomSeries: (customSeries: any) => this.nativeInstance?.setCustomSeries(customSeries),
      loadData: (data: any) => this.nativeInstance?.loadData(data),
      getTimelineOption: () => this.nativeInstance?.getTimelineOption() || {},
      getGraphicGroup: () => this.nativeInstance?.getGraphicGroup() || {},
    };
  }

  private updateOptions(options: EChartsOption): void {
    if (this.nativeInstance) {
      this.nativeInstance.setOption(options, true, false);
    }
  }

  private resize(opts?: { width?: number; height?: number; silent?: boolean }): void {
    if (this.nativeInstance) {
      this.nativeInstance.resize(opts);
    }
  }

  private getMockInstance(): EChartsInstance {
    return {
      setOption: (option: any, notMerge?: boolean, lazyUpdate?: boolean) => {},
      getOption: () => ({}),
      getWidth: () => this.chartContainer?.nativeElement?.clientWidth || 0,
      getHeight: () => this.chartContainer?.nativeElement?.clientHeight || 0,
      getDom: () => this.chartContainer?.nativeElement || document.createElement('div'),
      getZr: () => ({}),
      resize: (opts?: any) => {},
      dispatchAction: (action: any) => {},
      convertFromPixel: () => null,
      convertToPixel: () => null,
      containPixel: () => false,
      getDataURL: () => '',
      getConnectedDataURL: () => '',
      appendData: () => {},
      clear: () => {},
      dispose: () => {},
      isDisposed: () => false,
      getModel: () => ({}),
      getCoordinateSystems: () => [],
      getChartById: () => null,
      updateLocale: () => {},
      getTheme: () => this.theme,
      getVersion: () => '5.5.0',
      on: () => {},
      off: () => {},
      group: '',
      connect: () => {},
      disconnect: () => {},
      isConnected: () => false,
      setBackgroundColor: () => {},
      getBackgroundColor: () => '#ffffff',
      getRenderedCanvas: () => document.createElement('canvas'),
      getSvgDataURL: () => '',
      showLoading: () => {},
      hideLoading: () => {},
      setCustomSeries: () => {},
      loadData: () => {},
      getTimelineOption: () => ({}),
      getGraphicGroup: () => ({}),
    };
  }
}