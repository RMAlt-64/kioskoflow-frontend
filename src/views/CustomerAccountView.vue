<script setup lang="ts">
import { ref } from 'vue'
import { useCustomersStore } from '@/stores/useCustomersStore'
import { useCustomerAccountStore } from '@/stores/useCustomerAccountStore'

const customersStore = useCustomersStore()
const accountStore = useCustomerAccountStore()

const searchTerm = ref('');
const selectedCustomerId = ref<number | null>(null);
const selectedCustomerName = ref('');
const paymentAmount = ref(0);
const paymentDesc = ref('');
const message = ref('');
const isSubmitting = ref(false);

let searchTimer: ReturnType<typeof setTimeout>
function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (searchTerm.value.trim()) {
      customersStore.search(searchTerm.value.trim())
    }
  }, 300)
}

function selectCustomer(c: { customer_id: number; nombre: string }) {
  selectedCustomerId.value = c.customer_id
  selectedCustomerName.value = c.nombre
  searchTerm.value = c.nombre
  customersStore.searchResults = []
  accountStore.fetchBalance(c.customer_id)
  message.value = ''
}

async function registerPayment() {
  if (!selectedCustomerId.value || paymentAmount.value <= 0) return
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    const res = await accountStore.registerPayment({
      customer_id: selectedCustomerId.value,
      amount: paymentAmount.value,
      description: paymentDesc.value || undefined,
    })
    message.value = res.message
    paymentAmount.value = 0
    paymentDesc.value = ''
  } catch (e: any) {
    message.value = e.message || 'Error al registrar pago'
  } finally {
    isSubmitting.value = false;
  };
}
</script>

<template>
  <div>
    <div class="bg-white rounded-xl shadow-md p-6 mb-6">
      <label class="block text-sm font-medium text-gray-700 mb-1">Buscar Cliente</label>
      <div class="relative">
        <input
          v-model="searchTerm"
          @input="onSearch"
          placeholder="Buscar por nombre o DNI..."
          class="w-full border rounded-lg px-3 py-2"
        />
        <div
          v-if="customersStore.searchResults.length > 0 && searchTerm.trim()"
          class="absolute top-full left-0 right-0 bg-white border rounded-b-lg shadow-lg z-10"
        >
          <button
            v-for="c in customersStore.searchResults"
            :key="c.customer_id"
            @click="selectCustomer(c)"
            class="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
          >
            <span class="font-medium">{{ c.nombre }}</span>
            <span v-if="!c.permite_credito" class="text-red-500 ml-2 text-xs">(Sin crédito)</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="message" class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg mb-4">
      {{ message }}
    </div>

    <div v-if="accountStore.balance" class="bg-white rounded-xl shadow-md p-6 mb-6">
      <h3 class="text-lg font-semibold mb-4">Resumen de {{ accountStore.balance.name }}</h3>
      <div class="grid grid-cols-3 gap-4 text-center">
        <div class="bg-red-50 rounded-lg p-4">
          <p class="text-sm text-gray-500">Total Comprado</p>
          <p class="text-xl font-bold text-red-600">${{ Number(accountStore.balance.total_comprado).toFixed(2) }}</p>
        </div>
        <div class="bg-green-50 rounded-lg p-4">
          <p class="text-sm text-gray-500">Total Pagado</p>
          <p class="text-xl font-bold text-green-600">${{ Number(accountStore.balance.total_pagado).toFixed(2) }}</p>
        </div>
        <div class="bg-blue-50 rounded-lg p-4">
          <p class="text-sm text-gray-500">Saldo Actual</p>
          <p
            class="text-xl font-bold"
            :class="Number(accountStore.balance.saldo_actual) > 0 ? 'text-red-600' : 'text-green-600'"
          >
            ${{ Number(accountStore.balance.saldo_actual).toFixed(2) }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="selectedCustomerId" class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-semibold mb-4">Registrar Pago</h3>
      <div class="space-y-3 max-w-md">
        <input
          v-model.number="paymentAmount"
          type="number"
          step="0.01"
          placeholder="Monto del pago"
          class="w-full border rounded-lg px-3 py-2"
        />
        <input
          v-model="paymentDesc"
          placeholder="Descripción (opcional)"
          class="w-full border rounded-lg px-3 py-2"
        />
        <button
          @click="registerPayment"
          :disabled="paymentAmount <= 0 || isSubmitting"
          class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          Registrar Pago
        </button>
      </div>
    </div>
  </div>
</template>
