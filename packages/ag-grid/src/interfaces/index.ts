export interface AgGridConfig {
  height?: string;
  width?: string;
  theme?: 'alpine' | 'balham' | 'material' | 'ag-theme-quartz';
  defaultColDef?: AgGridColDef;
  columnDefs?: AgGridColDef[];
  rowData?: any[];
  rowSelection?: 'single' | 'multiple';
  rowMultiSelectWithClick?: boolean;
  suppressRowClickSelection?: boolean;
  animateRows?: boolean;
  pagination?: boolean;
  paginationPageSize?: number;
  cacheBlockSize?: number;
  maxBlocksInCache?: number;
  rowModelType?: 'clientSide' | 'infinite' | 'viewport' | 'serverSide';
  enableRangeSelection?: boolean;
  enableFillHandle?: boolean;
  suppressCellSelection?: boolean;
  suppressHorizontalScroll?: boolean;
  suppressVerticalScroll?: boolean;
  localeText?: { [key: string]: string };
  rowBuffer?: number;
  rowHeight?: number;
  headerHeight?: number;
  floatingFiltersHeight?: number;
  groupHeaderHeight?: number;
  pivotHeaderHeight?: number;
  pivotGroupHeaderHeight?: number;
  sideBar?: boolean | AgGridSideBarDef;
  toolPanel?: boolean | AgGridToolPanelDef;
  statusBar?: boolean | AgGridStatusBarDef;
  context?: any;
  overlayLoadingTemplate?: string;
  overlayNoRowsTemplate?: string;
  components?: { [key: string]: any };
  frameworkComponents?: { [key: string]: any };
  getRowId?: (params: any) => string;
  isRowMaster?: (data: any) => boolean;
  isRowSelectable?: (rowNode: any) => boolean;
  isFullWidthRow?: (rowNode: any) => boolean;
  doesDataFlower?: (data: any) => boolean;
  getDataPath?: (data: any) => string[];
  getServerSideGroupLevelParams?: (params: any) => any;
  isServerSideGroup?: (data: any) => boolean;
  isServerSideGroupOpenByDefault?: (params: any) => boolean;
  getRowStyle?: (params: any) => any;
  getRowClass?: (params: any) => string | string[];
  rowClassRules?: { [key: string]: (params: any) => boolean };
  getContextMenuItems?: (params: any) => (string | { name: string; action: () => void })[];
  getMainMenuItems?: (params: any) => (string | { name: string; action: () => void })[];
  processCellForClipboard?: (params: any) => any;
  processHeaderForClipboard?: (params: any) => any;
  processGroupHeaderForClipboard?: (params: any) => any;
  processCellFromClipboard?: (params: any) => any;
  sendToClipboard?: (params: any) => void;
  onGridReady?: (params: AgGridEvent) => void;
  onRowClicked?: (params: AgGridEvent) => void;
  onSelectionChanged?: (params: AgGridEvent) => void;
  onCellValueChanged?: (params: AgGridEvent) => void;
  onCellClicked?: (params: AgGridEvent) => void;
  onCellDoubleClicked?: (params: AgGridEvent) => void;
  onCellContextMenu?: (params: AgGridEvent) => void;
  onCellFocused?: (params: AgGridEvent) => void;
  onCellEditingStarted?: (params: AgGridEvent) => void;
  onCellEditingStopped?: (params: AgGridEvent) => void;
  onFilterChanged?: (params: AgGridEvent) => void;
  onFilterModified?: (params: AgGridEvent) => void;
  onSortChanged?: (params: AgGridEvent) => void;
  onPaginationChanged?: (params: AgGridEvent) => void;
  onColumnResized?: (params: AgGridEvent) => void;
  onColumnMoved?: (params: AgGridEvent) => void;
  onColumnVisible?: (params: AgGridEvent) => void;
  onColumnPinned?: (params: AgGridEvent) => void;
  onColumnRowGroupChanged?: (params: AgGridEvent) => void;
  onColumnPivotChanged?: (params: AgGridEvent) => void;
  onColumnValueChanged?: (params: AgGridEvent) => void;
  onRowGroupOpened?: (params: AgGridEvent) => void;
  onVirtualRowRemoved?: (params: AgGridEvent) => void;
  onVirtualRowAdded?: (params: AgGridEvent) => void;
  onViewportChanged?: (params: AgGridEvent) => void;
  onBodyScroll?: (params: AgGridEvent) => void;
  onDragStarted?: (params: AgGridEvent) => void;
  onDragStopped?: (params: AgGridEvent) => void;
  onModelUpdated?: (params: AgGridEvent) => void;
  onRowDataChanged?: (params: AgGridEvent) => void;
  onRowDataUpdated?: (params: AgGridEvent) => void;
  onAsyncTransactionStarted?: (params: AgGridEvent) => void;
  onAsyncTransactionFinished?: (params: AgGridEvent) => void;
  onGridPreDestroyed?: (params: AgGridEvent) => void;
  onGridDestroyed?: (params: AgGridEvent) => void;
}

