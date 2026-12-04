/**
 * @angnative/router — Native router integration for AngNative.
 *
 * Replaces browser-based Angular Router navigation with native
 * stack/tab navigation. Provides:
 * - NativeStackNavigator: manages a stack of native screens
 * - NativeTabNavigator: manages bottom/top tab bar
 * - NativeRouterOutlet: outlet that renders native screens
 * - Guards/resolvers integration with native navigation
 * - Deep linking support
 *
 * Usage:
 *   import { provideNativeRouter } from '@angnative/router/native';
 *
 *   bootstrapApplication(AppComponent, {
 *     providers: [
 *       provideZonelessChangeDetection(),
 *       provideNativeAngular(),
 *       provideNativeRouter(routes),
 *     ],
 *   });
 */

export * from './native-router.js';

/** Platform-specific native navigation controller implementations. */
export { WebNativeNavigationController } from './native-router.js';
export type {
  NativeNavigationController,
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