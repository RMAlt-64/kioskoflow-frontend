import { api } from './api'
import type { CreateSalePayload, SaleHistoryItem } from '@/types'

export const salesService = {
  create: (data: CreateSalePayload) =>
    api.post<{ message: string; sale_id: number; total: number }>('/sales', data),
  getHistory: () => api.get<SaleHistoryItem[]>('/sales/history'),
  anular: (id: number) => api.patch<{ message: string }>(`/sales/${id}/anular`),
}
