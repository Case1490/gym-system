import { describe, expect, it, vi } from 'vitest';

import { paginate } from './paginate';

describe('paginate', () => {
  it('computes skip/take from page/pageSize and totalPages from the count', async () => {
    const findMany = vi.fn().mockResolvedValue([{ id: '1' }, { id: '2' }]);
    const count = vi.fn().mockResolvedValue(42);

    const result = await paginate({ findMany, count }, { page: 2, pageSize: 20 });

    expect(findMany).toHaveBeenCalledWith({ skip: 20, take: 20 });
    expect(result.data).toHaveLength(2);
    expect(result.meta).toEqual({ page: 2, pageSize: 20, total: 42, totalPages: 3 });
  });

  it('returns at least one totalPages when there is no data', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const count = vi.fn().mockResolvedValue(0);

    const result = await paginate({ findMany, count }, { page: 1, pageSize: 10 });

    expect(result.meta.totalPages).toBe(1);
  });
});
