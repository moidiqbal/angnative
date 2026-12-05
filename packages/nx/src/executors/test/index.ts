import { type ExecutorContext } from '@nx/devkit';
import { runAngNativeCommand } from '../../utils/command.js';

interface TestExecutorOptions {
  project: string;
  platform: 'android' | 'ios' | 'web' | 'all';
  watch: boolean;
  coverage: boolean;
}

export default async function testExecutor(
  options: TestExecutorOptions,
  context: ExecutorContext
): Promise<{ success: boolean }> {
  const projectName = options.project;
  const platform = options.platform;
  const watch = options.watch;
  const coverage = options.coverage;

  const args = [
    'test',
    '--project', projectName,
    '--platform', platform,
  ];

  if (watch) {
    args.push('--watch');
  }

  if (coverage) {
    args.push('--coverage');
  }

  try {
    await runAngNativeCommand(args, context.root, context);
    return { success: true };
  } catch (error) {
    console.error('AngNative test failed:', error);
    return { success: false };
  }
}