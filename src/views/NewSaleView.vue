<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useProductsStore } from '@/stores/useProductsStore'
import { useCustomersStore } from '@/stores/useCustomersStore'
import { useSalesStore } from '@/stores/useSalesStore'
import type { PaymentMethod } from '@/types'
import { useAuthStore } from '@/stores/useAuthStore'

const productsStore = useProductsStore()
const customersStore = useCustomersStore()
const salesStore = useSalesStore()
const authStore = useAuthStore()

const cart = ref<{ product_id: number; name: string; price: number; quantity: number; stock: number }[]>([])
const customerSearch = ref('');
const selectedCustomer = ref<{ customer_id: number; nombre: string; permite_credito:boolean } | null>(null);
const paymentMethod = ref<PaymentMethod>('Efectivo');
const successMessage = ref('');
const errorMessage = ref('');
const productSearch = ref('');
const isSubmitting = ref(false);

const filteredProducts = computed(() => {
  const q = productSearch.value.toLowerCase().trim()
  if (!q) return productsStore.products
  return productsStore.products.filter(p =>
    p.name.toLowerCase().includes(q)
  )
})

onMounted(async () => {
  await productsStore.fetchAll()
})

const subtotal = computed(() =>
  cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
)
const permiteCredito = computed(() => selectedCustomer.value?.permite_credito ?? false)

function addToCart(product: { id: number; name: string; price: number; stock: number }) {
  const existing = cart.value.find(item => item.product_id === product.id)
  if (existing) {
    if (existing.quantity < product.stock) existing.quantity++
    else alert('Stock insuficiente')
  } else {
    cart.value.push({ product_id: product.id, name: product.name, price: Number(product.price), quantity: 1, stock: product.stock })
  }
}

function removeFromCart(productId: number) {
  cart.value = cart.value.filter(item => item.product_id !== productId)
}

function updateQuantity(productId: number, qty: number) {
  const item = cart.value.find(i => i.product_id === productId)
  if (item) {
    if (qty <= 0) removeFromCart(productId)
    else if (qty <= item.stock) item.quantity = qty
  }
}

let searchTimer: ReturnType<typeof setTimeout>
function onCustomerSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (customerSearch.value.trim()) {
      customersStore.search(customerSearch.value.trim())
    }
  }, 300)
}

function selectCustomer(c: { customer_id: number; nombre: string; permite_credito:boolean }) {
  selectedCustomer.value = c;
  customerSearch.value = c.nombre;
  customersStore.searchResults = [];
}

async function submitSale() {
  successMessage.value = '';
  errorMessage.value = '';
  const currentUser = authStore.user

  if (!selectedCustomer.value || !currentUser?.id || cart.value.length === 0 || !paymentMethod.value) {
    errorMessage.value = 'Completá todos los campos requeridos.'
    return
  }
  if (isSubmitting.value) return
  isSubmitting.value = true
  try {
    const result = await salesStore.create({
      user_id: currentUser.id,
      customer_id: selectedCustomer.value?.customer_id,
      products: cart.value.map(item => ({ product_id: item.product_id, quantity: item.quantity })),
      payment_method: paymentMethod.value,
    })
    successMessage.value = `Venta #${result.sale_id} realizada por $${Number(result.total).toFixed(2)}`
    cart.value = []
    selectedCustomer.value = null
    customerSearch.value = ''
    await productsStore.fetchAll()
  } catch (e: any) {
    errorMessage.value = e.message || 'Error al procesar la venta'
  } finally {
    isSubmitting.value = false
  };
}
</script>

<template>
  <div>
    <div v-if="successMessage" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
      {{ successMessage }}
    </div>
    <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
      {{ errorMessage }}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-semibold mb-3">Productos</h3>
          <input
            v-model="productSearch"
            placeholder="Buscar producto..."
            class="w-full border rounded-lg px-3 py-2 mb-3"
          />
          <div v-if="productsStore.loading" class="flex justify-center py-12">
            <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
          <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
            <button
              v-for="prod in filteredProducts"
              :key="prod.id"
              @click="addToCart(prod)"
              :disabled="prod.stock === 0"
              class="text-left p-3 border rounded-lg hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <p class="font-medium text-sm">{{ prod.name }}</p>
              <p class="text-xs text-gray-500">${{ Number(prod.price).toFixed(2) }}</p>
              <p class="text-xs" :class="prod.stock <= 5 ? 'text-red-500' : 'text-gray-400'">Stock: {{ prod.stock }}</p>
            </button>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-semibold mb-3">Carrito</h3>
          <div v-if="cart.length === 0" class="text-gray-400 text-sm">Carrito vacío</div>
          <div v-else class="space-y-2 max-h-60 overflow-y-auto mb-3">
            <div v-for="item in cart" :key="item.product_id" class="flex items-center justify-between text-sm border-b pb-2">
              <div class="flex-1">
                <p class="font-medium">{{ item.name }}</p>
                <p class="text-gray-500">${{ Number(item.price).toFixed(2) }} c/u</p>
              </div>
              <div class="flex items-center gap-2">
                <button @click="updateQuantity(item.product_id, item.quantity - 1)" class="w-6 h-6 rounded bg-gray-200">-</button>
                <span class="w-6 text-center">{{ item.quantity }}</span>
                <button @click="updateQuantity(item.product_id, item.quantity + 1)" class="w-6 h-6 rounded bg-gray-200">+</button>
                <button @click="removeFromCart(item.product_id)" class="text-red-500 ml-2">✕</button>
              </div>
            </div>
          </div>
          <p class="text-lg font-bold text-right">Total: ${{ subtotal.toFixed(2) }}</p>
        </div>

        <div class="bg-white rounded-xl shadow-md p-4 space-y-4">
          <button
                @click="selectCustomer({ customer_id: 1, nombre: 'Consumidor Final', permite_credito: false })"
                class="w-full text-left px-3 py-2 mb-2 text-sky-700 bg-amber-400 rounded-lg hover:bg-sky-700 hover:text-amber-400 text-sm"
              >
                Consumidor Final
            </button>
          <div>
            <label class="block text-sm font-medium mb-1">Cliente</label>
            <div class="relative">
              <input
                v-model="customerSearch"
                @input="onCustomerSearch"
                placeholder="Buscar cliente..."
                class="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <div
                v-if="customersStore.searchResults.length > 0 && customerSearch.trim()"
                class="absolute top-full left-0 right-0 bg-white border rounded-b-lg shadow-lg z-10"
              >
                <button
                  v-for="c in customersStore.searchResults"
                  :key="c.customer_id"
                  @click="selectCustomer(c)"                                                                                                                                                                 
                  class="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                >
                  {{ c.nombre }}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1" >Vendedor</label>
            <div class="w-full border rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-700">
              {{ authStore.user?.username || 'Desconocido' }}
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Método de pago</label>
            <select v-model="paymentMethod" class="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="Efectivo">Efectivo</option>
              <option value="Débito">Débito</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Tarjeta de crédito">Tarjeta de crédito</option>
              <option value="Cuenta corriente":disabled="!permiteCredito">Cuenta Corriente (Fiado)</option>
            </select>
          </div>

          <button
            @click="submitSale"
            :disabled="cart.length === 0 || !selectedCustomer || !paymentMethod || isSubmitting"
            class="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cobrar ${{ subtotal.toFixed(2) }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
