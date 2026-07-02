import { ref } from 'vue'
import { defineStore } from 'pinia'
import { providersService } from '@/services/providers'
import type { Provider } from '@/types'

export const useProvidersStore = defineStore('providers', () => {
  const providers = ref<Provider[]>([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      providers.value = await providersService.getAll()
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<Provider>) {
    const prov = await providersService.create(data)
    providers.value.push(prov)
    return prov
  }

  async function update(id: number, data: Partial<Provider>) {
    const updated = await providersService.update(id, data)
    const idx = providers.value.findIndex(p => p.id === id)
    if (idx !== -1) providers.value[idx] = updated
    return updated
  }

  async function remove(id: number) {
    await providersService.delete(id)
    providers.value = providers.value.filter(p => p.id !== id)
  }

  return { providers, loading, fetchAll, create, update, remove }
})
