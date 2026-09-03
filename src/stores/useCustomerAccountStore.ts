import { ref } from 'vue'
import { defineStore } from 'pinia'
import { customerAccountsService } from '@/services/customerAccounts'
import type { CustomerBalance, CustomerAccount } from '@/types'

export const useCustomerAccountStore = defineStore('customerAccount', () => {
  const balance = ref<CustomerBalance | null>(null)
  const movements = ref<CustomerAccount[]>([])
  const loading = ref(false)

  async function fetchBalance(customerId: number) {
    loading.value = true
    try {
      balance.value = await customerAccountsService.getBalance(customerId)
    } finally {
      loading.value = false
    }
  }

  async function fetchHistory(customerId: number) {
    movements.value = await customerAccountsService.getHistory(customerId)
  }

  async function registerPayment(data: { customer_id: number; amount: number; description?: string }) {
    const result = await customerAccountsService.registerPayment(data)
    if (balance.value && balance.value.customer_id === data.customer_id) {
      balance.value.total_pagado = Number(balance.value.total_pagado) + data.amount
      balance.value.saldo_actual = Number(balance.value.saldo_actual) - data.amount
    }
    return result
  }

  return { balance, movements, loading, fetchBalance, fetchHistory, registerPayment }
})
