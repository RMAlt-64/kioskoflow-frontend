<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useProductsStore } from '@/stores/useProductsStore';
import { useCategoriesStore } from '@/stores/useCategoriesStore';
import { useProvidersStore } from '@/stores/useProvidersStore';
import ConfirmModal from '@/components/ConfirmModal.vue';

const productsStore = useProductsStore();
const categoriesStore = useCategoriesStore();
const providersStore = useProvidersStore();

const showDeleteConfirm = ref(false);
const productToDelete = ref<number | null>(null);

const showModal = ref(false);
const editingId = ref<number | null>(null);
const form = ref({ name: '', price: 0, stock: 0, category_id: 0, provider_id: 0 });
const isSubmitting = ref(false);

const formError = ref('');

onMounted(async () => {
  await Promise.all([
    productsStore.fetchAll(),
    categoriesStore.fetchAll(),
    providersStore.fetchAll(),
  ])
})

function openCreate() {
  editingId.value = null
  form.value = { name: '', price: 0, stock: 0, category_id: 0, provider_id: 0 }
  showModal.value = true
}

function openEdit(prod: { id: number; name: string; price: number; stock: number; category_id: number; provider_id: number }) {
  editingId.value = prod.id
  form.value = { name: prod.name, price: prod.price, stock: prod.stock, category_id: prod.category_id, provider_id: prod.provider_id }
  showModal.value = true
}

async function save() {
  formError.value = ''
  if (isSubmitting.value) return
  isSubmitting.value = true;
  try{
    if (!form.value.name.trim()) {
      formError.value = 'El nombre es obligatorio'
      return
    }
    if (form.value.price <= 0) {
      formError.value = 'El precio debe ser mayor a 0'
      return
    }
    if (form.value.category_id === 0) {
      formError.value = 'Seleccioná una categoría'
      return
    }
    if (form.value.provider_id === 0) {
      formError.value = 'Seleccioná un proveedor'
      return
    }
    if (editingId.value) {
      await productsStore.update(editingId.value, form.value)
    } else {
      await productsStore.create(form.value)
    }
    showModal.value = false
  }
  catch (error) {
    formError.value = 'Ocurrió un error al guardar el producto'
  }
  finally {
    isSubmitting.value = false;
  }
};

async function remove(id: number) {
  productToDelete.value = id
  showDeleteConfirm.value = true
};

async function confirmDelete() {
  if (productToDelete.value) {
    await productsStore.remove(productToDelete.value)
  }
  showDeleteConfirm.value = false
  productToDelete.value = null
}

function cancelDelete() {
  showDeleteConfirm.value = false
  productToDelete.value = null
}

const categoryName = (id: number) => categoriesStore.categories.find(c => c.id === id)?.name ?? '-'
const providerName = (id: number) => providersStore.providers.find(p => p.id === id)?.name ?? '-'
</script>

<template>
  <div>
    <div class="flex justify-end mb-4">
      <button @click="openCreate" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        + Nuevo Producto
      </button>
    </div>

    <div v-if="productsStore.loading" class="flex justify-center py-12">
      <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>
    <div v-else class="bg-white rounded-xl shadow-md overflow-hidden">
      <div class="overflow-x-auto">
      <table class="text-sm text-left w-full">
        <thead class="bg-gray-50 text-gray-500 uppercase">
          <tr>
            <th class="p-3">ID</th>
            <th class="p-3">Nombre</th>
            <th class="p-3">Precio</th>
            <th class="p-3">Stock</th>
            <th class="p-3">Categoría</th>
            <th class="p-3">Proveedor</th>
            <th class="p-3 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="prod in productsStore.products" :key="prod.id" class="border-t">
            <td class="p-3">{{ prod.id }}</td>
            <td class="p-3 font-medium">{{ prod.name }}</td>
            <td class="p-3">${{ Number(prod.price).toFixed(2) }}</td>
            <td class="p-3">
              <span :class="prod.stock <= 5 ? 'text-red-600 font-bold' : ''">{{ prod.stock }}</span>
            </td>
            <td class="p-3">{{ categoryName(prod.category_id) }}</td>
            <td class="p-3">{{ providerName(prod.provider_id) }}</td>
            <td class="p-3 text-right space-x-4">
              <button @click="openEdit(prod)" class="text-blue-600 hover:underline text-sm">Editar</button>
              <button @click="remove(prod.id)" class="text-red-600 hover:underline text-sm">Eliminar</button>
            </td>
          </tr>
          <tr v-if="productsStore.products.length === 0">
            <td colspan="7" class="p-6 text-center text-gray-400">No hay productos registrados.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showModal = false">
      <div class="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
        <h3 class="text-lg font-bold mb-4">{{ editingId ? 'Editar' : 'Nuevo' }} Producto</h3>
        <div class="space-y-3">
          <input v-model="form.name" placeholder="Nombre del producto" class="w-full border rounded-lg px-3 py-2" />
          <div class="flex gap-3">
            <input v-model.number="form.price" type="number" step="0.01" placeholder="Precio" class="w-1/2 border rounded-lg px-3 py-2" />
            <input v-model.number="form.stock" type="number" placeholder="Stock" class="w-1/2 border rounded-lg px-3 py-2" />
          </div>
          <select v-model.number="form.category_id" class="w-full border rounded-lg px-3 py-2">
            <option :value="0" disabled>Seleccionar categoría</option>
            <option v-for="cat in categoriesStore.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
          <select v-model.number="form.provider_id" class="w-full border rounded-lg px-3 py-2">
            <option :value="0" disabled>Seleccionar proveedor</option>
            <option v-for="prov in providersStore.providers" :key="prov.id" :value="prov.id">{{ prov.name }}</option>
          </select>
          <p v-if="formError" class="text-red-500 text-sm mb-2">{{ formError }}</p>
        </div>
        
        <div class="flex justify-end gap-2 mt-4">
          <button @click="showModal = false" class="px-4 py-2 text-gray-600 hover:bg-red-600 hover:text-mauve-100 cursor-pointer">Cancelar</button>
          <button @click="save" :disabled="isSubmitting" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer">Guardar</button>
        </div>
      </div>
    </div>
    <ConfirmModal
      :show="showDeleteConfirm"
      title="Eliminar Producto"
      message="¿Estás seguro? Esta acción no se puede deshacer."
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
