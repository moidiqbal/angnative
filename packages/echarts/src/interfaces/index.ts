/**
 * ECharts Core Types
 *
 * Type definitions for ECharts native implementation.
 */

export interface EChartsConfig {
  /** Default renderer */
  renderer?: 'canvas' | 'svg';
  /** Default theme */
  theme?: string | object;
  /** Locale */
  locale?: string | object;
  /** Default options */
  defaultOption?: EChartsOption;
  /** Loading options */
  loadingOption?: LoadingOption;
}

export interface EChartsOption {
  /** Title */
  title?: TitleOption | TitleOption[];
  /** Legend */
  legend?: LegendOption | LegendOption[];
  /** Grid */
  grid?: GridOption | GridOption[];
  /** X Axis */
  xAxis?: AxisOption | AxisOption[];
  /** Y Axis */
  yAxis?: AxisOption | AxisOption[];
  /** Polar */
  polar?: PolarOption | PolarOption[];
  /** Radar */
  radar?: RadarOption | RadarOption[];
  /** Angle Axis */
  angleAxis?: AngleAxisOption;
  /** Radius Axis */
  radiusAxis?: RadiusAxisOption;
  /** Data Zoom */
  dataZoom?: DataZoomOption | DataZoomOption[];
  /** Visual Map */
  visualMap?: VisualMapOption | VisualMapOption[];
  /** Tooltip */
  tooltip?: TooltipOption;
  /** Axis Pointer */
  axisPointer?: AxisPointerOption;
  /** Toolbox */
  toolbox?: ToolboxOption;
  /** Brush */
  brush?: BrushOption;
  /** Geo */
  geo?: GeoOption;
  /** Parallel */
  parallel?: ParallelOption;
  /** Parallel Axis */
  parallelAxis?: ParallelAxisOption;
  /** Single Axis */
  singleAxis?: SingleAxisOption;
  /** Timeline */
  timeline?: TimelineOption;
  /** Graphic */
  graphic?: GraphicOption | GraphicOption[];
  /** Calendar */
  calendar?: CalendarOption;
  /** Dataset */
  dataset?: DatasetOption | DatasetOption[];
  /** Aria */
  aria?: AriaOption;
  /** Series */
  series?: SeriesOption | SeriesOption[];
  /** Color palette */
  color?: string[];
  /** Background color */
  backgroundColor?: string;
  /** Text style */
  textStyle?: TextStyleOption;
  /** Font family */
  fontFamily?: string;
  /** Font size */
  fontSize?: number;
  /** Font weight */
  fontWeight?: string | number;
  /** Font style */
  fontStyle?: string;
  /** Line height */
  lineHeight?: number;
  /** Animation */
  animation?: boolean;
  animationThreshold?: number;
  animationDuration?: number;
  animationEasing?: string;
  animationDelay?: number;
  animationDurationUpdate?: number;
  animationEasingUpdate?: string;
  animationDelayUpdate?: number;
  progressive?: number;
  progressiveThreshold?: number;
  blendMode?: string;
  hoverLayerThreshold?: number;
  useUTC?: boolean;
  /** Locale */
  locale?: string | object;
  /** Timezone */
  timezone?: string;
  /** Use dirty rect */
  useDirtyRect?: boolean;
  /** Renderer */
  renderer?: 'canvas' | 'svg';
  /** SSR */
  ssr?: boolean;
}

/** Title option */
export interface TitleOption {
  show?: boolean;
  text?: string;
  link?: string;
  target?: string;
  textStyle?: TextStyleOption;
  subtext?: string;
  sublink?: string;
  subtarget?: string;
  subtextStyle?: TextStyleOption;
  left?: string | number;
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  textAlign?: 'left' | 'center' | 'right';
  textBaseline?: 'top' | 'middle' | 'bottom';
  textVerticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number | number[];
  itemGap?: number;
  zlevel?: number;
  z?: number;
}

