/**
 * GSAP Core - Tween Implementation
 *
 * Core tween class for property interpolation.
 */

// import { v4 as uuidv4 } from 'uuid';
import { Ease, parseEase } from './ease.js';

/** Simple UUID generator */
function uuidv4(): string {
  return crypto.randomUUID?.() || Math.random().toString(36).substr(2, 9);
}

/** Ease function type */
export type EaseFunction = (ratio: number) => number;

/** Ease configuration */
export interface Ease {
  /** Ease function name (e.g., "power2.out", "elastic.inOut") */
  name?: string;
  /** Custom ease function */
  custom?: EaseFunction;
}

/** Tween configuration */
export interface TweenVars {
  /** Target element(s) */
  target?: any;
  /** Duration in seconds */
  duration?: number;
  /** Delay before starting in seconds */
  delay?: number;
  /** Ease function */
  ease?: string | EaseFunction | Ease;
  /** Whether to start immediately */
  immediateRender?: boolean;
  /** Overwrite mode */
  overwrite?: boolean | 'auto' | 'none' | 'all';
  /** Repeat count (-1 for infinite) */
  repeat?: number;
  /** Repeat delay in seconds */
  repeatDelay?: number;
  /** Yoyo (alternate direction on repeat) */
  yoyo?: boolean;
  /** Callback on start */
  onStart?: () => void;
  /** Callback on update */
  onUpdate?: () => void;
  /** Callback on complete */
  onComplete?: () => void;
  /** Callback on reverse complete */
  onReverseComplete?: () => void;
  /** Callback on repeat */
  onRepeat?: () => void;
  /** Callback on interrupt */
  onInterrupt?: () => void;
  /** Paused state */
  paused?: boolean;
  /** Use frames instead of seconds */
  useFrames?: boolean;
  /** Force3D for transforms */
  force3D?: boolean | 'auto';
  /** Stagger configuration */
  stagger?: number | StaggerConfig;
  /** Timeline position */
  position?: number | string;
  /** Labels for timeline */
  labels?: Record<string, number>;
  /** Data to attach to tween */
  data?: any;
  /** Allow arbitrary properties */
  [key: string]: any;
}

/** Stagger configuration */
export interface StaggerConfig {
  /** Amount to stagger */
  amount?: number;
  /** Time between each */
  each?: number;
  /** Start position */
  from?: 'start' | 'center' | 'end' | number;
  /** Grid layout [rows, cols] */
  grid?: [number, number];
  /** Axis for grid */
  axis?: 'x' | 'y';
  /** Ease for stagger */
  ease?: string | EaseFunction;
}

/** Timeline configuration */
export interface TimelineVars extends TweenVars {
  /** Children tweens */
  children?: any[];
  /** Smooth child timing */
  smoothChildTiming?: boolean;
  /** Auto-remove completed children */
  autoRemoveChildren?: boolean;
}

/** Tween instance */
export interface Tween {
  /** Tween ID */
  id: string;
  /** Target element */
  target: any;
  /** Variables */
  vars: TweenVars;
  /** Current progress (0-1) */
  progress: number;
  /** Current time in seconds */
  time: number;
}

/** Timeline instance */
export interface Timeline {
  /** Children tweens */
  children: any[];
  /** Labels */
  labels: Record<string, number>;
  /** Smooth child timing */
  smoothChildTiming: boolean;
  /** Auto-remove completed children */
  autoRemoveChildren: boolean;
}

