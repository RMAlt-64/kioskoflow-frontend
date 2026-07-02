import { api } from './api'
import type { Provider } from '@/types'

export const providersService = {
  getAll: () => api.get<Provider[]>('/providers'),
  create: (data: Partial<Provider>) => api.post<Provider>('/providers', data),
  update: (id: number, data: Partial<Provider>) =>
    api.put<Provider>(`/providers/${id}`, data),
  delete: (id: number) => api.delete<{ message: string }>(`/providers/${id}`),
}
