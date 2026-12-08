import { describe, expect, it } from 'vitest';
import { createMultipageMockApi } from '../mocks';

describe('workbench-multipage mock api', () => {
  it('updates order status and recalculates metrics across pages', async () => {
    const api = createMultipageMockApi();
    const before = await api.loadMetrics();
    expect(before.find((m) => m.id === 'pending')?.value).toBe('2');
    await api.updateStatus('ORD-2026-1001', 'approved', '验收通过');
    const after = await api.loadMetrics();
    expect(after.find((m) => m.id === 'pending')?.value).toBe('1');
    expect(after.find((m) => m.id === 'approved')?.value).toBe('2');
  });
});
