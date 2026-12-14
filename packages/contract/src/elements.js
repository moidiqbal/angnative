/**
 * elements.ts — AngNative element contracts.
 *
 * Canonical element set (spec §8, `na-` prefix per identity D-9 / spec D9).
 * Every element has a contract: tag name, Rust NodeType, default styles,
 * allowed children, and the capabilities it declares.
 *
 * Contracts are consumed by:
 *   - @angnative/core renderer (validate + create nodes)
 *   - @angnative/common (built-in primitive implementations)
 *   - the shared conformance suite (semantics per element)
 *   - Rust host-view (ViewFactory trait mapping)
 */
import { validateStyleMap } from './style';
/** Canonical element tags — `na-` prefix (identity D-9). */
export const ELEMENT_TAGS = {
    view: 'na-view',
    text: 'na-text',
    image: 'na-image',
    scrollView: 'na-scroll-view',
    list: 'na-list',
    textInput: 'na-text-input',
    pressable: 'na-pressable',
    switch: 'na-switch',
    activityIndicator: 'na-activity-indicator',
    candlestick: 'na-candlestick',
    dataGrid: 'na-data-grid',
    chart: 'na-chart',
    calendar: 'na-calendar',
    richText: 'na-rich-text',
    card: 'na-card',
    slot: 'na-slot',
    // Navigation elements
    stackNavigator: 'na-stack-navigator',
    tabNavigator: 'na-tab-navigator',
    screen: 'na-screen',
    tabBar: 'na-tab-bar',
    tabItem: 'na-tab-item',
    // Angular Material elements (native reimplementations)
    matButton: 'na-mat-button',
    matCard: 'na-mat-card',
    matCardHeader: 'na-mat-card-header',
    matCardTitle: 'na-mat-card-title',
    matCardSubtitle: 'na-mat-card-subtitle',
    matCardContent: 'na-mat-card-content',
    matCardActions: 'na-mat-card-actions',
    matCardFooter: 'na-mat-card-footer',
    matInput: 'na-mat-input',
    matFormField: 'na-mat-form-field',
    matLabel: 'na-mat-label',
    matHint: 'na-mat-hint',
    matError: 'na-mat-error',
    matIcon: 'na-mat-icon',
    matCheckbox: 'na-mat-checkbox',
    matRadioGroup: 'na-mat-radio-group',
    matRadioButton: 'na-mat-radio-button',
    matSelect: 'na-mat-select',
    matOption: 'na-mat-option',
    matTabs: 'na-mat-tabs',
    matTabGroup: 'na-mat-tab-group',
    matTab: 'na-mat-tab',
    matTabLabel: 'na-mat-tab-label',
    matToolbar: 'na-mat-toolbar',
    matToolbarRow: 'na-mat-toolbar-row',
    matSidenavContainer: 'na-mat-sidenav-container',
    matSidenav: 'na-mat-sidenav',
    matSidenavContent: 'na-mat-sidenav-content',
    matList: 'na-mat-list',
    matListItem: 'na-mat-list-item',
    matDivider: 'na-mat-divider',
    matProgressSpinner: 'na-mat-progress-spinner',
    matProgressBar: 'na-mat-progress-bar',
    matSlider: 'na-mat-slider',
    matSlideToggle: 'na-mat-slide-toggle',
    matMenu: 'na-mat-menu',
    matMenuTrigger: 'na-mat-menu-trigger',
    matMenuItem: 'na-mat-menu-item',
    matDatepicker: 'na-mat-datepicker',
    matDatepickerInput: 'na-mat-datepicker-input',
    matDatepickerToggle: 'na-mat-datepicker-toggle',
    matAutocomplete: 'na-mat-autocomplete',
    matAutocompleteTrigger: 'na-mat-autocomplete-trigger',
    matChip: 'na-mat-chip',
    matChipList: 'na-mat-chip-list',
    matExpansionPanel: 'na-mat-expansion-panel',
    matExpansionPanelHeader: 'na-mat-expansion-panel-header',
    matExpansionPanelTitle: 'na-mat-expansion-panel-title',
    matExpansionPanelDescription: 'na-mat-expansion-panel-description',
    matStepper: 'na-mat-stepper',
    matStep: 'na-mat-step',
    matPaginator: 'na-mat-paginator',
    matSort: 'na-mat-sort',
    matSortHeader: 'na-mat-sort-header',
    matTable: 'na-mat-table',
    matTableContainer: 'na-mat-table-container',
    matRow: 'na-mat-row',
    matCell: 'na-mat-cell',
    matHeaderRow: 'na-mat-header-row',
    matHeaderCell: 'na-mat-header-cell',
    matColumnDef: 'na-mat-column-def',
    matSnackBar: 'na-mat-snack-bar',
    matSnackBarContainer: 'na-mat-snack-bar-container',
    matTooltip: 'na-mat-tooltip',
    // PrimeNG elements (native reimplementations)
    pButton: 'na-p-button',
    pInputText: 'na-p-inputtext',
    pInputTextarea: 'na-p-inputtextarea',
    pPassword: 'na-p-password',
    pCheckbox: 'na-p-checkbox',
    pRadioButton: 'na-p-radiobutton',
    pSelectButton: 'na-p-selectbutton',
    pDropdown: 'na-p-dropdown',
    pMultiSelect: 'na-p-multiselect',
    pAutoComplete: 'na-p-autocomplete',
    pCalendar: 'na-p-calendar',
    pDatePicker: 'na-p-datepicker',
    pInputNumber: 'na-p-inputnumber',
    pInputMask: 'na-p-inputmask',
    pSlider: 'na-p-slider',
    pRating: 'na-p-rating',
    pColorPicker: 'na-p-colorpicker',
    pToggleButton: 'na-p-togglebutton',
    pTriStateCheckbox: 'na-p-tristatecheckbox',
    pListbox: 'na-p-listbox',
    pChips: 'na-p-chips',
    pTreeSelect: 'na-p-treeselect',
    pEditor: 'na-p-editor',
    pTable: 'na-p-table',
    pColumn: 'na-p-column',
    pRow: 'na-p-row',
    pRowExpansion: 'na-p-rowexpansion',
    pDataView: 'na-p-dataview',
    pDataViewLayoutOptions: 'na-p-dataviewlayoutoptions',
    pDataViewGrid: 'na-p-dataviewgrid',
    pDataViewList: 'na-p-dataviewlist',
    pTree: 'na-p-tree',
    pTreeNode: 'na-p-treenode',
    pTreeTable: 'na-p-treetable',
    pOrderList: 'na-p-orderlist',
    pPickList: 'na-p-picklist',
    pCarousel: 'na-p-carousel',
    pGalleria: 'na-p-galleria',
    pDialog: 'na-p-dialog',
    pSidebar: 'na-p-sidebar',
    pOverlayPanel: 'na-p-overlaypanel',
    pTooltip: 'na-p-tooltip',
    pToast: 'na-p-toast',
    pMessage: 'na-p-message',
    pMessages: 'na-p-messages',
    pProgressBar: 'na-p-progressbar',
    pProgressSpinner: 'na-p-progressspinner',
    pSkeleton: 'na-p-skeleton',
    pBlockUI: 'na-p-blockui',
    pCard: 'na-p-card',
    pDivider: 'na-p-divider',
    pFieldset: 'na-p-fieldset',
    pPanel: 'na-p-panel',
    pSplitter: 'na-p-splitter',
    pSplitterPanel: 'na-p-splitterpanel',
    pScrollPanel: 'na-p-scrollpanel',
    pTabView: 'na-p-tabview',
    pTabPanel: 'na-p-tabpanel',
    pAccordion: 'na-p-accordion',
    pAccordionTab: 'na-p-accordiontab',
    pMenu: 'na-p-menu',
    pMenuitem: 'na-p-menuitem',
    pTieredMenu: 'na-p-tieredmenu',
    pSlideMenu: 'na-p-slidemenu',
    pSteps: 'na-p-steps',
    pBreadcrumb: 'na-p-breadcrumb',
    pMenuBar: 'na-p-menubar',
    pTabMenu: 'na-p-tabmenu',
    pContextMenu: 'na-p-contextmenu',
    pDock: 'na-p-dock',
    pMegaMenu: 'na-p-megamenu',
    pPanelMenu: 'na-p-panelmenu',
    pChart: 'na-p-chart',
    pGMap: 'na-p-gmap',
    pSignature: 'na-p-signature',
    pFileUpload: 'na-p-fileupload',
    pTerminal: 'na-p-terminal',
    pPrint: 'na-p-print',
    pQrCode: 'na-p-qrcode',
    pCaptcha: 'na-p-captcha',
    pKnob: 'na-p-knob',
    pInputSwitch: 'na-p-inputswitch',
    pBadge: 'na-p-badge',
    pTag: 'na-p-tag',
    pAvatar: 'na-p-avatar',
    pAvatarGroup: 'na-p-avatargroup',
    pChip: 'na-p-chip',
    pScrollTop: 'na-p-scrolltop',
    pAnimateOnScroll: 'na-p-animateonscroll',
    pRipple: 'na-p-ripple',
    pFocusTrap: 'na-p-focustrap',
    pAutoFocus: 'na-p-autofocus',
    // NG-ZORRO elements (native reimplementations)
    nzButton: 'na-nz-button',
    nzButtonGroup: 'na-nz-button-group',
    nzIcon: 'na-nz-icon',
    nzDropDown: 'na-nz-dropdown',
    nzDropDownButton: 'na-nz-dropdown-button',
    nzMenu: 'na-nz-menu',
    nzMenuItem: 'na-nz-menu-item',
    nzSubMenu: 'na-nz-sub-menu',
    nzDivider: 'na-nz-divider',
    nzLayout: 'na-nz-layout',
    nzHeader: 'na-nz-header',
    nzContent: 'na-nz-content',
    nzSider: 'na-nz-sider',
    nzFooter: 'na-nz-footer',
    nzGrid: 'na-nz-grid',
    nzRow: 'na-nz-row',
    nzCol: 'na-nz-col',
    nzSpace: 'na-nz-space',
    nzTypography: 'na-nz-typography',
    nzTitle: 'na-nz-title',
    nzParagraph: 'na-nz-paragraph',
    nzText: 'na-nz-text',
    nzLink: 'na-nz-link',
    nzBreadCrumb: 'na-nz-breadcrumb',
    nzBreadcrumbItem: 'na-nz-breadcrumb-item',
    nzBreadcrumbSeparator: 'na-nz-breadcrumb-separator',
    nzPagination: 'na-nz-pagination',
    nzPageHeader: 'na-nz-page-header',
    nzPageHeaderAvatar: 'na-nz-page-header-avatar',
    nzPageHeaderTitle: 'na-nz-page-header-title',
    nzPageHeaderSubtitle: 'na-nz-page-header-subtitle',
    nzPageHeaderContent: 'na-nz-page-header-content',
    nzPageHeaderTags: 'na-nz-page-header-tags',
    nzPageHeaderExtra: 'na-nz-page-header-extra',
    nzPageHeaderBack: 'na-nz-page-header-back',
    nzPageHeaderFooter: 'na-nz-page-header-footer',
    nzSteps: 'na-nz-steps',
    nzStep: 'na-nz-step',
    nzProgress: 'na-nz-progress',
    nzSpin: 'na-nz-spin',
    nzAlert: 'na-nz-alert',
    nzMessage: 'na-nz-message',
    nzNotification: 'na-nz-notification',
    nzBadge: 'na-nz-badge',
    nzTag: 'na-nz-tag',
    nzAvatar: 'na-nz-avatar',
    nzAvatarList: 'na-nz-avatar-list',
    nzCard: 'na-nz-card',
    nzCardMeta: 'na-nz-card-meta',
    nzCardGrid: 'na-nz-card-grid',
    nzCarousel: 'na-nz-carousel',
    nzCollapse: 'na-nz-collapse',
    nzCollapsePanel: 'na-nz-collapse-panel',
    nzDescriptions: 'na-nz-descriptions',
    nzDescriptionsItem: 'na-nz-descriptions-item',
    nzEmpty: 'na-nz-empty',
    nzList: 'na-nz-list',
    nzListItem: 'na-nz-list-item',
    nzListItemMeta: 'na-nz-list-item-meta',
    nzTable: 'na-nz-table',
    nzColumnGroup: 'na-nz-column-group',
    nzColumn: 'na-nz-column',
    nzTh: 'na-nz-th',
    nzTd: 'na-nz-td',
    nzTr: 'na-nz-tr',
    nzThead: 'na-nz-thead',
    nzTbody: 'na-nz-tbody',
    nzExpandableRow: 'na-nz-expandable-row',
    nzSelection: 'na-nz-selection',
    nzRadio: 'na-nz-radio',
    nzRadioGroup: 'na-nz-radio-group',
    nzCheckbox: 'na-nz-checkbox',
    nzCheckboxGroup: 'na-nz-checkbox-group',
    nzSwitch: 'na-nz-switch',
    nzSlider: 'na-nz-slider',
    nzRate: 'na-nz-rate',
    nzInput: 'na-nz-input',
    nzInputGroup: 'na-nz-input-group',
    nzTextArea: 'na-nz-textarea',
    nzSelect: 'na-nz-select',
    nzOption: 'na-nz-option',
    nzOptGroup: 'na-nz-optgroup',
    nzAutoComplete: 'na-nz-autocomplete',
    nzDatePicker: 'na-nz-date-picker',
    nzRangePicker: 'na-nz-range-picker',
    nzTimePicker: 'na-nz-time-picker',
    nzMonthPicker: 'na-nz-month-picker',
    nzYearPicker: 'na-nz-year-picker',
    nzWeekPicker: 'na-nz-week-picker',
    nzQuarterPicker: 'na-nz-quarter-picker',
    nzCascader: 'na-nz-cascader',
    nzTransfer: 'na-nz-transfer',
    nzTreeSelect: 'na-nz-tree-select',
    nzMention: 'na-nz-mention',
    nzUpload: 'na-nz-upload',
    nzForm: 'na-nz-form',
    nzFormItem: 'na-nz-form-item',
    nzFormLabel: 'na-nz-form-label',
    nzFormControl: 'na-nz-form-control',
    nzFormRequireIcon: 'na-nz-form-require-icon',
    nzFormExplain: 'na-nz-form-explain',
    nzFormExtra: 'na-nz-form-extra',
    nzValidateStatus: 'na-nz-validate-status',
    nzModal: 'na-nz-modal',
    nzDrawer: 'na-nz-drawer',
    nzPopconfirm: 'na-nz-popconfirm',
    nzPopover: 'na-nz-popover',
    nzTooltip: 'na-nz-tooltip',
    nzTabs: 'na-nz-tabs',
    nzTabSet: 'na-nz-tab-set',
    nzTab: 'na-nz-tab',
    nzTour: 'na-nz-tour',
    nzTourStep: 'na-nz-tour-step',
    nzTimeline: 'na-nz-timeline',
    nzTimelineItem: 'na-nz-timeline-item',
    nzBackTop: 'na-nz-back-top',
    nzAffix: 'na-nz-affix',
    nzAnchor: 'na-nz-anchor',
    nzAnchorLink: 'na-nz-anchor-link',
    nzResult: 'na-nz-result',
    nzSkeleton: 'na-nz-skeleton',
    nzStatistic: 'na-nz-statistic',
    nzCountdown: 'na-nz-countdown',
    nzWaterMark: 'na-nz-watermark',
    nzSegmented: 'na-nz-segmented',
    nzColorPicker: 'na-nz-color-picker',
    nzQRCode: 'na-nz-qrcode',
};
/**
 * Contract-level accessibility attributes. These are wire property keys, not
 * TalkBack/VoiceOver behaviour — no device accessibility claim is made.
 */
