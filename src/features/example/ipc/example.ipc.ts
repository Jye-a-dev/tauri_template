import { createTypedChannel, invokeTyped } from '@/lib/ipc';
import {
  appInfoSchema,
  pingRequestSchema,
  pingResponseSchema,
  pingStreamEventSchema,
} from '../schemas/example.schema';
import type { AppInfo, PingRequest, PingResponse, PingStreamEvent } from '../types/example.types';

export function fetchAppInfo(): Promise<AppInfo> {
  return invokeTyped({
    command: 'get_app_info',
    responseSchema: appInfoSchema,
  });
}

export function pingRustCore(
  payload: PingRequest,
  onProgress: (event: PingStreamEvent) => void,
): Promise<PingResponse> {
  const onEvent = createTypedChannel('ping_core', pingStreamEventSchema, onProgress);

  return invokeTyped({
    command: 'ping_core',
    args: { onEvent },
    requestSchema: pingRequestSchema,
    requestPayload: payload,
    responseSchema: pingResponseSchema,
  });
}
