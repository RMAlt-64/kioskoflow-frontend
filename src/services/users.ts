import { api } from './api'
import type { User } from '@/types'

export const usersService = {
  create: (data: { username: string; role: string }) =>
    api.post<User>('/users', data),
}
