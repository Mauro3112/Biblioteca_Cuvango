import { supabase } from './src/boot/supabase.js'

async function executeMigration() {
  console.log('🚀 Executando migration para adicionar colunas sinopse e capa...')

  try {
    // Primeiro, vamos verificar se as colunas já existem
    console.log('🔍 Verificando estrutura atual da tabela livros...')
    const { data: currentData, error: currentError } = await supabase
      .from('livros')
      .select('*')
      .limit(1)

    if (currentError) {
      console.error('❌ Erro ao verificar tabela atual:', currentError)
      return
    }

    console.log('📋 Estrutura atual:', Object.keys(currentData[0] || {}))

    // Executar comandos SQL diretamente
    console.log('📝 Adicionando coluna sinopse...')
    const { data: data1, error: error1 } = await supabase
      .rpc('exec_sql', {
        sql: 'ALTER TABLE livros ADD COLUMN IF NOT EXISTS sinopse TEXT;'
      })

    if (error1) {
      console.error('❌ Erro ao adicionar coluna sinopse:', error1)
    } else {
      console.log('✅ Coluna sinopse processada')
    }

    console.log('📝 Adicionando coluna capa...')
    const { data: data2, error: error2 } = await supabase
      .rpc('exec_sql', {
        sql: 'ALTER TABLE livros ADD COLUMN IF NOT EXISTS capa TEXT;'
      })

    if (error2) {
      console.error('❌ Erro ao adicionar coluna capa:', error2)
    } else {
      console.log('✅ Coluna capa processada')
    }

    // Testar se as colunas funcionam agora
    console.log('🔍 Testando consulta com novas colunas...')
    const { data: testData, error: testError } = await supabase
      .from('livros')
      .select('id, titulo, autor, sinopse, capa')
      .limit(1)

    if (testError) {
      console.error('❌ Erro na consulta de teste:', testError)

      // Se ainda der erro, vamos tentar uma abordagem alternativa
      console.log('🔄 Tentando abordagem alternativa...')

      // Usar SQL direto para adicionar as colunas
      const alterTableSQL = `
        DO $$
        BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='livros' AND column_name='sinopse') THEN
            ALTER TABLE livros ADD COLUMN sinopse TEXT;
          END IF;

          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='livros' AND column_name='capa') THEN
            ALTER TABLE livros ADD COLUMN capa TEXT;
          END IF;
        END $$;
      `

      const { error: altError } = await supabase.rpc('exec_sql', { sql: alterTableSQL })

      if (altError) {
        console.error('❌ Erro na abordagem alternativa:', altError)
      } else {
        console.log('✅ Abordagem alternativa executada')

        // Testar novamente
        const { data: finalTest, error: finalError } = await supabase
          .from('livros')
          .select('id, titulo, autor, sinopse, capa')
          .limit(1)

        if (finalError) {
          console.error('❌ Ainda há erro:', finalError)
        } else {
          console.log('✅ Migration executada com sucesso!')
          console.log('📋 Resultado do teste final:', finalTest)
        }
      }
    } else {
      console.log('✅ Migration executada com sucesso!')
      console.log('📋 Resultado do teste:', testData)
    }

  } catch (error) {
    console.error('❌ Erro geral:', error)
  }
}

// Executar a migration
executeMigration().then(() => {
  console.log('🏁 Script finalizado')
  process.exit(0)
}).catch(error => {
  console.error('💥 Erro fatal:', error)
  process.exit(1)
})
