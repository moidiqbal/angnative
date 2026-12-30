/**
 * ScrollTrigger Plugin
 *
 * Scroll-based animation triggers for GSAP.
 */

import { Tween, type Timeline } from '../core/gsap.js';

/** ScrollTrigger configuration */
export interface ScrollTriggerVars {
  /** Trigger element */
  trigger?: string | Element;
  /** Scroll container */
  scroller?: string | Element | Window;
  /** Start position */
  start?: string | number;
  /** End position */
  end?: string | number;
  /** Scrub animation with scroll */
  scrub?: boolean | number;
  /** Pin element */
  pin?: boolean | Element;
  /** Pin spacing */
  pinSpacing?: boolean | string;
  /** Show markers */
  markers?: boolean | object;
  /** Callback on enter */
  onEnter?: (self: ScrollTriggerInstance) => void;
  /** Callback on leave */
  onLeave?: (self: ScrollTriggerInstance) => void;
  /** Callback on enter back */
  onEnterBack?: (self: ScrollTriggerInstance) => void;
  /** Callback on leave back */
  onLeaveBack?: (self: ScrollTriggerInstance) => void;
  /** Callback on update */
  onUpdate?: (self: ScrollTriggerInstance) => void;
  /** Callback on toggle */
  onToggle?: (self: ScrollTriggerInstance) => void;
  /** Toggle actions */
  toggleActions?: string;
  /** Toggle class */
  toggleClass?: string | object;
  /** Snap to values */
  snap?: number | number[] | object;
  /** Anticipate pin */
  anticipatePin?: number;
}

/** ScrollTrigger instance */
export interface ScrollTriggerInstance {
  trigger: Element;
  scroller: Element | Window;
  start: number;
  end: number;
  progress: number;
  direction: number;
  velocity: number;
  isActive: boolean;
  kill: () => void;
  refresh: () => void;
  update: () => void;
  enable: () => void;
  disable: () => void;
}

/** ScrollTrigger class */
export class ScrollTrigger {
  static _instances: ScrollTrigger[] = [];
  static _refreshing = false;
  static _mainScroller: Window | Element | undefined = globalThis.window;

  trigger!: Element;
  scroller!: Element | Window;
  _start = 0;
  _end = 0;
  _scrub: boolean | number = false;
  _pin: boolean | Element = false;
  _pinSpacing: boolean | string = true;
  _markers: boolean | object = false;
  _onEnter?: (self: ScrollTriggerInstance) => void;
  _onLeave?: (self: ScrollTriggerInstance) => void;
  _onEnterBack?: (self: ScrollTriggerInstance) => void;
  _onLeaveBack?: (self: ScrollTriggerInstance) => void;
  _onUpdate?: (self: ScrollTriggerInstance) => void;
  _onToggle?: (self: ScrollTriggerInstance) => void;
  _toggleActions = '';
  _toggleClass: string | object = '';
  _snap?: number | number[] | object;
  _anticipatePin = 0;
  _progress = 0;
  _direction = 0;
  _velocity = 0;
  _isActive = false;
  _enabled = true;
  _pinned = false;
  _pinSpacer?: HTMLElement;
  _tween?: any;

  constructor(vars: ScrollTriggerVars) {
    this._parseVars(vars);
    this._init();
    ScrollTrigger._instances.push(this);
  }

  private _parseVars(vars: ScrollTriggerVars): void {
    const trigger = typeof vars.trigger === 'string' 
      ? document.querySelector(vars.trigger) 
      : vars.trigger;
    
    this.trigger = trigger || document.body;
    
    const scroller = typeof vars.scroller === 'string'
      ? document.querySelector(vars.scroller)
      : vars.scroller;
    this.scroller = scroller || window;
    
    this._start = this._parsePosition(vars.start, 'top bottom');
    this._end = this._parsePosition(vars.end, 'bottom top');
    this._scrub = vars.scrub ?? false;
    this._pin = vars.pin ?? false;
    this._pinSpacing = vars.pinSpacing ?? true;
    this._markers = vars.markers ?? false;
    this._onEnter = vars.onEnter;
    this._onLeave = vars.onLeave;
    this._onEnterBack = vars.onEnterBack;
    this._onLeaveBack = vars.onLeaveBack;
    this._onUpdate = vars.onUpdate;
    this._onToggle = vars.onToggle;
    this._toggleActions = vars.toggleActions ?? '';
    this._toggleClass = vars.toggleClass ?? '';
    this._snap = vars.snap;
    this._anticipatePin = vars.anticipatePin ?? 0;
  }