/** GSAP main instance */
export interface GSAP {
  /** Create a tween to values */
  to: (targets: any, vars: TweenVars) => Tween;
  /** Create a tween from values */
  from: (targets: any, vars: TweenVars) => Tween;
  /** Create a fromTo tween */
  fromTo: (targets: any, fromVars: TweenVars, toVars: TweenVars) => Tween;
  /** Create a timeline */
  timeline: (vars?: TimelineVars) => Timeline;
  /** Get/set global timeScale */
  globalTimeScale: (value?: number) => number;
  /** Get all tweens */
  getTweensOf: (target: any) => Tween[];
  /** Kill all tweens of target */
  killTweensOf: (target: any, props?: string | string[]) => void;
  /** Set default ease */
  defaults: (vars: TweenVars) => GSAP;
  /** Get/set config */
  config: (vars: Partial<GSAPConfig>) => GSAPConfig;
  /** Register plugin */
  registerPlugin: (...plugins: any[]) => GSAP;
  /** Core tween class */
  Tween: new (target: any, vars: TweenVars) => Tween;
  /** Core timeline class */
  Timeline: new (vars?: TimelineVars) => Timeline;
  /** Ease functions */
  Ease: {
    none: EaseFunction;
    power1: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    power2: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    power3: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    power4: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    linear: EaseFunction;
    back: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    elastic: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    bounce: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    circ: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    expo: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    sine: { in: EaseFunction; out: EaseFunction; inOut: EaseFunction };
    custom: (fn: EaseFunction) => EaseFunction;
  };
  /** Utility functions */
  utils: {
    clamp: (min: number, max: number, value: number) => number;
    wrap: (min: number, max: number, value: number) => number;
    wrapYoyo: (min: number, max: number, value: number) => number;
    distribute: (values: number[]) => (index: number) => number;
    random: (min: number, max: number, rounding?: number) => number;
    snap: (snapTo: number | number[], value: number) => number;
    normalize: (min: number, max: number, value: number) => number;
    mapRange: (inMin: number, inMax: number, outMin: number, outMax: number, value: number) => number;
    interpolate: (start: number, end: number) => (progress: number) => number;
    splitColor: (color: string) => [number, number, number, number?];
    toArray: (value: any) => any[];
    selector: (selector: string) => Element[];
  };
  /** Core properties */
  core: {
    globals: Record<string, any>;
    getCache: (target: any) => any;
    getStyleSaver: (target: any) => any;
  };
}

/** GSAP configuration */
export interface GSAPConfig {
  /** Default ease for all animations */
  defaultEase?: string | EaseFunction;
  /** Default duration in seconds */
  defaultDuration?: number;
  /** Auto-play animations by default */
  autoPlay?: boolean;
  /** Force3D for transforms */
  force3D?: boolean | 'auto';
  /** Units for numeric values */
  units?: Record<string, string>;
}

/** Stagger configuration */
export interface StaggerConfig {
  /** Amount to stagger */
  amount?: number;
  /** Time between each */
  each?: number;
  /** Start position */
  from?: 'start' | 'center' | 'end' | number;
  /** Grid layout [rows, cols] */
  grid?: [number, number];
  /** Axis for grid */
  axis?: 'x' | 'y';
  /** Ease for stagger */
  ease?: string | EaseFunction;
}

/** Plugin interface */
export interface GSAPPlugin {
  name: string;
  init?: (target: any, vars: any, tween: any) => boolean;
  render?: (ratio: number, data: any) => void;
  kill?: (data: any) => void;
}

/** ScrollTrigger types */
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

/** MotionPath types */
export interface MotionPathVars {
  /** Path to follow */
  path: string | Element | Array<{ x: number; y: number }>;
  /** Auto-rotate along path */
  autoRotate?: boolean | number;
  /** Align to element */
  align?: string | Element;
  /** Alignment origin */
  alignOrigin?: [number, number];
  /** Curviness of path */
  curviness?: number;
  /** Start progress */
  start?: number;
  /** End progress */
  end?: number;
}

/** MotionPath instance */
export interface MotionPathInstance {
  path: any;
  progress: number;
  getPosition: (progress: number) => { x: number; y: number; angle?: number };
  kill: () => void;
}

/** Flip types */
export interface FlipVars {
  /** Target elements */
  targets: string | Element | Element[];
  /** Scale during flip */
  scale?: boolean;
  /** Fade during flip */
  fade?: boolean;
  /** Use absolute positioning */
  absolute?: boolean;
  /** Z-index for flipped elements */
  zIndex?: number;
  /** Properties to flip */
  props?: string[];
  /** Callback on enter */
  onEnter?: (elements: Element[]) => void;
  /** Callback on leave */
  onLeave?: (elements: Element[]) => void;
}

/** Flip state */
export interface FlipState {
  targets: Element[];
  bounds: DOMRect[];
  getProperty: (target: Element, property: string) => string;
  kill: () => void;
}

/** Flip instance */
export interface FlipInstance {
  state: FlipState;
  play: () => FlipInstance;
  kill: () => void;
}

/** Internal ticker for frame updates */
class Ticker {
  private static instance: Ticker;
  private listeners: Set<(deltaTime: number) => void> = new Set();
  private lastTime = 0;
  private running = false;
  private animationFrameId: number | null = null;

