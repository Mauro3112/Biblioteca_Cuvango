import { boot } from 'quasar/wrappers'
import axios from 'axios'

// Criar instância do axios
const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

export default boot(({ app, router }) => {
  // Interceptador de requisição
  api.interceptors.request.use(
    (config) => {
      // Adicionar token se existir
      const token = localStorage.getItem('accessToken')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // Interceptador de resposta
  api.interceptors.response.use(
    (response) => {
      return response
    },
    async (error) => {
      const originalRequest = error.config

      // Se o token expirou (401) e não é uma tentativa de refresh
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true

        try {
          const refreshToken = localStorage.getItem('refreshToken')
          if (refreshToken) {
            const response = await axios.post(
              `${api.defaults.baseURL}/auth/refresh-token`,
              { refreshToken }
            )

            const { accessToken, refreshToken: newRefreshToken } = response.data

            // Atualizar tokens
            localStorage.setItem('accessToken', accessToken)
            localStorage.setItem('refreshToken', newRefreshToken)

            // Atualizar header da requisição original
            originalRequest.headers.Authorization = `Bearer ${accessToken}`

            // Repetir requisição original
            return api(originalRequest)
          }
        } catch (refreshError) {
          // Se refresh falhou, limpar dados e redirecionar para login
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('user')

          router.push('/auth/login')
          return Promise.reject(refreshError)
        }
      }

      return Promise.reject(error)
    }
  )

  // Disponibilizar globalmente
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

export { api }
