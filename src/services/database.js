import { supabase } from 'src/boot/supabase'

class DatabaseService {
  // ===============================
  // OPERAÇÕES DE USUÁRIOS
  // ===============================

  static async createUser(userData) {
    try {
      const { data: createdUser, error: userError } = await supabase
        .from('usuarios')
        .insert([userData])
        .select()
        .single()

      if (userError) throw userError

      // Registrar log de auditoria
      await this.logAction('INSERT', 'usuarios', createdUser.id, {
        user_created: {
          nome: createdUser.nome,
          email: createdUser.email,
          tipo: createdUser.tipo
        }
      })

      return { success: true, data: createdUser }
    } catch (error) {
      console.error('Erro ao criar usuário:', error)
      return { success: false, error: error.message }
    }
  }

  // Função específica para criação administrativa de usuários
  // Cria tanto na auth.users quanto na tabela usuarios
  static async createUserAdmin(userData) {
    try {
      const { nome, email, nif, telefone, morada, tipo, ativo, senha } = userData

      // Validações básicas
      if (!nome || !email || !nif || !senha) {
        throw new Error('Campos obrigatórios: nome, email, nif e senha')
      }

      // Verificar se usuário já existe na nossa tabela
      const existingUser = await this.checkUserExists(email, nif)
      if (!existingUser.success) {
        throw new Error('Erro ao verificar usuário existente')
      }

      if (existingUser.data) {
        if (existingUser.data.email === email) {
          throw new Error('Email já está em uso')
        }
        if (existingUser.data.nif === nif) {
          throw new Error('NIF já está em uso')
        }
      }

      // 1. Primeiro, criar conta no Supabase Auth
      console.log('Criando usuário no Supabase Auth...')
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password: senha,
        options: {
          data: {
            nome: nome,
            nif: nif,
            tipo: tipo || 'Leitor'
          }
        }
      })

      if (authError) {
        console.error('Erro no Supabase Auth:', authError)

        // Se o usuário já existe no auth, tentar obter o ID
        if (authError.message.includes('already registered')) {
          console.log('Usuário já existe no auth, tentando obter ID...')

          // Tentar fazer login para obter o ID do usuário
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: email.toLowerCase().trim(),
            password: senha
          })

          if (loginError) {
            throw new Error(`Usuário já existe no sistema de autenticação: ${authError.message}`)
          }

          // Usar o ID do usuário existente
          authData.user = loginData.user

