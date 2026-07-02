import { ref } from 'vue'
import { defineStore } from 'pinia'
import { categoriesService } from '@/services/categories'
import type { Category } from '@/types'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      categories.value = await categoriesService.getAll()
    } finally {
      loading.value = false
    }
  }

  async function create(name: string) {
    const cat = await categoriesService.create(name)
    categories.value.push(cat)
    return cat
  }

  async function update(id: number, name: string) {
    const res = await categoriesService.update(id, name)
    const idx = categories.value.findIndex(c => c.id === id)
    if (idx !== -1) categories.value[idx] = res.category
    return res
  }

  async function remove(id: number) {
    await categoriesService.delete(id)
    categories.value = categories.value.filter(c => c.id !== id)
  }

  return { categories, loading, fetchAll, create, update, remove }
})