export interface AgGridColDef {
  field?: string;
  colId?: string;
  headerName?: string;
  headerTooltip?: string;
  headerClass?: string | string[] | ((params: any) => string | string[]);
  cellClass?: string | string[] | ((params: any) => string | string[]);
  cellStyle?: any | ((params: any) => any);
  cellRenderer?: string | ((params: any) => any) | { new(): AgGridCellRenderer };
  cellEditor?: string | ((params: any) => any) | { new(): AgGridCellEditor };
  cellEditorSelector?: (params: any) => any;
  cellEditorPopup?: boolean;
  cellEditorPopupPosition?: 'over' | 'under';
  editable?: boolean | ((params: any) => boolean);
  filter?: string | boolean | { new(): AgGridFilter } | ((params: any) => any);
  filterParams?: any;
  sortable?: boolean;
  sort?: 'asc' | 'desc' | null;
  sortIndex?: number;
  sortOrder?: 'asc' | 'desc';
  resizable?: boolean;
  suppressSizeToFit?: boolean;
  suppressMovable?: boolean;
  suppressNavigable?: boolean;
  suppressMenu?: boolean;
  suppressFilter?: boolean;
  suppressSorting?: boolean;
  suppressColumnsToolPanel?: boolean;
  suppressToolPanel?: boolean;
  minWidth?: number;
  maxWidth?: number;
  width?: number;
  flex?: number;
  initialWidth?: number;
  wrapHeaderText?: boolean;
  autoHeaderHeight?: boolean;
  headerComponent?: string | { new(): any };
  headerComponentParams?: any;
  checkboxSelection?: boolean | ((params: any) => boolean);
  headerCheckboxSelection?: boolean | ((params: any) => boolean);
  headerCheckboxSelectionFilteredOnly?: boolean;
  showRowGroup?: string | boolean;
  rowGroup?: boolean | string;
  rowGroupIndex?: number;
  pivot?: boolean;
  pivotIndex?: number;
  aggFunc?: string | string[] | ((params: any) => any);
  allowedAggFuncs?: string[];
  enableValue?: boolean;
  enableRowGroup?: boolean;
  enablePivot?: boolean;
  unSortIcon?: boolean;
  suppressFilterButton?: boolean;
  menuTabs?: string[];
  columnsToolPanel?: string | { new(): any };
  columnsToolPanelParams?: any;
  lockPosition?: boolean | 'left' | 'right';
  lockPinned?: boolean;
  lockVisible?: boolean;
  lockRowDrag?: boolean;
  hide?: boolean;
  suppressHeaderMenuButton?: boolean;
  suppressHeaderFilterButton?: boolean;
  suppressHeaderColumnButton?: boolean;
  suppressAggFuncInHeader?: boolean;
  valueGetter?: string | ((params: any) => any);
  valueSetter?: string | ((params: any) => boolean);
  valueFormatter?: string | ((params: any) => any);
  valueParser?: string | ((params: any) => any);
  keyCreator?: (params: any) => string;
  comparator?: (valueA: any, valueB: any, nodeA: any, nodeB: any, isInverted: boolean) => number;
  refData?: any;
  cellDataType?: string;
  filterValueGetter?: string | ((params: any) => any);
  getQuickFilterText?: (params: any) => string;
  tooltipField?: string;
  tooltipComponent?: string | { new(): any };
  tooltipComponentParams?: any;
  wrapText?: boolean;
  autoHeight?: boolean;
  headerValueGetter?: string | ((params: any) => any);
  suppressHeaderTooltip?: boolean;
  headerTooltipComponent?: string | { new(): any };
  headerTooltipComponentParams?: any;
  children?: AgGridColDef[];
  groupId?: string;
  marryChildren?: boolean;
  openByDefault?: boolean;
  headerGroupComponent?: string | { new(): any };
  headerGroupComponentParams?: any;
  customSortOrder?: (valueA: any, valueB: any, nodeA: any, nodeB: any, isInverted: boolean) => number;
  sortAscendingFirst?: boolean;
  suppressAggAtRootLevel?: boolean;
  aggFuncs?: { [key: string]: (params: any) => any };
  treeData?: boolean;
  rowDrag?: boolean | ((params: any) => boolean);
  rowDragText?: (params: any, dragItemCount: number) => string;
}

