<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useProvidersStore } from '@/stores/useProvidersStore';
import ConfirmModal from '@/components/ConfirmModal.vue';
import { useToast } from '@/composables/useToast';

const store = useProvidersStore()
const toast = useToast()
const showModal = ref(false)
const editingId = ref<number | null>(null)
const form = ref({ name: '', phone: '', direction: '' })

const showDeleteConfirm = ref(false);
const providerToDelete = ref<number | null>(null);
const isSubmitting = ref(false);

onMounted(() => store.fetchAll())

function openCreate() {
  editingId.value = null
  form.value = { name: '', phone: '', direction: '' }
  showModal.value = true
}

function openEdit(prov: { id: number; name: string; phone: string | null; direction: string | null }) {
  editingId.value = prov.id
  form.value = { name: prov.name, phone: prov.phone || '', direction: prov.direction || '' }
  showModal.value = true
}

async function save() {
  if (!form.value.name.trim()) {
    toast.error('El nombre es obligatorio')
    return
  }
  const data = { ...form.value, phone: form.value.phone || null, direction: form.value.direction || null };
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try{
    if (editingId.value) {
      await store.update(editingId.value, data)
      toast.success('Proveedor actualizado correctamente')
    } else {
      await store.create(data)
      toast.success('Proveedor creado correctamente')
    }
    showModal.value = false
  } catch (e: any) {
    toast.error(e.message || 'Error al guardar el proveedor')
  } finally {
    isSubmitting.value = false;
  };
}

async function remove(id: number) {
  providerToDelete.value = id
  showDeleteConfirm.value = true
};

async function confirmDelete() {
  if (providerToDelete.value) {
    try {
      await store.remove(providerToDelete.value)
      toast.success('Proveedor eliminado correctamente')
    } catch (e: any) {
      toast.error(e.message || 'Error al eliminar el proveedor')
    }
  }
  showDeleteConfirm.value = false
  providerToDelete.value = null
};

function cancelDelete() {
  showDeleteConfirm.value = false
  providerToDelete.value = null
};

</script>

<template>
  <div>
    <div class="flex justify-end mb-4">
      <button @click="openCreate" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        + Nuevo Proveedor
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
            <th class="p-3">Teléfono</th>
            <th class="p-3">Dirección</th>
            <th class="p-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="prov in store.providers" :key="prov.id" class="border-t">
            <td class="p-3">{{ prov.id }}</td>
            <td class="p-3 font-medium">{{ prov.name }}</td>
            <td class="p-3">{{ prov.phone || '-' }}</td>
            <td class="p-3">{{ prov.direction || '-' }}</td>
            <td class="p-3 text-right space-x-2">
              <button @click="openEdit(prov)" class="text-blue-600 hover:underline text-sm">Editar</button>
              <button @click="remove(prov.id)" class="text-red-600 hover:underline text-sm">Eliminar</button>
            </td>
          </tr>
          <tr v-if="store.providers.length === 0">
            <td colspan="5" class="p-6 text-center text-gray-400">No hay proveedores registrados.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showModal = false">
      <div class="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
        <h3 class="text-lg font-bold mb-4">{{ editingId ? 'Editar' : 'Nuevo' }} Proveedor</h3>
        <div class="space-y-3">
          <input v-model="form.name" placeholder="Nombre" class="w-full border rounded-lg px-3 py-2" />
          <input v-model="form.phone" placeholder="Teléfono" class="w-full border rounded-lg px-3 py-2" />
          <input v-model="form.direction" placeholder="Dirección" class="w-full border rounded-lg px-3 py-2" />
        </div>
        <div class="flex justify-end gap-2 mt-4">
          <button @click="showModal = false" class="px-4 py-2 hover:text-white hover:bg-red-700 rounded-lg">Cancelar</button>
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
