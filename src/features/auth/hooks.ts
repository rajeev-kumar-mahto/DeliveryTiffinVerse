import { useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/api/queryClient'
import { useAuthStore } from '@/lib/store/auth'
import { authApi } from '@/features/auth/api'
import type { ChangePasswordValues, LoginValues } from '@/features/auth/schema'

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession)
  return useMutation({
    mutationFn: (values: LoginValues) => authApi.login(values),
    onSuccess: ({ user, token }) => setSession(user, token),
  })
}

export function useMe() {
  const user = useAuthStore((state) => state.user)
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => authApi.me(user!),
    enabled: Boolean(user),
  })
}

export function useChangePassword() {
  return useMutation({ mutationFn: (values: ChangePasswordValues) => authApi.changePassword(values) })
}
