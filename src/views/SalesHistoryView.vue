<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useSalesStore } from '@/stores/useSalesStore'
import ConfirmModal from '@/components/ConfirmModal.vue'

const store = useSalesStore();
const expandedSale = ref<number | null>(null);
const showConfirm = ref(false);
const saleToAnull = ref<number | null>(null);
const anulling = ref(false);
const startDate = ref<string | null>(null);
const filterMethod = ref<string | null>(null);

onMounted(() => store.fetchHistory())

const filteredSales = computed(() => {
  return store.history.filter(sale => {
    const saleDate = new Date(sale.fecha)
    const fechaInicio = startDate.value ? new Date(startDate.value) : null
    const methodMatch = filterMethod.value ? sale.metodo_pago === filterMethod.value : true
    const dateMatch = startDate.value ? saleDate >= new Date(startDate.value) : true
    return methodMatch && dateMatch
  })
})

function toggleDetails(saleId: number) {
  expandedSale.value = expandedSale.value === saleId ? null : saleId
}

function confirmAnular(saleId: number) {
  saleToAnull.value = saleId
  showConfirm.value = true
}

async function doAnular() {
  if (!saleToAnull.value || anulling.value) return
  anulling.value = true
  try {
    await store.anular(saleToAnull.value)
    showConfirm.value = false
    saleToAnull.value = null
  } catch {
    alert('Error al anular la venta.')
  } finally {
    anulling.value = false
  }
}
</script>

<template>
  <div>
    <div v-if="store.loading" class="text-gray-500">Cargando...</div>

    <div v-else-if="store.history.length === 0" class="bg-white rounded-xl shadow-md p-8 text-center text-gray-400">
      No hay ventas registradas.
    </div>

    <div v-else class="space-y-4">
      <div v-for="sale in filteredSales" :key="sale.venta_id" class="bg-white rounded-xl shadow-md overflow-hidden">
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
          <div class="text-right flex items-center gap-4">
            <div>
              <p class="text-lg font-bold text-green-600">${{ Number(sale.total).toFixed(2) }}</p>
              <p class="text-xs text-gray-500">{{ sale.metodo_pago }}</p>
            </div>
            <span
              v-if="sale.status === 'anulada'"
              class="px-2 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded-full"
            >
              ANULADA
            </span>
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
          <div class="flex justify-between items-center mt-3">
            <p class="text-xs text-gray-500">Vendido por: {{ sale.vendedor }}</p>
            <button
              v-if="sale.status === 'completada'"
              @click.stop="confirmAnular(sale.venta_id)"
              class="text-xs text-red-600 hover:text-red-800 font-semibold"
            >
              Anular venta
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showConfirm"
      title="Anular venta"
      message="Se devolverá el stock y se revertirá la cuenta corriente si aplica. Esta acción no se puede deshacer."
      confirm-text="Anular"
      @confirm="doAnular"
      @cancel="showConfirm = false"
    />
  </div>
</template>
