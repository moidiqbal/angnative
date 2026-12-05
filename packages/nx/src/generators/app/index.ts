import {
  type Rule,
  type SchematicContext,
  type Tree as AngularTree,
  apply,
  url,
  template,
  mergeWith,
  move,
  chain,
  SchematicsException,
} from '@angular-devkit/schematics';
import {
  type ProjectConfiguration,
  type TargetConfiguration,
  joinPathFragments,
  names,
  addProjectConfiguration,
  updateProjectConfiguration,
  readProjectConfiguration,
  readNxJson,
  updateNxJson,
  type Tree as NxTree,
} from '@nx/devkit';
import { strings } from '@angular-devkit/core';

interface AppGeneratorSchema {
  name: string;
  directory?: string;
  platform: 'android' | 'ios' | 'web' | 'all';
  tags?: string;
  style: 'css' | 'scss' | 'less';
  skipInstall?: boolean;
  unitTestRunner: 'vitest' | 'jest';
  e2eTestRunner: 'playwright' | 'cypress' | 'none';
}

interface NormalizedOptions extends AppGeneratorSchema {
  projectName: string;
  projectDirectory: string;
  projectRoot: string;
}

function normalizeOptions(options: AppGeneratorSchema): NormalizedOptions {
  const name = strings.dasherize(options.name);
  const projectDirectory = options.directory
    ? `${strings.dasherize(options.directory)}/${name}`
    : name;
  const projectName = projectDirectory.replace(/\//g, '-');

  return {
    ...options,
    name,
    projectName,
    projectDirectory,
    projectRoot: joinPathFragments('apps', projectDirectory),
  } as NormalizedOptions;
}

function addProjectFiles(
  options: NormalizedOptions
): Rule {
  return (tree: AngularTree, _context: SchematicContext) => {
    const projectRoot = options.projectRoot;
    const projectName = options.projectName;
    const className = strings.classify(options.name);
    const fileName = strings.dasherize(options.name);

    const templateSource = apply(url('./files'), [
      template({
        ...options,
        ...names(options.name),
        className,
        fileName,
        projectName,
        projectRoot,
        platform: options.platform,
        style: options.style,
        unitTestRunner: options.unitTestRunner,
        e2eTestRunner: options.e2eTestRunner,
        tags: options.tags ?? 'angnative',
      }),
      move(projectRoot),
    ]);

    return mergeWith(templateSource)(tree, _context);
  };
}

function addProjectConfigurationToWorkspace(
  options: NormalizedOptions
): Rule {
  return (tree: AngularTree, _context: SchematicContext) => {
    const nxTreeW = tree as unknown as NxTree;
    const projectRoot = options.projectRoot;
    const projectName = options.projectName;

    const projectConfig: ProjectConfiguration = {
      root: projectRoot,
      sourceRoot: `${projectRoot}/src`,
      projectType: 'application',
      targets: {
        build: {
          executor: '@angular-devkit/build-angular:browser-esbuild',
          outputs: ['{projectRoot}/dist'],
          options: {
            outputPath: `dist/apps/${projectName}`,
            index: `${projectRoot}/src/index.html`,
            main: `${projectRoot}/src/main.ts`,
            polyfills: ['zone.js'],
            tsConfig: `${projectRoot}/tsconfig.app.json`,
            assets: [
              `${projectRoot}/src/favicon.ico`,
              `${projectRoot}/src/assets`,
            ],
            styles: [`${projectRoot}/src/styles.${options.style}`],
            scripts: [],
          },
          configurations: {
            production: {
              budget: [
                { type: 'initial', maximumWarning: '500kb', maximumError: '1mb' },
                { type: 'anyComponentStyle', maximumWarning: '2kb', maximumError: '4kb' },
              ],
              outputHashing: 'all',
            },
            development: {
              buildOptimizer: false,
              optimization: false,
              vendorChunk: true,
              extractLicenses: false,
              sourceMap: true,
              namedChunks: true,
            },
          },
          defaultConfiguration: 'production',
        },
        serve: {
          executor: '@angular-devkit/build-angular:dev-server',
          configurations: {
            production: { browserTarget: `${projectName}:build:production` },
            development: { browserTarget: `${projectName}:build:development` },
          },
          defaultConfiguration: 'development',
        },
        extractI18n: {
          executor: '@angular-devkit/build-angular:extract-i18n',
          options: { browserTarget: `${projectName}:build` },
        },
        test: {
          executor: '@nx/vite:test',
          outputs: ['{projectRoot}/coverage'],
          options: {
            configFile: `${projectRoot}/vite.config.ts`,
            passWithNoTests: true,
          },
        },
        lint: {
          executor: '@nx/eslint:lint',
          options: { lintFilePatterns: [`${projectRoot}/**/*.ts`, `${projectRoot}/**/*.html`] },
        },
      },
      tags: (options.tags ?? 'angnative').split(',').map((t) => t.trim()),
    };

    addProjectConfiguration(nxTreeW, projectName, projectConfig);
    return tree;
  };
}

function addAngNativeTargets(
  options: NormalizedOptions
): Rule {
  return (tree: AngularTree, _context: SchematicContext) => {
    const nxTree2 = tree as unknown as NxTree;
    const projectName = options.projectName;
    const projectRoot = options.projectRoot;

    const projectConfig = readProjectConfiguration(nxTree2, projectName);

    const angnativeBuild: TargetConfiguration = {
      executor: '@angnative/cli:build',
      options: {
        project: projectName,
        platform: options.platform,
        aot: true,
      },
      configurations: {
        production: {
          optimization: true,
          sourceMap: false,
        },
      },
    };

    const angnativeDev: TargetConfiguration = {
      executor: '@angnative/cli:dev',
      options: {
        project: projectName,
        platform: options.platform,
        hmr: true,
      },
    };

    const angnativeTest: TargetConfiguration = {
      executor: '@angnative/cli:test',
      options: {
        project: projectName,
        platform: options.platform,
      },
    };

    projectConfig.targets = projectConfig.targets || {};
    projectConfig.targets['build:angnative'] = angnativeBuild;
    projectConfig.targets['serve:angnative'] = angnativeDev;
    projectConfig.targets['test:angnative'] = angnativeTest;

    updateProjectConfiguration(nxTree2, projectName, projectConfig);
    return tree;
  };
}

function updateNxJsonConfig(
  options: NormalizedOptions
): Rule {
  return (tree: AngularTree, _context: SchematicContext) => {
    const nxTreeConfig = tree as unknown as NxTree;
    const nxJson = readNxJson(nxTreeConfig) || { implicitDependencies: {} };
    const projectName = options.projectName;

    if (!nxJson.implicitDependencies) {
      nxJson.implicitDependencies = {};
    }

    nxJson.implicitDependencies[`${projectName}:build:angnative`] = '*';
    nxJson.implicitDependencies[`${projectName}:serve:angnative`] = '*';
    nxJson.implicitDependencies[`${projectName}:test:angnative`] = '*';

    updateNxJson(nxTreeConfig, nxJson);
    return tree;
  };
}

export default function appGenerator(
  tree: AngularTree,
  options: AppGeneratorSchema,
  _context: SchematicContext
): Rule {
  const normalizedOptions = normalizeOptions(options);

  return chain([
    addProjectFiles(normalizedOptions),
    addProjectConfigurationToWorkspace(normalizedOptions),
    addAngNativeTargets(normalizedOptions),
    updateNxJsonConfig(normalizedOptions),
  ]);
}