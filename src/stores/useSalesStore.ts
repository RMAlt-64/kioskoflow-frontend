import { ref } from 'vue'
import { defineStore } from 'pinia'
import { salesService } from '@/services/sales'
import type { CreateSalePayload, SaleHistoryItem } from '@/types'

export const useSalesStore = defineStore('sales', () => {
  const history = ref<SaleHistoryItem[]>([])
  const loading = ref(false)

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

  return { history, loading, fetchHistory, create, anular }
})