/** Legend option */
export interface LegendOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  left?: string | number;
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  orient?: 'horizontal' | 'vertical';
  align?: 'auto' | 'left' | 'right';
  padding?: number | number[];
  itemGap?: number;
  itemWidth?: number;
  itemHeight?: number;
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  formatter?: string | ((name: string) => string);
  selectedMode?: boolean | 'single' | 'multiple';
  inactiveColor?: string;
  selected?: Record<string, boolean>;
  tooltip?: TooltipOption;
  selectedMode?: boolean | 'single' | 'multiple';
  data?: LegendDataItem[];
  textStyle?: TextStyleOption;
  icon?: string;
  pageIconColor?: string;
  pageIconInactiveColor?: string;
  pageIconSize?: number;
  pageTextStyle?: TextStyleOption;
  animation?: boolean;
  animationDuration?: number;
  animationEasing?: string;
}

/** Legend data item */
export interface LegendDataItem {
  name?: string;
  icon?: string;
  textStyle?: TextStyleOption;
}

/** Grid option */
export interface GridOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  width?: string | number;
  height?: string | number;
  containLabel?: boolean;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

/** Axis option */
export interface AxisOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  gridIndex?: number;
  name?: string;
  nameLocation?: 'start' | 'middle' | 'end' | 'center';
  nameTextStyle?: TextStyleOption;
  nameGap?: number;
  nameRotate?: number;
  inverse?: boolean;
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
  minorTick?: MinorTickOption;
  minorSplitLine?: MinorSplitLineOption;
  type?: 'value' | 'category' | 'time' | 'log';
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
  minorTick?: MinorTickOption;
  minorSplitLine?: MinorSplitLineOption;
  data?: any[];
  categories?: string[];
  inverse?: boolean;
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
}

/** Axis line option */
export interface AxisLineOption {
  show?: boolean;
  onZero?: boolean;
  onZeroAxisIndex?: number;
  lineStyle?: LineStyleOption;
  symbol?: string | string[];
  symbolSize?: number | number[];
  symbolOffset?: number | number[];
}

/** Axis tick option */
export interface AxisTickOption {
  show?: boolean;
  alignWithLabel?: boolean;
  inside?: boolean;
  length?: number;
  lineStyle?: LineStyleOption;
}

/** Axis label option */
export interface AxisLabelOption {
  show?: boolean;
  inside?: boolean;
  rotate?: number;
  margin?: number;
  formatter?: string | ((value: any, index: number) => string);
  showMinLabel?: boolean;
  showMaxLabel?: boolean;
  hideOverlap?: boolean;
  interval?: 'auto' | number | Function;
  rotate?: number;
  margin?: number;
  fontSize?: number;
  fontStyle?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number | number[];
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
}

/** Axis pointer option */
export interface AxisPointerOption {
  show?: boolean;
  type?: 'line' | 'shadow' | 'cross';
  snap?: boolean;
  triggerTooltip?: boolean;
  value?: number | number[];
  status?: boolean | 'show' | 'hide';
  link?: { xAxisIndex?: number | number[]; yAxisIndex?: number | number[] }[];
  lineStyle?: LineStyleOption;
  shadowStyle?: AreaStyleOption;
  label?: LabelOption;
  handle?: HandleOption;
  zlevel?: number;
  z?: number;
}

/** Label option */
export interface LabelOption {
  show?: boolean;
  position?: string | number | number[];
  distance?: number;
  rotate?: number;
  offset?: number | number[];
  formatter?: string | ((params: any) => string);
  color?: string;
  fontStyle?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  align?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number | number[];
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  width?: number | string;
  height?: number | string;
  textBorderColor?: string;
  textBorderWidth?: number;
  textShadowColor?: string;
  textShadowBlur?: number;
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
}

