/**
 * NaMatAutocompleteComponent — native Material autocomplete (`<na-mat-autocomplete>`).
 */
import {ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  type OnInit, RendererFactory2} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement, ANGNATIVE_RENDERER_FACTORY} from '@angnative/core';

@Component({
  selector: 'na-mat-autocomplete',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatAutocompleteComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() panelClass: string | string[] = '';
  @Input() autoActiveFirstOption = false;
  @Input() requireSelection = false;
  @Input() displayWith: (value: any) => string = (v) => v?.toString() ?? '';

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'minWidth', '112px');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'borderRadius', '4px');
    this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
    this.renderer.setStyle(this.element, 'padding', '8px 0');
    this.renderer.setProperty(this.element, 'role', 'listbox');
  }
}

/**
 * NaMatAutocompleteTriggerComponent — autocomplete trigger (`<na-mat-autocomplete-trigger>`).
 */
@Component({
  selector: 'na-mat-autocomplete-trigger',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatAutocompleteTriggerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() matAutocomplete?: NaMatAutocompleteComponent;
  @Input() matAutocompleteDisabled = false;

  ngOnInit(): void {
    this.renderer.setProperty(this.element, 'aria-haspopup', 'listbox');
    this.renderer.setProperty(this.element, 'aria-expanded', 'false');
    this.renderer.setProperty(this.element, 'aria-autocomplete', 'list');
  }
}

/**
 * NaMatSidenavContainerComponent — sidenav container (`<na-mat-sidenav-container>`).
 */
@Component({
  selector: 'na-mat-sidenav-container',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSidenavContainerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() autosize = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'width', '100%');
    this.renderer.setStyle(this.element, 'height', '100%');
    this.renderer.setStyle(this.element, 'overflow', 'hidden');
  }
}

/**
 * NaMatSidenavComponent — side navigation (`<na-mat-sidenav>`).
 */
@Component({
  selector: 'na-mat-sidenav',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSidenavComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() mode: 'over' | 'push' | 'side' = 'over';
  @Input() opened = false;
  @Input() disableClose = false;
  @Input() position: 'start' | 'end' = 'start';
  @Input() autoFocus = true;
  @Input() trapFocus = true;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'width', '280px');
    this.renderer.setStyle(this.element, 'height', '100%');
    this.renderer.setStyle(this.element, 'backgroundColor', 'white');
    this.renderer.setStyle(this.element, 'boxShadow', '0 2px 8px rgba(0,0,0,0.15)');
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'transition', 'transform 300ms cubic-bezier(0.4, 0.0, 0.2, 1)');
    this.renderer.setProperty(this.element, 'role', 'navigation');
  }
}

/**
 * NaMatSidenavContentComponent — main content area (`<na-mat-sidenav-content>`).
 */
@Component({
  selector: 'na-mat-sidenav-content',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatSidenavContentComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'flex', '1');
    this.renderer.setStyle(this.element, 'overflow', 'auto');
    this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.02)');
  }
}

/**
 * NaMatListComponent — Material list (`<na-mat-list>`).
 */
@Component({
  selector: 'na-mat-list',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatListComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() dense = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'padding', this.dense ? '4px 0' : '8px 0');
  }
}

/**
 * NaMatListItemComponent — list item (`<na-mat-list-item>`).
 */
@Component({
  selector: 'na-mat-list-item',
  standalone: true,
  template: `<ng-content></ng-content>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatListItemComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() disabled = false;
  @Input() lines: 1 | 2 | 3 = 1;
  @Input() dense = false;

  ngOnInit(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'row');
    this.renderer.setStyle(this.element, 'alignItems', 'center');
    this.renderer.setStyle(this.element, 'minHeight', this.dense ? '40px' : '48px');
    this.renderer.setStyle(this.element, 'padding', '0 16px');
    this.renderer.setProperty(this.element, 'role', 'listitem');
    this.renderer.setProperty(this.element, 'aria-disabled', this.disabled);
  }
}

/**
 * NaMatDividerComponent — Material divider (`<na-mat-divider>`).
 */
@Component({
  selector: 'na-mat-divider',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaMatDividerComponent implements OnInit {
  private readonly rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  private readonly renderer = this.rendererFactory.createRenderer(
    null,
    null,
  );
  private readonly element = inject(ElementRef).nativeElement as NativeElement;

  @Input() vertical = false;
  @Input() inset = false;

  ngOnInit(): void {
    if (this.vertical) {
      this.renderer.setStyle(this.element, 'width', '1px');
      this.renderer.setStyle(this.element, 'height', '100%');
    } else {
      this.renderer.setStyle(this.element, 'width', '100%');
      this.renderer.setStyle(this.element, 'height', '1px');
    }
    this.renderer.setStyle(this.element, 'backgroundColor', 'rgba(0,0,0,0.12)');
    if (this.inset && !this.vertical) {
      this.renderer.setStyle(this.element, 'marginLeft', '72px');
    }
  }
}