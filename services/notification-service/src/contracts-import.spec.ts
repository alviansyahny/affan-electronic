import { eventEnvelopeSchema } from '@affan-electronic/contracts';

describe('paket contracts', () => {
  it('dapat diimpor dari service CommonJS dan memvalidasi event', () => {
    const result = eventEnvelopeSchema.safeParse({
      event_id: '550e8400-e29b-41d4-a716-446655440000',
      occurred_at: '2026-12-01T07:00:00.000Z',
      version: 1,
      type: 'order.created',
      payload: {},
    });
    expect(result.success).toBe(true);
  });
});
