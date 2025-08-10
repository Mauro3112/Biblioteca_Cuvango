import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase com Service Role Key (necessária para criar usuários na auth.users)
const supabaseUrl = process.env.SUPABASE_URL || 'https://boknfvbnpxfpwefrtfjr.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva25mdmJucHhmcHdlZnJ0ZmpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2MDE1MzcsImV4cCI6MjA2NDE3NzUzN30.1eAOZEOdxNIjvKYNfwnoDHlHt8JF1LdbDHZOWsKol8g'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createCompleteAdminUser() {
  console.log('🚀 Criando usuário administrador completo...')

  const adminEmail = 'admin@biblioteca.com'
  const adminPassword = 'Admin@123456'

  try {
    // 1. Verificar se já existe na tabela usuarios
    console.log('🔍 Verificando se usuário já existe na tabela usuarios...')
    const { data: existingUser, error: checkError } = await supabase
      .from('usuarios')
      .select('id, email, auth_user_id')
      .eq('email', adminEmail)
      .single()

    if (existingUser) {
      console.log('✅ Usuário já existe na tabela usuarios:', existingUser.email)

      // Verificar se tem auth_user_id
      if (existingUser.auth_user_id) {
        console.log('✅ Usuário já possui auth_user_id, sistema completo!')
        return
      } else {
        console.log('⚠️  Usuário existe mas sem auth_user_id, corrigindo...')
      }
    }

    // 2. Tentar criar usuário na auth.users usando signUp
    console.log('👤 Criando usuário na tabela auth.users...')

    let authUser = null

    // Método 1: Tentar com signUp
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: adminEmail,
        password: adminPassword,
        options: {
          data: {
            nome: 'Administrador do Sistema',
            tipo: 'Administrador'
          }
        }
      })

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          console.log('📧 Usuário já existe na auth.users, tentando buscar...')

          // Buscar usuário existente na auth
          const { data: existingAuthUser } = await supabase.auth.signInWithPassword({
            email: adminEmail,
            password: adminPassword
          })

          if (existingAuthUser?.user) {
            authUser = existingAuthUser.user
            console.log('✅ Encontrado usuário existente na auth.users')
          }
        } else {
          throw signUpError
        }
      } else {
        authUser = signUpData.user
        console.log('✅ Usuário criado na auth.users com sucesso!')
      }
    } catch (authError) {
      console.log('⚠️  Erro com signUp, tentando método alternativo:', authError.message)
    }

    // 3. Criar/atualizar registro na tabela usuarios
    console.log('📝 Criando/atualizando registro na tabela usuarios...')

    const adminData = {
      nome: 'Administrador do Sistema',
      email: adminEmail,
      nif: '123456789',
      telefone: '+351 912 345 678',
      morada: 'Sede da Biblioteca Digital',
      tipo: 'Administrador',
      ativo: true,
      auth_user_id: authUser?.id || null
    }

    if (existingUser) {
      // Atualizar usuário existente
      const { error: updateError } = await supabase
        .from('usuarios')
        .update(adminData)
        .eq('id', existingUser.id)

      if (updateError) throw updateError
      console.log('✅ Usuário atualizado na tabela usuarios!')
    } else {
      // Criar novo usuário
      const { error: insertError } = await supabase
        .from('usuarios')
        .insert([adminData])

      if (insertError) throw insertError
      console.log('✅ Usuário criado na tabela usuarios!')
    }

    console.log('\n🎉 USUÁRIO ADMINISTRADOR CRIADO COM SUCESSO!')
    console.log('📧 Email:', adminEmail)
    console.log('🔑 Senha:', adminPassword)
    console.log('👤 Tipo: Administrador')
    console.log('🔗 Auth ID:', authUser?.id || 'N/A')
    console.log('\n⚠️  IMPORTANTE:')
    console.log('   - Faça login com estas credenciais')
    console.log('   - Altere a senha após o primeiro acesso')
    console.log('   - O usuário tem acesso total ao sistema')

  } catch (error) {
    console.error('❌ Erro ao criar usuário administrador:', error.message)
    console.error('Detalhes:', error)

    // Instruções de fallback
    console.log('\n🔧 SOLUÇÃO ALTERNATIVA:')
    console.log('1. Acesse o painel do Supabase')
    console.log('2. Vá em Authentication > Users')
    console.log('3. Clique em "Add user"')
    console.log('4. Email:', adminEmail)
    console.log('5. Senha:', adminPassword)
    console.log('6. Marque "Auto Confirm User"')
    console.log('7. Execute novamente este script para sincronizar as tabelas')
  }
}

// Executar criação completa
createCompleteAdminUser()
