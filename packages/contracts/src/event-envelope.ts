import { z } from 'zod';

export const eventEnvelopeSchema = z.object({
  event_id: z.uuid(),
  occurred_at: z.iso.datetime({ offset: true }),
  version: z.number().int().positive(),
  type: z.string().min(1),
  payload: z.unknown(),
});

export type EventEnvelope = z.infer<typeof eventEnvelopeSchema>;
