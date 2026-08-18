import { ref } from 'vue'
import { defineStore } from 'pinia'
import { usersService } from '@/services/users'
import type { User } from '@/types'

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const loading = ref(false)

  async function create(data: { username: string; role: string }) {
    const user = await usersService.create(data)
    users.value.push(user)
    return user
  };
  
  async function fetchUsers() {
    loading.value = true
    try {
      users.value = await usersService.getAll()
    } finally {
      loading.value = false
    }
  };
  
  return { users, loading, create, fetchUsers }

});
