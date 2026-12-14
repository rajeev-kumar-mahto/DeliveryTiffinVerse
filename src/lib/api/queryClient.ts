import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60 * 1000, retry: 1, refetchOnWindowFocus: false },
  },
})

export const queryKeys = {
  me: ['me'],
  dashboard: ['dashboard'],
  users: (params: unknown) => ['users', params],
  products: (params: unknown) => ['products', params],
} as const
