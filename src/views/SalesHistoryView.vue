<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useSalesStore } from '@/stores/useSalesStore'
import ConfirmModal from '@/components/ConfirmModal.vue'
import Ticket from '@/components/Ticket.vue'
import { useToast } from '@/composables/useToast'

const store = useSalesStore();
const toast = useToast();
const expandedSale = ref<number | null>(null);
const showConfirm = ref(false);
const saleToAnull = ref<number | null>(null);
const anulling = ref(false);
const startDate = ref<string | null>(null);
const filterMethod = ref<string | null>(null);
const endDate = ref<string | null>(null);
const showTicketModal = ref(false);
const ticketSale = ref<any>(null);

function printTicket() {
  window.print()
}

function openTicket(sale: any) {
  ticketSale.value = sale
  showTicketModal.value = true
}

onMounted(() => store.fetchHistory())

const filteredSales = computed(() => {
  return store.history.filter(sale => {
    const d = new Date(sale.fecha)
    const saleDay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

    const methodMatch = filterMethod.value ? sale.metodo_pago === filterMethod.value : true
    const dateFromOk = !startDate.value || saleDay >= startDate.value
    const dateToOk = !endDate.value || saleDay <= endDate.value

    return methodMatch && dateFromOk && dateToOk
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
    toast.success(`Venta #${saleToAnull.value} anulada correctamente`)
    showConfirm.value = false
    saleToAnull.value = null
  } catch {
    toast.error('Error al anular la venta.')
  } finally {
    anulling.value = false
  }
}

function clearFilters() {
  startDate.value = null
  endDate.value = null
  filterMethod.value = null
}
</script>

<template>
  <div>
    <div v-if="store.loading" class="flex justify-center py-12">
      <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>

    <div v-else-if="store.history.length === 0" class="bg-white rounded-xl shadow-md p-8 text-center text-gray-400">
      No hay ventas registradas.
    </div>

    <div v-else class="space-y-4">
      <div class="flex flex-wrap items-center gap-2 mb-4">
        <label class="text-sm">Desde</label>
        <input type="date" v-model="startDate" class="border rounded-lg px-3 py-2" />
        <label class="text-sm">Hasta</label>
        <input type="date" v-model="endDate" class="border rounded-lg px-3 py-2" />
       
        <select name="" id="" v-model="filterMethod" class="ml-2 border rounded-lg px-3 py-2" :placeholder="'Todos los métodos de pago'">
          <option value="">Todos los métodos de pago</option>
          <option value="Efectivo">Efectivo</option>
          <option value="Débito">Débito</option>
          <option value="Tarjeta de crédito">Tarjeta de crédito</option>
          <option value="Transferencia">Transferencia</option>
          <option value="Cuenta corriente">Cuenta corriente</option>
        </select>
        <button @click="clearFilters" class="ml-2 px-3 py-2 bg-blue-500 rounded-lg hover:bg-blue-900 text-white text-sm">
          Limpiar filtros
        </button>

        <p v-if="filteredSales.length === 0 && store.history.length > 0">No hay ventas que coincidan con los filtros</p>
      </div>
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
            <div class="flex items-center gap-3">
              <p class="text-xs text-gray-500">Vendido por: {{ sale.vendedor }}</p>
              <button
                @click.stop="openTicket(sale)"
                class="text-xs text-blue-600 hover:text-blue-800 font-semibold"
              >
                🖨️ Imprimir
              </button>
            </div>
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

    <div
      v-if="showTicketModal && ticketSale"
      class="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="bg-white rounded-xl shadow-2xl p-4 max-h-[90vh] overflow-y-auto modern-scroll">
        <div class="flex justify-between items-center mb-3 border-b pb-3 no-print">
          <h3 class="font-semibold text-lg">Ticket #{{ ticketSale.venta_id }}</h3>
          <button @click="showTicketModal = false" class="text-gray-500 hover:text-gray-800 text-xl">&times;</button>
        </div>
        <div class="flex justify-center">
          <Ticket :sale="ticketSale" />
        </div>
        <div class="flex justify-center gap-3 mt-4 no-print">
          <button
            @click="printTicket"
            class="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
          >
            🖨️ Imprimir
          </button>
          <button
            @click="showTicketModal = false"
            class="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
