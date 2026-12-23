import type { z } from 'zod';
import type {
  appInfoSchema,
  pingRequestSchema,
  pingResponseSchema,
  pingStreamEventSchema,
} from '../schemas/example.schema';

export type AppInfo = z.infer<typeof appInfoSchema>;
export type PingRequest = z.infer<typeof pingRequestSchema>;
export type PingStreamEvent = z.infer<typeof pingStreamEventSchema>;
export type PingResponse = z.infer<typeof pingResponseSchema>;
