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
  created_from?: string;
  created_to?: string;
  orderBy?: string;
}

export interface ListResponse<T> {
  items: T[];
  pagination: PaginationResponse;
}