export interface AgGridSideBarDef {
  toolPanels?: (string | AgGridToolPanelDef)[];
  defaultToolPanel?: string;
  hiddenByDefault?: boolean;
  position?: 'left' | 'right';
}

export interface AgGridToolPanelDef {
  id: string;
  labelDefault: string;
  labelKey?: string;
  iconKey?: string;
  toolPanel: string | { new(): any };
  toolPanelParams?: any;
}

export interface AgGridStatusBarDef {
  statusPanels?: AgGridStatusPanelDef[];
}

export interface AgGridStatusPanelDef {
  key?: string;
  statusPanel: string | { new(): any };
  align?: 'left' | 'right' | 'center';
  statusPanelParams?: any;
}

export interface AgGridEvent {
  api?: AgGridApi;
  columnApi?: AgGridColumnApi;
  type: string;
  data?: any;
  node?: any;
  colDef?: AgGridColDef;
  oldValue?: any;
  newValue?: any;
  rowIndex?: number;
  rowPinned?: string;
  column?: any;
  columns?: any[];
  source?: string;
  finished?: boolean;
  rowData?: any[];
  rowDataUpdated?: any[];
  asyncTransaction?: any;
}

export interface AgGridApi {
  getModel(): any;
  getRenderedNodes(): any[];
  getRowCount(): number;
  getTopLevelRowCount(): number;
  getTopLevelRowDisplayedIndex(): number;
  getRowNode(id: string): any;
  getRowNodeAtIndex(index: number): any;
  getSelectedNodes(): any[];
  getSelectedRows(): any[];
  getBestRowNode(): any;
  getFocusedCell(): any;
  getCellRendererInstances(params?: any): any[];
  getCellEditorInstances(params?: any): any[];
  getFilterInstance(key: string): any;
  getFilterModel(): any;
  setFilterModel(model: any): void;
  destroyFilter(key: string): void;
  getSortModel(): any[];
  setSortModel(model: any[]): void;
  getColumnDefs(): AgGridColDef[];
  setColumnDefs(colDefs: AgGridColDef[]): void;
  getColumns(): any[];
  getAllColumns(): any[];
  getDisplayedColumns(): any[];
  getAllDisplayedColumns(): any[];
  getColumn(colKey: string | any): any;
  getColumnGroup(colKey: string | any): any;
  getColumnGroupHeader(): any;
  getPinnedTopRowCount(): number;
  getPinnedBottomRowCount(): number;
  setPinnedTopRowData(rowData: any[]): void;
  setPinnedBottomRowData(rowData: any[]): void;
  getPinnedTopRowData(): any[];
  getPinnedBottomRowData(): any[];
  showLoadingOverlay(): void;
  hideOverlay(): void;
  showNoRowsOverlay(): void;
  sizeColumnsToFit(params?: any): void;
  setColumnVisible(key: string | any, visible: boolean): void;
  setColumnsVisible(keys: (string | any)[], visible: boolean): void;
  setColumnPinned(key: string | any, pinned: 'left' | 'right' | null): void;
  setColumnsPinned(keys: (string | any)[], pinned: 'left' | 'right' | null): void;
  moveColumn(key: string | any, toIndex: number): void;
  moveColumnByIndex(fromIndex: number, toIndex: number): void;
  setRowData(rowData: any[]): void;
  getRowData(): any[];
  updateRowData(transaction: any): any;
  applyTransaction(transaction: any): any;
  applyTransactionAsync(transaction: any, callback?: () => void): void;
  flushAsyncTransactions(): void;
  addRenderedRowListener(eventName: string, rowIndex: number, callback: (event: any) => void): void;
  removeRenderedRowListener(eventName: string, rowIndex: number, callback: (event: any) => void): void;
  setRowHeight(rowNode: any, height: number): void;
  setRowHeightPercent(rowNode: any, percent: number): void;
  onRowHeightChanged(): void;
  resetRowHeights(): void;
  getRowStyle(rowNode: any): any;
  refreshCells(params?: any): void;
  flashCells(params?: any): void;
  redrawRows(params?: any): void;
  clearFocusedCell(): void;
  setFocusedCell(rowIndex: number | any, colKey: string | any, floating?: string, forceBrowserFocus?: boolean): void;
  startEditingCell(params: any): void;
  stopEditing(cancel?: boolean): void;
  getEditingCells(): any[];
  getCellRendererInstances(params?: any): any[];
  getCellEditorInstances(params?: any): any[];
  exportDataAsCsv(params?: any): string;
  exportDataAsExcel(params?: any): any;
  getSheetDataForExcel(params?: any): any;
  setQuickFilter(filter: string): void;
  getQuickFilter(): string;
  isQuickFilterPresent(): boolean;
  setFilterModel(model: any): void;
  getFilterModel(): any;
  destroyFilter(key: string): void;
  isAnyFilterPresent(): boolean;
  getSortModel(): any[];
  setSortModel(model: any[]): void;
  addEventListener(eventType: string, listener: (event: any) => void): void;
  removeEventListener(eventType: string, listener: (event: any) => void): void;
  destroy(): void;
  getColumnState(): any[];
  setColumnState(state: any[]): void;
  resetColumnState(): void;
  getFilterInstance(colKey: string): any;
  setGridOption(name: string, value: any): void;
  getGridOption(name: string): any;
  refreshHeader(): void;
  refreshCells(params?: any): void;
  getHorizontalScrollPosition(): number;
  setHorizontalScrollPosition(position: number): void;
  getVerticalScrollPosition(): number;
  setVerticalScrollPosition(position: number): void;
  ensureColumnVisible(key: string | any, position?: 'auto' | 'start' | 'middle' | 'end'): void;
  ensureIndexVisible(index: number, position?: 'auto' | 'start' | 'middle' | 'end'): void;
  forEachNode(callback: (node: any, index: number) => void, includeFooter?: boolean): void;
  forEachNodeAfterFilter(callback: (node: any, index: number) => void): void;
  forEachNodeAfterFilterAndSort(callback: (node: any, index: number) => void): void;
  forEachLeafNode(callback: (node: any, index: number) => void): void;
  expandAll(): void;
  collapseAll(): void;
  getGroupState(): any[];
  setGroupState(state: any[]): void;
  resetGroupState(): void;
  getPivotState(): any;
  setPivotState(state: any): void;
  setSideBarVisible(visible: boolean): void;
  isSideBarVisible(): boolean;
  openToolPanel(key: string): void;
  closeToolPanel(): void;
  getOpenedToolPanel(): string;
  showToolPanel(key: string): void;
  hideToolPanel(): void;
  isToolPanelShowing(): boolean;
  copySelectedRowsToClipboard(includeHeaders?: boolean): void;
  copySelectedRowsDown(): void;
  copySelectedRangeDown(): void;
  copySelectedRangeToClipboard(includeHeaders?: boolean): void;
  pasteFromClipboard(): void;
  getClipboardData(): any;
  setClipboardData(data: any): void;
  getSelectedRanges(): any[];
  addRenderedRowListener(eventName: string, rowIndex: number, callback: (event: any) => void): void;
  removeRenderedRowListener(eventName: string, rowIndex: number, callback: (event: any) => void): void;
}

