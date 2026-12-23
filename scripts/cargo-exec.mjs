import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * On Windows without an active MSVC environment (`cl.exe`), selects the
 * MinGW-w64 GNU toolchain if `gcc.exe` + `dlltool.exe` + `as.exe` are in PATH
 * and ensures that directory precedes `%USERPROFILE%\.cargo\bin` and Git Bash `/usr/bin`.
 */
export function resolveCargoEnv(baseEnv = process.env) {
  if (process.platform !== 'win32') {
    return baseEnv;
  }

  const pathKey = Object.keys(baseEnv).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  const currentPath = baseEnv[pathKey] ?? '';
  const entries = currentPath.split(delimiter).filter(Boolean);

  const hasMsvcCl = entries.some((dir) => existsSync(join(dir, 'cl.exe')));
  const mingwBin = entries.find(
    (dir) =>
      existsSync(join(dir, 'gcc.exe')) &&
      existsSync(join(dir, 'dlltool.exe')) &&
      existsSync(join(dir, 'as.exe')),
  );

  if (hasMsvcCl || !mingwBin) {
    return baseEnv;
  }

  const reordered = [
    mingwBin,
    ...entries.filter((dir) => dir.toLowerCase() !== mingwBin.toLowerCase()),
  ];

  return {
    ...baseEnv,
    [pathKey]: reordered.join(delimiter),
    RUSTUP_TOOLCHAIN: baseEnv.RUSTUP_TOOLCHAIN || 'stable-x86_64-pc-windows-gnu',
  };
}

const isMain =
  process.argv[1] &&
  dirname(fileURLToPath(import.meta.url)) === dirname(process.argv[1]) &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const args = process.argv.slice(2);
  const result = spawnSync('cargo', args, {
    stdio: 'inherit',
    env: resolveCargoEnv(),
    shell: false,
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  process.exit(result.status ?? 1);
}
