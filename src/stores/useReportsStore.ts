import { ref } from 'vue'
import { defineStore } from 'pinia'
import { reportsService } from '@/services/reports'
import type { SalesReportSummary, TopProductItem } from '@/types'

export const useReportsStore = defineStore('reports', () => {
  const summary = ref<SalesReportSummary | null>(null)
  const topProducts = ref<TopProductItem[]>([])
  const loading = ref(false)

  async function fetchReports(from?: string | null, to?: string | null) {
    loading.value = true
    try {
      const [s, tp] = await Promise.all([
        reportsService.getSummary(from, to),
        reportsService.getTopProducts(from, to),
      ])
      summary.value = s
      topProducts.value = tp
    } finally {
      loading.value = false
    }
  }

  return { summary, topProducts, loading, fetchReports }
})
