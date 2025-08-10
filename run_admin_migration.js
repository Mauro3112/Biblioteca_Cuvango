import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://poaxdkjuxmaxakjsilgg.supabase.co'
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBvYXhka2p1eG1heGFranNpbGdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM2MTI3MDYsImV4cCI6MjA2OTE4ODcwNn0.Zd0JYE4m6Sk8szRdbkgt0hgJPUv48aCSsOn8me54J5E'

const supabase = createClient(supabaseUrl, supabaseKey)

async function runAdminMigration() {
  console.log('🚀 Executando migration completa para usuário administrador...')

  const adminEmail = 'admin@biblioteca.com'
  const adminPassword = 'Admin@123456'

  try {
    // 1. Verificar se o usuário admin já existe na tabela usuarios
    console.log('🔍 Verificando usuário na tabela usuarios...')
    const { data: existingUser } = await supabase
      .from('usuarios')
      .select('id, email')
      .eq('email', adminEmail)
      .single()

    if (existingUser) {
      console.log('✅ Usuário administrador já existe na tabela usuarios:', existingUser.email)
      console.log('🔍 Verificando se também existe na auth.users...')
    }

    // 2. Tentar criar usuário na auth.users
    console.log('👤 Tentando criar usuário na auth.users...')
    let authUserId = null

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: adminEmail,
        password: adminPassword,
        options: {
          data: {
            nome: 'Administrador do Sistema',
            tipo: 'Administrador'
          }
        }
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          console.log('📧 Usuário já existe na auth.users')
          // Tentar fazer login para obter o ID
          const { data: loginData } = await supabase.auth.signInWithPassword({
            email: adminEmail,
            password: adminPassword
          })
          authUserId = loginData?.user?.id
        } else {
          console.log('⚠️  Erro na auth.users:', authError.message)
        }
      } else {
        authUserId = authData?.user?.id
        console.log('✅ Usuário criado na auth.users!')
      }
    } catch (authError) {
      console.log('⚠️  Não foi possível criar na auth.users:', authError.message)
    }

    // 3. Criar/atualizar na tabela usuarios
    console.log('📝 Processando tabela usuarios...')
    const adminData = {
      nome: 'Administrador do Sistema',
      email: adminEmail,
      nif: '123456789',
      telefone: '+351 912 345 678',
      morada: 'Sede da Biblioteca Digital',
      tipo: 'Administrador',
      senha: adminPassword,
      ativo: true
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

    console.log('\n🎉 MIGRATION CONCLUÍDA!')
    console.log('📧 Email:', adminEmail)
    console.log('🔑 Senha:', adminPassword)
    console.log('🔗 Auth ID:', authUserId || 'Será configurado manualmente')

    if (!authUserId) {
      console.log('\n⚠️  AÇÃO NECESSÁRIA:')
      console.log('1. Acesse o painel do Supabase')
      console.log('2. Vá em Authentication > Users')
      console.log('3. Adicione manualmente o usuário:')
      console.log(`   - Email: ${adminEmail}`)
      console.log(`   - Senha: ${adminPassword}`)
      console.log('4. Marque "Auto Confirm User"')
    } else {
      console.log('\n✅ Sistema pronto para login!')
    }

  } catch (error) {
    console.error('❌ Erro na migration:', error.message)
    console.error('Detalhes:', error)
  }
}

// Executar migration
runAdminMigration()
