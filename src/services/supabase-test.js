import { supabase } from 'src/boot/supabase'

// Teste simples de conectividade
export async function testSupabaseConnection() {
  try {
    console.log('🧪 Testando conexão com Supabase...')

    // Teste 1: Verificar se o cliente foi criado
    if (!supabase) {
      throw new Error('Cliente Supabase não foi inicializado')
    }

    console.log('✅ Cliente Supabase inicializado')
    console.log('📍 URL:', supabase.supabaseUrl)

    // Teste 2: Tentar fazer uma query simples (sem RLS)
    const { error } = await supabase
      .from('usuarios')
      .select('count')
      .limit(1)
      .single()

    if (error) {
      console.log('⚠️ Erro na query (possível problema de RLS):', error)

      // Teste 3: Tentar query ainda mais simples
      const { data: authData, error: authError } = await supabase.auth.getSession()

      if (authError) {
        console.log('❌ Erro na autenticação:', authError)
        return { success: false, error: authError.message }
      }

      console.log('🔑 Sessão de autenticação:', authData.session ? 'Logado' : 'Não logado')

      return {
        success: false,
        error: error.message,
        details: 'Conexão OK, mas RLS pode estar bloqueando queries'
      }
    }

    console.log('✅ Query executada com sucesso!')
    return { success: true, data: 'Conexão OK' }

  } catch (error) {
    console.error('❌ Erro de conexão:', error)
    return { success: false, error: error.message }
  }
}

// Teste alternativo focado apenas em conectividade
export async function testBasicConnection() {
  try {
    console.log('🌐 Testando conectividade básica...')

    // Tentar uma operação que não depende de RLS
    const { error } = await supabase.auth.getSession()

    if (error && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'Problema de rede ou URL do Supabase incorreta',
        details: error.message
      }
    }

    console.log('✅ Conectividade básica OK')
    return { success: true, data: 'Conectividade OK' }

  } catch (error) {
    console.error('❌ Erro de conectividade:', error)

    if (error.message.includes('fetch') || error.message.includes('network')) {
      return {
        success: false,
        error: 'Problema de rede - verificar URL e chaves do Supabase',
        details: error.message
      }
    }

    return { success: false, error: error.message }
  }
}

// Teste específico para verificar status do projeto Supabase
export async function testSupabaseProjectStatus() {
  try {
    console.log('🔍 Verificando status do projeto Supabase...')

    // Teste de saúde do projeto fazendo uma requisição HTTP simples
    const projectUrl = supabase.supabaseUrl
    const response = await fetch(`${projectUrl}/rest/v1/`, {
      method: 'HEAD',
      headers: {
        'apikey': supabase.supabaseKey
      }
    })

    if (response.ok) {
      console.log('✅ Projeto Supabase está ativo')
      return { success: true, status: 'active' }
    } else {
      console.error('⚠️ Projeto pode estar pausado ou com problemas')
      return {
        success: false,
        error: `Status ${response.status}: ${response.statusText}`,
        suggestion: 'Verifique se o projeto está pausado no painel do Supabase'
      }
    }
  } catch (error) {
    console.error('❌ Erro ao verificar status:', error)

    if (error.message.includes('fetch') || error.name === 'TypeError') {
      return {
        success: false,
        error: 'Projeto Supabase inacessível - possivelmente pausado',
        suggestion: 'Acesse supabase.com e verifique se o projeto está ativo'
      }
    }

    return { success: false, error: error.message }
  }
}

// Teste específico para políticas RLS
export async function testRLSPolicies() {
  try {
    console.log('🔐 Testando políticas RLS...')

    // Primeiro, verificar se há uma sessão ativa
    const { data: session, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) {
      console.error('❌ Erro ao verificar sessão:', sessionError)
      return { success: false, error: sessionError.message }
    }

    console.log('👤 Sessão atual:', session.session ? 'Logado' : 'Não logado')

    // Tentar uma query simples em uma tabela pública
    const { error } = await supabase
      .from('livros')
      .select('count')
      .limit(1)

    if (error) {
      if (error.code === 'PGRST301' || error.message.includes('permission')) {
        return {
          success: false,
          error: 'Políticas RLS estão bloqueando o acesso',
          suggestion: 'Configure políticas RLS para permitir leitura pública ou autentique o usuário'
        }
      }

      return { success: false, error: error.message }
    }

    console.log('✅ RLS configurado corretamente')
    return { success: true, data: 'RLS OK' }

  } catch (error) {
    console.error('❌ Erro no teste RLS:', error)
    return { success: false, error: error.message }
  }
}

// Teste completo de diagnóstico
export async function runFullDiagnostic() {
  console.log('🔬 Executando diagnóstico completo do Supabase...')

  const results = {
    connectivity: await testSupabaseProjectStatus(),
    basicConnection: await testBasicConnection(),
    rls: await testRLSPolicies()
  }

  console.log('📊 Resultados do diagnóstico:', results)

  // Determinar o problema principal
  if (!results.connectivity.success) {
    return {
      success: false,
      issue: 'connectivity',
      message: 'Projeto Supabase inacessível',
      solution: 'Verifique se o projeto está ativo no painel do Supabase'
    }
  }

  if (!results.basicConnection.success) {
    return {
      success: false,
      issue: 'connection',
      message: 'Problema de conexão básica',
      solution: 'Verifique as credenciais no arquivo .env'
    }
  }

  if (!results.rls.success) {
    return {
      success: false,
      issue: 'rls',
      message: 'Políticas RLS bloqueando acesso',
      solution: 'Configure políticas RLS ou autentique o usuário'
    }
  }

  return {
    success: true,
    message: 'Todos os testes passaram',
    results
  }
}
