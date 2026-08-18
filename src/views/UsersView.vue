<script setup lang="ts">
import { ref } from 'vue';
import { useUsersStore } from '@/stores/useUsersStore';
import { onMounted } from 'vue';

const store = useUsersStore()
const username = ref('')
const role = ref<'Administrador' | 'Empleado'>('Empleado')
const message = ref('');
const isSubmitting = ref(false);

onMounted(async () => {
  await store.fetchUsers()
})

async function create() {
  if (!username.value.trim()) return;
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    const user = await store.create({ username: username.value, role: role.value })
    message.value = `Usuario "${user.username}" creado como ${user.role}`
    username.value = ''
    role.value = 'Empleado'
  } catch (e: any) {
    message.value = e.message || 'Error al crear usuario'
  } finally {
    isSubmitting.value = false;
  };
}
</script>

<template>
  <div>
    <div v-if="message" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
      {{ message }}
    </div>

    <div class="bg-white rounded-xl shadow-md p-6 max-w-md">
      <h3 class="text-lg font-semibold mb-4">Crear Usuario</h3>
      <div class="space-y-3">
        <input
          v-model="username"
          placeholder="Nombre de usuario"
          class="w-full border rounded-lg px-3 py-2"
          @keyup.enter="create"
        />
        <select v-model="role" class="w-full border rounded-lg px-3 py-2">
          <option value="Empleado">Empleado</option>
          <option value="Administrador">Administrador</option>
        </select>
        <button
          @click="create"
          :disabled="!username.trim() || isSubmitting"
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
</template>
