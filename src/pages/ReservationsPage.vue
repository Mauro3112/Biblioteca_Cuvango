<template>
  <q-page class="reservations-page-premium">
    <div class="reservations-container-premium">
      <!-- Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="event" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Gerenciar Reservas
                    <span class="title-accent">{{ totalReservations }}</span>
                  </h1>
                  <p class="subtitle">Controle de reservas e disponibilidade</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ activeReservations }}</span>
                      <span class="stat-label">ativas</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ expiredReservations }}</span>
                      <span class="stat-label">expiradas</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ readyReservations }}</span>
                      <span class="stat-label">prontas</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="header-actions">
                <q-btn
                  color="white"
                  text-color="primary"
                  icon="refresh"
                  label="Atualizar"
                  @click="refreshReservations"
                  :loading="loading"
                  class="header-btn"
                />
                <q-btn
                  color="green"
                  text-color="white"
                  icon="add"
                  label="Nova Reserva"
                  @click="showAddReservationDialog"
                  class="header-btn add-reservation-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Cards Premium -->
      <div class="dashboard-section-premium">
        <div class="stats-grid-premium">
          <q-card class="stat-card-premium total-reservations">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="event" />
                </div>
                <div class="stat-trend">
                  <q-icon name="trending_up" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalReservations }}</div>
                <div class="stat-label">Total Reservas</div>
                <div class="stat-meta">Este mês</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium active-reservations">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ activeReservations }}</div>
                <div class="stat-label">Reservas Ativas</div>
                <div class="stat-meta">Aguardando</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium ready-reservations">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="notifications" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ readyReservations }}</div>
                <div class="stat-label">Prontas</div>
                <div class="stat-meta">Para retirada</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium expired-reservations">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="warning" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ expiredReservations }}</div>
                <div class="stat-label">Expiradas</div>
                <div class="stat-meta">Requer ação</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Tabs Section Premium -->
      <div class="tabs-section-premium">
        <q-tabs
          v-model="activeTab"
          class="tabs-premium"
          active-color="primary"
          indicator-color="primary"
          align="center"
        >
          <q-tab name="active" label="Ativas" icon="schedule" />
          <q-tab name="ready" label="Prontas" icon="notifications" />
          <q-tab name="expired" label="Expiradas" icon="warning" />
          <q-tab name="history" label="Histórico" icon="history" />
        </q-tabs>
      </div>

      <!-- Content Section Premium -->
      <div class="content-section-premium">
        <q-tab-panels v-model="activeTab" class="tab-panels-premium">
          <!-- Active Reservations Panel -->
          <q-tab-panel name="active">
            <div class="section-header">
              <h3 class="section-title">Reservas Ativas</h3>
              <p class="section-subtitle">Reservas aguardando disponibilidade</p>
            </div>

            <!-- Search and Filters -->
            <div class="search-section-premium">
              <q-card class="search-card-premium">
                <div class="search-card-background"></div>
                <q-card-section class="search-content">
                  <div class="search-row">
                    <div class="search-input-container">
                      <q-input
                        v-model="searchQuery"
                        placeholder="Buscar por usuário, livro..."
                        outlined
                        clearable
                        class="main-search-input"
                      >
                        <template v-slot:prepend>
                          <q-icon name="search" class="search-input-icon" />
                        </template>
                      </q-input>
                    </div>

                    <div class="search-filters">
                      <q-select
                        v-model="priorityFilter"
                        :options="priorityOptions"
                        outlined
                        clearable
                        placeholder="Prioridade"
                        class="filter-select"
                      />
                      <q-btn
                        color="blue"
                        icon="download"
                        label="Exportar"
                        @click="exportReservations"
                        class="action-btn-premium"
                      />
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- Reservations List -->
            <div class="reservations-list-premium">
              <!-- Loading -->
              <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-grid">
                  <div v-for="i in 6" :key="i" class="skeleton-card">
                    <q-skeleton height="200px" />
                  </div>
                </div>
              </div>

              <!-- Reservations Grid -->
              <div v-else class="reservations-grid-premium">
                <transition-group
                  name="reservation-card"
                  tag="div"
                  class="reservations-container-grid"
                  appear
                >
                  <q-card
                    v-for="(reservation, index) in filteredReservations"
                    :key="reservation.id"
                    class="reservation-card-premium"
                    :style="{ '--delay': index * 50 + 'ms' }"
                  >
                    <div class="card-background-premium"></div>

                    <q-card-section class="reservation-card-content">
                      <!-- Status Badge -->
                      <div class="reservation-status-badge" :class="getReservationStatusClass(reservation)">
                        {{ getReservationStatusText(reservation) }}
                      </div>

                      <!-- Priority Badge -->
                      <div v-if="reservation.prioridade > 1" class="priority-badge">
                        <q-icon name="priority_high" />
                        Posição {{ reservation.prioridade }}
                      </div>

                      <!-- User Info -->
                      <div class="user-info">
                        <div class="user-avatar">
                          <q-avatar color="primary" text-color="white" icon="person" />
                        </div>
                        <div class="user-details">
                          <h4 class="user-name">{{ reservation.usuarios?.nome }}</h4>
                          <p class="user-email">{{ reservation.usuarios?.email }}</p>
                        </div>
                      </div>

                      <!-- Book Info -->
                      <div class="book-info">
                        <div class="book-cover">
                          <q-img
                            :src="reservation.livros?.capa_url || '/no-cover.jpg'"
                            ratio="3/4"
                            class="cover-img"
                          >
                            <template v-slot:error>
                              <div class="cover-error">
                                <q-icon name="menu_book" size="1.5rem" />
                              </div>
                            </template>
                          </q-img>
                        </div>
                        <div class="book-details">
                          <h5 class="book-title">{{ reservation.livros?.titulo }}</h5>
                          <p class="book-author">{{ reservation.livros?.autor }}</p>
                          <q-chip
                            size="sm"
                            :color="reservation.livros?.disponivel ? 'green' : 'red'"
                            text-color="white"
                            icon="circle"
                          >
                            {{ reservation.livros?.disponivel ? 'Disponível' : 'Indisponível' }}
                          </q-chip>
                        </div>
                      </div>

                      <!-- Reservation Timeline -->
                      <div class="reservation-timeline">
                        <div class="timeline-item">
                          <div class="timeline-icon">
                            <q-icon name="event" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Reservado em</div>
                            <div class="timeline-value">{{ formatDate(reservation.data_reserva) }}</div>
                          </div>
                        </div>

                        <div class="timeline-item">
                          <div class="timeline-icon" :class="{ 'expired': isExpired(reservation) }">
                            <q-icon name="access_time" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Válida até</div>
                            <div class="timeline-value" :class="{ 'expired-text': isExpired(reservation) }">
                              {{ formatDate(reservation.data_expiracao) }}
                            </div>
                          </div>
                        </div>

                        <div class="timeline-item">
                          <div class="timeline-icon">
                            <q-icon name="queue" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Posição na fila</div>
                            <div class="timeline-value">{{ reservation.posicao_fila || 1 }}º</div>
                          </div>
                        </div>
                      </div>

                      <!-- Actions -->
                      <div class="reservation-actions">
                        <q-btn
                          v-if="reservation.livros?.disponivel && reservation.status === 'Ativa'"
                          flat
                          color="green"
                          icon="assignment"
                          label="Emprestar"
                          @click="createLoanFromReservation(reservation)"
                          size="sm"
                        />
                        <q-btn
                          flat
                          color="orange"
                          icon="notifications"
                          label="Notificar"
                          @click="notifyUser(reservation)"
                          size="sm"
                        />
                        <q-btn
                          flat
                          color="red"
                          icon="cancel"
                          label="Cancelar"
                          @click="cancelReservation(reservation)"
                          size="sm"
                        />
                        <q-btn
                          flat
                          color="primary"
                          icon="info"
                          label="Detalhes"
                          @click="viewReservationDetails(reservation)"
                          size="sm"
                        />
                      </div>
                    </q-card-section>
                  </q-card>
                </transition-group>
              </div>

              <!-- Empty State -->
              <div v-if="!loading && filteredReservations.length === 0" class="empty-state-premium">
                <div class="empty-illustration">
                  <div class="empty-icon-container">
                    <q-icon name="event" size="5rem" />
                    <div class="empty-particles">
                      <div class="particle" v-for="i in 6" :key="i"></div>
                    </div>
                  </div>
                </div>
                <div class="empty-content">
                  <h3 class="empty-title">Nenhuma reserva encontrada</h3>
                  <p class="empty-message">Não há reservas ativas no momento</p>
                  <div class="empty-actions">
                    <q-btn
                      color="primary"
                      label="Nova Reserva"
                      icon="add"
                      @click="showAddReservationDialog"
                      class="empty-action-btn"
                    />
                  </div>
                </div>
              </div>
            </div>
          </q-tab-panel>

          <!-- Other panels would follow similar pattern -->
          <q-tab-panel name="ready">
            <div class="section-header">
              <h3 class="section-title">Reservas Prontas</h3>
              <p class="section-subtitle">Livros disponíveis para retirada</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>

          <q-tab-panel name="expired">
            <div class="section-header">
              <h3 class="section-title">Reservas Expiradas</h3>
              <p class="section-subtitle">Reservas que expiraram</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>

          <q-tab-panel name="history">
            <div class="section-header">
              <h3 class="section-title">Histórico de Reservas</h3>
              <p class="section-subtitle">Todas as reservas realizadas</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>

    <!-- Add Reservation Dialog -->
    <q-dialog v-model="showReservationDialog" class="reservation-dialog-premium">
      <q-card class="reservation-form-card">
        <div class="dialog-header">
          <h4>Nova Reserva</h4>
          <q-btn
            flat
            round
            icon="close"
            @click="showReservationDialog = false"
            class="close-btn"
          />
        </div>

        <div class="dialog-content">
          <div class="reservation-form">
            <div class="form-row">
              <q-select
                v-model="reservationForm.usuario_id"
                :options="users"
                option-label="nome"
                option-value="id"
                label="Usuário *"
                outlined
                emit-value
                map-options
                use-input
                @filter="filterUsers"
                class="form-input"
              />
            </div>

            <div class="form-row">
              <q-select
                v-model="reservationForm.livro_id"
                :options="books"
                option-label="titulo"
                option-value="id"
                label="Livro *"
                outlined
                emit-value
                map-options
                use-input
                @filter="filterBooks"
                class="form-input"
              />
            </div>

            <div class="form-row">
              <q-input
                v-model="reservationForm.data_expiracao"
                label="Data de Expiração *"
                type="date"
                outlined
                class="form-input"
              />
            </div>

            <div class="form-row full-width">
              <q-input
                v-model="reservationForm.observacoes"
                label="Observações"
                type="textarea"
                rows="3"
                outlined
                class="form-input"
              />
            </div>
          </div>
        </div>

        <div class="dialog-actions">
          <q-btn flat label="Cancelar" @click="showReservationDialog = false" />
          <q-btn
            color="primary"
            label="Criar Reserva"
            @click="saveReservation"
            :loading="savingReservation"
          />
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// Estados reativos
const reservations = ref([])
const users = ref([])
const books = ref([])
const loading = ref(false)
const activeTab = ref('active')
const searchQuery = ref('')
const priorityFilter = ref(null)

