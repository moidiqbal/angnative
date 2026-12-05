import { type ExecutorContext } from '@nx/devkit';
import { spawn } from 'child_process';
import { join } from 'path';

export async function runAngNativeCommand(
  args: string[],
  workspaceRoot: string,
  context: ExecutorContext
): Promise<void> {
  return new Promise((resolve, reject) => {
    const angnativeBin = join(workspaceRoot, 'node_modules', '.bin', 'angnative');
    const child = spawn(angnativeBin, args, {
      cwd: workspaceRoot,
      stdio: 'inherit',
      env: {
        ...process.env,
        FORCE_COLOR: 'true',
      },
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`AngNative command exited with code ${code}`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}