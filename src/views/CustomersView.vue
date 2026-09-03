<script setup lang="ts">
import { ref } from 'vue'
import { useCustomersStore } from '@/stores/useCustomersStore'
import { useCustomerAccountStore } from '@/stores/useCustomerAccountStore'
import { useToast } from '@/composables/useToast'
import type { Customer } from '@/types'

const customersStore = useCustomersStore()
const accountStore = useCustomerAccountStore()
const toast = useToast()

const searchTerm = ref('');
const selectedCustomerId = ref<number | null>(null);
const paymentAmount = ref(0);
const paymentDesc = ref('');
const isSubmitting = ref(false);
const showModal = ref(false);
const editingId = ref<number | null>(null);
const form = ref({ name: '', lastName: '', phone: '', DNI: '', creditMax: 0, allow_credit: false });

let searchTimer: ReturnType<typeof setTimeout>

function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (searchTerm.value.trim()) {
      customersStore.search(searchTerm.value.trim())
    }
  }, 300)
}

async function selectCustomer(c: { customer_id: number; nombre: string; permite_credito: boolean }) {
  selectedCustomerId.value = c.customer_id
  searchTerm.value = c.nombre
  customersStore.searchResults = []
  await Promise.all([
    accountStore.fetchBalance(c.customer_id),
    accountStore.fetchHistory(c.customer_id),
    customersStore.fetchById(c.customer_id),
  ])
}