// Dialog states
const showReservationDialog = ref(false)
const savingReservation = ref(false)

// Form states
const reservationForm = ref({
  usuario_id: null,
  livro_id: null,
  data_expiracao: '',
  observacoes: ''
})

// Options
const priorityOptions = [
  { label: 'Alta Prioridade', value: 'high' },
  { label: 'Prioridade Normal', value: 'normal' },
  { label: 'Baixa Prioridade', value: 'low' }
]

// Computed properties
const totalReservations = computed(() => reservations.value.length)
const activeReservations = computed(() => reservations.value.filter(r => r.status === 'Ativa').length)
const readyReservations = computed(() => reservations.value.filter(r => r.status === 'Pronta').length)
const expiredReservations = computed(() => reservations.value.filter(r => isExpired(r)).length)

const filteredReservations = computed(() => {
  let filtered = [...reservations.value]

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(reservation =>
      reservation.usuarios?.nome?.toLowerCase().includes(query) ||
      reservation.livros?.titulo?.toLowerCase().includes(query)
    )
  }

  // Filter by active tab
  if (activeTab.value === 'active') {
    filtered = filtered.filter(r => r.status === 'Ativa' && !isExpired(r))
  } else if (activeTab.value === 'ready') {
    filtered = filtered.filter(r => r.status === 'Pronta')
  } else if (activeTab.value === 'expired') {
    filtered = filtered.filter(r => isExpired(r))
  }

  return filtered
})