  static getInstance(): Ticker {
    if (!Ticker.instance) {
      Ticker.instance = new Ticker();
    }
    return Ticker.instance;
  }

  add(listener: (deltaTime: number) => void): void {
    this.listeners.add(listener);
    this.start();
  }

  remove(listener: (deltaTime: number) => void): void {
    this.listeners.delete(listener);
    if (this.listeners.size === 0) {
      this.stop();
    }
  }

  private start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.tick();
  }

  private stop(): void {
    this.running = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private tick(): void {
    if (!this.running) return;
    
    const now = performance.now();
    const deltaTime = (now - this.lastTime) / 1000; // Convert to seconds
    this.lastTime = now;

    for (const listener of this.listeners) {
      try {
        listener(deltaTime);
      } catch (e) {
        console.error('Ticker listener error:', e);
      }
    }

    this.animationFrameId = requestAnimationFrame(() => this.tick());
  }
}

/** Core Tween Class */
export class Tween {
  id: string;
  target: any;
  vars: TweenVars;
  _startTime = 0;
  _paused = false;
  _repeat = 0;
  _repeatDelay = 0;
  _yoyo = false;
  _duration = 1;
  _totalDuration = 1;
  _startValue: Record<string, number> = {};
  _endValue: Record<string, number> = {};
  _ease: (ratio: number) => number = (r) => r;
  _onStart?: () => void;
  _onUpdate?: () => void;
  _onComplete?: () => void;
  _onReverseComplete?: () => void;
  _onRepeat?: () => void;
  _onInterrupt?: () => void;
  _timeScale = 1;
  _currentIteration = 0;
  _direction = 1;
  _elapsedTime = 0;
  _started = false;
  _repeatCount = 0;

  constructor(target: any, vars: TweenVars) {
    this.id = crypto.randomUUID?.() || Math.random().toString(36).substr(2, 9);
    this.target = target;
    this.vars = vars;
    
    // Parse duration
    this._duration = vars.duration || 1;
    this._totalDuration = this._duration;
    
    // Parse repeat
    this._repeat = vars.repeat || 0;
    this._repeatDelay = vars.repeatDelay || 0;
    this._yoyo = vars.yoyo || false;
    
    // Calculate total duration with repeats
    if (this._repeat > 0) {
      this._totalDuration = this._duration * (this._repeat + 1) + this._repeatDelay * this._repeat;
    } else if (this._repeat === -1) {
      this._totalDuration = Infinity;
    }

    // Parse ease
    this._ease = typeof vars.ease === 'function' ? vars.ease : 
      typeof vars.ease === 'string' ? parseEase(vars.ease) : 
      Ease.power1.out;

    // Parse callbacks
    this._onStart = vars.onStart;
    this._onUpdate = vars.onUpdate;
    this._onComplete = vars.onComplete;
    this._onReverseComplete = vars.onReverseComplete;
    this._onRepeat = vars.onRepeat;
    this._onInterrupt = vars.onInterrupt;

    // Parse paused
    this._paused = vars.paused || false;

    // Initialize start/end values
    this._initValues();
  }

  private _initValues(): void {
    // For now, we'll handle basic numeric properties
    // In a full implementation, this would use a property parser
    for (const key in this.vars) {
      if (key.startsWith('_') || key.startsWith('on')) continue;
      if (['duration', 'delay', 'ease', 'repeat', 'repeatDelay', 'yoyo', 'paused', 
           'onStart', 'onUpdate', 'onComplete', 'onReverseComplete', 'onRepeat', 'onInterrupt',
           'overwrite', 'immediateRender', 'stagger', 'position', 'labels', 'data'].includes(key)) {
        continue;
      }
      
      const targetValue = this.vars[key];
      if (typeof targetValue === 'number') {
        const currentValue = this.target[key];
        if (typeof currentValue === 'number') {
          this._startValue[key] = currentValue;
          this._endValue[key] = targetValue;
        }
      }
    }
  }

  /** Get current progress (0-1) */
  get progress(): number {
    if (this._totalDuration === 0) return 1;
    return Math.min(1, Math.max(0, this._elapsedTime / this._totalDuration));
  }

  /** Get current time in seconds */
  get time(): number {
    return this._elapsedTime;
  }

  /** Get total duration */
  totalDuration(): number {
    return this._totalDuration;
  }

