import { api } from './api'
import type { CustomerAccount, CustomerBalance } from '@/types'

export const customerAccountsService = {
  registerPayment: (data: { customer_id: number; amount: number; description?: string }) =>
    api.post<{ message: string; movement: CustomerAccount }>('/customer-accounts/payment', data),
  getBalance: (customerId: number) =>
    api.get<CustomerBalance>(`/customer-accounts/balance/${customerId}`),
  getHistory: (customerId: number) =>
    api.get<CustomerAccount[]>(`/customer-accounts/history/${customerId}`),
}
