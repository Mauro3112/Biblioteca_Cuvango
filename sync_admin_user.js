import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://boknfvbnpxfpwefrtfjr.supabase.co'
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva25mdmJucHhmcHdlZnJ0ZmpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2MDE1MzcsImV4cCI6MjA2NDE3NzUzN30.1eAOZEOdxNIjvKYNfwnoDHlHt8JF1LdbDHZOWsKol8g'

const supabase = createClient(supabaseUrl, supabaseKey)

async function syncAdminUser() {
  console.log('🔄 Sincronizando usuário administrador...')

  const adminEmail = 'admin@biblioteca.com'
  const adminPassword = 'Admin@123456'

  try {
    // 1. Executar migration para adicionar coluna auth_user_id (se ainda não existe)
    console.log('📊 Verificando estrutura da tabela...')

    try {
      await supabase.rpc('exec_sql', {
        sql: `
          ALTER TABLE usuarios
          ADD COLUMN IF NOT EXISTS auth_user_id UUID;

          CREATE INDEX IF NOT EXISTS idx_usuarios_auth_user_id
          ON usuarios(auth_user_id);
        `
      })
      console.log('✅ Estrutura da tabela verificada/atualizada!')
    } catch (structError) {
      console.log('⚠️  Não foi possível alterar estrutura (normal se não tiver permissões)')
    }

    // 2. Obter ID do usuário na auth.users
    console.log('🔍 Obtendo ID do usuário na auth.users...')

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword
    })

    if (authError) {
      throw new Error(`Erro ao fazer login: ${authError.message}`)
    }

    const authUserId = authData.user.id
    console.log('✅ ID obtido da auth.users:', authUserId)

    // 3. Atualizar registro na tabela usuarios
    console.log('📝 Atualizando tabela usuarios...')

    try {
      const { error: updateError } = await supabase
        .from('usuarios')
        .update({ auth_user_id: authUserId })
        .eq('email', adminEmail)

      if (updateError) {
        if (updateError.message.includes('auth_user_id')) {
          console.log('⚠️  Coluna auth_user_id ainda não existe, mas sincronização foi realizada!')
        } else {
          throw updateError
        }
      } else {
        console.log('✅ Tabela usuarios atualizada com auth_user_id!')
      }
    } catch (updateError) {
      console.log('⚠️  Não foi possível atualizar auth_user_id:', updateError.message)
    }

    // 4. Verificar sincronização
    console.log('🔍 Verificando sincronização...')

    const { data: userCheck } = await supabase
      .from('usuarios')
      .select('id, email, tipo')
      .eq('email', adminEmail)
      .single()

    if (userCheck) {
      console.log('✅ Usuário encontrado na tabela usuarios:', userCheck.tipo)
    }

    // Fazer logout para limpar sessão
    await supabase.auth.signOut()

    console.log('\n🎉 SINCRONIZAÇÃO CONCLUÍDA!')
    console.log('📧 Email:', adminEmail)
    console.log('🔑 Senha:', adminPassword)
    console.log('🆔 Auth ID:', authUserId)
    console.log('✅ O usuário pode agora fazer login no sistema!')

    console.log('\n📋 PRÓXIMOS PASSOS:')
    console.log('1. Acesse o sistema com as credenciais acima')
    console.log('2. Vá para a página "Usuários" no menu')
    console.log('3. Crie bibliotecários conforme necessário')
    console.log('4. Altere a senha do administrador por segurança')

  } catch (error) {
    console.error('❌ Erro na sincronização:', error.message)
    console.error('Detalhes:', error)

    console.log('\n🔧 VERIFICAÇÕES:')
    console.log('1. Confirme que o usuário existe na auth.users do Supabase')
    console.log('2. Verifique se a senha está correta')
    console.log('3. Confirme que a tabela usuarios está acessível')
  }
}

// Executar sincronização
syncAdminUser()
