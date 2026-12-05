/**
 * MotionPath Plugin
 *
 * Animate along SVG paths or coordinate arrays.
 */

import { Tween } from '../core/gsap.js';

/** MotionPath configuration */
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

/** MotionPath plugin */
export class MotionPath {
  static _paths: Map<string, any> = new Map();
  
  _target: any;
  _path: any;
  _autoRotate: boolean | number;
  _align?: string | Element;
  _alignOrigin?: [number, number];
  _curviness: number;
  _start: number;
  _end: number;
  _rawPath: any;
  _tween?: any;

  constructor(target: any, vars: MotionPathVars) {
    this._target = target;
    this._path = vars.path;
    this._autoRotate = vars.autoRotate ?? false;
    this._align = vars.align;
    this._alignOrigin = vars.alignOrigin ?? [0.5, 0.5];
    this._curviness = vars.curviness ?? 1;
    this._start = vars.start ?? 0;
    this._end = vars.end ?? 1;
    
    this._parsePath();
  }

  private _parsePath(): void {
    if (typeof this._path === 'string') {
      // Parse SVG path string
      this._rawPath = this._parseSVGPath(this._path);
    } else if (this._path instanceof Element) {
      // Get path from SVG element
      const pathEl = this._path as SVGPathElement;
      const d = pathEl.getAttribute('d');
      if (d) this._rawPath = this._parseSVGPath(d);
    } else if (Array.isArray(this._path)) {
      // Array of points
      this._rawPath = this._path;
    }
  }

  private _parseSVGPath(d: string): Array<{ x: number; y: number }> {
    // Simplified SVG path parser
    // In a full implementation, this would use a proper SVG path parser
    const commands = d.match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/gi) || [];
    const points: Array<{ x: number; y: number }> = [];
    let x = 0, y = 0;
    
    for (const cmd of commands) {
      const type = cmd[0];
      const vals = cmd.slice(1).trim().split(/[\s,]+/).map(parseFloat);
      
      if (type === 'M' || type === 'L') {
        const xVal = vals[0];
        const yVal = vals[1];
        if (xVal !== undefined && yVal !== undefined && !isNaN(xVal) && !isNaN(yVal)) {
          x = xVal;
          y = yVal;
          points.push({ x, y });
        }
      } else if (type === 'C') {
        // Cubic bezier - simplified
        for (let i = 5; i < vals.length; i += 6) {
          const xVal = vals[i];
          const yVal = vals[i + 1];
          if (xVal !== undefined && yVal !== undefined && !isNaN(xVal) && !isNaN(yVal)) {
            x = xVal;
            y = yVal;
            points.push({ x, y });
          }
        }
      }
    }
    
    return points;
  }

  /** Get position at progress */
  getPosition(progress: number): { x: number; y: number; angle?: number } {
    if (!this._rawPath || this._rawPath.length === 0) {
      return { x: 0, y: 0 };
    }
    
    const index = Math.min(Math.floor(progress * (this._rawPath.length - 1)), this._rawPath.length - 1);
    const point = this._rawPath[index];
    
    let angle = 0;
    if (this._autoRotate && index < this._rawPath.length - 1) {
      const nextPoint = this._rawPath[index + 1];
      angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
    }
    
    return { x: point.x, y: point.y, angle };
  }

  /** Get progress at point */
  getProgressAtPoint(x: number, y: number): number {
    if (!this._rawPath) return 0;
    
    let minDist = Infinity;
    let closestIndex = 0;
    
    for (let i = 0; i < this._rawPath.length; i++) {
      const p = this._rawPath[i];
      const dist = Math.hypot(p.x - x, p.y - y);
      if (dist < minDist) {
        minDist = dist;
        closestIndex = i;
      }
    }
    
    return closestIndex / (this._rawPath.length - 1);
  }

  /** Kill plugin */
  kill(): void {
    this._target = null;
    this._rawPath = null;
  }
}

/** MotionPath plugin for GSAP */
export const MotionPathPlugin = {
  name: 'MotionPath',
  init(target: any, vars: any, tween: any) {
    const mp = new MotionPath(target, vars);
    (tween as any)._motionPath = mp;
    return true;
  },
  
  getPosition(target: any, progress: number) {
    const mp = (target as any)._motionPath;
    return mp ? mp.getPosition(progress) : { x: 0, y: 0 };
  },
};

export default MotionPath;