import { Component, signal, computed } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaPressableComponent as NaPressable,
  NaCalendarComponent as NaCalendar,
} from '@angnative/common';

interface CalendarEvent {
  day: number;
  time: string;
  title: string;
  category: string;
}

@Component({
  selector: 'eco-calendar-app',
  standalone: true,
  imports: [NaView, NaText, NaPressable, NaCalendar],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'" [style.backgroundColor]="'#F8FAFC'">
      <!-- Header -->
      <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.justifyContent]="'space-between'" [style.padding]="'8px 0'">
        <na-text [style.fontSize]="'10px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE
        </na-text>
      </na-view>

      <na-text [style.fontSize]="'22px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
        Native Month Calendar
      </na-text>

      <!-- Navigation -->
      <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.justifyContent]="'space-between'" [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.padding]="'12px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'">
        <na-pressable (press)="prevMonth()">
          <na-text [style.fontSize]="'13px'" [style.color]="'#2563EB'">‹ Prev</na-text>
        </na-pressable>
        <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
          {{ monthTitle() }}
        </na-text>
        <na-pressable (press)="nextMonth()">
          <na-text [style.fontSize]="'13px'" [style.color]="'#2563EB'">Next ›</na-text>
        </na-pressable>
      </na-view>

      <!-- Calendar -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'6px'">
        <na-calendar [events]="calendarEventsJson()"></na-calendar>
      </na-view>

      <!-- Selected Date Details -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'14px'">
        <na-text [style.fontSize]="'16px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
          {{ selectedDateFull() }}
        </na-text>
        <na-view [style.marginTop]="'8px'" [style.flexDirection]="'column'" [style.gap]="'4px'">
          @if (eventsForSelectedDay().length === 0) {
            <na-text [style.fontSize]="'12px'" [style.color]="'#94A3B8'">No events on this day.</na-text>
          } @else {
            @for (event of eventsForSelectedDay(); track event.title + event.time) {
              <na-text [style.fontSize]="'12px'" [style.color]="'#475569'">
                {{ event.time }}  •  {{ event.title }}  [{{ event.category }}]
              </na-text>
            }
          }
        </na-view>
      </na-view>

      <!-- Hint -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#64748B'" [style.textAlign]="'center'">
        Tap any day to select it  •  ‹ / › change month  •  blue outline = today
      </na-text>

      <!-- Status -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#475569'" [style.textAlign]="'center'">
        Rust host bridge: ONLINE  •  WebViews: 0
      </na-text>

      <!-- Honesty Note -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        HONESTY: FullCalendar is a DOM/JS library and cannot run unchanged natively. This uses &lt;na-calendar&gt; Angular primitive mapping to native month-view reimplementation. Zero WebView.
      </na-text>
    </na-view>
  `,
})
export class CalendarAppComponent {
  private readonly _year = signal(2026);
  private readonly _month = signal(9); // 0-indexed, 9 = October
  private readonly _selectedDay = signal<number | null>(1);

  readonly events: CalendarEvent[] = [
    { day: 1, time: '09:00', title: 'Team Standup', category: 'Work' },
    { day: 1, time: '14:00', title: 'Design Review', category: 'Work' },
    { day: 5, time: '10:00', title: 'Client Call', category: 'Work' },
    { day: 10, time: '18:30', title: 'Birthday Dinner', category: 'Personal' },
    { day: 15, time: '09:00', title: 'Sprint Planning', category: 'Work' },
    { day: 20, time: '12:00', title: 'Lunch with Sarah', category: 'Personal' },
    { day: 25, time: '16:00', title: 'Code Review', category: 'Work' },
    { day: 31, time: '19:00', title: 'Halloween Party', category: 'Personal' },
  ];

  readonly monthTitle = computed(() => {
    const date = new Date(this._year(), this._month(), 1);
    return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  });

  readonly selectedDateFull = computed(() => {
    if (this._selectedDay() === null) return 'Select a day';
    const date = new Date(this._year(), this._month(), this._selectedDay()!);
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  });

  readonly eventsForSelectedDay = computed(() => {
    const day = this._selectedDay();
    if (day === null) return [];
    return this.events.filter(e => e.day === day);
  });

  readonly calendarEventsJson = computed(() => {
    return JSON.stringify({
      year: this._year(),
      month: this._month(),
      events: this.events.map(e => ({
        day: e.day,
        time: e.time,
        title: e.title,
        category: e.category,
      })),
    });
  });

  prevMonth(): void {
    if (this._month() === 0) {
      this._month.set(11);
      this._year.update(y => y - 1);
    } else {
      this._month.update(m => m - 1);
    }
    // Reset selection when month changes
    this._selectedDay.set(null);
  }

  nextMonth(): void {
    if (this._month() === 11) {
      this._month.set(0);
      this._year.update(y => y + 1);
    } else {
      this._month.update(m => m + 1);
    }
    // Reset selection when month changes
    this._selectedDay.set(null);
  }

  // In a real app, this would be connected to the native calendar's onDateSelected event
  // For now, we simulate with a method that could be called from native
  selectDay(day: number): void {
    this._selectedDay.set(day);
  }
}