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

  return { history, loading, fetchHistory, create }
})
