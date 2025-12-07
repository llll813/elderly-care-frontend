import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
    state: () => ({
        userInfo: null,
        token: localStorage.getItem('token') || '',
        role: localStorage.getItem('role') || ''
    }),

    actions: {
        setUserInfo(info) {
            this.userInfo = info
        },

        setToken(token) {
            this.token = token
            localStorage.setItem('token', token)
        },

        setRole(role) {
            this.role = role
            localStorage.setItem('role', role)
        },

        logout() {
            this.userInfo = null
            this.token = ''
            this.role = ''
            localStorage.removeItem('token')
            localStorage.removeItem('role')
        }
    }
})