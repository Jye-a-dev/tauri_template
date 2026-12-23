import { fetchAppInfo, pingRustCore } from '../ipc/example.ipc';
import type { AppInfo, PingResponse, PingStreamEvent } from '../types/example.types';

export async function loadRuntimeSummary(): Promise<AppInfo> {
  return fetchAppInfo();
}

export async function sendCorePing(
  message: string,
  onProgress: (event: PingStreamEvent) => void,
): Promise<PingResponse> {
  return pingRustCore({ message }, onProgress);
}

export function formatErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'Unexpected IPC error';
}
