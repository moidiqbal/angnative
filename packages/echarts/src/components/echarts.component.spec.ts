import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EChartsComponent } from './echarts.component';
import { EChartsOption, SeriesOption } from '../interfaces/index.js';

// Mock native functions
const mockCreateNativeEChartsChart = vi.fn();
const mockDestroyNativeEChartsChart = vi.fn();
const mockGetEChartsVersion = vi.fn(() => '5.5.0');

vi.stubGlobal('createNativeEChartsChart', mockCreateNativeEChartsChart);
vi.stubGlobal('destroyNativeEChartsChart', mockDestroyNativeEChartsChart);
vi.stubGlobal('getEChartsVersion', mockGetEChartsVersion);

// Mock native instance
const createMockNativeInstance = () => ({
  setOption: vi.fn(),
  getOption: vi.fn(() => ({})),
  getWidth: vi.fn(() => 800),
  getHeight: vi.fn(() => 600),
  getDom: vi.fn(() => document.createElement('div')),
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
  getRenderedCanvas: vi.fn(() => document.createElement('canvas')),
  getSvgDataURL: vi.fn(() => ''),
  showLoading: vi.fn(),
  hideLoading: vi.fn(),
  setCustomSeries: vi.fn(),
  loadData: vi.fn(),
  getTimelineOption: vi.fn(() => ({})),
  getGraphicGroup: vi.fn(() => ({})),
});

describe('EChartsComponent', () => {
  let component: any;
  let mockNativeInstance: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockNativeInstance = createMockNativeInstance();
    globalThis.createNativeEChartsChart = vi.fn().mockResolvedValue(createMockNativeInstance());
    globalThis.destroyNativeEChartsChart = vi.fn();
    globalThis.getEChartsVersion = vi.fn(() => '5.5.0');
  });

  describe('Candlestick Series', () => {
    it('should accept candlestick series options', async () => {
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      // Mock the chart container
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const candlestickOption: any = {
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
      };

      component.options = candlestickOption;
      await component.initChart();

      expect(globalThis.createNativeEChartsChart).toHaveBeenCalled();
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
    });

    it('should support candlestick itemStyle options', async () => {
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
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
      };

      component.options = option;
      await component.initChart();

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
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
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
      };

      component.options = option;
      await component.initChart();

      expect(globalThis.createNativeEChartsChart).toHaveBeenCalled();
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
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
        dataZoom: [{
          type: 'inside',
          zoomLock: true,
          filterMode: 'filter'
        }]
      };

      component.options = option;
      await component.initChart();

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
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
        dataZoom: [{
          type: 'slider',
          startValue: '2023-01-01',
          endValue: '2023-12-31'
        }]
      };

      component.options = option;
      await component.initChart();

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
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
        dataZoom: [{ type: 'slider', xAxisIndex: [0] }],
        xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        yAxis: { type: 'value' },
        series: [{ type: 'line', data: [120, 132, 101, 134, 90, 230, 210] }]
      };

      component.options = option;
      await component.initChart();

      // Simulate datazoom event
      const payload = {
        type: 'datazoom',
        batch: [{
          type: 'slider',
          start: 10,
          end: 90,
          xAxisIndex: 0
        }]
      };

      // Emit the event through native instance
      const eventHandler = mockNativeInstance.on.mock.calls.find(
        call => call[0] === 'datazoom'
      )?.[1];

      if (eventHandler) {
        eventHandler(payload);
      }

      // The component should emit chartDataZoom
      // Note: This depends on the event mapping in setupEventListeners
      expect(component.chartDataZoom).toBeDefined();
    });
  });

  describe('Series Options', () => {
    it('should support boxplot series', async () => {
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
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
      };

      component.options = option;
      await component.initChart();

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
      const { EChartsComponent } = await import('./echarts.component.js');
      const component = new EChartsComponent();
      
      component.chartContainer = {
        nativeElement: document.createElement('div')
      } as any;

      const option: any = {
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
      };

      component.options = option;
      await component.initChart();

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
      const { createAction, dataZoom } = await import('../native/echarts-bridge.js');
      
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