export interface AgGridColumnApi {
  getAllColumns(): any[];
  getDisplayedColumns(): any[];
  getAllDisplayedColumns(): any[];
  getColumn(colKey: string | any): any;
  getColumnGroup(colKey: string | any): any;
  moveColumn(key: string | any, toIndex: number): void;
  moveColumnByIndex(fromIndex: number, toIndex: number): void;
  setColumnVisible(key: string | any, visible: boolean): void;
  setColumnsVisible(keys: (string | any)[], visible: boolean): void;
  setColumnPinned(key: string | any, pinned: 'left' | 'right' | null): void;
  setColumnsPinned(keys: (string | any)[], pinned: 'left' | 'right' | null): void;
  sizeColumnsToFit(params?: any): void;
  autoSizeColumn(key: string | any, skipHeader?: boolean): void;
  autoSizeAllColumns(skipHeader?: boolean): void;
  setColumnWidth(key: string | any, width: number): void;
  getColumnState(): any[];
  setColumnState(state: any[]): void;
  resetColumnState(): void;
  addEventListener(eventType: string, listener: (event: any) => void): void;
  removeEventListener(eventType: string, listener: (event: any) => void): void;
}

export interface AgGridRowData {
  [key: string]: any;
}

export interface AgGridCellRenderer {
  init(params: any): void;
  getGui(): HTMLElement;
  refresh(params: any): boolean;
  destroy?(): void;
}

