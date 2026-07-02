import { api } from './api'
import type { Product } from '@/types'

export const productsService = {
  getAll: () => api.get<Product[]>('/products'),
  create: (data: Partial<Product>) => api.post<Product>('/products', data),
  update: (id: number, data: Partial<Product>) =>
    api.put<{ message: string; product: Product }>(`/products/${id}`, data),
  delete: (id: number) => api.delete<{ message: string }>(`/products/${id}`),
}
