import {
  type Rule,
  type SchematicContext,
  Tree,
  apply,
  url,
  template,
  mergeWith,
  chain,
  move,
  SchematicsException,
} from '@angular-devkit/schematics';
import {
  addPackageJsonDependency,
  NodeDependencyType,
} from '@schematics/angular/utility/dependencies';
import {
  getWorkspace,
  updateWorkspace,
} from '@schematics/angular/utility/workspace';
import type { WorkspaceProject } from '@schematics/angular/utility/workspace-models';
import { strings } from '@angular-devkit/core';

interface NgAddOptions {
  project: string;
  skipInstall: boolean;
  platform: 'android' | 'ios' | 'web' | 'all';
  aot: boolean;
  hmr: boolean;
}

function addDependencies(options: NgAddOptions): Rule {
  return (tree: Tree, context: SchematicContext) => {
    const dependencies = [
      { name: '@angnative/core', version: '^0.12.0', type: NodeDependencyType.Default },
      { name: '@angnative/common', version: '^0.12.0', type: NodeDependencyType.Default },
      { name: '@angnative/platform', version: '^0.12.0', type: NodeDependencyType.Default },
      { name: '@angnative/cli', version: '^0.12.0', type: NodeDependencyType.Dev },
    ];

    if (options.platform === 'android' || options.platform === 'all') {
      dependencies.push(
        { name: '@angnative/android-shell', version: '^0.12.0', type: NodeDependencyType.Default }
      );
    }

    if (options.platform === 'ios' || options.platform === 'all') {
      dependencies.push(
        { name: '@angnative/ios-shell', version: '^0.12.0', type: NodeDependencyType.Default }
      );
    }

    dependencies.forEach((dep) => {
      addPackageJsonDependency(tree, dep);
    });

    return tree;
  };
}

function updateAngularJson(options: NgAddOptions): Rule {
  return updateWorkspace((workspace: any) => {
    const project = workspace.projects.get(options.project) as WorkspaceProject;
    if (!project) {
      throw new SchematicsException(`Project "${options.project}" not found in workspace.`);
    }

    const architect = project.targets || {};
    if (!architect) {
      throw new SchematicsException(`Project "${options.project}" has no architect/targets.`);
    }

    // Add AngNative build target
    const buildTarget = architect.get('build');
    if (buildTarget) {
      const angnativeBuild = {
        builder: '@angnative/cli:build',
        options: {
          project: options.project,
          platform: options.platform,
          aot: options.aot,
        },
        configurations: {
          production: {
            optimization: true,
            sourceMap: false,
          },
        },
      };
      architect.set('build:angnative', angnativeBuild);
    }

    // Add AngNative dev server target
    const serveTarget = architect.get('serve');
    if (serveTarget && options.hmr) {
      const angnativeServe = {
        builder: '@angnative/cli:dev',
        options: {
          project: options.project,
          platform: options.platform,
          hmr: true,
        },
      };
      architect.set('serve:angnative', angnativeServe);
    }

    // Add AngNative test target
    const testTarget = architect.get('test');
    if (testTarget) {
      const angnativeTest = {
        builder: '@angnative/cli:test',
        options: {
          project: options.project,
          platform: options.platform,
        },
      };
      architect.set('test:angnative', angnativeTest);
    }
  });
}

function createAngNativeConfig(options: NgAddOptions): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const config = {
      project: options.project,
      platforms: options.platform === 'all' ? ['android', 'ios', 'web'] : [options.platform],
      aot: options.aot,
      hmr: options.hmr,
      android: {
        packageName: `com.angnative.${strings.dasherize(options.project)}`,
        minSdkVersion: 24,
        targetSdkVersion: 34,
        abiFilters: ['arm64-v8a', 'armeabi-v7a', 'x86_64'],
      },
      ios: {
        bundleId: `com.angnative.${strings.dasherize(options.project)}`,
        deploymentTarget: '16.0',
        teamId: '',
      },
      web: {
        outputDir: 'dist/web',
        baseHref: '/',
      },
      build: {
        tsconfig: 'tsconfig.aot.json',
        outputDir: 'dist/angnative',
        assets: ['src/assets', 'src/favicon.ico'],
        styles: ['src/styles.css'],
        scripts: [],
      },
      runtime: {
        domShim: true,
        consoleForwarding: true,
        errorReporting: true,
      },
    };

    tree.create('angnative.config.json', JSON.stringify(config, null, 2));
    return tree;
  };
}

