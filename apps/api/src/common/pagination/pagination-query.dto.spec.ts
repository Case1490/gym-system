import { describe, expect, it } from 'vitest';

import { paginationQuerySchema } from './pagination-query.dto';

describe('paginationQuerySchema', () => {
  it('fills defaults for page and pageSize', () => {
    const result = paginationQuerySchema.parse({});

    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
  });

  it('coerces page and pageSize from query-string strings', () => {
    const result = paginationQuerySchema.parse({ page: '3', pageSize: '50' });

    expect(result.page).toBe(3);
    expect(result.pageSize).toBe(50);
  });

  it('rejects a pageSize over the 100 cap', () => {
    expect(() => paginationQuerySchema.parse({ pageSize: '101' })).toThrow();
  });

  it('parses nested filters from the query-string object shape', () => {
    const result = paginationQuerySchema.parse({ filters: { status: 'active' } });

    expect(result.filters).toEqual({ status: 'active' });
  });
});