/** Line style option */
export interface LineStyleOption {
  width?: number;
  type?: 'solid' | 'dashed' | 'dotted';
  color?: string;
  opacity?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

/** Area style option */
export interface AreaStyleOption {
  color?: string;
  opacity?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

/** Text style option */
export interface TextStyleOption {
  color?: string;
  fontStyle?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  align?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number | number[];
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  textBorderColor?: string;
  textBorderWidth?: number;
  textShadowColor?: string;
  textShadowBlur?: number;
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
  rich?: Record<string, TextStyleOption>;
}

/** Split line option */
export interface SplitLineOption {
  show?: boolean;
  interval?: 'auto' | number | Function;
  lineStyle?: LineStyleOption;
}

/** Split area option */
export interface SplitAreaOption {
  show?: boolean;
  interval?: 'auto' | number | Function;
  areaStyle?: AreaStyleOption;
}

/** Minor tick option */
export interface MinorTickOption {
  show?: boolean;
  splitNumber?: number;
  length?: number;
  lineStyle?: LineStyleOption;
}

/** Minor split line option */
export interface MinorSplitLineOption {
  show?: boolean;
  interval?: 'auto' | number | Function;
  lineStyle?: LineStyleOption;
}

/** Handle option */
export interface HandleOption {
  show?: boolean;
  icon?: string;
  size?: number;
  margin?: number;
  color?: string;
  throttle?: number;
}

/** Loading option */
export interface LoadingOption {
  show?: boolean;
  text?: string;
  color?: string;
  textColor?: string;
  fontSize?: number;
  fontStyle?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  maskColor?: string;
  showSpinner?: boolean;
  spinnerRadius?: number;
  lineWidth?: number;
}

/** Data zoom option */
export interface DataZoomOption {
  show?: boolean;
  type?: 'slider' | 'inside';
  xAxisIndex?: number | number[];
  yAxisIndex?: number | number[];
  radiusAxisIndex?: number | number[];
  angleAxisIndex?: number | number[];
  start?: number;
  end?: number;
  startValue?: number;
  endValue?: number;
  zoomLock?: boolean;
  throttle?: number;
  minSpan?: number;
  maxSpan?: number;
  minValueSpan?: number;
  maxValueSpan?: number;
  orient?: 'horizontal' | 'vertical';
  zoomOnMouseWheel?: boolean;
  moveOnMouseMove?: boolean;
  moveOnMouseWheel?: boolean;
  preventDefaultMouseMove?: boolean;
  filterMode?: 'filter' | 'weakFilter' | 'empty' | 'none';
}

/** Visual map option */
export interface VisualMapOption {
  show?: boolean;
  type?: 'continuous' | 'piecewise';
  dimension?: number | string;
  seriesIndex?: number | number[];
  min?: number;
  max?: number;
  inverse?: boolean;
  precision?: number;
  pieces?: VisualMapPiece[];
  categories?: string[];
  range?: number[];
  orient?: 'horizontal' | 'vertical';
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  itemWidth?: number;
  itemHeight?: number;
  itemGap?: number;
  textGap?: number;
  text?: string[];
  textStyle?: TextStyleOption;
  color?: string[];
  inRange?: VisualMapRangeOption;
  outOfRange?: VisualMapRangeOption;
  controller?: VisualMapControllerOption;
  selectedMode?: 'single' | 'multiple' | false;
  selected?: Record<string, boolean>;
  realtime?: boolean;
  hoverLink?: boolean;
  progress?: boolean;
  bindIndex?: number;
}

/** Visual map piece */
export interface VisualMapPiece {
  gt?: number;
  gte?: number;
  lt?: number;
  lte?: number;
  value?: number;
  color?: string;
  label?: string;
}

/** Visual map range option */
export interface VisualMapRangeOption {
  color?: string[];
  opacity?: number;
  symbol?: string;
  symbolSize?: number;
  borderColor?: string;
  borderWidth?: number;
}

/** Visual map controller option */
export interface VisualMapControllerOption {
  show?: boolean;
  position?: 'left' | 'right' | 'top' | 'bottom';
  itemWidth?: number;
  itemHeight?: number;
  itemGap?: number;
  color?: string[];
  outOfRange?: VisualMapRangeOption;
}

/** Tooltip option */
export interface TooltipOption {
  show?: boolean;
  trigger?: 'item' | 'axis' | 'none';
  triggerOn?: 'mousemove' | 'click' | 'none';
  alwaysShowContent?: boolean;
  showDelay?: number;
  hideDelay?: number;
  enterable?: boolean;
  position?: 'inside' | 'outside' | Function | number[];
  confine?: boolean;
  transitionDuration?: number;
  formatter?: string | ((params: any) => string);
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  padding?: number | number[];
  textStyle?: TextStyleOption;
  axisPointer?: AxisPointerOption;
  renderMode?: 'html' | 'richText';
  className?: string;
  showContent?: boolean;
  hideDelay?: number;
  enterable?: boolean;
  transitionDuration?: number;
  formatter?: string | ((params: any) => string);
}

/** Toolbox option */
export interface ToolboxOption {
  show?: boolean;
  orient?: 'horizontal' | 'vertical';
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  padding?: number | number[];
  itemGap?: number;
  itemSize?: number;
  showTitle?: boolean;
  iconStyle?: IconStyleOption;
  emphasis?: EmphasisOption;
  feature?: ToolboxFeatureOption;
  title?: Record<string, string>;
}

/** Icon style option */
export interface IconStyleOption {
  borderColor?: string;
  borderWidth?: number;
  color?: string;
  opacity?: number;
}

/** Emphasis option */
export interface EmphasisOption {
  iconStyle?: IconStyleOption;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shadowColor?: string;
}

/** Toolbox feature option */
export interface ToolboxFeatureOption {
  saveAsImage?: SaveAsImageFeatureOption;
  restore?: RestoreFeatureOption;
  dataView?: DataViewFeatureOption;
  dataZoom?: DataZoomFeatureOption;
  magicType?: MagicTypeFeatureOption;
  brush?: BrushFeatureOption;
}

/** Save as image feature option */
export interface SaveAsImageFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
  type?: 'png' | 'jpeg';
  name?: string;
  excludeComponents?: string[];
  pixelRatio?: number;
  backgroundColor?: string;
  connectedBackgroundColor?: string;
}

/** Restore feature option */
export interface RestoreFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
}

