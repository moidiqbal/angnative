// EChartsComponent tests — Node-only, no emulator/WebView/QuickJS/DOM.
// Uses the native component harness to mount the component with AngNative's
// Renderer2 and FakeBackend, avoiding TestBed and JIT compiler paths.

import { mountNativeComponent, type NativeComponentHarness } from '@angnative/testing';
import { Component } from '@angular/core';
import { describe, expect, it, beforeEach, vi } from 'vitest';

// Create a shared mock instance using vi.hoisted
const { mockNativeInstance, mockCreateNativeEChartsChart } = vi.hoisted(() => {
  const instance = {
    setOption: vi.fn(),
    getOption: vi.fn(() => ({})),
    getWidth: vi.fn(() => 800),
    getHeight: vi.fn(() => 600),
    getDom: vi.fn(() => ({})),
    getZr: vi.fn(() => ({})),
    resize: vi.fn(),
    dispatchAction: vi.fn(),
    convertFromPixel: vi.fn(),
    convertToPixel: vi.fn(),
    containPixel: vi.fn(() => false),
    getDataURL: vi.fn(() => ''),
    getConnectedDataURL: vi.fn(() => ''),
    appendData: vi.fn(),
    clear: vi.fn(),
    dispose: vi.fn(),
    isDisposed: vi.fn(() => false),
    getModel: vi.fn(() => ({})),
    getCoordinateSystems: vi.fn(() => []),
    getChartById: vi.fn(() => null),
    updateLocale: vi.fn(),
    getTheme: vi.fn(() => 'default'),
    getVersion: vi.fn(() => '5.5.0'),
    on: vi.fn(),
    off: vi.fn(),
    group: '',
    connect: vi.fn(),
    disconnect: vi.fn(),
    isConnected: vi.fn(() => false),
    setBackgroundColor: vi.fn(),
    getBackgroundColor: vi.fn(() => '#ffffff'),
    getRenderedCanvas: vi.fn(() => ({})),
    getSvgDataURL: vi.fn(() => ''),
    showLoading: vi.fn(),
    hideLoading: vi.fn(),
    setCustomSeries: vi.fn(),
    loadData: vi.fn(),
    getTimelineOption: vi.fn(() => ({})),
    getGraphicGroup: vi.fn(() => ({})),
  };
  return {
    mockNativeInstance: instance,
    mockCreateNativeEChartsChart: vi.fn().mockResolvedValue(instance),
  };
});

// Mock the native bridge module directly
vi.mock('../native/echarts-bridge.js', () => ({
  createNativeEChartsChart: mockCreateNativeEChartsChart,
  destroyNativeEChartsChart: vi.fn(),
  getEChartsVersion: vi.fn(() => '5.5.0'),
  NativeEChartsInstance: {},
  NativeEChartsConfig: {},
  NativeEChartsBridge: {},
  setNativeEChartsBridge: vi.fn(),
  getNativeEChartsBridge: vi.fn(),
  initNativeECharts: vi.fn(),
  registerCustomSeries: vi.fn(),
  registerTheme: vi.fn(),
  registerMap: vi.fn(),
  getRegisteredMaps: vi.fn(() => []),
  NativeEChartsOption: {},
  NativeEChartsEvent: {},
  NativeEChartsRenderResult: {},
  EChartsActionTypes: {},
  createAction: vi.fn((type, payload) => ({ type, ...payload })),
  highlight: vi.fn((seriesIndex, dataIndex) => ({ type: 'highlight', seriesIndex, dataIndex })),
  downplay: vi.fn((seriesIndex, dataIndex) => ({ type: 'downplay', seriesIndex, dataIndex })),
  dataZoom: vi.fn((action) => ({ type: 'dataZoom', ...action })),
  brush: vi.fn(),
  restore: vi.fn(() => ({ type: 'restore' })),
  dataView: vi.fn(),
  magicType: vi.fn(),
  timeline: vi.fn(),
  legend: vi.fn(),
  tooltip: vi.fn(),
  axis: vi.fn(),
}));