export interface AgGridCellEditor {
  init(params: any): void;
  getGui(): HTMLElement;
  getValue(): any;
  isPopup?(): boolean;
  isCancelBeforeStart?(): boolean;
  isCancelAfterEnd?(): boolean;
  focusIn?(): void;
  focusOut?(): void;
  destroy?(): void;
}

export interface AgGridFilter {
  init(params: any): void;
  getGui(): HTMLElement;
  doesFilterPass(params: any): boolean;
  isFilterActive(): boolean;
  getModel(): any;
  setModel(model: any): void;
  getModelAsString(model: any): string;
  destroy?(): void;
}

export interface AgGridSortModel {
  colId: string;
  sort: 'asc' | 'desc';
  sortIndex?: number;
}

export interface AgGridFilterModel {
  [key: string]: any;
}

export interface AgGridSelectionModel {
  rowNodes?: any[];
  rowIndexes?: number[];
}

export interface AgGridRowModel {
  type: 'clientSide' | 'infinite' | 'viewport' | 'serverSide';
  getRowCount(): number;
  getTopLevelRowCount(): number;
  getTopLevelRowDisplayedIndex(): number;
  getRowNode(id: string): any;
  getRowNodeAtIndex(index: number): any;
  getSelectedNodes(): any[];
  getSelectedRows(): any[];
  getBestRowNode(): any;
}

export interface AgGridPaginationModel {
  pageSize: number;
  currentPage: number;
  totalPages: number;
  totalRows: number;
}

export interface AgGridGroupState {
  groupIds: string[];
  openGroups: string[];
}

export interface AgGridPivotState {
  pivotCols: string[];
  pivotMode: boolean;
}