/** Data view feature option */
export interface DataViewFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
  lang?: string[];
  readOnly?: boolean;
  optionToContent?: Function;
  contentToOption?: Function;
}

/** Data zoom feature option */
export interface DataZoomFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
  filterMode?: 'filter' | 'empty' | 'weakFilter' | 'none';
  xAxisIndex?: number | number[];
  yAxisIndex?: number | number[];
}

/** Magic type feature option */
export interface MagicTypeFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
  type?: string[];
  option?: Record<string, any>;
}

/** Brush feature option */
export interface BrushFeatureOption {
  show?: boolean;
  icon?: string;
  title?: string;
  type?: string[];
  mode?: string[];
  transformable?: boolean;
  brushStyle?: BrushStyleOption;
  removeOnClick?: boolean;
  throttleType?: 'fixRate' | 'debounce';
  throttleDelay?: number;
  zlevel?: number;
  z?: number;
  brushType?: string[];
  brushMode?: 'single' | 'multiple';
  transformable?: boolean;
  brushStyle?: BrushStyleOption;
  removeOnClick?: boolean;
  throttleType?: 'fixRate' | 'debounce';
  throttleDelay?: number;
}

/** Brush style option */
export interface BrushStyleOption {
  color?: string;
  borderWidth?: number;
  borderColor?: string;
  borderRadius?: number;
  opacity?: number;
}

/** Brush option */
export interface BrushOption {
  toolbox?: ToolboxFeatureOption;
  brushLink?: string | number | number[];
  seriesIndex?: number | number[] | 'all';
  xAxisIndex?: number | number[];
  yAxisIndex?: number | number[];
  radiusAxisIndex?: number | number[];
  angleAxisIndex?: number | number[];
  brushType?: string[];
  brushMode?: 'single' | 'multiple';
  transformable?: boolean;
  brushStyle?: BrushStyleOption;
  removeOnClick?: boolean;
  throttleType?: 'fixRate' | 'debounce';
  throttleDelay?: number;
  zlevel?: number;
  z?: number;
}

/** Geo option */
export interface GeoOption {
  show?: boolean;
  map?: string;
  roam?: boolean | 'scale' | 'move';
  center?: number[];
  zoom?: number;
  scaleLimit?: number[];
  layoutCenter?: string[];
  layoutSize?: string | number;
  aspectScale?: number;
  silent?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  select?: SelectOption;
  blur?: BlurOption;
  regions?: GeoRegionOption[];
}

/** Geo region option */
export interface GeoRegionOption {
  name?: string;
  value?: number;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  select?: SelectOption;
  blur?: BlurOption;
}