async function registerPayment() {
  if (!selectedCustomerId.value || paymentAmount.value <= 0) return
  if (isSubmitting.value) return
  isSubmitting.value = true
  try {
    const res = await accountStore.registerPayment({
      customer_id: selectedCustomerId.value,
      amount: paymentAmount.value,
      description: paymentDesc.value || undefined,
    })
    toast.success(res.message || 'Pago registrado correctamente')
    paymentAmount.value = 0
    paymentDesc.value = ''
    await accountStore.fetchHistory(selectedCustomerId.value)
  } catch (e: any) {
    toast.error(e.message || 'Error al registrar pago')
  } finally {
    isSubmitting.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.value = { name: '', lastName: '', phone: '', DNI: '', creditMax: 0, allow_credit: false }
  showModal.value = true
}

function openEdit(c: Customer) {
  editingId.value = c.id
  form.value = {
    name: c.name,
    lastName: c.lastName || '',
    phone: c.phone || '',
    DNI: c.DNI || '',
    creditMax: c.creditMax ?? 0,
    allow_credit: c.allow_credit,
  }
  showModal.value = true
}

async function saveCustomer() {
  if (!form.value.name.trim()) {
    toast.error('El nombre es obligatorio')
    return
  }
  if (isSubmitting.value) return
  isSubmitting.value = true
  try {
    if (editingId.value) {
      await customersStore.update(editingId.value, form.value)
      toast.success(`Cliente "${form.value.name}" actualizado correctamente`)
      await accountStore.fetchBalance(selectedCustomerId.value!)
    } else {
      const created = await customersStore.create(form.value)
      toast.success(`Cliente "${form.value.name}" creado correctamente`)
      await selectCustomer({ customer_id: created.id, nombre: created.name, permite_credito: created.allow_credit })
    }
    showModal.value = false
  } catch (e: any) {
    toast.error(e.message || 'Error al guardar el cliente')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-4">
      <div></div>
      <button @click="openCreate" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        + Nuevo Cliente
      </button>
    </div>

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
            <span class="text-gray-500 ml-2">DNI: {{ c.dni }}</span>
            <span v-if="!c.permite_credito" class="text-red-500 ml-2 text-xs">(Sin crédito)</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="customersStore.selectedCustomer" class="bg-white rounded-xl shadow-md p-6 mb-6">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-semibold">{{ customersStore.selectedCustomer.name }} {{ customersStore.selectedCustomer.lastName }}</h3>
        <button @click="openEdit(customersStore.selectedCustomer)" class="text-blue-600 hover:text-blue-800 text-sm font-semibold">
          ✏️ Editar
        </button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
        <div>
          <p class="text-gray-500">DNI</p>
          <p class="font-medium">{{ customersStore.selectedCustomer.DNI || 'Sin especificar' }}</p>
        </div>
        <div>
          <p class="text-gray-500">Teléfono</p>
          <p class="font-medium">{{ customersStore.selectedCustomer.phone || 'Sin especificar' }}</p>
        </div>
        <div>
          <p class="text-gray-500">Crédito máx.</p>
          <p class="font-medium">${{ Number(customersStore.selectedCustomer.creditMax ?? 0).toFixed(2) }}</p>
        </div>
        <div>
          <p class="text-gray-500">Estado</p>
          <span
            class="px-2 py-1 text-xs font-semibold rounded-full"
            :class="customersStore.selectedCustomer.allow_credit ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
          >
            {{ customersStore.selectedCustomer.allow_credit ? 'Crédito habilitado' : 'Sin crédito' }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="accountStore.balance" class="bg-white rounded-xl shadow-md p-6 mb-6">
      <h3 class="text-lg font-semibold mb-4">Cuenta Corriente de {{ accountStore.balance.name }}</h3>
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

    <div v-if="customersStore.selectedCustomer" class="bg-white rounded-xl shadow-md p-6 mb-6">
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
          :disabled="paymentAmount <= 0 || isSubmitting || !customersStore.selectedCustomer.allow_credit"
          class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          Registrar Pago
        </button>
        <p v-if="customersStore.selectedCustomer && !customersStore.selectedCustomer.allow_credit" class="text-xs text-red-500">
          Este cliente no tiene habilitada la cuenta corriente.
        </p>
      </div>
    </div>

    <div v-if="accountStore.movements.length > 0" class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-semibold mb-4">Historial de Movimientos</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-gray-500 uppercase text-xs border-b">
              <th class="pb-2 text-left">Fecha</th>
              <th class="pb-2 text-left">Tipo</th>
              <th class="pb-2 text-right">Monto</th>
              <th class="pb-2 text-left">Descripción</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mv in accountStore.movements" :key="mv.id" class="border-b">
              <td class="py-2">{{ new Date(mv.createdAt!).toLocaleString('es-AR') }}</td>
              <td class="py-2">
                <span
                  class="px-2 py-0.5 text-xs font-semibold rounded-full"
                  :class="mv.type === 'debit' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'"
                >
                  {{ mv.type === 'debit' ? 'Compra (debe)' : 'Pago' }}
                </span>
              </td>
              <td class="py-2 text-right font-medium" :class="mv.type === 'debit' ? 'text-red-600' : 'text-green-600'">
                {{ mv.type === 'debit' ? '-' : '+' }}${{ Number(mv.amount).toFixed(2) }}
              </td>
              <td class="py-2">{{ mv.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showModal = false">
      <div class="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
        <h3 class="text-lg font-bold mb-4">{{ editingId ? 'Editar Cliente' : 'Nuevo Cliente' }}</h3>
        <div class="space-y-3">
          <div class="flex gap-3">
            <input v-model="form.name" placeholder="Nombre *" class="w-1/2 border rounded-lg px-3 py-2" />
            <input v-model="form.lastName" placeholder="Apellido" class="w-1/2 border rounded-lg px-3 py-2" />
          </div>
          <div class="flex gap-3">
            <input v-model="form.phone" placeholder="Teléfono" class="w-1/2 border rounded-lg px-3 py-2" />
            <input v-model="form.DNI" placeholder="DNI" class="w-1/2 border rounded-lg px-3 py-2" />
          </div>
          <div class="flex gap-3 items-center">
            <input v-model.number="form.creditMax" type="number" step="0.01" placeholder="Crédito máximo" class="flex-1 border rounded-lg px-3 py-2" />
            <label class="flex items-center gap-2 text-sm">
              <input v-model="form.allow_credit" type="checkbox" class="accent-blue-600" />
              Permitir crédito
            </label>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-4">
          <button @click="showModal = false" class="px-4 py-2 hover:text-white hover:bg-red-700 rounded-lg">Cancelar</button>
          <button @click="saveCustomer" :disabled="isSubmitting" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Guardar</button>
        </div>
      </div>
    </div>
  </div>
</template>