  /** Get duration excluding repeats */
  duration(): number {
    return this._duration;
  }

  /** Check if active */
  isActive(): boolean {
    return !this._paused && this._elapsedTime < this._totalDuration && this._elapsedTime >= 0;
  }

  /** Play the tween */
  play(from?: number): this {
    if (from !== undefined) {
      this._elapsedTime = from * this._totalDuration;
    }
    this._paused = false;
    this._direction = 1;
    Ticker.getInstance().add(this._tick.bind(this));
    return this;
  }

  /** Pause the tween */
  pause(atTime?: number): this {
    this._paused = true;
    if (atTime !== undefined) {
      this._elapsedTime = atTime;
    }
    Ticker.getInstance().remove(this._tick.bind(this));
    return this;
  }

  /** Resume the tween */
  resume(): this {
    this._paused = false;
    Ticker.getInstance().add(this._tick.bind(this));
    return this;
  }

  /** Reverse the tween */
  reverse(from?: number): this {
    this._direction = -1;
    if (from !== undefined) {
      this._elapsedTime = from * this._totalDuration;
    }
    Ticker.getInstance().add(this._tick.bind(this));
    return this;
  }

  /** Restart the tween */
  restart(includeDelay = true): this {
    this._elapsedTime = 0;
    this._currentIteration = 0;
    this._repeatCount = 0;
    this._started = false;
    Ticker.getInstance().add(this._tick.bind(this));
    return this;
  }

  /** Seek to time */
  seek(time: number, suppressEvents = false): this {
    this._elapsedTime = Math.min(Math.max(0, time), this._totalDuration);
    this._render(this.progress, suppressEvents);
    return this;
  }

  /** Kill the tween */
  kill(): void {
    this._paused = true;
    Ticker.getInstance().remove(this._tick.bind(this));
  }

  /** Get/set timeScale */
  timeScale(value?: number): number | this {
    if (value === undefined) return this._timeScale;
    this._timeScale = value;
    return this;
  }

  /** Get/set repeat */
  repeat(value?: number): number | this {
    if (value === undefined) return this._repeat;
    this._repeat = value;
    return this;
  }

  /** Get/set yoyo */
  yoyo(value?: boolean): boolean | this {
    if (value === undefined) return this._yoyo;
    this._yoyo = value;
    return this;
  }

  /** Event callbacks */
  eventCallback(type: string, callback?: () => void, params?: any[]): (() => void) | this {
    switch (type) {
      case 'onStart':
        if (callback !== undefined) { this._onStart = callback; return this; }
        return this._onStart ?? (() => {});
      case 'onUpdate':
        if (callback !== undefined) { this._onUpdate = callback; return this; }
        return this._onUpdate ?? (() => {});
      case 'onComplete':
        if (callback !== undefined) { this._onComplete = callback; return this; }
        return this._onComplete ?? (() => {});
      case 'onReverseComplete':
        if (callback !== undefined) { this._onReverseComplete = callback; return this; }
        return this._onReverseComplete ?? (() => {});
      case 'onRepeat':
        if (callback !== undefined) { this._onRepeat = callback; return this; }
        return this._onRepeat ?? (() => {});
      case 'onInterrupt':
        if (callback !== undefined) { this._onInterrupt = callback; return this; }
        return this._onInterrupt ?? (() => {});
    }
    return this;
  }

  /** Internal tick handler */
  private _tick(deltaTime: number): void {
    if (this._paused) return;

    const scaledDelta = deltaTime * this._timeScale;
    const prevElapsed = this._elapsedTime;
    this._elapsedTime += scaledDelta * this._direction;

    // Handle start
    if (!this._started && this._elapsedTime > 0) {
      this._started = true;
      this._onStart?.();
    }

    // Handle completion
    if (this._direction > 0 && this._elapsedTime >= this._totalDuration) {
      this._elapsedTime = this._totalDuration;
      this._render(1, false);
      this._handleComplete();
      return;
    } else if (this._direction < 0 && this._elapsedTime <= 0) {
      this._elapsedTime = 0;
      this._render(0, false);
      this._handleReverseComplete();
      return;
    }

    // Render
    const progress = Math.min(1, Math.max(0, this._elapsedTime / this._totalDuration));
    this._render(progress, false);
  }