function createAotTsConfig(): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const tsconfig = {
      extends: './tsconfig.json',
      compilerOptions: {
        outDir: '../../dist/angnative',
        module: 'ESNext',
        moduleResolution: 'node',
        target: 'ES2022',
        lib: ['ES2022'],
        types: ['node'],
        allowJs: true,
        declaration: true,
        declarationMap: true,
        sourceMap: true,
        inlineSources: true,
        noEmit: false,
        emitDecoratorMetadata: true,
        experimentalDecorators: true,
        strict: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        noImplicitOverride: true,
        noPropertyAccessFromIndexSignature: true,
        noUncheckedIndexedAccess: true,
      },
      angularCompilerOptions: {
        enableIvy: true,
        compilationMode: 'partial',
        strictTemplates: true,
        fullTemplateTypeCheck: true,
        strictInjectionParameters: true,
        strictInputAccessModifiers: true,
      },
      include: ['src/**/*.ts', 'src/**/*.d.ts'],
      exclude: ['node_modules', 'dist'],
    };

    tree.create('tsconfig.aot.json', JSON.stringify(tsconfig, null, 2));
    return tree;
  };
}

function createDemoComponent(options: NgAddOptions): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const projectPath = `projects/${options.project}`;

    // Create demo component
    const componentTs = `import { Component, signal } from '@angular/core';
import { NaViewComponent, NaTextComponent, NaButtonComponent } from '@angnative/common';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent],
  template: \`
    <na-view style="flex: 1; padding: 16px; flex-direction: column; gap: 16px;">
      <na-text style="font-size: 24px; font-weight: 600; color: #1a1a1a;">
        Welcome to AngNative!
      </na-text>
      <na-text style="font-size: 16px; color: #666;">
        Running natively on {{ platform() }} via QuickJS
      </na-text>
      <na-button (click)="onClick()" style="align-self: center;">
        Tap Me
      </na-button>
    </na-view>
  \`,
  styles: [\`
    :host { display: block; }
  \`],
})
export class DemoComponent {
  platform = signal('web');
  count = signal(0);

  onClick() {
    this.count.update(c => c + 1);
    this.platform.set(\`Clicked \${this.count()} times\`);
  }
}
`;

    const componentSpec = `import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DemoComponent } from './demo.component';

describe('DemoComponent', () => {
  let component: DemoComponent;
  let fixture: ComponentFixture<DemoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should increment count on button click', () => {
    expect(component.count()).toBe(0);
    component.onClick();
    expect(component.count()).toBe(1);
  });
});
`;

    tree.create(`${projectPath}/src/app/demo/demo.component.ts`, componentTs);
    tree.create(`${projectPath}/src/app/demo/demo.component.spec.ts`, componentSpec);

    // Update app.component.ts to use demo
    const appComponentTs = `import { Component } from '@angular/core';
import { DemoComponent } from './demo/demo.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DemoComponent],
  template: '<app-demo></app-demo>',
  styles: [\`
    :host { display: block; height: 100vh; }
  \`],
})
export class AppComponent {
  title = '${options.project}';
}
`;

    tree.overwrite(`${projectPath}/src/app/app.component.ts`, appComponentTs);

    return tree;
  };
}

function createNativeMainTs(): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const nativeMainTs = `import { bootstrapAngNative } from '@angnative/platform';
import { AppComponent } from './app/app.component';
import { provideAngNative } from '@angnative/core';

bootstrapAngNative(AppComponent, {
  providers: [
    provideAngNative({
      domShim: true,
      consoleForwarding: true,
    }),
  ],
}).catch((err) => console.error('AngNative bootstrap failed:', err));
`;

    tree.create('src/main.native.ts', nativeMainTs);
    return tree;
  };
}

function createGitIgnoreEntries(): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const gitignorePath = '.gitignore';
    const entries = [
      '',
      '# AngNative',
      'dist/angnative/',
      '*.apk',
      '*.ipa',
      'angnative.config.json.local',
      '.angnative/',
    ];

    let content = '';
    if (tree.exists(gitignorePath)) {
      content = tree.read(gitignorePath)!.toString();
    }

    const newEntries = entries.filter((e) => !content.includes(e)).join('\n');
    if (newEntries) {
      content += newEntries;
      tree.overwrite(gitignorePath, content);
    }

    return tree;
  };
}

export default function ngAdd(options: NgAddOptions): Rule {
  return async (tree: Tree, context: SchematicContext) => {
    const workspace = await getWorkspace(tree) as any;
    if (!options.project) {
      const projects = Array.from(workspace.projects.keys()) as string[];
      if (projects.length === 1) {
        options.project = projects[0]!;
      } else {
        throw new SchematicsException(
          'No project specified. Use --project to select a project.'
        );
      }
    }

    const project = workspace.projects.get(options.project) as WorkspaceProject;
    if (!project) {
      throw new SchematicsException(`Project "${options.project}" not found.`);
    }

    if (project.projectType !== 'application') {
      throw new SchematicsException(
        `AngNative schematics only support application projects. "${options.project}" is a ${project.projectType}.`
      );
    }

    return chain([
      addDependencies(options),
      updateAngularJson(options),
      createAngNativeConfig(options),
      createAotTsConfig(),
      createDemoComponent(options),
      createNativeMainTs(),
      createGitIgnoreEntries(),
    ]);
  };
}