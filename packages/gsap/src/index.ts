/**
 * @angnative/gsap - Native GSAP for AngNative
 *
 * GSAP-compatible animation library with native implementations.
 * Supports gsap.to, gsap.from, gsap.timeline, ScrollTrigger, MotionPath, Flip.
 */

export { gsap, default } from './core/gsap.js';
export { Tween, TimelineImpl as Timeline } from './core/gsap.js';
export { Ease, parseEase } from './core/ease.js';
export { ScrollTrigger, ScrollTriggerPlugin } from './plugins/ScrollTrigger.js';
export { MotionPath, MotionPathPlugin } from './plugins/MotionPath.js';
export { Flip, FlipPlugin } from './plugins/Flip.js';

// Types - only export what doesn't conflict
export type {
  GSAPConfig,
  EaseFunction,
  TweenVars,
  TimelineVars,
  StaggerConfig,
  GSAP,
  GSAPPlugin,
  ScrollTriggerVars,
  ScrollTriggerInstance,
  MotionPathVars,
  MotionPathInstance,
  FlipVars,
  FlipState,
  FlipInstance,
} from './core/gsap.js';