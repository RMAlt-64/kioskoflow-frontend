export interface Category {
  id: number
  name: string
}

export interface Provider {
  id: number
  name: string
  phone: string | null
  direction: string | null
}

export interface Product {
  id: number
  name: string
  price: number
  stock: number
  category_id: number
  provider_id: number
  category?: Category
  provider?: Provider
}

export interface Customer {
  id: number
  name: string
  lastName: string | null
  phone: string | null
  DNI: string | null
  creditMax: number | null
  allow_credit: boolean
}

export interface User {
  id: number
  username: string
  role: 'Administrador' | 'Empleado'
}

export interface Sale {
  id: number
  total: number
  customer_id: number
  user_id: number
  paymentMethod: PaymentMethod
  createdAt?: string
  customer?: Customer
  user?: User
  details?: SaleDetail[]
}

export interface SaleDetail {
  id: number
  sale_id: number
  product_id: number
  quantity: number
  unit_price: number
  product?: Product
}

export type PaymentMethod = 'Efectivo' | 'Débito' | 'Cuenta corriente' | 'Transferencia' | 'Tarjeta de crédito'

export interface CustomerAccount {
  id: number
  customer_id: number
  sale_id: number | null
  type: 'debit' | 'credit'
  amount: number
  description: string | null
  createdAt?: string
}

export interface CustomerBalance {
  customer_id: number
  name: string
  total_comprado: number
  total_pagado: number
  saldo_actual: number
}

export interface SaleHistoryItem {
  venta_id: number
  fecha: string
  total: number
  metodo_pago: string
  status: 'completada' | 'anulada'
  vendedor: string
  cliente: string
  productos_vendidos: {
    producto_id: number
    nombre_producto: string
    cantidad: number
    precio_unitario_historico: number
    subtotal: number
  }[]
}

export interface CreateSalePayload {
  user_id: number
  customer_id: number
  products: { product_id: number; quantity: number }[]
  payment_method: PaymentMethod
}

export interface DashboardStats {
  ventasDelDia: number
  productosStockBajo: {id: number, name: string, stock: number}[]
  clientesConDeuda: {id: number, name: string, saldo: number}[]
}

export interface SalesReportSummary {
  cantidad_ventas: number
  total_facturado: number
  ticket_promedio: number
}

export interface TopProductItem {
  producto_id: number
  nombre: string
  cantidad_vendida: number
  total_facturado: number
}