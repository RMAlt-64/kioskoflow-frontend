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
  }

  return { users, loading, create }
})
