/**
 * NaMatChipComponent — native Material chip (`<na-mat-chip>`).
 */
import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  Output,
  type OnInit,
  EventEmitter, RendererFactory2} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement, ANGNATIVE_RENDERER_FACTORY} from '@angnative/core';

@Component({
  selector: 'na-mat-chip',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatChipComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() selected = false;
  @Input() selectable = true;
  @Input() removable = false;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() disabled = false;
  @Output() readonly removed = new EventEmitter<void>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'inline-flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'borderRadius', '16px');
    this.renderer.setStyle(this.element, 'padding', '0 12px');
    this.renderer.setStyle(this.element, 'height', '32px');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'fontWeight', '500');
    this.renderer.setProperty(this.element, 'role', this.selectable ? 'option' : 'button');
    this.renderer.setProperty(this.element, 'aria-selected', this.selected);
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);

    this.updateSelectedState();

    if (this.removable) {
      // In a real implementation, this would render a remove icon
    }
  }

  private updateSelectedState(): void {
    if (this.selected) {
      this.renderer.setStyle(this.element, 'backgroundColor', this.getColorValue() + '80');
      this.renderer.setStyle(this.element, 'color', this.getColorValue());
    } else {
      this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.08)');
      this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    }
  }

  private getColorValue(): string {
    switch (this.color) {
      case 'primary': return '#3f51b5';
      case 'accent': return '#ff4081';
      case 'warn': return '#f44336';
      default: return '#3f51b5';
    }
  }
}

/**
 * NaMatChipListComponent — chip list container (`<na-mat-chip-list>`).
 */
@Component({
  selector: 'na-mat-chip-list',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatChipListComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() ariaLabel?: string;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'flexWrap', 'wrap');
    this.renderer.setStyle(this.element, 'gap', '8px');
    if (this.ariaLabel) this.renderer.setProperty(this.element, 'aria-label', this.ariaLabel);
  }
}

/**
 * NaMatMenuComponent — native Material menu (`<na-mat-menu>`).
 */
@Component({
  selector: 'na-mat-menu',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatMenuComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() xPosition: 'before' | 'after' = 'after';
  @Input() yPosition: 'above' | 'below' = 'below';
  @Input() overlapTrigger = true;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'minWidth', '112px');
    this.renderer.setStyle(this.element, 'maxWidth', '280px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
    this.renderer.setStyle(this.element, 'padding', '8px 0');
    this.renderer.setProperty(this.element, 'role', 'menu');
  }
}

/**
 * NaMatMenuTriggerComponent — menu trigger directive (`<na-mat-menu-trigger>`).
 */
@Component({
  selector: 'na-mat-menu-trigger',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatMenuTriggerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() matMenuTriggerFor?: NaMatMenuComponent;

  ngOnInit(): void {
    this.renderer.setProperty(this.element, 'aria-haspopup', 'true');
    this.renderer.setProperty(this.element, 'aria-expanded', 'false');

    const unlisten = this.renderer.listen(this.element, 'press', (_event) => {
      // In a real implementation, this would open the menu
      this.renderer.setProperty(this.element, 'aria-expanded', 'true');
    });

    (this.element as any).__pressUnlisten = unlisten;
  }
}

/**
 * NaMatMenuItemComponent — menu item (`<na-mat-menu-item>`).
 */
@Component({
  selector: 'na-mat-menu-item',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatMenuItemComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() disabled = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'minHeight', '48px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setProperty(this.element, 'role', 'menuitem');
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
  }
}

/**
 * NaMatDatepickerComponent — native Material datepicker (`<na-mat-datepicker>`).
 */
@Component({
  selector: 'na-mat-datepicker',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDatepickerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() startView: 'month' | 'year' | 'multi-year' = 'month';
  @Input() startAt?: Date;
  @Input() minDate?: Date;
  @Input() maxDate?: Date;
  @Input() dateFilter?: (date: Date | null) => boolean;
  @Input() touchUi = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setProperty(this.element, 'role', 'dialog');
    this.renderer.setProperty(this.element, 'aria-label', 'Choose date');
  }
}

/**
 * NaMatDatepickerInputComponent — datepicker input (`<na-mat-datepicker-input>`).
 */
@Component({
  selector: 'na-mat-datepicker-input',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDatepickerInputComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() matDatepicker?: NaMatDatepickerComponent;
  @Input() matDatepickerFilter?: (date: Date | null) => boolean;
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() required = false;
  @Input() min?: Date;
  @Input() max?: Date;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'height', '48px');
    this.renderer.setStyle(this.element, 'fontSize', '16px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'backgroundColor', 'transparent');
    this.renderer.setStyle(this.element, 'border', 'none');
    this.renderer.setStyle(this.element, 'outline', 'none');
    this.renderer.setStyle(this.element, 'padding', '0');
    this.renderer.setProperty(this.element, 'type', 'text');
    this.renderer.setProperty(this.element, 'placeholder', this.placeholder);
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
    this.renderer.setProperty(this.element, 'required', this.required);
    this.renderer.setProperty(this.element, 'readonly', true);
    this.renderer.setProperty(this.element, 'aria-haspopup', 'dialog');
  }
}

/**
 * NaMatDatepickerToggleComponent — datepicker toggle button (`<na-mat-datepicker-toggle>`).
 */
@Component({
  selector: 'na-mat-datepicker-toggle',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDatepickerToggleComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() matDatepicker?: NaMatDatepickerComponent;
  @Input() disabled = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '40px');
    this.renderer.setStyle(this.element, 'height', '40px');
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'justifyContent', 'center');
    this.renderer.setProperty(this.element, 'type', 'button');
    this.renderer.setProperty(this.element, 'aria-label', 'Open calendar');
    this.renderer.setProperty(this.element, 'disabled', this.disabled);
  }
}