// Functions
function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR')
}

function isExpired(reservation) {
  const today = new Date()
  const expirationDate = new Date(reservation.data_expiracao)
  return expirationDate < today && reservation.status === 'Ativa'
}

function getReservationStatusClass(reservation) {
  if (reservation.status === 'Cancelada') return 'cancelled'
  if (reservation.status === 'Concluída') return 'completed'
  if (reservation.status === 'Pronta') return 'ready'
  if (isExpired(reservation)) return 'expired'
  return 'active'
}

function getReservationStatusText(reservation) {
  if (reservation.status === 'Cancelada') return 'Cancelada'
  if (reservation.status === 'Concluída') return 'Concluída'
  if (reservation.status === 'Pronta') return 'Pronta'
  if (isExpired(reservation)) return 'Expirada'
  return 'Ativa'
}

function showAddReservationDialog() {
  reservationForm.value = {
    usuario_id: null,
    livro_id: null,
    data_expiracao: '',
    observacoes: ''
  }
  showReservationDialog.value = true
}

async function saveReservation() {
  try {
    savingReservation.value = true

    // Simulate saving
    await new Promise(resolve => setTimeout(resolve, 1000))

    $q.notify({
      type: 'positive',
      message: 'Reserva criada com sucesso!',
      position: 'top'
    })

    showReservationDialog.value = false
    await loadReservations()
  } catch (error) {
    console.error('Erro ao criar reserva:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao criar reserva',
      position: 'top'
    })
  } finally {
    savingReservation.value = false
  }
}

