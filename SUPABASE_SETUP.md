# Configuração do Supabase para Sistema de Biblioteca

## 📋 Visão Geral

Este documento explica como configurar o Supabase para o sistema de biblioteca, permitindo o registro e autenticação de usuários.

## 🚀 Configuração Inicial

### 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Faça login ou crie uma conta
3. Clique em "New Project"
4. Escolha organização e configure:
   - **Name**: Sistema Biblioteca
   - **Database Password**: (escolha uma senha forte)
   - **Region**: (escolha região mais próxima)
5. Clique em "Create new project"

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` no diretório `frontend/` com as seguintes variáveis:

```env
# Configuração do Supabase
SUPABASE_URL=https://seu-project-id.supabase.co
SUPABASE_ANON_KEY=sua-chave-publica-anonima

# Ambiente
NODE_ENV=development

# URLs da aplicação
VUE_APP_NAME=Sistema de Biblioteca
VUE_APP_VERSION=1.0.0
```

### 3. Encontrar Chaves do Supabase

1. No painel do Supabase, vá para **Settings > API**
2. Copie as seguintes informações:
   - **URL**: Use para `SUPABASE_URL`
   - **anon public**: Use para `SUPABASE_ANON_KEY`

## 🗄️ Configuração do Banco de Dados

### 1. Executar Migrations

Execute os seguintes scripts SQL no **SQL Editor** do Supabase:

1. **Primeiro**: Execute `backend/migrations/001_create_tables.sql`
2. **Depois**: Execute `backend/migrations/002_setup_supabase.sql`

### 2. Configurar Autenticação

No painel do Supabase:

1. Vá para **Authentication > Settings**
2. Configure:
   - **Enable email confirmations**: Ative se quiser confirmação por email
   - **Enable phone confirmations**: Desative por enquanto
   - **Minimum password length**: 8

### 3. Configurar Políticas RLS (Row Level Security)

As políticas já estão configuradas nos scripts de migration, mas você pode verificar em:
- **Database > Tables > [tabela] > RLS**

## 🔧 Funcionalidades Implementadas

### ✅ Registro de Usuários

O sistema agora suporta registro completo com:

- **Autenticação Supabase**: Conta criada no sistema de auth do Supabase
- **Dados Personalizados**: Informações adicionais na tabela `usuarios`
- **Validações**:
  - Email válido e único
  - NIF com 9 dígitos e único
  - Senha forte (8+ chars, maiúscula, minúscula, número)
  - Confirmação de senha
- **Tipos de Usuário**: Leitor, Bibliotecário, Administrador

### ✅ Login de Usuários

Dupla verificação:
1. **Supabase Auth**: Verifica credenciais no sistema de auth
2. **Tabela Personalizada**: Verifica se usuário existe e está ativo
3. **Fallback Local**: Se Supabase falhar, verifica senha hash local

### ✅ Logout Seguro

- Logout do Supabase Auth
- Limpeza de dados locais
- Tratamento de erros

## 📝 Como Usar

### 1. Registro de Nova Conta

```javascript
// No formulário de registro (RegisterPage.vue)
const userData = {
  nome: 'João Silva',
  email: 'joao@email.com',
  nif: '123456789',
  telefone: '912345678',
  morada: 'Rua das Flores, 123',
  senha: 'MinhaSenh@123',
  confirmarSenha: 'MinhaSenh@123',
  tipo: 'Leitor' // ou 'Bibliotecario'
}

const result = await authStore.register(userData)

if (result.success) {
  // Usuário criado e logado automaticamente
  router.push('/')
} else {
  // Exibir erro: result.error
}
```

### 2. Login

```javascript
// No formulário de login
const credentials = {
  email: 'joao@email.com',
  senha: 'MinhaSenh@123'
}

const result = await authStore.login(credentials)

if (result.success) {
  // Login bem-sucedido
  router.push('/')
} else {
  // Exibir erro: result.error
}
```

### 3. Verificar Autenticação

```javascript
// Em qualquer componente
import { useAuthStore } from 'src/stores/auth'

const authStore = useAuthStore()

// Verificar se está logado
if (authStore.isAuthenticated) {
  console.log('Usuário logado:', authStore.userName)
  console.log('Tipo:', authStore.userType)
}

// Verificar permissões
if (authStore.isAdmin) {
  // Funcionalidades de admin
}

if (authStore.isLibrarian) {
  // Funcionalidades de bibliotecário
}

if (authStore.isReader) {
  // Funcionalidades de leitor
}
```

## 🛡️ Segurança

### Row Level Security (RLS)

Todas as tabelas têm RLS habilitado com políticas que:
- Permitem acesso autenticado para operações básicas
- Restringem operações sensíveis por tipo de usuário
- Protegem dados pessoais de outros usuários

### Validações Implementadas

- **Email**: Formato válido e único
- **NIF**: Exatamente 9 dígitos e único
- **Senha**: Mínimo 8 caracteres com maiúscula, minúscula e número
- **Dados**: Sanitização contra XSS

### Tratamento de Erros

- Mensagens de erro amigáveis
- Logs detalhados para debugging
- Fallback para operações críticas
- Limpeza automática em caso de falhas

## 🐛 Resolução de Problemas

### Erro: "Invalid API key"

- Verifique se as variáveis `SUPABASE_URL` e `SUPABASE_ANON_KEY` estão corretas
- Confirme que o arquivo `.env` está no diretório `frontend/`
- Reinicie o servidor de desenvolvimento

### Erro: "Permission denied"

- Verifique se RLS está configurado corretamente
- Execute os scripts de migration novamente
- Verifique se as políticas foram criadas

### Erro: "User already exists"

- Email ou NIF já estão em uso
- Verifique na tabela `usuarios` se há duplicatas

### Erro de Conexão

- Verifique se o projeto Supabase está ativo
- Confirme se a URL está correta
- Teste a conexão no painel do Supabase

## 📞 Suporte

Para problemas ou dúvidas:

1. Verifique os logs do console do navegador
2. Confira os logs do Supabase (Logs & Analytics)
3. Consulte a [documentação oficial do Supabase](https://supabase.com/docs)

## 🔄 Próximos Passos

- [ ] Implementar recuperação de senha
- [ ] Adicionar verificação por email
- [ ] Configurar backup automático
- [ ] Implementar auditoria completa
- [ ] Adicionar autenticação social (Google, etc.) 