  /** Render progress */
  private _render(progress: number, suppressEvents: boolean): void {
    const easedProgress = this._ease(progress);
    
    // Apply values to target
    for (const key in this._startValue) {
      const start = this._startValue[key];
      const end = this._endValue[key];
      if (start !== undefined && end !== undefined) {
        this.target[key] = start + (end - start) * easedProgress;
      }
    }

    if (!suppressEvents) {
      this.vars.onUpdate?.();
    }
  }

  /** Handle completion */
  private _handleComplete(): void {
    this.vars.onComplete?.();
    
    if (this._repeat > 0 && this._repeatCount < this._repeat) {
      this._repeatCount++;
      if (this._yoyo) {
        this._direction = -1;
      }
      this._elapsedTime = this._repeatDelay;
      this.vars.onRepeat?.();
    } else if (this._repeat === -1) {
      // Infinite repeat
      if (this._yoyo) {
        this._direction = -1;
      }
      this._elapsedTime = this._repeatDelay;
      this.vars.onRepeat?.();
    } else {
      this.kill();
    }
  }

  /** Handle reverse complete */
  private _handleReverseComplete(): void {
    this.vars.onReverseComplete?.();
    this.kill();
  }
}

/** Timeline Class */
export class TimelineImpl extends Tween {
  _children: Tween[] = [];
  _labels: Record<string, number> = {};
  _smoothChildTiming = false;
  _autoRemoveChildren = false;
  _recent: Tween | null = null;

  constructor(vars?: TimelineVars) {
    super({}, { duration: 0, ...vars });
    this._smoothChildTiming = vars?.smoothChildTiming || false;
    this._autoRemoveChildren = vars?.autoRemoveChildren || false;
    
    if (vars?.children) {
      for (const child of vars.children) {
        this.add(child, vars.position);
      }
    }
    
    if (vars?.labels) {
      for (const [label, time] of Object.entries(vars.labels)) {
        this.addLabel(label, time);
      }
    }
  }

  /** Add tween to timeline */
  add(tween: Tween | Tween[], position?: number | string): this {
    const tweens = Array.isArray(tween) ? tween : [tween];
    
    for (const child of tweens) {
      child._startTime = this._parsePosition(position ?? this._children.length > 0 ? '+=0' : 0);
      this._children.push(child);
      child._startTime = this._parsePosition(position ?? this._children.length > 0 ? '+=0' : 0);
    }
    
    return this;
  }

  /** Add label */
  addLabel(label: string, position?: number | string): this {
    this._labels[label] = this._parsePosition(position ?? this._children.length > 0 ? this._getLastEndTime() : 0);
    return this;
  }

  /** Remove label */
  removeLabel(label: string): this {
    delete this._labels[label];
    return this;
  }

  /** Get children */
  getChildren(nested = true, tweens = true, timelines = true, ignoreBeforeTime = 0): Tween[] {
    let result: Tween[] = [];
    
    for (const child of this._children) {
      if (child._startTime >= ignoreBeforeTime) {
        if (child instanceof TimelineImpl && timelines) {
          result.push(child);
        } else if (!(child instanceof TimelineImpl) && tweens) {
          result.push(child);
        }
        
        if (nested && child instanceof TimelineImpl) {
          result.push(...child.getChildren(nested, tweens, timelines, ignoreBeforeTime));
        }
      }
    }
    
    return result;
  }

  /** Get recent */
  recent(): Tween | null {
    return this._recent;
  }

  /** Shift children */
  shiftChildren(amount: number, adjustLabels = false, ignoreBeforeTime = 0): this {
    for (const child of this._children) {
      if (child._startTime >= ignoreBeforeTime) {
        child._startTime += amount;
      }
    }
    
    if (adjustLabels) {
      for (const label in this._labels) {
        const value = this._labels[label];
        if (value !== undefined && value >= ignoreBeforeTime) {
          this._labels[label] = value + amount;
        }
      }
    }
    
    return this;
  }

  /** Get last end time */
  private _getLastEndTime(): number {
    let maxEnd = 0;
    for (const child of this._children) {
      const end = child._startTime + child.totalDuration();
      if (end > maxEnd) maxEnd = end;
    }
    return maxEnd;
  }

