/**
 * SignalStore DevTools UI Component
 *
 * Embedded devtools panel for SignalStore debugging.
 * Provides store inspection, time-travel debugging, and action log.
 */

import { Component, signal, computed, effect, inject, type OnInit, type OnDestroy } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaButtonComponent as NaButton,
  NaCardComponent as NaCard,
  NaMatButtonComponent as NaMatButton,
  NaMatInputComponent as NaMatInput,
  NaMatSelectComponent as NaMatSelect,
  NaMatOptionComponent as NaMatOption,
} from '@angnative/common';
import {
  SignalStoreDevTools,
  InMemorySignalStoreDevToolsConnection,
  type StoreSnapshot,
} from '../index.js';
import { ReactiveFormsModule } from '@angular/forms';

interface DevToolsState {
  connected: boolean;
  recording: boolean;
  history: StoreSnapshot[];
  currentIndex: number;
  selectedSnapshot: StoreSnapshot | null;
  signalMetadata: any[];
  filter: string;
}

@Component({
  selector: 'na-signal-store-devtools',
  standalone: true,
  imports: [
    NaView,
    NaText,
    NaButton,
    NaCard,
    NaMatButton,
    NaMatInput,
    NaMatSelect,
    NaMatOption,
    ReactiveFormsModule,
  ],
  template: `
    <na-card [style.backgroundColor]="'#1E293B'" [style.border]="'1px solid #334155'" [style.color]="'#E2E8F0'" [style.padding]="'16px'" [style.fontFamily]="'monospace'" [style.fontSize]="'12px'" [style.maxHeight]="'500px'" [style.overflow]="'auto'">
      <!-- Header -->
      <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'" [style.alignItems]="'center'" [style.marginBottom]="'12px'" [style.paddingBottom]="'12px'" [style.borderBottom]="'1px solid #334155'">
        <na-text [style.fontSize]="'14px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'">
          ⚡ SignalStore DevTools
        </na-text>
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.alignItems]="'center'">
          <na-text [style.fontSize]="'11px'" [style.color]="state().connected ? '#22C55E' : '#EF4444'">
            {{ state().connected ? '● Connected' : '○ Disconnected' }}
          </na-text>
          <na-text [style.fontSize]="'11px'" [style.color]="state().recording ? '#22C55E' : '#F59E0B'">
            {{ state().recording ? '● Recording' : '○ Paused' }}
          </na-text>
        </na-view>
      </na-view>

      <!-- Controls -->
      <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginBottom]="'12px'" [style.flexWrap]="'wrap'">
        <na-button (click)="toggleRecording()" [style.backgroundColor]="state().recording ? '#EF4444' : '#22C55E'" [style.color]="'white'" [style.fontSize]="'11px'">
          {{ state().recording ? 'Pause' : 'Resume' }}
        </na-button>
        <na-button (click)="clearHistory()" [style.backgroundColor]="'#EF4444'" [style.color]="'white'" [style.fontSize]="'11px'">
          Clear History
        </na-button>
        <na-button (click)="jumpToStart()" [style.backgroundColor]="'#64748B'" [style.color]="'white'" [style.fontSize]="'11px'">
          ⟪ First
        </na-button>
        <na-button (click)="stepBack()" [style.backgroundColor]="'#64748B'" [style.color]="'white'" [style.fontSize]="'11px'" [disabled]="currentIndex() <= 0">
          ◀ Back
        </na-button>
        <na-button (click)="stepForward()" [style.backgroundColor]="'#64748B'" [style.color]="'white'" [style.fontSize]="'11px'" [disabled]="currentIndex() >= history().length - 1">
          Forward ▶
        </na-button>
        <na-button (click)="jumpToEnd()" [style.backgroundColor]="'#64748B'" [style.color]="'white'" [style.fontSize]="'11px'">
          Last ⟫
        </na-button>
      </na-view>

      <!-- Position Indicator -->
      <na-view [style.marginBottom]="'8px'" [style.fontSize]="'11px'" [style.color]="'#94A3B8'">
        Snapshot: {{ currentIndex() + 1 }} / {{ history().length }}
      </na-view>

      <!-- Filter -->
      <na-view [style.marginBottom]="'12px'">
        <na-mat-input
          placeholder="Filter snapshots by action..."
          [(ngModel)]="filterValue()"
          [style.backgroundColor]="'#0F172A'"
          [style.color]="'#E2E8F0'"
          [style.border]="'1px solid #334155'"
          [style.width]="'100%'"
        ></na-mat-input>
      </na-view>

      <!-- History List -->
      <na-view [style.maxHeight]="'250px'" [style.overflow]="'auto'" [style.border]="'1px solid #334155'" [style.borderRadius]="'6px'">
        <na-view *ngFor="let snapshot of filteredHistory(); let i = index"
          [style.display]="'flex'"
          [style.alignItems]="'center'"
          [style.padding]="'8px 12px'"
          [style.borderBottom]="'1px solid #1E293B'"
          [style.backgroundColor]="currentIndex() === i ? '#1E3A5F' : (i % 2 === 0 ? '#0F172A' : '#111827')"
          [style.cursor]="'pointer'"
          (click)="timeTravel(i)">
          <na-view [style.flex]="'1'" [style.minWidth]="'0'">
            <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.alignItems]="'center'">
              <na-text [style.fontSize]="'10px'" [style.color]="'#94A3B8'">
                #{{ i + 1 }}
              </na-text>
              <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'" [style.textTransform]="'uppercase'">
                {{ snapshot.action }}
              </na-text>
              <na-text [style.fontSize]="'10px'" [style.color]="'#64748B'">
                {{ formatTime(snapshot.timestamp) }}
              </na-text>
              <na-text [style.fontSize]="'10px'" [style.color]="'#64748B'">
                ({{ Object.keys(snapshot.state).length }} signals)
              </na-text>
            </na-view>
          </na-view>
        </na-view>
        <na-view *ngIf="filteredHistory().length === 0" [style.padding]="'16px'" [style.textAlign]="'center'" [style.color]="'#64748B'">
          No snapshots recorded
        </na-view>
      </na-view>

      <!-- Snapshot Detail -->
      <na-view *ngIf="state().selectedSnapshot" [style.marginTop]="'12px'" [style.padding]="'12px'" [style.backgroundColor]="'#0F172A'" [style.borderRadius]="'6px'" [style.border]="'1px solid #334155'" [style.maxHeight]="'200px'" [style.overflow]="'auto'">
        <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'" [style.marginBottom]="'8px'">
          <na-text [style.fontSize]="'12px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'">
            Snapshot Detail: {{ state().selectedSnapshot?.action }}
          </na-text>
          <na-text [style.fontSize]="'10px'" [style.color]="'#64748B'">
            {{ formatTime(state().selectedSnapshot?.timestamp || 0) }}
          </na-text>
        </na-view>
        <na-text [style.fontSize]="'10px'" [style.color]="'#E2E8F0'" [style.whiteSpace]="'pre-wrap'" [style.maxHeight]="'150px'" [style.overflow]="'auto'">
          {{ formatState(state().selectedSnapshot?.state || {}) }}
        </na-text>
      </na-view>

      <!-- Signal Metadata -->
      <na-view *ngIf="signalMetadata().length > 0" [style.marginTop]="'12px'">
        <na-text [style.fontSize]="'12px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'" [style.marginBottom]="'8px'">
          Signal Inspection ({{ signalMetadata().length }} signals)
        </na-text>
        <na-view [style.maxHeight]="'200px'" [style.overflow]="'auto'" [style.border]="'1px solid #334155'" [style.borderRadius]="'6px'">
          <na-view *ngFor="let meta of signalMetadata()" [style.padding]="'8px 12px'" [style.borderBottom]="'1px solid #1E293B'" [style.backgroundColor]="'#0F172A'">
            <na-view [style.flexDirection]="'row'" [style.justifyContent]="'space-between'" [style.alignItems]="'center'">
              <na-view>
                <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'">
                  {{ meta.key }}
                </na-text>
                <na-text [style.fontSize]="'10px'" [style.color]="'#64748B'">
                  v{{ meta.version }} {{ meta.isComputed ? '(computed)' : '(writable)' }}
                </na-text>
              </na-view>
              <na-text [style.fontSize]="'10px'" [style.color]="'#E2E8F0'" [style.maxWidth]="'200px'" [style.overflow]="'hidden'" [style.textOverflow]="'ellipsis'" [style.whiteSpace]="'nowrap'">
                {{ JSON.stringify(meta.value).slice(0, 100) }}
              </na-text>
            </na-view>
          </na-view>
        </na-view>
      </na-view>

      <!-- Current State -->
      <na-view [style.marginTop]="'12px'">
        <na-text [style.fontSize]="'12px'" [style.fontWeight]="'bold'" [style.color]="'#22D3EE'" [style.marginBottom]="'8px'">
          Current State
        </na-text>
        <na-view [style.maxHeight]="'200px'" [style.overflow]="'auto'" [style.backgroundColor]="'#0F172A'" [style.borderRadius]="'6px'" [style.border]="'1px solid #334155'" [style.padding]="'12px'">
          <na-text [style.fontSize]="'10px'" [style.color]="'#E2E8F0'" [style.whiteSpace]="'pre-wrap'">
            {{ formatState(currentState()) }}
          </na-text>
        </na-view>
      </na-view>
    </na-card>
  `,
})
export class SignalStoreDevToolsComponent implements OnInit, OnDestroy {
  private devtools: SignalStoreDevTools;
  private connection = new InMemorySignalStoreDevToolsConnection();
  private unsubscribe?: () => void;

