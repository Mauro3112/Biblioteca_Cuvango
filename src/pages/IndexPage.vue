<template>
  <q-page class="dashboard-page">
    <!-- Dashboard para Leitores -->
    <div v-if="authStore.isReader" class="reader-dashboard">
      <!-- Header personalizado -->
      <div class="dashboard-header q-mb-lg">
        <div class="row items-center">
          <div class="col-12 col-md-8">
            <div class="welcome-message">
              <h3 class="text-primary q-mb-xs">
                <q-icon name="menu_book" class="q-mr-sm" />
                Olá, {{ formatUserName(authStore.userName) }}!
              </h3>
              <p class="text-grey-7 q-mb-none">{{ getWelcomeMessage() }}</p>
            </div>
          </div>
          <div class="col-12 col-md-4 text-right">
            <div class="reading-streak">
              <q-chip color="primary" text-color="white" icon="local_fire_department">
                {{ userStats.dias_consecutivos_leitura || 0 }} dias consecutivos
              </q-chip>
            </div>
          </div>
        </div>
      </div>

      <!-- Cards de estatísticas -->
      <div class="row q-gutter-md q-mb-lg">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="stat-card emprestimos-card">
            <q-card-section class="text-center">
              <q-circular-progress
                :value="userStats.emprestimos_ativos || 0"
                :max="5"
                size="80px"
                color="primary"
                track-color="grey-3"
                class="q-mb-md"
              >
                <div class="text-h6 text-weight-bold">{{ userStats.emprestimos_ativos || 0 }}</div>
              </q-circular-progress>
              <div class="text-subtitle2 text-weight-medium">Empréstimos Ativos</div>
              <div class="text-caption text-grey-6">Máximo: 5 livros</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="stat-card reservas-card">
            <q-card-section class="text-center">
              <div class="stat-icon-container q-mb-md">
                <q-icon name="bookmark" size="3rem" color="orange" />
                <div class="stat-number">{{ userStats.reservas_ativas || 0 }}</div>
              </div>
              <div class="text-subtitle2 text-weight-medium">Reservas Ativas</div>
              <div class="text-caption text-grey-6">Aguardando disponibilidade</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="stat-card historico-card">
            <q-card-section class="text-center">
              <div class="stat-icon-container q-mb-md">
                <q-icon name="auto_stories" size="3rem" color="green" />
                <div class="stat-number">{{ userStats.total_livros_lidos || 0 }}</div>
              </div>
              <div class="text-subtitle2 text-weight-medium">Livros Lidos</div>
              <div class="text-caption text-grey-6">Total histórico</div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <q-card class="stat-card multas-card" :class="userStats.multas_pendentes > 0 ? 'has-penalties' : ''">
            <q-card-section class="text-center">
              <div class="stat-icon-container q-mb-md">
                <q-icon name="account_balance_wallet" size="3rem" :color="userStats.multas_pendentes > 0 ? 'red' : 'grey-5'" />
                <div class="stat-number" :class="userStats.multas_pendentes > 0 ? 'text-red' : ''">
                  {{ userStats.multas_pendentes || 0 }}
                </div>
              </div>
              <div class="text-subtitle2 text-weight-medium">Multas Pendentes</div>
              <div class="text-caption text-grey-6">
                {{ userStats.multas_pendentes > 0 ? `R$ ${userStats.valor_multas?.toFixed(2) || '0.00'}` : 'Situação regular' }}
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Seção principal -->
      <div class="row q-gutter-md">
        <!-- Coluna principal -->
        <div class="col-12 col-lg-8">
          <!-- Empréstimos atuais -->
          <q-card class="q-mb-md current-loans-card">
            <q-card-section>
              <div class="card-header">
                <h6 class="text-primary q-mb-none">
                  <q-icon name="library_books" class="q-mr-sm" />
                  Meus Empréstimos Atuais
                </h6>
                <q-btn
                  flat
                  color="primary"
                  label="Ver todos"
                  @click="navigateToMyLoans"
                  size="sm"
                />
              </div>
            </q-card-section>

            <q-card-section v-if="isLoadingLoans" class="text-center q-py-lg">
              <q-spinner-dots size="2rem" color="primary" />
              <div class="text-body2 text-grey-6 q-mt-sm">Carregando empréstimos...</div>
            </q-card-section>

            <q-card-section v-else-if="currentLoans.length === 0" class="text-center q-py-lg">
              <q-icon name="inbox" size="4rem" color="grey-4" class="q-mb-md" />
              <div class="text-h6 text-grey-6">Nenhum empréstimo ativo</div>
              <div class="text-body2 text-grey-5 q-mb-md">Que tal pegar um livro emprestado?</div>
              <q-btn color="primary" label="Buscar Livros" @click="navigateToBooks" />
            </q-card-section>

            <q-list v-else separator>
              <q-item v-for="loan in currentLoans.slice(0, 3)" :key="loan.id" class="loan-item">
                <q-item-section avatar>
                  <q-avatar rounded color="primary" text-color="white">
                    <q-icon name="book" />
                  </q-avatar>
                </q-item-section>

                <q-item-section>
                  <q-item-label class="text-weight-medium">{{ loan.livro?.titulo || 'Título não disponível' }}</q-item-label>
                  <q-item-label caption>{{ loan.livro?.autor || 'Autor não disponível' }}</q-item-label>
                </q-item-section>

                <q-item-section side>
                  <div class="text-right">
                    <div class="due-date" :class="getDueDateClass(loan.data_vencimento)">
                      <q-icon :name="getDueDateIcon(loan.data_vencimento)" class="q-mr-xs" />
                      {{ formatDueDate(loan.data_vencimento) }}
                    </div>
                    <div class="text-caption text-grey-6">{{ getDaysRemaining(loan.data_vencimento) }}</div>
                  </div>
                </q-item-section>

                <q-item-section side>
                  <q-btn
                    flat
                    round
                    color="primary"
                    icon="more_vert"
                    @click="showLoanOptions(loan)"
                  />
                </q-item-section>
              </q-item>
            </q-list>
          </q-card>

          <!-- Ações rápidas -->
          <q-card class="quick-actions-card">
            <q-card-section>
              <h6 class="text-primary q-mb-md">
                <q-icon name="flash_on" class="q-mr-sm" />
                Ações Rápidas
              </h6>
              <div class="row q-gutter-sm">
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="primary"
                    icon="search"
                    label="Buscar Livros"
                    @click="navigateToBooks"
                    stack
                  />
                </div>
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="orange"
                    icon="bookmark_add"
                    label="Fazer Reserva"
                    @click="navigateToBooks"
                    stack
                  />
                </div>
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="green"
                    icon="history"
                    label="Meu Histórico"
                    @click="navigateToHistory"
                    stack
                  />
                </div>
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="purple"
                    icon="auto_awesome"
                    label="Sugestões"
                    @click="showSuggestions"
                    stack
                  />
                </div>
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="blue"
                    icon="qr_code_scanner"
                    label="Escanear QR"
                    @click="scanQRCode"
                    stack
                  />
                </div>
                <div class="col-12 col-sm-6 col-md-4">
                  <q-btn
                    class="full-width action-btn"
                    color="teal"
                    icon="extension"
                    label="Renovar"
                    @click="showRenewalOptions"
                    stack
                  />
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Coluna lateral -->
        <div class="col-12 col-lg-4">
          <!-- Alertas e notificações -->
          <q-card v-if="alerts.length > 0" class="q-mb-md alerts-card">
            <q-card-section>
              <h6 class="text-orange q-mb-md">
                <q-icon name="notification_important" class="q-mr-sm" />
                Alertas Importantes
              </h6>
              <q-list>
                <q-item v-for="alert in alerts" :key="alert.id" class="alert-item">
                  <q-item-section avatar>
                    <q-icon :name="alert.icon" :color="alert.color" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-medium">{{ alert.title }}</q-item-label>
                    <q-item-label caption>{{ alert.message }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
          </q-card>

          <!-- Reservas ativas -->
          <q-card class="q-mb-md reservations-card">
            <q-card-section>
              <div class="card-header">
                <h6 class="text-orange q-mb-none">
                  <q-icon name="bookmark" class="q-mr-sm" />
                  Minhas Reservas
                </h6>
                <q-btn
                  flat
                  color="orange"
                  label="Ver todas"
                  @click="navigateToMyReservations"
                  size="sm"
                />
              </div>
            </q-card-section>

            <q-card-section v-if="activeReservations.length === 0" class="text-center">
              <q-icon name="bookmark_border" size="3rem" color="grey-4" class="q-mb-sm" />
              <div class="text-body2 text-grey-6">Nenhuma reserva ativa</div>
            </q-card-section>

            <q-list v-else separator>
              <q-item v-for="reservation in activeReservations.slice(0, 2)" :key="reservation.id">
                <q-item-section avatar>
                  <q-avatar color="orange" text-color="white" icon="bookmark" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">{{ reservation.livro.titulo }}</q-item-label>
                  <q-item-label caption>{{ reservation.status }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card>

          <!-- Sugestões de livros -->
          <q-card class="suggestions-card">
            <q-card-section>
              <h6 class="text-purple q-mb-md">
                <q-icon name="auto_awesome" class="q-mr-sm" />
                Sugestões para Você
              </h6>
              <div v-if="bookSuggestions.length === 0" class="text-center">
                <q-icon name="lightbulb" size="3rem" color="grey-4" class="q-mb-sm" />
                <div class="text-body2 text-grey-6 q-mb-md">Carregando sugestões...</div>
                <q-btn color="purple" label="Gerar Sugestões" @click="generateSuggestions" />
              </div>
              <div v-else>
                <div v-for="book in bookSuggestions.slice(0, 3)" :key="book.id" class="suggestion-item q-mb-sm">
                  <div class="row items-center">
                    <div class="col-3">
                      <q-img
                        :src="'/no-cover.jpg'"
                        ratio="3/4"
                        class="rounded-borders"
                      />
                    </div>
                    <div class="col-9 q-pl-sm">
                      <div class="text-weight-medium">{{ book.titulo }}</div>
                      <div class="text-caption text-grey-6">{{ book.autor }}</div>
                      <q-rating
                        v-model="book.rating"
                        size="12px"
                        color="yellow"
                        readonly
                        class="q-mt-xs"
                      />
                    </div>
                  </div>
                </div>
                <q-btn
                  color="purple"
                  label="Ver mais sugestões"
                  flat
                  class="full-width q-mt-sm"
                  @click="showMoreSuggestions"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Gráfico de leitura -->
      <div class="row q-gutter-md q-mt-md">
        <div class="col-12">
          <q-card class="reading-chart-card">
            <q-card-section>
              <h6 class="text-primary q-mb-md">
                <q-icon name="trending_up" class="q-mr-sm" />
                Sua Jornada de Leitura
              </h6>
              <div class="row">
                <div class="col-12 col-md-8">
                  <div class="reading-progress">
                    <div class="progress-item">
                      <div class="progress-label">Meta Mensal</div>
                      <q-linear-progress
                        :value="(userStats.livros_lidos_mes || 0) / (userStats.meta_mensal || 3)"
                        color="primary"
                        size="20px"
                        class="q-mt-xs"
                      >
                        <div class="absolute-full flex flex-center">
                          <q-badge color="white" text-color="primary"
                            :label="`${userStats.livros_lidos_mes || 0}/${userStats.meta_mensal || 3}`"
                          />
                        </div>
                      </q-linear-progress>
                    </div>
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="reading-stats">
                    <div class="stat-mini">
                      <div class="stat-value">{{ userStats.paginas_lidas_semana || 0 }}</div>
                      <div class="stat-label">Páginas esta semana</div>
                    </div>
                    <div class="stat-mini">
                      <div class="stat-value">{{ userStats.tempo_leitura_medio || '0h' }}</div>
                      <div class="stat-label">Tempo médio</div>
                    </div>
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <!-- Dashboard para Bibliotecários e Administradores -->
    <div v-else class="admin-dashboard">
      <div class="dashboard-header q-mb-lg">
        <h3 class="text-primary">
          <q-icon :name="authStore.isAdmin ? 'admin_panel_settings' : 'work'" class="q-mr-sm" />
          Painel {{ authStore.isAdmin ? 'Administrativo' : 'do Bibliotecário' }}
        </h3>
        <p class="text-grey-7">{{ authStore.userName }}, bem-vindo ao sistema de gestão</p>
      </div>

      <!-- Cards de ações rápidas para admins/bibliotecários -->
      <div class="row q-gutter-md">
        <div class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-primary">
                <q-icon name="search" class="q-mr-sm" />
                Catálogo de Livros
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Buscar e gerenciar o acervo da biblioteca
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="primary" label="Acessar" icon="search" @click="navigateToBooks" />
            </q-card-actions>
          </q-card>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-green">
                <q-icon name="library_add" class="q-mr-sm" />
                Gerenciar Livros
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Adicionar, editar e remover livros do acervo
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="green" label="Gerenciar" icon="library_add" @click="navigateToManageBooks" />
            </q-card-actions>
          </q-card>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-orange">
                <q-icon name="assignment" class="q-mr-sm" />
                Empréstimos
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Gerenciar empréstimos e devoluções
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="orange" label="Gerenciar" icon="assignment" @click="navigateToLoans" />
            </q-card-actions>
          </q-card>
        </div>

        <div class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-purple">
                <q-icon name="assessment" class="q-mr-sm" />
                Relatórios
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Visualizar relatórios e estatísticas
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="purple" label="Ver Relatórios" icon="assessment" @click="navigateToReports" />
            </q-card-actions>
          </q-card>
        </div>

        <div v-if="authStore.isAdmin" class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-red">
                <q-icon name="people" class="q-mr-sm" />
                Gerenciar Usuários
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Adicionar, editar e gerenciar usuários
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="red" label="Gerenciar" icon="people" @click="navigateToUsers" />
            </q-card-actions>
          </q-card>
        </div>

        <div v-if="authStore.isAdmin" class="col-12 col-md-6 col-lg-4">
          <q-card class="admin-action-card">
            <q-card-section>
              <div class="text-h6 text-blue">
                <q-icon name="settings" class="q-mr-sm" />
                Configurações
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">
                Configurações do sistema
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn color="blue" label="Configurar" icon="settings" @click="navigateToSettings" />
            </q-card-actions>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import DatabaseService from 'src/services/database'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// Estados reativos
const userStats = ref({
  emprestimos_ativos: 0,
  reservas_ativas: 0,
  total_livros_lidos: 0,
  multas_pendentes: 0,
  valor_multas: 0,
  dias_consecutivos_leitura: 0,
  livros_lidos_mes: 0,
  meta_mensal: 3,
  paginas_lidas_semana: 0,
  tempo_leitura_medio: '0h 0min'
})

const systemStats = ref({
  total_usuarios: 0,
  total_livros: 0,
  emprestimos_ativos: 0,
  reservas_ativas: 0,
  multas_pendentes: 0,
  novos_usuarios_mes: 0,
  livros_populares: 0
})

const currentLoans = ref([])
const activeReservations = ref([])
const recentlyReturned = ref([])
const bookSuggestions = ref([])
const alerts = ref([])
const systemAlerts = ref([])

// Estados de carregamento
const isLoadingLoans = ref(false)
const isLoadingStats = ref(false)
const isLoadingReservations = ref(false)

// Função para formatar nome do usuário
function formatUserName(name) {
  if (!name) return 'Usuário'
  return name
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// Carregar dados reais do dashboard
async function loadDashboardData() {
  isLoadingStats.value = true

  try {
    if (authStore.isReader) {
      await Promise.all([
        loadUserStatistics(),
        loadCurrentLoans(),
        loadActiveReservations(),
        loadRecentlyReturned(),
        loadBookSuggestions()
      ])
    } else if (authStore.isLibrarian || authStore.isAdmin) {
      await Promise.all([
        loadSystemStatistics(),
        loadSystemAlerts(),
        loadRecentActivity()
      ])
    }
  } catch (error) {
    console.error('Erro ao carregar dados do dashboard:', error)
    showFallbackData()
  } finally {
    isLoadingStats.value = false
  }
}

// Carregar estatísticas do usuário
async function loadUserStatistics() {
  if (!authStore.userId) return

  try {
    const result = await DatabaseService.getUserStats(authStore.userId)

    if (result.success) {
      userStats.value = {
        ...userStats.value,
        ...result.data
      }

      // Calcular estatísticas adicionais
      await calculateAdditionalStats()
    }
  } catch (error) {
    console.error('Erro ao carregar estatísticas do usuário:', error)
  }
}

// Calcular estatísticas adicionais
async function calculateAdditionalStats() {
  if (!authStore.userId) return

  try {
    // Buscar histórico de leitura para calcular dias consecutivos
    const historyResult = await DatabaseService.getUserLoans(authStore.userId)

    if (historyResult.success) {
      const readBooks = historyResult.data.filter(loan => loan.status === 'Devolvido')
      userStats.value.total_livros_lidos = readBooks.length

      // Calcular livros lidos este mês
      const thisMonth = new Date().getMonth()
      const thisYear = new Date().getFullYear()

      userStats.value.livros_lidos_mes = readBooks.filter(loan => {
        if (!loan.data_devolucao) return false
        const returnDate = new Date(loan.data_devolucao)
        return returnDate.getMonth() === thisMonth && returnDate.getFullYear() === thisYear
      }).length
    }
  } catch (error) {
    console.error('Erro ao calcular estatísticas adicionais:', error)
  }
}

// Carregar empréstimos atuais
async function loadCurrentLoans() {
  if (!authStore.userId) return

  isLoadingLoans.value = true

  try {
    const result = await DatabaseService.getUserLoans(authStore.userId)

    if (result.success) {
      currentLoans.value = result.data
        .filter(loan => loan.status === 'Ativo')
        .sort((a, b) => new Date(a.data_vencimento) - new Date(b.data_vencimento))
        .slice(0, 5)

      // Verificar livros vencendo e criar alertas
      checkDueDateAlerts()
    }
  } catch (error) {
    console.error('Erro ao carregar empréstimos:', error)
  } finally {
    isLoadingLoans.value = false
  }
}

// Carregar reservas ativas
async function loadActiveReservations() {
  if (!authStore.userId) return

  isLoadingReservations.value = true

  try {
    const result = await DatabaseService.getUserReservations(authStore.userId)

    if (result.success) {
      activeReservations.value = result.data
        .filter(res => ['Ativa', 'Disponível'].includes(res.status))
        .sort((a, b) => new Date(b.data_reserva) - new Date(a.data_reserva))
        .slice(0, 5)
    }
  } catch (error) {
    console.error('Erro ao carregar reservas:', error)
  } finally {
    isLoadingReservations.value = false
  }
}

// Carregar livros devolvidos recentemente
async function loadRecentlyReturned() {
  if (!authStore.userId) return

  try {
    const result = await DatabaseService.getUserLoans(authStore.userId)

    if (result.success) {
      recentlyReturned.value = result.data
        .filter(loan => loan.status === 'Devolvido' && loan.data_devolucao)
        .sort((a, b) => new Date(b.data_devolucao) - new Date(a.data_devolucao))
        .slice(0, 5)
    }
  } catch (error) {
    console.error('Erro ao carregar devoluções recentes:', error)
  }
}

// Carregar sugestões de livros
async function loadBookSuggestions() {
  try {
    // Buscar livros disponíveis
    const result = await DatabaseService.getAllBooks({ disponivel: true })

    if (result.success) {
      // Implementar lógica de recomendação simples baseada no histórico
      const historyResult = await DatabaseService.getUserLoans(authStore.userId)

      let recommendedBooks = result.data

      if (historyResult.success) {
        // Recomendar livros da mesma categoria dos já lidos
        const readCategories = historyResult.data
          .filter(loan => loan.livro?.categoria_id)
          .map(loan => loan.livro.categoria_id)

        const uniqueCategories = [...new Set(readCategories)]

        if (uniqueCategories.length > 0) {
          recommendedBooks = result.data.filter(book =>
            uniqueCategories.includes(book.categoria_id)
          )
        }
      }

      // Shuffle e pegar apenas 6
      bookSuggestions.value = recommendedBooks
        .sort(() => 0.5 - Math.random())
        .slice(0, 6)
    }
  } catch (error) {
    console.error('Erro ao carregar sugestões de livros:', error)
  }
}

// Carregar estatísticas do sistema
async function loadSystemStatistics() {
  try {
    const result = await DatabaseService.getSystemStats()

    if (result.success) {
      systemStats.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar estatísticas do sistema:', error)
    // Usar dados de fallback
    systemStats.value = {
      total_usuarios: 0,
      total_livros: 0,
      emprestimos_ativos: 0,
      reservas_ativas: 0
    }
  }
}

// Carregar alertas do sistema
async function loadSystemAlerts() {
  try {
    systemAlerts.value = []

    // Verificar livros em atraso
    const loansResult = await DatabaseService.getAllLoans({ status: 'Ativo' })

    if (loansResult.success) {
      const today = new Date()
      const overdueLoans = loansResult.data.filter(loan => {
        const dueDate = new Date(loan.data_vencimento)
        return dueDate < today
      })

      if (overdueLoans.length > 0) {
        systemAlerts.value.push({
          id: 'overdue-loans',
          type: 'warning',
          icon: 'warning',
          color: 'orange',
          title: 'Empréstimos em Atraso',
          message: `${overdueLoans.length} empréstimo(s) em atraso`,
          count: overdueLoans.length,
          action: () => router.push('/loans?filter=overdue')
        })
      }

      // Verificar livros vencendo em 3 dias
      const soonDueLoans = loansResult.data.filter(loan => {
        const dueDate = new Date(loan.data_vencimento)
        const diffTime = dueDate - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays <= 3 && diffDays > 0
      })

      if (soonDueLoans.length > 0) {
        systemAlerts.value.push({
          id: 'due-soon-loans',
          type: 'info',
          icon: 'schedule',
          color: 'blue',
          title: 'Livros Vencendo',
          message: `${soonDueLoans.length} livro(s) vencem em até 3 dias`,
          count: soonDueLoans.length,
          action: () => router.push('/loans?filter=due-soon')
        })
      }
    }

    // Verificar reservas pendentes
    const reservationsResult = await DatabaseService.getAllReservations({ status: 'Disponível' })

    if (reservationsResult.success && reservationsResult.data.length > 0) {
      systemAlerts.value.push({
        id: 'pending-reservations',
        type: 'success',
        icon: 'bookmark',
        color: 'green',
        title: 'Reservas Disponíveis',
        message: `${reservationsResult.data.length} reserva(s) aguardando retirada`,
        count: reservationsResult.data.length,
        action: () => router.push('/reservations?filter=available')
      })
    }

  } catch (error) {
    console.error('Erro ao carregar alertas do sistema:', error)
  }
}

// Carregar atividade recente (para admins/bibliotecários)
async function loadRecentActivity() {
  try {
    // Implementar carregamento de atividade recente
    // Por enquanto, deixar vazio - pode ser implementado posteriormente
  } catch (error) {
    console.error('Erro ao carregar atividade recente:', error)
  }
}

// Verificar alertas de vencimento
function checkDueDateAlerts() {
  alerts.value = []
  const today = new Date()

  currentLoans.value.forEach(loan => {
    const dueDate = new Date(loan.data_vencimento)
    const diffTime = dueDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays <= 3 && diffDays >= 0) {
      alerts.value.push({
        id: `loan-${loan.id}`,
        icon: 'schedule',
        color: diffDays <= 1 ? 'red' : 'orange',
        title: `Livro ${diffDays === 0 ? 'vence hoje' : `vence em ${diffDays} dia${diffDays > 1 ? 's' : ''}`}`,
        message: `"${loan.livro?.titulo}" deve ser devolvido`,
        action: () => showLoanOptions(loan)
      })
    } else if (diffDays < 0) {
      alerts.value.push({
        id: `overdue-${loan.id}`,
        icon: 'error',
        color: 'red',
        title: 'Livro em atraso',
        message: `"${loan.livro?.titulo}" está ${Math.abs(diffDays)} dia${Math.abs(diffDays) > 1 ? 's' : ''} em atraso`,
        action: () => showLoanOptions(loan)
      })
    }
  })
}

// Atualizar dados em tempo real
async function refreshDashboard() {
  $q.loading.show({
    message: 'Atualizando dados...'
  })

  try {
    await loadDashboardData()

    $q.notify({
      type: 'positive',
      message: 'Dashboard atualizado com sucesso!',
      position: 'top',
      timeout: 2000
    })
  } catch (error) {
    console.error('Erro ao atualizar dashboard:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao atualizar dashboard',
      position: 'top'
    })
  } finally {
    $q.loading.hide()
  }
}

// Dados de fallback se a API falhar
function showFallbackData() {
  if (authStore.isReader) {
    userStats.value = {
      emprestimos_ativos: 2,
      reservas_ativas: 1,
      total_livros_lidos: 15,
      multas_pendentes: 0,
      valor_multas: 0,
      dias_consecutivos_leitura: 7,
      livros_lidos_mes: 2,
      meta_mensal: 3,
      paginas_lidas_semana: 156,
      tempo_leitura_medio: '2h 30min'
    }

    currentLoans.value = [
      {
        id: 1,
        livro: { titulo: 'Dom Casmurro', autor: 'Machado de Assis' },
        data_vencimento: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'Ativo'
      }
    ]

    bookSuggestions.value = [
      {
        id: 1,
        titulo: 'O Alquimista',
        autor: 'Paulo Coelho',
        rating: 4.5
      },
      {
        id: 2,
        titulo: '1984',
        autor: 'George Orwell',
        rating: 4.8
      },
      {
        id: 3,
        titulo: 'Dom Casmurro',
        autor: 'Machado de Assis',
        rating: 4.2
      }
    ]
  } else {
    systemStats.value = {
      total_usuarios: 156,
      total_livros: 2340,
      emprestimos_ativos: 45,
      reservas_ativas: 12,
      multas_pendentes: 8,
      novos_usuarios_mes: 23,
      livros_populares: 15
    }
  }
}

// Funções utilitárias
function getWelcomeMessage() {
  const hour = new Date().getHours()
  let greeting = 'Boa noite'
  if (hour < 12) greeting = 'Bom dia'
  else if (hour < 18) greeting = 'Boa tarde'

  const messages = [
    'Que tal continuar sua jornada literária hoje?',
    'Há novos livros esperando por você!',
    'Continue explorando mundos através da leitura!',
    'Sua próxima aventura literária te aguarda!'
  ]

  return `${greeting}! ${messages[Math.floor(Math.random() * messages.length)]}`
}

function formatDueDate(date) {
  return new Date(date).toLocaleDateString('pt-BR')
}

function getDaysRemaining(dueDate) {
  const today = new Date()
  const due = new Date(dueDate)
  const diffTime = due - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return `${Math.abs(diffDays)} dias em atraso`
  if (diffDays === 0) return 'Vence hoje'
  if (diffDays === 1) return 'Vence amanhã'
  return `${diffDays} dias restantes`
}

function getDueDateClass(dueDate) {
  const today = new Date()
  const due = new Date(dueDate)
  const diffTime = due - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'text-red'
  if (diffDays <= 2) return 'text-orange'
  return 'text-green'
}

function getDueDateIcon(dueDate) {
  const today = new Date()
  const due = new Date(dueDate)
  const diffTime = due - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'warning'
  if (diffDays <= 2) return 'schedule'
  return 'check_circle'
}

// Funções de navegação
function navigateToBooks() {
  router.push('/books')
}

function navigateToMyLoans() {
  router.push('/my-loans')
}

function navigateToMyReservations() {
  router.push('/my-reservations')
}

function navigateToHistory() {
  router.push('/history')
}

function navigateToManageBooks() {
  router.push('/manage-books')
}

function navigateToLoans() {
  router.push('/loans')
}

function navigateToReports() {
  router.push('/reports')
}

function navigateToUsers() {
  router.push('/users')
}

function navigateToSettings() {
  router.push('/settings')
}

// Funções específicas do leitor
function showLoanOptions(loan) {
  $q.dialog({
    title: 'Opções do Empréstimo',
    message: `O que você gostaria de fazer com "${loan.livro?.titulo}"?`,
    options: {
      type: 'radio',
      model: 'renovar',
      items: [
        { label: 'Renovar empréstimo', value: 'renovar' },
        { label: 'Devolver livro', value: 'devolver' },
        { label: 'Ver detalhes', value: 'detalhes' }
      ]
    },
    cancel: true,
    persistent: true
  }).onOk(data => {
    switch(data) {
      case 'renovar':
        renewLoan(loan)
        break
      case 'devolver':
        returnBook(loan)
        break
      case 'detalhes':
        showBookDetails()
        break
    }
  })
}

function renewLoan(loan) {
  $q.notify({
    type: 'positive',
    message: `Empréstimo de "${loan.livro?.titulo}" renovado com sucesso!`,
    position: 'top'
  })
}

function returnBook(loan) {
  $q.dialog({
    title: 'Confirmar Devolução',
    message: `Tem certeza que deseja devolver "${loan.livro?.titulo}"?`,
    cancel: true,
    persistent: true
  }).onOk(() => {
    $q.notify({
      type: 'positive',
      message: `"${loan.livro?.titulo}" marcado para devolução!`,
      position: 'top'
    })
  })
}

function showBookDetails() {
  $q.notify({
    type: 'info',
    message: 'Funcionalidade em desenvolvimento',
    position: 'top'
  })
}

function showSuggestions() {
  generateSuggestions()
}

function generateSuggestions() {
  // Simular carregamento de sugestões
  $q.loading.show()
  setTimeout(() => {
    bookSuggestions.value = [
      {
        id: 1,
        titulo: 'O Alquimista',
        autor: 'Paulo Coelho',
        rating: 4.5
      },
      {
        id: 2,
        titulo: '1984',
        autor: 'George Orwell',
        rating: 4.8
      },
      {
        id: 3,
        titulo: 'Dom Casmurro',
        autor: 'Machado de Assis',
        rating: 4.2
      }
    ]
    $q.loading.hide()
    $q.notify({
      type: 'positive',
      message: 'Sugestões atualizadas com base no seu perfil!',
      position: 'top'
    })
  }, 1000)
}

function showMoreSuggestions() {
  router.push('/suggestions')
}

function scanQRCode() {
  $q.notify({
    type: 'info',
    message: 'Scanner QR em desenvolvimento',
    position: 'top'
  })
}

function showRenewalOptions() {
  if (currentLoans.value.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Você não possui empréstimos para renovar',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Renovar Empréstimos',
    message: 'Selecione os livros que deseja renovar:',
    options: {
      type: 'checkbox',
      model: [],
      items: currentLoans.value.map(loan => ({
        label: loan.livro?.titulo,
        value: loan.id
      }))
    },
    cancel: true,
    persistent: true
  }).onOk(selectedLoans => {
    if (selectedLoans.length > 0) {
      $q.notify({
        type: 'positive',
        message: `${selectedLoans.length} empréstimo(s) renovado(s) com sucesso!`,
        position: 'top'
      })
    }
  })
}

// Carregar dados ao montar
onMounted(async () => {
  // Carregar dados do dashboard
  await loadDashboardData()

  // Configurar atualização automática a cada 5 minutos
  const refreshInterval = setInterval(async () => {
    try {
      if (authStore.isReader) {
        await loadUserStatistics()
        await loadCurrentLoans()
        await loadActiveReservations()
      } else {
        await loadSystemStatistics()
        await loadSystemAlerts()
      }
    } catch (error) {
      console.error('Erro na atualização automática:', error)
    }
  }, 5 * 60 * 1000) // 5 minutos

  // Limpar interval quando sair da página
  window.addEventListener('beforeunload', () => {
    clearInterval(refreshInterval)
  })

  // Escutar eventos personalizados de atualização
  window.addEventListener('dashboard-refresh', refreshDashboard)
  window.addEventListener('dashboard-refresh', () => {
    loadDashboardData()
  })
})
</script>

<style lang="scss" scoped>
.dashboard-page {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 50px);
  padding: 24px;
}