  /** Parse position string */
  private _parsePosition(position: number | string): number {
    if (typeof position === 'number') return position;
    
    // Handle labels
    if (position in this._labels) {
      const value = this._labels[position];
      if (value !== undefined) return value;
    }
    
    // Handle relative positions (+=, -=)
    const match = position.match(/^([+-]?=)?(.+)$/);
    if (match && match[2] !== undefined) {
      const prefix = match[1];
      const value = parseFloat(match[2]);
      const base = this._children.length > 0 ? this._getLastEndTime() : 0;
      
      if (prefix === '+=') return base + value;
      if (prefix === '-=') return base - value;
      return value;
    }
    
    return 0;
  }
}

/** Global GSAP instance */
const gsap: any = {
  _ticker: null as any,
  _defaultDuration: 1,
  _defaultEase: Ease.power1.out,
  _config: {
    defaultEase: Ease.power1.out,
    defaultDuration: 1,
    autoPlay: true,
    force3D: 'auto',
  },

  to(targets: any, vars: any): Tween {
    return new Tween(targets, vars);
  },

  from(targets: any, vars: TweenVars): Tween {
    const toVars = { ...vars };
    // Swap start/end values for from tween
    for (const key in toVars) {
      if (typeof toVars[key] === 'number' && !['duration', 'delay', 'repeat', 'repeatDelay'].includes(key)) {
        const currentValue = typeof toVars.target === 'object' && toVars.target !== null ? (toVars.target as any)[key] : 0;
        toVars[key] = currentValue ?? 0;
      }
    }
    return new Tween(targets, toVars);
  },

  fromTo(targets: any, fromVars: TweenVars, toVars: TweenVars): Tween {
    const combined = { ...fromVars, ...toVars, duration: toVars.duration ?? fromVars.duration };
    return new Tween(targets, combined);
  },

  timeline(vars?: TimelineVars): TimelineImpl {
    return new TimelineImpl(vars);
  },

  globalTimeScale(value?: number): number {
    if (value === undefined) return 1;
    return 1;
  },

  getTweensOf(target: any): Tween[] {
    return [];
  },

  killTweensOf(target: any, props?: string | string[]): void {},

  defaults(vars: TweenVars): any {
    this._defaultDuration = vars.duration ?? this._defaultDuration;
    this._defaultEase = vars.ease ?? this._defaultEase;
    return this;
  },

  config(vars: Partial<GSAPConfig>): any {
    Object.assign(this._config, vars);
    return this._config;
  },

  registerPlugin(...plugins: any[]): any {
    return this;
  },

  Tween,
  TimelineImpl,
  Ease,
  utils: {
    clamp: (min: number, max: number, value: number) => Math.max(min, Math.min(max, value)),
    wrap: (min: number, max: number, value: number) => {
      const range = max - min;
      return ((value - min) % range + range) % range + min;
    },
    wrapYoyo: (min: number, max: number, value: number) => {
      const range = max - min;
      const wrapped = ((value - min) % (range * 2) + range * 2) % (range * 2);
      return wrapped > range ? max - (wrapped - range) : min + wrapped;
    },
    distribute: (values: number[]) => (index: number) => values[index % values.length],
    random: (min: number, max: number, rounding?: number) => {
      const val = Math.random() * (max - min) + min;
      return rounding ? Math.round(val / rounding) * rounding : val;
    },
    snap: (snapTo: number | number[], value: number) => {
      if (Array.isArray(snapTo)) {
        return snapTo.reduce((closest, snap) => Math.abs(snap - value) < Math.abs(closest - value) ? snap : closest);
      }
      return Math.round(value / snapTo) * snapTo;
    },
    normalize: (min: number, max: number, value: number) => (value - min) / (max - min),
    mapRange: (inMin: number, inMax: number, outMin: number, outMax: number, value: number) => 
      outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin)),
    interpolate: (start: number, end: number) => (progress: number) => start + (end - start) * progress,
    splitColor: (color: string) => {
      const match = color.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
      if (match && match[1] && match[2] && match[3]) {
        return [parseInt(match[1], 16), parseInt(match[2], 16), parseInt(match[3], 16)];
      }
      return [0, 0, 0];
    },
    toArray: (value: any) => Array.isArray(value) ? value : [value],
    selector: (selector: string) => Array.from(document.querySelectorAll(selector)),
  },

  core: {
    globals: {},
    getCache: (target: any) => ({}),
    getStyleSaver: (target: any) => ({}),
  },
};

/** Export GSAP instance */
export { gsap };

/** Default export */
export default gsap;