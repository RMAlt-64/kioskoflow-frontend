<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useSalesStore } from '@/stores/useSalesStore'

const store = useSalesStore()
const expandedSale = ref<number | null>(null)

onMounted(() => store.fetchHistory())

function toggleDetails(saleId: number) {
  expandedSale.value = expandedSale.value === saleId ? null : saleId
}
</script>

<template>
  <div>
    <div v-if="store.loading" class="text-gray-500">Cargando...</div>

    <div v-else-if="store.history.length === 0" class="bg-white rounded-xl shadow-md p-8 text-center text-gray-400">
      No hay ventas registradas.
    </div>

    <div v-else class="space-y-4">
      <div v-for="sale in store.history" :key="sale.venta_id" class="bg-white rounded-xl shadow-md overflow-hidden">
        <button
          @click="toggleDetails(sale.venta_id)"
          class="w-full text-left p-4 flex items-center justify-between hover:bg-gray-50"
        >
          <div class="flex items-center gap-6">
            <span class="text-lg font-bold text-gray-700">#{{ sale.venta_id }}</span>
            <div>
              <p class="font-medium">{{ sale.cliente }}</p>
              <p class="text-sm text-gray-500">{{ new Date(sale.fecha).toLocaleString() }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-lg font-bold text-green-600">${{ Number(sale.total).toFixed(2) }}</p>
            <p class="text-xs text-gray-500">{{ sale.metodo_pago }}</p>
          </div>
        </button>
        <div v-if="expandedSale === sale.venta_id" class="border-t px-4 py-3 bg-gray-50">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-gray-500 uppercase text-xs">
                <th class="pb-1 text-left">Producto</th>
                <th class="pb-1 text-right">Cant.</th>
                <th class="pb-1 text-right">P. Unit.</th>
                <th class="pb-1 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="prod in sale.productos_vendidos" :key="prod.producto_id" class="border-t">
                <td class="py-1">{{ prod.nombre_producto }}</td>
                <td class="py-1 text-right">{{ prod.cantidad }}</td>
                <td class="py-1 text-right">${{ Number(prod.precio_unitario_historico).toFixed(2) }}</td>
                <td class="py-1 text-right font-medium">${{ Number(prod.subtotal).toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
          <p class="text-right text-xs text-gray-500 mt-2">Vendido por: {{ sale.vendedor }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
