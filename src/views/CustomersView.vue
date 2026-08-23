<script setup lang="ts">
import { ref } from 'vue'
import { useCustomersStore } from '@/stores/useCustomersStore'
import { useToast } from '@/composables/useToast'

const store = useCustomersStore()
const toast = useToast()
const searchTerm = ref('');
const showCreate = ref(false);
const createForm = ref({ name: '', lastName: '', phone: '', DNI: '', creditMax: 0, allow_credit: false });
const isSubmitting = ref(false);

let searchTimer: ReturnType<typeof setTimeout>

function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (searchTerm.value.trim()) {
      store.search(searchTerm.value.trim())
    }
  }, 300)
}

function selectCustomer(c: { customer_id: number; nombre: string; dni: string }) {
  searchTerm.value = c.nombre
  store.searchResults = []
}

async function createCustomer() {
  if (!createForm.value.name.trim()) {
    toast.error('El nombre es obligatorio')
    return
  }
  if (isSubmitting.value) return;
  isSubmitting.value = true
  try{
    await store.create(createForm.value)
    toast.success(`Cliente "${createForm.value.name}" creado correctamente`)
    showCreate.value = false
    createForm.value = { name: '', lastName: '', phone: '', DNI: '', creditMax: 0, allow_credit: false }
  } catch (e: any) {
    toast.error(e.message || 'Error al crear el cliente')
  } finally {
    isSubmitting.value = false
  };
}
</script>

<template>
  <div>
    <div class="flex justify-end mb-4">
      <button @click="showCreate = true" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        + Nuevo Cliente
      </button>
    </div>

    <div class="bg-white rounded-xl shadow-md p-6 mb-6">
      <label class="block text-sm font-medium text-gray-700 mb-1">Buscar Cliente</label>
      <div class="relative">
        <input
          v-model="searchTerm"
          @input="onSearchInput"
          placeholder="Buscar por nombre o DNI..."
          class="w-full border rounded-lg px-3 py-2"
        />
        <div
          v-if="store.searchResults.length > 0 && searchTerm.trim()"
          class="absolute top-full left-0 right-0 bg-white border rounded-b-lg shadow-lg z-10"
        >
          <button
            v-for="c in store.searchResults"
            :key="c.customer_id"
            @click="selectCustomer(c)"
            class="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
          >
            <span class="font-medium">{{ c.nombre }}</span>
            <span class="text-gray-500 ml-2">DNI: {{ c.dni }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showCreate" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showCreate = false">
      <div class="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
        <h3 class="text-lg font-bold mb-4">Nuevo Cliente</h3>
        <div class="space-y-3">
          <div class="flex gap-3">
            <input v-model="createForm.name" placeholder="Nombre *" class="w-1/2 border rounded-lg px-3 py-2" />
            <input v-model="createForm.lastName" placeholder="Apellido" class="w-1/2 border rounded-lg px-3 py-2" />
          </div>
          <div class="flex gap-3">
            <input v-model="createForm.phone" placeholder="Teléfono" class="w-1/2 border rounded-lg px-3 py-2" />
            <input v-model="createForm.DNI" placeholder="DNI" class="w-1/2 border rounded-lg px-3 py-2" />
          </div>
          <div class="flex gap-3 items-center">
            <input v-model.number="createForm.creditMax" type="number" step="0.01" placeholder="Crédito máximo" class="flex-1 border rounded-lg px-3 py-2" />
            <label class="flex items-center gap-2 text-sm">
              <input v-model="createForm.allow_credit" type="checkbox" class="accent-blue-600" />
              Permitir crédito
            </label>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-4">
          <button @click="showCreate = false" class="px-4 py-2 hover:text-white hover:bg-red-700 rounded-lg">Cancelar</button>
          <button @click="createCustomer" :disabled="isSubmitting" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Guardar</button>
        </div>
      </div>
    </div>
  </div>
</template>