  private _parsePosition(pos: string | number | undefined, defaultPos: string): number {
    if (typeof pos === 'number') return pos;
    if (pos === undefined) return 0;
    // Simplified position parsing
    // In a full implementation, this would parse "top bottom", "center center", etc.
    return 0;
  }

  private _init(): void {
    if (this._pin) {
      this._createPin();
    }
    this._addScrollListener();
    this.refresh();
  }

  private _createPin(): void {
    const pinElement = this._getPinElement() as HTMLElement | null;
    if (!pinElement) return;

    // Create spacer for pin spacing
    if (this._pinSpacing) {
      this._pinSpacer = document.createElement('div');
      this._pinSpacer.style.cssText = `
        position: relative;
        width: 100%;
        height: ${pinElement.offsetHeight}px;
      `;
      pinElement.parentNode?.insertBefore(this._pinSpacer, pinElement);
      this._pinSpacer.appendChild(pinElement);
      pinElement.style.position = 'fixed';
      pinElement.style.top = '0';
      pinElement.style.width = '100%';
    }
  }

  private _getPinElement(): HTMLElement | null {
    if (this._pin === true) return this.trigger as HTMLElement;
    if (this._pin instanceof HTMLElement) return this._pin;
    return null;
  }

  private _addScrollListener(): void {
    const scroller = this.scroller;
    const update = () => this.update();
    
    if (scroller === window) {
      window.addEventListener('scroll', update, { passive: true });
    } else {
      (scroller as Element).addEventListener('scroll', update, { passive: true });
    }
  }

  /** Refresh ScrollTrigger */
  refresh(): void {
    ScrollTrigger._refreshing = true;
    
    // Calculate start/end positions
    const triggerRect = this.trigger.getBoundingClientRect();
    const scrollerRect = this.scroller === window 
      ? { top: 0, left: 0, height: window.innerHeight, width: window.innerWidth }
      : (this.scroller as Element).getBoundingClientRect();
    
    this._start = triggerRect.top - scrollerRect.top + window.scrollY + this._start;
    this._end = this._start + triggerRect.height + this._end;

    if (this._pin) {
      this._updatePin();
    }

    ScrollTrigger._refreshing = false;
  }

  private _updatePin(): void {
    if (!this._pinned && this._progress >= 1 && this._direction > 0) {
      // Pin it
      this._pinned = true;
    } else if (this._pinned && this._progress <= 0 && this._direction < 0) {
      // Unpin
      this._pinned = false;
    }
  }

  /** Update ScrollTrigger */
  update(): void {
    if (!this._enabled) return;

    const scrollY = this.scroller === window ? window.scrollY : (this.scroller as Element).scrollTop;
    const oldProgress = this._progress;
    
    this._progress = Math.max(0, Math.min(1, (scrollY - this._start) / (this._end - this._start)));
    this._direction = this._progress > oldProgress ? 1 : this._progress < oldProgress ? -1 : 0;
    this._velocity = (this._progress - oldProgress) * 1000; // Simplified velocity

    // Check active state
    const wasActive = this._isActive;
    this._isActive = this._progress > 0 && this._progress < 1;

    // Callbacks
    if (!wasActive && this._isActive && this._direction > 0) {
      this._onEnter?.(this as any);
    } else if (wasActive && !this._isActive && this._direction > 0) {
      this._onLeave?.(this as any);
    } else if (!wasActive && this._isActive && this._direction < 0) {
      this._onEnterBack?.(this as any);
    } else if (wasActive && !this._isActive && this._direction < 0) {
      this._onLeaveBack?.(this as any);
    }

    if (this._onUpdate) {
      this._onUpdate(this as any);
    }

    // Handle scrub
    if (this._scrub && this._tween) {
      this._tween.progress(this._progress, true);
    }

    // Handle toggle actions
    if (this._toggleActions && oldProgress !== this._progress) {
      this._handleToggleActions(oldProgress, this._progress);
    }

    // Handle toggle class
    if (this._toggleClass && oldProgress !== this._progress) {
      this._handleToggleClass();
    }

    // Handle snap
    if (this._snap) {
      this._handleSnap();
    }
  }

