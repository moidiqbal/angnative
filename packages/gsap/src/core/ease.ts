/**
 * GSAP Core Easing Functions
 *
 * Standard easing functions compatible with GSAP.
 */

export type EaseFunction = (ratio: number) => number;

export const Ease = {
  /** Linear ease (no easing) */
  none: (ratio: number): number => ratio,

  /** Power eases */
  power1: {
    in: (ratio: number): number => ratio * ratio,
    out: (ratio: number): number => 1 - (1 - ratio) * (1 - ratio),
    inOut: (ratio: number): number => ratio < 0.5 ? 2 * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 2) / 2,
  },
  power2: {
    in: (ratio: number): number => ratio * ratio * ratio,
    out: (ratio: number): number => 1 - Math.pow(1 - ratio, 3),
    inOut: (ratio: number): number => ratio < 0.5 ? 4 * ratio * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 3) / 2,
  },
  power3: {
    in: (ratio: number): number => ratio * ratio * ratio * ratio,
    out: (ratio: number): number => 1 - Math.pow(1 - ratio, 4),
    inOut: (ratio: number): number => ratio < 0.5 ? 8 * ratio * ratio * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 4) / 2,
  },
  power4: {
    in: (ratio: number): number => ratio * ratio * ratio * ratio * ratio,
    out: (ratio: number): number => 1 - Math.pow(1 - ratio, 5),
    inOut: (ratio: number): number => ratio < 0.5 ? 16 * ratio * ratio * ratio * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 5) / 2,
  },

  /** Linear */
  linear: (ratio: number): number => ratio,

  /** Back eases */
  back: {
    in: (ratio: number): number => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return c3 * ratio * ratio * ratio - c1 * ratio * ratio;
    },
    out: (ratio: number): number => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(ratio - 1, 3) + c1 * Math.pow(ratio - 1, 2);
    },
    inOut: (ratio: number): number => {
      const c1 = 1.70158;
      const c2 = c1 * 1.525;
      return ratio < 0.5
        ? (Math.pow(2 * ratio, 2) * ((c2 + 1) * 2 * ratio - c2)) / 2
        : (Math.pow(2 * ratio - 2, 2) * ((c2 + 1) * (2 * ratio - 2) + c2) + 2) / 2;
    },
  },

  /** Elastic eases */
  elastic: {
    in: (ratio: number): number => {
      const c4 = (2 * Math.PI) / 3;
      return ratio === 0 ? 0 : ratio === 1 ? 1 : -Math.pow(2, 10 * ratio - 10) * Math.sin((ratio * 10 - 10.75) * c4);
    },
    out: (ratio: number): number => {
      const c4 = (2 * Math.PI) / 3;
      return ratio === 0 ? 0 : ratio === 1 ? 1 : Math.pow(2, -10 * ratio) * Math.sin((ratio * 10 - 0.75) * c4) + 1;
    },
    inOut: (ratio: number): number => {
      const c5 = (2 * Math.PI) / 4.5;
      return ratio === 0 ? 0 : ratio === 1 ? 1 : ratio < 0.5
        ? -(Math.pow(2, 20 * ratio - 10) * Math.sin((20 * ratio - 11.125) * c5)) / 2
        : (Math.pow(2, -20 * ratio + 10) * Math.sin((20 * ratio - 11.125) * c5)) / 2 + 1;
    },
  },

  /** Bounce eases */
  bounce: {
    in: (ratio: number): number => 1 - Ease.bounce.out(1 - ratio),
    out: (ratio: number): number => {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (ratio < 1 / d1) {
        return n1 * ratio * ratio;
      } else if (ratio < 2 / d1) {
        return n1 * (ratio -= 1.5 / d1) * ratio + 0.75;
      } else if (ratio < 2.5 / d1) {
        return n1 * (ratio -= 2.25 / d1) * ratio + 0.9375;
      } else {
        return n1 * (ratio -= 2.625 / d1) * ratio + 0.984375;
      }
    },
    inOut: (ratio: number): number => ratio < 0.5
      ? (1 - Ease.bounce.out(1 - 2 * ratio)) / 2
      : (1 + Ease.bounce.out(2 * ratio - 1)) / 2,
  },

  /** Circ eases */
  circ: {
    in: (ratio: number): number => 1 - Math.sqrt(1 - ratio * ratio),
    out: (ratio: number): number => Math.sqrt(1 - Math.pow(ratio - 1, 2)),
    inOut: (ratio: number): number => ratio < 0.5
      ? (1 - Math.sqrt(1 - Math.pow(2 * ratio, 2))) / 2
      : (Math.sqrt(1 - Math.pow(-2 * ratio + 2, 2)) + 1) / 2,
  },

  /** Expo eases */
  expo: {
    in: (ratio: number): number => ratio === 0 ? 0 : Math.pow(2, 10 * ratio - 10),
    out: (ratio: number): number => ratio === 1 ? 1 : 1 - Math.pow(2, -10 * ratio),
    inOut: (ratio: number): number => ratio === 0 ? 0 : ratio === 1 ? 1 : ratio < 0.5
      ? Math.pow(2, 20 * ratio - 10) / 2
      : (2 - Math.pow(2, -20 * ratio + 10)) / 2,
  },

  /** Sine eases */
  sine: {
    in: (ratio: number): number => 1 - Math.cos((ratio * Math.PI) / 2),
    out: (ratio: number): number => Math.sin((ratio * Math.PI) / 2),
    inOut: (ratio: number): number => -(Math.cos(Math.PI * ratio) - 1) / 2,
  },

  /** Custom ease creator */
  custom: (fn: EaseFunction): EaseFunction => fn,
};

/** Parse ease string to function */
export function parseEase(ease: string | ((ratio: number) => number) | object): EaseFunction {
  if (typeof ease === 'function') return ease as EaseFunction;
  if (typeof ease === 'string') {
    const parts = ease.split('.');
    let easeObj: any = Ease;
    for (const part of parts) {
      if (easeObj[part]) {
        easeObj = easeObj[part];
      } else {
        return Ease.none;
      }
    }
    return typeof easeObj === 'function' ? easeObj : Ease.none;
  }
  return Ease.none;
}