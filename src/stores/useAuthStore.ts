import { ref, computed } from 'vue';
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null);
  const user = ref <{ id: Number; username: String; role: String } | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  async function login (username: string, password: string) { 
    const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Error al iniciar sesión');
    }

    const data = await response.json();
    token.value = data.token;
    localStorage.setItem('token', data.token);
    user.value = data.user;
  }
  
  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  };

  const getUser = computed(() => user.value);

  return { isAuthenticated, user, login, logout, getUser };
});