export const ACCESSIBILITY_ATTRIBUTES = {
    label: 'attr:aria-label',
    role: 'attr:role',
    hint: 'attr:hint',
    liveRegion: 'attr:aria-live',
    disabled: 'attr:aria-disabled',
    checked: 'attr:aria-checked',
    expanded: 'attr:aria-expanded',
    selected: 'attr:aria-selected',
    focusable: 'attr:focusable',
    removable: 'attr:aria-removable',
    pressed: 'attr:aria-pressed',
    modal: 'attr:aria-modal',
};
/* ---------- shared style presets ---------- */
const VIEW_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    flexDirection: 'column',
};
const TEXT_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    fontSize: '16px',
    color: 'black',
};
const BUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
    borderWidth: '1px',
    borderColor: '#cccccc',
};
const SCROLL_DEFAULTS = {
    width: 'auto',
    height: 'auto',
};
const LIST_DEFAULTS = {
    width: 'auto',
    height: 'auto',
};
const INPUT_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    fontSize: '16px',
    color: 'black',
    borderWidth: '1px',
    borderColor: '#cccccc',
    borderRadius: '4px',
    padding: '8px',
};
const PRESSABLE_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
};
const SWITCH_DEFAULTS = {
    width: '44px',
    height: '24px',
};
const ACTIVITY_DEFAULTS = {
    width: '36px',
    height: '36px',
};
const CANDLESTICK_DEFAULTS = {
    width: '320px',
    height: '220px',
};
const CHART_DEFAULTS = {
    width: '320px',
    height: '220px',
};
const CALENDAR_DEFAULTS = {
    width: '320px',
    height: '320px',
};
const CARD_DEFAULTS = {
    width: '320px',
    height: '160px',
    padding: '16px',
};
const RICH_TEXT_DEFAULTS = {
    width: '320px',
    height: '220px',
};
const DATA_GRID_DEFAULTS = {
    width: '320px',
    height: '240px',
};
const SLOT_DEFAULTS = {
    width: 'auto',
    height: 'auto',
};
const STACK_NAVIGATOR_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    flexDirection: 'column',
};
const TAB_NAVIGATOR_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    flexDirection: 'column',
};
const SCREEN_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    flexDirection: 'column',
};
const TAB_BAR_DEFAULTS = {
    width: 'auto',
    height: '56px',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
};
const TAB_ITEM_DEFAULTS = {
    width: 'auto',
    height: 'auto',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px',
};
/* ---------- Material style presets ---------- */
const MAT_BUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    padding: '0 16px',
    minHeight: '36px',
    fontSize: '14px',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.02857em',
};
const MAT_CARD_DEFAULTS = {
    ...VIEW_DEFAULTS,
    width: '320px',
    height: '160px',
    padding: '0',
    borderRadius: '4px',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
};
const MAT_CARD_HEADER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: '16px',
};
const MAT_CARD_TITLE_DEFAULTS = {
    fontSize: '20px',
    fontWeight: '500',
    color: 'rgba(0,0,0,0.87)',
};
const MAT_CARD_SUBTITLE_DEFAULTS = {
    fontSize: '14px',
    color: 'rgba(0,0,0,0.6)',
    marginTop: '4px',
};
const MAT_CARD_CONTENT_DEFAULTS = {
    padding: '16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.87)',
};
const MAT_CARD_ACTIONS_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: '8px',
    margin: '8px',
};
const MAT_CARD_FOOTER_DEFAULTS = {
    padding: '16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.6)',
    borderTop: '1px solid rgba(0,0,0,0.12)',
};
const MAT_FORM_FIELD_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
    width: '100%',
};
const MAT_INPUT_DEFAULTS = {
    width: '100%',
    height: '48px',
    fontSize: '16px',
    color: 'rgba(0,0,0,0.87)',
    backgroundColor: 'transparent',
    border: 'none',
    outline: 'none',
    padding: '0',
};
const MAT_LABEL_DEFAULTS = {
    fontSize: '14px',
    color: 'rgba(0,0,0,0.6)',
    marginBottom: '4px',
};
const MAT_HINT_DEFAULTS = {
    fontSize: '12px',
    color: 'rgba(0,0,0,0.38)',
    marginTop: '4px',
};
const MAT_ERROR_DEFAULTS = {
    fontSize: '12px',
    color: '#f44336',
    marginTop: '4px',
};
const MAT_ICON_DEFAULTS = {
    width: '24px',
    height: '24px',
    fontSize: '24px',
    color: 'rgba(0,0,0,0.54)',
};
const MAT_CHECKBOX_DEFAULTS = {
    width: '18px',
    height: '18px',
    borderRadius: '2px',
    border: '2px solid rgba(0,0,0,0.54)',
};
const MAT_RADIO_GROUP_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
    gap: '8px',
};
const MAT_RADIO_BUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    gap: '8px',
};
const MAT_SELECT_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: '48px',
    padding: '0 16px',
    borderRadius: '4px',
    borderWidth: '1px',
    borderColor: 'rgba(0,0,0,0.23)',
    backgroundColor: 'white',
};
const MAT_OPTION_DEFAULTS = {
    minHeight: '48px',
    padding: '0 16px',
    fontSize: '16px',
    color: 'rgba(0,0,0,0.87)',
};
const MAT_TABS_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_TAB_GROUP_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_TAB_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_TAB_LABEL_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '48px',
    padding: '0 24px',
    fontSize: '14px',
    fontWeight: '500',
    color: 'rgba(0,0,0,0.87)',
    textTransform: 'uppercase',
    letterSpacing: '0.02857em',
};
const MAT_TOOLBAR_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    height: '64px',
    padding: '0 16px',
    backgroundColor: '#3f51b5',
    color: 'white',
};
const MAT_TOOLBAR_ROW_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
};
const MAT_SIDENAV_CONTAINER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    width: '100%',
    height: '100%',
};
const MAT_SIDENAV_DEFAULTS = {
    width: '280px',
    height: '100%',
    backgroundColor: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
};
const MAT_SIDENAV_CONTENT_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flex: '1',
    overflow: 'auto',
};
const MAT_LIST_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_LIST_ITEM_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: '48px',
    padding: '0 16px',
};
const MAT_DIVIDER_DEFAULTS = {
    width: '100%',
    height: '1px',
    backgroundColor: 'rgba(0,0,0,0.12)',
};
const MAT_PROGRESS_SPINNER_DEFAULTS = {
    width: '40px',
    height: '40px',
    border: '3px solid currentColor',
    borderTopColor: 'transparent',
    borderRadius: '50%',
};
const MAT_PROGRESS_BAR_DEFAULTS = {
    height: '4px',
    backgroundColor: 'rgba(0,0,0,0.12)',
    borderRadius: '2px',
    overflow: 'hidden',
};
const MAT_SLIDER_DEFAULTS = {
    width: '100%',
    height: '56px',
};
const MAT_SLIDE_TOGGLE_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    gap: '16px',
    width: '58px',
    height: '28px',
};
const MAT_MENU_DEFAULTS = {
    minWidth: '112px',
    maxWidth: '280px',
    backgroundColor: 'white',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '8px 0',
};
const MAT_MENU_TRIGGER_DEFAULTS = {
    ...VIEW_DEFAULTS,
};
const MAT_MENU_ITEM_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: '48px',
    padding: '0 16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.87)',
};
const MAT_DATEPICKER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_DATEPICKER_INPUT_DEFAULTS = {
    ...MAT_INPUT_DEFAULTS,
};
const MAT_DATEPICKER_TOGGLE_DEFAULTS = {
    width: '40px',
    height: '40px',
};
const MAT_AUTOCOMPLETE_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
    minWidth: '112px',
    backgroundColor: 'white',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '8px 0',
};
const MAT_CHIP_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: '16px',
    padding: '0 12px',
    height: '32px',
    fontSize: '14px',
    backgroundColor: 'rgba(0,0,0,0.08)',
};
const MAT_CHIP_LIST_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: '8px',
};
const MAT_EXPANSION_PANEL_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
    borderRadius: '4px',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
    overflow: 'hidden',
};
const MAT_EXPANSION_PANEL_HEADER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    padding: '16px',
    cursor: 'pointer',
};
const MAT_EXPANSION_PANEL_TITLE_DEFAULTS = {
    fontSize: '16px',
    fontWeight: '500',
    color: 'rgba(0,0,0,0.87)',
    flex: '1',
};
const MAT_EXPANSION_PANEL_DESCRIPTION_DEFAULTS = {
    fontSize: '14px',
    color: 'rgba(0,0,0,0.6)',
    marginTop: '4px',
};
const MAT_STEPPER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_STEP_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
};
const MAT_PAGINATOR_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: '56px',
    padding: '0 16px',
    backgroundColor: 'white',
    borderTop: '1px solid rgba(0,0,0,0.12)',
};
const MAT_SORT_DEFAULTS = {
    ...VIEW_DEFAULTS,
};
const MAT_SORT_HEADER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    gap: '4px',
    cursor: 'pointer',
};
const MAT_TABLE_DEFAULTS = {
    width: '100%',
    borderCollapse: 'collapse',
};
const MAT_TABLE_CONTAINER_DEFAULTS = {
    width: '100%',
    overflow: 'auto',
};
const MAT_ROW_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
};
const MAT_CELL_DEFAULTS = {
    padding: '12px 16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.87)',
    borderBottom: '1px solid rgba(0,0,0,0.12)',
};
const MAT_HEADER_ROW_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.04)',
};
const MAT_HEADER_CELL_DEFAULTS = {
    padding: '12px 16px',
    fontSize: '12px',
    fontWeight: '500',
    color: 'rgba(0,0,0,0.54)',
    textTransform: 'uppercase',
    letterSpacing: '0.02857em',
    borderBottom: '1px solid rgba(0,0,0,0.12)',
};
const MAT_COLUMN_DEF_DEFAULTS = {
// Layout handled by table
};
const MAT_SNACK_BAR_DEFAULTS = {
    minWidth: '288px',
    maxWidth: '568px',
    minHeight: '48px',
    padding: '14px 16px',
    borderRadius: '4px',
    backgroundColor: '#323232',
    color: 'white',
    fontSize: '14px',
};
const MAT_SNACK_BAR_CONTAINER_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'column',
    gap: '8px',
    padding: '16px',
};
const MAT_TOOLTIP_DEFAULTS = {
    maxWidth: '280px',
    padding: '8px 16px',
    borderRadius: '4px',
    backgroundColor: 'rgba(97,97,97,0.9)',
    color: 'white',
    fontSize: '12px',
};
/* ---------- PrimeNG style presets ---------- */
const P_BUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    padding: '0.5rem 1rem',
    fontSize: '1rem',
    fontWeight: '700',
    borderWidth: '1px',
    borderStyle: 'solid',
    cursor: 'pointer',
    transition: 'background-color 0.2s, color 0.2s, border-color 0.2s, box-shadow 0.2s',
};
const P_INPUTTEXT_DEFAULTS = {
    width: '100%',
    fontSize: '1rem',
    padding: '0.5rem',
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    color: '#495057',
    transition: 'border-color 0.2s, box-shadow 0.2s',
};
const P_INPUTTEXTAREA_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
    minHeight: '100px',
    resize: 'vertical',
    fontFamily: 'inherit',
};
const P_PASSWORD_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
};
const P_CHECKBOX_DEFAULTS = {
    width: '1.25rem',
    height: '1.25rem',
    borderRadius: '2px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};
const P_RADIOBUTTON_DEFAULTS = {
    width: '1.25rem',
    height: '1.25rem',
    borderRadius: '50%',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};
const P_DROPDOWN_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '0.5rem 1rem',
    fontSize: '1rem',
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    color: '#495057',
    cursor: 'pointer',
};
const P_MULTISELECT_DEFAULTS = {
    ...P_DROPDOWN_DEFAULTS,
};
const P_AUTOCOMPLETE_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
};
const P_CALENDAR_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
};
const P_DATEPICKER_DEFAULTS = {
    ...P_CALENDAR_DEFAULTS,
};
const P_INPUTNUMBER_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
    textAlign: 'right',
};
const P_INPUTMASK_DEFAULTS = {
    ...P_INPUTTEXT_DEFAULTS,
};
const P_SLIDER_DEFAULTS = {
    width: '100%',
    height: '1.5rem',
    cursor: 'pointer',
};
const P_RATING_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
};
const P_COLORPICKER_DEFAULTS = {
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
};
const P_TOGGLEBUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.5rem 1rem',
    fontSize: '1rem',
    fontWeight: '700',
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    cursor: 'pointer',
};
const P_TRISTATECHECKBOX_DEFAULTS = {
    ...P_CHECKBOX_DEFAULTS,
};
const P_LISTBOX_DEFAULTS = {
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    maxHeight: '200px',
    overflowY: 'auto',
};
const P_CHIPS_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
};
const P_TREESELECT_DEFAULTS = {
    ...P_DROPDOWN_DEFAULTS,
};
const P_EDITOR_DEFAULTS = {
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    minHeight: '200px',
};
const P_TABLE_DEFAULTS = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.875rem',
};
const P_COLUMN_DEFAULTS = {
    padding: '0.75rem 1rem',
    textAlign: 'left',
};
const P_ROW_DEFAULTS = {
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#dee2e6',
};
const P_ROWEXPANSION_DEFAULTS = {
    padding: '1rem',
};
const P_DATAVIEW_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
};
const P_DATAVIEWLAYOUTOPTIONS_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
};
const P_DATAVIEWGRID_DEFAULTS = {
    display: 'grid',
    gap: '1rem',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
};
const P_DATAVIEWLIST_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
};
const P_TREE_DEFAULTS = {
    padding: '0.5rem 0',
};
const P_TREENODE_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
    cursor: 'pointer',
    borderRadius: '4px',
};
const P_TREETABLE_DEFAULTS = {
    ...P_TABLE_DEFAULTS,
};
const P_ORDERLIST_DEFAULTS = {
    ...P_LISTBOX_DEFAULTS,
    minHeight: '200px',
};
const P_PICKLIST_DEFAULTS = {
    display: 'flex',
    gap: '1rem',
};
const P_CAROUSEL_DEFAULTS = {
    position: 'relative',
    overflow: 'hidden',
};
const P_GALLERIA_DEFAULTS = {
    position: 'relative',
};
const P_DIALOG_DEFAULTS = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '1.5rem',
    minWidth: '300px',
    maxWidth: '600px',
    zIndex: "1000",
};
const P_SIDEBAR_DEFAULTS = {
    position: 'fixed',
    top: "0",
    height: '100%',
    width: '300px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    zIndex: "1000",
    overflowY: 'auto',
};
const P_OVERLAYPANEL_DEFAULTS = {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '1rem',
    minWidth: '200px',
    zIndex: "1000",
};
const P_TOOLTIP_DEFAULTS = {
    maxWidth: '200px',
    padding: '0.5rem 0.75rem',
    borderRadius: '4px',
    backgroundColor: 'rgba(0,0,0,0.87)',
    color: '#ffffff',
    fontSize: '0.75rem',
    zIndex: "1000",
    position: 'absolute',
};
const P_TOAST_DEFAULTS = {
    position: 'fixed',
    bottom: '1.5rem',
    right: '1.5rem',
    minWidth: '250px',
    maxWidth: '350px',
    padding: '1rem 1.5rem',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    zIndex: "1000",
};
const P_MESSAGE_DEFAULTS = {
    padding: '0.75rem 1rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
};
const P_MESSAGES_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
};
const P_PROGRESSBAR_DEFAULTS = {
    width: '100%',
    height: '0.5rem',
    borderRadius: '0.25rem',
    backgroundColor: '#e9ecef',
    overflow: 'hidden',
};
const P_PROGRESSSPINNER_DEFAULTS = {
    width: '2rem',
    height: '2rem',
    borderWidth: '2px',
    borderStyle: 'solid',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
};
const P_SKELETON_DEFAULTS = {
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
    animation: 'pulse 1.5s ease-in-out infinite',
};
const P_BLOCKUI_DEFAULTS = {
    position: 'fixed',
    top: "0",
    left: "0",
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.7)',
    zIndex: "1000",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};
