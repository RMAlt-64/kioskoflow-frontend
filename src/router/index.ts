import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'
import ProductsView from '@/views/ProductsView.vue'
import CategoriesView from '@/views/CategoriesView.vue'
import ProvidersView from '@/views/ProvidersView.vue'
import CustomersView from '@/views/CustomersView.vue'
import NewSaleView from '@/views/NewSaleView.vue'
import SalesHistoryView from '@/views/SalesHistoryView.vue'
import CustomerAccountView from '@/views/CustomerAccountView.vue'
import UsersView from '@/views/UsersView.vue'
import ReportsView from '@/views/ReportsView.vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'
import { useAuthStore } from '@/stores/useAuthStore'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', name: 'dashboard', component: DashboardView },
        { path: 'productos', name: 'products', component: ProductsView },
        { path: 'categorias', name: 'categories', component: CategoriesView },
        { path: 'proveedores', name: 'providers', component: ProvidersView },
        { path: 'clientes', name: 'customers', component: CustomersView },
        { path: 'ventas/nueva', name: 'new-sale', component: NewSaleView },
        { path: 'ventas/historial', name: 'sales-history', component: SalesHistoryView },
        { path: 'cuenta-corriente', name: 'customer-account', component: CustomerAccountView },
        { path: 'usuarios', name: 'users', component: UsersView },
        { path: 'reportes', name: 'reports', component: ReportsView },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Si no está autenticado y no va al login → redirigir al login
  if (!authStore.isAuthenticated && to.name !== 'login') {
    next({ name: 'login' })
  } else if (authStore.isAuthenticated && to.name === 'login') {
    // Si ya está autenticado y va al login → redirigir al dashboard
    next({ name: 'dashboard' })
  } else {
    next()
  }

})

export default router
