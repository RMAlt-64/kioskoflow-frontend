import { ref } from 'vue'
import { defineStore } from 'pinia'
import { usersService } from '@/services/users'
import type { User } from '@/types'

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const loading = ref(false)

  async function create(data: { username: string; password: string; role: string }) {
    const user = await usersService.create(data)
    const newUser = (user as any).user
    // newUser = { id, username, role }  ← el usuario real
    users.value.push(newUser)
    return newUser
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