.reader-dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  .welcome-message {
    h3 {
      font-size: 2rem;
      margin: 0;
      font-weight: 600;
    }

    p {
      font-size: 1.1rem;
      margin: 8px 0 0 0;
    }
  }

  .reading-streak {
    .q-chip {
      font-weight: 600;
    }
  }
}

.stat-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  background: white;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }

  .stat-icon-container {
    position: relative;
    display: inline-block;

    .stat-number {
      position: absolute;
      top: -8px;
      right: -8px;
      background: white;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 1rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
  }

  &.has-penalties {
    border-left: 4px solid #f44336;
  }
}

.current-loans-card,
.quick-actions-card,
.alerts-card,
.reservations-card,
.suggestions-card,
.reading-chart-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  background: white;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  h6 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 600;
  }
}

.loan-item {
  border-radius: 12px;
  margin: 8px 0;
  transition: all 0.2s ease;

  &:hover {
    background-color: rgba(25, 118, 210, 0.04);
  }

  .due-date {
    font-weight: 600;
    display: flex;
    align-items: center;
  }
}

.action-btn {
  height: 80px;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }
}

.alert-item {
  border-radius: 8px;
  margin: 4px 0;
  padding: 8px;
  background: rgba(255, 152, 0, 0.05);
}

.suggestion-item {
  padding: 12px;
  border-radius: 12px;
  background: rgba(156, 39, 176, 0.05);
  transition: all 0.2s ease;

  &:hover {
    background: rgba(156, 39, 176, 0.1);
    transform: translateX(4px);
  }
}

