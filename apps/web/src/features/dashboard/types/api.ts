import type { Pagination } from "./pagination";

export interface apiResponse<T> {
  data: T;
}

export interface apiPaginatedResponse<T> {
  results: number;
  data: T;
  paginationResult: Pagination;
}

export interface apiError {
  status: string;
  message: string;
}
