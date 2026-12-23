import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { resolveCargoEnv } from './cargo-exec.mjs';

const require = createRequire(import.meta.url);

function readEnvPort() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return undefined;
  const content = fs.readFileSync(envPath, 'utf8');
  const match = content.match(/^PORT\s*=\s*(\d+)/m);
  return match?.[1];
}

const port = Number(process.env.PORT || readEnvPort() || 7000);
const tauriConfigOverride = JSON.stringify({
  build: {
    devUrl: `http://localhost:${port}`,
  },
});

const tauriCliPkgDir = path.dirname(require.resolve('@tauri-apps/cli/package.json'));
const tauriCliBin = path.join(tauriCliPkgDir, 'tauri.js');

const cargoEnv = resolveCargoEnv();
const pathKey = Object.keys(cargoEnv).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
const localBin = path.resolve(process.cwd(), 'node_modules', '.bin');
const pathSep = process.platform === 'win32' ? ';' : ':';
const nextPath = cargoEnv[pathKey] ? `${localBin}${pathSep}${cargoEnv[pathKey]}` : localBin;

const child = spawn(process.execPath, [tauriCliBin, 'dev', '--config', tauriConfigOverride], {
  stdio: 'inherit',
  env: {
    ...cargoEnv,
    [pathKey]: nextPath,
    PORT: String(port),
  },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