/** Item style option */
export interface ItemStyleOption {
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  borderType?: string;
  opacity?: number;
  shadowBlur?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

/** Emphasis option */
export interface EmphasisOption {
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  focus?: 'none' | 'self' | 'series' | 'adjacency';
  blurScope?: 'series' | 'global' | 'coordinateSystem';
  scale?: boolean;
  scaleSize?: number;
  disabled?: boolean;
}

/** Select option */
export interface SelectOption {
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  disabled?: boolean;
}

/** Blur option */
export interface BlurOption {
  itemStyle?: ItemStyleOption;
  label?: LabelOption;
}

/** Series option */
export interface SeriesOption {
  type?: 'line' | 'bar' | 'pie' | 'scatter' | 'radar' | 'map' | 'graph' | 'gauge' | 'funnel' | 'parallel' | 'sankey' | 'treemap' | 'sunburst' | 'themeRiver' | 'custom' | 'pictorialBar' | 'heatmap' | 'boxplot' | 'candlestick' | 'effectScatter' | 'lines' | 'tree' | 'wordCloud';
  name?: string;
  coordinateSystem?: 'cartesian2d' | 'polar' | 'singleAxis' | 'geo' | 'calendar' | 'parallel' | 'tree' | 'graph';
  xAxisIndex?: number;
  yAxisIndex?: number;
  polarIndex?: number;
  geoIndex?: number;
  calendarIndex?: number;
  radarIndex?: number;
  singleAxisIndex?: number;
  legendHoverLink?: boolean;
  useUTC?: boolean;
  colorBy?: 'series' | 'data';
  layout?: 'horizontal' | 'vertical';
  clockwise?: boolean;
  startAngle?: number;
  minAngle?: number;
  minShowLabelAngle?: number;
  selectedMode?: boolean | 'single' | 'multiple';
  selectedOffset?: number;
  avoidLabelOverlap?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  select?: SelectOption;
  blur?: BlurOption;
  zlevel?: number;
  z?: number;
  silent?: boolean;
  animation?: boolean;
  animationThreshold?: number;
  animationDuration?: number;
  animationEasing?: string;
  animationDelay?: number;
  animationDurationUpdate?: number;
  animationEasingUpdate?: string;
  animationDelayUpdate?: number;
  datasetIndex?: number;
  encode?: any;
  data?: any[];
  markPoint?: MarkPointOption;
  markLine?: MarkLineOption;
  markArea?: MarkAreaOption;
  clip?: boolean;
  connectNulls?: boolean;
  step?: boolean | 'start' | 'middle' | 'end';
  showSymbol?: boolean;
  symbol?: string | string[];
  symbolSize?: number | number[] | Function;
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  showAllSymbol?: boolean;
  connectNulls?: boolean;
  sampling?: 'lttb' | 'average' | 'max' | 'min' | 'sum' | 'nearest' | Function;
  hoverAnimation?: boolean;
  legendHoverLink?: boolean;
  colorBy?: 'series' | 'data';
  layout?: 'horizontal' | 'vertical';
  clockwise?: boolean;
  startAngle?: number;
  minAngle?: number;
  minShowLabelAngle?: number;
  selectedMode?: boolean | 'single' | 'multiple';
  selectedOffset?: number;
  avoidLabelOverlap?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  select?: SelectOption;
  blur?: BlurOption;
}

/** Mark point option */
export interface MarkPointOption {
  silent?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  data?: MarkPointDataItem[];
  symbol?: string;
  symbolSize?: number | number[] | Function;
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  tooltip?: TooltipOption;
}

/** Mark point data item */
export interface MarkPointDataItem {
  name?: string;
  coord?: number[];
  value?: number | number[];
  symbol?: string;
  symbolSize?: number | number[];
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  tooltip?: TooltipOption;
}

/** Mark line option */
export interface MarkLineOption {
  silent?: boolean;
  label?: LabelOption;
  lineStyle?: LineStyleOption;
  emphasis?: EmphasisOption;
  data?: MarkLineDataItem[];
  symbol?: string | string[];
  symbolSize?: number | number[];
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  precision?: number;
  tooltip?: TooltipOption;
}

/** Mark line data item */
export interface MarkLineDataItem {
  name?: string;
  coord?: number[][];
  value?: number | number[];
  symbol?: string | string[];
  symbolSize?: number | number[];
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  label?: LabelOption;
  lineStyle?: LineStyleOption;
  emphasis?: EmphasisOption;
  tooltip?: TooltipOption;
}

/** Mark area option */
export interface MarkAreaOption {
  silent?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  data?: MarkAreaDataItem[];
  tooltip?: TooltipOption;
}

/** Mark area data item */
export interface MarkAreaDataItem {
  name?: string;
  coord?: number[][];
  value?: number | number[];
  itemStyle?: ItemStyleOption;
  emphasis?: EmphasisOption;
  label?: LabelOption;
  tooltip?: TooltipOption;
}

/** Dataset option */
export interface DatasetOption {
  source?: any[];
  dimensions?: (string | DatasetDimensionOption)[];
  sourceHeader?: boolean;
  fromDatasetIndex?: number;
  fromDatasetId?: string;
  fromTransformResult?: number;
  transform?: DatasetTransformOption[];
}

/** Dataset dimension option */
export interface DatasetDimensionOption {
  name?: string;
  type?: 'number' | 'string' | 'date' | 'ordinal' | 'time';
  displayName?: string;
}

/** Dataset transform option */
export interface DatasetTransformOption {
  type?: 'filter' | 'sort' | 'bucket' | 'custom';
  config?: any;
}

/** Aria option */
export interface AriaOption {
  enabled?: boolean;
  label?: AriaLabelOption;
  decal?: DecalOption;
}

/** Aria label option */
export interface AriaLabelOption {
  general?: AriaLabelGeneralOption;
  series?: AriaLabelSeriesOption;
}

/** Aria label general option */
export interface AriaLabelGeneralOption {
  withTitle?: boolean;
  withoutTitle?: boolean;
}

/** Aria label series option */
export interface AriaLabelSeriesOption {
  default?: string | Function;
  bar?: string | Function;
  line?: string | Function;
  pie?: string | Function;
  scatter?: string | Function;
  radar?: string | Function;
  treeMap?: string | Function;
  graph?: string | Function;
}

/** Decal option */
export interface DecalOption {
  show?: boolean;
  decals?: DecalItem[];
}

/** Decal item */
export interface DecalItem {
  color?: string;
  dashArrayX?: number[];
  dashArrayY?: number[];
  rotation?: number;
  symbol?: string;
  symbolSize?: number;
  symbolKeepAspect?: boolean;
  symbolOffset?: number[];
  symbolRotate?: number;
}

/** Calendar option */
export interface CalendarOption {
  zlevel?: number;
  z?: number;
  left?: string | number;
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  cellSize?: number | number[];
  orient?: 'horizontal' | 'vertical';
  range?: string | number | string[] | number[];
  itemStyle?: ItemStyleOption;
  splitLine?: SplitLineOption;
  yearLabel?: CalendarLabelOption;
  monthLabel?: CalendarLabelOption;
  dayLabel?: CalendarLabelOption;
}

/** Calendar label option */
export interface CalendarLabelOption {
  show?: boolean;
  position?: string;
  margin?: number;
  formatter?: string | Function;
  fontSize?: number;
  fontStyle?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  color?: string;
  textStyle?: TextStyleOption;
}

/** Radar option */
export interface RadarOption {
  zlevel?: number;
  z?: number;
  center?: string[];
  radius?: string | number;
  shape?: 'circle' | 'polygon';
  name?: RadarNameOption;
  indicator?: RadarIndicator[];
  splitNumber?: number;
  splitArea?: SplitAreaOption;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  splitLine?: SplitLineOption;
}

/** Radar name option */
export interface RadarNameOption {
  show?: boolean;
  formatter?: string | Function;
  textStyle?: TextStyleOption;
}

/** Radar indicator */
export interface RadarIndicator {
  name?: string;
  max?: number;
  min?: number;
  color?: string;
}

/** Angle axis option */
export interface AngleAxisOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  startAngle?: number;
  clockwise?: boolean;
  boundaryGap?: boolean;
  min?: number;
  max?: number;
  scale?: boolean;
  splitNumber?: number;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
  type?: 'value' | 'category' | 'time' | 'log';
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
}

