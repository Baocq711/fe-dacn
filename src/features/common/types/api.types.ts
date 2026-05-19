export interface PaginationResponse {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  order?: 0 | 1;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  orderBy?: string;
}

export interface ListResponse<T> {
  items: T[];
  pagination: PaginationResponse;
}

export interface BaseTimestamps {
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface SoftDeletable extends BaseTimestamps {
  deletedAt?: string | null;
}
