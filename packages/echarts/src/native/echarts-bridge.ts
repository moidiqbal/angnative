/**
 * Native ECharts Bridge
 *
 * Provides the interface to the native ECharts Rust/WASM implementation.
 * This bridges the Angular component to the native rendering engine.
 */

import type { NativeElement } from '@angnative/core';

/** Native ECharts configuration */
export interface NativeEChartsConfig {
  renderer: 'canvas' | 'svg';
  devicePixelRatio: number;
  width: number | string;
  height: number | string;
  locale: string | object;
  useDirtyRect: boolean;
  useCoarsePointer: boolean;
  pointerSize: number;
}

/** Native ECharts options */
export interface NativeEChartsOption {
  [key: string]: any;
}

/** Native ECharts event */
export interface NativeEChartsEvent {
  type: string;
  target: any;
  payload: any;
  componentType?: string;
  componentSubType?: string;
  seriesIndex?: number;
  seriesName?: string;
  dataIndex?: number;
  value?: any;
  name?: string;
  color?: string;
}

/** Native ECharts render result */
export interface NativeEChartsRenderResult {
  canvas?: HTMLCanvasElement;
  svg?: SVGSVGElement;
  width: number;
  height: number;
}

/** Native ECharts instance interface */
export interface NativeEChartsInstance {
  /** Set chart options */
  setOption(options: NativeEChartsOption, notMerge?: boolean, lazyUpdate?: boolean): void;
  /** Get current options */
  getOption(): any;
  /** Resize chart */
  resize(opts?: { width?: number; height?: number; silent?: boolean }): void;
  /** Dispatch action */
  dispatchAction(action: any): void;
  /** Convert from pixel */
  convertFromPixel(finder: any, value: any): any;
  /** Convert to pixel */
  convertToPixel(finder: any, value: any): any;
  /** Check if point is contained */
  containPixel(finder: any, value: any): boolean;
  /** Get data URL */
  getDataURL(opts?: { type?: string; pixelRatio?: number; backgroundColor?: string }): string;
  /** Get connected data URL */
  getConnectedDataURL(opts?: { type?: string; pixelRatio?: number; backgroundColor?: string }): string;
  /** Append data */
  appendData(params: { seriesIndex: number; data: any[] }): void;
  /** Clear chart */
  clear(): void;
  /** Dispose instance */
  dispose(): void;
  /** Check if disposed */
  isDisposed(): boolean;
  /** Get model */
  getModel(): any;
  /** Get ZRender instance */
  getZr(): any;
  /** Get coordinate systems */
  getCoordinateSystems(): any[];
  /** Get chart by ID */
  getChartById(id: string): any;
  /** Update locale */
  updateLocale(locale: string): void;
  /** Get theme */
  getTheme(): string | object;
  /** Get version */
  getVersion(): string;
  /** Event handling */
  on(eventName: string, handler: Function, context?: any): void;
  off(eventName: string, handler?: Function, context?: any): void;
  /** Group management */
  group: string;
  connect(group: string): void;
  disconnect(group: string): void;
  isConnected(): boolean;
  /** Background color */
  setBackgroundColor(color: string): void;
  getBackgroundColor(): string;
  /** Rendering */
  getRenderedCanvas(opts?: { pixelRatio?: number; backgroundColor?: string }): HTMLCanvasElement;
  getSvgDataURL(opts?: { pixelRatio?: number; backgroundColor?: string }): string;
  /** Loading */
  showLoading(type?: string, opts?: any): void;
  hideLoading(): void;
  /** Custom series */
  setCustomSeries(customSeries: any): void;
  /** Data processing */
  loadData(data: any): void;
  /** Timeline */
  getTimelineOption(): any;
  /** Graphic */
  getGraphicGroup(): any;
}

/** Native ECharts bridge interface */
export interface NativeEChartsBridge {
  /** Initialize native ECharts */
  initECharts(config: NativeEChartsConfig): Promise<NativeEChartsInstance>;
  /** Create chart instance */
  createChart(container: NativeElement, options: any, config: NativeEChartsConfig): Promise<NativeEChartsInstance>;
  /** Destroy chart instance */
  destroyChart(instance: NativeEChartsInstance): Promise<void>;
  /** Register custom series */
  registerCustomSeries(name: string, customSeries: any): void;
  /** Register theme */
  registerTheme(name: string, theme: any): void;
  /** Register map */
  registerMap(name: string, geoJson: any, specialAreas?: any): void;
  /** Get registered maps */
  getRegisteredMaps(): string[];
  /** Get version */
  getVersion(): string;
}

/** Global native ECharts bridge instance */
let nativeEChartsBridge: NativeEChartsBridge | null = null;

/**
 * Get the native ECharts bridge instance
 */
export function getNativeEChartsBridge(): NativeEChartsBridge | null {
  return nativeEChartsBridge;
}

/**
 * Set the native ECharts bridge instance (called from native initialization)
 */
export function setNativeEChartsBridge(bridge: NativeEChartsBridge): void {
  nativeEChartsBridge = bridge;
}

/**
 * Initialize native ECharts with configuration
 */
export async function initNativeECharts(config: NativeEChartsConfig): Promise<NativeEChartsInstance | null> {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available, using fallback');
    return null;
  }
  return nativeEChartsBridge.initECharts(config);
}

