import { describe, expect, it } from 'vitest';
import { eventEnvelopeSchema } from './event-envelope';

describe('eventEnvelopeSchema', () => {
  const validEvent = {
    event_id: '550e8400-e29b-41d4-a716-446655440000',
    occurred_at: '2026-11-29T07:00:00.000Z',
    version: 1,
    type: 'order.created',
    payload: { orderId: 'example-order-1' },
  };

  it('menerima event envelope yang valid', () => {
    const result = eventEnvelopeSchema.safeParse(validEvent);
    expect(result.success).toBe(true);
  });

  it('menolak event_id yang bukan uuid', () => {
    const result = eventEnvelopeSchema.safeParse({
      ...validEvent,
      event_id: 'bukan-uuid',
    });
    expect(result.success).toBe(false);
  });

  it('menolak version 0 (harus integer positif)', () => {
    const result = eventEnvelopeSchema.safeParse({
      ...validEvent,
      version: 0,
    });
    expect(result.success).toBe(false);
  });

  it('menolak type yang kosong', () => {
    const result = eventEnvelopeSchema.safeParse({
      ...validEvent,
      type: '',
    });
    expect(result.success).toBe(false);
  });
});
