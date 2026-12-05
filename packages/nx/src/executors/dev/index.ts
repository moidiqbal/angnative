import { type ExecutorContext } from '@nx/devkit';
import { runAngNativeCommand } from '../../utils/command.js';

interface DevExecutorOptions {
  project: string;
  platform: 'android' | 'ios' | 'web' | 'all';
  hmr: boolean;
  port: number;
  host: string;
  open: boolean;
}

export default async function devExecutor(
  options: DevExecutorOptions,
  context: ExecutorContext
): Promise<{ success: boolean }> {
  const projectName = options.project;
  const platform = options.platform;
  const hmr = options.hmr;
  const port = options.port;
  const host = options.host;
  const open = options.open;

  const args = [
    'dev',
    '--project', projectName,
    '--platform', platform,
    '--port', port.toString(),
    '--host', host,
  ];

  if (hmr) {
    args.push('--hmr');
  } else {
    args.push('--no-hmr');
  }

  if (open) {
    args.push('--open');
  }

  try {
    await runAngNativeCommand(args, context.root, context);
    return { success: true };
  } catch (error) {
    console.error('AngNative dev server failed:', error);
    return { success: false };
  }
}