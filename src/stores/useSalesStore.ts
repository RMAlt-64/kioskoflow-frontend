import { ref } from 'vue'
import { defineStore } from 'pinia'
import { salesService } from '@/services/sales'
import type { CreateSalePayload, SaleHistoryItem, DashboardStats } from '@/types'

export const useSalesStore = defineStore('sales', () => {
  const history = ref<SaleHistoryItem[]>([]);
  const loading = ref(false);
  const stats = ref<DashboardStats | null>(null);
  

  async function fetchHistory() {
    loading.value = true
    try {
      history.value = await salesService.getHistory()
    } finally {
      loading.value = false
    }
  }

  async function create(data: CreateSalePayload) {
    return salesService.create(data)
  }

  async function anular(id: number) {
    await salesService.anular(id)
    const sale = history.value.find(s => s.venta_id === id)
    if (sale) sale.status = 'anulada'
  }
  
  async function fetchStats() {
    loading.value = true
    try {
      stats.value = await salesService.getStats()
    } finally {
      loading.value = false
    }
  }
  
  return { history, loading, fetchHistory, create, anular, stats, fetchStats }
})
