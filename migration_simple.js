import { createClient } from '@supabase/supabase-js'

// Configurações diretas do Supabase
const supabaseUrl = 'https://boknfvbnpxfpwefrtfjr.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva25mdmJucHhmcHdlZnJ0ZmpyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0ODYwMTUzNywiZXhwIjoyMDY0MTc3NTM3fQ.YFQS3AQyXrH9CQ-9QEeKEYNOIGjCQVpfIzJaKU9gISU'

const supabase = createClient(supabaseUrl, supabaseKey)

async function executeMigration() {
  console.log('🚀 Executando migration para adicionar colunas sinopse e capa...')

  try {
    // Verificar estrutura atual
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

    // Adicionar colunas usando SQL direto
    console.log('📝 Executando ALTER TABLE para adicionar colunas...')

    const sql = `
      DO $$
      BEGIN
        -- Adicionar coluna sinopse se não existir
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='livros' AND column_name='sinopse'
        ) THEN
          ALTER TABLE livros ADD COLUMN sinopse TEXT;
          RAISE NOTICE 'Coluna sinopse adicionada';
        ELSE
          RAISE NOTICE 'Coluna sinopse já existe';
        END IF;

        -- Adicionar coluna capa se não existir
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name='livros' AND column_name='capa'
        ) THEN
          ALTER TABLE livros ADD COLUMN capa TEXT;
          RAISE NOTICE 'Coluna capa adicionada';
        ELSE
          RAISE NOTICE 'Coluna capa já existe';
        END IF;
      END $$;
    `

    const { error } = await supabase.rpc('exec_sql', { sql })

    if (error) {
      console.error('❌ Erro ao executar SQL:', error)
      return
    }

    console.log('✅ SQL executado com sucesso')

    // Testar se as colunas funcionam
    console.log('🔍 Testando consulta com novas colunas...')
    const { data: testData, error: testError } = await supabase
      .from('livros')
      .select('id, titulo, autor, sinopse, capa')
      .limit(1)

    if (testError) {
      console.error('❌ Erro na consulta de teste:', testError)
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
