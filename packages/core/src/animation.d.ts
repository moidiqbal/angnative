/**
 * animation.ts — deterministic Web Animations-style player for native nodes.
 *
 * Angular's `WebAnimationsDriver` calls `element.animate(keyframes, options)`.
 * AngNative elements delegate that call to a flat global registry keyed by a
 * numeric host id and node id. Nothing stored on the element closes over a
 * renderer or over the element itself, which keeps QuickJS object graphs free
 * of cycles (rquickjs GC cannot safely traverse them).
 *
 * The player applies three deterministic samples (start, midpoint, end). That
 * is intentional: the host has no wall-clock painter, so intermediate style
 * mutations are observable and reproducible instead of timing-dependent.
 */
export interface AnimationHost {
    readonly animationHostId: number;
    animateElement(nodeId: number, keyframes: unknown, options?: unknown): unknown;
}
export interface NativeAnimationPlayer {
    playState: string;
    currentTime: number;
    readonly finished: Promise<void>;
    play(): NativeAnimationPlayer;
    pause(): NativeAnimationPlayer;
    finish(): void;
    cancel(): void;
    addEventListener(type: string, listener: () => void): void;
    removeEventListener(type: string, listener: () => void): void;
}
/** Register a renderer as the animation target for its native element ids. */
export declare function registerAnimationHost(host: AnimationHost): void;
/** Remove a renderer from the flat animation registry. */
export declare function unregisterAnimationHost(host: AnimationHost): void;
/** Create a player that drives native style mutations through `setStyle`. */
export declare function createNativeAnimationPlayer(nodeId: number, rawKeyframes: unknown, rawOptions: unknown, setStyle: (property: string, value: string) => void): NativeAnimationPlayer;
//# sourceMappingURL=animation.d.ts.map