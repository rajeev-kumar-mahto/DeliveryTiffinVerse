import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/api/queryClient'
import type { ListParams } from '@/lib/api/types'
import { usersApi } from '@/features/users/api'
import type { UserInput } from '@/features/users/types'

export function useUsers(params: ListParams) {
  return useQuery({ queryKey: queryKeys.users(params), queryFn: () => usersApi.list(params), placeholderData: (previous) => previous })
}

export function useUsersAll(params: Omit<ListParams, 'page' | 'pageSize'>) {
  return useQuery({ queryKey: [...queryKeys.users(params), 'export'], queryFn: () => usersApi.listAll(params), placeholderData: (previous) => previous })
}

export function useCreateUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: UserInput) => usersApi.create(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useUpdateUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UserInput }) => usersApi.update(id, input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useDeleteUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useBulkStatusUsers() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: import('@/features/users/types').User['status'] }) => usersApi.bulkStatus(ids, status),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useBulkDeleteUsers() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => usersApi.remove(id)))
    },
    onSuccess: () => void client.invalidateQueries({ queryKey: ['users'] }),
  })
}
