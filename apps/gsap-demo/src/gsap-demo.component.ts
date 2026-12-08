import {
  Component,
  signal,
  computed,
  effect,
  OnInit,
  OnDestroy,
} from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaButtonComponent as NaButton,
  NaCardComponent as NaCard,
  NaMatButtonComponent as NaMatButton,
  NaMatInputComponent as NaMatInput,
  NaMatFormFieldComponent as NaMatFormField,
  NaMatLabelComponent as NaMatLabel,
  NaMatSelectComponent as NaMatSelect,
  NaMatOptionComponent as NaMatOption,
  NaMatCheckboxComponent as NaMatCheckbox,
  NaMatSliderComponent as NaMatSlider,
  NaMatProgressBarComponent as NaMatProgressBar,
  NaMatIconComponent as NaMatIcon,
  NaMatCardComponent as NaMatCard,
  NaMatCardHeaderComponent as NaMatCardHeader,
  NaMatCardTitleComponent as NaMatCardTitle,
  NaMatCardContentComponent as NaMatCardContent,
} from '@angnative/common';
import {
  gsap,
  Timeline,
  ScrollTrigger,
  MotionPath,
  Flip,
} from '@angnative/gsap';
import { ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
  selector: 'app-gsap-demo',
  standalone: true,
  imports: [
    NaView,
    NaText,
    NaButton,
    NaCard,
    NaMatButton,
    NaMatInput,
    NaMatFormField,
    NaMatLabel,
    NaMatSelect,
    NaMatOption,
    NaMatCheckbox,
    NaMatSlider,
    NaMatProgressBar,
    NaMatIcon,
    NaCard,
    NaMatCardHeader,
    NaMatCardTitle,
    NaMatCardContent,
    ReactiveFormsModule,
  ],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'" [style.backgroundColor]="'#F1F5F9'" [style.minHeight]="'100vh'">
      <!-- Header -->
      <na-view [style.backgroundColor]="'#7C3AED'" [style.borderRadius]="'14px'" [style.padding]="'16px'" [style.color]="'white'">
        <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#EDE9FE'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE (NATIVE REIMPLEMENTATION)
        </na-text>
        <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'" [style.marginTop]="'4px'">
          GSAP Native Animations Showcase
        </na-text>
        <na-text [style.fontSize]="'13px'" [style.color]="'#EDE9FE'" [style.marginTop]="'2px'">
          Native GSAP with ScrollTrigger, MotionPath, Flip — 0 WebViews, 60fps native.
        </na-text>
      </na-view>

      <!-- Status Bar -->
      <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'" [style.flexWrap]="'wrap'">
        <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
          <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
            {{ fps() }} FPS
          </na-text>
          <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
            FRAME RATE
          </na-text>
        </na-view>
        <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
          <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
            {{ activeAnimations() }}
          </na-text>
          <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
            ACTIVE
          </na-text>
        </na-view>
        <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
          <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
            {{ activeTweens() }}
          </na-text>
          <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
            TWEENS
          </na-text>
        </na-view>
        <na-view [style.flex]="'1'" [style.minWidth]="'100px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
          <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
            {{ scrollTriggers() }}
          </na-text>
          <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
            SCROLLTRIGGERS
          </na-text>
        </na-view>
      </na-view>

      <!-- Controls -->
      <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'" [style.flexWrap]="'wrap'">
        <na-button (click)="createBasicTweens()" [style.backgroundColor]="'#7C3AED'" [style.color]="'white'">
          Create Basic Tweens
        </na-button>
        <na-button (click)="createTimeline()" [style.backgroundColor]="'#059669'" [style.color]="'white'">
          Create Timeline
        </na-button>
        <na-button (click)="createScrollTrigger()" [style.backgroundColor]="'#D97706'" [style.color]="'white'">
          Create ScrollTrigger
        </na-button>
        <na-button (click)="createMotionPath()" [style.backgroundColor]="'#DC2626'" [style.color]="'white'">
          Create MotionPath
        </na-button>
        <na-button (click)="createFlip()" [style.backgroundColor]="'#7C3AED'" [style.color]="'white'">
          Create Flip
        </na-button>
        <na-button (click)="clearAll()" [style.backgroundColor]="'#DC2626'" [style.color]="'white'">
          Clear All
        </na-button>
      </na-view>

      <!-- ScrollTrigger Demo Section -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>ScrollTrigger Demo</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-text style="font-size: 13px; color: #64748B; margin-bottom: 12px;">
            Scroll down to trigger animations. ScrollTrigger watches scroll position and triggers animations.
          </na-text>
          
          <na-view style="height: 200px; background: #f8fafc; border-radius: 8px; position: relative; overflow-y: auto;" [style.overflowY]="'auto'" #scrollContainer>
            <ng-container *ngFor="let box of scrollBoxes(); let i = index">
              <na-view 
                #box 
                style="height: 100px; margin-bottom: 16px; background: linear-gradient(135deg, #7C3AED, #3B82F6); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; opacity: 0; transform: translateY(50px); transition: opacity 0.6s, transform 0.6s;"
                [style.opacity]="boxOpacities()[i] || 0"
                [style.transform]="'translateY(' + (boxTransforms()[i] || 50) + 'px)'"
              >
                <na-text style="font-size: 16px; font-weight: 600;">
                  ScrollTrigger Box {{ i + 1 }}
                </na-text>
              </na-view>
            </ng-container>
            
            <na-view style="height: 400px;"></na-view>
          </na-view>
          
          <na-view style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
            <na-button (click)="refreshScrollTriggers()" class="bg-blue-600 text-white px-3 py-1.5 rounded text-sm">Refresh ScrollTrigger</na-button>
            <na-button (click)="killScrollTriggers()" class="bg-red-600 text-white px-3 py-1.5 rounded text-sm">Kill All</na-button>
            <na-mat-checkbox [formControl]="markersControl">Show Markers</na-mat-checkbox>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- MotionPath Demo Section -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>MotionPath Demo</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-text style="font-size: 13px; color: #64748B; margin-bottom: 12px;">
            Animate elements along SVG paths. Supports SVG path strings, coordinate arrays, and auto-rotation.
          </na-text>
          
          <na-view style="height: 300px; position: relative; background: #f8fafc; border-radius: 8px; overflow: hidden;">
            <na-view #motionPathContainer style="position: absolute; inset: 0;">
              <na-view 
                #motionPathBox
                style="position: absolute; width: 60px; height: 60px; background: linear-gradient(135deg, #7C3AED, #3B82F6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 12px;"
              >
                <na-text>🚀</na-text>
              </na-view>
              
              <svg style="position: absolute; inset: 0; width: 100%; height: 100%;" viewBox="0 0 400 300">
                <path 
                  d="M 50 150 Q 100 50 200 150 T 350 150" 
                  fill="none" 
                  stroke="#7C3AED" 
                  stroke-width="2" 
                  stroke-dasharray="5,5"
                  opacity="0.5"
                />
              </svg>
            </na-view>
            
            <na-view style="position: absolute; bottom: 12px; left: 12px; right: 12px; display: flex; gap: 8px; justify-content: center; pointer-events: none;">
              <na-button (click)="startMotionPath()" class="bg-green-600 text-white px-3 py-1.5 rounded text-sm">Start</na-button>
              <na-button (click)="pauseMotionPath()" class="bg-yellow-600 text-white px-3 py-1.5 rounded text-sm">Pause</na-button>
              <na-button (click)="reverseMotionPath()" class="bg-blue-600 text-white px-3 py-1.5 rounded text-sm">Reverse</na-button>
              <na-button (click)="resetMotionPath()" class="bg-gray-600 text-white px-3 py-1.5 rounded text-sm">Reset</na-button>
            </na-view>
          </na-view>
          
          <na-view style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
            <na-mat-checkbox [formControl]="autoRotateControl">Auto Rotate</na-mat-checkbox>
            <na-mat-checkbox [formControl]="alignControl">Align to Path</na-mat-checkbox>
            <na-mat-slider [min]="0.5" [max]="2" [step]="0.1" [formControl]="curvinessControl" style="min-width: 200px;">
              <na-text style="font-size: 12px; margin-right: 8px;">Curviness: {{ curvinessControl.value }}</na-text>
            </na-mat-slider>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Flip Demo Section -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Flip (First, Last, Invert, Play) Demo</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-text style="font-size: 13px; color: #64748B; margin-bottom: 12px;">
            FLIP (First, Last, Invert, Play) animates layout changes by recording initial/final states and animating between them.
          </na-text>
          
          <na-view style="display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;">
            <na-view #flipContainer1 style="flex: 1; min-width: 200px;">
              <na-text style="font-size: 12px; font-weight: 600; color: #374151; margin-bottom: 8px;">Before Flip</na-text>
              <na-view #flipBefore style="display: flex; gap: 8px; flex-wrap: wrap;">
                <ng-container *ngFor="let box of flipBoxesBefore(); let i = index">
                  <na-view 
                    #flipBoxBefore
                    style="width: 80px; height: 80px; background: linear-gradient(135deg, #7C3AED, #3B82F6); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; cursor: pointer;"
                    (click)="toggleFlipBox(i)"
                  >
                    <na-text style="font-size: 14px; font-weight: 600;">{{ flipBoxLabels()[i] }}</na-text>
                  </na-view>
                </ng-container>
              </na-view>
            </na-view>
            
            <na-view style="display: flex; align-items: center; font-size: 24px; color: #7C3AED;">
              <na-text>⟶</na-text>
            </na-view>
            
            <na-view #flipContainer2 style="flex: 1; min-width: 200px;">
              <na-text style="font-size: 12px; font-weight: 600; color: #374151; margin-bottom: 8px;">After Flip</na-text>
              <na-view #flipAfter style="display: flex; gap: 8px; flex-wrap: wrap;">
                <ng-container *ngFor="let box of flipBoxesAfter(); let i = index">
                  <na-view 
                    #flipBoxAfter
                    style="width: 80px; height: 80px; background: linear-gradient(135deg, #10B981, #059669); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;"
                  >
                    <na-text style="font-size: 14px; font-weight: 600;">{{ flipBoxLabels()[i] }}</na-text>
                  </na-view>
                </ng-container>
              </na-view>
            </na-view>
          </na-view>
          
          <na-view style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px;">
            <na-button (click)="runFlip()" class="bg-green-600 text-white px-4 py-2 rounded-lg">Run Flip Animation</na-button>
            <na-button (click)="resetFlip()" class="bg-gray-600 text-white px-4 py-2 rounded-lg">Reset Positions</na-button>
            <na-mat-checkbox [formControl]="flipScaleControl">Scale</na-mat-checkbox>
            <na-mat-checkbox [formControl]="flipFadeControl">Fade</na-mat-checkbox>
            <na-mat-checkbox [formControl]="flipAbsoluteControl">Absolute</na-mat-checkbox>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Timeline Demo Section -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Timeline Demo</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-text style="font-size: 13px; color: #64748B; margin-bottom: 12px;">
            Chain multiple animations with precise timing control.
          </na-text>
          
          <na-view style="display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;">
            <na-view #tlBox1 style="width: 80px; height: 80px; background: linear-gradient(135deg, #EF4444, #F97316); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;">
              <na-text style="font-size: 14px;">Box 1</na-text>
            </na-view>
            <na-view #tlBox2 style="width: 80px; height: 80px; background: linear-gradient(135deg, #10B981, #059669); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;">
              <na-text style="font-size: 14px;">Box 2</na-text>
            </na-view>
            <na-view #tlBox3 style="width: 80px; height: 80px; background: linear-gradient(135deg, #7C3AED, #3B82F6); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;">
              <na-text style="font-size: 14px;">Box 3</na-text>
            </na-view>
          </na-view>
          
          <na-view style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">
            <na-button (click)="playTimeline()" class="bg-green-600 text-white px-4 py-2 rounded-lg">Play</na-button>
            <na-button (click)="pauseTimeline()" class="bg-yellow-600 text-white px-4 py-2 rounded-lg">Pause</na-button>
            <na-button (click)="reverseTimeline()" class="bg-blue-600 text-white px-4 py-2 rounded-lg">Reverse</na-button>
            <na-button (click)="restartTimeline()" class="bg-gray-600 text-white px-4 py-2 rounded-lg">Restart</na-button>
            <na-button (click)="seekTimeline(0.5)" class="bg-purple-600 text-white px-4 py-2 rounded-lg">Seek 50%</na-button>
          </na-view>
          
          <na-view style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
            <na-mat-checkbox [formControl]="tlRepeatControl">Repeat</na-mat-checkbox>
            <na-mat-checkbox [formControl]="tlYoyoControl">Yoyo</na-mat-checkbox>
            <na-mat-slider [min]="0.5" [max]="3" [step]="0.1" [formControl]="tlSpeedControl" style="min-width: 200px;">
              <na-text style="font-size: 12px; margin-right: 8px;">Speed: {{ tlSpeedControl.value }}x</na-text>
            </na-mat-slider>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Easing Demo Section -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Easing Functions</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-text style="font-size: 13px; color: #64748B; margin-bottom: 12px;">
            Test different easing functions. Click an ease to animate the box.
          </na-text>
          
          <na-view style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
            <ng-container *ngFor="let ease of easings()">
              <na-button 
                (click)="animateEase(ease)"
                [style.backgroundColor]="currentEase() === ease ? '#7C3AED' : '#F1F5F9'"
                [style.color]="currentEase() === ease ? 'white' : '#0F172A'"
                class="px-3 py-1.5 rounded text-sm"
              >
                {{ ease }}
              </na-button>
            </ng-container>
          </na-view>
          
          <na-view #easeBox style="width: 80px; height: 80px; background: linear-gradient(135deg, #7C3AED, #3B82F6); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; margin-top: 16px;"
            [style.transform]="'translateX(' + easeProgress() + 'px)'"
            [style.transition]="'transform ' + easeDuration() + 's ' + currentEase()"
          >
            <na-text style="font-size: 14px; font-weight: 600;">EASE</na-text>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Footer -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'" [style.marginTop]="'16px'">
        AngNative Runtime v0.13.2 • Rust FFI / JNI • GSAP Native • ScrollTrigger • MotionPath • Flip • NATIVE views only
      </na-text>
    </na-view>
  `,
  styles: []
})
export class GSAPDemoComponent implements OnInit, OnDestroy {
  // ScrollTrigger state
  readonly scrollBoxes = signal(10);
  readonly boxOpacities = signal<number[]>(new Array(10).fill(0));
  readonly boxTransforms = signal<number[]>(new Array(10).fill(50));
  readonly scrollTriggers = signal(0);
  readonly markersControl = new FormControl(false);
  
  // MotionPath state
  readonly autoRotateControl = new FormControl(true);
  readonly alignControl = new FormControl(true);
  readonly curvinessControl = new FormControl(1);
  
  // Flip state
  readonly flipBoxesBefore = signal(4);
  readonly flipBoxesAfter = signal(4);
  readonly flipBoxLabels = signal(['A', 'B', 'C', 'D']);
  readonly flipScaleControl = new FormControl(true);
  readonly flipFadeControl = new FormControl(true);
  readonly flipAbsoluteControl = new FormControl(true);
  
  // Timeline state
  readonly tlRepeatControl = new FormControl(false);
  readonly tlYoyoControl = new FormControl(false);
  readonly tlSpeedControl = new FormControl(1);
  
  // Easing state
  readonly easings = signal(['power1.in', 'power1.out', 'power1.inOut', 'power2.in', 'power2.out', 'power2.inOut', 'power3.in', 'power3.out', 'power3.inOut', 'elastic.out', 'bounce.out', 'back.out', 'expo.out', 'circ.out']);
  readonly currentEase = signal('power2.out');
  readonly easeProgress = signal(0);
  readonly easeDuration = signal(1);
  readonly currentEase = signal('power2.out');
  
  // MotionPath state
  private motionPathInstance: any = null;
  private motionPathTween: any = null;
  
  // Flip state
  private flipState: any = null;
  
  // Timeline state
  private timeline: any = null;
  
  // ScrollTrigger boxes
  private scrollObserver: IntersectionObserver | null = null;

  // Animation frame tracking
  private animationFrameId: number | null = null;
  readonly fps = signal(60);
  readonly activeAnimations = signal(0);
  readonly activeTweens = signal(0);
  readonly scrollTriggers = signal(0);
  readonly activeTweens = signal(0);

  // ScrollTrigger state
  readonly boxOpacities = signal<number[]>(new Array(10).fill(0));
  readonly boxTransforms = signal<number[]>(new Array(10).fill(50));

  // MotionPath state
  private motionPathProgress = 0;
  private motionPathPlaying = false;

  // Flip state
  readonly flipBoxLabels = signal(['A', 'B', 'C', 'D']);
  readonly flipBoxesBefore = signal(4);
  readonly flipBoxesAfter = signal(4);
  
  // Timeline state
  readonly easings = signal(['power1.in', 'power1.out', 'power1.inOut', 'power2.in', 'power2.out', 'power2.inOut', 'power3.in', 'power3.out', 'power3.inOut', 'elastic.out', 'bounce.out', 'back.out', 'expo.out', 'circ.out']);
  readonly currentEase = signal('power2.out');
  readonly easeProgress = signal(0);
  readonly easeDuration = signal(1);

  // Form controls
  readonly markersControl = new FormControl(false);
  readonly autoRotateControl = new FormControl(true);
  readonly alignControl = new FormControl(true);
  readonly curvinessControl = new FormControl(1);
  readonly flipScaleControl = new FormControl(true);
  readonly flipFadeControl = new FormControl(true);
  readonly flipAbsoluteControl = new FormControl(true);
  readonly tlRepeatControl = new FormControl(false);
  readonly tlYoyoControl = new FormControl(false);
  readonly tlSpeedControl = new FormControl(1);
  readonly jitInput = new FormControl('');
  readonly jitOutput = signal('');
  readonly emailControl = new FormControl('');
  readonly passwordControl = new FormControl('');
  readonly selectControl = new FormControl('');
  readonly checkboxControl = new FormControl(false);
  readonly toggleControl = new FormControl(false);
  readonly darkModeControl = new FormControl(false);
  readonly jitInput = new FormControl('');
  readonly jitOutput = signal('');
  readonly autoRotateControl = new FormControl(true);
  readonly alignControl = new FormControl(true);
  readonly curvinessControl = new FormControl(1);
  readonly flipScaleControl = new FormControl(true);
  readonly flipFadeControl = new FormControl(true);
  readonly flipAbsoluteControl = new FormControl(true);
  readonly tlRepeatControl = new FormControl(false);
  readonly tlYoyoControl = new FormControl(false);
  readonly tlSpeedControl = new FormControl(1);
  readonly markersControl = new FormControl(false);
  readonly autoRotateControl = new FormControl(true);
  readonly alignControl = new FormControl(true);
  readonly curvinessControl = new FormControl(1);
  readonly flipScaleControl = new FormControl(true);
  readonly flipFadeControl = new FormControl(true);
  readonly flipAbsoluteControl = new FormControl(true);
  readonly tlRepeatControl = new FormControl(false);
  readonly tlYoyoControl = new FormControl(false);
  readonly tlSpeedControl = new FormControl(1);
  
  // Timeline state
  private timeline: any = null;
  private timelinePaused = false;
  
  // Ease animation state
  readonly easeProgress = signal(0);
  readonly easeDuration = signal(1);
  readonly currentEase = signal('power2.out');

  constructor() {
    // Initialize form controls
  }

  ngOnInit(): void {
    this.initScrollTriggerBoxes();
    this.initMotionPath();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  private cleanup(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.scrollObserver) {
      this.scrollObserver.disconnect();
    }
    if (this.motionPathTween) {
      this.motionPathTween.kill();
    }
    if (this.timeline) {
      this.timeline.kill();
    }
    ScrollTrigger.getAll().forEach(st => st.kill());
  }

  // ScrollTrigger Demo
  private initScrollTriggerBoxes(): void {
    // Initialize IntersectionObserver for scroll-triggered animations
    this.scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            this.animateScrollBox(index);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe all boxes after view init
    setTimeout(() => {
      const boxes = document.querySelectorAll('[id^="scrollBox"]');
      boxes.forEach((box, index) => {
        this.scrollObserver?.observe(box);
      });
    }, 100);
  }

  private animateScrollBox(index: number): void {
    const opacities = [...this.boxOpacities()];
    const transforms = [...this.boxTransforms()];
    opacities[index] = 1;
    transforms[index] = 0;
    this.boxOpacities.set(opacities);
    this.boxTransforms.set(transforms);
    this.scrollTriggers.set(this.scrollTriggers() + 1);
  }

  refreshScrollTriggers(): void {
    ScrollTrigger.getAll().forEach(st => st.refresh());
  }

  killScrollTriggers(): void {
    ScrollTrigger.getAll().forEach(st => st.kill());
    this.scrollTriggers.set(0);
  }

  // MotionPath Demo
  private initMotionPath(): void {
    // Initialize MotionPath for the demo
    const container = document.querySelector('#motionPathContainer');
    if (container) {
      // Create a simple MotionPath for the rocket
      const path = document.querySelector('svg path');
      if (path) {
        this.motionPathInstance = new MotionPath('.#motionPathBox', {
          path: path.getAttribute('d') || '',
          autoRotate: this.autoRotateControl.value ?? true,
          align: this.alignControl.value ? '#motionPathContainer' : undefined,
          curviness: this.curvinessControl.value ?? 1,
        });
      }
    }

  startMotionPath(): void {
    if (this.motionPathInstance && this.motionPathTween) {
      this.motionPathTween.play();
      this.motionPathPlaying = true;
    } else {
      this.initMotionPath();
      if (this.motionPathInstance) {
        this.motionPathTween = gsap.to('.#motionPathBox', {
          motionPath: {
            path: document.querySelector('svg path')?.getAttribute('d') || '',
            autoRotate: this.autoRotateControl.value ?? true,
            align: this.alignControl.value ? '#motionPathContainer' : undefined,
            curviness: this.curvinessControl.value ?? 1,
          },
          duration: 3,
          ease: 'power1.inOut',
          repeat: -1,
          yoyo: true,
        });
        this.motionPathPlaying = true;
      }
    }

    pauseMotionPath(): void {
      if (this.motionPathTween) {
        this.motionPathTween.pause();
        this.motionPathPlaying = false;
      }
    }

    reverseMotionPath(): void {
      if (this.motionPathTween) {
        this.motionPathTween.reverse();
      }
    }

    resetMotionPath(): void {
      if (this.motionPathTween) {
        this.motionPathTween.kill();
        this.motionPathTween = null;
      }
      const box = document.querySelector('.#motionPathBox');
      if (box) {
        (box as HTMLElement).style.transform = 'translate(0, 0)';
      }
      this.motionPathPlaying = false;
    }

  // Flip Demo
  runFlip(): void {
    this.flipState = Flip.getState(
      document.querySelectorAll('#flipContainer1 .na-view'),
      ['x', 'y', 'width', 'height', 'scaleX', 'scaleY']
    );

    // Swap the boxes in DOM (simulate layout change)
    const beforeContainer = document.querySelector('#flipContainer1');
    const afterContainer = document.querySelector('#flipContainer2');
    
    if (beforeContainer && afterContainer) {
      const beforeBoxes = Array.from(beforeContainer.querySelectorAll('.na-view'));
      const afterContainer = document.querySelector('#flipContainer2');
      
      // Move boxes from before to after (simulate layout change)
      beforeBoxes.forEach((box, index) => {
        if (afterContainer) {
          afterContainer.appendChild(box);
        }
      });

      // Run Flip animation
      const flip = Flip.from(this.flipState, {
        targets: document.querySelectorAll('#flipContainer2 .na-view'),
        scale: this.flipScaleControl.value ?? true,
        fade: this.flipFadeControl.value ?? true,
        absolute: this.flipAbsoluteControl.value ?? true,
        duration: 0.6,
        ease: 'power2.inOut',
      });
    }

    resetFlip(): void {
      // Reset boxes to original positions
      const beforeContainer = document.querySelector('#flipContainer1');
      const afterContainer = document.querySelector('#flipContainer2');
      
      if (beforeContainer && afterContainer) {
        const afterBoxes = Array.from(afterContainer.querySelectorAll('.na-view'));
        afterBoxes.forEach((box, index) => {
          beforeContainer.appendChild(box);
        });
      }
    }

  // Timeline Demo
  createTimeline(): void {
    if (this.timeline) {
      this.timeline.kill();
    }

    this.timeline = new Timeline({
      defaults: { 
        ease: 'power2.inOut',
        duration: this.tlSpeedControl.value ?? 1,
      },
      repeat: this.tlRepeatControl.value ? -1 : 0,
      yoyo: this.tlYoyoControl.value ?? false,
    });

    const boxes = [
      document.querySelector('#tlBox1'),
      document.querySelector('#tlBox2'),
      document.querySelector('#tlBox3'),
    ].filter(Boolean) as HTMLElement[];

    this.timeline.to(boxes, {
      x: 200,
      rotation: 360,
      duration: 1,
      stagger: 0.2,
      ease: 'power2.inOut',
    }).to(boxes, {
      y: 100,
      scale: 1.5,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power2.out',
    }).to(boxes, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 1,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
    });
  }

  playTimeline(): void {
    this.timeline?.play();
  }

  pauseTimeline(): void {
    this.timeline?.pause();
  }

  reverseTimeline(): void {
    this.timeline?.reverse();
  }

  restartTimeline(): void {
    this.timeline?.restart();
  }

  seekTimeline(position: number): void {
    this.timeline?.progress(position);
  }

  // Easing Demo
  animateEase(ease: string): void {
    this.currentEase.set(ease);
    this.easeProgress.set(0);
    
    const box = document.querySelector('#easeBox') as HTMLElement;
    if (box) {
      box.style.transition = `transform ${this.easeDuration}s ${ease}`;
      this.easeProgress.set(300);
      
      // Reset after animation
      setTimeout(() => {
        this.easeProgress.set(0);
        const box = document.querySelector('#easeBox') as HTMLElement;
        if (box) {
          box.style.transition = 'none';
          box.style.transform = 'translateX(0px)';
        }
      }, this.easeDuration * 1000 + 100);
    }

  // Basic Tween Creation
  createBasicTweens(): void {
    const boxes = document.querySelectorAll('[id^="tlBox"]') as NodeListOf<HTMLElement>;
    boxes.forEach((box, index) => {
      gsap.to(box, {
        x: 200,
        rotation: 360,
        duration: 1,
        delay: index * 0.2,
        ease: 'power2.out',
        onStart: () => this.activeTweens.set(this.activeTweens() + 1),
        onComplete: () => this.activeTweens.set(this.activeTweens() - 1),
      });
    });
  }

  // Clear all animations
  clearAll(): void {
    gsap.killTweensOf('*');
    ScrollTrigger.getAll().forEach(st => st.kill());
    this.timeline?.kill();
    this.timeline = null;
    this.motionPathTween?.kill();
    this.motionPathTween = null;
    this.activeTweens.set(0);
    this.activeAnimations.set(0);
    this.scrollTriggers.set(0);
  }

  // MotionPath helpers
  createMotionPath(): void {
    this.startMotionPath();
  }

  createFlip(): void {
    this.runFlip();
  }

  createScrollTrigger(): void {
    // Already initialized on scroll
  }

  createBasicTweens(): void {
    const boxes = document.querySelectorAll('[id^="tlBox"]') as NodeListOf<HTMLElement>;
    boxes.forEach((box, index) => {
      gsap.to(box, {
        x: 200,
        rotation: 360,
        duration: 1,
        delay: index * 0.2,
        ease: 'power2.out',
        onStart: () => this.activeTweens.set(this.activeTweens() + 1),
        onComplete: () => this.activeTweens.set(this.activeTweens() - 1),
      });
    });
  }

  createTimeline(): void {
    this.createTimeline();
  }

  createScrollTrigger(): void {
    // Already initialized
  }

  createMotionPath(): void {
    this.startMotionPath();
  }

  createFlip(): void {
    this.runFlip();
  }

  clearAll(): void {
    gsap.killTweensOf('*');
    ScrollTrigger.getAll().forEach(st => st.kill());
    if (this.timeline) this.timeline.kill();
    if (this.motionPathTween) this.motionPathTween.kill();
    this.activeTweens.set(0);
    this.activeAnimations.set(0);
    this.scrollTriggers.set(0);
  }

  // FPS counter
  private animationFrameId: number | null = null;

  private startFPSLoop(): void {
    let lastTime = performance.now();
    let frames = 0;

    const tick = () => {
      frames++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        this.fps.set(frames);
        frames = 0;
        lastTime = now;
      }
      this.animationFrameId = requestAnimationFrame(tick);
    };

    this.animationFrameId = requestAnimationFrame(tick);
  }

  ngOnInit(): void {
    this.startFPSLoop();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }
}