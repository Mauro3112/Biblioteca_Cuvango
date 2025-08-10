# 🚀 **Setup do Frontend - Sistema de Biblioteca com Supabase**

## 📋 **Pré-requisitos**
- Node.js 18+ instalado
- Projeto Supabase configurado (ver backend/SETUP_SUPABASE.md)
- Git instalado

## ⚙️ **Configuração Inicial**

### 1. **Instalar Dependências**
```bash
cd frontend
npm install
```

### 2. **Configurar Variáveis de Ambiente**

Copie o arquivo de exemplo e configure suas variáveis:
```bash
cp env.example .env
```

Edite o arquivo `.env`:
```env
# Configuração do Supabase (OBRIGATÓRIO)
SUPABASE_URL=https://seu-id-do-projeto.supabase.co
SUPABASE_ANON_KEY=sua-chave-anonima-aqui

# Ambiente
NODE_ENV=development

# URLs da aplicação
VUE_APP_NAME=Sistema de Biblioteca
VUE_APP_VERSION=1.0.0
```

### 3. **Executar as Migrations no Supabase**

⚠️ **IMPORTANTE**: Antes de iniciar o frontend, certifique-se de que:

1. **Criou o projeto no Supabase**
2. **Executou o script SQL** em `backend/migrations/001_create_tables.sql`
3. **Obteve as credenciais** (URL e Anon Key) do seu projeto