          // Fazer logout imediatamente para não afetar a sessão atual
          await supabase.auth.signOut()
        } else {
          throw new Error(`Erro na autenticação: ${authError.message}`)
        }
      }

      // 2. Criar registro na nossa tabela usuarios
      console.log('Criando registro na tabela usuarios...')

      // Hash da senha para nossa tabela (usando bcrypt)
      const bcrypt = await import('bcryptjs')
      const saltRounds = 12
      const senhaHash = await bcrypt.hash(senha, saltRounds)

      const newUserData = {
        id: authData.user?.id, // Usar o ID do Supabase Auth
        nome: nome.trim(),
        email: email.toLowerCase().trim(),
        nif: nif.trim(),
        telefone: telefone?.trim() || null,
        morada: morada?.trim() || null,
        senha: senhaHash,
        tipo: tipo || 'Leitor',
        ativo: ativo !== undefined ? ativo : true,
        criado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString()
      }

      const { data: createdUser, error: userError } = await supabase
        .from('usuarios')
        .insert([newUserData])
        .select()
        .single()

      if (userError) {
        console.error('Erro ao criar usuário na tabela usuarios:', userError)

        // Se falhou criar na nossa tabela, tentar limpar do Supabase Auth
        try {
          if (authData.user?.id) {
            await supabase.auth.admin.deleteUser(authData.user.id)
            console.log('Usuário removido do Supabase Auth devido ao erro')
          }
        } catch (cleanupError) {
          console.error('Erro ao limpar usuário do Supabase Auth:', cleanupError)
        }

        throw userError
      }

      // Registrar log de auditoria
      await this.logAction('INSERT', 'usuarios', createdUser.id, {
        admin_user_created: {
          nome: createdUser.nome,
          email: createdUser.email,
          tipo: createdUser.tipo,
          created_by: 'admin'
        }
      })

      console.log('✅ Usuário criado com sucesso em ambas as tabelas!')

      // Remover senha da resposta
      // eslint-disable-next-line no-unused-vars
      const { senha: _, ...userResponse } = createdUser

      return {
        success: true,
        data: userResponse,
        message: 'Usuário criado com sucesso! O usuário pode fazer login com as credenciais fornecidas.'
      }

    } catch (error) {
      console.error('Erro ao criar usuário administrativo:', error)
      return {
        success: false,
        error: error.message || 'Erro interno ao criar usuário'
      }
    }
  }

  static async findUserByEmail(email) {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('email', email)
        .single()

      if (error && error.code !== 'PGRST116') throw error // PGRST116 = não encontrado
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar usuário por email:', error)
      return { success: false, error: error.message }
    }
  }

  static async findUserById(id) {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', id)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar usuário por ID:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateUser(id, userData) {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .update(userData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error)
      return { success: false, error: error.message }
    }
  }

  static async checkUserExists(email, nif) {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('id, email, nif')
        .or(`email.eq.${email},nif.eq.${nif}`)

      if (error) throw error
      return { success: true, data: data.length > 0 ? data[0] : null }
    } catch (error) {
      console.error('Erro ao verificar se usuário existe:', error)
      return { success: false, error: error.message }
    }
  }

  static async getUserStats(userId) {
    try {
      // Buscar empréstimos ativos
      const { data: emprestimos, error: empError } = await supabase
        .from('emprestimos')
        .select('*')
        .eq('usuario_id', userId)
        .eq('status', 'Ativo')

      if (empError) throw empError

      // Buscar reservas ativas
      const { data: reservas, error: resError } = await supabase
        .from('reservas')
        .select('*')
        .eq('usuario_id', userId)
        .eq('status', 'Ativa')

      if (resError) throw resError

      // Buscar multas pendentes
      const { data: multas, error: multError } = await supabase
        .from('multas')
        .select('*')
        .eq('usuario_id', userId)
        .eq('status', 'Pendente')

      if (multError) throw multError

      return {
        success: true,
        data: {
          emprestimos_ativos: emprestimos?.length || 0,
          reservas_ativas: reservas?.length || 0,
          multas_pendentes: multas?.length || 0,
          valor_multas: multas?.reduce((sum, multa) => sum + parseFloat(multa.valor), 0) || 0
        }
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas do usuário:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE LIVROS
  // ===============================

  static async getAllBooks(filters = {}) {
    try {
      let query = supabase
        .from('livros')
        .select(`
          *,
          categorias(nome),
          editoras(nome)
        `)

      // Aplicar filtros
      if (filters.titulo) {
        query = query.ilike('titulo', `%${filters.titulo}%`)
      }
      if (filters.autor) {
        query = query.ilike('autor', `%${filters.autor}%`)
      }
      if (filters.categoria_id) {
        query = query.eq('categoria_id', filters.categoria_id)
      }
      if (filters.disponivel !== undefined) {
        query = query.eq('disponivel', filters.disponivel)
      }

      const { data, error } = await query.order('titulo')

      if (error) {
        // Verificar se é erro de conexão
        if (error.message.includes('fetch') || error.message.includes('network') || error.code === '') {
          console.log('🔄 Supabase indisponível, usando livros mockados...')

          // Retornar dados mockados de livros
          const mockBooks = [
            {
              id: 1,
              titulo: 'O Senhor dos Anéis: A Sociedade do Anel',
              autor: 'J.R.R. Tolkien',
              isbn: '978-0547928227',
              ano_publicacao: 1954,
              descricao: 'Uma épica jornada pela Terra Média começando com a formação da Sociedade do Anel.',
              disponivel: true,
              capa_url: '/default-book.png',
              arquivo_url: null,
              arquivo_tipo: null,
              total_paginas: 423,
              categorias: { nome: 'Fantasia' },
              editoras: { nome: 'HarperCollins' },
              criado_em: new Date().toISOString()
            },
            {
              id: 2,
              titulo: '1984',
              autor: 'George Orwell',
              isbn: '978-0451524935',
              ano_publicacao: 1949,
              descricao: 'Uma distopia sobre vigilância, controle e a perda da liberdade individual.',
              disponivel: true,
              capa_url: '/default-book.png',
              arquivo_url: null,
              arquivo_tipo: null,
              total_paginas: 328,
              categorias: { nome: 'Ficção Científica' },
              editoras: { nome: 'Signet Classics' },
              criado_em: new Date().toISOString()
            },
            {
              id: 3,
              titulo: 'Dom Casmurro',
              autor: 'Machado de Assis',
              isbn: '978-8525407825',
              ano_publicacao: 1899,
              descricao: 'Clássico da literatura brasileira que narra a história de Bentinho e Capitu.',
              disponivel: false,
              capa_url: '/default-book.png',
              arquivo_url: null,
              arquivo_tipo: null,
              total_paginas: 256,
              categorias: { nome: 'Literatura Brasileira' },
              editoras: { nome: 'Globo' },
              criado_em: new Date().toISOString()
            },
            {
              id: 4,
              titulo: 'Clean Code',
              autor: 'Robert C. Martin',
              isbn: '978-0132350884',
              ano_publicacao: 2008,
              descricao: 'Um guia prático para escrever código limpo e mantível.',
              disponivel: true,
              capa_url: '/default-book.png',
              arquivo_url: null,
              arquivo_tipo: null,
              total_paginas: 464,
              categorias: { nome: 'Tecnologia' },
              editoras: { nome: 'Prentice Hall' },
              criado_em: new Date().toISOString()
            }
          ]

          // Aplicar filtros nos dados mockados
          let filteredBooks = mockBooks

          if (filters.titulo) {
            filteredBooks = filteredBooks.filter(book =>
              book.titulo.toLowerCase().includes(filters.titulo.toLowerCase())
            )
          }

          if (filters.autor) {
            filteredBooks = filteredBooks.filter(book =>
              book.autor.toLowerCase().includes(filters.autor.toLowerCase())
            )
          }

          if (filters.disponivel !== undefined) {
            filteredBooks = filteredBooks.filter(book => book.disponivel === filters.disponivel)
          }

          return {
            success: true,
            data: filteredBooks,
            isMocked: true,
            message: 'Dados simulados - Supabase temporariamente indisponível'
          }
        }

        throw error
      }

      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar livros:', error)
      return { success: false, error: error.message }
    }
  }

  static async getBookById(id) {
    try {
      const { data, error } = await supabase
        .from('livros')
        .select(`
          *,
          categorias(nome),
          editoras(nome)
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async createBook(bookData) {
    try {
      const { data, error } = await supabase
        .from('livros')
        .insert([bookData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateBook(id, bookData) {
    try {
      const { data, error } = await supabase
        .from('livros')
        .update(bookData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteBook(id) {
    try {
      const { data, error } = await supabase
        .from('livros')
        .delete()
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteMultipleBooks(bookIds) {
    try {
      const { data, error } = await supabase
        .from('livros')
        .delete()
        .in('id', bookIds)
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar múltiplos livros:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE CATEGORIAS
  // ===============================

  static async getAllCategories() {
    try {
      // Buscar categorias
      const { data: categories, error: categoriesError } = await supabase
        .from('categorias')
        .select('*')
        .eq('ativo', true)
        .order('nome')

      if (categoriesError) throw categoriesError

      // Para cada categoria, contar os livros
      const categoriesWithCount = await Promise.all(
        categories.map(async (category) => {
          const { count, error: countError } = await supabase
            .from('livros')
            .select('*', { count: 'exact', head: true })
            .eq('categoria_id', category.id)

          if (countError) {
            console.warn(`Erro ao contar livros da categoria ${category.id}:`, countError)
            return { ...category, books_count: 0 }
          }

          return { ...category, books_count: count || 0 }
        })
      )

      return { success: true, data: categoriesWithCount }
    } catch (error) {
      console.error('Erro ao buscar categorias:', error)
      return { success: false, error: error.message }
    }
  }

  static async createCategory(categoryData) {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .insert([categoryData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar categoria:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateCategory(id, categoryData) {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar categoria:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteCategory(id) {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .delete()
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar categoria:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE EDITORAS
  // ===============================

  static async getAllPublishers() {
    try {
      // Buscar editoras
      const { data: publishers, error: publishersError } = await supabase
        .from('editoras')
        .select('*')
        .eq('ativo', true)
        .order('nome')

      if (publishersError) throw publishersError

      // Para cada editora, contar os livros
      const publishersWithCount = await Promise.all(
        publishers.map(async (publisher) => {
          const { count, error: countError } = await supabase
            .from('livros')
            .select('*', { count: 'exact', head: true })
            .eq('editora_id', publisher.id)

          if (countError) {
            console.warn(`Erro ao contar livros da editora ${publisher.id}:`, countError)
            return { ...publisher, books_count: 0 }
          }

          return { ...publisher, books_count: count || 0 }
        })
      )

      return { success: true, data: publishersWithCount }
    } catch (error) {
      console.error('Erro ao buscar editoras:', error)
      return { success: false, error: error.message }
    }
  }

  static async createPublisher(publisherData) {
    try {
      const { data, error } = await supabase
        .from('editoras')
        .insert([publisherData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar editora:', error)
      return { success: false, error: error.message }
    }
  }

  static async updatePublisher(id, publisherData) {
    try {
      const { data, error } = await supabase
        .from('editoras')
        .update(publisherData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar editora:', error)
      return { success: false, error: error.message }
    }
  }

  static async deletePublisher(id) {
    try {
      const { data, error } = await supabase
        .from('editoras')
        .delete()
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar editora:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE EMPRÉSTIMOS
  // ===============================

  static async getUserLoans(userId) {
    try {
      console.log('🔍 Buscando empréstimos para usuário:', userId)

      // Verificar conectividade de rede primeiro
      if (!navigator.onLine) {
        console.log('🚫 Sem conexão com a internet, usando dados mockados...')
        return this.getMockLoansData(userId)
      }

      const { data, error } = await supabase
        .from('emprestimos')
        .select(`
          *,
          livros(
            id,
            titulo,
            autor,
            isbn,
            ano_publicacao,
            descricao,
            categorias(nome),
            editoras(nome)
          ),
          usuarios!usuario_id(nome, email)
        `)
        .eq('usuario_id', userId)
        .order('data_emprestimo', { ascending: false })

      if (error) {
        console.error('⚠️ Erro na query de empréstimos:', error)

        // Verificar se é um erro de conexão
        const isConnectionError =
          error.message.includes('fetch') ||
          error.message.includes('network') ||
          error.message.includes('ERR_CONNECTION') ||
          error.message.includes('Failed to fetch') ||
          error.code === '' ||
          error.message.includes('TypeError')

        if (isConnectionError) {
          console.log('🔄 Supabase indisponível (erro de conexão), usando dados mockados...')
          return this.getMockLoansData(userId)
        }

        // Verificar se é um erro de RLS
        if (error.code === 'PGRST301' || error.message.includes('permission')) {
          console.error('🔒 Erro de permissões RLS')
          throw new Error('Permissões insuficientes. Verifique as políticas RLS no Supabase.')
        }

        // Outros erros não relacionados à conectividade
        console.error('🚨 Erro não relacionado à conectividade:', error)
        throw error
      }

      console.log('✅ Empréstimos carregados:', data?.length || 0)
      return { success: true, data, isMocked: false }
    } catch (error) {
      console.error('❌ Erro ao buscar empréstimos do usuário:', error)

      // Se for erro de conectividade, usar dados mockados
      const isConnectionError =
        error.message.includes('fetch') ||
        error.message.includes('network') ||
        error.message.includes('ERR_CONNECTION') ||
        error.message.includes('Failed to fetch') ||
        error.message.includes('TypeError') ||
        !navigator.onLine

      if (isConnectionError) {
        console.log('🔄 Erro de conectividade capturado no catch, usando dados mockados...')
        return this.getMockLoansData(userId)
      }

      // Retornar array vazio em caso de outros erros para não quebrar a interface
      return {
        success: false,
        error: error.message,
        data: [], // Fallback para evitar crashes na UI
        isMocked: false
      }
    }
  }

  // Método auxiliar para dados mockados de empréstimos
  static getMockLoansData(userId) {
    const mockData = [
      {
        id: 1,
        usuario_id: userId,
        livro_id: 1,
        data_emprestimo: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        data_vencimento: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'Ativo',
        livros: {
          id: 1,
          titulo: 'O Senhor dos Anéis',
          autor: 'J.R.R. Tolkien',
          isbn: '978-0547928227',
          ano_publicacao: 1954,
          descricao: 'Uma épica jornada pela Terra Média',
          categorias: { nome: 'Fantasia' },
          editoras: { nome: 'HarperCollins' }
        },
        usuarios: { nome: 'Usuário Demo', email: 'demo@biblioteca.com' }
      },
      {
        id: 2,
        usuario_id: userId,
        livro_id: 2,
        data_emprestimo: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        data_vencimento: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'Ativo',
        livros: {
          id: 2,
          titulo: '1984',
          autor: 'George Orwell',
          isbn: '978-0451524935',
          ano_publicacao: 1949,
          descricao: 'Distopia sobre vigilância e controle',
          categorias: { nome: 'Ficção Científica' },
          editoras: { nome: 'Signet Classics' }
        },
        usuarios: { nome: 'Usuário Demo', email: 'demo@biblioteca.com' }
      }
    ]

    return {
      success: true,
      data: mockData,
      isMocked: true,
      message: 'Dados simulados - Servidor temporariamente indisponível'
    }
  }

  static async createLoan(loanData) {
    try {
      const { data, error } = await supabase
        .from('emprestimos')
        .insert([loanData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar empréstimo:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateLoan(id, loanData) {
    try {
      const { data, error } = await supabase
        .from('emprestimos')
        .update(loanData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar empréstimo:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE RESERVAS
  // ===============================

  static async getUserReservations(userId) {
    try {
      const { data, error } = await supabase
        .from('reservas')
        .select(`
          *,
          livros(
            id,
            titulo,
            autor,
            isbn,
            ano_publicacao,
            descricao,
            categorias(nome),
            editoras(nome)
          )
        `)
        .eq('usuario_id', userId)
        .order('data_reserva', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar reservas do usuário:', error)
      return { success: false, error: error.message }
    }
  }

  static async createReservation(reservationData) {
    try {
      const { data, error } = await supabase
        .from('reservas')
        .insert([reservationData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar reserva:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateReservation(id, reservationData) {
    try {
      const { data, error } = await supabase
        .from('reservas')
        .update(reservationData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar reserva:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE MULTAS
  // ===============================

  static async getUserFines(userId) {
    try {
      const { data, error } = await supabase
        .from('multas')
        .select(`
          *,
          emprestimos(
            livros(titulo, autor)
          )
        `)
        .eq('usuario_id', userId)
        .order('criado_em', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar multas do usuário:', error)
      return { success: false, error: error.message }
    }
  }

  static async createFine(fineData) {
    try {
      const { data, error } = await supabase
        .from('multas')
        .insert([fineData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao criar multa:', error)
      return { success: false, error: error.message }
    }
  }

  static async updateFine(id, fineData) {
    try {
      const { data, error } = await supabase
        .from('multas')
        .update(fineData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao atualizar multa:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES ADMINISTRATIVAS
  // ===============================

  static async getSystemStats() {
    try {
      // Total de usuários
      const { count: totalUsers } = await supabase
        .from('usuarios')
        .select('*', { count: 'exact', head: true })

      // Total de livros
      const { count: totalBooks } = await supabase
        .from('livros')
        .select('*', { count: 'exact', head: true })

      // Empréstimos ativos
      const { count: activeLoans } = await supabase
        .from('emprestimos')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Ativo')

      // Reservas ativas
      const { count: activeReservations } = await supabase
        .from('reservas')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Ativa')

      return {
        success: true,
        data: {
          total_usuarios: totalUsers || 0,
          total_livros: totalBooks || 0,
          emprestimos_ativos: activeLoans || 0,
          reservas_ativas: activeReservations || 0
        }
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas do sistema:', error)
      return { success: false, error: error.message }
    }
  }

  static async getAllUsers(filters = {}) {
    try {
      let query = supabase
        .from('usuarios')
        .select('id, nome, email, nif, telefone, morada, tipo, ativo, criado_em')

      if (filters.tipo) {
        query = query.eq('tipo', filters.tipo)
      }
      if (filters.ativo !== undefined) {
        query = query.eq('ativo', filters.ativo)
      }
      if (filters.nome) {
        query = query.ilike('nome', `%${filters.nome}%`)
      }

      const { data, error } = await query.order('nome')

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteUser(userId) {
    try {
      const { error } = await supabase
        .from('usuarios')
        .delete()
        .eq('id', userId)

      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      return { success: false, error: error.message }
    }
  }

  static async resetUserPassword(userId) {
    try {
      // Gerar nova senha temporária
      const newPassword = Math.random().toString(36).slice(-8) + '123!'

      // Hash da senha (simplificado para demo)
      const hashedPassword = btoa(newPassword) // Em produção, use bcrypt

      const { error } = await supabase
        .from('usuarios')
        .update({ password_hash: hashedPassword })
        .eq('id', userId)

      if (error) throw error

      return {
        success: true,
        newPassword: newPassword,
        message: 'Senha redefinida com sucesso'
      }
    } catch (error) {
      console.error('Erro ao redefinir senha:', error)
      return { success: false, error: error.message }
    }
  }

  static async getAllLoans(filters = {}) {
    try {
      let query = supabase
        .from('emprestimos')
        .select(`
          *,
          livros(titulo, autor, isbn),
          usuarios!usuario_id(nome, email)
        `)

      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.usuario_id) {
        query = query.eq('usuario_id', filters.usuario_id)
      }

      const { data, error } = await query.order('data_emprestimo', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar empréstimos:', error)
      return { success: false, error: error.message }
    }
  }

  static async getAllReservations(filters = {}) {
    try {
      let query = supabase
        .from('reservas')
        .select(`
          *,
          livros(titulo, autor, isbn),
          usuarios!usuario_id(nome, email)
        `)

      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.usuario_id) {
        query = query.eq('usuario_id', filters.usuario_id)
      }

      const { data, error } = await query.order('data_reserva', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar reservas:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE PÁGINAS DE LIVROS
  // ===============================

  static async saveBookPages(bookId, pages) {
    try {
      // Primeiro, limpar páginas existentes
      await supabase
        .from('book_pages')
        .delete()
        .eq('book_id', bookId)

      // Inserir novas páginas
      const pagesData = pages.map(page => ({
        book_id: bookId,
        page_number: page.pageNumber,
        content: page.content,
        type: page.type || 'text'
      }))

      const { data, error } = await supabase
        .from('book_pages')
        .insert(pagesData)
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao salvar páginas do livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async getBookPages(bookId) {
    try {
      const { data, error } = await supabase
        .from('book_pages')
        .select('*')
        .eq('book_id', bookId)
        .order('page_number')

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar páginas do livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async getBookPage(bookId, pageNumber) {
    try {
      const { data, error } = await supabase
        .from('book_pages')
        .select('*')
        .eq('book_id', bookId)
        .eq('page_number', pageNumber)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar página do livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteBookPages(bookId) {
    try {
      const { error } = await supabase
        .from('book_pages')
        .delete()
        .eq('book_id', bookId)

      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Erro ao deletar páginas do livro:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE ÍNDICE (TABLE OF CONTENTS)
  // ===============================

  static async saveBookToc(bookId, chapters) {
    try {
      // Limpar índice existente
      await supabase
        .from('book_toc')
        .delete()
        .eq('book_id', bookId)

      // Inserir novos capítulos
      const tocData = chapters.map(chapter => ({
        book_id: bookId,
        chapter_number: chapter.id,
        title: chapter.title,
        start_page: chapter.startPage,
        end_page: chapter.endPage
      }))

      const { data, error } = await supabase
        .from('book_toc')
        .insert(tocData)
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao salvar índice do livro:', error)
      return { success: false, error: error.message }
    }
  }

  static async getBookToc(bookId) {
    try {
      const { data, error } = await supabase
        .from('book_toc')
        .select('*')
        .eq('book_id', bookId)
        .order('chapter_number')

      if (error) throw error

      // Mapear para o formato esperado
      const chapters = data.map(item => ({
        id: item.chapter_number,
        title: item.title,
        startPage: item.start_page,
        endPage: item.end_page
      }))

      return { success: true, data: chapters }
    } catch (error) {
      console.error('Erro ao buscar índice do livro:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE MARCADORES
  // ===============================

  static async saveBookmark(userId, bookId, loanId, page, note = '') {
    try {
      const bookmarkData = {
        user_id: userId,
        book_id: bookId,
        loan_id: loanId,
        page_number: page,
        note: note,
        created_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('bookmarks')
        .insert([bookmarkData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao salvar marcador:', error)
      return { success: false, error: error.message }
    }
  }

  static async getBookmarks(userId, bookId, loanId = null) {
    try {
      let query = supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .eq('book_id', bookId)

      if (loanId) {
        query = query.eq('loan_id', loanId)
      }

      const { data, error } = await query.order('page_number')

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar marcadores:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteBookmark(bookmarkId) {
    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('id', bookmarkId)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar marcador:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE ANOTAÇÕES
  // ===============================

  static async saveNote(userId, bookId, loanId, page, content) {
    try {
      const noteData = {
        user_id: userId,
        book_id: bookId,
        loan_id: loanId,
        page_number: page,
        content: content,
        created_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('reading_notes')
        .insert([noteData])
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao salvar anotação:', error)
      return { success: false, error: error.message }
    }
  }

  static async getNotes(userId, bookId, loanId = null) {
    try {
      let query = supabase
        .from('reading_notes')
        .select('*')
        .eq('user_id', userId)
        .eq('book_id', bookId)

      if (loanId) {
        query = query.eq('loan_id', loanId)
      }

      const { data, error } = await query.order('page_number', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao buscar anotações:', error)
      return { success: false, error: error.message }
    }
  }

  static async deleteNote(noteId) {
    try {
      const { data, error } = await supabase
        .from('reading_notes')
        .delete()
        .eq('id', noteId)
        .select()
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao deletar anotação:', error)
      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE PROGRESSO DE LEITURA
  // ===============================

  static async saveReadingProgress(userId, bookId, loanId, currentPage, progressData = {}) {
    try {
      console.log(`Salvando progresso de leitura para user:${userId}, book:${bookId}, loan:${loanId}, página:${currentPage}`)

      const progressRecord = {
        user_id: userId,
        book_id: bookId,
        loan_id: loanId,
        current_page: currentPage,
        progress_percentage: progressData.percentage || 0,
        reading_time_minutes: progressData.readingTime || 0,
        last_read_at: new Date().toISOString(),
        settings: progressData.settings || {}
      }

      // Verificar se já existe um registro (com tratamento de erro)
      let existing = null
      try {
        const { data: existingData } = await supabase
          .from('reading_progress')
          .select('id')
          .eq('user_id', userId)
          .eq('book_id', bookId)
          .eq('loan_id', loanId)
          .maybeSingle()

        existing = existingData
      } catch (checkError) {
        console.warn('Erro ao verificar registro existente:', checkError.message)
        // Continuar e tentar inserir
      }

      let result
      if (existing) {
        // Atualizar existente
        result = await supabase
          .from('reading_progress')
          .update(progressRecord)
          .eq('id', existing.id)
          .select()
          .single()
      } else {
        // Criar novo
        result = await supabase
          .from('reading_progress')
          .insert([progressRecord])
          .select()
          .single()
      }

      if (result.error) throw result.error
      return { success: true, data: result.data }
    } catch (error) {
      console.error('Erro ao salvar progresso de leitura:', error)

      // Se for erro de RLS ou tabela não configurada, armazenar localmente como fallback
      if (error.code === 'PGRST204' || error.code === '42P01' || error.message.includes('403') || error.message.includes('406')) {
        console.warn('Problema com RLS/tabela, salvando progresso localmente como fallback')

        // Salvar no localStorage como fallback
        const fallbackKey = `reading_progress_${userId}_${bookId}_${loanId}`
        const fallbackData = {
          current_page: currentPage,
          progress_percentage: progressData.percentage || 0,
          reading_time_minutes: progressData.readingTime || 0,
          last_read_at: new Date().toISOString(),
          settings: progressData.settings || {},
          saved_locally: true
        }

        try {
          localStorage.setItem(fallbackKey, JSON.stringify(fallbackData))
          console.log('Progresso salvo localmente como fallback')
          return { success: true, data: fallbackData, fallback: true }
        } catch (storageError) {
          console.error('Erro ao salvar no localStorage:', storageError)
        }
      }

      return { success: false, error: error.message }
    }
  }

  static async getReadingProgress(userId, bookId, loanId) {
    try {
      console.log(`Buscando progresso de leitura para user:${userId}, book:${bookId}, loan:${loanId}`)

      const { data, error } = await supabase
        .from('reading_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('book_id', bookId)
        .eq('loan_id', loanId)
        .maybeSingle() // Use maybeSingle em vez de single para não dar erro se não encontrar

      if (error && error.code !== 'PGRST116') {
        console.error('Erro na query reading_progress:', error)
        throw error
      }

      // Se não encontrar dados, retornar estrutura padrão
      const defaultProgress = {
        current_page: 1,
        progress_percentage: 0,
        reading_time_minutes: 0,
        settings: {},
        last_read_at: new Date().toISOString()
      }

      return {
        success: true,
        data: data || defaultProgress
      }
    } catch (error) {
      console.error('Erro ao buscar progresso de leitura:', error)

      // Se for erro de tabela não existir ou RLS, tentar localStorage como fallback
      if (error.code === 'PGRST204' || error.code === '42P01' || error.message.includes('406')) {
        console.warn('Tabela reading_progress não configurada corretamente, verificando localStorage')

        try {
          const fallbackKey = `reading_progress_${userId}_${bookId}_${loanId}`
          const localData = localStorage.getItem(fallbackKey)

          if (localData) {
            const parsedData = JSON.parse(localData)
            console.log('Progresso recuperado do localStorage')
            return { success: true, data: parsedData, fromLocal: true }
          }
        } catch (storageError) {
          console.warn('Erro ao ler localStorage:', storageError)
        }

        // Se não há dados locais, retornar padrão
        return {
          success: true,
          data: {
            current_page: 1,
            progress_percentage: 0,
            reading_time_minutes: 0,
            settings: {},
            last_read_at: new Date().toISOString()
          }
        }
      }

      return { success: false, error: error.message }
    }
  }

  // ===============================
  // OPERAÇÕES DE AUDITORIA
  // ===============================

  static async logAction(action, resource, resourceId = null, additionalData = null) {
    try {
      // Obter informações do usuário logado
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        console.warn('Usuário não autenticado para log de auditoria')
        return { success: false, error: 'Usuário não autenticado' }
      }

      // Obter dados do usuário do banco
      const { data: userData } = await supabase
        .from('usuarios')
        .select('id, nome, email')
        .eq('auth_user_id', user.id)
        .single()

      const logData = {
        tabela: resource,
        operacao: action,
        registro_id: resourceId,
        usuario_id: userData?.id,
        dados_novos: additionalData ? JSON.stringify(additionalData) : null,
        ip_address: await this.getClientIP(),
        user_agent: navigator.userAgent
      }

      const { data, error } = await supabase
        .from('auditoria')
        .insert([logData])
        .select()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Erro ao registrar log de auditoria:', error)
      return { success: false, error: error.message }
    }
  }

  static async getAuditLogs(filters = {}) {
    try {
      let query = supabase
        .from('auditoria')
        .select(`
          *,
          usuarios(nome, email)
        `)

      // Aplicar filtros
      if (filters.action) {
        query = query.eq('operacao', filters.action)
      }
      if (filters.table) {
        query = query.eq('tabela', filters.table)
      }
      if (filters.userId) {
        query = query.eq('usuario_id', filters.userId)
      }
      if (filters.startDate) {
        query = query.gte('criado_em', filters.startDate)
      }
      if (filters.endDate) {
        query = query.lte('criado_em', filters.endDate)
      }
      if (filters.search) {
        // Busca por texto em múltiplos campos
        query = query.or(`operacao.ilike.%${filters.search}%,tabela.ilike.%${filters.search}%,ip_address.ilike.%${filters.search}%`)
      }

      const { data, error } = await query
        .order('criado_em', { ascending: false })
        .limit(filters.limit || 100)

      if (error) throw error

      // Transformar dados para o formato esperado pela interface
      const transformedData = data.map(log => ({
        id: log.id,
        level: this.mapOperationToLevel(log.operacao),
        action: log.operacao,
        resource: log.tabela,
        user_name: log.usuarios?.nome || 'Sistema',
        user_email: log.usuarios?.email || null,
        ip_address: log.ip_address,
        user_agent: log.user_agent,
        session_id: `sess_${Math.random().toString(36).substr(2, 16)}`, // Simular por enquanto
        request_id: `req_${Math.random().toString(36).substr(2, 12)}`, // Simular por enquanto
        description: this.generateLogDescription(log.operacao, log.tabela, log.usuarios?.nome),
        additional_data: log.dados_novos ? JSON.parse(log.dados_novos) : log.dados_anteriores ? JSON.parse(log.dados_anteriores) : null,
        created_at: log.criado_em
      }))

      return { success: true, data: transformedData }
    } catch (error) {
      console.error('Erro ao buscar logs de auditoria:', error)
      return { success: false, error: error.message }
    }
  }

  static async getAuditStats() {
    try {
      const { data, error } = await supabase
        .from('auditoria')
        .select('operacao, criado_em')

      if (error) throw error

      const today = new Date().toISOString().split('T')[0]
      const totalLogs = data.length
      const todayLogs = data.filter(log =>
        log.criado_em.split('T')[0] === today
      ).length

      // Contar por nível (baseado na operação)
      const warningLogs = data.filter(log =>
        ['UPDATE', 'DELETE'].includes(log.operacao)
      ).length

      const errorLogs = data.filter(log =>
        ['DELETE'].includes(log.operacao)
      ).length

      return {
        success: true,
        data: {
          totalLogs,
          todayLogs,
          warningLogs,
          errorLogs
        }
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas de auditoria:', error)
      return { success: false, error: error.message }
    }
  }

  static mapOperationToLevel(operation) {
    switch (operation) {
      case 'INSERT': return 'INFO'
      case 'UPDATE': return 'WARNING'
      case 'DELETE': return 'ERROR'
      case 'LOGIN': return 'INFO'
      case 'LOGOUT': return 'INFO'
      case 'ACCESS': return 'INFO'
      case 'EXPORT': return 'INFO'
      default: return 'INFO'
    }
  }

  static generateLogDescription(operation, table, userName) {
    const user = userName || 'Sistema'
    const tableMap = {
      usuarios: 'usuários',
      livros: 'livros',
      emprestimos: 'empréstimos',
      reservas: 'reservas',
      multas: 'multas',
      categorias: 'categorias',
      editoras: 'editoras'
    }

    const resource = tableMap[table] || table

    switch (operation) {
      case 'INSERT':
        return `${user} criou um novo registro em ${resource}`
      case 'UPDATE':
        return `${user} atualizou um registro em ${resource}`
      case 'DELETE':
        return `${user} excluiu um registro de ${resource}`
      case 'LOGIN':
        return `${user} fez login no sistema`
      case 'LOGOUT':
        return `${user} fez logout do sistema`
      case 'ACCESS':
        return `${user} acessou ${resource}`
      case 'EXPORT':
        return `${user} exportou dados de ${resource}`
      default:
        return `Ação ${operation} executada por ${user} em ${resource}`
    }
  }

  static async getClientIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json')
      const data = await response.json()
      return data.ip
    } catch {
      return '127.0.0.1' // Fallback para localhost
    }
  }
}

export default DatabaseService
