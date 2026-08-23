<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/useAuthStore'
import ToastContainer from '@/components/ToastContainer.vue'


const route = useRoute();    // para leer la ruta actual
const router = useRouter();  // para navegar
const authStore = useAuthStore();


const navigation = computed(() => {
  const items = [
    { name: 'Dashboard', path: '/', icon: '📊' },
    { name: 'Productos', path: '/productos', icon: '📦' },
    { name: 'Categorías', path: '/categorias', icon: '🏷️' },
    { name: 'Proveedores', path: '/proveedores', icon: '🚚' },
    { name: 'Clientes', path: '/clientes', icon: '👤' },
    { name: 'Nueva Venta', path: '/ventas/nueva', icon: '🛒' },
    { name: 'Historial Ventas', path: '/ventas/historial', icon: '📋' },
    { name: 'Cuenta Corriente', path: '/cuenta-corriente', icon: '💰' },
    { name: 'Reportes', path: '/reportes', icon: '📈' },
  ]

  // Solo agregar "Usuarios" si es admin
  if (authStore.user?.role === 'Administrador') {
    items.push({ name: 'Usuarios', path: '/usuarios', icon: '🔑' })
  }

  return items
})

const pageTitle = computed(() => {
  const currentItem = navigation.value.find(item => item.path === route.path)
  return currentItem ? currentItem.name : 'Dashboard'
})

function handleLogout() {
  authStore.logout()
  router.push('/login');
}
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <ToastContainer />
    <aside class="w-64 bg-gray-900 text-white flex flex-col shrink-0">
      <div class="p-5 border-b border-gray-700">
        <h1 class="text-xl font-bold tracking-wide">🏪 KioskoFlow</h1>
      </div>
      <nav class="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1">
        <router-link
          v-for="item in navigation"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
          :class="route.path === item.path ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'"
        >
          <span>{{ item.icon }}</span>
          <span>{{ item.name }}</span>
        </router-link>
      </nav>
      <button @click="handleLogout" class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-gray-300 hover:bg-red-700 hover:text-white">
        <span>🚪</span>
        <span>Cerrar Sesión</span>
      </button>
      <div class="p-4 border-t border-gray-700 text-xs text-gray-500">
        KioskoFlow v1.0
      </div>
    </aside>
    <main class="flex-1 overflow-y-auto modern-scroll p-6">
      <div class="max-w-7xl mx-auto">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">{{ pageTitle }}</h2>
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Oculta la barra de scroll pero mantiene el scroll funcional */
.no-scrollbar {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
}
.no-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome/Safari/Edge */
}
</style>
