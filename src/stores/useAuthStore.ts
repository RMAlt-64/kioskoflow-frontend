import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/services/api';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null);
  const storeUser = localStorage.getItem('user');
  const user = ref <{ id: number; username: string; role: String } | null>(storeUser ? JSON.parse(storeUser) : null);

  const isAuthenticated = computed(() => !!token.value);

  async function login (username: string, password: string) {
    const data = await api.post<{ token: string; user: { id: number; username: string; role: string } }>(
      '/auth/login',
      { username, password }
    );
    token.value = data.token;
    localStorage.setItem('token', data.token);
    user.value = data.user;
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  
  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const getUser = computed(() => user.value);

  return { isAuthenticated, user, login, logout, getUser };
});