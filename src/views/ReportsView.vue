<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useReportsStore } from '@/stores/useReportsStore'
import { useToast } from '@/composables/useToast'

const store = useReportsStore()
const toast = useToast()

const fromDate = ref('')
const toDate = ref('')

onMounted(async () => {
  try {
    await store.fetchReports()
  } catch (e: any) {
    toast.error(e.message || 'Error al cargar los reportes')
  }
})

async function applyFilters() {
  try {
    await store.fetchReports(fromDate.value || null, toDate.value || null)
  } catch (e: any) {
    toast.error(e.message || 'Error al aplicar filtros')
  }
}

function clearFilters() {
  fromDate.value = ''
  toDate.value = ''
  applyFilters()
}
</script>

<template>
  <div>
    <div class="bg-white rounded-xl shadow-md p-6 mb-6">
      <div class="flex flex-wrap items-end gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Desde</label>
          <input v-model="fromDate" type="date" class="border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Hasta</label>
          <input v-model="toDate" type="date" class="border rounded-lg px-3 py-2" />
        </div>
        <button
          @click="applyFilters"
          :disabled="store.loading"
          class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          Aplicar filtros
        </button>
        <button @click="clearFilters" class="px-4 py-2 text-gray-600 hover:text-gray-800">
          Limpiar
        </button>
      </div>
    </div>

    <div v-if="store.loading" class="flex justify-center py-12">
      <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>

    <template v-else-if="store.summary">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div class="bg-white rounded-xl shadow-md p-6 text-center">
          <p class="text-sm text-gray-500 mb-1">Ventas realizadas</p>
          <p class="text-3xl font-bold text-gray-800">{{ store.summary.cantidad_ventas }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-md p-6 text-center">
          <p class="text-sm text-gray-500 mb-1">Total facturado</p>
          <p class="text-3xl font-bold text-green-600">${{ Number(store.summary.total_facturado).toFixed(2) }}</p>
        </div>
        <div class="bg-white rounded-xl shadow-md p-6 text-center">
          <p class="text-sm text-gray-500 mb-1">Ticket promedio</p>
          <p class="text-3xl font-bold text-blue-600">${{ Number(store.summary.ticket_promedio).toFixed(2) }}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <h3 class="text-lg font-semibold p-6 pb-4">Productos más vendidos</h3>
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase">
            <tr>
              <th class="p-3">#</th>
              <th class="p-3">Producto</th>
              <th class="p-3">Cantidad</th>
              <th class="p-3 text-right">Total facturado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in store.topProducts" :key="item.producto_id" class="border-t">
              <td class="p-3">{{ index + 1 }}</td>
              <td class="p-3 font-medium">{{ item.nombre }}</td>
              <td class="p-3">{{ item.cantidad_vendida }}</td>
              <td class="p-3 text-right">${{ Number(item.total_facturado).toFixed(2) }}</td>
            </tr>
            <tr v-if="store.topProducts.length === 0">
              <td colspan="4" class="p-6 text-center text-gray-400">
                No hay ventas en el período seleccionado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
