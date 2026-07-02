import { ref } from 'vue'
import { defineStore } from 'pinia'
import { customersService } from '@/services/customers'
import type { Customer } from '@/types'

export const useCustomersStore = defineStore('customers', () => {
  const searchResults = ref<{ customer_id: number; nombre: string; dni: string; permite_credito: boolean }[]>([])
  const loading = ref(false)

  async function search(term: string) {
    loading.value = true
    try {
      searchResults.value = await customersService.search(term)
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<Customer>) {
    return customersService.create(data)
  }

  return { searchResults, loading, search, create }
})
