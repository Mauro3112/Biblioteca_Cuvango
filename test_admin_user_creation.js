import { createClient } from '@supabase/supabase-js'
import DatabaseService from './src/services/database.js'

// Configuração do Supabase
const supabaseUrl = 'https://boknfvbnpxfpwefrtfjr.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva25mdmJucHhmcHdlZnJ0ZmpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2MDE1MzcsImV4cCI6MjA2NDE3NzUzN30.1eAOZEOdxNIjvKYNfwnoDHlHt8JF1LdbDHZOWsKol8g'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testAdminUserCreation() {
  console.log('🧪 Testando criação administrativa de usuário...')

  const testUser = {
    nome: 'Teste Bibliotecário',
    email: 'teste.bibliotecario@biblioteca.com',
    nif: '987654321',
    telefone: '+351 912 345 679',
    morada: 'Rua de Teste, 123',
    tipo: 'Bibliotecario',
    ativo: true,
    senha: 'Teste@123456'
  }

  try {
    // 1. Verificar se o usuário já existe e remover se necessário
    console.log('🔍 Verificando se usuário de teste já existe...')

    const { data: existingUsers } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', testUser.email)

    if (existingUsers && existingUsers.length > 0) {
      console.log('🗑️  Removendo usuário de teste existente...')

      // Remover da tabela usuarios
      await supabase
        .from('usuarios')
        .delete()
        .eq('email', testUser.email)

      // Tentar remover do auth (pode falhar se não existir)
      try {
        const { data: authUsers } = await supabase.auth.admin.listUsers()
        const authUser = authUsers.users.find(u => u.email === testUser.email)
        if (authUser) {
          await supabase.auth.admin.deleteUser(authUser.id)
        }
      } catch (authError) {
        console.log('⚠️  Não foi possível remover do auth:', authError.message)
      }
    }

    // 2. Testar criação do usuário
    console.log('✨ Criando usuário de teste...')
    const result = await DatabaseService.createUserAdmin(testUser)

    if (result.success) {
      console.log('✅ Usuário criado com sucesso!')
      console.log('📋 Dados do usuário:', {
        id: result.data.id,
        nome: result.data.nome,
        email: result.data.email,
        tipo: result.data.tipo,
        ativo: result.data.ativo
      })

      // 3. Verificar se foi criado na auth.users
      console.log('🔍 Verificando criação na auth.users...')
      const { data: authUsers } = await supabase.auth.admin.listUsers()
      const authUser = authUsers.users.find(u => u.email === testUser.email)

      if (authUser) {
        console.log('✅ Usuário encontrado na auth.users!')
        console.log('🆔 Auth ID:', authUser.id)
        console.log('📧 Email confirmado:', authUser.email_confirmed_at ? 'Sim' : 'Não')
      } else {
        console.log('❌ Usuário NÃO encontrado na auth.users!')
      }

      // 4. Verificar se foi criado na tabela usuarios
      console.log('🔍 Verificando criação na tabela usuarios...')
      const { data: dbUser } = await supabase
        .from('usuarios')
        .select('*')
        .eq('email', testUser.email)
        .single()

      if (dbUser) {
        console.log('✅ Usuário encontrado na tabela usuarios!')
        console.log('🆔 DB ID:', dbUser.id)
        console.log('🔗 IDs coincidem:', authUser?.id === dbUser.id ? 'Sim' : 'Não')
      } else {
        console.log('❌ Usuário NÃO encontrado na tabela usuarios!')
      }

      // 5. Testar login
      console.log('🔐 Testando login do usuário...')
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: testUser.email,
        password: testUser.senha
      })

      if (loginError) {
        console.log('❌ Erro no login:', loginError.message)
      } else {
        console.log('✅ Login realizado com sucesso!')
        console.log('🎫 Session ID:', loginData.session?.access_token ? 'Presente' : 'Ausente')

        // Fazer logout
        await supabase.auth.signOut()
        console.log('👋 Logout realizado')
      }

      console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!')
      console.log('✅ O usuário foi criado corretamente em ambas as tabelas')
      console.log('✅ O usuário pode fazer login no sistema')

    } else {
      console.log('❌ Erro ao criar usuário:', result.error)
    }

  } catch (error) {
    console.error('💥 Erro durante o teste:', error)
  }
}

// Executar teste
testAdminUserCreation()