/** Radius axis option */
export interface RadiusAxisOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  min?: number;
  max?: number;
  scale?: boolean;
  splitNumber?: number;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
  type?: 'value' | 'category' | 'time' | 'log';
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
}

/** Parallel option */
export interface ParallelOption {
  zlevel?: number;
  z?: number;
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  width?: string | number;
  height?: string | number;
  layout?: 'horizontal' | 'vertical';
  parallelAxisDefault?: ParallelAxisDefaultOption;
}

/** Parallel axis default option */
export interface ParallelAxisDefaultOption {
  type?: 'value' | 'category' | 'time' | 'log';
  dim?: number;
  name?: string;
  nameLocation?: string;
  nameTextStyle?: TextStyleOption;
  nameGap?: number;
  inverse?: boolean;
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
}

/** Parallel axis option */
export interface ParallelAxisOption {
  dim?: number;
  type?: 'value' | 'category' | 'time' | 'log';
  name?: string;
  nameLocation?: string;
  nameTextStyle?: TextStyleOption;
  nameGap?: number;
  inverse?: boolean;
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
}

/** Single axis option */
export interface SingleAxisOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  width?: string | number;
  height?: string | number;
  orient?: 'horizontal' | 'vertical';
  type?: 'value' | 'category' | 'time' | 'log';
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  axisLine?: AxisLineOption;
  axisTick?: AxisTickOption;
  axisLabel?: AxisLabelOption;
  axisPointer?: AxisPointerOption;
  splitLine?: SplitLineOption;
  splitArea?: SplitAreaOption;
  type?: 'value' | 'category' | 'time' | 'log';
  boundaryGap?: boolean | string[];
  min?: number | string | 'dataMin' | 'auto';
  max?: number | string | 'dataMax' | 'auto';
  scale?: boolean;
  splitNumber?: number;
  minInterval?: number;
  maxInterval?: number;
  interval?: number | 'auto';
  logBase?: number;
  silent?: boolean;
  triggerEvent?: boolean;
}

