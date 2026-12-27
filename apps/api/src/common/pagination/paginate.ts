export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationSource<T> {
  findMany(args: { skip: number; take: number }): Promise<T[]>;
  count(): Promise<number>;
}

export async function paginate<T>(
  source: PaginationSource<T>,
  params: PaginationParams,
): Promise<PaginatedResult<T>> {
  const skip = (params.page - 1) * params.pageSize;

  const [data, total] = await Promise.all([
    source.findMany({ skip, take: params.pageSize }),
    source.count(),
  ]);

  return {
    data,
    meta: {
      page: params.page,
      pageSize: params.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.pageSize)),
    },
  };
}