function createLoanFromReservation(reservation) {
  $q.dialog({
    title: 'Criar Empréstimo',
    message: `Criar empréstimo para "${reservation.livros?.titulo}"?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500))

      $q.notify({
        type: 'positive',
        message: 'Empréstimo criado com sucesso!',
        position: 'top'
      })

      await loadReservations()
    } catch (error) {
      console.error('Erro ao criar empréstimo:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao criar empréstimo',
        position: 'top'
      })
    }
  })
}

function notifyUser(reservation) {
  $q.dialog({
    title: 'Notificar Usuário',
    message: `Enviar notificação para ${reservation.usuarios?.nome}?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500))

      $q.notify({
        type: 'positive',
        message: 'Notificação enviada com sucesso!',
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao enviar notificação:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao enviar notificação',
        position: 'top'
      })
    }
  })
}

function cancelReservation(reservation) {
  $q.dialog({
    title: 'Cancelar Reserva',
    message: `Cancelar reserva de "${reservation.livros?.titulo}"?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500))

      $q.notify({
        type: 'positive',
        message: 'Reserva cancelada com sucesso!',
        position: 'top'
      })

      await loadReservations()
    } catch (error) {
      console.error('Erro ao cancelar reserva:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao cancelar reserva',
        position: 'top'
      })
    }
  })
}

function viewReservationDetails(reservation) {
  $q.dialog({
    title: 'Detalhes da Reserva',
    message: `
      <div style="text-align: left;">
        <p><strong>Usuário:</strong> ${reservation.usuarios?.nome}</p>
        <p><strong>Livro:</strong> ${reservation.livros?.titulo}</p>
        <p><strong>Data Reserva:</strong> ${formatDate(reservation.data_reserva)}</p>
        <p><strong>Data Expiração:</strong> ${formatDate(reservation.data_expiracao)}</p>
        <p><strong>Posição Fila:</strong> ${reservation.posicao_fila || 1}º</p>
        <p><strong>Status:</strong> ${getReservationStatusText(reservation)}</p>
      </div>
    `,
    html: true,
    ok: 'Fechar'
  })
}

function exportReservations() {
  $q.notify({
    type: 'info',
    message: 'Funcionalidade de exportação em desenvolvimento',
    position: 'top'
  })
}

function filterUsers(val, update) {
  update()
}

function filterBooks(val, update) {
  update()
}

async function refreshReservations() {
  await loadReservations()
  $q.notify({
    type: 'positive',
    message: 'Dados atualizados com sucesso',
    position: 'top'
  })
}

// Data loading functions
async function loadReservations() {
  try {
    loading.value = true

    // Mock data
    reservations.value = [
      {
        id: 1,
        usuario_id: 1,
        livro_id: 1,
        data_reserva: '2024-01-15T10:00:00',
        data_expiracao: '2024-02-15T10:00:00',
        posicao_fila: 1,
        prioridade: 1,
        status: 'Ativa',
        usuarios: { nome: 'João Silva', email: 'joao@email.com' },
        livros: { titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry', disponivel: false }
      }
    ]
  } catch (error) {
    console.error('Erro ao carregar reservas:', error)
  } finally {
    loading.value = false
  }
}

async function loadUsers() {
  try {
    users.value = [
      { id: 1, nome: 'João Silva', email: 'joao@email.com' },
      { id: 2, nome: 'Maria Santos', email: 'maria@email.com' }
    ]
  } catch (error) {
    console.error('Erro ao carregar usuários:', error)
  }
}

async function loadBooks() {
  try {
    books.value = [
      { id: 1, titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry' },
      { id: 2, titulo: 'Dom Casmurro', autor: 'Machado de Assis' }
    ]
  } catch (error) {
    console.error('Erro ao carregar livros:', error)
  }
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  if (!authStore.isLibrarian) {
    $q.notify({
      type: 'negative',
      message: 'Acesso negado. Área restrita para bibliotecários.',
      position: 'top'
    })
    router.push('/')
    return
  }

  await Promise.all([
    loadReservations(),
    loadUsers(),
    loadBooks()
  ])
})
</script>

<style lang="scss" scoped>
// Premium variables
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);

// Dark mode variables
$dark-bg: #121212;
$dark-surface: #1e1e1e;
$dark-surface-variant: #2d2d30;
$dark-border: rgba(255, 255, 255, 0.12);

// Main container
.reservations-page-premium {
  background:
    radial-gradient(ellipse at top left, rgba(102, 126, 234, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(118, 75, 162, 0.1) 0%, transparent 50%),
    linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: 100vh;
  padding: 20px;
  position: relative;

  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(102,126,234,0.05)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
    pointer-events: none;
    z-index: 0;
  }

  body.body--dark & {
    background: linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%);
  }
}

.reservations-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

// Header Section Premium
.page-header-premium {
  position: relative;
  margin-bottom: 32px;
  overflow: hidden;
  border-radius: 24px;

  .header-background {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: $primary-gradient;
    opacity: 0.95;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.2) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.15) 0%, transparent 50%);
    }
  }

  .header-content {
    position: relative;
    z-index: 2;
    padding: 40px;
    color: white;

    .title-section {
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 16px;

      .icon-container {
        position: relative;

        .main-icon {
          font-size: 3.5rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
        }

        .icon-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 80px;
          height: 80px;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          animation: iconGlow 3s ease-in-out infinite;
        }
      }

      .text-content {
        flex: 1;

        .main-title {
          font-size: 2.5rem;
          font-weight: 800;
          margin: 0 0 8px 0;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);

          .title-accent {
            font-size: 0.7em;
            background: rgba(255, 255, 255, 0.2);
            padding: 4px 12px;
            border-radius: 20px;
            margin-left: 12px;
            font-weight: 600;
          }
        }

        .subtitle {
          font-size: 1.1rem;
          opacity: 0.9;
          margin: 0 0 16px 0;
          font-weight: 400;
        }

        .stats-preview {
          display: flex;
          align-items: center;
          gap: 16px;

          .stat-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            .stat-number {
              font-size: 1.8rem;
              font-weight: 700;
              margin-bottom: 4px;
            }

            .stat-label {
              font-size: 0.85rem;
              opacity: 0.8;
            }
          }

          .stat-divider {
            width: 1px;
            height: 40px;
            background: rgba(255, 255, 255, 0.3);
          }
        }
      }
    }

    .header-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      align-items: center;

      .header-btn {
        border-radius: 12px;
        font-weight: 500;
        text-transform: none;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
          background: rgba(255, 255, 255, 0.15);
        }
      }
    }
  }
}

// Dashboard Cards Premium
.dashboard-section-premium {
  margin-bottom: 30px;

  .stats-grid-premium {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
  }

  .stat-card-premium {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
    border: 1px solid rgba(103, 126, 234, 0.1);

    &:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 40px rgba(103, 126, 234, 0.2);

      .card-glow {
        opacity: 1;
      }

      .stat-icon {
        transform: scale(1.1) rotate(5deg);
      }
    }

    .card-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      opacity: 0.03;
    }

    .card-glow {
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      border-radius: 22px;
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: -1;
      filter: blur(10px);
    }

    .stat-content {
      position: relative;
      z-index: 2;
      padding: 25px;

      .stat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;

          .q-icon {
            font-size: 1.5rem;
          }
        }

        .stat-trend {
          color: #10b981;
        }
      }

      .stat-info {
        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          line-height: 1;
          margin-bottom: 5px;
          color: #1a202c;
          transition: color 0.3s ease;

          body.body--dark & {
            color: white;
          }
        }

        .stat-label {
          font-size: 0.9rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #64748b;
          margin-bottom: 5px;

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .stat-meta {
          font-size: 0.8rem;
          color: #94a3b8;

          body.body--dark & {
            color: #a0aec0;
          }
        }
      }
    }

    // Card specific colors
    &.total-reservations {
      .card-background {
        background: $primary-gradient;
      }

      .card-glow {
        background: $primary-gradient;
      }

      .stat-icon {
        background: rgba(103, 126, 234, 0.1);

        .q-icon {
          color: #667eea;
        }
      }
    }

    &.active-reservations {
      .card-background {
        background: linear-gradient(135deg, #a8edea 0%, #3b82f6 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #a8edea 0%, #3b82f6 100%);
      }

      .stat-icon {
        background: rgba(59, 130, 246, 0.1);

        .q-icon {
          color: #3b82f6;
        }
      }
    }

    &.ready-reservations {
      .card-background {
        background: $success-gradient;
      }

      .card-glow {
        background: $success-gradient;
      }

      .stat-icon {
        background: rgba(16, 185, 129, 0.1);

        .q-icon {
          color: #10b981;
        }
      }
    }

    &.expired-reservations {
      .card-background {
        background: linear-gradient(135deg, #fecaca 0%, #ef4444 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #fecaca 0%, #ef4444 100%);
      }

      .stat-icon {
        background: rgba(239, 68, 68, 0.1);

        .q-icon {
          color: #ef4444;
        }
      }
    }

    body.body--dark & {
      background: $dark-surface;
      border-color: $dark-border;
    }
  }
}

// Tabs Section Premium
.tabs-section-premium {
  margin-bottom: 30px;

  .tabs-premium {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    .q-tab {
      font-weight: 500;
      text-transform: none;
      border-radius: 12px;
      margin: 4px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(103, 126, 234, 0.1);
      }
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

// Content Section Premium
.content-section-premium {
  .tab-panels-premium {
    .reservations-grid-premium {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;

      .reservation-card-premium {
        position: relative;
        background: white;
        border-radius: 20px;
        overflow: hidden;
        transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
        border: 1px solid #e2e8f0;
        animation: slideInUp 0.6s ease-out;
        animation-delay: var(--delay, 0ms);
        animation-fill-mode: both;

        &:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .card-background-premium {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          opacity: 0.03;
          background: $primary-gradient;
        }

        .reservation-card-content {
          position: relative;
          z-index: 2;
          padding: 25px;
        }

        body.body--dark & {
          background: $dark-surface;
          border-color: $dark-border;
        }
      }
    }

    .empty-state-premium {
      text-align: center;
      padding: 60px 20px;

      .empty-illustration {
        margin-bottom: 30px;

        .empty-icon-container {
          position: relative;
          display: inline-block;

          .q-icon {
            color: #e2e8f0;
            display: block;

            body.body--dark & {
              color: #374151;
            }
          }

          .empty-particles {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);

            .particle {
              position: absolute;
              width: 4px;
              height: 4px;
              background: #667eea;
              border-radius: 50%;
              animation: float 3s ease-in-out infinite;

              @for $i from 1 through 8 {
                &:nth-child(#{$i}) {
                  animation-delay: #{$i * 0.3}s;
                  left: #{random(60) - 30}px;
                  top: #{random(60) - 30}px;
                }
              }
            }
          }
        }
      }

      .empty-content {
        .empty-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 10px;

          body.body--dark & {
            color: #f3f4f6;
          }
        }

        .empty-message {
          font-size: 1rem;
          color: #6b7280;
          margin-bottom: 30px;
          max-width: 400px;
          margin-left: auto;
          margin-right: auto;

          body.body--dark & {
            color: #9ca3af;
          }
        }

        .empty-actions {
          .empty-action-btn {
            border-radius: 12px;
            font-weight: 500;
            text-transform: none;
            padding: 12px 30px;
          }
        }
      }
    }
  }
}

// Dialog styles
.reservation-dialog-premium {
  .reservation-form-card {
    max-width: 800px;
    border-radius: 20px;

    .dialog-header {
      padding: 25px;
      background: $primary-gradient;
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;

      h4 {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 600;
      }

      .close-btn {
        color: white;
      }
    }

    .dialog-content {
      padding: 30px;

      .reservation-form {
        .form-row {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;

          &.full-width {
            flex-direction: column;
          }

          .form-input {
            flex: 1;

            .q-field__control {
              border-radius: 12px;

              body.body--dark & {
                background: $dark-surface-variant;
                border-color: $dark-border;
              }
            }
          }
        }
      }
    }

    .dialog-actions {
      padding: 20px 30px;
      background: #f8fafc;

      .q-btn {
        border-radius: 10px;
        font-weight: 500;
        text-transform: none;
      }

      body.body--dark & {
        background: $dark-surface-variant;
      }
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

// Additional specific styles for reservations
.reservation-status-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;

  &.active {
    background: #3b82f6;
    color: white;
  }

  &.ready {
    background: #10b981;
    color: white;
  }

  &.expired {
    background: #ef4444;
    color: white;
  }

  &.cancelled {
    background: #6b7280;
    color: white;
  }

  &.completed {
    background: #8b5cf6;
    color: white;
  }
}

.priority-badge {
  position: absolute;
  top: 15px;
  left: 15px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 600;
  background: #f59e0b;
  color: white;
  display: flex;
  align-items: center;
  gap: 4px;

  .q-icon {
    font-size: 0.8rem;
  }
}

// Additional styles specific to reservations
.reservation-timeline {
  margin-bottom: 16px;

  .timeline-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }

    .timeline-icon {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: rgba(103, 126, 234, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .q-icon {
        font-size: 0.75rem;
        color: #667eea;
      }

      &.ready {
        background: rgba(16, 185, 129, 0.1);

        .q-icon {
          color: #10b981;
        }
      }

      &.expired {
        background: rgba(239, 68, 68, 0.1);

        .q-icon {
          color: #ef4444;
        }
      }
    }

    .timeline-content {
      .timeline-label {
        font-size: 0.7rem;
        color: #64748b;
        margin-bottom: 2px;

        body.body--dark & {
          color: #cbd5e0;
        }
      }

      .timeline-value {
        font-size: 0.8rem;
        font-weight: 500;
        color: #1a202c;

        &.expired-text {
          color: #ef4444;
          font-weight: 600;
        }

        &.ready-text {
          color: #10b981;
          font-weight: 600;
        }

        body.body--dark & {
          color: white;
        }
      }
    }
  }
}

.queue-position {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid #3b82f6;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
  text-align: center;

  .position-number {
    font-size: 1.2rem;
    font-weight: 700;
    color: #3b82f6;
  }

  .position-label {
    font-size: 0.8rem;
    color: #3b82f6;
    margin-top: 2px;
  }

  body.body--dark & {
    background: rgba(59, 130, 246, 0.2);
  }
}

.reservation-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .q-btn {
    flex: 1;
    min-width: 0;
    border-radius: 8px;
    font-weight: 500;
    text-transform: none;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
    }
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;

  .user-details {
    .user-name {
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 4px 0;
      color: #1a202c;

      body.body--dark & {
        color: white;
      }
    }

    .user-email {
      font-size: 0.8rem;
      color: #64748b;
      margin: 0;

      body.body--dark & {
        color: #cbd5e0;
      }
    }
  }
}

.book-info {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  .book-cover {
    width: 60px;
    flex-shrink: 0;

    .cover-img {
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .cover-error {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      color: #64748b;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;

      body.body--dark & {
        background: linear-gradient(135deg, #2d2d30 0%, #3a3a3d 100%);
        color: #cbd5e0;
      }
    }
  }

  .book-details {
    flex: 1;

    .book-title {
      font-size: 1rem;
      font-weight: 600;
      margin: 0 0 4px 0;
      color: #1a202c;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;

      body.body--dark & {
        color: white;
      }
    }

    .book-author {
      font-size: 0.8rem;
      color: #64748b;
      margin: 0;

      body.body--dark & {
        color: #cbd5e0;
      }
    }
  }
}

// Animations
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes iconGlow {
  0%, 100% {
    opacity: 0.3;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.1;
    transform: translate(-50%, -50%) scale(1.1);
  }
}

@keyframes float {
  0%, 100% {
    opacity: 0.7;
    transform: translateY(0px);
  }
  50% {
    opacity: 1;
    transform: translateY(-10px);
  }
}

// Responsive Design
@media (max-width: 768px) {
  .reservations-container-premium {
    padding: 15px;
  }

  .page-header-premium .header-content {
    padding: 30px 20px;

    .title-section {
      flex-direction: column;
      text-align: center;
      gap: 15px;
    }

    .main-title {
      font-size: 2rem;
    }

    .header-actions {
      justify-content: center;
      margin-top: 20px;
    }
  }

  .dashboard-section-premium .stats-grid-premium {
    grid-template-columns: 1fr;
  }

  .content-section-premium .tab-panels-premium .reservations-grid-premium {
    grid-template-columns: 1fr;
  }
}
</style>
