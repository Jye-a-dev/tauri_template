import { z } from 'zod';

export const appInfoSchema = z.object({
  name: z.string().min(1),
  version: z.string().min(1),
  tauriVersion: z.string().min(1),
  appEnv: z.string().min(1),
  platform: z.string().min(1),
});

export const pingRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(120, 'Message must be at most 120 characters'),
});

export const pingStreamEventSchema = z.object({
  stage: z.string().min(1),
  progress: z.number().int().min(0).max(100),
});

export const pingResponseSchema = z.object({
  echo: z.string().min(1),
  receivedLen: z.number().int().nonnegative(),
  status: z.string().min(1),
});
