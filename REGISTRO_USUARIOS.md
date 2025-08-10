# Sistema de Registro de Usuários

## 📋 Visão Geral

O sistema de biblioteca implementa um registro completo de usuários usando Supabase Auth combinado com uma tabela personalizada de usuários. Isso permite tanto autenticação segura quanto armazenamento de dados específicos da biblioteca.

## 🔧 Como Funciona

### 1. Dupla Autenticação

O sistema usa uma abordagem híbrida:

1. **Supabase Auth**: Para autenticação segura e gerenciamento de sessões
2. **Tabela Personalizada**: Para dados específicos da biblioteca (NIF, tipo de usuário, etc.)

### 2. Fluxo de Registro

```mermaid
graph TD
    A[Usuário preenche formulário] --> B[Validações frontend]
    B --> C[Verificar se email/NIF já existem]
    C --> D[Criar conta no Supabase Auth]
    D --> E[Criar registro na tabela usuarios]
    E --> F[Login automático]
    F --> G[Redirecionamento para dashboard]
```

### 3. Validações Implementadas

- **Nome**: Mínimo 2 caracteres
- **Email**: Formato válido e único
- **NIF**: Exatamente 9 dígitos e único
- **Telefone**: Formato válido
- **Senha**: 
  - Mínimo 8 caracteres
  - Pelo menos 1 maiúscula
  - Pelo menos 1 minúscula
  - Pelo menos 1 número
- **Confirmação de senha**: Deve coincidir com a senha

## 🚀 Configuração

### 1. Variáveis de Ambiente

Crie um arquivo `.env` no diretório `frontend/`:

```env
SUPABASE_URL=https://seu-project-id.supabase.co
SUPABASE_ANON_KEY=sua-chave-publica-anonima
NODE_ENV=development
VUE_APP_NAME=Sistema de Biblioteca
VUE_APP_VERSION=1.0.0
```

### 2. Executar Migrations

No painel do Supabase, execute os scripts SQL:

1. `backend/migrations/001_create_tables.sql`
2. `backend/migrations/002_setup_supabase.sql`

### 3. Testar Configuração

Execute o script de teste:

```bash
node test-supabase.js
```

## 📝 Uso do Sistema

### 1. Página de Registro

A página de registro (`RegisterPage.vue`) inclui:

- Formulário com validação em tempo real
- Campos obrigatórios e opcionais
- Seleção de tipo de usuário
- Termos de uso
- Feedback visual de erros

### 2. Tipos de Usuário

- **Leitor**: Usuário padrão, pode emprestar livros
- **Bibliotecário**: Pode gerenciar livros e empréstimos
- **Administrador**: Acesso completo ao sistema

### 3. Processo de Registro

```javascript
// Exemplo de uso no componente
const userData = {
  nome: 'João Silva',
  email: 'joao@email.com',
  nif: '123456789',
  telefone: '912345678',
  morada: 'Rua das Flores, 123',
  senha: 'MinhaSenh@123',
  confirmarSenha: 'MinhaSenh@123',
  tipo: 'Leitor'
}

const result = await authStore.register(userData)

if (result.success) {
  // Usuário criado e logado automaticamente
  router.push('/')
} else {
  // Exibir erro
  console.error(result.error)
}
```

## 🛡️ Segurança

### 1. Validações de Segurança

- **Sanitização**: Todos os inputs são sanitizados contra XSS
- **Hash de Senha**: Senhas são hasheadas com bcrypt (salt rounds: 12)
- **Verificação Dupla**: Email e NIF são verificados antes da criação
- **RLS**: Row Level Security habilitado em todas as tabelas

### 2. Tratamento de Erros

O sistema trata diversos cenários de erro:

- Email já em uso
- NIF já em uso
- Falha na criação do Supabase Auth
- Falha na criação da tabela personalizada
- Problemas de conectividade

### 3. Limpeza Automática

Se houver falha na criação da tabela personalizada após criar a conta no Supabase Auth, o sistema automaticamente remove a conta do Supabase para manter consistência.

## 🔄 Estados do Registro

### 1. Sucesso Completo

```javascript
{
  success: true,
  user: { /* dados do usuário */ },
  token: "jwt_token",
  message: "Conta criada e login realizado com sucesso!"
}
```

### 2. Sucesso com Confirmação de Email

```javascript
{
  success: true,
  user: { /* dados do usuário */ },
  token: "local_token",
  message: "Conta criada com sucesso! Verifique seu email para confirmar a conta.",
  needsEmailConfirmation: true
}
```

### 3. Erro

```javascript
{
  success: false,
  error: "Mensagem de erro específica"
}
```

## 🐛 Resolução de Problemas

### Erro: "Email já está em uso"

- Verifique se o email não foi usado anteriormente
- Tente fazer login em vez de registro

### Erro: "NIF já está em uso"

- Verifique se o NIF está correto
- Contate o administrador se necessário

### Erro: "Senha muito fraca"

- Use pelo menos 8 caracteres
- Inclua maiúscula, minúscula e número

### Erro de Conexão

- Verifique as variáveis de ambiente
- Confirme se o Supabase está configurado
- Execute o script de teste

## 📊 Monitoramento

### 1. Logs do Sistema

O sistema registra logs detalhados:

```javascript
console.log('AuthService.register recebeu:', userData)
console.log('Criando conta no Supabase Auth...')
console.log('Criando registro na tabela usuarios...')
```

### 2. Auditoria

Todas as operações são registradas na tabela `auditoria` para rastreabilidade.

### 3. Métricas

- Número de registros por dia
- Taxa de sucesso/falha
- Tipos de erro mais comuns

## 🔄 Próximas Melhorias

- [ ] Verificação de email obrigatória
- [ ] Autenticação de dois fatores
- [ ] Integração com redes sociais
- [ ] Recuperação de senha
- [ ] Validação de NIF mais robusta
- [ ] Upload de foto de perfil 