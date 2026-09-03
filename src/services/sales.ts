import { api } from './api'
import type { CreateSalePayload, SaleHistoryItem, DashboardStats } from '@/types'

export const salesService = {
  create: (data: CreateSalePayload) =>
    api.post<{ message: string; sale_id: number; total: number }>('/sales', data),
  getHistory: () => api.get<SaleHistoryItem[]>('/sales/history'),
  getById: (id: number) => api.get<SaleHistoryItem>(`/sales/${id}`),
  anular: (id: number) => api.put<{ message: string }>(`/sales/${id}/anular`, {}),
  getStats: () => api.get<DashboardStats>('/sales/stats'),
}
