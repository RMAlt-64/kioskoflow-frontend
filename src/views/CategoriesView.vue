<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useCategoriesStore } from '@/stores/useCategoriesStore';
import ConfirmModal from '@/components/ConfirmModal.vue';
import { useToast } from '@/composables/useToast';

const store = useCategoriesStore();
const toast = useToast();
const showModal = ref(false);
const editingId = ref<number | null>(null);
const formName = ref('');

const showDeleteConfirm = ref(false);
const categoryToDelete = ref<number | null>(null);

const isSubmitting = ref(false);

onMounted(() => store.fetchAll());


function openCreate() {
  editingId.value = null
  formName.value = ''
  showModal.value = true
};

function openEdit(cat: { id: number; name: string }) {
  editingId.value = cat.id
  formName.value = cat.name
  showModal.value = true
};

async function save() {
  if (!formName.value.trim()) {
    toast.error('El nombre es obligatorio')
    return
  }
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try{
    if (editingId.value) {
      await store.update(editingId.value, formName.value)
      toast.success('Categoría actualizada correctamente')
    } else {
      await store.create(formName.value)
      toast.success('Categoría creada correctamente')
    }
    showModal.value = false;
  } catch (e: any) {
    toast.error(e.message || 'Error al guardar la categoría')
  } finally {
    isSubmitting.value = false;
  }
};

async function remove(id: number) {
  categoryToDelete.value = id
  showDeleteConfirm.value = true
};

async function confirmDelete() {
  if (categoryToDelete.value) {
    try {
      await store.remove(categoryToDelete.value)
      toast.success('Categoría eliminada correctamente')
    } catch (e: any) {
      toast.error(e.message || 'Error al eliminar la categoría')
    }
  }
  showDeleteConfirm.value = false
  categoryToDelete.value = null
};

function cancelDelete() {
  showDeleteConfirm.value = false
  categoryToDelete.value = null
};

</script>

<template>
  <div>
    <div class="flex justify-end mb-4">
      <button @click="openCreate" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        + Nueva Categoría
      </button>
    </div>

    <div v-if="store.loading" class="flex justify-center py-12">
      <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>

    <div v-else class="bg-white rounded-xl shadow-md overflow-hidden">
      <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-gray-50 text-gray-500 uppercase">
          <tr>
            <th class="p-3">ID</th>
            <th class="p-3">Nombre</th>
            <th class="p-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="cat in store.categories" :key="cat.id" class="border-t">
            <td class="p-3">{{ cat.id }}</td>
            <td class="p-3 font-medium">{{ cat.name }}</td>
            <td class="p-3 text-right space-x-2">
              <button @click="openEdit(cat)" class="text-blue-600 hover:underline text-sm">Editar</button>
              <button @click="remove(cat.id)" class="text-red-600 hover:underline text-sm">Eliminar</button>
            </td>
          </tr>
          <tr v-if="store.categories.length === 0">
            <td colspan="3" class="p-6 text-center text-gray-400">No hay categorías registradas.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showModal = false">
      <div class="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
        <h3 class="text-lg font-bold mb-4">{{ editingId ? 'Editar' : 'Nueva' }} Categoría</h3>
        <input
          v-model="formName"
          placeholder="Nombre de la categoría"
          class="w-full border rounded-lg px-3 py-2 mb-4"
          @keyup.enter="save"
        />
        <div class="flex justify-end gap-2">
          <button @click="showModal = false" class="px-4 py-2 text-gray-600 hover:text-white hover:bg-red-700 rounded-lg">Cancelar</button>
          <button @click="save" :disabled="isSubmitting" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Guardar</button>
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
