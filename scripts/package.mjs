import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { resolveCargoEnv } from './cargo-exec.mjs';

const require = createRequire(import.meta.url);
const tauriCliPkgDir = path.dirname(require.resolve('@tauri-apps/cli/package.json'));
const tauriCliBin = path.join(tauriCliPkgDir, 'tauri.js');

const cargoEnv = resolveCargoEnv();
const pathKey = Object.keys(cargoEnv).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
const localBin = path.resolve(process.cwd(), 'node_modules', '.bin');
const pathSep = process.platform === 'win32' ? ';' : ':';
const nextPath = cargoEnv[pathKey] ? `${localBin}${pathSep}${cargoEnv[pathKey]}` : localBin;

const child = spawn(process.execPath, [tauriCliBin, 'build'], {
  stdio: 'inherit',
  env: {
    ...cargoEnv,
    [pathKey]: nextPath,
  },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
