/**
 * MarketPulse AOT crypto dashboard — Angular Signals +
 * an RxJS quote stream + the `na-candlestick` contract element.
 *
 * The Android host supplies historical Coinbase candles for the selected
 * timeframe and a separate WebSocket stream for live BTC/USD matches.
 */
import {
  animate,
  keyframes,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  computed,
  OnDestroy,
  OnInit,
  provideZonelessChangeDetection,
  signal,
  type ApplicationRef,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  NaCandlestickComponent,
  NaButtonComponent,
  NaTextComponent,
  NaViewComponent,
} from '@angnative/common';
import { provideNativeAngular, provideNativeAnimations } from '@angnative/platform';
import { interval, Subject, type Subscription } from 'rxjs';

interface QuoteBar {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

interface QuotePayload {
  symbol: string;
  feed: string;
  fetchedAt: string;
  bars: QuoteBar[];
  timeframe?: string;
  historical?: boolean;
  capturedAt?: number;
  lastMatch?: { id: string; t: number; p: number; s: number };
  fresh?: boolean;
  streamState?: string;
  error?: string;
}

const TIMEFRAMES = [
  { key: '1m', label: '1 min', durationMs: 60_000 },
  { key: '5m', label: '5 min', durationMs: 300_000 },
  { key: '15m', label: '15 min', durationMs: 900_000 },
  { key: '30m', label: '30 min', durationMs: 1_800_000 },
  { key: '1h', label: '1 hr', durationMs: 3_600_000 },
  { key: '6h', label: '6 hr', durationMs: 21_600_000 },
  { key: '12h', label: '12 hr', durationMs: 43_200_000 },
  { key: '1d', label: '1 day', durationMs: 86_400_000 },
  { key: '1w', label: '1 wk', durationMs: 604_800_000, weekly: true },
] as const;

function priceLabel(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return '$' + value.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
}

const EMPTY_QUOTE_JSON =
  '{"symbol":"","feed":"Coinbase Exchange WebSocket · matches · 30m bars from executed matches · volume from match sizes","fetchedAt":"","fresh":false,"streamState":"connecting","bars":[]}';

@Component({
  selector: 'market-pulse-app',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaCandlestickComponent],
  animations: [
    trigger('flash', [
      state('idle', style({ opacity: 1 })),
      state('flash', style({ opacity: 0.55 })),
      transition('idle => flash', [
        animate(
          '100ms',
          keyframes([
            style({ opacity: 1, offset: 0 }),
            style({ opacity: 0.5, offset: 0.5 }),
            style({ opacity: 0.55, offset: 1 }),
          ]),
        ),
      ]),
    ]),
  ],
  template: `
    <na-view [attr.dir]="arabic() ? 'rtl' : 'ltr'" [attr.lang]="arabic() ? 'ar' : 'en'" [style.width]="viewport().width + 'px'" [style.flexDirection]="'column'" [style.gap]="'14px'">
      <na-view
        [style.flexDirection]="'column'"
        [style.padding]="'18px'"
        [style.gap]="'4px'"
        [style.borderRadius]="'18px'"
        [style.backgroundColor]="'#163B32'"
      >
        <na-view [style.flexDirection]="largeText() ? 'column' : 'row'"
          [style.alignItems]="'center'" [style.justifyContent]="'space-between'" [style.gap]="'8px'">
          <na-text fontSize="12px" fontWeight="bold" color="#A9D7C4"
            [style.width]="(viewport().width - (largeText() ? 36 : 136)) + 'px'"
            [style.minHeight]="textHeight(12)"
            [text]="local('MARKETPULSE  ·  SPOT MARKETS', 'ماركت بالس · السوق الفوري')"></na-text>
          <na-button data-action="language" (click)="toggleLanguage()"
            [text]="local('العربية', 'English')" [attr.dir]="arabic() ? 'ltr' : 'rtl'"
            [style.width]="'92px'" [style.minHeight]="buttonHeight()"
            [style.fontSize]="'14px'" [style.color]="'#163B32'"
            [style.backgroundColor]="'#D9F1E5'" [style.borderRadius]="'12px'"></na-button>
        </na-view>
        <na-text fontSize="17px" fontWeight="bold" color="#FFFFFF" [style.minHeight]="textHeight(17)"
          [text]="local('Bitcoin · BTC/USD', 'بيتكوين · \\u2066BTC/USD\\u2069')"></na-text>
        <na-view [@flash]="flashState()" (@flash.done)="onFlashDone()">
          <na-text dir="ltr" [style.fontSize]="priceSize() + 'px'" fontWeight="bold" color="#FFFFFF"
            [style.width]="(viewport().width - 36) + 'px'"
            [style.minHeight]="textHeight(priceSize())" [text]="lastPrice()"></na-text>
        </na-view>
        <na-text fontSize="13px" fontWeight="bold" color="#D9F1E5" [style.minHeight]="textHeight(13)"
          [attr.aria-live]="'polite'" [text]="connectionLabel()"></na-text>
      </na-view>

      <na-view [style.flexDirection]="wide() ? 'row' : 'column'" [style.alignItems]="'stretch'"
        [style.gap]="'14px'">
        <na-view [style.width]="chartWidth() + 'px'" [style.minWidth]="'0px'"
          [style.flexShrink]="'1'" [style.flexDirection]="'column'"
          [style.padding]="'14px'" [style.gap]="'6px'"
          [style.borderRadius]="'16px'" [style.backgroundColor]="'#FFFFFF'">
          <na-text fontSize="17px" fontWeight="bold" color="#172E27"
            [style.minHeight]="textHeight(17)" [text]="local('Price chart', 'الرسم البياني للسعر')"></na-text>
          <na-text fontSize="13px" color="#4E655D" [style.minHeight]="textHeight(13)"
            [text]="chartLabel()"></na-text>
          <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
            @for (row of timeframeRows; track $index) {
              <na-view [style.flexDirection]="'row'" [style.gap]="'8px'">
                @for (timeframe of row; track timeframe.key) {
                  <na-button [attr.data-action]="'timeframe:' + timeframe.key"
                    (click)="onTimeframeClick(timeframe.key)" [text]="intervalLabel(timeframe.key, timeframe.label)"
                    [style.width]="timeframeButtonWidth()"
                    [style.minHeight]="buttonHeight()" [style.fontSize]="'12px'"
                    [style.color]="selectedTimeframe() === timeframe.key ? '#FFFFFF' : '#21453A'"
                    [style.backgroundColor]="selectedTimeframe() === timeframe.key ? '#17604D' : '#DCECE4'"
                    [style.borderRadius]="'10px'"></na-button>
                }
              </na-view>
            }
          </na-view>
          <na-candlestick dir="ltr" [attr.bars]="quoteJson()" [style.width]="(chartWidth() - 28) + 'px'"
            [style.height]="chartHeight()" [style.flexShrink]="'0'"></na-candlestick>
          <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'">
            <na-text fontSize="12px" color="#4E655D" [style.width]="(chartWidth() - 28) + 'px'"
              [style.minHeight]="textHeight(12)"
              [text]="sampleActive() ? local('Sample data', 'بيانات تجريبية') : 'Coinbase · ' + timeframeLabel()"></na-text>
          </na-view>
        </na-view>

        <na-view [style.width]="detailWidth() + 'px'" [style.minWidth]="'0px'"
          [style.flexShrink]="'1'" [style.flexDirection]="'column'" [style.gap]="'10px'">
          <na-view [style.flexDirection]="largeText() ? 'column' : 'row'" [style.gap]="'8px'">
            <na-button data-action="refresh" (click)="onRefreshClick()" [text]="local('Refresh live', 'تحديث مباشر')"
              [style.width]="actionWidth() + 'px'"
              [style.minHeight]="buttonHeight()" [style.fontSize]="'14px'"
              [style.backgroundColor]="'#17604D'" [style.borderRadius]="'12px'"></na-button>
            <na-button data-action="demo-bars" (click)="onDemoBarsClick()" [text]="local('Sample data', 'بيانات تجريبية')"
              [style.width]="actionWidth() + 'px'"
              [style.minHeight]="buttonHeight()" [style.fontSize]="'14px'" [style.color]="'#21453A'"
              [style.backgroundColor]="'#DCECE4'" [style.borderRadius]="'12px'"></na-button>
          </na-view>
          <na-view [style.flexDirection]="'column'" [style.padding]="'14px'" [style.gap]="'8px'"
            [style.borderRadius]="'16px'" [style.backgroundColor]="'#FFFFFF'">
            <na-view [style.flexDirection]="'column'" [style.gap]="'2px'">
              <na-text fontSize="17px" fontWeight="bold" color="#172E27"
                [style.minHeight]="textHeight(17)" [text]="local('Selected range', 'الفترة المحددة')"></na-text>
              <na-text fontSize="12px" color="#60766D" [style.width]="(detailWidth() - 28) + 'px'"
                [style.minHeight]="textHeight(12)"
                [text]="!sampleActive() && historyLoading() ? local('Loading candles…', 'جارٍ تحميل الشموع…') : local('Last ' + barCount() + ' bars · ', 'عدد الشموع: ' + barCount() + ' · ') + timeframeLabel()"></na-text>
              <na-text fontSize="12px" color="#60766D" [style.width]="(detailWidth() - 28) + 'px'"
                [style.minHeight]="textHeight(12)" [text]="sampleActive() ? local('Simulated chart data', 'بيانات محاكاة') : historyError() ? local('History unavailable', 'السجل غير متاح') : local('Coinbase Exchange history', 'سجل أسعار Coinbase')"></na-text>
            </na-view>
            @for (row of overviewRows(); track $index) {
              <na-view [style.flexDirection]="largeText() ? 'column' : 'row'" [style.gap]="'8px'">
                @for (metric of row; track metric.key) {
                  <na-view [style.flexDirection]="'column'" [style.width]="metricWidth() + 'px'"
                    [style.padding]="'8px'"
                    [style.borderRadius]="'10px'" [style.backgroundColor]="'#F1F6F3'">
                    <na-text fontSize="12px" color="#4E655D" [style.minHeight]="textHeight(12)"
                      [text]="metric.label"></na-text>
                    <na-text dir="ltr" fontSize="15px" fontWeight="bold" [style.color]="metric.color"
                      [style.minHeight]="textHeight(15)" [text]="metric.value"></na-text>
                  </na-view>
                }
              </na-view>
            }
          </na-view>
        </na-view>
      </na-view>
    </na-view>
  `,
})
export class MarketPulseAppComponent implements OnInit, OnDestroy {
  readonly arabic = signal(false);
  local(en: string, ar: string): string { return this.arabic() ? ar : en; }
  toggleLanguage(): void {
    this.arabic.update(value => !value);
    this.flush();
  }
  intervalLabel(key: string, english: string): string {
    if (!this.arabic()) return english;
    const labels: Record<string, string> = {
      '1m': 'دقيقة', '5m': '٥ دقائق', '15m': '١٥ دقيقة', '30m': '٣٠ دقيقة',
      '1h': 'ساعة', '6h': '٦ ساعات', '12h': '١٢ ساعة', '1d': 'يوم', '1w': 'أسبوع',
    };
    return labels[key] ?? english;
  }
  readonly timeframeRows = [TIMEFRAMES.slice(0, 3), TIMEFRAMES.slice(3, 6), TIMEFRAMES.slice(6, 9)];
  readonly selectedTimeframe = signal('30m');
  readonly viewport = signal({ width: 360, height: 720, fontScale: 1 });
  private readonly liveQuote = signal<QuotePayload | null>(null);
  private readonly historicalQuote = signal<QuotePayload | null>(null);
  private readonly sampleQuote = signal<QuotePayload | null>(null);
  private readonly quote = computed(() => {
    const sample = this.sampleQuote();
    if (sample) return sample;
    const history = this.historicalQuote();
    if (history?.timeframe === this.selectedTimeframe()) return history;
    return {
      symbol: 'BTC/USD',
      feed: 'Coinbase Exchange historical candles',
      fetchedAt: '',
      timeframe: this.selectedTimeframe(),
      bars: [],
    } satisfies QuotePayload;
  });
  private readonly refreshFailed = signal(false);
  readonly historyLoading = signal(false);
  readonly historyError = signal(false);
  readonly status = signal('Waiting for Coinbase Exchange');
  readonly flashState = signal('idle');
  readonly streamEvents = signal(0);
  readonly wide = computed(() => this.viewport().width >= 640 && !this.largeText());
  readonly largeText = computed(() => this.viewport().fontScale > 1.25);
  readonly priceSize = computed(() => {
    const { width, fontScale } = this.viewport();
    return Math.max(18, Math.min(34, Math.floor((width - 36) / (7 * fontScale))));
  });
  readonly chartWidth = computed(() => this.wide() ? Math.floor((this.viewport().width - 14) * 0.57) : this.viewport().width);
  readonly detailWidth = computed(() => this.wide() ? this.viewport().width - 14 - this.chartWidth() : this.viewport().width);
  readonly metricWidth = computed(() => this.largeText() ? this.detailWidth() - 28 : (this.detailWidth() - 36) / 2);
  readonly actionWidth = computed(() => this.largeText() ? this.detailWidth() : (this.detailWidth() - 8) / 2);
  readonly chartHeight = computed(() => {
    const target = this.chartWidth() * 0.70;
    return Math.round(Math.min(320, Math.max(160, Math.min(target, this.viewport().height * 0.54)))) + 'px';
  });
  readonly latestBar = computed(() => this.quote()?.bars.at(-1));
  readonly barCount = computed(() => this.quote()?.bars.length ?? 0);
  readonly lastPrice = computed(() => priceLabel(this.liveQuote()?.bars.at(-1)?.c ?? this.latestBar()?.c));
  readonly sampleActive = computed(() => this.sampleQuote() !== null);
  readonly timeframeLabel = computed(() => this.intervalLabel(this.selectedTimeframe(), TIMEFRAMES.find(item => item.key === this.selectedTimeframe())?.label ?? '30 min'));
  readonly chartLabel = computed(() => {
    if (this.arabic()) {
      if (!this.sampleActive() && this.historyLoading()) return 'جارٍ تحميل بيانات الأسعار…';
      if (this.historyError() && !this.barCount()) return 'سجل الأسعار غير متاح';
      return this.timeframeLabel() + ' · عدد الشموع: ' + this.barCount();
    }
    if (!this.sampleActive() && this.historyLoading()) return `Loading ${this.timeframeLabel()} history…`;
    if (this.historyError() && this.barCount() === 0) return `${this.timeframeLabel()} history unavailable`;
    const count = this.barCount();
    return count === 0
      ? `${this.timeframeLabel()} candles`
      : `${this.timeframeLabel()} · last ${count} ${count === 1 ? 'bar' : 'bars'}`;
  });
  readonly connectionLabel = computed(() => {
    if (this.sampleActive()) return this.local('Sample data · simulated prices', 'بيانات تجريبية · أسعار محاكاة');
    const quote = this.liveQuote();
    const liveBars = quote?.bars.length ?? 0;
    if (quote?.error || this.refreshFailed()) return liveBars ? this.local('Feed unavailable · last quote', 'الاتصال غير متاح · آخر سعر') : this.local('Feed unavailable', 'البيانات غير متاحة');
    if (quote?.streamState === 'polling' && liveBars) return this.local('Coinbase ticker · refreshes every 30s', 'أسعار Coinbase · تحديث كل ٣٠ ثانية');
    if (quote?.fresh === true && liveBars) return this.local('Live feed', 'أسعار مباشرة');
    return liveBars ? this.local('Reconnecting · last quote', 'جارٍ الاتصال · آخر سعر') : this.local('Waiting for market data', 'بانتظار بيانات السوق');
  });
  readonly overviewRows = computed(() => {
    const bars = this.quote()?.bars ?? [];
    const first = bars[0];
    const latest = bars.at(-1);
    const high = bars.length ? Math.max(...bars.map((bar) => bar.h)) : undefined;
    const low = bars.length ? Math.min(...bars.map((bar) => bar.l)) : undefined;
    const volumeMilliBtc = bars.reduce((sum, bar) => sum + (Number.isFinite(bar.v) ? bar.v : 0), 0);
    const move = first && latest ? latest.c - first.o : undefined;
    const movePercent = first && latest && first.o > 0 ? (move! / first.o) * 100 : undefined;
    const moveValue = move === undefined
      ? '—'
      : `${move >= 0 ? '+' : '−'}${priceLabel(Math.abs(move))}`;
    const moveLabel = this.arabic()
      ? 'تغير السعر' + (movePercent === undefined ? '' : ' · \u2066' + (movePercent >= 0 ? '+' : '') + movePercent.toFixed(2) + '%\u2069')
      : movePercent === undefined
      ? 'Range move'
      : `Range move · ${movePercent >= 0 ? '+' : ''}${movePercent.toFixed(2)}%`;
    const moveColor = move === undefined ? '#172E27' : move >= 0 ? '#17604D' : '#B53A35';
    return [
      [
        { key: 'move', label: moveLabel, value: moveValue, color: moveColor },
        { key: 'high', label: this.local('Range high', 'أعلى سعر'), value: priceLabel(high), color: '#172E27' },
      ],
      [
        { key: 'low', label: this.local('Range low', 'أدنى سعر'), value: priceLabel(low), color: '#172E27' },
        { key: 'volume', label: this.local('Volume', 'حجم التداول'), value: volumeMilliBtc > 0 ? `${(volumeMilliBtc / 1000).toFixed(3)} BTC` : '—', color: '#172E27' },
      ],
    ];
  });
  readonly quoteJson = computed(() => {
    const quote = this.quote();
    return quote ? JSON.stringify(quote) : EMPTY_QUOTE_JSON;
  });

