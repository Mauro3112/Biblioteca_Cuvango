import { supabase } from 'src/boot/supabase'
import { Notify } from 'quasar'

class ConnectivityService {
  constructor() {
    this.isOnline = navigator.onLine
    this.supabaseConnected = false
    this.lastConnectionCheck = null
    this.connectionCheckInterval = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000 // 1 segundo inicial

    // Listeners de conectividade
    this.setupConnectionListeners()

    // Verificação inicial
    this.checkSupabaseConnection()
  }

  setupConnectionListeners() {
    // Listener para conectividade de rede
    window.addEventListener('online', () => {
      console.log('🌐 Conexão de rede restaurada')
      this.isOnline = true
      this.checkSupabaseConnection()
    })

    window.addEventListener('offline', () => {
      console.log('🚫 Conexão de rede perdida')
      this.isOnline = false
      this.supabaseConnected = false
      this.showOfflineNotification()
    })
  }

  async checkSupabaseConnection() {
    try {
      console.log('🔍 Verificando conexão com Supabase...')

      // Teste simples de conectividade - buscar uma categoria
      const { data, error } = await supabase
        .from('categorias')
        .select('id')
        .limit(1)

      console.log('🔍 data:', data)
      if (error) {
        throw error
      }

      // Conexão bem-sucedida
      if (!this.supabaseConnected) {
        console.log('✅ Conexão com Supabase estabelecida')
        this.supabaseConnected = true
        this.reconnectAttempts = 0
        this.showOnlineNotification()
      }

      this.lastConnectionCheck = new Date()
      return true

    } catch (error) {
      console.error('❌ Erro na conexão com Supabase:', error)

      if (this.supabaseConnected) {
        this.supabaseConnected = false
        this.showConnectionErrorNotification()
      }

      // Tentar reconectar automaticamente
      this.scheduleReconnect()
      return false
    }
  }

  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('🔄 Máximo de tentativas de reconexão atingido')
      return
    }

    this.reconnectAttempts++
    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000) // Max 30s

    console.log(`🔄 Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts} em ${delay/1000}s`)

    setTimeout(() => {
      if (this.isOnline) {
        this.checkSupabaseConnection()
      }
    }, delay)
  }

  showOfflineNotification() {
    Notify.create({
      type: 'warning',
      message: 'Sem conexão com a internet',
      caption: 'Algumas funcionalidades podem não estar disponíveis',
      icon: 'wifi_off',
      position: 'top',
      timeout: 5000,
      actions: [
        {
          label: 'Fechar',
          color: 'white',
          handler: () => {}
        }
      ]
    })
  }

  showConnectionErrorNotification() {
    Notify.create({
      type: 'negative',
      message: 'Problema de conexão com o servidor',
      caption: 'Tentando reconectar automaticamente...',
      icon: 'cloud_off',
      position: 'top',
      timeout: 5000,
      actions: [
        {
          label: 'Tentar Agora',
          color: 'white',
          handler: () => this.checkSupabaseConnection()
        },
        {
          label: 'Fechar',
          color: 'white',
          handler: () => {}
        }
      ]
    })
  }

  showOnlineNotification() {
    if (this.reconnectAttempts > 0) {
      Notify.create({
        type: 'positive',
        message: 'Conexão restaurada',
        caption: 'Todas as funcionalidades estão disponíveis',
        icon: 'cloud_done',
        position: 'top',
        timeout: 3000
      })
    }
  }

  // Wrapper para queries do Supabase com tratamento de erro
  async safeQuery(queryFunction, fallbackData = null) {
    try {
      // Verificar conectividade antes da query
      if (!this.isOnline) {
        throw new Error('Sem conexão com a internet')
      }

      const result = await queryFunction()

      // Atualizar status de conexão se bem-sucedido
      if (!this.supabaseConnected) {
        this.supabaseConnected = true
        this.reconnectAttempts = 0
      }

      return {
        success: true,
        data: result.data,
        error: result.error,
        isMocked: false
      }

    } catch (error) {
      console.error('🚨 Erro na query:', error)

      // Detectar diferentes tipos de erro
      const isConnectionError =
        error.message.includes('fetch') ||
        error.message.includes('network') ||
        error.message.includes('ERR_CONNECTION') ||
        error.code === '' ||
        !this.isOnline

      if (isConnectionError) {
        this.supabaseConnected = false
        this.checkSupabaseConnection() // Tentar reconectar

        return {
          success: true, // Retornar como sucesso para não quebrar a UI
          data: fallbackData,
          error: null,
          isMocked: true,
          message: 'Dados simulados - Servidor temporariamente indisponível'
        }
      }

      // Outros tipos de erro (permissões, validação, etc.)
      return {
        success: false,
        data: null,
        error: error.message,
        isMocked: false
      }
    }
  }

  // Método para forçar verificação de conectividade
  async forceConnectionCheck() {
    return await this.checkSupabaseConnection()
  }

  // Getters para status
  get isConnected() {
    return this.isOnline && this.supabaseConnected
  }

  get connectionStatus() {
    if (!this.isOnline) return 'offline'
    if (!this.supabaseConnected) return 'disconnected'
    return 'connected'
  }

  // Iniciar monitoramento periódico
  startMonitoring(interval = 30000) { // 30 segundos
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval)
    }

    this.connectionCheckInterval = setInterval(() => {
      if (this.isOnline && !this.supabaseConnected) {
        this.checkSupabaseConnection()
      }
    }, interval)
  }

  // Parar monitoramento
  stopMonitoring() {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval)
      this.connectionCheckInterval = null
    }
  }
}

// Exportar instância singleton
const connectivityService = new ConnectivityService()
export default connectivityService
