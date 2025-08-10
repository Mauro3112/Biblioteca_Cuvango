import { defineStore } from 'pinia'
import { Notify } from 'quasar'
import AuthService from 'src/services/auth'
import DatabaseService from 'src/services/database'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    loading: false,
    initialized: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.user && !!state.token,
    isAdmin: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return userType === 'administrador'
    },
    isLibrarian: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return ['bibliotecario', 'administrador'].includes(userType)
    },
    isReader: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return ['leitor', 'bibliotecario', 'administrador'].includes(userType)
    },
    userId: (state) => state.user?.id || null,
    userName: (state) => state.user?.nome || '',
    userEmail: (state) => state.user?.email || '',
    userType: (state) => state.user?.tipo || '',
    canManageBooks: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return ['bibliotecario', 'administrador'].includes(userType)
    },
    canManageUsers: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return userType === 'administrador'
    },
    canManageLoans: (state) => {
      const userType = state.user?.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''
      return ['bibliotecario', 'administrador'].includes(userType)
    }
  },

  actions: {
    // ===============================
    // INICIALIZAÇÃO
    // ===============================
    async initialize() {
      if (this.initialized) return

      try {
        this.loading = true
        const authData = AuthService.getAuthData()

        if (authData.success) {
          this.user = authData.user
          this.token = authData.token

          // Verificar se o usuário ainda existe no banco
          const userCheck = await DatabaseService.findUserById(this.user.id)
          if (!userCheck.success || !userCheck.data || !userCheck.data.ativo) {
            this.logout()
            return
          }

          // Atualizar dados do usuário
          this.user = userCheck.data
        }
      } catch (error) {
        console.error('Erro na inicialização da auth store:', error)
        this.logout()
      } finally {
        this.loading = false
        this.initialized = true
      }
    },

    // ===============================
    // REGISTRO
    // ===============================
    async register(userData) {
      console.log(userData)
      try {
        this.loading = true

        const result = await AuthService.register(userData)

        if (result.success) {
          this.user = result.user
          this.token = result.token

          Notify.create({
            type: 'positive',
            message: result.message || 'Registro realizado com sucesso!',
            position: 'top'
          })

          return { success: true, user: result.user }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro no registro',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro no registro:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    // ===============================
    // LOGIN
    // ===============================
    async login(credentials) {
      try {
        this.loading = true

        const result = await AuthService.login(credentials)
        console.log(result)

        if (result.success) {
          this.user = result.user
          this.token = result.token

          Notify.create({
            type: 'positive',
            message: `Bem-vindo(a), ${result.user.nome}!`,
            position: 'top'
          })

          return { success: true, user: result.user }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro no login',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro no login:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    // ===============================
    // LOGOUT
    // ===============================
    logout() {
      try {
        AuthService.logout()
        this.user = null
        this.token = null

        Notify.create({
          type: 'info',
          message: 'Logout realizado com sucesso',
          position: 'top'
        })

        return { success: true }
      } catch (error) {
        console.error('Erro no logout:', error)
        return { success: false, error: 'Erro ao fazer logout' }
      }
    },

    // ===============================
    // PERFIL
    // ===============================
    async getProfile() {
      try {
        this.loading = true

        const result = await AuthService.getProfile()

        if (result.success) {
          this.user = result.data
          return { success: true, data: result.data }
        } else {
          if (result.error.includes('não autenticado') || result.error.includes('não encontrado')) {
            this.logout()
          }
          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao buscar perfil:', error)
        return { success: false, error: 'Erro interno do servidor' }
      } finally {
        this.loading = false
      }
    },

    async updateProfile(profileData) {
      try {
        this.loading = true

        const result = await AuthService.updateProfile(profileData)

        if (result.success) {
          this.user = result.data

          Notify.create({
            type: 'positive',
            message: result.message || 'Perfil atualizado com sucesso!',
            position: 'top'
          })

          return { success: true, data: result.data }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro ao atualizar perfil',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao atualizar perfil:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    // ===============================
    // ALTERAÇÃO DE SENHA
    // ===============================
    async changePassword(passwordData) {
      try {
        this.loading = true

        const result = await AuthService.changePassword(passwordData)

        if (result.success) {
          Notify.create({
            type: 'positive',
            message: result.message || 'Senha alterada com sucesso!',
            position: 'top'
          })

          return { success: true }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro ao alterar senha',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao alterar senha:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    // ===============================
    // RECUPERAÇÃO DE SENHA
    // ===============================
    async requestPasswordReset(email) {
      try {
        this.loading = true

        const result = await AuthService.requestPasswordReset(email)

        if (result.success) {
          Notify.create({
            type: 'positive',
            message: result.message || 'Instruções enviadas para seu email',
            position: 'top'
          })

          return { success: true, resetToken: result.resetToken }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro ao solicitar reset de senha',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao solicitar reset:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    async resetPassword(resetData) {
      try {
        this.loading = true

        const result = await AuthService.resetPassword(resetData)

        if (result.success) {
          Notify.create({
            type: 'positive',
            message: result.message || 'Senha redefinida com sucesso!',
            position: 'top'
          })

          return { success: true }
        } else {
          Notify.create({
            type: 'negative',
            message: result.error || 'Erro ao redefinir senha',
            position: 'top'
          })

          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao redefinir senha:', error)
        const errorMessage = 'Erro interno do servidor'

        Notify.create({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })

        return { success: false, error: errorMessage }
      } finally {
        this.loading = false
      }
    },

    // ===============================
    // ESTATÍSTICAS DO USUÁRIO
    // ===============================
    async getUserStats() {
      try {
        if (!this.user) {
          return { success: false, error: 'Usuário não autenticado' }
        }

        const result = await DatabaseService.getUserStats(this.user.id)

        if (result.success) {
          return { success: true, data: result.data }
        } else {
          return { success: false, error: result.error }
        }
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error)
        return { success: false, error: 'Erro interno do servidor' }
      }
    },

    // ===============================
    // UTILITÁRIOS
    // ===============================
    hasRole(requiredRole) {
      return AuthService.hasRole(requiredRole)
    },

    hasPermission(permission) {
      if (!this.user) return false

      const permissions = {
        'manage_books': this.canManageBooks,
        'manage_users': this.canManageUsers,
        'manage_loans': this.canManageLoans,
        'view_reports': this.isLibrarian,
        'admin_panel': this.isAdmin
      }

      return permissions[permission] || false
    },

    requireAuth() {
      if (!this.isAuthenticated) {
        throw new Error('Usuário não autenticado')
      }
    },

    requireRole(requiredRole) {
      this.requireAuth()

      if (!this.hasRole(requiredRole)) {
        throw new Error(`Acesso negado. Role necessária: ${requiredRole}`)
      }
    },

    requirePermission(permission) {
      this.requireAuth()

      if (!this.hasPermission(permission)) {
        throw new Error(`Acesso negado. Permissão necessária: ${permission}`)
      }
    }
  }
})
