# KioskoFlow Frontend — SPA Vue 3

Parte del sistema **KioskoFlow** (ver `../../README.md`).

## ¿Qué problema resuelve?

Interfaz para que el comerciante gestione sin planillas: carga productos, registra ventas, consulta deuda de clientes y ve reportes. 100% responsive para mostrar en mostrador o celular.

## Stack

Vue 3 (Composition API) + Pinia 3 + Vue Router 5 + Vite 8 + TypeScript + Tailwind CSS v4

## Estructura

- `src/stores/` — 8 stores Pinia (useAuth, useProducts, useSales, etc.)
- `src/services/api.ts` — capa fetch centralizada (Bearer JWT, manejo 401 → logout)
- `src/views/` — 11 vistas (Login, Dashboard, Products, NewSale, SalesHistory, Reports, etc.)
- `src/router/index.ts` — guards `isAuthenticated`

## Ejecutar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ para producción
```

Configurar `VITE_API_URL` si el backend no está en `http://localhost:3000`.
