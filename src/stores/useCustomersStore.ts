import { ref } from 'vue'
import { defineStore } from 'pinia'
import { customersService } from '@/services/customers'
import type { Customer } from '@/types'

export const useCustomersStore = defineStore('customers', () => {
  const searchResults = ref<{ customer_id: number; nombre: string; dni: string; permite_credito: boolean }[]>([])
  const selectedCustomer = ref<Customer | null>(null)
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

  async function fetchById(id: number) {
    selectedCustomer.value = await customersService.getById(id)
    return selectedCustomer.value
  }

  async function update(id: number, data: Partial<Customer>) {
    const updated = await customersService.update(id, data)
    selectedCustomer.value = updated
    return updated
  }

  return { searchResults, selectedCustomer, loading, search, create, fetchById, update }
})