  setViewport(width: number, height: number, fontScale: number): void {
    this.viewport.set({ width, height, fontScale });
    this.flush();
  }

  textHeight(fontSize: number): string {
    return Math.ceil(fontSize * this.viewport().fontScale * (this.arabic() ? 1.65 : 1.35) + 4) + 'px';
  }

  buttonHeight(): string {
    return Math.max(48, Math.ceil(20 * this.viewport().fontScale + 18)) + 'px';
  }

  timeframeButtonWidth(): string {
    return `${Math.max(44, (this.chartWidth() - 28 - 16) / 3)}px`;
  }

  events: string[] = [];

  /** RxJS stream: initial fetch, real 30s refresh, socket push and fixture. */
  private readonly quoteInput$ = new Subject<string>();
  private readonly streamSubscription: Subscription;
  private readonly pollSubscription: Subscription;
  // HttpClient returns Angular's nested RxJS 7 Subscription while this bundle
  // imports the workspace RxJS 6; keep only the structural part we use.
  private refreshSubscription: { unsubscribe(): void } | null = null;
  private historySubscription: { unsubscribe(): void } | null = null;
  private refreshInFlight = false;
  private lastProcessedMatchId = '';
  private static readonly REFRESH_INTERVAL_MS = 30_000;

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.streamSubscription = this.quoteInput$.subscribe({
      next: (json) => {
        try {
          const quote = JSON.parse(json) as QuotePayload;
          if (!quote || !Array.isArray(quote.bars)) throw new Error('invalid quote payload');
          this.streamEvents.update((count) => count + 1);
          this.applyQuote(quote);
        } catch (err) {
          this.fail(String((err as { message?: string })?.message ?? err));
        }
      },
      error: (err: unknown) => this.fail(String((err as { message?: string })?.message ?? err)),
    });
    // Real RxJS interval (host-backed timer via na_timerSchedule). It does not
    // fetch market data itself; it asks the host for the latest socket payload.
    this.pollSubscription = interval(MarketPulseAppComponent.REFRESH_INTERVAL_MS).subscribe(() =>
      this.refreshQuote(),
    );
  }

  ngOnInit(): void {
    // Keep the initial fetch; it is served by the async fetch shim from the
    // host's socket-derived quote, not by a REST market endpoint.
    this.refreshQuote();
    this.loadHistorical(this.selectedTimeframe());
    this.flush();
  }

  ngOnDestroy(): void {
    this.pollSubscription.unsubscribe();
    this.refreshSubscription?.unsubscribe();
    this.historySubscription?.unsubscribe();
    this.streamSubscription.unsubscribe();
  }

  /** Push a normalized JSON payload into the RxJS stream. */
  pushQuote(json: string): void {
    this.quoteInput$.next(json);
  }

  /**
   * One in-flight HttpClient request at a time. The request is routed through
   * the async fetch shim to the host's cached Coinbase WebSocket payload.
   */
  refreshQuote(): void {
    if (this.refreshInFlight) return;
    this.refreshInFlight = true;
    this.refreshSubscription?.unsubscribe();
    this.refreshSubscription = this.http.get<QuotePayload>('/marketpulse/quote').subscribe({
      next: (body) => {
        this.refreshInFlight = false;
        this.quoteInput$.next(JSON.stringify(body));
      },
      error: (err: unknown) => {
        this.refreshInFlight = false;
        this.fail(String((err as { message?: string })?.message ?? err));
      },
    });
  }

  applyQuote(quote: QuotePayload): void {
    this.liveQuote.set(quote);
    if (quote.lastMatch) this.mergeLiveMatch(quote.lastMatch);
    this.refreshFailed.set(false);
    const count = quote.bars.length;
    const feed = quote.feed || 'public OHLC feed';
    const state = quote.streamState || 'connecting';
    const hasStreamMeta = quote.fresh !== undefined || quote.streamState !== undefined;
    let status: string;
    if (quote.error) {
      status = `feed unavailable: ${quote.error} · ${count} last-good 30m bars · ${state} · ${feed}`;
    } else if (!hasStreamMeta) {
      // Deterministic fixture path (no socket metadata): keep the legacy shape.
      status = `${quote.symbol} · ${count} bars · ${feed}`;
    } else {
      const mode = quote.fresh === true ? 'live' : count > 0 ? 'last-good' : 'waiting';
      status =
        `${quote.symbol} · ${count} 30m match-derived bars · ${mode} · ${state} · ${feed}` +
        ' · not guaranteed real-time';
    }
    this.status.set(status);
    this.flush();
  }

  fail(reason: string): void {
    // Keep the last good payload visible; never fabricate market data.
    this.refreshFailed.set(true);
    this.status.set(`feed unavailable: ${reason} · last-good data kept`);
    this.flush();
  }

  onRefreshClick(): void {
    this.sampleQuote.set(null);
    this.refreshQuote();
    this.loadHistorical(this.selectedTimeframe());
    this.flush();
  }

  onTimeframeClick(timeframe: string): void {
    if (timeframe === this.selectedTimeframe()) return;
    this.sampleQuote.set(null);
    this.selectedTimeframe.set(timeframe);
    this.loadHistorical(timeframe);
    this.flush();
  }

  loadHistorical(timeframe: string): void {
    this.historyLoading.set(true);
    this.historyError.set(false);
    this.historySubscription?.unsubscribe();
    this.historySubscription = this.http
      .get<QuotePayload>(`/marketpulse/history?timeframe=${encodeURIComponent(timeframe)}`)
      .subscribe({
        next: (history) => {
          this.applyHistory(history);
        },
        error: () => {
          if (this.selectedTimeframe() !== timeframe) return;
          this.historyLoading.set(false);
          this.historyError.set(true);
          this.flush();
        },
      });
  }

  applyHistory(history: QuotePayload): void {
    if (this.selectedTimeframe() !== history.timeframe || !Array.isArray(history.bars)) return;
    this.historicalQuote.set(history);
    this.lastProcessedMatchId = this.liveQuote()?.lastMatch?.id ?? '';
    this.historyLoading.set(false);
    this.historyError.set(false);
    this.flush();
  }

  private mergeLiveMatch(match: NonNullable<QuotePayload['lastMatch']>): void {
    if (this.sampleActive() || !match.id || match.id === this.lastProcessedMatchId) return;
    this.lastProcessedMatchId = match.id;
    const history = this.historicalQuote();
    const timeframe = TIMEFRAMES.find((item) => item.key === this.selectedTimeframe());
    if (!history || history.timeframe !== this.selectedTimeframe() || !timeframe) return;
    if (history.capturedAt && match.t <= history.capturedAt) return;

    const bucket = timeframe.key === '1w'
      ? Math.floor((match.t + 3 * 86_400_000) / timeframe.durationMs) * timeframe.durationMs - 3 * 86_400_000
      : Math.floor(match.t / timeframe.durationMs) * timeframe.durationMs;
    const bars = history.bars.slice();
    const existing = bars.find((bar) => bar.t === bucket);
    if (existing) {
      existing.h = Math.max(existing.h, match.p);
      existing.l = Math.min(existing.l, match.p);
      existing.c = match.p;
      existing.v += match.s;
    } else {
      bars.push({ t: bucket, o: match.p, h: match.p, l: match.p, c: match.p, v: match.s });
      bars.sort((a, b) => a.t - b.t);
      if (bars.length > 10) bars.shift();
    }
    this.historicalQuote.set({ ...history, bars });
  }

  /** Explicit demo path: deterministic BTC-like bars, clearly labelled as not live. */
  onDemoBarsClick(): void {
    const bucketNow = Math.floor(Date.now() / 1_800_000) * 1_800_000;
    const bars = Array.from({ length: 32 }, (_, i) => ({
      t: bucketNow - (31 - i) * 1_800_000,
      o: 60_000 + i * 25,
      h: 60_150 + i * 25 + (i % 3) * 40,
      l: 59_850 + i * 25 - (i % 2) * 30,
      c: 60_075 + i * 25 + (i % 4) * 15,
      v: 110 + (i % 7) * 37,
    }));
    this.sampleQuote.set({
      symbol: 'BTC/USD',
      feed: 'deterministic BTC/USD fixture (not live)',
      fetchedAt: '2026-11-25T00:00:00Z',
      timeframe: this.selectedTimeframe(),
      bars: bars.slice(-10),
    });
    this.flush();
  }

  onFlashDone(): void {
    this.events.push('done');
  }

  setState(value: string): void {
    this.flashState.set(value);
    this.flush();
  }

  flush(): void {
    this.cdr.detectChanges();
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __marketPulseError: string | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseApplyQuote: ((json: string) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseQuote: (() => string) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseStatus: (() => string) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseSetViewport: ((width: number, height: number, fontScale: number) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseApplyHistory: ((json: string) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseStreamEvents: (() => number) | undefined;
  // eslint-disable-next-line no-var
  var __setMarketPulseAnimationState: ((state: string) => void) | undefined;
  // eslint-disable-next-line no-var
  var __marketPulseAnimationEvents: (() => string[]) | undefined;
}

bootstrapApplication(MarketPulseAppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideNativeAngular(),
    provideNativeAnimations(),
    provideHttpClient(),
  ],
})
  .then((ref: ApplicationRef) => {
    const app = ref.components[0]!.instance as MarketPulseAppComponent;
    globalThis.__marketPulseApplyQuote = (json: string) => app.pushQuote(json);
    globalThis.__marketPulseQuote = () => app.quoteJson();
    globalThis.__marketPulseStatus = () => app.status();
    globalThis.__marketPulseSetViewport = (width, height, fontScale) => app.setViewport(width, height, fontScale);
    globalThis.__marketPulseApplyHistory = (json: string) => {
      try {
        app.applyHistory(JSON.parse(json) as QuotePayload);
      } catch {
        app.historyError.set(true);
        app.historyLoading.set(false);
        app.flush();
      }
    };
    globalThis.__marketPulseStreamEvents = () => app.streamEvents();
    globalThis.__setMarketPulseAnimationState = (value: string) => app.setState(value);
    globalThis.__marketPulseAnimationEvents = () => app.events.slice();
  })
  .catch((err: unknown) => {
    const error = err as { message?: string; stack?: string };
    globalThis.__marketPulseError = String(error.stack ?? error.message ?? err);
  });
