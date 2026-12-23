import { Channel, invoke, isTauri } from '@tauri-apps/api/core';
import type { z } from 'zod';

export class IpcValidationError extends Error {
  constructor(
    public readonly command: string,
    public readonly side: 'request' | 'response' | 'channel',
    message: string,
  ) {
    super(`[IPC:${command}] ${side} validation failed: ${message}`);
    this.name = 'IpcValidationError';
  }
}

export interface InvokeTypedOptions<TReq, TRes> {
  command: string;
  args?: Record<string, unknown>;
  requestSchema?: z.ZodType<TReq>;
  requestPayload?: TReq;
  responseSchema: z.ZodType<TRes>;
}

export async function invokeTyped<TReq, TRes>({
  command,
  args,
  requestSchema,
  requestPayload,
  responseSchema,
}: InvokeTypedOptions<TReq, TRes>): Promise<TRes> {
  if (!isTauri()) {
    throw new Error(`Tauri runtime unavailable for command "${command}".`);
  }

  let validatedPayload = requestPayload;
  if (requestSchema && requestPayload !== undefined) {
    const parsedReq = requestSchema.safeParse(requestPayload);
    if (!parsedReq.success) {
      throw new IpcValidationError(command, 'request', parsedReq.error.message);
    }
    validatedPayload = parsedReq.data;
  }

  const invokeArgs = validatedPayload !== undefined ? { ...args, payload: validatedPayload } : args;

  const rawResult = await invoke<unknown>(command, invokeArgs);
  const parsedRes = responseSchema.safeParse(rawResult);
  if (!parsedRes.success) {
    throw new IpcValidationError(command, 'response', parsedRes.error.message);
  }

  return parsedRes.data;
}

export function createTypedChannel<TEvent>(
  command: string,
  eventSchema: z.ZodType<TEvent>,
  onMessage: (event: TEvent) => void,
): Channel<unknown> {
  const channel = new Channel<unknown>();
  channel.onmessage = (raw) => {
    const parsed = eventSchema.safeParse(raw);
    if (!parsed.success) {
      throw new IpcValidationError(command, 'channel', parsed.error.message);
    }
    onMessage(parsed.data);
  };
  return channel;
}
