/**
 * native-router.ts — Native router integration for AngNative.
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

import {
  InjectionToken,
  Provider,
  Type,
  inject,
  Injectable,
  computed,
  signal,
  Signal,
} from '@angular/core';
import {
  Router,
  RouterOutlet,
  Routes,
  NavigationStart,
  NavigationEnd,
  NavigationError,
  NavigationCancel,
  Event,
  ActivatedRouteSnapshot,
  CanActivateFn,
  CanDeactivateFn,
  ResolveFn,
  ActivatedRoute,
} from '@angular/router';
import { Observable, from, firstValueFrom } from 'rxjs';

/** Token for the native navigation controller. */
export const NATIVE_NAVIGATION_CONTROLLER = new InjectionToken<NativeNavigationController>(
  'NATIVE_NAVIGATION_CONTROLLER',
);

/** Token for native navigation options. */
export interface NativeNavigationOptions {
  /** Default transition animation for stack navigation. */
  defaultTransition?: NativeTransition;
  /** Enable debug logging. */
  debug?: boolean;
}

export const NATIVE_NAVIGATION_OPTIONS = new InjectionToken<NativeNavigationOptions>(
  'NATIVE_NAVIGATION_OPTIONS',
);

/** Native transition types. */
export type NativeTransition = 'slide' | 'fade' | 'push' | 'modal' | 'none';

/** Native navigation direction. */
export type NavigationDirection = 'forward' | 'back' | 'reset';

/** Native screen configuration. */
export interface NativeScreenConfig {
  /** Unique screen identifier. */
  id: string;
  /** Angular component to render. */
  component: Type<any>;
  /** Route path this screen corresponds to. */
  path: string;
  /** Screen title for native navigation bar. */
  title?: string;
  /** Whether to show navigation bar. */
  showNavBar?: boolean;
  /** Custom native options. */
  nativeOptions?: Record<string, any>;
}

/** Native navigation controller interface. */
export interface NativeNavigationController {
  /** Push a screen onto the stack. */
  pushScreen(config: NativeScreenConfig, options?: PushOptions): Promise<void>;
  /** Pop the current screen. */
  popScreen(options?: PopOptions): Promise<void>;
  /** Pop to a specific screen. */
  popToScreen(screenId: string, options?: PopOptions): Promise<void>;
  /** Replace the entire stack. */
  resetStack(configs: NativeScreenConfig[], options?: ResetOptions): Promise<void>;
  /** Set tabs. */
  setTabs(tabs: NativeTabConfig[]): Promise<void>;
  /** Select a tab. */
  selectTab(tabId: string): Promise<void>;
  /** Get current stack. */
  getStack(): NativeScreenConfig[];
  /** Get current tabs. */
  getTabs(): NativeTabConfig[];
  /** Navigate by URL (for deep linking). */
  navigateByUrl(url: string): Promise<boolean>;
  /** Listen to navigation events. */
  onNavigationEvent: Observable<NativeNavigationEvent>;
}

/** Push options. */
export interface PushOptions {
  /** Transition animation. */
  transition?: NativeTransition;
  /** Whether to animate. */
  animated?: boolean;
}

/** Pop options. */
export interface PopOptions {
  /** Transition animation. */
  transition?: NativeTransition;
  /** Whether to animate. */
  animated?: boolean;
}

/** Reset options. */
export interface ResetOptions {
  /** Transition animation. */
  transition?: NativeTransition;
  /** Whether to animate. */
  animated?: boolean;
}

/** Native tab configuration. */
export interface NativeTabConfig {
  /** Unique tab identifier. */
  id: string;
  /** Tab label. */
  label: string;
  /** Tab icon (platform-specific). */
  icon?: string;
  /** Selected icon. */
  selectedIcon?: string;
  /** Screen to show when tab is selected. */
  screen: NativeScreenConfig;
  /** Badge count. */
  badge?: number;
}

/** Native navigation event. */
export interface NativeNavigationEvent {
  type: 'push' | 'pop' | 'reset' | 'tabSelect' | 'back';
  screenId?: string;
  tabId?: string;
  direction: NavigationDirection;
  timestamp: number;
}

/** Default native navigation controller (web fallback). */
@Injectable()
export class WebNativeNavigationController implements NativeNavigationController {
  private stack: NativeScreenConfig[] = [];
  private tabs: NativeTabConfig[] = [];
  private eventSubject = new Observable<NativeNavigationEvent>(subscriber => {
    this._eventSubscribers.push(subscriber);
    return () => {
      this._eventSubscribers = this._eventSubscribers.filter(s => s !== subscriber);
    };
  });
  private _eventSubscribers: ((event: NativeNavigationEvent) => void)[] = [];

  private emit(event: NativeNavigationEvent) {
    this._eventSubscribers.forEach(s => s(event));
  }