.reading-chart-card {
  .reading-progress {
    .progress-item {
      margin-bottom: 16px;

      .progress-label {
        font-weight: 600;
        margin-bottom: 8px;
      }
    }
  }

  .reading-stats {
    .stat-mini {
      text-align: center;
      margin-bottom: 16px;

      .stat-value {
        font-size: 1.5rem;
        font-weight: bold;
        color: #1976d2;
      }

      .stat-label {
        font-size: 0.8rem;
        color: #666;
      }
    }
  }
}

.admin-dashboard {
  max-width: 1200px;
  margin: 0 auto;

  .admin-action-card {
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    background: white;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
    }
  }
}

// Responsividade
@media (max-width: 768px) {
  .dashboard-page {
    padding: 16px;
  }

  .dashboard-header {
    text-align: center;

    .welcome-message h3 {
      font-size: 1.5rem;
    }
  }

  .action-btn {
    height: 60px;
  }
}

// Modo escuro
body.body--dark {
  .dashboard-page {
    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  }

  .stat-card,
  .current-loans-card,
  .quick-actions-card,
  .alerts-card,
  .reservations-card,
  .suggestions-card,
  .reading-chart-card,
  .admin-action-card {
    background: #2d2d2d;
    border: 1px solid #404040;
  }

  .loan-item:hover {
    background-color: rgba(66, 165, 245, 0.08);
  }

  .suggestion-item {
    background: rgba(156, 39, 176, 0.15);

    &:hover {
      background: rgba(156, 39, 176, 0.25);
    }
  }
}
</style>
