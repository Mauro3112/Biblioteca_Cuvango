import bcrypt from 'bcryptjs'
import CryptoJS from 'crypto-js'
import DatabaseService from './database'
import { supabase } from 'src/boot/supabase'

class AuthService {
  constructor() {
    this.currentUser = null
    this.tokenKey = 'biblioteca_auth_token'
    this.userKey = 'biblioteca_user_data'
  }

  // ===============================
  // FUNÇÕES AUXILIARES
  // ===============================

  generateRandomString(length = 32) {
    return CryptoJS.lib.WordArray.random(length).toString()
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  validateNIF(nif) {
    // Validação básica de NIF (deve ter 9 dígitos)
    const nifRegex = /^\d{9}$/
    return nifRegex.test(nif)
  }

  validatePassword(password) {
    // Senha deve ter pelo menos 8 caracteres, 1 maiúscula, 1 minúscula, 1 número
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/
    return passwordRegex.test(password)
  }

  sanitizeInput(input) {
    if (typeof input !== 'string') return input
    return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  }

  // ===============================
  // GERENCIAMENTO DE TOKENS
  // ===============================

  setAuthData(user, token = null) {
    try {
      // Gerar token simples se não fornecido
      if (!token) {
        token = CryptoJS.AES.encrypt(
          JSON.stringify({ userId: user.id, timestamp: Date.now() }),
          'biblioteca_secret_key'
        ).toString()
      }

      this.currentUser = user
      localStorage.setItem(this.tokenKey, token)
      localStorage.setItem(this.userKey, JSON.stringify(user))

      return { success: true, token }
    } catch (error) {
      console.error('Erro ao salvar dados de autenticação:', error)
      return { success: false, error: 'Erro ao salvar sessão' }
    }
  }

  getAuthData() {
    try {
      const token = localStorage.getItem(this.tokenKey)
      const userData = localStorage.getItem(this.userKey)

      if (!token || !userData) {
        return { success: false, error: 'Dados de autenticação não encontrados' }
      }

      this.currentUser = JSON.parse(userData)
      return { success: true, user: this.currentUser, token }
    } catch (error) {
      console.error('Erro ao recuperar dados de autenticação:', error)
      this.clearAuthData()
      return { success: false, error: 'Dados de autenticação corrompidos' }
    }
  }

  clearAuthData() {
    this.currentUser = null
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
  }

  isAuthenticated() {
    const authData = this.getAuthData()
    return authData.success && authData.user
  }

  getCurrentUser() {
    if (!this.currentUser) {
      const authData = this.getAuthData()
      return authData.success ? authData.user : null
    }
    return this.currentUser
  }

  // ===============================
  // REGISTRO DE USUÁRIO COM SUPABASE AUTH
  // ===============================

  async register(userData) {
    try {
      console.log('AuthService.register recebeu:', userData)

      const { nome, email, nif, telefone, morada, senha, confirmarSenha, tipo = 'Leitor' } = userData

      console.log('Campos extraídos:', { nome, email, nif, telefone, morada, senha: '***', confirmarSenha: '***', tipo })

      // Validações básicas
      if (!nome || !email || !nif || !senha || !confirmarSenha) {
        console.error('Campos obrigatórios em falta:', {
          nome: !nome,
          email: !email,
          nif: !nif,
          senha: !senha,
          confirmarSenha: !confirmarSenha
        })
        return { success: false, error: 'Todos os campos obrigatórios devem ser preenchidos' }
      }

      if (senha !== confirmarSenha) {
        return { success: false, error: 'As senhas não coincidem' }
      }

      if (!this.validateEmail(email)) {
        return { success: false, error: 'Email inválido' }
      }

      if (!this.validateNIF(nif)) {
        return { success: false, error: 'NIF deve ter 9 dígitos' }
      }

      if (!this.validatePassword(senha)) {
        return {
          success: false,
          error: 'Senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula e número'
        }
      }

      // Verificar se usuário já existe na nossa tabela personalizada
      const existingUser = await DatabaseService.checkUserExists(email, nif)
      if (!existingUser.success) {
        console.error('Erro ao verificar usuário existente:', existingUser.error)
        return { success: false, error: 'Erro ao verificar usuário existente' }
      }

      if (existingUser.data) {
        if (existingUser.data.email === email) {
          return { success: false, error: 'Email já está em uso' }
        }
        if (existingUser.data.nif === nif) {
          return { success: false, error: 'NIF já está em uso' }
        }
      }

      // 1. Primeiro, criar conta no Supabase Auth
      console.log('Criando conta no Supabase Auth...')
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password: senha,
        options: {
          data: {
            nome: this.sanitizeInput(nome),
            nif: nif,
            tipo: tipo
          }
        }
      })

      if (authError) {
        console.error('Erro no Supabase Auth:', authError)

        // Traduzir erros do Supabase
        if (authError.message.includes('email_address_invalid')) {
          return { success: false, error: 'Email inválido' }
        }
        if (authError.message.includes('signup_disabled')) {
          return { success: false, error: 'Registro de novos usuários está desabilitado' }
        }
        if (authError.message.includes('weak_password')) {
          return { success: false, error: 'Senha muito fraca. Use pelo menos 8 caracteres.' }
        }

        return { success: false, error: authError.message }
      }

      // 2. Então, criar registro na nossa tabela personalizada
      console.log('Criando registro na tabela usuarios...')

      // Hash da senha para nossa tabela
      const saltRounds = 12
      const senhaHash = await bcrypt.hash(senha, saltRounds)

      const newUserData = {
        // Use o ID do Supabase Auth se disponível, senão gere um novo UUID
        id: authData.user?.id || undefined,
        nome: this.sanitizeInput(nome),
        email: email.toLowerCase().trim(),
        nif,
        telefone: telefone || null,
        morada: morada || null,
        senha: senhaHash,
        tipo,
        ativo: true,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString()
      }

      console.log('Dados do novo usuário (antes de criar):', { ...newUserData, senha: '***' })

      const result = await DatabaseService.createUser(newUserData)

      if (!result.success) {
        console.error('Erro ao criar usuário no banco:', result.error)

        // Se falhou criar na nossa tabela, tenta limpar do Supabase Auth
        try {
          if (authData.user) {
            await supabase.auth.admin.deleteUser(authData.user.id)
          }
        } catch (cleanupError) {
          console.error('Erro ao limpar usuário do Supabase Auth:', cleanupError)
        }

        return { success: false, error: result.error || 'Erro ao criar usuário' }
      }

      // 3. Fazer login automático se a conta foi criada mas precisa confirmar email
      if (authData.user && !authData.session) {
        console.log('Usuário criado mas precisa confirmar email')

        // Remover senha da resposta
        // eslint-disable-next-line no-unused-vars
        const { senha: _, ...userResponse } = result.data

        // Definir dados de autenticação mesmo sem sessão confirmada
        const authResult = this.setAuthData(userResponse)
        if (!authResult.success) {
          return { success: false, error: 'Usuário criado, mas erro ao fazer login automático' }
        }

        return {
          success: true,
          user: userResponse,
          token: authResult.token,
          message: 'Conta criada com sucesso! Verifique seu email para confirmar a conta.',
          needsEmailConfirmation: true
        }
      }

      // 4. Se a sessão foi criada diretamente, fazer login automático completo
      if (authData.session) {
        console.log('Login automático após registro')

        // Remover senha da resposta
        // eslint-disable-next-line no-unused-vars
        const { senha: __, ...userResponse } = result.data

        // Definir dados de autenticação
        const authResult = this.setAuthData(userResponse, authData.session.access_token)
        if (!authResult.success) {
          return { success: false, error: 'Usuário criado, mas erro ao fazer login automático' }
        }

        return {
          success: true,
          user: userResponse,
          token: authData.session.access_token,
          message: 'Conta criada e login realizado com sucesso!'
        }
      }

      // Fallback: criar dados de autenticação local
      // eslint-disable-next-line no-unused-vars
      const { senha: ___, ...userResponse } = result.data
      const authResult = this.setAuthData(userResponse)

      return {
        success: true,
        user: userResponse,
        token: authResult.token,
        message: 'Conta criada com sucesso!'
      }

    } catch (error) {
      console.error('Erro inesperado no registro:', error)
      return {
        success: false,
        error: 'Erro interno do servidor. Tente novamente mais tarde.'
      }
    }
  }

  // ===============================
  // LOGIN COM SUPABASE AUTH
  // ===============================

  async login(credentials) {
    try {
      const { email, senha } = credentials

      if (!email || !senha) {
        return { success: false, error: 'Email e senha são obrigatórios' }
      }

      if (!this.validateEmail(email)) {
        return { success: false, error: 'Email inválido' }
      }

      // 1. Primeiro, tentar fazer login no Supabase Auth
      console.log('Tentando login no Supabase Auth...')
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password: senha
      })

      // Se falhou no Supabase Auth, fazer fallback para verificação local
      if (authError) {
        console.log('Falha no Supabase Auth, tentando verificação local:', authError.message)

        // Buscar usuário na nossa tabela
        const userResult = await DatabaseService.findUserByEmail(email.toLowerCase().trim())

        if (!userResult.success || !userResult.data) {
          return { success: false, error: 'Credenciais inválidas' }
        }

        const user = userResult.data

        // Verificar se está ativo
        if (!user.ativo) {
          return { success: false, error: 'Conta desativada. Entre em contato com o administrador.' }
        }

        // Verificar senha
        const senhaValida = await bcrypt.compare(senha, user.senha)
        if (!senhaValida) {
          return { success: false, error: 'Credenciais inválidas' }
        }

        // Remover senha da resposta
        // eslint-disable-next-line no-unused-vars
        const { senha: localSenha, ...userResponse } = user

        // Definir dados de autenticação local
        const authResult = this.setAuthData(userResponse)
        if (!authResult.success) {
          return { success: false, error: 'Erro ao salvar sessão' }
        }

        return {
          success: true,
          message: 'Login realizado com sucesso (local)',
          user: userResponse,
          token: authResult.token
        }
      }

      // 2. Se o Supabase Auth foi bem-sucedido, buscar dados na nossa tabela
      console.log('Login no Supabase Auth bem-sucedido, buscando dados na tabela...')

      const userResult = await DatabaseService.findUserByEmail(email.toLowerCase().trim())

      if (!userResult.success || !userResult.data) {
        // Se o usuário existe no Supabase Auth mas não na nossa tabela, é um problema
        console.error('Usuário existe no Supabase Auth mas não na tabela usuarios')

        // Fazer logout do Supabase Auth
        await supabase.auth.signOut()

        return { success: false, error: 'Dados do usuário não encontrados. Entre em contato com o administrador.' }
      }

      const user = userResult.data

      // Verificar se está ativo
      if (!user.ativo) {
        // Fazer logout do Supabase Auth
        await supabase.auth.signOut()
        return { success: false, error: 'Conta desativada. Entre em contato com o administrador.' }
      }

      // Remover senha da resposta
      // eslint-disable-next-line no-unused-vars
      const { senha: supabaseSenha, ...userResponse } = user

      // Definir dados de autenticação com token do Supabase
      const authResult = this.setAuthData(userResponse, authData.session.access_token)
      if (!authResult.success) {
        return { success: false, error: 'Erro ao salvar sessão' }
      }

      return {
        success: true,
        message: 'Login realizado com sucesso',
        user: userResponse,
        token: authData.session.access_token
      }

    } catch (error) {
      console.error('Erro inesperado no login:', error)
      return { success: false, error: 'Erro interno do servidor. Tente novamente mais tarde.' }
    }
  }

  // ===============================
  // LOGOUT COM SUPABASE AUTH
  // ===============================

  async logout() {
    try {
      // Fazer logout do Supabase Auth (se estiver logado)
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Erro ao fazer logout do Supabase Auth:', error)
        // Continue mesmo com erro do Supabase
      }

      // Limpar dados locais
      this.clearAuthData()

      return { success: true, message: 'Logout realizado com sucesso' }
    } catch (error) {
      console.error('Erro no logout:', error)

      // Mesmo com erro, limpar dados locais
      this.clearAuthData()

      return { success: false, error: 'Erro ao fazer logout, mas dados locais foram limpos' }
    }
  }

  // ===============================
  // PERFIL DO USUÁRIO
  // ===============================

  async getProfile() {
    try {
      const currentUser = this.getCurrentUser()
      if (!currentUser) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const result = await DatabaseService.findUserById(currentUser.id)

      if (!result.success) {
        return { success: false, error: 'Erro ao buscar perfil' }
      }

      if (!result.data) {
        return { success: false, error: 'Usuário não encontrado' }
      }

      // Remover dados sensíveis
      // eslint-disable-next-line no-unused-vars
      const { senha, reset_password_token, reset_password_expires, ...userProfile } = result.data

      // Atualizar dados locais
      this.setAuthData(userProfile)

      return { success: true, data: userProfile }
    } catch (error) {
      console.error('Erro ao buscar perfil:', error)
      return { success: false, error: 'Erro interno do servidor' }
    }
  }

  async updateProfile(profileData) {
    try {
      const currentUser = this.getCurrentUser()
      if (!currentUser) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const { nome, telefone, morada } = profileData

      const updateData = {
        atualizado_em: new Date().toISOString()
      }

      if (nome) updateData.nome = this.sanitizeInput(nome)
      if (telefone) updateData.telefone = telefone
      if (morada) updateData.morada = morada

      const result = await DatabaseService.updateUser(currentUser.id, updateData)

      if (!result.success) {
        return { success: false, error: 'Erro ao atualizar perfil' }
      }

      // Remover dados sensíveis
      // eslint-disable-next-line no-unused-vars
      const { senha, reset_password_token, reset_password_expires, ...userProfile } = result.data

      // Atualizar dados locais
      this.setAuthData(userProfile)

      return {
        success: true,
        message: 'Perfil atualizado com sucesso',
        data: userProfile
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      return { success: false, error: 'Erro interno do servidor' }
    }
  }

  // ===============================
  // ALTERAÇÃO DE SENHA
  // ===============================

  async changePassword(passwordData) {
    try {
      const currentUser = this.getCurrentUser()
      if (!currentUser) {
        return { success: false, error: 'Usuário não autenticado' }
      }

      const { senhaAtual, novaSenha, confirmarNovaSenha } = passwordData

      if (!senhaAtual || !novaSenha || !confirmarNovaSenha) {
        return { success: false, error: 'Todos os campos são obrigatórios' }
      }

      if (novaSenha !== confirmarNovaSenha) {
        return { success: false, error: 'Nova senha e confirmação não coincidem' }
      }

      if (!this.validatePassword(novaSenha)) {
        return {
          success: false,
          error: 'Nova senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula e número'
        }
      }

      // Buscar usuário atual
      const userResult = await DatabaseService.findUserById(currentUser.id)
      if (!userResult.success || !userResult.data) {
        return { success: false, error: 'Usuário não encontrado' }
      }

      const user = userResult.data

      // Verificar senha atual
      const senhaValida = await bcrypt.compare(senhaAtual, user.senha)
      if (!senhaValida) {
        return { success: false, error: 'Senha atual incorreta' }
      }

      // Hash da nova senha
      const saltRounds = 12
      const senhaHash = await bcrypt.hash(novaSenha, saltRounds)

      // Atualizar senha
      const result = await DatabaseService.updateUser(user.id, {
        senha: senhaHash,
        atualizado_em: new Date().toISOString()
      })

      if (!result.success) {
        return { success: false, error: 'Erro ao alterar senha' }
      }

      return { success: true, message: 'Senha alterada com sucesso' }
    } catch (error) {
      console.error('Erro ao alterar senha:', error)
      return { success: false, error: 'Erro interno do servidor' }
    }
  }

  // ===============================
  // RECUPERAÇÃO DE SENHA
  // ===============================

  async requestPasswordReset(email) {
    try {
      if (!email) {
        return { success: false, error: 'Email é obrigatório' }
      }

      if (!this.validateEmail(email)) {
        return { success: false, error: 'Email inválido' }
      }

      const userResult = await DatabaseService.findUserByEmail(email.toLowerCase().trim())

      // Por segurança, sempre retornar sucesso
      if (!userResult.success || !userResult.data) {
        return {
          success: true,
          message: 'Se o email existir, você receberá instruções para redefinir a senha'
        }
      }

      const user = userResult.data

      // Gerar token de reset
      const resetToken = this.generateRandomString()
      const resetTokenExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutos

      // Atualizar usuário com token
      const updateResult = await DatabaseService.updateUser(user.id, {
        reset_password_token: resetToken,
        reset_password_expires: resetTokenExpires.toISOString(),
        atualizado_em: new Date().toISOString()
      })

      if (!updateResult.success) {
        console.error('Erro ao salvar token de reset:', updateResult.error)
      }

      // Nota: Em uma implementação real, aqui você enviaria um email
      // Por enquanto, apenas salvamos o token no banco de dados
      console.log('Token de reset gerado:', resetToken)

      return {
        success: true,
        message: 'Se o email existir, você receberá instruções para redefinir a senha',
        // Em desenvolvimento, retornar o token para teste
        ...(process.env.NODE_ENV === 'development' && { resetToken })
      }
    } catch (error) {
      console.error('Erro na solicitação de reset:', error)
      return { success: false, error: 'Erro interno do servidor' }
    }
  }

  async resetPassword(resetData) {
    try {
      const { token, novaSenha, confirmarNovaSenha } = resetData

      if (!token || !novaSenha || !confirmarNovaSenha) {
        return { success: false, error: 'Todos os campos são obrigatórios' }
      }

      if (novaSenha !== confirmarNovaSenha) {
        return { success: false, error: 'Nova senha e confirmação não coincidem' }
      }

      if (!this.validatePassword(novaSenha)) {
        return {
          success: false,
          error: 'Nova senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula e número'
        }
      }

      // Buscar usuário pelo token (implementação simplificada)
      // Em uma implementação real com Supabase, você faria uma query específica
      console.log('Resetando senha com token:', token)

      // Por enquanto, retornar erro pois não temos como buscar por token de reset
      return {
        success: false,
        error: 'Funcionalidade de reset ainda não implementada completamente'
      }

    } catch (error) {
      console.error('Erro na redefinição de senha:', error)
      return { success: false, error: 'Erro interno do servidor' }
    }
  }

  // ===============================
  // VERIFICAÇÕES DE AUTORIZAÇÃO
  // ===============================

  hasRole(requiredRole) {
    const user = this.getCurrentUser()
    if (!user) return false

    const roles = ['Leitor', 'Bibliotecario', 'Administrador']
    const userRoleIndex = roles.indexOf(user.tipo)
    const requiredRoleIndex = roles.indexOf(requiredRole)

    return userRoleIndex >= requiredRoleIndex
  }

  isAdmin() {
    return this.hasRole('Administrador')
  }

  isLibrarian() {
    return this.hasRole('Bibliotecario')
  }

  isReader() {
    return this.hasRole('Leitor')
  }

  canManageBooks() {
    return this.hasRole('Bibliotecario')
  }

  canManageUsers() {
    return this.hasRole('Administrador')
  }

  canManageLoans() {
    return this.hasRole('Bibliotecario')
  }
}

// Exportar instância única (singleton)
const authService = new AuthService()
export default authService