/** Timeline option */
export interface TimelineOption {
  show?: boolean;
  zlevel?: number;
  z?: number;
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  width?: string | number;
  height?: string | number;
  orient?: 'horizontal' | 'vertical';
  inverse?: boolean;
  label?: LabelOption;
  symbol?: string | string[];
  symbolSize?: number | number[];
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  lineStyle?: LineStyleOption;
  checkpointStyle?: CheckpointStyleOption;
  controlStyle?: ControlStyleOption;
  data?: TimelineDataItem[];
  autoPlay?: boolean;
  rewind?: boolean;
  loop?: boolean;
  playInterval?: number;
  currentIndex?: number;
}

/** Timeline data item */
export interface TimelineDataItem {
  value?: string | number;
  name?: string;
  symbol?: string | string[];
  symbolSize?: number | number[];
  symbolRotate?: number;
  symbolKeepAspect?: boolean;
  label?: LabelOption;
  itemStyle?: ItemStyleOption;
  checkPointStyle?: CheckpointStyleOption;
  emphasis?: EmphasisOption;
}

/** Checkpoint style option */
export interface CheckpointStyleOption {
  symbol?: string;
  symbolSize?: number;
  color?: string;
  borderWidth?: number;
  borderColor?: string;
}

/** Control style option */
export interface ControlStyleOption {
  show?: boolean;
  showPlayBtn?: boolean;
  showPrevBtn?: boolean;
  showNextBtn?: boolean;
  itemSize?: number;
  itemGap?: number;
  position?: 'left' | 'right' | 'top' | 'bottom';
  color?: string;
  borderColor?: string;
  borderWidth?: number;
}

/** Graphic option */
export interface GraphicOption {
  type?: 'group' | 'image' | 'text' | 'circle' | 'sector' | 'ring' | 'polygon' | 'polyline' | 'rect' | 'line' | 'bezierCurve' | 'arc' | 'compoundPath' | 'linearGradient' | 'radialGradient' | 'pattern';
  id?: string;
  zlevel?: number;
  z?: number;
  left?: string | number;
  right?: string | number;
  top?: string | number;
  bottom?: string | number;
  bounding?: 'all' | 'content' | 'none';
  position?: number[];
  rotation?: number;
  scale?: number[];
  origin?: number[];
  silent?: boolean;
  invisible?: boolean;
  draggable?: boolean;
  progressive?: boolean;
  cursor?: string;
  clipPath?: GraphicOption;
  style?: GraphicStyleOption;
  shape?: any;
  children?: GraphicOption[];
  keyframeAnimation?: GraphicKeyframeAnimationOption[];
}

