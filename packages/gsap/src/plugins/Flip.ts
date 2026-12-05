/**
 * Flip Plugin
 *
 * First, Last, Invert, Play - FLIP animations for layout changes.
 */

import { Tween, type Timeline, TimelineImpl } from '../core/gsap.js';

/** Flip configuration */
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

/** Flip class */
export class Flip {
  static _states: Map<string, FlipState> = new Map();

  /** Get state of elements */
  static getState(targets: string | Element | Element[], props?: string[]): FlipState {
    const elements = Flip._toArray(targets);
    const state: FlipState = {
      targets: elements,
      bounds: [],
      getProperty: (target: Element, property: string) => {
        return window.getComputedStyle(target).getPropertyValue(property);
      },
      kill: () => {},
    };

    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      state.bounds.push(new DOMRect(rect.x, rect.y, rect.width, rect.height));
    }

    return state;
  }

  /** Create flip animation from state */
  static from(state: FlipState, vars: any = {}): TimelineImpl {
    const timeline = new TimelineImpl({ defaults: { ease: 'power2.inOut' } });
    
    const elements = state.targets as HTMLElement[];
    const props = vars.props || ['x', 'y', 'width', 'height', 'scaleX', 'scaleY'];
    const scale = vars.scale !== false;
    const fade = vars.fade !== false;
    const absolute = vars.absolute !== false;
    const zIndex = vars.zIndex ?? 1000;

    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (!el) continue;
      const bounds = state.bounds[i];
      
      if (!bounds) continue;

      const currentRect = el.getBoundingClientRect();
      const dx = bounds.x - currentRect.x;
      const dy = bounds.y - currentRect.y;
      const scaleX = bounds.width / currentRect.width;
      const scaleY = bounds.height / currentRect.height;

      // Store initial styles
      const initialStyles = {
        position: el.style.position,
        left: el.style.left,
        top: el.style.top,
        width: el.style.width,
        height: el.style.height,
        transform: el.style.transform,
        zIndex: el.style.zIndex,
        opacity: el.style.opacity,
        transition: el.style.transition,
      };

      // Set up for flip
      el.style.transition = 'none';
      if (absolute) {
        el.style.position = 'absolute';
        el.style.left = bounds.x + 'px';
        el.style.top = bounds.y + 'px';
        el.style.width = bounds.width + 'px';
        el.style.height = bounds.height + 'px';
      }
      el.style.zIndex = String(zIndex);

      // Create from animation
      const fromVars: any = {};
      const toVars: any = {};

      if (props.includes('x') || props.includes('translateX')) {
        fromVars.x = dx;
        toVars.x = 0;
      }
      if (props.includes('y') || props.includes('translateY')) {
        fromVars.y = dy;
        toVars.y = 0;
      }
      if (scale && props.includes('scaleX')) {
        fromVars.scaleX = scaleX;
        toVars.scaleX = 1;
      }
      if (scale && props.includes('scaleY')) {
        fromVars.scaleY = scaleY;
        toVars.scaleY = 1;
      }
      if (fade) {
        fromVars.opacity = 0;
        toVars.opacity = 1;
      }

      // Add tween to timeline
      const tween = new Tween(el, { ...fromVars, ...toVars, duration: vars.duration || 0.5, ease: vars.ease || 'power2.inOut' });
      timeline.add(tween, 0);
    }

    timeline.play();
    return timeline;
  }

  /** Get property from element */
  static getProperty(target: Element, property: string): string {
    return window.getComputedStyle(target).getPropertyValue(property);
  }

  /** Convert to array */
  private static _toArray(targets: string | Element | Element[]): Element[] {
    if (typeof targets === 'string') {
      return Array.from(document.querySelectorAll(targets));
    }
    return Array.isArray(targets) ? targets : [targets];
  }
}

/** Flip plugin for GSAP */
export const FlipPlugin = {
  name: 'Flip',
  init: function(target: any, vars: any, tween: any) {
    const flip = Flip.from(vars.state, vars);
    (tween as any)._flip = flip;
    return true;
  },
};

export default Flip;