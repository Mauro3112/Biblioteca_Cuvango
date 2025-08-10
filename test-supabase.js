// Script de teste para verificar conexão com Supabase
// Execute: node test-supabase.js

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Carregar variáveis de ambiente
dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

console.log('🔍 Testando configuração do Supabase...\n')

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Erro: Variáveis de ambiente não configuradas!')
  console.log('Certifique-se de criar o arquivo .env com:')
  console.log('SUPABASE_URL=https://seu-project-id.supabase.co')
  console.log('SUPABASE_ANON_KEY=sua-chave-publica-anonima')
  process.exit(1)
}

console.log('✅ Variáveis de ambiente encontradas')
console.log(`📡 URL: ${supabaseUrl}`)
console.log(`🔑 Key: ${supabaseAnonKey.substring(0, 20)}...`)

// Criar cliente Supabase
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    console.log('\n🔄 Testando conexão...')

    // Testar conexão básica
    const { error } = await supabase
      .from('usuarios')
      .select('count')
      .limit(1)

    if (error && error.code === '42P01') {
      console.log('⚠️  Tabela "usuarios" não encontrada')
      console.log('Execute os scripts de migration:')
      console.log('1. backend/migrations/001_create_tables.sql')
      console.log('2. backend/migrations/002_setup_supabase.sql')
      return
    }

    if (error) {
      console.error('❌ Erro na conexão:', error.message)
      return
    }

    console.log('✅ Conexão com Supabase funcionando!')

    // Testar autenticação
    console.log('\n🔄 Testando sistema de autenticação...')

    const { error: authError } = await supabase.auth.getSession()

    if (authError) {
      console.error('❌ Erro no sistema de auth:', authError.message)
      return
    }

    console.log('✅ Sistema de autenticação funcionando!')

    // Testar se tabelas existem
    console.log('\n🔄 Verificando tabelas...')

    const tables = ['usuarios', 'categorias', 'editoras', 'livros', 'emprestimos', 'reservas', 'multas', 'auditoria']

    for (const table of tables) {
      try {
        const { error: tableError } = await supabase
          .from(table)
          .select('count')
          .limit(1)

        if (tableError && tableError.code === '42P01') {
          console.log(`⚠️  Tabela "${table}" não encontrada`)
        } else if (tableError) {
          console.log(`❌ Erro na tabela "${table}":`, tableError.message)
        } else {
          console.log(`✅ Tabela "${table}" OK`)
        }
      } catch (err) {
        console.log(`❌ Erro ao verificar tabela "${table}":`, err.message)
      }
    }

    console.log('\n🎉 Teste concluído! O sistema está pronto para uso.')

  } catch (error) {
    console.error('❌ Erro inesperado:', error.message)
  }
}

testConnection()
