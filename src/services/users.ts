import { api } from './api'
import type { User } from '@/types'

export const usersService = {
  getAll: () => api.get<User[]>('/auth/users'),
  create: (data: { username: string; password: string; role: string }) =>
    api.post<User>('/auth/users', data),
}
