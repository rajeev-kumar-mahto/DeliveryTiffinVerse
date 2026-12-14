import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/api/queryClient'
import type { ListParams } from '@/lib/api/types'
import { productsApi } from '@/features/products/api'
import type { ProductInput } from '@/features/products/types'

export function useProducts(params: ListParams) {
  return useQuery({ queryKey: queryKeys.products(params), queryFn: () => productsApi.list(params), placeholderData: (previous) => previous })
}

export function useProductsAll(params: Omit<ListParams, 'page' | 'pageSize'>) {
  return useQuery({ queryKey: [...queryKeys.products(params), 'export'], queryFn: () => productsApi.listAll(params), placeholderData: (previous) => previous })
}

export function useCreateProduct() {
  const client = useQueryClient()
  return useMutation({ mutationFn: (input: ProductInput) => productsApi.create(input), onSuccess: () => void client.invalidateQueries({ queryKey: ['products'] }) })
}

export function useUpdateProduct() {
  const client = useQueryClient()
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: ProductInput }) => productsApi.update(id, input), onSuccess: () => void client.invalidateQueries({ queryKey: ['products'] }) })
}

export function useDeleteProduct() {
  const client = useQueryClient()
  return useMutation({ mutationFn: (id: string) => productsApi.remove(id), onSuccess: () => void client.invalidateQueries({ queryKey: ['products'] }) })
}

export function useBulkStatusProducts() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: import('@/features/products/types').Product['status'] }) => productsApi.bulkStatus(ids, status),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useBulkDeleteProducts() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => productsApi.remove(id)))
    },
    onSuccess: () => void client.invalidateQueries({ queryKey: ['products'] }),
  })
}
