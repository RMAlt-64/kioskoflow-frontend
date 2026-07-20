<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/useAuthStore';

const authStore = useAuthStore();
const router = useRouter();

const username = ref('');
const password = ref('');
const error = ref('');

async function handleLogin() {
  error.value = '';
  try {
    await authStore.login(username.value, password.value);
    
    router.push({ name: 'dashboard' });
  } catch (err: any) {
    error.value = err.message || 'Usuario o contraseña incorrectos';
  }
}
</script>

<template>
  <div class="login-container min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-xl shadow-md w-full max-w-sm">
      <h1 class="text-3xl font-bold text-center text-gray-800 mb-8">KioskoFlow</h1>
      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="username">Usuario:</label>
          <input id="username" v-model="username" type="text" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label for="password">Password:</label>
          <input id="password" v-model="password" type="password" required  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        </div>
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">Iniciar Sesión</button>
        <p v-if="error" class="text-red-500 text-sm text-center mt-2">{{ error }}</p>
      </form>
    </div>
  </div>
</template>