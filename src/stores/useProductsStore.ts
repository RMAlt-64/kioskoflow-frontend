import { ref } from 'vue'
import { defineStore } from 'pinia'
import { productsService } from '@/services/products'
import type { Product } from '@/types'

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    try {
      products.value = await productsService.getAll()
    } finally {
      loading.value = false
    }
  }

  async function create(data: Partial<Product>) {
    const prod = await productsService.create(data)
    products.value.push(prod)
    return prod
  }

  async function update(id: number, data: Partial<Product>) {
    const res = await productsService.update(id, data)
    const idx = products.value.findIndex(p => p.id === id)
    if (idx !== -1) products.value[idx] = res.product
    return res
  }

  async function remove(id: number) {
    await productsService.delete(id)
    products.value = products.value.filter(p => p.id !== id)
  }

  return { products, loading, fetchAll, create, update, remove }
})
