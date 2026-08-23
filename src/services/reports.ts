import { api } from './api'
import type { SalesReportSummary, TopProductItem } from '@/types'

function buildQuery(from?: string | null, to?: string | null) {
  const params = new URLSearchParams()
  if (from) params.append('from', from)
  if (to) params.append('to', to)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export const reportsService = {
  getSummary: (from?: string | null, to?: string | null) =>
    api.get<SalesReportSummary>(`/reports/sales-summary${buildQuery(from, to)}`),
  getTopProducts: (from?: string | null, to?: string | null) =>
    api.get<TopProductItem[]>(`/reports/top-products${buildQuery(from, to)}`),
}