  // Reactive state
  readonly connected = signal(false);
  readonly recording = signal(true);
  readonly history = signal<StoreSnapshot[]>([]);
  readonly currentIndex = signal(-1);
  readonly selectedSnapshot = signal<StoreSnapshot | null>(null);
  readonly signalMetadata = signal<any[]>([]);
  readonly filterValue = signal('');

  readonly state = computed(() => ({
    connected: this.connected(),
    recording: this.recording(),
  }));

  readonly currentState = computed(() => {
    const h = this.history();
    const idx = this.currentIndex();
    return h[idx]?.state || {};
  });

  readonly filteredHistory = computed(() => {
    const filter = this.filterValue().toLowerCase();
    if (!filter) return this.history();
    return this.history().filter(s => s.action?.toLowerCase().includes(filter));
  });

  constructor() {
    this.devtools = new SignalStoreDevTools({
      name: 'SignalStore',
      maxSnapshots: 100,
      connection: this.connection,
      autoConnect: true,
    });
    this.connection.setDevTools(this.devtools);

    // Subscribe to devtools messages
    this.unsubscribe = this.devtools.subscribe((message) => this.handleMessage(message));
  }

  ngOnInit(): void {
    this.connected.set(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.devtools.disconnect();
  }

  private handleMessage(message: { type: string; payload: any }): void {
    switch (message.type) {
      case 'STATE_UPDATE':
        if (message.payload.snapshots) {
          this.history.set(message.payload.snapshots);
          this.currentIndex.set(message.payload.currentIndex);
        } else if (message.payload.snapshot) {
          const h = [...this.history()];
          const idx = message.payload.index;
          if (idx < h.length) {
            h[idx] = message.payload.snapshot;
          } else {
            h.push(message.payload.snapshot);
          }
          this.history.set(h);
          this.currentIndex.set(idx);
        } else if (message.payload.state) {
          this.currentIndex.set(message.payload.index || 0);
        }
        break;
      case 'INIT':
        this.connected.set(true);
        break;
    }
  }

  toggleRecording(): void {
    const newRecording = !this.recording();
    this.recording.set(newRecording);
    this.devtools.setRecording(newRecording);
  }

  clearHistory(): void {
    this.devtools['clearHistory']();
    this.history.set([]);
    this.currentIndex.set(-1);
  }

  jumpToStart(): void {
    if (this.history().length > 0) {
      this.timeTravel(0);
    }
  }

  jumpToEnd(): void {
    if (this.history().length > 0) {
      this.timeTravel(this.history().length - 1);
    }
  }

  stepBack(): void {
    if (this.currentIndex() > 0) {
      this.timeTravel(this.currentIndex() - 1);
    }
  }

  stepForward(): void {
    if (this.currentIndex() < this.history().length - 1) {
      this.timeTravel(this.currentIndex() + 1);
    }
  }

  timeTravel(index: number): void {
    this.devtools.timeTravel(index);
    this.currentIndex.set(index);
    this.selectedSnapshot.set(this.history()[index] || null);
  }

  formatTime(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 });
  }

  formatState(state: Record<string, any>): string {
    try {
      return JSON.stringify(state, null, 2);
    } catch {
      return 'Cannot display state';
    }
  }
}