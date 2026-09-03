<script setup lang="ts">
defineProps<{
  sale: {
    venta_id: number
    fecha: string
    total: number
    metodo_pago: string
    status: string
    vendedor: string
    cliente: string
    productos_vendidos: {
      nombre_producto: string
      cantidad: number
      precio_unitario_historico: number
      subtotal: number
    }[]
  }
}>()
</script>

<template>
  <div id="ticket" class="text-xs leading-tight bg-white p-2" style="width: 80mm; font-family: 'Courier New', monospace;">
    <div class="text-center mb-3">
      <p class="text-sm font-bold tracking-wide">KioskoFlow</p>
      <p class="text-gray-500 text-[10px]">{{ new Date(sale.fecha).toLocaleString('es-AR') }}</p>
    </div>

    <div class="border-t border-b border-dashed border-gray-300 my-2 py-1">
      <p class="flex justify-between"><span>N° Venta:</span><span class="font-bold">#{{ sale.venta_id }}</span></p>
      <p class="flex justify-between"><span>Vendedor:</span><span>{{ sale.vendedor }}</span></p>
      <p class="flex justify-between"><span>Cliente:</span><span>{{ sale.cliente }}</span></p>
      <p class="flex justify-between"><span>Pago:</span><span>{{ sale.metodo_pago }}</span></p>
    </div>

    <div v-if="sale.status === 'anulada'" class="text-center my-2">
      <span class="border border-red-600 text-red-600 px-3 py-0.5 font-bold text-sm tracking-widest">ANULADA</span>
    </div>

    <table class="w-full mb-2">
      <thead>
        <tr class="text-[10px] text-gray-500 border-b border-gray-200">
          <th class="text-left py-1">Artículo</th>
          <th class="text-center py-1">Cant</th>
          <th class="text-right py-1">Subt.</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, i) in sale.productos_vendidos" :key="i" class="text-[11px]">
          <td class="py-0.5">{{ item.nombre_producto }}</td>
          <td class="text-center py-0.5">{{ item.cantidad }}</td>
          <td class="text-right py-0.5">${{ item.subtotal.toFixed(2) }}</td>
        </tr>
      </tbody>
    </table>

    <div class="border-t border-gray-300 pt-1">
      <p class="flex justify-between text-sm font-bold">
        <span>TOTAL:</span>
        <span>${{ sale.total.toFixed(2) }}</span>
      </p>
    </div>

    <div class="text-center mt-4 text-[10px] text-gray-500">
      <p>¡Gracias por su compra!</p>
      <p>KioskoFlow v1.0</p>
    </div>
  </div>
</template>
