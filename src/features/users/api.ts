import { isApiMode, request } from '@/lib/api/client'
import type { ListParams, ListResult } from '@/lib/api/types'
import { mockApi } from '@/mocks/mockApi'
import type { User, UserInput } from '@/features/users/types'

function queryString(params: ListParams): string {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  qs.set('pageSize', String(params.pageSize ?? 10))
  if (params.search) qs.set('search', params.search)
  if (params.status) qs.set('status', params.status)
  if (params.role) qs.set('role', params.role)
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  return qs.toString()
}

export const usersApi = {
  async list(params: ListParams): Promise<ListResult<User>> {
    if (!isApiMode()) return mockApi.listUsers(params)
    return request('get', `/api/v1/users?${queryString(params)}`)
  },
  async listAll(params: Omit<ListParams, 'page' | 'pageSize'>): Promise<User[]> {
    const result = await usersApi.list({ ...params, page: 1, pageSize: 1000 })
    return result.items
  },
  async create(input: UserInput): Promise<User> {
    if (!isApiMode()) return mockApi.createUser(input)
    return request('post', '/api/v1/users', input)
  },
  async update(id: string, input: UserInput): Promise<User> {
    if (!isApiMode()) return mockApi.updateUser(id, input)
    return request('put', `/api/v1/users/${id}`, input)
  },
  async remove(id: string): Promise<void> {
    if (!isApiMode()) return mockApi.deleteUser(id)
    await request('delete', `/api/v1/users/${id}`)
  },
  async bulkStatus(ids: string[], status: User['status']): Promise<void> {
    if (!isApiMode()) return mockApi.bulkUpdateUserStatus(ids, status)
    await request('patch', '/api/v1/users/bulk-status', { ids, status })
  },
}
