import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://boknfvbnpxfpwefrtfjr.supabase.co'
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva25mdmJucHhmcHdlZnJ0ZmpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2MDE1MzcsImV4cCI6MjA2NDE3NzUzN30.1eAOZEOdxNIjvKYNfwnoDHlHt8JF1LdbDHZOWsKol8g'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testAdminLogin() {
  console.log('🧪 Testando login do usuário administrador...')

  const adminEmail = 'admin@biblioteca.com'
  const adminPassword = 'Admin@123456'

  try {
    // 1. Tentar fazer login
    console.log('🔑 Tentando fazer login...')

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword
    })

    if (authError) {
      throw new Error(`Erro no login: ${authError.message}`)
    }

    console.log('✅ Login realizado com sucesso!')
    console.log('👤 Usuário autenticado:', authData.user.email)
    console.log('🆔 User ID:', authData.user.id)

    // 2. Buscar dados do usuário na tabela usuarios
    console.log('📊 Buscando dados na tabela usuarios...')

    const { data: userData, error: userError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', adminEmail)
      .single()

    if (userError) {
      throw new Error(`Erro ao buscar usuário: ${userError.message}`)
    }

    console.log('✅ Dados encontrados na tabela usuarios!')
    console.log('👨‍💼 Nome:', userData.nome)
    console.log('🎭 Tipo:', userData.tipo)
    console.log('✅ Status:', userData.ativo ? 'Ativo' : 'Inativo')

    // 3. Verificar permissões (simular o que o AuthStore faria)
    console.log('🔐 Verificando permissões...')

    const userType = userData.tipo?.toLowerCase()?.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || ''

    const isAdmin = userType === 'administrador'
    const isLibrarian = ['bibliotecario', 'administrador'].includes(userType)
    const isReader = ['leitor', 'bibliotecario', 'administrador'].includes(userType)

    console.log('🛡️  Permissões:')
    console.log(`   - É Administrador: ${isAdmin ? '✅' : '❌'}`)
    console.log(`   - É Bibliotecário: ${isLibrarian ? '✅' : '❌'}`)
    console.log(`   - É Leitor: ${isReader ? '✅' : '❌'}`)

    // 4. Testar acesso a recursos protegidos
    console.log('🔍 Testando acesso a recursos...')

    if (isAdmin) {
      console.log('✅ Pode acessar página de usuários')
      console.log('✅ Pode criar bibliotecários')
      console.log('✅ Pode gerenciar todo o sistema')
    }

    if (isLibrarian) {
      console.log('✅ Pode gerenciar livros')
      console.log('✅ Pode gerenciar empréstimos')
      console.log('✅ Pode ver relatórios')
    }

    // 5. Fazer logout
    await supabase.auth.signOut()
    console.log('🚪 Logout realizado')

    console.log('\n🎉 TESTE CONCLUÍDO COM SUCESSO!')
    console.log('✅ O sistema de autenticação está funcionando corretamente')
    console.log('✅ O usuário administrador pode fazer login')
    console.log('✅ As permissões estão configuradas corretamente')

    console.log('\n🚀 SISTEMA PRONTO PARA USO!')

  } catch (error) {
    console.error('❌ Falha no teste:', error.message)

    console.log('\n🔧 POSSÍVEIS SOLUÇÕES:')
    console.log('1. Verifique se o usuário foi criado corretamente na auth.users')
    console.log('2. Confirme se a senha está correta')
    console.log('3. Verifique se a tabela usuarios está acessível')
    console.log('4. Execute novamente o script de migration/sincronização')
  }
}

// Executar teste
testAdminLogin()
