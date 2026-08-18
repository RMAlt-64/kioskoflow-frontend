<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useProductsStore } from '@/stores/useProductsStore'
import { useCategoriesStore } from '@/stores/useCategoriesStore'
import { useProvidersStore } from '@/stores/useProvidersStore'
import { useSalesStore } from '@/stores/useSalesStore'

const productsStore = useProductsStore()
const categoriesStore = useCategoriesStore()
const providersStore = useProvidersStore()
const salesStore = useSalesStore()

onMounted(async () => {
  await Promise.all([
    productsStore.fetchAll(),
    categoriesStore.fetchAll(),
    providersStore.fetchAll(),
    salesStore.fetchHistory(),
    salesStore.fetchStats()
  ])
})


const cards = computed(() => [
  { label: 'Productos', value: productsStore.products.length, color: 'bg-blue-500', icon: '📦' },
  { label: 'Categorías', value: categoriesStore.categories.length, color: 'bg-green-500', icon: '🏷️' },
  { label: 'Proveedores', value: providersStore.providers.length, color: 'bg-purple-500', icon: '🚚' },
  { label: 'Ventas de hoy', value: salesStore.stats?.ventasDelDia ?? 0, color: 'bg-orange-500', icon: '💰' },
])
</script>

<template>
  <div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div
        v-for="card in cards"
        :key="card.label"
        class="rounded-xl shadow-md p-5 text-white flex items-center gap-4"
        :class="card.color"
      >
        <span class="text-3xl">{{ card.icon }}</span>
        <div>
          <p class="text-sm opacity-80">{{ card.label }}</p>
          <p class="text-2xl font-bold">{{ card.value }}</p>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <!-- Stock bajo -->
      <div v-if="salesStore.stats?.productosStockBajo.length" class="bg-white rounded-xl shadow-md p-6">
        <h3 class="text-lg font-semibold mb-3">Stock bajo</h3>
        <ul>
          <li v-for="p in salesStore.stats.productosStockBajo" :key="p.id" 
              class="flex justify-between py-1 border-b">
            <span>{{ p.name }}</span>
            <span class="text-red-500 font-bold">{{ p.stock }} u.</span>
          </li>
        </ul>
      </div>
    

      <!-- Deudores -->
      <div v-if="salesStore.stats?.clientesConDeuda.length" class="bg-white rounded-xl shadow-md p-6">
        <h3 class="text-lg font-semibold mb-3">Clientes con deuda</h3>
        <ul>
          <li v-for="c in salesStore.stats.clientesConDeuda" :key="c.id"
              class="flex justify-between py-1 border-b">
            <span>{{ c.name }}</span>
            <span class="text-orange-500 font-bold">${{ c.saldo.toFixed(2) }}</span>
          </li>
        </ul>
      </div>
    </div>
    <div class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Últimas Ventas</h3>
      <div v-if="salesStore.loading" class="flex justify-center py-12">
        <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
      <div v-else-if="salesStore.history.length === 0" class="text-gray-400">Sin ventas registradas.</div>
      <table v-else class="w-full text-sm text-left">
        <thead class="text-gray-500 uppercase border-b">
          <tr>
            <th class="pb-2">#</th>
            <th class="pb-2">Cliente</th>
            <th class="pb-2">Total</th>
            <th class="pb-2">Método</th>
            <th class="pb-2">Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sale in salesStore.history.slice(0, 5)" :key="sale.venta_id" class="border-b last:border-0">
            <td class="py-2">{{ sale.venta_id }}</td>
            <td class="py-2">{{ sale.cliente }}</td>
            <td class="py-2 font-semibold">${{ Number(sale.total).toFixed(2) }}</td>
            <td class="py-2">{{ sale.metodo_pago }}</td>
            <td class="py-2">{{ new Date(sale.fecha).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