  private _handleToggleActions(oldProgress: number, newProgress: number): void {
    if (!this._toggleActions) return;
    
    const actions = this._toggleActions.split(' ');
    const [onEnter, onLeave, onEnterBack, onLeaveBack] = actions;
    
    // Simplified toggle actions handling
    // In a full implementation, this would parse "play", "pause", "resume", "reverse", "restart", "complete", "reset"
  }

  private _handleToggleClass(): void {
    if (!this._toggleClass) return;
    
    const target = typeof this._toggleClass === 'string' 
      ? this.trigger 
      : (this._toggleClass as any).target || this.trigger;
    
    if (this._isActive) {
      target.classList.add(typeof this._toggleClass === 'string' ? this._toggleClass : (this._toggleClass as any).className);
    } else {
      target.classList.remove(typeof this._toggleClass === 'string' ? this._toggleClass : (this._toggleClass as any).className);
    }
  }

  private _handleSnap(): void {
    // Simplified snap handling
  }

  /** Kill ScrollTrigger */
  kill(): void {
    const index = ScrollTrigger._instances.indexOf(this);
    if (index > -1) ScrollTrigger._instances.splice(index, 1);
    
    // Clean up pin
    if (this._pinSpacer) {
      const pinElement = this._getPinElement();
      if (pinElement && pinElement.parentNode === this._pinSpacer) {
        this._pinSpacer.parentNode?.insertBefore(pinElement, this._pinSpacer);
      }
      this._pinSpacer.remove();
    }
    
    // Remove scroll listener
    if (this.scroller === window) {
      window.removeEventListener('scroll', this.update.bind(this));
    } else {
      (this.scroller as Element).removeEventListener('scroll', this.update.bind(this));
    }
  }

  /** Enable ScrollTrigger */
  enable(): void {
    this._enabled = true;
  }

  /** Disable ScrollTrigger */
  disable(): void {
    this._enabled = false;
  }

  /** Getters */
  get progress(): number { return this._progress; }
  get direction(): number { return this._direction > 0 ? 1 : -1; }
  get velocity(): number { return this._velocity; }
  get isActive(): boolean { return this._isActive; }

  /** Static methods */
  static create(vars: ScrollTriggerVars): ScrollTrigger {
    return new ScrollTrigger(vars);
  }

  static getAll(): ScrollTrigger[] {
    return [...ScrollTrigger._instances];
  }

  static refreshAll(): void {
    ScrollTrigger._refreshing = true;
    for (const instance of ScrollTrigger._instances) {
      instance.refresh();
    }
    ScrollTrigger._refreshing = false;
  }

  static killAll(): void {
    for (const instance of [...ScrollTrigger._instances]) {
      instance.kill();
    }
  }

  static config(vars: { ignoreMobileResize?: boolean; autoRefreshEvents?: string }): void {
    // Configuration
  }

  static getById(id: string): ScrollTrigger | undefined {
    return ScrollTrigger._instances.find(i => (i as any).id === id);
  }
}

/** Export for plugin registration */
export const ScrollTriggerPlugin = {
  name: 'ScrollTrigger',
  init: function(target: any, vars: any, tween: any) {
    const st = ScrollTrigger.create(vars);
    (tween as any)._scrollTrigger = st;
    return true;
  },
};

export default ScrollTrigger;