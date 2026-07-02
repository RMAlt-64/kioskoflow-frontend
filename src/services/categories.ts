import { api } from './api'
import type { Category } from '@/types'

export const categoriesService = {
  getAll: () => api.get<Category[]>('/categories'),
  create: (name: string) => api.post<Category>('/categories', { name }),
  update: (id: number, name: string) => api.put<{ message: string; category: Category }>(`/categories/${id}`, { name }),
  delete: (id: number) => api.delete<{ message: string }>(`/categories/${id}`),
}