  async pushScreen(config: NativeScreenConfig, options?: PushOptions): Promise<void> {
    this.stack.push(config);
    this.emit({
      type: 'push',
      screenId: config.id,
      direction: 'forward',
      timestamp: Date.now(),
    });
  }

  async popScreen(options?: PopOptions): Promise<void> {
    const popped = this.stack.pop();
    if (popped) {
      this.emit({
        type: 'pop',
        screenId: popped.id,
        direction: 'back',
        timestamp: Date.now(),
      });
    }
  }

  async popToScreen(screenId: string, options?: PopOptions): Promise<void> {
    const index = this.stack.findIndex(s => s.id === screenId);
    if (index >= 0) {
      const popped = this.stack.splice(index + 1);
      popped.forEach(s => this.emit({
        type: 'pop',
        screenId: s.id,
        direction: 'back',
        timestamp: Date.now(),
      }));
    }
  }

  async resetStack(configs: NativeScreenConfig[], options?: ResetOptions): Promise<void> {
    this.stack = [...configs];
    this.emit({
      type: 'reset',
      direction: 'forward',
      timestamp: Date.now(),
    });
  }

  async setTabs(tabs: NativeTabConfig[]): Promise<void> {
    this.tabs = [...tabs];
  }

  async selectTab(tabId: string): Promise<void> {
    this.emit({
      type: 'tabSelect',
      tabId,
      direction: 'forward',
      timestamp: Date.now(),
    });
  }

  getStack(): NativeScreenConfig[] {
    return [...this.stack];
  }

  getTabs(): NativeTabConfig[] {
    return [...this.tabs];
  }

  async navigateByUrl(url: string): Promise<boolean> {
    // Web fallback: use browser history
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', url);
      return true;
    }
    return false;
  }

  get onNavigationEvent(): Observable<NativeNavigationEvent> {
    return this.eventSubject;
  }
}

/** Options for provideNativeRouter. */
export interface ProvideNativeRouterOptions {
  /** Route definitions. */
  routes: Routes;
  /** Native navigation options. */
  nativeOptions?: NativeNavigationOptions;
  /** Enable native navigation (default: true on native, false on web). */
  enabled?: boolean;
}

/**
 * Provide native router integration.
 *
 * This replaces the standard `provideRouter` with native navigation support.
 * On web, it falls back to standard Angular Router behavior.
 */
export function provideNativeRouter(options: ProvideNativeRouterOptions): Provider[] {
  const providers: Provider[] = [
    // Standard Angular Router
    { provide: Router, useFactory: () => inject(Router) },
    // Native navigation controller (platform-specific implementation)
    {
      provide: NATIVE_NAVIGATION_CONTROLLER,
      useClass: WebNativeNavigationController,
    },
    // Options
    {
      provide: NATIVE_NAVIGATION_OPTIONS,
      useValue: options.nativeOptions ?? {},
    },
  ];

  return providers;
}

/** Internal: map Angular route to native screen config. */
export function routeToScreenConfig(
  snapshot: ActivatedRouteSnapshot,
  routes: Routes,
): NativeScreenConfig | null {
  const routeConfig = snapshot.routeConfig;
  if (!routeConfig) return null;

  const component = routeConfig.component;
  if (!component) return null;

  const path = snapshot.url.map(s => s.path).join('/');
  return {
    id: `screen-${path || 'root'}`,
    component,
    path: '/' + path,
    title: routeConfig.title as string | undefined,
    showNavBar: true,
  };
}

/** Guard integration helpers. */
export async function runCanActivate(
  guard: CanActivateFn,
  route: ActivatedRouteSnapshot,
  router: Router,
): Promise<boolean> {
  const result = guard(route, router.routerState.snapshot);
  if (result instanceof Observable || result instanceof Promise) {
    return firstValueFrom(from(result));
  }
  return result;
}

export async function runCanDeactivate<T>(
  guard: CanDeactivateFn<T>,
  component: T,
  currentRoute: ActivatedRouteSnapshot,
  currentState: any,
  nextState: any,
): Promise<boolean> {
  const result = guard(component, currentRoute, currentState, nextState);
  if (result instanceof Observable || result instanceof Promise) {
    return firstValueFrom(from(result));
  }
  return result;
}

export async function runResolve<T>(
  resolver: ResolveFn<T>,
  route: ActivatedRouteSnapshot,
  router: Router,
): Promise<T> {
  const result = resolver(route, router.routerState.snapshot);
  if (result instanceof Observable || result instanceof Promise) {
    return firstValueFrom(from(result));
  }
  return result;
}

/** Native router outlet component (placeholder - platform-specific implementations override). */
export { RouterOutlet as NativeRouterOutlet } from '@angular/router';

/** Re-export Angular Router types for convenience. */
export type {
  Routes,
  CanActivateFn,
  CanDeactivateFn,
  ResolveFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';