const P_CARD_DEFAULTS = {
    borderRadius: '4px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    overflow: 'hidden',
};
const P_DIVIDER_DEFAULTS = {
    width: '100%',
    height: '1px',
    backgroundColor: '#dee2e6',
};
const P_FIELDSET_DEFAULTS = {
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#dee2e6',
    padding: '1rem',
};
const P_PANEL_DEFAULTS = {
    borderRadius: '4px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
};
const P_SPLITTER_DEFAULTS = {
    display: 'flex',
    height: '100%',
};
const P_SPLITTERPANEL_DEFAULTS = {
    flex: "1",
    overflow: 'auto',
    padding: '1rem',
};
const P_SCROLLPANEL_DEFAULTS = {
    width: '100%',
    height: '100%',
    overflow: 'auto',
};
const P_TABVIEW_DEFAULTS = {
    borderRadius: '4px',
    overflow: 'hidden',
};
const P_TABPANEL_DEFAULTS = {
    padding: '1rem',
};
const P_ACCORDION_DEFAULTS = {
    borderRadius: '4px',
    overflow: 'hidden',
};
const P_ACCORDIONTAB_DEFAULTS = {
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#dee2e6',
};
const P_MENU_DEFAULTS = {
    minWidth: '12.5rem',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '0.5rem 0',
    zIndex: "1000",
};
const P_MENUITEM_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    fontSize: '0.875rem',
    color: '#495057',
    cursor: 'pointer',
    gap: '0.5rem',
};
const P_TIEREDMENU_DEFAULTS = {
    ...P_MENU_DEFAULTS,
};
const P_SLIDEMENU_DEFAULTS = {
    ...P_MENU_DEFAULTS,
};
const P_STEPS_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem 0',
};
const P_BREADCRUMB_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.5rem',
    fontSize: '0.875rem',
    color: '#6c757d',
};
const P_MENUBAR_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem 1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
};
const P_TABMENU_DEFAULTS = {
    display: 'flex',
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#dee2e6',
};
const P_CONTEXTMENU_DEFAULTS = {
    ...P_MENU_DEFAULTS,
};
const P_DOCK_DEFAULTS = {
    position: 'fixed',
    bottom: "0",
    left: "0",
    right: "0",
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#ffffff',
    boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
    zIndex: "1000",
};
const P_MEGAMENU_DEFAULTS = {
    position: 'absolute',
    top: '100%',
    left: "0",
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '1rem',
    minWidth: '600px',
    zIndex: "1000",
};
const P_PANELMENU_DEFAULTS = {
    ...P_MENU_DEFAULTS,
    minWidth: '200px',
};
const P_CHART_DEFAULTS = {
    width: '100%',
    height: '300px',
};
const P_GMAP_DEFAULTS = {
    width: '100%',
    height: '400px',
};
const P_SIGNATURE_DEFAULTS = {
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ced4da',
    backgroundColor: '#ffffff',
    width: '100%',
    height: '200px',
    touchAction: 'none',
};
const P_FILEUPLOAD_DEFAULTS = {
    borderRadius: '4px',
    borderWidth: '1px',
    borderStyle: 'dashed',
    borderColor: '#ced4da',
    padding: '2rem',
    textAlign: 'center',
    backgroundColor: '#f8f9fa',
};
const P_TERMINAL_DEFAULTS = {
    backgroundColor: '#1e1e1e',
    color: '#d4d4d4',
    fontFamily: 'monospace',
    fontSize: '0.875rem',
    padding: '1rem',
    borderRadius: '4px',
    overflow: 'auto',
    minHeight: '200px',
};
const P_PRINT_DEFAULTS = {
    display: 'none',
};
const P_QRCODE_DEFAULTS = {
    display: 'inline-block',
};
const P_CAPTCHA_DEFAULTS = {
    display: 'inline-flex',
};
const P_KNOB_DEFAULTS = {
    width: '5rem',
    height: '5rem',
};
const P_INPUTSWITCH_DEFAULTS = {
    width: '3rem',
    height: '1.5rem',
    borderRadius: '1.5rem',
    backgroundColor: '#ced4da',
    position: 'relative',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
};
const P_BADGE_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '1.25rem',
    height: '1.25rem',
    padding: '0 0.375rem',
    fontSize: '0.75rem',
    fontWeight: '700',
    borderRadius: '0.625rem',
    backgroundColor: '#0d6efd',
    color: '#ffffff',
};
const P_TAG_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.25rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    borderRadius: '0.25rem',
    backgroundColor: '#e9ecef',
    color: '#495057',
};
const P_AVATAR_DEFAULTS = {
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '50%',
    backgroundColor: '#ced4da',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    fontWeight: '700',
    fontSize: '1rem',
    overflow: 'hidden',
};
const P_AVATARGROUP_DEFAULTS = {
    display: 'flex',
};
const P_CHIP_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.25rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    borderRadius: '0.25rem',
    backgroundColor: '#e9ecef',
    color: '#495057',
    gap: '0.25rem',
};
const P_SCROLLTOP_DEFAULTS = {
    position: 'fixed',
    bottom: '1.5rem',
    right: '1.5rem',
    width: '3rem',
    height: '3rem',
    borderRadius: '50%',
    backgroundColor: '#0d6efd',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    cursor: 'pointer',
    zIndex: "1000",
};
const P_ANIMATEONSCROLL_DEFAULTS = {
    opacity: "0",
    transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
};
const P_RIPPLE_DEFAULTS = {
    position: 'absolute',
    borderRadius: '50%',
    backgroundColor: 'rgba(0,0,0,0.1)',
    transform: 'scale(0)',
    animation: 'ripple 0.6s linear',
    pointerEvents: 'none',
};
const P_FOCUSTRAP_DEFAULTS = {
    outline: 'none',
};
const P_AUTOFOCUS_DEFAULTS = {
    outline: 'none',
};
/* ---------- NG-ZORRO style presets ---------- */
const NZ_BUTTON_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    padding: '0 15px',
    height: '32px',
    fontSize: '14px',
    fontWeight: '400',
    borderWidth: '1px',
    borderStyle: 'solid',
    cursor: 'pointer',
    transition: 'all 0.3s',
    display: 'inline-flex',
};
const NZ_BUTTON_GROUP_DEFAULTS = {
    ...VIEW_DEFAULTS,
    flexDirection: 'row',
    display: 'inline-flex',
};
const NZ_ICON_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1em',
    verticalAlign: '-0.125em',
};
const NZ_DROPDOWN_DEFAULTS = {
    ...VIEW_DEFAULTS,
    position: 'relative',
    display: 'inline-flex',
};
const NZ_DROPDOWN_BUTTON_DEFAULTS = {
    ...NZ_BUTTON_DEFAULTS,
};
const NZ_MENU_DEFAULTS = {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '4px 0',
    minWidth: '160px',
    zIndex: "1050",
    listStyle: 'none',
    margin: "0",
};
const NZ_MENU_ITEM_DEFAULTS = {
    padding: '8px 16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.85)',
    cursor: 'pointer',
    transition: 'background 0.3s',
    display: 'flex',
    alignItems: 'center',
};
const NZ_SUB_MENU_DEFAULTS = {
    position: 'relative',
};
const NZ_DIVIDER_DEFAULTS = {
    width: '100%',
    height: '1px',
    backgroundColor: 'rgba(0,0,0,0.06)',
    margin: '8px 0',
};
const NZ_LAYOUT_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
};
const NZ_HEADER_DEFAULTS = {
    height: '64px',
    backgroundColor: '#001529',
    color: 'rgba(255,255,255,0.85)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
};
const NZ_CONTENT_DEFAULTS = {
    flex: '1',
    margin: '24px 16px 0',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    minHeight: '280px',
};
const NZ_SIDER_DEFAULTS = {
    width: '200px',
    height: '100%',
    backgroundColor: '#001529',
    transition: 'all 0.2s',
    overflow: 'auto',
};
const NZ_FOOTER_DEFAULTS = {
    height: '64px',
    backgroundColor: '#ffffff',
    borderTop: '1px solid rgba(0,0,0,0.06)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};
const NZ_GRID_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    marginLeft: '-8px',
    marginRight: '-8px',
};
const NZ_ROW_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    marginLeft: '-8px',
    marginRight: '-8px',
};
const NZ_COL_DEFAULTS = {
    paddingLeft: '8px',
    paddingRight: '8px',
    boxSizing: 'border-box',
    flex: '1',
    maxWidth: '100%',
};
const NZ_SPACE_DEFAULTS = {
    display: 'inline-flex',
};
const NZ_TYPOGRAPHY_DEFAULTS = {
    fontSize: '14px',
    color: 'rgba(0,0,0,0.85)',
    lineHeight: '1.5715',
};
const NZ_TITLE_DEFAULTS = {
    marginTop: "0",
    marginBottom: '0.5em',
    fontWeight: '500',
    lineHeight: '1.25',
};
const NZ_PARAGRAPH_DEFAULTS = {
    marginTop: "0",
    marginBottom: '1em',
    lineHeight: '1.5715',
};
const NZ_TEXT_DEFAULTS = {
    lineHeight: '1.5715',
};
const NZ_LINK_DEFAULTS = {
    color: '#1890ff',
    textDecoration: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    transition: 'color 0.3s',
};
const NZ_BREADCRUMB_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    padding: '0',
    margin: "0",
    listStyle: 'none',
    fontSize: '14px',
};
const NZ_BREADCRUMB_ITEM_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
};
const NZ_BREADCRUMB_SEPARATOR_DEFAULTS = {
    margin: '0 8px',
    color: 'rgba(0,0,0,0.45)',
};
const NZ_PAGINATION_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px 0',
};
const NZ_PAGE_HEADER_DEFAULTS = {
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    border: '1px solid rgba(0,0,0,0.06)',
};
const NZ_PAGE_HEADER_AVATAR_DEFAULTS = {
    width: '64px',
    height: '64px',
    marginRight: '24px',
    flexShrink: "0",
};
const NZ_PAGE_HEADER_TITLE_DEFAULTS = {
    fontSize: '24px',
    fontWeight: '500',
    marginBottom: '8px',
    color: 'rgba(0,0,0,0.85)',
};
const NZ_PAGE_HEADER_SUBTITLE_DEFAULTS = {
    fontSize: '14px',
    color: 'rgba(0,0,0,0.45)',
};
const NZ_PAGE_HEADER_CONTENT_DEFAULTS = {
    marginTop: '16px',
};
const NZ_PAGE_HEADER_TAGS_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '16px',
};
const NZ_PAGE_HEADER_EXTRA_DEFAULTS = {
    flex: '1',
    textAlign: 'right',
};
const NZ_PAGE_HEADER_BACK_DEFAULTS = {
    marginBottom: '16px',
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    color: 'rgba(0,0,0,0.45)',
};
const NZ_PAGE_HEADER_FOOTER_DEFAULTS = {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid rgba(0,0,0,0.06)',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
};
const NZ_STEPS_DEFAULTS = {
    display: 'flex',
    padding: '0',
    margin: '0',
    listStyle: 'none',
};
const NZ_STEP_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    flex: "1",
};
const NZ_PROGRESS_DEFAULTS = {
    width: '100%',
    height: '8px',
    borderRadius: '4px',
    backgroundColor: '#f0f0f0',
    overflow: 'hidden',
};
const NZ_SPIN_DEFAULTS = {
    display: 'inline-block',
    width: '32px',
    height: '32px',
    border: '3px solid rgba(0,0,0,0.1)',
    borderTopColor: '#1890ff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
};
const NZ_ALERT_DEFAULTS = {
    padding: '8px 16px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
};
const NZ_MESSAGE_DEFAULTS = {
    position: 'fixed',
    top: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: "1010",
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
};
const NZ_NOTIFICATION_DEFAULTS = {
    position: 'fixed',
    top: '24px',
    right: '24px',
    zIndex: "1010",
    width: '384px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '16px 24px',
};
const NZ_BADGE_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '20px',
    height: '20px',
    padding: '0 6px',
    fontSize: '12px',
    lineHeight: "1",
    borderRadius: '10px',
    backgroundColor: '#ff4d4f',
    color: '#ffffff',
    fontWeight: '500',
    whiteSpace: 'nowrap',
};
const NZ_TAG_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0 7px',
    height: '22px',
    fontSize: '12px',
    lineHeight: '22px',
    borderRadius: '2px',
    backgroundColor: '#fafafa',
    border: '1px solid rgba(0,0,0,0.15)',
    whiteSpace: 'nowrap',
    cursor: 'default',
};
const NZ_AVATAR_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    fontSize: '14px',
    borderRadius: '50%',
    backgroundColor: '#f0f0f0',
    color: 'rgba(0,0,0,0.65)',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
};
const NZ_AVATAR_LIST_DEFAULTS = {
    display: 'flex',
    marginLeft: '-8px',
};
const NZ_CARD_DEFAULTS = {
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.03), 0 1px 6px -1px rgba(0,0,0,0.02), 0 2px 4px rgba(0,0,0,0.02)',
    transition: 'box-shadow 0.3s',
};
const NZ_CARD_META_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
};
const NZ_CARD_GRID_DEFAULTS = {
    display: 'grid',
    gap: '24px',
};
const NZ_CAROUSEL_DEFAULTS = {
    position: 'relative',
    overflow: 'hidden',
};
const NZ_COLLAPSE_DEFAULTS = {
    borderTop: '1px solid rgba(0,0,0,0.06)',
};
const NZ_COLLAPSE_PANEL_DEFAULTS = {
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    backgroundColor: '#ffffff',
};
const NZ_DESCRIPTIONS_DEFAULTS = {
    display: 'flex',
    flexWrap: 'wrap',
    marginBottom: '0',
};
const NZ_DESCRIPTIONS_ITEM_DEFAULTS = {
    display: 'flex',
    padding: '16px 24px',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
};
const NZ_EMPTY_DEFAULTS = {
    padding: '64px 24px',
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
};
const NZ_LIST_DEFAULTS = {
    borderRadius: '4px',
    backgroundColor: '#ffffff',
};
const NZ_LIST_ITEM_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
};
const NZ_LIST_ITEM_META_DEFAULTS = {
    flex: "1",
    marginLeft: '16px',
    overflow: 'hidden',
};
const NZ_TABLE_DEFAULTS = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.85)',
    backgroundColor: '#ffffff',
};
const NZ_COLUMN_GROUP_DEFAULTS = {
    display: 'table-column-group',
};
const NZ_COLUMN_DEFAULTS = {
    display: 'table-column',
};
const NZ_TH_DEFAULTS = {
    padding: '12px 16px',
    fontWeight: '500',
    textAlign: 'left',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    backgroundColor: '#fafafa',
    color: 'rgba(0,0,0,0.85)',
};
const NZ_TD_DEFAULTS = {
    padding: '12px 16px',
    borderBottom: '1px solid rgba(0,0,0,0.06)',
};
const NZ_TR_DEFAULTS = {
    transition: 'background 0.3s ease',
};
const NZ_THEAD_DEFAULTS = {
    display: 'table-header-group',
};
const NZ_TBODY_DEFAULTS = {
    display: 'table-row-group',
};
const NZ_EXPANDABLE_ROW_DEFAULTS = {
    display: 'table-row',
};
const NZ_SELECTION_DEFAULTS = {
    width: '48px',
    textAlign: 'center',
};
const NZ_RADIO_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    marginRight: '8px',
};
const NZ_RADIO_GROUP_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
};
const NZ_CHECKBOX_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    marginRight: '8px',
};
const NZ_CHECKBOX_GROUP_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
};
const NZ_SWITCH_DEFAULTS = {
    width: '44px',
    height: '22px',
    borderRadius: '11px',
    backgroundColor: 'rgba(0,0,0,0.25)',
    position: 'relative',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
};
const NZ_SLIDER_DEFAULTS = {
    width: '100%',
    height: '22px',
};
const NZ_RATE_DEFAULTS = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
};
const NZ_INPUT_DEFAULTS = {
    width: '100%',
    height: '32px',
    padding: '4px 11px',
    fontSize: '14px',
    lineHeight: "1.5715",
    color: 'rgba(0,0,0,0.85)',
    backgroundColor: '#ffffff',
    border: '1px solid rgba(0,0,0,0.15)',
    borderRadius: '4px',
    transition: 'all 0.3s',
    outline: 'none',
};
const NZ_INPUT_GROUP_DEFAULTS = {
    display: 'flex',
    width: '100%',
};
const NZ_TEXTAREA_DEFAULTS = {
    ...NZ_INPUT_DEFAULTS,
    minHeight: '80px',
    resize: 'vertical',
};
const NZ_SELECT_DEFAULTS = {
    ...NZ_INPUT_DEFAULTS,
    paddingRight: '32px',
    cursor: 'pointer',
};
const NZ_OPTION_DEFAULTS = {
    padding: '8px 16px',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.85)',
};
const NZ_OPTGROUP_DEFAULTS = {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: '500',
    color: 'rgba(0,0,0,0.45)',
};
const NZ_AUTOCOMPLETE_DEFAULTS = {
    position: 'absolute',
    top: '100%',
    left: "0",
    zIndex: "1050",
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    maxHeight: '256px',
    overflowY: 'auto',
    minWidth: '160px',
};
const NZ_DATE_PICKER_DEFAULTS = {
    position: 'absolute',
    top: '100%',
    left: "0",
    zIndex: "1050",
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '8px',
};
const NZ_RANGE_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_TIME_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_MONTH_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_YEAR_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_WEEK_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_QUARTER_PICKER_DEFAULTS = {
    ...NZ_DATE_PICKER_DEFAULTS,
};
const NZ_CASCADER_DEFAULTS = {
    ...NZ_SELECT_DEFAULTS,
};
const NZ_TRANSFER_DEFAULTS = {
    display: 'flex',
    gap: '24px',
    alignItems: 'flex-start',
};
const NZ_TREE_SELECT_DEFAULTS = {
    ...NZ_SELECT_DEFAULTS,
};
const NZ_MENTION_DEFAULTS = {
    position: 'relative',
};
const NZ_UPLOAD_DEFAULTS = {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px',
    border: '1px dashed rgba(0,0,0,0.15)',
    borderRadius: '4px',
    cursor: 'pointer',
    backgroundColor: '#fafafa',
    transition: 'all 0.3s',
};
const NZ_FORM_DEFAULTS = {
    display: 'block',
};
const NZ_FORM_ITEM_DEFAULTS = {
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: '24px',
};
const NZ_FORM_LABEL_DEFAULTS = {
    flex: '0 0 88px',
    paddingTop: '4px',
    textAlign: 'right',
    fontSize: '14px',
    color: 'rgba(0,0,0,0.85)',
};
const NZ_FORM_CONTROL_DEFAULTS = {
    flex: "1",
    minWidth: "0",
};
const NZ_FORM_REQUIRE_ICON_DEFAULTS = {
    color: '#ff4d4f',
    marginRight: '4px',
};
const NZ_FORM_EXPLAIN_DEFAULTS = {
    marginTop: '4px',
    fontSize: '12px',
    color: 'rgba(0,0,0,0.45)',
    lineHeight: "1.5",
};
const NZ_FORM_EXTRA_DEFAULTS = {
    marginTop: '4px',
    fontSize: '12px',
    color: 'rgba(0,0,0,0.45)',
    lineHeight: "1.5",
};
const NZ_VALIDATE_STATUS_DEFAULTS = {
    marginTop: '4px',
    fontSize: '12px',
    lineHeight: "1.5",
};
const NZ_MODAL_DEFAULTS = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 6px 16px rgba(0,0,0,0.08), 0 3px 6px rgba(0,0,0,0.12), 0 0 1px rgba(0,0,0,0.04)',
    zIndex: "1000",
    width: '520px',
    maxWidth: 'calc(100% - 32px)',
    maxHeight: 'calc(100vh - 32px)',
    overflow: 'auto',
};
const NZ_DRAWER_DEFAULTS = {
    position: 'fixed',
    top: "0",
    right: "0",
    bottom: "0",
    width: '256px',
    backgroundColor: '#ffffff',
    boxShadow: '-2px 0 6px rgba(0,0,0,0.06)',
    zIndex: "1000",
    display: 'flex',
    flexDirection: 'column',
    transform: 'translateX(100%)',
    transition: 'transform 0.3s',
};
const NZ_POPCONFIRM_DEFAULTS = {
    minWidth: '160px',
    padding: '16px 24px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    zIndex: "1050",
};
const NZ_POPOVER_DEFAULTS = {
    position: 'absolute',
    zIndex: "1050",
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '12px 16px',
    minWidth: '177px',
    maxWidth: '480px',
};
const NZ_TOOLTIP_DEFAULTS = {
    maxWidth: '250px',
    padding: '6px 12px',
    borderRadius: '4px',
    backgroundColor: 'rgba(0,0,0,0.75)',
    color: '#ffffff',
    fontSize: '12px',
    lineHeight: "1.5",
    zIndex: "1070",
    position: 'absolute',
};
const NZ_TABS_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
};
const NZ_TAB_SET_DEFAULTS = {
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    display: 'flex',
    marginBottom: '-1px',
};
const NZ_TAB_DEFAULTS = {
    padding: '12px 16px',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    borderBottom: '2px solid transparent',
    marginBottom: '-1px',
    color: 'rgba(0,0,0,0.65)',
};
const NZ_TOUR_DEFAULTS = {
    position: 'fixed',
    zIndex: "1060",
};
const NZ_TOUR_STEP_DEFAULTS = {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    padding: '24px',
    width: '360px',
    zIndex: "1060",
};
const NZ_TIMELINE_DEFAULTS = {
    padding: '0 0 0 18px',
    borderLeft: '2px solid rgba(0,0,0,0.06)',
    listStyle: 'none',
    margin: "0",
};
const NZ_TIMELINE_ITEM_DEFAULTS = {
    position: 'relative',
    paddingBottom: '24px',
    display: 'flex',
};
const NZ_BACK_TOP_DEFAULTS = {
    position: 'fixed',
    bottom: '50px',
    right: '50px',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: "50",
};
const NZ_AFFIX_DEFAULTS = {
    position: 'fixed',
    zIndex: "10",
};
const NZ_ANCHOR_DEFAULTS = {
    padding: '0',
    margin: '0',
    listStyle: 'none',
};
const NZ_ANCHOR_LINK_DEFAULTS = {
    display: 'block',
    padding: '4px 0',
    color: 'rgba(0,0,0,0.65)',
    transition: 'color 0.3s',
};
const NZ_RESULT_DEFAULTS = {
    padding: '48px 24px',
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
};
const NZ_SKELETON_DEFAULTS = {
    backgroundColor: '#f0f0f0',
    borderRadius: '4px',
    overflow: 'hidden',
    animation: 'pulse 1.5s ease-in-out infinite',
};
const NZ_STATISTIC_DEFAULTS = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
};
const NZ_COUNTDOWN_DEFAULTS = {
    display: 'flex',
    alignItems: 'center',
};
const NZ_WATERMARK_DEFAULTS = {
    position: 'fixed',
    top: "0",
    left: "0",
    right: "0",
    bottom: "0",
    pointerEvents: 'none',
    zIndex: "9",
    overflow: 'hidden',
};
const NZ_SEGMENTED_DEFAULTS = {
    display: 'inline-flex',
    borderRadius: '4px',
    backgroundColor: '#f0f0f0',
    padding: '2px',
};
const NZ_COLOR_PICKER_DEFAULTS = {
    width: '200px',
    padding: '16px',
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
};
const NZ_QRCODE_DEFAULTS = {
    display: 'inline-block',
};
/* ---------- contracts ---------- */
export const ELEMENT_CONTRACTS = new Map([
    [
        ELEMENT_TAGS.view,
        {
            tag: ELEMENT_TAGS.view,
            kind: 'view',
            nodeType: 'View',
            defaultStyles: VIEW_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.focusable,
            ],
        },
    ],
    [
        ELEMENT_TAGS.text,
        {
            tag: ELEMENT_TAGS.text,
            kind: 'text',
            nodeType: 'Text',
            defaultStyles: TEXT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.liveRegion,
            ],
        },
    ],
    [
        ELEMENT_TAGS.image,
        {
            tag: ELEMENT_TAGS.image,
            kind: 'image',
            nodeType: 'Image',
            defaultStyles: {
                width: 'auto',
                height: 'auto',
            },
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.scrollView,
        {
            tag: ELEMENT_TAGS.scrollView,
            kind: 'scroll-view',
            nodeType: 'ScrollView',
            defaultStyles: SCROLL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['scroll'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.list,
        {
            tag: ELEMENT_TAGS.list,
            kind: 'view',
            nodeType: 'Custom:na-list', // tagged custom: native shells materialize a list view
            defaultStyles: LIST_DEFAULTS,
            allowedChildren: ['na-view', 'na-slot'],
            capabilities: ['recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.textInput,
        {
            tag: ELEMENT_TAGS.textInput,
            kind: 'text-input',
            nodeType: 'TextInput',
            defaultStyles: INPUT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pressable,
        {
            tag: ELEMENT_TAGS.pressable,
            kind: 'button',
            nodeType: 'Button',
            defaultStyles: PRESSABLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.expanded,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.switch,
        {
            tag: ELEMENT_TAGS.switch,
            kind: 'button',
            nodeType: 'Custom:na-switch',
            defaultStyles: SWITCH_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.activityIndicator,
        {
            tag: ELEMENT_TAGS.activityIndicator,
            kind: 'custom',
            nodeType: 'Custom:na-activity-indicator',
            defaultStyles: ACTIVITY_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.candlestick,
        {
            tag: ELEMENT_TAGS.candlestick,
            kind: 'custom',
            nodeType: 'Custom:na-candlestick', // tagged custom: native shells draw an OHLC canvas
            defaultStyles: CANDLESTICK_DEFAULTS,
            allowedChildren: [],
            capabilities: ['chart'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.dataGrid,
        {
            tag: ELEMENT_TAGS.dataGrid,
            kind: 'custom',
            nodeType: 'Custom:na-data-grid', // tagged custom: native shells provide a virtualized view
            defaultStyles: DATA_GRID_DEFAULTS,
            allowedChildren: [],
            capabilities: ['recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.chart,
        {
            tag: ELEMENT_TAGS.chart,
            kind: 'custom',
            nodeType: 'Custom:na-chart', // native reimplementation, not unmodified ECharts
            defaultStyles: CHART_DEFAULTS,
            allowedChildren: [],
            capabilities: ['chart'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.calendar,
        {
            tag: ELEMENT_TAGS.calendar,
            kind: 'custom',
            nodeType: 'Custom:na-calendar', // month-view native reimplementation
            defaultStyles: CALENDAR_DEFAULTS,
            allowedChildren: [],
            capabilities: ['calendar'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.richText,
        {
            tag: ELEMENT_TAGS.richText,
            kind: 'custom',
            nodeType: 'Custom:na-rich-text', // native reimplementation, not unmodified Tiptap/CKEditor
            defaultStyles: RICH_TEXT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['rich-text'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.card,
        {
            tag: ELEMENT_TAGS.card,
            kind: 'custom',
            nodeType: 'Custom:na-card', // native composite surface, not a DOM/Material library
            defaultStyles: CARD_DEFAULTS,
            allowedChildren: [],
            capabilities: ['card'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.focusable,
            ],
        },
    ],
    [
        ELEMENT_TAGS.slot,
        {
            tag: ELEMENT_TAGS.slot,
            kind: 'view',
            nodeType: 'View',
            defaultStyles: SLOT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['slot'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.stackNavigator,
        {
            tag: ELEMENT_TAGS.stackNavigator,
            kind: 'stack-navigator',
            nodeType: 'Custom:na-stack-navigator',
            defaultStyles: STACK_NAVIGATOR_DEFAULTS,
            allowedChildren: ['na-screen'],
            capabilities: ['navigation', 'stack'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.tabNavigator,
        {
            tag: ELEMENT_TAGS.tabNavigator,
            kind: 'tab-navigator',
            nodeType: 'Custom:na-tab-navigator',
            defaultStyles: TAB_NAVIGATOR_DEFAULTS,
            allowedChildren: ['na-screen', 'na-tab-bar'],
            capabilities: ['navigation', 'tabs'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.screen,
        {
            tag: ELEMENT_TAGS.screen,
            kind: 'screen',
            nodeType: 'Custom:na-screen',
            defaultStyles: SCREEN_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['screen', 'navigation'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.tabBar,
        {
            tag: ELEMENT_TAGS.tabBar,
            kind: 'tab-bar',
            nodeType: 'Custom:na-tab-bar',
            defaultStyles: TAB_BAR_DEFAULTS,
            allowedChildren: ['na-tab-item'],
            capabilities: ['tab-bar'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.tabItem,
        {
            tag: ELEMENT_TAGS.tabItem,
            kind: 'tab-item',
            nodeType: 'Custom:na-tab-item',
            defaultStyles: TAB_ITEM_DEFAULTS,
            allowedChildren: ['na-text', 'na-image'],
            capabilities: ['tab-item'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.selected,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    // ============================================================
    // Angular Material native reimplementations
    // ============================================================
    [
        ELEMENT_TAGS.matButton,
        {
            tag: ELEMENT_TAGS.matButton,
            kind: 'mat-button',
            nodeType: 'Custom:na-mat-button',
            defaultStyles: MAT_BUTTON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matCard,
        {
            tag: ELEMENT_TAGS.matCard,
            kind: 'mat-card',
            nodeType: 'Custom:na-mat-card',
            defaultStyles: MAT_CARD_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matCardHeader,
                ELEMENT_TAGS.matCardTitle,
                ELEMENT_TAGS.matCardSubtitle,
                ELEMENT_TAGS.matCardContent,
                ELEMENT_TAGS.matCardActions,
                ELEMENT_TAGS.matCardFooter,
            ],
            capabilities: ['card'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.focusable,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matCardHeader,
        {
            tag: ELEMENT_TAGS.matCardHeader,
            kind: 'mat-card-header',
            nodeType: 'Custom:na-mat-card-header',
            defaultStyles: MAT_CARD_HEADER_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matCardTitle,
                ELEMENT_TAGS.matCardSubtitle,
            ],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matCardTitle,
        {
            tag: ELEMENT_TAGS.matCardTitle,
            kind: 'mat-card-title',
            nodeType: 'Custom:na-mat-card-title',
            defaultStyles: MAT_CARD_TITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matCardSubtitle,
        {
            tag: ELEMENT_TAGS.matCardSubtitle,
            kind: 'mat-card-subtitle',
            nodeType: 'Custom:na-mat-card-subtitle',
            defaultStyles: MAT_CARD_SUBTITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matCardContent,
        {
            tag: ELEMENT_TAGS.matCardContent,
            kind: 'mat-card-content',
            nodeType: 'Custom:na-mat-card-content',
            defaultStyles: MAT_CARD_CONTENT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matCardActions,
        {
            tag: ELEMENT_TAGS.matCardActions,
            kind: 'mat-card-actions',
            nodeType: 'Custom:na-mat-card-actions',
            defaultStyles: MAT_CARD_ACTIONS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matButton, ELEMENT_TAGS.pressable],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matCardFooter,
        {
            tag: ELEMENT_TAGS.matCardFooter,
            kind: 'mat-card-footer',
            nodeType: 'Custom:na-mat-card-footer',
            defaultStyles: MAT_CARD_FOOTER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matFormField,
        {
            tag: ELEMENT_TAGS.matFormField,
            kind: 'mat-form-field',
            nodeType: 'Custom:na-mat-form-field',
            defaultStyles: MAT_FORM_FIELD_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matLabel,
                ELEMENT_TAGS.matInput,
                ELEMENT_TAGS.matHint,
                ELEMENT_TAGS.matError,
                ELEMENT_TAGS.matIcon,
            ],
            capabilities: ['form-field'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matInput,
        {
            tag: ELEMENT_TAGS.matInput,
            kind: 'mat-input',
            nodeType: 'Custom:na-mat-input',
            defaultStyles: MAT_INPUT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matLabel,
        {
            tag: ELEMENT_TAGS.matLabel,
            kind: 'mat-label',
            nodeType: 'Custom:na-mat-label',
            defaultStyles: MAT_LABEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matHint,
        {
            tag: ELEMENT_TAGS.matHint,
            kind: 'mat-hint',
            nodeType: 'Custom:na-mat-hint',
            defaultStyles: MAT_HINT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matError,
        {
            tag: ELEMENT_TAGS.matError,
            kind: 'mat-error',
            nodeType: 'Custom:na-mat-error',
            defaultStyles: MAT_ERROR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matIcon,
        {
            tag: ELEMENT_TAGS.matIcon,
            kind: 'mat-icon',
            nodeType: 'Custom:na-mat-icon',
            defaultStyles: MAT_ICON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['icon'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matCheckbox,
        {
            tag: ELEMENT_TAGS.matCheckbox,
            kind: 'mat-checkbox',
            nodeType: 'Custom:na-mat-checkbox',
            defaultStyles: MAT_CHECKBOX_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matRadioGroup,
        {
            tag: ELEMENT_TAGS.matRadioGroup,
            kind: 'mat-radio-group',
            nodeType: 'Custom:na-mat-radio-group',
            defaultStyles: MAT_RADIO_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matRadioButton],
            capabilities: ['radio-group'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matRadioButton,
        {
            tag: ELEMENT_TAGS.matRadioButton,
            kind: 'mat-radio-button',
            nodeType: 'Custom:na-mat-radio-button',
            defaultStyles: MAT_RADIO_BUTTON_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matLabel, ELEMENT_TAGS.text],
            capabilities: ['radio'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matSelect,
        {
            tag: ELEMENT_TAGS.matSelect,
            kind: 'mat-select',
            nodeType: 'Custom:na-mat-select',
            defaultStyles: MAT_SELECT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matOption],
            capabilities: ['select', 'focus'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matOption,
        {
            tag: ELEMENT_TAGS.matOption,
            kind: 'mat-option',
            nodeType: 'Custom:na-mat-option',
            defaultStyles: MAT_OPTION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['option'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matTabs,
        {
            tag: ELEMENT_TAGS.matTabs,
            kind: 'mat-tabs',
            nodeType: 'Custom:na-mat-tabs',
            defaultStyles: MAT_TABS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matTabGroup],
            capabilities: ['tabs'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matTabGroup,
        {
            tag: ELEMENT_TAGS.matTabGroup,
            kind: 'mat-tab-group',
            nodeType: 'Custom:na-mat-tab-group',
            defaultStyles: MAT_TAB_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matTab],
            capabilities: ['tabs'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matTab,
        {
            tag: ELEMENT_TAGS.matTab,
            kind: 'mat-tab',
            nodeType: 'Custom:na-mat-tab',
            defaultStyles: MAT_TAB_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matTabLabel],
            capabilities: ['tab'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matTabLabel,
        {
            tag: ELEMENT_TAGS.matTabLabel,
            kind: 'mat-tab-label',
            nodeType: 'Custom:na-mat-tab-label',
            defaultStyles: MAT_TAB_LABEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matToolbar,
        {
            tag: ELEMENT_TAGS.matToolbar,
            kind: 'mat-toolbar',
            nodeType: 'Custom:na-mat-toolbar',
            defaultStyles: MAT_TOOLBAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['toolbar'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matToolbarRow,
        {
            tag: ELEMENT_TAGS.matToolbarRow,
            kind: 'mat-toolbar-row',
            nodeType: 'Custom:na-mat-toolbar-row',
            defaultStyles: MAT_TOOLBAR_ROW_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSidenavContainer,
        {
            tag: ELEMENT_TAGS.matSidenavContainer,
            kind: 'mat-sidenav-container',
            nodeType: 'Custom:na-mat-sidenav-container',
            defaultStyles: MAT_SIDENAV_CONTAINER_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matSidenav,
                ELEMENT_TAGS.matSidenavContent,
            ],
            capabilities: ['sidenav'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSidenav,
        {
            tag: ELEMENT_TAGS.matSidenav,
            kind: 'mat-sidenav',
            nodeType: 'Custom:na-mat-sidenav',
            defaultStyles: MAT_SIDENAV_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['sidenav'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSidenavContent,
        {
            tag: ELEMENT_TAGS.matSidenavContent,
            kind: 'mat-sidenav-content',
            nodeType: 'Custom:na-mat-sidenav-content',
            defaultStyles: MAT_SIDENAV_CONTENT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matList,
        {
            tag: ELEMENT_TAGS.matList,
            kind: 'mat-list',
            nodeType: 'Custom:na-mat-list',
            defaultStyles: MAT_LIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matListItem, ELEMENT_TAGS.matDivider],
            capabilities: ['list'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matListItem,
        {
            tag: ELEMENT_TAGS.matListItem,
            kind: 'mat-list-item',
            nodeType: 'Custom:na-mat-list-item',
            defaultStyles: MAT_LIST_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matDivider,
        {
            tag: ELEMENT_TAGS.matDivider,
            kind: 'mat-divider',
            nodeType: 'Custom:na-mat-divider',
            defaultStyles: MAT_DIVIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matProgressSpinner,
        {
            tag: ELEMENT_TAGS.matProgressSpinner,
            kind: 'mat-progress-spinner',
            nodeType: 'Custom:na-mat-progress-spinner',
            defaultStyles: MAT_PROGRESS_SPINNER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['progress'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matProgressBar,
        {
            tag: ELEMENT_TAGS.matProgressBar,
            kind: 'mat-progress-bar',
            nodeType: 'Custom:na-mat-progress-bar',
            defaultStyles: MAT_PROGRESS_BAR_DEFAULTS,
            allowedChildren: [],
            capabilities: ['progress'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSlider,
        {
            tag: ELEMENT_TAGS.matSlider,
            kind: 'mat-slider',
            nodeType: 'Custom:na-mat-slider',
            defaultStyles: MAT_SLIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['slider'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matSlideToggle,
        {
            tag: ELEMENT_TAGS.matSlideToggle,
            kind: 'mat-slide-toggle',
            nodeType: 'Custom:na-mat-slide-toggle',
            defaultStyles: MAT_SLIDE_TOGGLE_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matMenu,
        {
            tag: ELEMENT_TAGS.matMenu,
            kind: 'mat-menu',
            nodeType: 'Custom:na-mat-menu',
            defaultStyles: MAT_MENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matMenuItem],
            capabilities: ['menu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matMenuTrigger,
        {
            tag: ELEMENT_TAGS.matMenuTrigger,
            kind: 'mat-menu-trigger',
            nodeType: 'Custom:na-mat-menu-trigger',
            defaultStyles: MAT_MENU_TRIGGER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['menu-trigger'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matMenuItem,
        {
            tag: ELEMENT_TAGS.matMenuItem,
            kind: 'mat-menu-item',
            nodeType: 'Custom:na-mat-menu-item',
            defaultStyles: MAT_MENU_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matDatepicker,
        {
            tag: ELEMENT_TAGS.matDatepicker,
            kind: 'mat-datepicker',
            nodeType: 'Custom:na-mat-datepicker',
            defaultStyles: MAT_DATEPICKER_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matDatepickerInput,
                ELEMENT_TAGS.matDatepickerToggle,
            ],
            capabilities: ['datepicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matDatepickerInput,
        {
            tag: ELEMENT_TAGS.matDatepickerInput,
            kind: 'mat-datepicker-input',
            nodeType: 'Custom:na-mat-datepicker-input',
            defaultStyles: MAT_DATEPICKER_INPUT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus', 'datepicker'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matDatepickerToggle,
        {
            tag: ELEMENT_TAGS.matDatepickerToggle,
            kind: 'mat-datepicker-toggle',
            nodeType: 'Custom:na-mat-datepicker-toggle',
            defaultStyles: MAT_DATEPICKER_TOGGLE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matIcon],
            capabilities: ['datepicker-toggle'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matAutocomplete,
        {
            tag: ELEMENT_TAGS.matAutocomplete,
            kind: 'mat-autocomplete',
            nodeType: 'Custom:na-mat-autocomplete',
            defaultStyles: MAT_AUTOCOMPLETE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matOption],
            capabilities: ['autocomplete'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matAutocompleteTrigger,
        {
            tag: ELEMENT_TAGS.matAutocompleteTrigger,
            kind: 'mat-autocomplete-trigger',
            nodeType: 'Custom:na-mat-autocomplete-trigger',
            defaultStyles: MAT_FORM_FIELD_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matInput, ELEMENT_TAGS.matIcon],
            capabilities: ['autocomplete-trigger'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matChip,
        {
            tag: ELEMENT_TAGS.matChip,
            kind: 'mat-chip',
            nodeType: 'Custom:na-mat-chip',
            defaultStyles: MAT_CHIP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matIcon, ELEMENT_TAGS.text],
            capabilities: ['chip'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.removable,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matChipList,
        {
            tag: ELEMENT_TAGS.matChipList,
            kind: 'mat-chip-list',
            nodeType: 'Custom:na-mat-chip-list',
            defaultStyles: MAT_CHIP_LIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matChip],
            capabilities: ['chip-list'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matExpansionPanel,
        {
            tag: ELEMENT_TAGS.matExpansionPanel,
            kind: 'mat-expansion-panel',
            nodeType: 'Custom:na-mat-expansion-panel',
            defaultStyles: MAT_EXPANSION_PANEL_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matExpansionPanelHeader,
                ELEMENT_TAGS.view,
            ],
            capabilities: ['expansion'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matExpansionPanelHeader,
        {
            tag: ELEMENT_TAGS.matExpansionPanelHeader,
            kind: 'mat-expansion-panel-header',
            nodeType: 'Custom:na-mat-expansion-panel-header',
            defaultStyles: MAT_EXPANSION_PANEL_HEADER_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matExpansionPanelTitle,
                ELEMENT_TAGS.matExpansionPanelDescription,
            ],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matExpansionPanelTitle,
        {
            tag: ELEMENT_TAGS.matExpansionPanelTitle,
            kind: 'mat-expansion-panel-title',
            nodeType: 'Custom:na-mat-expansion-panel-title',
            defaultStyles: MAT_EXPANSION_PANEL_TITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matExpansionPanelDescription,
        {
            tag: ELEMENT_TAGS.matExpansionPanelDescription,
            kind: 'mat-expansion-panel-description',
            nodeType: 'Custom:na-mat-expansion-panel-description',
            defaultStyles: MAT_EXPANSION_PANEL_DESCRIPTION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matStepper,
        {
            tag: ELEMENT_TAGS.matStepper,
            kind: 'mat-stepper',
            nodeType: 'Custom:na-mat-stepper',
            defaultStyles: MAT_STEPPER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matStep],
            capabilities: ['stepper'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matStep,
        {
            tag: ELEMENT_TAGS.matStep,
            kind: 'mat-step',
            nodeType: 'Custom:na-mat-step',
            defaultStyles: MAT_STEP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['step'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matPaginator,
        {
            tag: ELEMENT_TAGS.matPaginator,
            kind: 'mat-paginator',
            nodeType: 'Custom:na-mat-paginator',
            defaultStyles: MAT_PAGINATOR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['paginator'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSort,
        {
            tag: ELEMENT_TAGS.matSort,
            kind: 'mat-sort',
            nodeType: 'Custom:na-mat-sort',
            defaultStyles: MAT_SORT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matSortHeader],
            capabilities: ['sort'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSortHeader,
        {
            tag: ELEMENT_TAGS.matSortHeader,
            kind: 'mat-sort-header',
            nodeType: 'Custom:na-mat-sort-header',
            defaultStyles: MAT_SORT_HEADER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matTable,
        {
            tag: ELEMENT_TAGS.matTable,
            kind: 'mat-table',
            nodeType: 'Custom:na-mat-table',
            defaultStyles: MAT_TABLE_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matTableContainer,
                ELEMENT_TAGS.matHeaderRow,
                ELEMENT_TAGS.matRow,
            ],
            capabilities: ['table', 'recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matTableContainer,
        {
            tag: ELEMENT_TAGS.matTableContainer,
            kind: 'mat-table-container',
            nodeType: 'Custom:na-mat-table-container',
            defaultStyles: MAT_TABLE_CONTAINER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matTable],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matRow,
        {
            tag: ELEMENT_TAGS.matRow,
            kind: 'mat-row',
            nodeType: 'Custom:na-mat-row',
            defaultStyles: MAT_ROW_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matCell],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matCell,
        {
            tag: ELEMENT_TAGS.matCell,
            kind: 'mat-cell',
            nodeType: 'Custom:na-mat-cell',
            defaultStyles: MAT_CELL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matHeaderRow,
        {
            tag: ELEMENT_TAGS.matHeaderRow,
            kind: 'mat-header-row',
            nodeType: 'Custom:na-mat-header-row',
            defaultStyles: MAT_HEADER_ROW_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matHeaderCell],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matHeaderCell,
        {
            tag: ELEMENT_TAGS.matHeaderCell,
            kind: 'mat-header-cell',
            nodeType: 'Custom:na-mat-header-cell',
            defaultStyles: MAT_HEADER_CELL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.matColumnDef,
        {
            tag: ELEMENT_TAGS.matColumnDef,
            kind: 'mat-column-def',
            nodeType: 'Custom:na-mat-column-def',
            defaultStyles: MAT_COLUMN_DEF_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.matHeaderCell,
                ELEMENT_TAGS.matCell,
            ],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matSnackBar,
        {
            tag: ELEMENT_TAGS.matSnackBar,
            kind: 'mat-snack-bar',
            nodeType: 'Custom:na-mat-snack-bar',
            defaultStyles: MAT_SNACK_BAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['snackbar'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.liveRegion,
            ],
        },
    ],
    [
        ELEMENT_TAGS.matSnackBarContainer,
        {
            tag: ELEMENT_TAGS.matSnackBarContainer,
            kind: 'mat-snack-bar-container',
            nodeType: 'Custom:na-mat-snack-bar-container',
            defaultStyles: MAT_SNACK_BAR_CONTAINER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.matSnackBar],
            capabilities: ['snackbar'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.matTooltip,
        {
            tag: ELEMENT_TAGS.matTooltip,
            kind: 'mat-tooltip',
            nodeType: 'Custom:na-mat-tooltip',
            defaultStyles: MAT_TOOLTIP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tooltip'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    // ============================================================
    // PrimeNG native reimplementations
    // ============================================================
    [
        ELEMENT_TAGS.pButton,
        {
            tag: ELEMENT_TAGS.pButton,
            kind: 'p-button',
            nodeType: 'Custom:na-p-button',
            defaultStyles: P_BUTTON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pInputText,
        {
            tag: ELEMENT_TAGS.pInputText,
            kind: 'p-inputtext',
            nodeType: 'Custom:na-p-inputtext',
            defaultStyles: P_INPUTTEXT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pInputTextarea,
        {
            tag: ELEMENT_TAGS.pInputTextarea,
            kind: 'p-inputtextarea',
            nodeType: 'Custom:na-p-inputtextarea',
            defaultStyles: P_INPUTTEXTAREA_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pPassword,
        {
            tag: ELEMENT_TAGS.pPassword,
            kind: 'p-password',
            nodeType: 'Custom:na-p-password',
            defaultStyles: P_PASSWORD_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pCheckbox,
        {
            tag: ELEMENT_TAGS.pCheckbox,
            kind: 'p-checkbox',
            nodeType: 'Custom:na-p-checkbox',
            defaultStyles: P_CHECKBOX_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pRadioButton,
        {
            tag: ELEMENT_TAGS.pRadioButton,
            kind: 'p-radiobutton',
            nodeType: 'Custom:na-p-radiobutton',
            defaultStyles: P_RADIOBUTTON_DEFAULTS,
            allowedChildren: [],
            capabilities: ['radio'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pDropdown,
        {
            tag: ELEMENT_TAGS.pDropdown,
            kind: 'p-dropdown',
            nodeType: 'Custom:na-p-dropdown',
            defaultStyles: P_DROPDOWN_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['select', 'focus'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pMultiSelect,
        {
            tag: ELEMENT_TAGS.pMultiSelect,
            kind: 'p-multiselect',
            nodeType: 'Custom:na-p-multiselect',
            defaultStyles: P_MULTISELECT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['multiselect', 'focus'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pAutoComplete,
        {
            tag: ELEMENT_TAGS.pAutoComplete,
            kind: 'p-autocomplete',
            nodeType: 'Custom:na-p-autocomplete',
            defaultStyles: P_AUTOCOMPLETE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['autocomplete', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pCalendar,
        {
            tag: ELEMENT_TAGS.pCalendar,
            kind: 'p-calendar',
            nodeType: 'Custom:na-p-calendar',
            defaultStyles: P_CALENDAR_DEFAULTS,
            allowedChildren: [],
            capabilities: ['calendar', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pDatePicker,
        {
            tag: ELEMENT_TAGS.pDatePicker,
            kind: 'p-datepicker',
            nodeType: 'Custom:na-p-datepicker',
            defaultStyles: P_DATEPICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['datepicker', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pInputNumber,
        {
            tag: ELEMENT_TAGS.pInputNumber,
            kind: 'p-inputnumber',
            nodeType: 'Custom:na-p-inputnumber',
            defaultStyles: P_INPUTNUMBER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus', 'spin'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pInputMask,
        {
            tag: ELEMENT_TAGS.pInputMask,
            kind: 'p-inputmask',
            nodeType: 'Custom:na-p-inputmask',
            defaultStyles: P_INPUTMASK_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pSlider,
        {
            tag: ELEMENT_TAGS.pSlider,
            kind: 'p-slider',
            nodeType: 'Custom:na-p-slider',
            defaultStyles: P_SLIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['slider'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pRating,
        {
            tag: ELEMENT_TAGS.pRating,
            kind: 'p-rating',
            nodeType: 'Custom:na-p-rating',
            defaultStyles: P_RATING_DEFAULTS,
            allowedChildren: [],
            capabilities: ['rating'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pColorPicker,
        {
            tag: ELEMENT_TAGS.pColorPicker,
            kind: 'p-colorpicker',
            nodeType: 'Custom:na-p-colorpicker',
            defaultStyles: P_COLORPICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['colorpicker'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pToggleButton,
        {
            tag: ELEMENT_TAGS.pToggleButton,
            kind: 'p-togglebutton',
            nodeType: 'Custom:na-p-togglebutton',
            defaultStyles: P_TOGGLEBUTTON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press', 'toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.pressed,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pTriStateCheckbox,
        {
            tag: ELEMENT_TAGS.pTriStateCheckbox,
            kind: 'p-tristatecheckbox',
            nodeType: 'Custom:na-p-tristatecheckbox',
            defaultStyles: P_TRISTATECHECKBOX_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle', 'tristate'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pListbox,
        {
            tag: ELEMENT_TAGS.pListbox,
            kind: 'p-listbox',
            nodeType: 'Custom:na-p-listbox',
            defaultStyles: P_LISTBOX_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['listbox'],
            recyclesView: true,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pChips,
        {
            tag: ELEMENT_TAGS.pChips,
            kind: 'p-chips',
            nodeType: 'Custom:na-p-chips',
            defaultStyles: P_CHIPS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pChip],
            capabilities: ['chips'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pTreeSelect,
        {
            tag: ELEMENT_TAGS.pTreeSelect,
            kind: 'p-treeselect',
            nodeType: 'Custom:na-p-treeselect',
            defaultStyles: P_TREESELECT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['treeselect'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pEditor,
        {
            tag: ELEMENT_TAGS.pEditor,
            kind: 'p-editor',
            nodeType: 'Custom:na-p-editor',
            defaultStyles: P_EDITOR_DEFAULTS,
            allowedChildren: [],
            capabilities: ['editor'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pTable,
        {
            tag: ELEMENT_TAGS.pTable,
            kind: 'p-table',
            nodeType: 'Custom:na-p-table',
            defaultStyles: P_TABLE_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.pColumn,
                ELEMENT_TAGS.pRow,
                ELEMENT_TAGS.pRowExpansion,
            ],
            capabilities: ['table', 'sort', 'filter', 'paginate', 'recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pColumn,
        {
            tag: ELEMENT_TAGS.pColumn,
            kind: 'p-column',
            nodeType: 'Custom:na-p-column',
            defaultStyles: P_COLUMN_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pRow,
        {
            tag: ELEMENT_TAGS.pRow,
            kind: 'p-row',
            nodeType: 'Custom:na-p-row',
            defaultStyles: P_ROW_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pColumn],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pRowExpansion,
        {
            tag: ELEMENT_TAGS.pRowExpansion,
            kind: 'p-rowexpansion',
            nodeType: 'Custom:na-p-rowexpansion',
            defaultStyles: P_ROWEXPANSION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['rowexpansion'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDataView,
        {
            tag: ELEMENT_TAGS.pDataView,
            kind: 'p-dataview',
            nodeType: 'Custom:na-p-dataview',
            defaultStyles: P_DATAVIEW_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.pDataViewLayoutOptions,
                ELEMENT_TAGS.pDataViewGrid,
                ELEMENT_TAGS.pDataViewList,
            ],
            capabilities: ['dataview', 'layout', 'recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDataViewLayoutOptions,
        {
            tag: ELEMENT_TAGS.pDataViewLayoutOptions,
            kind: 'p-dataviewlayoutoptions',
            nodeType: 'Custom:na-p-dataviewlayoutoptions',
            defaultStyles: P_DATAVIEWLAYOUTOPTIONS_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDataViewGrid,
        {
            tag: ELEMENT_TAGS.pDataViewGrid,
            kind: 'p-dataviewgrid',
            nodeType: 'Custom:na-p-dataviewgrid',
            defaultStyles: P_DATAVIEWGRID_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['grid'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDataViewList,
        {
            tag: ELEMENT_TAGS.pDataViewList,
            kind: 'p-dataviewlist',
            nodeType: 'Custom:na-p-dataviewlist',
            defaultStyles: P_DATAVIEWLIST_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['list'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTree,
        {
            tag: ELEMENT_TAGS.pTree,
            kind: 'p-tree',
            nodeType: 'Custom:na-p-tree',
            defaultStyles: P_TREE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pTreeNode],
            capabilities: ['tree'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTreeNode,
        {
            tag: ELEMENT_TAGS.pTreeNode,
            kind: 'p-treenode',
            nodeType: 'Custom:na-p-treenode',
            defaultStyles: P_TREENODE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pTreeNode],
            capabilities: ['treenode'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTreeTable,
        {
            tag: ELEMENT_TAGS.pTreeTable,
            kind: 'p-treetable',
            nodeType: 'Custom:na-p-treetable',
            defaultStyles: P_TREETABLE_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.pColumn,
                ELEMENT_TAGS.pRow,
                ELEMENT_TAGS.pTreeNode,
            ],
            capabilities: ['treetable', 'recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pOrderList,
        {
            tag: ELEMENT_TAGS.pOrderList,
            kind: 'p-orderlist',
            nodeType: 'Custom:na-p-orderlist',
            defaultStyles: P_ORDERLIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['orderlist', 'reorder'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pPickList,
        {
            tag: ELEMENT_TAGS.pPickList,
            kind: 'p-picklist',
            nodeType: 'Custom:na-p-picklist',
            defaultStyles: P_PICKLIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pListbox],
            capabilities: ['picklist', 'transfer'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pCarousel,
        {
            tag: ELEMENT_TAGS.pCarousel,
            kind: 'p-carousel',
            nodeType: 'Custom:na-p-carousel',
            defaultStyles: P_CAROUSEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['carousel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pGalleria,
        {
            tag: ELEMENT_TAGS.pGalleria,
            kind: 'p-galleria',
            nodeType: 'Custom:na-p-galleria',
            defaultStyles: P_GALLERIA_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['galleria'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDialog,
        {
            tag: ELEMENT_TAGS.pDialog,
            kind: 'p-dialog',
            nodeType: 'Custom:na-p-dialog',
            defaultStyles: P_DIALOG_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['dialog'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.modal,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pSidebar,
        {
            tag: ELEMENT_TAGS.pSidebar,
            kind: 'p-sidebar',
            nodeType: 'Custom:na-p-sidebar',
            defaultStyles: P_SIDEBAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['sidebar'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pOverlayPanel,
        {
            tag: ELEMENT_TAGS.pOverlayPanel,
            kind: 'p-overlaypanel',
            nodeType: 'Custom:na-p-overlaypanel',
            defaultStyles: P_OVERLAYPANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['overlaypanel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTooltip,
        {
            tag: ELEMENT_TAGS.pTooltip,
            kind: 'p-tooltip',
            nodeType: 'Custom:na-p-tooltip',
            defaultStyles: P_TOOLTIP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tooltip'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pToast,
        {
            tag: ELEMENT_TAGS.pToast,
            kind: 'p-toast',
            nodeType: 'Custom:na-p-toast',
            defaultStyles: P_TOAST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMessage],
            capabilities: ['toast'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.liveRegion,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pMessage,
        {
            tag: ELEMENT_TAGS.pMessage,
            kind: 'p-message',
            nodeType: 'Custom:na-p-message',
            defaultStyles: P_MESSAGE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['message'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pMessages,
        {
            tag: ELEMENT_TAGS.pMessages,
            kind: 'p-messages',
            nodeType: 'Custom:na-p-messages',
            defaultStyles: P_MESSAGES_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMessage],
            capabilities: ['messages'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pProgressBar,
        {
            tag: ELEMENT_TAGS.pProgressBar,
            kind: 'p-progressbar',
            nodeType: 'Custom:na-p-progressbar',
            defaultStyles: P_PROGRESSBAR_DEFAULTS,
            allowedChildren: [],
            capabilities: ['progress'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pProgressSpinner,
        {
            tag: ELEMENT_TAGS.pProgressSpinner,
            kind: 'p-progressspinner',
            nodeType: 'Custom:na-p-progressspinner',
            defaultStyles: P_PROGRESSSPINNER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['progress'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSkeleton,
        {
            tag: ELEMENT_TAGS.pSkeleton,
            kind: 'p-skeleton',
            nodeType: 'Custom:na-p-skeleton',
            defaultStyles: P_SKELETON_DEFAULTS,
            allowedChildren: [],
            capabilities: ['skeleton'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pBlockUI,
        {
            tag: ELEMENT_TAGS.pBlockUI,
            kind: 'p-blockui',
            nodeType: 'Custom:na-p-blockui',
            defaultStyles: P_BLOCKUI_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['blockui'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pCard,
        {
            tag: ELEMENT_TAGS.pCard,
            kind: 'p-card',
            nodeType: 'Custom:na-p-card',
            defaultStyles: P_CARD_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['card'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDivider,
        {
            tag: ELEMENT_TAGS.pDivider,
            kind: 'p-divider',
            nodeType: 'Custom:na-p-divider',
            defaultStyles: P_DIVIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pFieldset,
        {
            tag: ELEMENT_TAGS.pFieldset,
            kind: 'p-fieldset',
            nodeType: 'Custom:na-p-fieldset',
            defaultStyles: P_FIELDSET_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['fieldset'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pPanel,
        {
            tag: ELEMENT_TAGS.pPanel,
            kind: 'p-panel',
            nodeType: 'Custom:na-p-panel',
            defaultStyles: P_PANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['panel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSplitter,
        {
            tag: ELEMENT_TAGS.pSplitter,
            kind: 'p-splitter',
            nodeType: 'Custom:na-p-splitter',
            defaultStyles: P_SPLITTER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pSplitterPanel],
            capabilities: ['splitter'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSplitterPanel,
        {
            tag: ELEMENT_TAGS.pSplitterPanel,
            kind: 'p-splitterpanel',
            nodeType: 'Custom:na-p-splitterpanel',
            defaultStyles: P_SPLITTERPANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pScrollPanel,
        {
            tag: ELEMENT_TAGS.pScrollPanel,
            kind: 'p-scrollpanel',
            nodeType: 'Custom:na-p-scrollpanel',
            defaultStyles: P_SCROLLPANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['scrollpanel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTabView,
        {
            tag: ELEMENT_TAGS.pTabView,
            kind: 'p-tabview',
            nodeType: 'Custom:na-p-tabview',
            defaultStyles: P_TABVIEW_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pTabPanel],
            capabilities: ['tabs'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTabPanel,
        {
            tag: ELEMENT_TAGS.pTabPanel,
            kind: 'p-tabpanel',
            nodeType: 'Custom:na-p-tabpanel',
            defaultStyles: P_TABPANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tabpanel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pAccordion,
        {
            tag: ELEMENT_TAGS.pAccordion,
            kind: 'p-accordion',
            nodeType: 'Custom:na-p-accordion',
            defaultStyles: P_ACCORDION_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pAccordionTab],
            capabilities: ['accordion'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pAccordionTab,
        {
            tag: ELEMENT_TAGS.pAccordionTab,
            kind: 'p-accordiontab',
            nodeType: 'Custom:na-p-accordiontab',
            defaultStyles: P_ACCORDIONTAB_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['accordiontab'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pMenu,
        {
            tag: ELEMENT_TAGS.pMenu,
            kind: 'p-menu',
            nodeType: 'Custom:na-p-menu',
            defaultStyles: P_MENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['menu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pMenuitem,
        {
            tag: ELEMENT_TAGS.pMenuitem,
            kind: 'p-menuitem',
            nodeType: 'Custom:na-p-menuitem',
            defaultStyles: P_MENUITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pTieredMenu,
        {
            tag: ELEMENT_TAGS.pTieredMenu,
            kind: 'p-tieredmenu',
            nodeType: 'Custom:na-p-tieredmenu',
            defaultStyles: P_TIEREDMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['menu', 'tiered'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSlideMenu,
        {
            tag: ELEMENT_TAGS.pSlideMenu,
            kind: 'p-slidemenu',
            nodeType: 'Custom:na-p-slidemenu',
            defaultStyles: P_SLIDEMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['menu', 'slide'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSteps,
        {
            tag: ELEMENT_TAGS.pSteps,
            kind: 'p-steps',
            nodeType: 'Custom:na-p-steps',
            defaultStyles: P_STEPS_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['steps'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pBreadcrumb,
        {
            tag: ELEMENT_TAGS.pBreadcrumb,
            kind: 'p-breadcrumb',
            nodeType: 'Custom:na-p-breadcrumb',
            defaultStyles: P_BREADCRUMB_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['breadcrumb'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pMenuBar,
        {
            tag: ELEMENT_TAGS.pMenuBar,
            kind: 'p-menubar',
            nodeType: 'Custom:na-p-menubar',
            defaultStyles: P_MENUBAR_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['menubar'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTabMenu,
        {
            tag: ELEMENT_TAGS.pTabMenu,
            kind: 'p-tabmenu',
            nodeType: 'Custom:na-p-tabmenu',
            defaultStyles: P_TABMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['tabmenu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pContextMenu,
        {
            tag: ELEMENT_TAGS.pContextMenu,
            kind: 'p-contextmenu',
            nodeType: 'Custom:na-p-contextmenu',
            defaultStyles: P_CONTEXTMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['contextmenu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pDock,
        {
            tag: ELEMENT_TAGS.pDock,
            kind: 'p-dock',
            nodeType: 'Custom:na-p-dock',
            defaultStyles: P_DOCK_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['dock'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pMegaMenu,
        {
            tag: ELEMENT_TAGS.pMegaMenu,
            kind: 'p-megamenu',
            nodeType: 'Custom:na-p-megamenu',
            defaultStyles: P_MEGAMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['megamenu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pPanelMenu,
        {
            tag: ELEMENT_TAGS.pPanelMenu,
            kind: 'p-panelmenu',
            nodeType: 'Custom:na-p-panelmenu',
            defaultStyles: P_PANELMENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pMenuitem],
            capabilities: ['panelmenu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pChart,
        {
            tag: ELEMENT_TAGS.pChart,
            kind: 'p-chart',
            nodeType: 'Custom:na-p-chart',
            defaultStyles: P_CHART_DEFAULTS,
            allowedChildren: [],
            capabilities: ['chart'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pGMap,
        {
            tag: ELEMENT_TAGS.pGMap,
            kind: 'p-gmap',
            nodeType: 'Custom:na-p-gmap',
            defaultStyles: P_GMAP_DEFAULTS,
            allowedChildren: [],
            capabilities: ['gmap'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pSignature,
        {
            tag: ELEMENT_TAGS.pSignature,
            kind: 'p-signature',
            nodeType: 'Custom:na-p-signature',
            defaultStyles: P_SIGNATURE_DEFAULTS,
            allowedChildren: [],
            capabilities: ['signature'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pFileUpload,
        {
            tag: ELEMENT_TAGS.pFileUpload,
            kind: 'p-fileupload',
            nodeType: 'Custom:na-p-fileupload',
            defaultStyles: P_FILEUPLOAD_DEFAULTS,
            allowedChildren: [],
            capabilities: ['fileupload'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pTerminal,
        {
            tag: ELEMENT_TAGS.pTerminal,
            kind: 'p-terminal',
            nodeType: 'Custom:na-p-terminal',
            defaultStyles: P_TERMINAL_DEFAULTS,
            allowedChildren: [],
            capabilities: ['terminal'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pPrint,
        {
            tag: ELEMENT_TAGS.pPrint,
            kind: 'p-print',
            nodeType: 'Custom:na-p-print',
            defaultStyles: P_PRINT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['print'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pQrCode,
        {
            tag: ELEMENT_TAGS.pQrCode,
            kind: 'p-qrcode',
            nodeType: 'Custom:na-p-qrcode',
            defaultStyles: P_QRCODE_DEFAULTS,
            allowedChildren: [],
            capabilities: ['qrcode'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pCaptcha,
        {
            tag: ELEMENT_TAGS.pCaptcha,
            kind: 'p-captcha',
            nodeType: 'Custom:na-p-captcha',
            defaultStyles: P_CAPTCHA_DEFAULTS,
            allowedChildren: [],
            capabilities: ['captcha'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pKnob,
        {
            tag: ELEMENT_TAGS.pKnob,
            kind: 'p-knob',
            nodeType: 'Custom:na-p-knob',
            defaultStyles: P_KNOB_DEFAULTS,
            allowedChildren: [],
            capabilities: ['knob'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pInputSwitch,
        {
            tag: ELEMENT_TAGS.pInputSwitch,
            kind: 'p-inputswitch',
            nodeType: 'Custom:na-p-inputswitch',
            defaultStyles: P_INPUTSWITCH_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pBadge,
        {
            tag: ELEMENT_TAGS.pBadge,
            kind: 'p-badge',
            nodeType: 'Custom:na-p-badge',
            defaultStyles: P_BADGE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['badge'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pTag,
        {
            tag: ELEMENT_TAGS.pTag,
            kind: 'p-tag',
            nodeType: 'Custom:na-p-tag',
            defaultStyles: P_TAG_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tag'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pAvatar,
        {
            tag: ELEMENT_TAGS.pAvatar,
            kind: 'p-avatar',
            nodeType: 'Custom:na-p-avatar',
            defaultStyles: P_AVATAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['avatar'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.pAvatarGroup,
        {
            tag: ELEMENT_TAGS.pAvatarGroup,
            kind: 'p-avatargroup',
            nodeType: 'Custom:na-p-avatargroup',
            defaultStyles: P_AVATARGROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pAvatar],
            capabilities: ['avatargroup'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pChip,
        {
            tag: ELEMENT_TAGS.pChip,
            kind: 'p-chip',
            nodeType: 'Custom:na-p-chip',
            defaultStyles: P_CHIP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['chip'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.removable,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.pScrollTop,
        {
            tag: ELEMENT_TAGS.pScrollTop,
            kind: 'p-scrolltop',
            nodeType: 'Custom:na-p-scrolltop',
            defaultStyles: P_SCROLLTOP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['scrolltop'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pAnimateOnScroll,
        {
            tag: ELEMENT_TAGS.pAnimateOnScroll,
            kind: 'p-animateonscroll',
            nodeType: 'Custom:na-p-animateonscroll',
            defaultStyles: P_ANIMATEONSCROLL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['animateonscroll'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pRipple,
        {
            tag: ELEMENT_TAGS.pRipple,
            kind: 'p-ripple',
            nodeType: 'Custom:na-p-ripple',
            defaultStyles: P_RIPPLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['ripple'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pFocusTrap,
        {
            tag: ELEMENT_TAGS.pFocusTrap,
            kind: 'p-focustrap',
            nodeType: 'Custom:na-p-focustrap',
            defaultStyles: P_FOCUSTRAP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['focustrap'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.pAutoFocus,
        {
            tag: ELEMENT_TAGS.pAutoFocus,
            kind: 'p-autofocus',
            nodeType: 'Custom:na-p-autofocus',
            defaultStyles: P_AUTOFOCUS_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['autofocus'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    // ============================================================
    // NG-ZORRO native reimplementations
    // ============================================================
    [
        ELEMENT_TAGS.nzButton,
        {
            tag: ELEMENT_TAGS.nzButton,
            kind: 'nz-button',
            nodeType: 'Custom:na-nz-button',
            defaultStyles: NZ_BUTTON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzButtonGroup,
        {
            tag: ELEMENT_TAGS.nzButtonGroup,
            kind: 'nz-button-group',
            nodeType: 'Custom:na-nz-button-group',
            defaultStyles: NZ_BUTTON_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzButton],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzIcon,
        {
            tag: ELEMENT_TAGS.nzIcon,
            kind: 'nz-icon',
            nodeType: 'Custom:na-nz-icon',
            defaultStyles: NZ_ICON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['icon'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDropDown,
        {
            tag: ELEMENT_TAGS.nzDropDown,
            kind: 'nz-dropdown',
            nodeType: 'Custom:na-nz-dropdown',
            defaultStyles: NZ_DROPDOWN_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzDropDownButton, ELEMENT_TAGS.nzMenu],
            capabilities: ['dropdown'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDropDownButton,
        {
            tag: ELEMENT_TAGS.nzDropDownButton,
            kind: 'nz-dropdown-button',
            nodeType: 'Custom:na-nz-dropdown-button',
            defaultStyles: NZ_DROPDOWN_BUTTON_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzMenu,
        {
            tag: ELEMENT_TAGS.nzMenu,
            kind: 'nz-menu',
            nodeType: 'Custom:na-nz-menu',
            defaultStyles: NZ_MENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzMenuItem, ELEMENT_TAGS.nzSubMenu, ELEMENT_TAGS.nzDivider],
            capabilities: ['menu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzMenuItem,
        {
            tag: ELEMENT_TAGS.nzMenuItem,
            kind: 'nz-menu-item',
            nodeType: 'Custom:na-nz-menu-item',
            defaultStyles: NZ_MENU_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzSubMenu,
        {
            tag: ELEMENT_TAGS.nzSubMenu,
            kind: 'nz-sub-menu',
            nodeType: 'Custom:na-nz-sub-menu',
            defaultStyles: NZ_SUB_MENU_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzMenu, ELEMENT_TAGS.nzMenuItem],
            capabilities: ['submenu'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDivider,
        {
            tag: ELEMENT_TAGS.nzDivider,
            kind: 'nz-divider',
            nodeType: 'Custom:na-nz-divider',
            defaultStyles: NZ_DIVIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzLayout,
        {
            tag: ELEMENT_TAGS.nzLayout,
            kind: 'nz-layout',
            nodeType: 'Custom:na-nz-layout',
            defaultStyles: NZ_LAYOUT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzHeader, ELEMENT_TAGS.nzContent, ELEMENT_TAGS.nzSider, ELEMENT_TAGS.nzFooter],
            capabilities: ['layout'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzHeader,
        {
            tag: ELEMENT_TAGS.nzHeader,
            kind: 'nz-header',
            nodeType: 'Custom:na-nz-header',
            defaultStyles: NZ_HEADER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzContent,
        {
            tag: ELEMENT_TAGS.nzContent,
            kind: 'nz-content',
            nodeType: 'Custom:na-nz-content',
            defaultStyles: NZ_CONTENT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSider,
        {
            tag: ELEMENT_TAGS.nzSider,
            kind: 'nz-sider',
            nodeType: 'Custom:na-nz-sider',
            defaultStyles: NZ_SIDER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['sider'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzFooter,
        {
            tag: ELEMENT_TAGS.nzFooter,
            kind: 'nz-footer',
            nodeType: 'Custom:na-nz-footer',
            defaultStyles: NZ_FOOTER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzGrid,
        {
            tag: ELEMENT_TAGS.nzGrid,
            kind: 'nz-grid',
            nodeType: 'Custom:na-nz-grid',
            defaultStyles: NZ_GRID_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzRow],
            capabilities: ['grid'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzRow,
        {
            tag: ELEMENT_TAGS.nzRow,
            kind: 'nz-row',
            nodeType: 'Custom:na-nz-row',
            defaultStyles: NZ_ROW_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzCol],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCol,
        {
            tag: ELEMENT_TAGS.nzCol,
            kind: 'nz-col',
            nodeType: 'Custom:na-nz-col',
            defaultStyles: NZ_COL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSpace,
        {
            tag: ELEMENT_TAGS.nzSpace,
            kind: 'nz-space',
            nodeType: 'Custom:na-nz-space',
            defaultStyles: NZ_SPACE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTypography,
        {
            tag: ELEMENT_TAGS.nzTypography,
            kind: 'nz-typography',
            nodeType: 'Custom:na-nz-typography',
            defaultStyles: NZ_TYPOGRAPHY_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTitle, ELEMENT_TAGS.nzParagraph, ELEMENT_TAGS.nzText, ELEMENT_TAGS.nzLink],
            capabilities: ['typography'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTitle,
        {
            tag: ELEMENT_TAGS.nzTitle,
            kind: 'nz-title',
            nodeType: 'Custom:na-nz-title',
            defaultStyles: NZ_TITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzParagraph,
        {
            tag: ELEMENT_TAGS.nzParagraph,
            kind: 'nz-paragraph',
            nodeType: 'Custom:na-nz-paragraph',
            defaultStyles: NZ_PARAGRAPH_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzText,
        {
            tag: ELEMENT_TAGS.nzText,
            kind: 'nz-text',
            nodeType: 'Custom:na-nz-text',
            defaultStyles: NZ_TEXT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzLink,
        {
            tag: ELEMENT_TAGS.nzLink,
            kind: 'nz-link',
            nodeType: 'Custom:na-nz-link',
            defaultStyles: NZ_LINK_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzBreadCrumb,
        {
            tag: ELEMENT_TAGS.nzBreadCrumb,
            kind: 'nz-breadcrumb',
            nodeType: 'Custom:na-nz-breadcrumb',
            defaultStyles: NZ_BREADCRUMB_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzBreadcrumbItem, ELEMENT_TAGS.nzBreadcrumbSeparator],
            capabilities: ['breadcrumb'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzBreadcrumbItem,
        {
            tag: ELEMENT_TAGS.nzBreadcrumbItem,
            kind: 'nz-breadcrumb-item',
            nodeType: 'Custom:na-nz-breadcrumb-item',
            defaultStyles: NZ_BREADCRUMB_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzBreadcrumbSeparator,
        {
            tag: ELEMENT_TAGS.nzBreadcrumbSeparator,
            kind: 'nz-breadcrumb-separator',
            nodeType: 'Custom:na-nz-breadcrumb-separator',
            defaultStyles: NZ_BREADCRUMB_SEPARATOR_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPagination,
        {
            tag: ELEMENT_TAGS.nzPagination,
            kind: 'nz-pagination',
            nodeType: 'Custom:na-nz-pagination',
            defaultStyles: NZ_PAGINATION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['pagination'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeader,
        {
            tag: ELEMENT_TAGS.nzPageHeader,
            kind: 'nz-page-header',
            nodeType: 'Custom:na-nz-page-header',
            defaultStyles: NZ_PAGE_HEADER_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzPageHeaderAvatar,
                ELEMENT_TAGS.nzPageHeaderTitle,
                ELEMENT_TAGS.nzPageHeaderSubtitle,
                ELEMENT_TAGS.nzPageHeaderContent,
                ELEMENT_TAGS.nzPageHeaderTags,
                ELEMENT_TAGS.nzPageHeaderExtra,
                ELEMENT_TAGS.nzPageHeaderBack,
                ELEMENT_TAGS.nzPageHeaderFooter,
            ],
            capabilities: ['page-header'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderAvatar,
        {
            tag: ELEMENT_TAGS.nzPageHeaderAvatar,
            kind: 'nz-page-header-avatar',
            nodeType: 'Custom:na-nz-page-header-avatar',
            defaultStyles: NZ_PAGE_HEADER_AVATAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['avatar'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderTitle,
        {
            tag: ELEMENT_TAGS.nzPageHeaderTitle,
            kind: 'nz-page-header-title',
            nodeType: 'Custom:na-nz-page-header-title',
            defaultStyles: NZ_PAGE_HEADER_TITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderSubtitle,
        {
            tag: ELEMENT_TAGS.nzPageHeaderSubtitle,
            kind: 'nz-page-header-subtitle',
            nodeType: 'Custom:na-nz-page-header-subtitle',
            defaultStyles: NZ_PAGE_HEADER_SUBTITLE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderContent,
        {
            tag: ELEMENT_TAGS.nzPageHeaderContent,
            kind: 'nz-page-header-content',
            nodeType: 'Custom:na-nz-page-header-content',
            defaultStyles: NZ_PAGE_HEADER_CONTENT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderTags,
        {
            tag: ELEMENT_TAGS.nzPageHeaderTags,
            kind: 'nz-page-header-tags',
            nodeType: 'Custom:na-nz-page-header-tags',
            defaultStyles: NZ_PAGE_HEADER_TAGS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTag],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderExtra,
        {
            tag: ELEMENT_TAGS.nzPageHeaderExtra,
            kind: 'nz-page-header-extra',
            nodeType: 'Custom:na-nz-page-header-extra',
            defaultStyles: NZ_PAGE_HEADER_EXTRA_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderBack,
        {
            tag: ELEMENT_TAGS.nzPageHeaderBack,
            kind: 'nz-page-header-back',
            nodeType: 'Custom:na-nz-page-header-back',
            defaultStyles: NZ_PAGE_HEADER_BACK_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['press'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPageHeaderFooter,
        {
            tag: ELEMENT_TAGS.nzPageHeaderFooter,
            kind: 'nz-page-header-footer',
            nodeType: 'Custom:na-nz-page-header-footer',
            defaultStyles: NZ_PAGE_HEADER_FOOTER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSteps,
        {
            tag: ELEMENT_TAGS.nzSteps,
            kind: 'nz-steps',
            nodeType: 'Custom:na-nz-steps',
            defaultStyles: NZ_STEPS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzStep],
            capabilities: ['steps'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzStep,
        {
            tag: ELEMENT_TAGS.nzStep,
            kind: 'nz-step',
            nodeType: 'Custom:na-nz-step',
            defaultStyles: NZ_STEP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['step'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzProgress,
        {
            tag: ELEMENT_TAGS.nzProgress,
            kind: 'nz-progress',
            nodeType: 'Custom:na-nz-progress',
            defaultStyles: NZ_PROGRESS_DEFAULTS,
            allowedChildren: [],
            capabilities: ['progress'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSpin,
        {
            tag: ELEMENT_TAGS.nzSpin,
            kind: 'nz-spin',
            nodeType: 'Custom:na-nz-spin',
            defaultStyles: NZ_SPIN_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['spin'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzAlert,
        {
            tag: ELEMENT_TAGS.nzAlert,
            kind: 'nz-alert',
            nodeType: 'Custom:na-nz-alert',
            defaultStyles: NZ_ALERT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['alert'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzMessage,
        {
            tag: ELEMENT_TAGS.nzMessage,
            kind: 'nz-message',
            nodeType: 'Custom:na-nz-message',
            defaultStyles: NZ_MESSAGE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['message'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzNotification,
        {
            tag: ELEMENT_TAGS.nzNotification,
            kind: 'nz-notification',
            nodeType: 'Custom:na-nz-notification',
            defaultStyles: NZ_NOTIFICATION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['notification'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzBadge,
        {
            tag: ELEMENT_TAGS.nzBadge,
            kind: 'nz-badge',
            nodeType: 'Custom:na-nz-badge',
            defaultStyles: NZ_BADGE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['badge'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTag,
        {
            tag: ELEMENT_TAGS.nzTag,
            kind: 'nz-tag',
            nodeType: 'Custom:na-nz-tag',
            defaultStyles: NZ_TAG_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tag'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzAvatar,
        {
            tag: ELEMENT_TAGS.nzAvatar,
            kind: 'nz-avatar',
            nodeType: 'Custom:na-nz-avatar',
            defaultStyles: NZ_AVATAR_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['avatar'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzAvatarList,
        {
            tag: ELEMENT_TAGS.nzAvatarList,
            kind: 'nz-avatar-list',
            nodeType: 'Custom:na-nz-avatar-list',
            defaultStyles: NZ_AVATAR_LIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzAvatar],
            capabilities: ['avatargroup'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCard,
        {
            tag: ELEMENT_TAGS.nzCard,
            kind: 'nz-card',
            nodeType: 'Custom:na-nz-card',
            defaultStyles: NZ_CARD_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzCardMeta,
                ELEMENT_TAGS.nzCardGrid,
            ],
            capabilities: ['card'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCardMeta,
        {
            tag: ELEMENT_TAGS.nzCardMeta,
            kind: 'nz-card-meta',
            nodeType: 'Custom:na-nz-card-meta',
            defaultStyles: NZ_CARD_META_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzCardGrid,
        {
            tag: ELEMENT_TAGS.nzCardGrid,
            kind: 'nz-card-grid',
            nodeType: 'Custom:na-nz-card-grid',
            defaultStyles: NZ_CARD_GRID_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzCard],
            capabilities: ['cardgrid'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCarousel,
        {
            tag: ELEMENT_TAGS.nzCarousel,
            kind: 'nz-carousel',
            nodeType: 'Custom:na-nz-carousel',
            defaultStyles: NZ_CAROUSEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['carousel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCollapse,
        {
            tag: ELEMENT_TAGS.nzCollapse,
            kind: 'nz-collapse',
            nodeType: 'Custom:na-nz-collapse',
            defaultStyles: NZ_COLLAPSE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzCollapsePanel],
            capabilities: ['collapse'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCollapsePanel,
        {
            tag: ELEMENT_TAGS.nzCollapsePanel,
            kind: 'nz-collapse-panel',
            nodeType: 'Custom:na-nz-collapse-panel',
            defaultStyles: NZ_COLLAPSE_PANEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['collapsepanel'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDescriptions,
        {
            tag: ELEMENT_TAGS.nzDescriptions,
            kind: 'nz-descriptions',
            nodeType: 'Custom:na-nz-descriptions',
            defaultStyles: NZ_DESCRIPTIONS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzDescriptionsItem],
            capabilities: ['descriptions'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDescriptionsItem,
        {
            tag: ELEMENT_TAGS.nzDescriptionsItem,
            kind: 'nz-descriptions-item',
            nodeType: 'Custom:na-nz-descriptions-item',
            defaultStyles: NZ_DESCRIPTIONS_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzEmpty,
        {
            tag: ELEMENT_TAGS.nzEmpty,
            kind: 'nz-empty',
            nodeType: 'Custom:na-nz-empty',
            defaultStyles: NZ_EMPTY_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['empty'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzList,
        {
            tag: ELEMENT_TAGS.nzList,
            kind: 'nz-list',
            nodeType: 'Custom:na-nz-list',
            defaultStyles: NZ_LIST_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzListItem],
            capabilities: ['list'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzListItem,
        {
            tag: ELEMENT_TAGS.nzListItem,
            kind: 'nz-list-item',
            nodeType: 'Custom:na-nz-list-item',
            defaultStyles: NZ_LIST_ITEM_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzListItemMeta],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzListItemMeta,
        {
            tag: ELEMENT_TAGS.nzListItemMeta,
            kind: 'nz-list-item-meta',
            nodeType: 'Custom:na-nz-list-item-meta',
            defaultStyles: NZ_LIST_ITEM_META_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTable,
        {
            tag: ELEMENT_TAGS.nzTable,
            kind: 'nz-table',
            nodeType: 'Custom:na-nz-table',
            defaultStyles: NZ_TABLE_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzColumnGroup,
                ELEMENT_TAGS.nzThead,
                ELEMENT_TAGS.nzTbody,
                ELEMENT_TAGS.nzExpandableRow,
            ],
            capabilities: ['table', 'sort', 'filter', 'paginate', 'recycle'],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzColumnGroup,
        {
            tag: ELEMENT_TAGS.nzColumnGroup,
            kind: 'nz-column-group',
            nodeType: 'Custom:na-nz-column-group',
            defaultStyles: NZ_COLUMN_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzColumn],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzColumn,
        {
            tag: ELEMENT_TAGS.nzColumn,
            kind: 'nz-column',
            nodeType: 'Custom:na-nz-column',
            defaultStyles: NZ_COLUMN_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTh,
        {
            tag: ELEMENT_TAGS.nzTh,
            kind: 'nz-th',
            nodeType: 'Custom:na-nz-th',
            defaultStyles: NZ_TH_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: true,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTd,
        {
            tag: ELEMENT_TAGS.nzTd,
            kind: 'nz-td',
            nodeType: 'Custom:na-nz-td',
            defaultStyles: NZ_TD_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: true,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTr,
        {
            tag: ELEMENT_TAGS.nzTr,
            kind: 'nz-tr',
            nodeType: 'Custom:na-nz-tr',
            defaultStyles: NZ_TR_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTh, ELEMENT_TAGS.nzTd],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzThead,
        {
            tag: ELEMENT_TAGS.nzThead,
            kind: 'nz-thead',
            nodeType: 'Custom:na-nz-thead',
            defaultStyles: NZ_THEAD_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTr],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTbody,
        {
            tag: ELEMENT_TAGS.nzTbody,
            kind: 'nz-tbody',
            nodeType: 'Custom:na-nz-tbody',
            defaultStyles: NZ_TBODY_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTr],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzExpandableRow,
        {
            tag: ELEMENT_TAGS.nzExpandableRow,
            kind: 'nz-expandable-row',
            nodeType: 'Custom:na-nz-expandable-row',
            defaultStyles: NZ_EXPANDABLE_ROW_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['expand'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSelection,
        {
            tag: ELEMENT_TAGS.nzSelection,
            kind: 'nz-selection',
            nodeType: 'Custom:na-nz-selection',
            defaultStyles: NZ_SELECTION_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzCheckbox, ELEMENT_TAGS.nzRadio],
            capabilities: [],
            recyclesView: true,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzRadio,
        {
            tag: ELEMENT_TAGS.nzRadio,
            kind: 'nz-radio',
            nodeType: 'Custom:na-nz-radio',
            defaultStyles: NZ_RADIO_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['radio'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzRadioGroup,
        {
            tag: ELEMENT_TAGS.nzRadioGroup,
            kind: 'nz-radio-group',
            nodeType: 'Custom:na-nz-radio-group',
            defaultStyles: NZ_RADIO_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzRadio],
            capabilities: ['radio-group'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzCheckbox,
        {
            tag: ELEMENT_TAGS.nzCheckbox,
            kind: 'nz-checkbox',
            nodeType: 'Custom:na-nz-checkbox',
            defaultStyles: NZ_CHECKBOX_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['checkbox'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzCheckboxGroup,
        {
            tag: ELEMENT_TAGS.nzCheckboxGroup,
            kind: 'nz-checkbox-group',
            nodeType: 'Custom:na-nz-checkbox-group',
            defaultStyles: NZ_CHECKBOX_GROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzCheckbox],
            capabilities: ['checkbox-group'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzSwitch,
        {
            tag: ELEMENT_TAGS.nzSwitch,
            kind: 'nz-switch',
            nodeType: 'Custom:na-nz-switch',
            defaultStyles: NZ_SWITCH_DEFAULTS,
            allowedChildren: [],
            capabilities: ['toggle'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.checked,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzSlider,
        {
            tag: ELEMENT_TAGS.nzSlider,
            kind: 'nz-slider',
            nodeType: 'Custom:na-nz-slider',
            defaultStyles: NZ_SLIDER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['slider'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzRate,
        {
            tag: ELEMENT_TAGS.nzRate,
            kind: 'nz-rate',
            nodeType: 'Custom:na-nz-rate',
            defaultStyles: NZ_RATE_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['rate'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzInput,
        {
            tag: ELEMENT_TAGS.nzInput,
            kind: 'nz-input',
            nodeType: 'Custom:na-nz-input',
            defaultStyles: NZ_INPUT_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzInputGroup,
        {
            tag: ELEMENT_TAGS.nzInputGroup,
            kind: 'nz-input-group',
            nodeType: 'Custom:na-nz-input-group',
            defaultStyles: NZ_INPUT_GROUP_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzInput,
                ELEMENT_TAGS.nzSelect,
                ELEMENT_TAGS.nzButton,
            ],
            capabilities: ['input-group'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTextArea,
        {
            tag: ELEMENT_TAGS.nzTextArea,
            kind: 'nz-textarea',
            nodeType: 'Custom:na-nz-textarea',
            defaultStyles: NZ_TEXTAREA_DEFAULTS,
            allowedChildren: [],
            capabilities: ['text-input', 'focus'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzSelect,
        {
            tag: ELEMENT_TAGS.nzSelect,
            kind: 'nz-select',
            nodeType: 'Custom:na-nz-select',
            defaultStyles: NZ_SELECT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzOption, ELEMENT_TAGS.nzOptGroup],
            capabilities: ['select', 'focus'],
            recyclesView: false,
            hostsText: false,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.hint,
                ACCESSIBILITY_ATTRIBUTES.disabled,
                ACCESSIBILITY_ATTRIBUTES.role,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzOption,
        {
            tag: ELEMENT_TAGS.nzOption,
            kind: 'nz-option',
            nodeType: 'Custom:na-nz-option',
            defaultStyles: NZ_OPTION_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['option'],
            recyclesView: false,
            hostsText: true,
            accessibility: [
                ACCESSIBILITY_ATTRIBUTES.label,
                ACCESSIBILITY_ATTRIBUTES.role,
                ACCESSIBILITY_ATTRIBUTES.selected,
            ],
        },
    ],
    [
        ELEMENT_TAGS.nzOptGroup,
        {
            tag: ELEMENT_TAGS.nzOptGroup,
            kind: 'nz-optgroup',
            nodeType: 'Custom:na-nz-optgroup',
            defaultStyles: NZ_OPTGROUP_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzOption],
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzAutoComplete,
        {
            tag: ELEMENT_TAGS.nzAutoComplete,
            kind: 'nz-autocomplete',
            nodeType: 'Custom:na-nz-autocomplete',
            defaultStyles: NZ_AUTOCOMPLETE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzOption],
            capabilities: ['autocomplete'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDatePicker,
        {
            tag: ELEMENT_TAGS.nzDatePicker,
            kind: 'nz-date-picker',
            nodeType: 'Custom:na-nz-date-picker',
            defaultStyles: NZ_DATE_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['datepicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzRangePicker,
        {
            tag: ELEMENT_TAGS.nzRangePicker,
            kind: 'nz-range-picker',
            nodeType: 'Custom:na-nz-range-picker',
            defaultStyles: NZ_RANGE_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['rangepicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTimePicker,
        {
            tag: ELEMENT_TAGS.nzTimePicker,
            kind: 'nz-time-picker',
            nodeType: 'Custom:na-nz-time-picker',
            defaultStyles: NZ_TIME_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['timepicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzMonthPicker,
        {
            tag: ELEMENT_TAGS.nzMonthPicker,
            kind: 'nz-month-picker',
            nodeType: 'Custom:na-nz-month-picker',
            defaultStyles: NZ_MONTH_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['monthpicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzYearPicker,
        {
            tag: ELEMENT_TAGS.nzYearPicker,
            kind: 'nz-year-picker',
            nodeType: 'Custom:na-nz-year-picker',
            defaultStyles: NZ_YEAR_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['yearpicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzWeekPicker,
        {
            tag: ELEMENT_TAGS.nzWeekPicker,
            kind: 'nz-week-picker',
            nodeType: 'Custom:na-nz-week-picker',
            defaultStyles: NZ_WEEK_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['weekpicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzQuarterPicker,
        {
            tag: ELEMENT_TAGS.nzQuarterPicker,
            kind: 'nz-quarter-picker',
            nodeType: 'Custom:na-nz-quarter-picker',
            defaultStyles: NZ_QUARTER_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['quarterpicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzCascader,
        {
            tag: ELEMENT_TAGS.nzCascader,
            kind: 'nz-cascader',
            nodeType: 'Custom:na-nz-cascader',
            defaultStyles: NZ_CASCADER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzOption, ELEMENT_TAGS.nzOptGroup],
            capabilities: ['cascader'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTransfer,
        {
            tag: ELEMENT_TAGS.nzTransfer,
            kind: 'nz-transfer',
            nodeType: 'Custom:na-nz-transfer',
            defaultStyles: NZ_TRANSFER_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzList, ELEMENT_TAGS.nzButton],
            capabilities: ['transfer'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTreeSelect,
        {
            tag: ELEMENT_TAGS.nzTreeSelect,
            kind: 'nz-tree-select',
            nodeType: 'Custom:na-nz-tree-select',
            defaultStyles: NZ_TREE_SELECT_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.pTreeNode],
            capabilities: ['treeselect'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzMention,
        {
            tag: ELEMENT_TAGS.nzMention,
            kind: 'nz-mention',
            nodeType: 'Custom:na-nz-mention',
            defaultStyles: NZ_MENTION_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzInput, ELEMENT_TAGS.nzTextArea],
            capabilities: ['mention'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzUpload,
        {
            tag: ELEMENT_TAGS.nzUpload,
            kind: 'nz-upload',
            nodeType: 'Custom:na-nz-upload',
            defaultStyles: NZ_UPLOAD_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['upload'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzForm,
        {
            tag: ELEMENT_TAGS.nzForm,
            kind: 'nz-form',
            nodeType: 'Custom:na-nz-form',
            defaultStyles: NZ_FORM_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzFormItem],
            capabilities: ['form'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzFormItem,
        {
            tag: ELEMENT_TAGS.nzFormItem,
            kind: 'nz-form-item',
            nodeType: 'Custom:na-nz-form-item',
            defaultStyles: NZ_FORM_ITEM_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzFormLabel,
                ELEMENT_TAGS.nzFormControl,
                ELEMENT_TAGS.nzFormRequireIcon,
                ELEMENT_TAGS.nzFormExplain,
                ELEMENT_TAGS.nzFormExtra,
                ELEMENT_TAGS.nzValidateStatus,
            ],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzFormLabel,
        {
            tag: ELEMENT_TAGS.nzFormLabel,
            kind: 'nz-form-label',
            nodeType: 'Custom:na-nz-form-label',
            defaultStyles: NZ_FORM_LABEL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzFormControl,
        {
            tag: ELEMENT_TAGS.nzFormControl,
            kind: 'nz-form-control',
            nodeType: 'Custom:na-nz-form-control',
            defaultStyles: NZ_FORM_CONTROL_DEFAULTS,
            allowedChildren: [
                ELEMENT_TAGS.nzInput,
                ELEMENT_TAGS.nzSelect,
                ELEMENT_TAGS.nzTextArea,
                ELEMENT_TAGS.nzDatePicker,
                ELEMENT_TAGS.nzSwitch,
                ELEMENT_TAGS.nzRadioGroup,
                ELEMENT_TAGS.nzCheckboxGroup,
                ELEMENT_TAGS.nzSlider,
                ELEMENT_TAGS.nzRate,
            ],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzFormRequireIcon,
        {
            tag: ELEMENT_TAGS.nzFormRequireIcon,
            kind: 'nz-form-require-icon',
            nodeType: 'Custom:na-nz-form-require-icon',
            defaultStyles: NZ_FORM_REQUIRE_ICON_DEFAULTS,
            allowedChildren: [],
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzFormExplain,
        {
            tag: ELEMENT_TAGS.nzFormExplain,
            kind: 'nz-form-explain',
            nodeType: 'Custom:na-nz-form-explain',
            defaultStyles: NZ_FORM_EXPLAIN_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzFormExtra,
        {
            tag: ELEMENT_TAGS.nzFormExtra,
            kind: 'nz-form-extra',
            nodeType: 'Custom:na-nz-form-extra',
            defaultStyles: NZ_FORM_EXTRA_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzValidateStatus,
        {
            tag: ELEMENT_TAGS.nzValidateStatus,
            kind: 'nz-validate-status',
            nodeType: 'Custom:na-nz-validate-status',
            defaultStyles: NZ_VALIDATE_STATUS_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzModal,
        {
            tag: ELEMENT_TAGS.nzModal,
            kind: 'nz-modal',
            nodeType: 'Custom:na-nz-modal',
            defaultStyles: NZ_MODAL_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['modal'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzDrawer,
        {
            tag: ELEMENT_TAGS.nzDrawer,
            kind: 'nz-drawer',
            nodeType: 'Custom:na-nz-drawer',
            defaultStyles: NZ_DRAWER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['drawer'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzPopconfirm,
        {
            tag: ELEMENT_TAGS.nzPopconfirm,
            kind: 'nz-popconfirm',
            nodeType: 'Custom:na-nz-popconfirm',
            defaultStyles: NZ_POPCONFIRM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['popconfirm'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzPopover,
        {
            tag: ELEMENT_TAGS.nzPopover,
            kind: 'nz-popover',
            nodeType: 'Custom:na-nz-popover',
            defaultStyles: NZ_POPOVER_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['popover'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTooltip,
        {
            tag: ELEMENT_TAGS.nzTooltip,
            kind: 'nz-tooltip',
            nodeType: 'Custom:na-nz-tooltip',
            defaultStyles: NZ_TOOLTIP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tooltip'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTabs,
        {
            tag: ELEMENT_TAGS.nzTabs,
            kind: 'nz-tabs',
            nodeType: 'Custom:na-nz-tabs',
            defaultStyles: NZ_TABS_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTabSet],
            capabilities: ['tabs'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTabSet,
        {
            tag: ELEMENT_TAGS.nzTabSet,
            kind: 'nz-tab-set',
            nodeType: 'Custom:na-nz-tab-set',
            defaultStyles: NZ_TAB_SET_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTab],
            capabilities: [],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTab,
        {
            tag: ELEMENT_TAGS.nzTab,
            kind: 'nz-tab',
            nodeType: 'Custom:na-nz-tab',
            defaultStyles: NZ_TAB_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['tab'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTour,
        {
            tag: ELEMENT_TAGS.nzTour,
            kind: 'nz-tour',
            nodeType: 'Custom:na-nz-tour',
            defaultStyles: NZ_TOUR_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTourStep],
            capabilities: ['tour'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTourStep,
        {
            tag: ELEMENT_TAGS.nzTourStep,
            kind: 'nz-tour-step',
            nodeType: 'Custom:na-nz-tour-step',
            defaultStyles: NZ_TOUR_STEP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzTimeline,
        {
            tag: ELEMENT_TAGS.nzTimeline,
            kind: 'nz-timeline',
            nodeType: 'Custom:na-nz-timeline',
            defaultStyles: NZ_TIMELINE_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzTimelineItem],
            capabilities: ['timeline'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzTimelineItem,
        {
            tag: ELEMENT_TAGS.nzTimelineItem,
            kind: 'nz-timeline-item',
            nodeType: 'Custom:na-nz-timeline-item',
            defaultStyles: NZ_TIMELINE_ITEM_DEFAULTS,
            allowedChildren: 'any',
            capabilities: [],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzBackTop,
        {
            tag: ELEMENT_TAGS.nzBackTop,
            kind: 'nz-back-top',
            nodeType: 'Custom:na-nz-back-top',
            defaultStyles: NZ_BACK_TOP_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['backtop'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzAffix,
        {
            tag: ELEMENT_TAGS.nzAffix,
            kind: 'nz-affix',
            nodeType: 'Custom:na-nz-affix',
            defaultStyles: NZ_AFFIX_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['affix'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzAnchor,
        {
            tag: ELEMENT_TAGS.nzAnchor,
            kind: 'nz-anchor',
            nodeType: 'Custom:na-nz-anchor',
            defaultStyles: NZ_ANCHOR_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzAnchorLink],
            capabilities: ['anchor'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzAnchorLink,
        {
            tag: ELEMENT_TAGS.nzAnchorLink,
            kind: 'nz-anchor-link',
            nodeType: 'Custom:na-nz-anchor-link',
            defaultStyles: NZ_ANCHOR_LINK_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['anchorlink'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzResult,
        {
            tag: ELEMENT_TAGS.nzResult,
            kind: 'nz-result',
            nodeType: 'Custom:na-nz-result',
            defaultStyles: NZ_RESULT_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['result'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzSkeleton,
        {
            tag: ELEMENT_TAGS.nzSkeleton,
            kind: 'nz-skeleton',
            nodeType: 'Custom:na-nz-skeleton',
            defaultStyles: NZ_SKELETON_DEFAULTS,
            allowedChildren: [],
            capabilities: ['skeleton'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzStatistic,
        {
            tag: ELEMENT_TAGS.nzStatistic,
            kind: 'nz-statistic',
            nodeType: 'Custom:na-nz-statistic',
            defaultStyles: NZ_STATISTIC_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['statistic'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzCountdown,
        {
            tag: ELEMENT_TAGS.nzCountdown,
            kind: 'nz-countdown',
            nodeType: 'Custom:na-nz-countdown',
            defaultStyles: NZ_COUNTDOWN_DEFAULTS,
            allowedChildren: 'any',
            capabilities: ['countdown'],
            recyclesView: false,
            hostsText: true,
        },
    ],
    [
        ELEMENT_TAGS.nzWaterMark,
        {
            tag: ELEMENT_TAGS.nzWaterMark,
            kind: 'nz-watermark',
            nodeType: 'Custom:na-nz-watermark',
            defaultStyles: NZ_WATERMARK_DEFAULTS,
            allowedChildren: [],
            capabilities: ['watermark'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzSegmented,
        {
            tag: ELEMENT_TAGS.nzSegmented,
            kind: 'nz-segmented',
            nodeType: 'Custom:na-nz-segmented',
            defaultStyles: NZ_SEGMENTED_DEFAULTS,
            allowedChildren: [ELEMENT_TAGS.nzButton],
            capabilities: ['segmented'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzColorPicker,
        {
            tag: ELEMENT_TAGS.nzColorPicker,
            kind: 'nz-color-picker',
            nodeType: 'Custom:na-nz-color-picker',
            defaultStyles: NZ_COLOR_PICKER_DEFAULTS,
            allowedChildren: [],
            capabilities: ['colorpicker'],
            recyclesView: false,
            hostsText: false,
        },
    ],
    [
        ELEMENT_TAGS.nzQRCode,
        {
            tag: ELEMENT_TAGS.nzQRCode,
            kind: 'nz-qrcode',
            nodeType: 'Custom:na-nz-qrcode',
            defaultStyles: NZ_QRCODE_DEFAULTS,
            allowedChildren: [],
            capabilities: ['qrcode'],
            recyclesView: false,
            hostsText: false,
        },
    ],
]);
export function getContract(tag) {
    return ELEMENT_CONTRACTS.get(tag);
}
export function isKnownElement(tag) {
    return ELEMENT_CONTRACTS.has(tag);
}
/**
 * Validate a style map against an element contract's applicable properties.
 * Uses the shared style table; throws on unknown or inapplicable keys (§5.3).
 */
export function validateElementStyles(tag, styles) {
    const contract = getContract(tag);
    if (!contract)
        throw new Error(`Unknown element: ${tag}`);
    return validateStyleMap(styles, tag);
}
//# sourceMappingURL=elements.js.map