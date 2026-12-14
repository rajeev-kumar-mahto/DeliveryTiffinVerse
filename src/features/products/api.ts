import { isApiMode, request } from '@/lib/api/client'
import type { ListParams, ListResult } from '@/lib/api/types'
import { mockApi } from '@/mocks/mockApi'
import type { Product, ProductInput } from '@/features/products/types'

function queryString(params: ListParams): string {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 10))
  if (params.search) qs.set('search', params.search)
  if (params.status) qs.set('status', params.status)
  if (params.category) qs.set('category', params.category)
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  return qs.toString()
}

export const productsApi = {
  async list(params: ListParams): Promise<ListResult<Product>> {
    if (!isApiMode()) return mockApi.listProducts(params)
    return request('get', `/api/v1/products?${queryString(params)}`)
  },
  async listAll(params: Omit<ListParams, 'page' | 'pageSize'>): Promise<Product[]> {
    const result = await productsApi.list({ ...params, page: 1, pageSize: 1000 })
    return result.items
  },
  async create(input: ProductInput): Promise<Product> {
    if (!isApiMode()) return mockApi.createProduct(input)
    return request('post', '/api/v1/products', input)
  },
  async update(id: string, input: ProductInput): Promise<Product> {
    if (!isApiMode()) return mockApi.updateProduct(id, input)
    return request('put', `/api/v1/products/${id}`, input)
  },
  async remove(id: string): Promise<void> {
    if (!isApiMode()) return mockApi.deleteProduct(id)
    await request('delete', `/api/v1/products/${id}`)
  },
  async bulkStatus(ids: string[], status: Product['status']): Promise<void> {
    if (!isApiMode()) return mockApi.bulkUpdateProductStatus(ids, status)
    await request('patch', '/api/v1/products/bulk-status', { ids, status })
  },
}
