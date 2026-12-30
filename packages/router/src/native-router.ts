/** Register Angular routes and expose the native navigation controller via DI. */
import {
  InjectionToken, makeEnvironmentProviders, Injectable,
  type EnvironmentProviders, type Type,
} from '@angular/core';
import {
  provideRouter, type Router, type Routes, type GuardResult, type RedirectCommand,
  type ActivatedRouteSnapshot, type CanActivateFn, type CanDeactivateFn, type ResolveFn,
} from '@angular/router';
import { Subject, firstValueFrom, isObservable, type Observable } from 'rxjs';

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
  private readonly eventSubject = new Subject<NativeNavigationEvent>();

  private emit(event: NativeNavigationEvent) {
    this.eventSubject.next(event);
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
    return this.eventSubject.asObservable();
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
 * Angular owns route resolution. A navigation controller is available via DI.
 */
export function provideNativeRouter(config: ProvideNativeRouterOptions | Routes): EnvironmentProviders {
  const options = Array.isArray(config) ? { routes: config } : config;
  return makeEnvironmentProviders([
    provideRouter(options.routes),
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
  ]);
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

async function firstResult<T>(value: T | Promise<T> | Observable<T>): Promise<T> {
  return isObservable(value) ? firstValueFrom(value) : value;
}

export async function runCanActivate(
  guard: CanActivateFn,
  route: ActivatedRouteSnapshot,
  router: Router,
): Promise<GuardResult> {
  const result = guard(route, router.routerState.snapshot);
  return firstResult(result);
}

export async function runCanDeactivate<T>(
  guard: CanDeactivateFn<T>,
  component: T,
  currentRoute: ActivatedRouteSnapshot,
  currentState: any,
  nextState: any,
): Promise<GuardResult> {
  const result = guard(component, currentRoute, currentState, nextState);
  return firstResult(result);
}

export async function runResolve<T>(
  resolver: ResolveFn<T>,
  route: ActivatedRouteSnapshot,
  router: Router,
): Promise<T | RedirectCommand> {
  const result = resolver(route, router.routerState.snapshot);
  return firstResult(result);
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