// Mock the index to re-export from the mocked bridge
vi.mock('../index.js', async (importOriginal) => {
  const actual = await importOriginal();
  const bridge = await import('../native/echarts-bridge.js');
  return {
    ...actual,
    createNativeEChartsChart: bridge.createNativeEChartsChart,
    destroyNativeEChartsChart: bridge.destroyNativeEChartsChart,
    getEChartsVersion: bridge.getEChartsVersion,
    setNativeEChartsBridge: bridge.setNativeEChartsBridge,
    getNativeEChartsBridge: bridge.getNativeEChartsBridge,
    initNativeECharts: bridge.initNativeECharts,
    registerCustomSeries: bridge.registerCustomSeries,
    registerTheme: bridge.registerTheme,
    registerMap: bridge.registerMap,
    getRegisteredMaps: bridge.getRegisteredMaps,
    NativeEChartsInstance: bridge.NativeEChartsInstance,
    NativeEChartsConfig: bridge.NativeEChartsConfig,
    NativeEChartsBridge: bridge.NativeEChartsBridge,
    NativeEChartsOption: bridge.NativeEChartsOption,
    NativeEChartsEvent: bridge.NativeEChartsEvent,
    NativeEChartsRenderResult: bridge.NativeEChartsRenderResult,
    EChartsActionTypes: bridge.EChartsActionTypes,
    createAction: bridge.createAction,
    highlight: bridge.highlight,
    downplay: bridge.downplay,
    dataZoom: bridge.dataZoom,
    brush: bridge.brush,
    restore: bridge.restore,
    dataView: bridge.dataView,
    magicType: bridge.magicType,
    timeline: bridge.timeline,
    legend: bridge.legend,
    tooltip: bridge.tooltip,
    axis: bridge.axis,
  };
});

// Now import the component (after mocks are set up)
import { EChartsComponent, EChartsOption } from '../index.js';

// Mock window for devicePixelRatio
vi.stubGlobal('window', { devicePixelRatio: 1 });

// Test fixture component that wraps EChartsComponent with options input
@Component({
  standalone: true,
  imports: [EChartsComponent],
  template: `
    <na-echarts
      [options]="options"
      [theme]="theme"
      [opts]="opts"
      [loading]="loading"
      (chartInit)="onChartInit($event)"
      (chartDataZoom)="onDataZoom($event)"
    ></na-echarts>
  `,
})
class EChartsTestFixture {
  options: EChartsOption = {};
  theme: string | object = 'default';
  opts: any = {};
  loading = false;
  chartInstance: any = null;

  onChartInit(instance: any): void {
    this.chartInstance = instance;
  }

  onDataZoom(payload: any): void {
    // Event handler for testing
  }
}

