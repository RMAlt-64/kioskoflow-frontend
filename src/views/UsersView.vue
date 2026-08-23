<script setup lang="ts">
import { ref } from 'vue';
import { useUsersStore } from '@/stores/useUsersStore';
import { onMounted } from 'vue';
import { useToast } from '@/composables/useToast';

const store = useUsersStore()
const toast = useToast();
const username = ref('')
const role = ref<'Administrador' | 'Empleado'>('Empleado')
const password = ref('')
const isSubmitting = ref(false);

onMounted(async () => {
  await store.fetchUsers()
})

async function create() {
  if (password.value.length < 6) {
    toast.error('La contraseña debe tener al menos 6 caracteres');
    return;
  };
  if (!username.value.trim()) return;
  if (isSubmitting.value) return;
  isSubmitting.value = true;

  try {
    const user = await store.create({ username: username.value, password: password.value, role: role.value })
    toast.success(`Usuario "${user.username}" creado como ${user.role}`)
    username.value = '';
    password.value = '';
    role.value = 'Empleado'
  } catch (e: any) {
    toast.error(e.message || 'Error al crear usuario')
  } finally {
    isSubmitting.value = false;
  };
}
</script>

<template>
  <div>
    <div class="bg-white rounded-xl shadow-md p-6 max-w-md">
      <h3 class="text-lg font-semibold mb-4">Crear Usuario</h3>
      <div class="space-y-3">
        <input
          v-model="username"
          placeholder="Nombre de usuario"
          class="w-full border rounded-lg px-3 py-2"
          @keyup.enter="create"
        />
        <input
            v-model="password"
            type="password"
            placeholder="Contraseña"
            class="w-full border rounded-lg px-3 py-2"
        />
        <select v-model="role" class="w-full border rounded-lg px-3 py-2">
          <option value="Empleado">Empleado</option>
          <option value="Administrador">Administrador</option>
        </select>
        <button
          @click="create"
          :disabled="!username.trim() || isSubmitting || password.length < 6"
          class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          Crear Usuario
        </button>
      </div>
    </div>

    <div v-if="store.users.length > 0" class="bg-white rounded-xl shadow-md p-6 mt-6">
      <h3 class="text-lg font-semibold mb-4">Usuarios Registrados</h3>
      <div v-if="store.loading" class="flex justify-center py-12">
        <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
      <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead>
          <tr class="text-gray-500 uppercase">
            <th class="pb-2">ID</th>
            <th class="pb-2">Usuario</th>
            <th class="pb-2">Rol</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in store.users" :key="user.id" class="border-t">
            <td class="py-2">{{ user.id }}</td>
            <td class="py-2">{{ user.username }}</td>
            <td class="py-2">{{ user.role }}</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  </div>
</template>
