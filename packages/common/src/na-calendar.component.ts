/**
 * NaCalendarComponent — native month calendar surface (`<na-calendar>`).
 *
 * Maps to `Custom:na-calendar`. `attr:events` is a JSON string describing a
 * native month-view reimplementation; no FullCalendar code or DOM is bundled.
 * Rendering belongs to a native `viewCreator`, not this Angular API.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit,
} from '@angular/core';
import { AngNativeRendererFactory2, NativeElement } from '@angnative/core';

@Component({
  selector: 'na-calendar',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaCalendarComponent implements OnInit {
  private readonly renderer = inject(AngNativeRendererFactory2).createRenderer(null, null);
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  /** JSON string: { year, month, events: [{day,time,title,category}] }. */
  @Input() events = '{"year":2026,"month":10,"events":[]}';

  ngOnInit(): void {
    this.renderer.setProperty(this.element, 'attr:events', this.events);
  }
}
