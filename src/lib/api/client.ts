import axios, { AxiosError } from 'axios'
import { apiError } from '@/lib/api/types'
import { useAuthStore } from '@/lib/store/auth'

export const apiBaseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export function isApiMode(): boolean {
  return apiBaseUrl.length > 0
}

export const http = axios.create({ baseURL: apiBaseUrl || undefined, timeout: 15000 })

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) useAuthStore.getState().logout()
    return Promise.reject(error)
  },
)

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown } | undefined
    if (typeof data?.message === 'string') return data.message
    return error.message
  }
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export async function request<T>(method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string, body?: unknown): Promise<T> {
  try {
    const { data } = await http.request<T>({ method, url: path, data: body })
    return data as T
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 500
      const data = error.response?.data as { message?: unknown; code?: unknown } | undefined
      throw apiError(typeof data?.message === 'string' ? data.message : error.message, status, typeof data?.code === 'string' ? data.code : 'API_ERROR')
    }
    throw error
  }
}
