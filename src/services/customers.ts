import { api } from './api'
import type { Customer } from '@/types'

export const customersService = {
  search: (term: string) =>
    api.get<{ customer_id: number; nombre: string; dni: string; permite_credito: boolean }[]>(
      `/customers/search?term=${encodeURIComponent(term)}`
    ),
  create: (data: Partial<Customer>) => api.post<Customer>('/customers', data),
  getById: (id: number) => api.get<Customer>(`/customers/${id}`),
  update: (id: number, data: Partial<Customer>) => api.put<Customer>(`/customers/${id}`, data),
}