Para executar as migrations:
1. Acesse o [Supabase Dashboard](https://supabase.com)
2. Vá para **SQL Editor**
3. Copie e execute o conteúdo de `backend/migrations/001_create_tables.sql`

## 🚀 **Executar o Projeto**

### Modo Desenvolvimento
```bash
npm run dev
```

### Modo Produção
```bash
npm run build
npm run preview
```

## 🏗️ **Arquitetura do Frontend**

### **Estrutura de Serviços**

```
src/
├── services/
│   ├── auth.js          # Serviço de autenticação
│   ├── database.js      # Operações do banco de dados
├── stores/
│   ├── auth.js          # Store Pinia para autenticação
├── boot/
│   ├── supabase.js      # Configuração do cliente Supabase
└── pages/
    ├── auth/            # Páginas de autenticação
    ├── books/           # Páginas de livros
    └── dashboard/       # Dashboard principal
```

### **Tecnologias Utilizadas**

- **Quasar Framework** - UI Framework Vue.js
- **Vue 3** - Framework JavaScript
- **Pinia** - Gerenciamento de estado
- **Supabase** - Backend as a Service
- **bcryptjs** - Hash de senhas
- **crypto-js** - Criptografia

## 🔑 **Sistema de Autenticação**

### **Recursos Implementados**

✅ **Registro de Usuários**
- Validação completa de dados
- Hash seguro de senhas (bcrypt)
- Verificação de email/NIF únicos
- Login automático após registro

✅ **Login/Logout**
- Autenticação por email/senha
- Sessão persistente (localStorage)
- Verificação de conta ativa

✅ **Perfil do Usuário**
- Visualização de dados
- Edição de perfil
- Alteração de senha

✅ **Recuperação de Senha**
- Solicitação de reset
- Token de segurança
- Redefinição segura

✅ **Controle de Acesso**
- Roles: Leitor, Bibliotecário, Administrador
- Permissões granulares
- Guards de rota

### **Como Usar a Autenticação**

```javascript
import { useAuthStore } from 'src/stores/auth'

// Em um componente Vue
export default {
  setup() {
    const authStore = useAuthStore()
    
    // Fazer login
    const login = async () => {
      const result = await authStore.login({
        email: 'usuario@email.com',
        senha: 'MinhaSenh@123'
      })
      
      if (result.success) {
        // Login bem-sucedido
        console.log('Usuário logado:', result.user)
      }
    }
    
    // Verificar permissões
    const canManageBooks = authStore.canManageBooks
    const isAdmin = authStore.isAdmin
    
    return { login, canManageBooks, isAdmin }
  }
}
```

## 📚 **Operações do Banco de Dados**

### **Como Usar o DatabaseService**

```javascript
import DatabaseService from 'src/services/database'

// Buscar todos os livros
const books = await DatabaseService.getAllBooks({
  titulo: 'JavaScript',
  disponivel: true
})

// Criar um novo livro
const newBook = await DatabaseService.createBook({
  titulo: 'Vue.js 3 Guia Completo',
  autor: 'Evan You',
  isbn: '978-1234567890',
  ano_publicacao: 2023,
  disponivel: true
})

// Buscar empréstimos do usuário
const loans = await DatabaseService.getUserLoans(userId)
```

### **Operações Disponíveis**

#### **Usuários**
- `createUser(userData)`
- `findUserByEmail(email)`
- `findUserById(id)`
- `updateUser(id, userData)`
- `checkUserExists(email, nif)`
- `getUserStats(userId)`

#### **Livros**
- `getAllBooks(filters)`
- `getBookById(id)`
- `createBook(bookData)`
- `updateBook(id, bookData)`
- `deleteBook(id)`

#### **Categorias e Editoras**
- `getAllCategories()`
- `getAllPublishers()`
- `createCategory(data)`
- `createPublisher(data)`

#### **Empréstimos**
- `getUserLoans(userId)`
- `createLoan(loanData)`
- `updateLoan(id, loanData)`
- `getAllLoans(filters)`

#### **Reservas**
- `getUserReservations(userId)`
- `createReservation(data)`
- `updateReservation(id, data)`

#### **Multas**
- `getUserFines(userId)`
- `createFine(fineData)`
- `updateFine(id, fineData)`

## 🛡️ **Controle de Acesso**

### **Roles do Sistema**

| Role | Permissões |
|------|------------|
| **Leitor** | Ver livros, fazer reservas, ver próprios empréstimos |
| **Bibliotecário** | Todas do Leitor + gerenciar livros, empréstimos, relatórios |
| **Administrador** | Todas + gerenciar usuários, configurações do sistema |

### **Guards de Rota**

```javascript
// Em routes.js
{
  path: '/admin',
  component: AdminLayout,
  meta: { 
    requiresAuth: true, 
    requiredRole: 'Administrador' 
  },
  children: [...]
}

{
  path: '/books/manage',
  component: ManageBooks,
  meta: { 
    requiresAuth: true, 
    requiredPermission: 'manage_books' 
  }
}
```

### **Verificações no Componente**

```vue
<template>
  <div>
    <!-- Apenas para bibliotecários e administradores -->
    <q-btn 
      v-if="authStore.canManageBooks"
      label="Gerenciar Livros"
      @click="openManageBooks"
    />
    
    <!-- Apenas para administradores -->
    <q-btn 
      v-if="authStore.isAdmin"
      label="Configurações"
      @click="openSettings"
    />
  </div>
</template>

<script setup>
import { useAuthStore } from 'src/stores/auth'

const authStore = useAuthStore()
</script>
```

## 📊 **Componentes Principais**

### **Páginas de Autenticação**
- `LoginPage.vue` - Login de usuários
- `RegisterPage.vue` - Registro de novos usuários
- `ForgotPasswordPage.vue` - Solicitação de reset
- `ResetPasswordPage.vue` - Redefinição de senha
- `ProfilePage.vue` - Perfil do usuário

### **Dashboard**
- `IndexPage.vue` - Dashboard principal com estatísticas
- Diferente para cada tipo de usuário

### **Gestão de Livros**
- Listagem com filtros
- Formulários de criação/edição
- Detalhes do livro

### **Sistema de Empréstimos**
- Interface para bibliotecários
- Controle de devoluções
- Gestão de multas

## 🔧 **Desenvolvimento**

### **Comandos Úteis**

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Linting
npm run lint

# Testes (se configurados)
npm run test
```

### **Estrutura de Desenvolvimento**

```bash
# Criar um novo componente
src/components/BookCard.vue

# Criar uma nova página
src/pages/BooksPage.vue

# Criar uma nova store
src/stores/books.js

# Criar um novo serviço
src/services/books.js
```

## 🚨 **Solução de Problemas**

### **Erro: "Cannot connect to Supabase"**
1. Verifique se `SUPABASE_URL` e `SUPABASE_ANON_KEY` estão corretos
2. Confirme que o projeto Supabase está ativo
3. Verifique a conexão com a internet

### **Erro: "Table doesn't exist"**
1. Execute as migrations no Supabase
2. Verifique se todas as tabelas foram criadas
3. Confirme as permissões RLS

### **Erro de Autenticação**
1. Verifique se o usuário existe na tabela `usuarios`
2. Confirme que a senha está sendo hasheada corretamente
3. Verifique se o campo `ativo` está como `true`

### **Erro de Permissões**
1. Verifique o tipo do usuário na tabela
2. Confirme as regras RLS no Supabase
3. Verifique os guards de rota

## 📝 **Próximos Passos**

Após configurar o frontend:

1. ✅ **Teste o registro** de um novo usuário
2. ✅ **Teste o login** com as credenciais
3. ✅ **Navegue pelas páginas** conforme o tipo de usuário
4. ✅ **Configure dados iniciais** (categorias, editoras)
5. ✅ **Adicione livros** ao catálogo
6. ✅ **Teste empréstimos** e reservas

## 🎉 **Sistema Completo**

Com essa configuração, você terá:

- ✅ **Frontend Quasar** totalmente funcional
- ✅ **Autenticação completa** com roles
- ✅ **Banco Supabase** integrado
- ✅ **Interface responsiva** e moderna
- ✅ **Sistema de permissões** robusto
- ✅ **Operações CRUD** para todas as entidades

---

**🚀 Seu sistema de biblioteca está pronto para uso!** 