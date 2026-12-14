import { isApiMode, request } from '@/lib/api/client'
import { mockApi, type DashboardStats } from '@/mocks/mockApi'

export type { DashboardStats }

export const dashboardApi = {
  async stats(): Promise<DashboardStats> {
    if (!isApiMode()) return mockApi.dashboard()
    return request('get', '/api/v1/dashboard')
  },
}
