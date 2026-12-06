/**
 * NaMatExpansionPanelComponent — native Material expansion panel (`<na-mat-expansion-panel>`).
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
  selector: 'na-mat-expansion-panel',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatExpansionPanelComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() expanded = false;
  @Input() disabled = false;
  @Input() hideToggle = false;
  @Input() displayMode: 'default' | 'flat' | 'accordion' = 'default';
  @Output() readonly opened = new EventEmitter<void>();
  @Output() readonly closed = new EventEmitter<void>();

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'boxShadow', '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)');
    this.renderer.setStyle(this.element, 'overflow', 'hidden');
    this.updateExpandedState();
  }

  private updateExpandedState(): void {
    // In a real implementation, this would animate the content height
    if (this.expanded) {
      this.opened.emit();
    } else {
      this.closed.emit();
    }
  }
}

/**
 * NaMatExpansionPanelHeaderComponent — expansion panel header (`<na-mat-expansion-panel-header>`).
 */
@Component({
  selector: 'na-mat-expansion-panel-header',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatExpansionPanelHeaderComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() expanded = false;
  @Input() disabled = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'padding', '16px');
    this.renderer.setProperty(this.element, 'role', 'button');
    this.renderer.setProperty(this.element, 'aria-expanded', this.expanded);
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
  }
}

/**
 * NaMatExpansionPanelTitleComponent — expansion panel title (`<na-mat-expansion-panel-title>`).
 */
@Component({
  selector: 'na-mat-expansion-panel-title',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatExpansionPanelTitleComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'fontSize', '16px');
    this.renderer.setStyle(this.element, 'fontWeight', '500');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'flex', '1');
  }
}

/**
 * NaMatExpansionPanelDescriptionComponent — expansion panel description (`<na-mat-expansion-panel-description>`).
 */
@Component({
  selector: 'na-mat-expansion-panel-description',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatExpansionPanelDescriptionComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.6)');
    this.renderer.setStyle(this.element, 'marginTop', '4px');
    this.renderer.setStyle(this.element, 'flex', '1');
  }
}

/**
 * NaMatStepperComponent — native Material stepper (`<na-mat-stepper>`).
 */
@Component({
  selector: 'na-mat-stepper',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatStepperComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() linear = true;
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
  @Input() labelPosition: 'bottom' | 'end' = 'bottom';
  @Input() selectedIndex = 0;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', this.orientation === 'horizontal' ? 'column' : 'row');
    this.renderer.setProperty(this.element, 'role', 'navigation');
    this.renderer.setProperty(this.element, 'aria-orientation', this.orientation);
  }
}

/**
 * NaMatStepComponent — stepper step (`<na-mat-step>`).
 */
@Component({
  selector: 'na-mat-step',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatStepComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() label = '';
  @Input() errorMessage?: string;
  @Input() completed = false;
  @Input() editable = true;
  @Input() optional = false;
  @Input() state: 'number' | 'edit' | 'done' | 'error' = 'number';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
  }
}

/**
 * NaMatTabsComponent — native Material tabs (`<na-mat-tabs>`).
 */
@Component({
  selector: 'na-mat-tabs',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTabsComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() selectedIndex = 0;
  @Input() animationDuration = 300;
  @Input() disableRipple = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setProperty(this.element, 'role', 'tablist');
  }
}

/**
 * NaMatTabGroupComponent — tab group (`<na-mat-tab-group>`).
 */
@Component({
  selector: 'na-mat-tab-group',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTabGroupComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() selectedIndex = 0;
  @Input() dynamicHeight = false;
  @Input() preserveContent = false;
  @Input() animationDuration = 300;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setProperty(this.element, 'role', 'tablist');
  }
}

/**
 * NaMatTabComponent — individual tab (`<na-mat-tab>`).
 */
@Component({
  selector: 'na-mat-tab',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTabComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() label = '';
  @Input() disabled = false;
  @Input() icon?: string;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setProperty(this.element, 'role', 'tabpanel');
  }
}

/**
 * NaMatTabLabelComponent — tab label (`<na-mat-tab-label>`).
 */
@Component({
  selector: 'na-mat-tab-label',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatTabLabelComponent implements OnInit {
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
    this.renderer.setStyle(this.element, 'justifyContent', 'center');
    this.renderer.setStyle(this.element, 'minHeight', '48px');
    this.renderer.setStyle(this.element, 'padding', '0 24px');
    this.renderer.setStyle(this.element, 'fontSize', '14px');
    this.renderer.setStyle(this.element, 'fontWeight', '500');
    this.renderer.setStyle(this.element, 'color', 'rgba(0,0,0,0.87)');
    this.renderer.setStyle(this.element, 'textTransform', 'uppercase');
    this.renderer.setStyle(this.element, 'letterSpacing', '0.02857em');
    this.renderer.setStyle(this.element, 'cursor', this.disabled ? 'default' : 'pointer');
    this.renderer.setProperty(this.element, 'role', 'tab');
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
    this.renderer.setProperty(this.element, 'tabIndex', this.disabled ? -1 : 0);
  }
}