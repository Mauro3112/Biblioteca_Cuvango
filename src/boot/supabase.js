import { createClient } from '@supabase/supabase-js'
import { boot } from 'quasar/wrappers'

// URL e chave anônima do projeto Supabase
const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

// Criar cliente Supabase
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default boot(({ app }) => {
  // Disponibilizar o Supabase globalmente
  app.config.globalProperties.$supabase = supabase
  app.provide('supabase', supabase)
})

export { supabase }