/** Graphic style option */
export interface GraphicStyleOption {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  r?: number;
  r0?: number;
  cx?: number;
  cy?: number;
  startAngle?: number;
  endAngle?: number;
  clockwise?: boolean;
  points?: number[][];
  smooth?: boolean;
  smoothConstraint?: boolean | number[];
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cpx1?: number;
  cpy1?: number;
  cpx2?: number;
  cpy2?: number;
  fill?: string;
  stroke?: string;
  lineWidth?: number;
  lineDash?: number[];
  lineDashOffset?: number;
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
  miterLimit?: number;
  shadowBlur?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  opacity?: number;
  text?: string;
  textFont?: string;
  textAlign?: 'left' | 'center' | 'right';
  textVerticalAlign?: 'top' | 'middle' | 'bottom';
  textDistance?: number;
  textOverflow?: 'ellipsis' | 'clip';
  textWrap?: boolean;
  textMaxWidth?: number;
  textLineHeight?: number;
  textBackgroundColor?: string;
  textPadding?: number | number[];
  textBorderColor?: string;
  textBorderWidth?: number;
  textShadowColor?: string;
  textShadowBlur?: number;
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
}

/** Graphic keyframe animation option */
export interface GraphicKeyframeAnimationOption {
  duration?: number;
  delay?: number;
  easing?: string;
  loop?: boolean;
  keyframes?: GraphicKeyframeOption[];
  onframe?: Function;
}

/** Graphic keyframe option */
export interface GraphicKeyframeOption {
  percent?: number;
  easing?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  r?: number;
  r0?: number;
  cx?: number;
  cy?: number;
  startAngle?: number;
  endAngle?: number;
  clockwise?: boolean;
  points?: number[][];
  smooth?: boolean;
  smoothConstraint?: boolean | number[];
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cpx1?: number;
  cpy1?: number;
  cpx2?: number;
  cpy2?: number;
  fill?: string;
  stroke?: string;
  lineWidth?: number;
  lineDash?: number[];
  lineDashOffset?: number;
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
  miterLimit?: number;
  shadowBlur?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  opacity?: number;
  text?: string;
  textFont?: string;
  textAlign?: 'left' | 'center' | 'right';
  textVerticalAlign?: 'top' | 'middle' | 'bottom';
  textDistance?: number;
  textOverflow?: 'ellipsis' | 'clip';
  textWrap?: boolean;
  textMaxWidth?: number;
  textLineHeight?: number;
  textBackgroundColor?: string;
  textPadding?: number | number[];
  textBorderColor?: string;
  textBorderWidth?: number;
  textShadowColor?: string;
  textShadowBlur?: number;
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
  style?: any;
}

/** ECharts instance */
export interface EChartsInstance {
  /** Set option */
  setOption(option: EChartsOption, notMerge?: boolean, lazyUpdate?: boolean): void;
  /** Get option */
  getOption(): EChartsOption;
  /** Get width */
  getWidth(): number;
  /** Get height */
  getHeight(): number;
  /** Get dom */
  getDom(): HTMLDivElement;
  /** Get zr */
  getZr(): any;
  /** Resize */
  resize(opts?: { width?: number; height?: number; silent?: boolean }): void;
  /** Dispatch action */
  dispatchAction(action: any): void;
  /** Convert from pixel */
  convertFromPixel(finder: any, value: any): any;
  /** Convert to pixel */
  convertToPixel(finder: any, value: any): any;
  /** Contains point */
  containPixel(finder: any, value: any): boolean;
  /** Get data URL */
  getDataURL(opts?: { type?: string; pixelRatio?: number; backgroundColor?: string }): string;
  /** Get connected data URL */
  getConnectedDataURL(opts?: { type?: string; pixelRatio?: number; backgroundColor?: string }): string;
  /** Append data */
  appendData(params: { seriesIndex: number; data: any[] }): void;
  /** Clear */
  clear(): void;
  /** Dispose */
  dispose(): void;
  /** Is disposed */
  isDisposed(): boolean;
  /** Get model */
  getModel(): any;
  /** Get coordinate system */
  getCoordinateSystems(): any[];
  /** Get chart by id */
  getChartById(id: string): any;
  /** Update locale */
  updateLocale(locale: string): void;
}

/** ECharts initialization options */
export interface EChartsInitOptions {
  renderer?: 'canvas' | 'svg';
  devicePixelRatio?: number;
  width?: number | string;
  height?: number | string;
  locale?: string | object;
  localeData?: object;
  useDirtyRect?: boolean;
  useCoarsePointer?: boolean;
  pointerSize?: number;
  localeData?: object;
  useCoarsePointer?: boolean;
  pointerSize?: number;
}

/** ECharts connect options */
export interface EChartsConnectOptions {
  hosts: string[];
}