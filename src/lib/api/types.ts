export interface ApiError extends Error {
  status: number
  code: string
}

export function apiError(message: string, status = 500, code = 'API_ERROR'): ApiError {
  const error = new Error(message) as ApiError
  error.status = status
  error.code = code
  return error
}

export interface ListMeta {
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ListResult<T> {
  items: T[]
  meta: ListMeta
}

export interface ListParams {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortDir?: 'asc' | 'desc'
  status?: string
  role?: string
  category?: string
  from?: string
  to?: string
}