/**
 * Create a native ECharts chart instance
 */
export async function createNativeEChartsChart(
  container: NativeElement,
  options: any,
  config: NativeEChartsConfig
): Promise<NativeEChartsInstance | null> {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available, using fallback');
    return null;
  }
  return nativeEChartsBridge.createChart(container, options, config);
}

/**
 * Destroy a native ECharts chart instance
 */
export async function destroyNativeEChartsChart(instance: NativeEChartsInstance): Promise<void> {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available');
    return;
  }
  return nativeEChartsBridge.destroyChart(instance);
}

/**
 * Register a custom series
 */
export function registerCustomSeries(name: string, customSeries: any): void {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available');
    return;
  }
  nativeEChartsBridge.registerCustomSeries(name, customSeries);
}

/**
 * Register a theme
 */
export function registerTheme(name: string, theme: any): void {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available');
    return;
  }
  nativeEChartsBridge.registerTheme(name, theme);
}

/**
 * Register a map
 */
export function registerMap(name: string, geoJson: any, specialAreas?: any): void {
  if (!nativeEChartsBridge) {
    console.warn('Native ECharts bridge not available');
    return;
  }
  nativeEChartsBridge.registerMap(name, geoJson, specialAreas);
}

/**
 * Get registered maps
 */
export function getRegisteredMaps(): string[] {
  if (!nativeEChartsBridge) {
    return [];
  }
  return nativeEChartsBridge.getRegisteredMaps();
}

/**
 * Get ECharts version
 */
export function getEChartsVersion(): string {
  if (!nativeEChartsBridge) {
    return '5.5.0';
  }
  return nativeEChartsBridge.getVersion();
}

/**
 * ECharts action types
 */
export const EChartsActionTypes = {
  CHART_CLICK: 'chartClick',
  CHART_DBL_CLICK: 'chartDblClick',
  CHART_MOUSE_DOWN: 'chartMouseDown',
  CHART_MOUSE_UP: 'chartMouseUp',
  CHART_MOUSE_OVER: 'chartMouseOver',
  CHART_MOUSE_OUT: 'chartMouseOut',
  CHART_GLOBAL_OUT: 'chartGlobalOut',
  CHART_CONTEXT_MENU: 'chartContextMenu',
  LEGEND_SELECT_CHANGED: 'legendselectchanged',
  LEGEND_SELECTED: 'legendselected',
  LEGEND_UNSELECTED: 'legendunselected',
  DATA_ZOOM: 'datazoom',
  DATA_RANGE_SELECTED: 'datarangeselected',
  TIMELINE_CHANGED: 'timelinechanged',
  TIMELINE_PLAY_CHANGED: 'timelineplaychanged',
  RESTORE: 'restore',
  DATA_VIEW_CHANGED: 'dataviewchanged',
  MAGIC_TYPE_CHANGED: 'magictypechanged',
  PIE_SELECT: 'pieselect',
  PIE_UNSELECT: 'pieunselect',
  MAP_SELECT: 'mapselect',
  MAP_UNSELECT: 'mapunselect',
  AXIS_AREA_SELECTED: 'axisareaselected',
  FOCUS_NODE_ADJACENCY: 'focusnodeadjacency',
  UNFOCUS_NODE_ADJACENCY: 'unfocusnodeadjacency',
  BRUSH: 'brush',
  BRUSH_SELECTED: 'brushselected',
  RENDERED: 'rendered',
  FINISHED: 'finished',
};

/** Create action payload */
export function createAction(type: string, payload: any = {}): any {
  return { type, ...payload };
}

/** Create highlight action */
export function highlight(seriesIndex: number, dataIndex?: number | number[]): any {
  return createAction('highlight', { seriesIndex, dataIndex });
}

/** Create downplay action */
export function downplay(seriesIndex: number, dataIndex?: number | number[]): any {
  return createAction('downplay', { seriesIndex, dataIndex });
}

/** Create dataZoom action */
export function dataZoom(action: { type: string; xAxisIndex?: number | number[]; yAxisIndex?: number | number[]; start?: number; end?: number; startValue?: number; endValue?: number }): any {
  return createAction('dataZoom', action);
}

/** Create brush action */
export function brush(action: { type: string; areas?: any[]; xAxisIndex?: number | number[]; yAxisIndex?: number | number[] }): any {
  return createAction('brush', action);
}

/** Create restore action */
export function restore(): any {
  return createAction('restore');
}

/** Create dataView action */
export function dataView(): any {
  return createAction('dataView');
}

/** Create magicType action */
export function magicType(type: string | string[]): any {
  return createAction('magicType', { type });
}

/** Create timeline action */
export function timeline(action: { type: string; currentIndex?: number; play?: boolean }): any {
  return createAction('timeline', action);
}

/** Create legend action */
export function legend(action: { type: string; name?: string; dataIndex?: number }): any {
  return createAction('legend', action);
}

/** Create tooltip action */
export function tooltip(action: { type: string; position?: any; show?: boolean; seriesIndex?: number; dataIndex?: number }): any {
  return createAction('tooltip', action);
}

/** Create axis action */
export function axis(action: { type: string; axisIndex?: number | number[] }): any {
  return createAction('axis', action);
}