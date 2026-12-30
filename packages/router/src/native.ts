/**
 * @angnative/router/native — Native router platform entry point.
 *
 * This entry point provides the native navigation controller implementation
 * for the current platform (Android, iOS, Desktop).
 */

export {
  provideNativeRouter,
  NATIVE_NAVIGATION_CONTROLLER,
  NATIVE_NAVIGATION_OPTIONS,
  type NativeNavigationController,
  WebNativeNavigationController,
} from './native-router.js';

export type {
  NativeNavigationOptions,
  NativeScreenConfig,
  NativeTabConfig,
  NativeNavigationEvent,
  NativeTransition,
  NavigationDirection,
  PushOptions,
  PopOptions,
  ResetOptions,
  ProvideNativeRouterOptions,
} from './native-router.js';