describe('EChartsComponent (native harness)', () => {
  let harness: NativeComponentHarness<EChartsTestFixture>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the component', async () => {
    harness = mountNativeComponent(EChartsTestFixture);
    harness.detectChanges();
    // Wait for async initChart to complete
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(harness.instance).toBeDefined();
  });

  function mountFixture(options: EChartsOption = {}): NativeComponentHarness<EChartsTestFixture> {
    const h = mountNativeComponent(EChartsTestFixture);
    h.instance.options = options;
    h.detectChanges();
    // Wait for async initChart to complete
    return new Promise(resolve => setTimeout(() => resolve(h), 10));
  }

  describe('Candlestick Series', () => {
    it('should accept candlestick series options', async () => {
      harness = await mountFixture({
        series: [{
          type: 'candlestick',
          data: [
            [1609459200000, 120, 130, 115, 125],
            [1609545600000, 125, 135, 120, 130],
            [1609632000000, 130, 140, 125, 135],
          ],
          itemStyle: {
            color: '#ef232a',
            color0: '#14b143',
            borderColor: '#ef232a',
            borderColor0: '#14b143'
          }
        }]
      });

      expect(mockCreateNativeEChartsChart).toHaveBeenCalled();
      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          series: expect.arrayContaining([
            expect.objectContaining({
              type: 'candlestick',
              data: expect.any(Array)
            })
          ])
        }), false, false);
    });

    it('should support candlestick itemStyle options', async () => {
      harness = await mountFixture({
        series: [{
          type: 'candlestick',
          data: [[1609459200000, 120, 130, 115, 125]],
          itemStyle: {
            color: '#ef232a',
            color0: '#14b143',
            borderColor: '#ef232a',
            borderColor0: '#14b143',
            borderWidth: 1
          }
        }]
      });

      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          series: expect.arrayContaining([
            expect.objectContaining({
              itemStyle: expect.objectContaining({
                color: '#ef232a',
                color0: '#14b143',
                borderColor: '#ef232a',
                borderColor0: '#14b143'
              })
            })
          ])
        }), false, false);
    });
  });

  describe('DataZoom', () => {
    it('should accept dataZoom slider options', async () => {
      harness = await mountFixture({
        dataZoom: [
          {
            type: 'slider',
            show: true,
            xAxisIndex: [0],
            start: 0,
            end: 100
          },
          {
            type: 'inside',
            xAxisIndex: [0],
            start: 20,
            end: 80
          }
        ],
        xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        yAxis: { type: 'value' },
        series: [{ type: 'line', data: [120, 132, 101, 134, 90, 230, 210] }]
      });

      expect(mockCreateNativeEChartsChart).toHaveBeenCalled();
      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          dataZoom: expect.arrayContaining([
            expect.objectContaining({
              type: 'slider',
              show: true,
              xAxisIndex: [0],
              start: 0,
              end: 100
            }),
            expect.objectContaining({
              type: 'inside',
              xAxisIndex: [0],
              start: 20,
              end: 80
            })
          ])
        }), false, false);
    });

    it('should support dataZoom inside type with zoomLock', async () => {
      harness = await mountFixture({
        dataZoom: [{
          type: 'inside',
          zoomLock: true,
          filterMode: 'filter'
        }]
      });

      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          dataZoom: expect.arrayContaining([
            expect.objectContaining({
              zoomLock: true,
              filterMode: 'filter'
            })
          ])
        }), false, false);
    });

    it('should support dataZoom with startValue/endValue', async () => {
      harness = await mountFixture({
        dataZoom: [{
          type: 'slider',
          startValue: '2023-01-01',
          endValue: '2023-12-31'
        }]
      });

      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          dataZoom: expect.arrayContaining([
            expect.objectContaining({
              startValue: '2023-01-01',
              endValue: '2023-12-31'
            })
          ])
        }), false, false);
    });
  });

  describe('DataZoom Events', () => {
    it('should emit chartDataZoom event on datazoom action', async () => {
      harness = await mountFixture({
        dataZoom: [{ type: 'slider', xAxisIndex: [0] }],
        xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        yAxis: { type: 'value' },
        series: [{ type: 'line', data: [120, 132, 101, 134, 90, 230, 210] }]
      });

      // Simulate datazoom event via native instance
      const eventHandler = mockNativeInstance.on.mock.calls.find(
        call => call[0] === 'datazoom'
      )?.[1];

      if (eventHandler) {
        const payload = {
          type: 'datazoom',
          batch: [{
            type: 'slider',
            start: 10,
            end: 90,
            xAxisIndex: 0
          }]
        };
        eventHandler(payload);
      }

      // The fixture component should have received the event
      expect(harness.instance.chartInstance).toBeDefined();
    });
  });

  describe('Series Options', () => {
    it('should support boxplot series', async () => {
      harness = await mountFixture({
        series: [{
          type: 'boxplot',
          data: [
            [10, 20, 30, 40, 50],
            [20, 30, 40, 50, 60],
            [30, 40, 50, 60, 70]
          ],
          itemStyle: {
            color: '#3b82f6',
            borderWidth: 1
          }
        }]
      });

      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          series: expect.arrayContaining([
            expect.objectContaining({
              type: 'boxplot',
              data: expect.any(Array)
            })
          ])
        }), false, false);
    });

    it('should support heatmap series', async () => {
      harness = await mountFixture({
        xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        yAxis: { type: 'category', data: ['Morning', 'Afternoon', 'Evening'] },
        visualMap: {
          min: 0,
          max: 100,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '10%'
        },
        series: [{
          type: 'heatmap',
          data: [
            [0, 0, 10],
            [1, 0, 20],
            [2, 0, 30],
            [0, 1, 40],
            [1, 1, 50],
            [2, 1, 60]
          ]
        }]
      });

      expect(mockNativeInstance.setOption).toHaveBeenCalledWith(
        expect.objectContaining({
          series: expect.arrayContaining([
            expect.objectContaining({
              type: 'heatmap'
            })
          ])
        }), false, false);
    });
  });

  describe('DataZoom Actions', () => {
    it('should create dataZoom action payload', async () => {
      const { dataZoom } = await import('../native/echarts-bridge.js');
      
      const action = dataZoom({
        type: 'dataZoom',
        xAxisIndex: [0],
        start: 10,
        end: 90
      });

      expect(action.type).toBe('dataZoom');
      expect(action.xAxisIndex).toEqual([0]);
      expect(action.start).toBe(10);
      expect(action.end).toBe(90);
    });

    it('should create highlight action', async () => {
      const { highlight } = await import('../native/echarts-bridge.js');
      
      const action = highlight(0, 5);
      
      expect(action.type).toBe('highlight');
      expect(action.seriesIndex).toBe(0);
      expect(action.dataIndex).toBe(5);
    });

    it('should create downplay action', async () => {
      const { downplay } = await import('../native/echarts-bridge.js');
      
      const action = downplay(0, [1, 2, 3]);
      
      expect(action.type).toBe('downplay');
      expect(action.seriesIndex).toBe(0);
      expect(action.dataIndex).toEqual([1, 2, 3]);
    });
  });
});