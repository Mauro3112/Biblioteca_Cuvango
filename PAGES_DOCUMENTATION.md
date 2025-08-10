# Documentação das Páginas do Sistema de Biblioteca

Este documento descreve as páginas principais implementadas no sistema de gerenciamento de biblioteca.

## 📚 Páginas Implementadas

### 1. Catálogo de Livros (`/books`)
**Arquivo**: `frontend/src/pages/BooksPage.vue`

#### Funcionalidades:
- **Busca e Filtros Avançados**:
  - Busca por título, autor, ISBN ou sinopse
  - Filtros por categoria, editora, ano de publicação e disponibilidade
  - Filtros de faixa de anos (de/até)
  
- **Visualização**:
  - Modo grid (cards visuais) e lista (detalhada)
  - Ordenação por título, autor, ano, popularidade
  - Paginação para grandes volumes de livros
  
- **Ações por Livro**:
  - Visualizar detalhes completos
  - Emprestar livro (se disponível)
  - Reservar livro (se indisponível)
  - Ver número de exemplares disponíveis

- **Design Responsivo**: Interface adaptável para mobile e desktop

### 2. Meus Empréstimos (`/my-loans`)
**Arquivo**: `frontend/src/pages/MyLoansPage.vue`

#### Funcionalidades:
- **Dashboard de Resumo**:
  - Empréstimos ativos, em atraso, vencendo em breve
  - Histórico de empréstimos concluídos

- **Gestão de Empréstimos**:
  - Visualizar todos os empréstimos ativos
  - Renovar empréstimos (até 2 renovações por livro)
  - Renovação em lote (múltiplos livros)
  - Devolver livros com confirmação

- **Filtros e Busca**:
  - Filtrar por status (ativos, histórico, todos)
  - Buscar por título ou autor
  - Ordenar por vencimento, título, data do empréstimo

- **Alertas Visuais**:
  - Cores diferenciadas para status (ativo, vencendo, em atraso)
  - Indicadores de tempo restante
  - Contadores de renovações

### 3. Minhas Reservas (`/my-reservations`)
**Arquivo**: `frontend/src/pages/MyReservationsPage.vue`

#### Funcionalidades:
- **Status de Reservas**:
  - Aguardando: reservas na fila de espera
  - Disponíveis: prontas para retirada
  - Expiradas: perderam prazo de retirada
  - Concluídas: convertidas em empréstimos

- **Gestão de Reservas**:
  - Visualizar posição na fila
  - Cancelar reservas ativas
  - Converter reservas disponíveis em empréstimos
  - Fazer nova reserva do mesmo livro

- **Alertas de Disponibilidade**:
  - Notificação de livros disponíveis para retirada
  - Contagem regressiva para expiração
  - Dialog especial para reservas disponíveis

- **Informações Detalhadas**:
  - Data da reserva e disponibilidade
  - Prazo para retirada (3 dias padrão)
  - Histórico completo da reserva

### 4. Histórico de Leitura (`/history`)
**Arquivo**: `frontend/src/pages/HistoryPage.vue`

#### Funcionalidades:
- **Estatísticas Pessoais**:
  - Total de livros lidos
  - Total de páginas lidas
  - Tempo médio de leitura
  - Gênero favorito

- **Duas Visualizações**:
  - **Lista**: visualização detalhada com resenhas
  - **Timeline**: agrupamento por período (mês/ano)

- **Sistema de Avaliações**:
  - Avaliar livros com sistema de estrelas (1-5)
  - Escrever resenhas pessoais
  - Editar avaliações e resenhas existentes

- **Filtros Avançados**:
  - Buscar por título ou autor
  - Filtrar por categoria e ano
  - Ordenar por data, título, autor, avaliação

- **Funcionalidades Extras**:
  - Ler novamente (redireciona para catálogo)
  - Exportar histórico (em desenvolvimento)
  - Detalhes completos de cada leitura

## 🎨 Design System Consistente

### Paleta de Cores por Função:
- **Primário** (Azul): Ações principais, navegação
- **Verde**: Ações positivas (emprestar, disponível)
- **Laranja**: Alertas, reservas, avaliações
- **Vermelho**: Problemas, atrasos, cancelamentos
- **Cinza**: Informações neutras, concluído

### Componentes Reutilizados:
- Cards com bordas arredondadas (16px)
- Sombras sutis com elevação consistente
- Gradientes de fundo uniformes
- Sistema de chips para status
- Botões com sizing consistente
- Dialogs padronizados

### Responsividade:
- **Mobile**: Layout em coluna única, menu compacto
- **Tablet**: Layout híbrido, cards menores
- **Desktop**: Layout completo, máximo aproveitamento

## 🔄 Integração com Sistema

### Rotas Configuradas:
```javascript
/books           → BooksPage.vue
/my-loans        → MyLoansPage.vue  
/my-reservations → MyReservationsPage.vue
/history         → HistoryPage.vue
```

### Navegação no Menu:
- **Leitores**: Acesso completo às 4 páginas
- **Bibliotecários**: Catálogo + versões administrativas
- **Administradores**: Acesso total + relatórios

### Estados Simulados:
Todas as páginas utilizam dados simulados realistas para demonstração:
- Livros com informações completas
- Empréstimos em diferentes status
- Reservas com filas e posições
- Histórico com avaliações e resenhas

## 🚀 Funcionalidades Futuras

### Melhorias Planejadas:
1. **Integração com Supabase**: Substituir dados simulados
2. **Notificações Push**: Alertas de vencimento e disponibilidade
3. **Exportação**: PDF/Excel do histórico de leitura
4. **Recomendações**: Sistema baseado em histórico
5. **Leitor QR**: Scanner para códigos de barras
6. **Offline Mode**: Cache para funcionalidade básica

### Performance:
- Lazy loading de imagens
- Paginação eficiente
- Cache de dados frequentes
- Debounce em buscas

## 📱 Acessibilidade

- **Navegação por teclado**: Tab order lógico
- **Screen readers**: Labels adequados
- **Alto contraste**: Suporte ao modo escuro
- **Texto responsivo**: Zoom até 200%
- **Indicadores visuais**: Estados claros

---

**Última atualização**: Dezembro 2024  
**Versão**: 1.0.0  
**Tecnologias**: Vue 3, Quasar Framework, Pinia, Vue Router 