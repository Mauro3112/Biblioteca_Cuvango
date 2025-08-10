<template>
  <q-page class="reservations-page-premium">
    <div class="reservations-container-premium">
      <!-- Header Premium Melhorado -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="bookmark" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Minhas Reservas
                    <span class="title-accent">{{ totalActiveReservations }}</span>
                  </h1>
                  <p class="subtitle">Gerencie suas reservas de livros de forma inteligente</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ pendingReservations.length }}</span>
                      <span class="stat-label">aguardando</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ availableReservations.length }}</span>
                      <span class="stat-label">disponíveis</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ expiredReservations.length }}</span>
                      <span class="stat-label">expiradas</span>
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
                  flat
                  color="white"
                  icon="download"
                  label="Exportar"
                  @click="exportReservations"
                  class="header-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Cards Premium Melhorado -->
      <div class="dashboard-section-premium">
        <div class="stats-grid-premium">
          <q-card class="stat-card-premium pending-reservations" @click="filterByStatus('pending')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
                <div class="stat-actions">
                  <q-btn
                    v-if="pendingReservations.length > 0"
                    flat
                    size="sm"
                    icon="visibility"
                    @click.stop="showQueuePosition"
                    class="action-btn-mini"
                  >
                    <q-tooltip>Ver posições na fila</q-tooltip>
                  </q-btn>
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number" :class="{ 'text-orange': pendingReservations.length > 0 }">
                  {{ pendingReservations.length }}
                </div>
                <div class="stat-label">Aguardando</div>
                <div class="stat-meta">
                  {{ pendingReservations.length > 0 ? 'Na fila de espera' : 'Tudo em ordem!' }}
                </div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium available-reservations" @click="filterByStatus('available')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="check_circle" />
                </div>
                <div class="stat-pulse" v-if="availableReservations.length > 0"></div>
              </div>
              <div class="stat-info">
                <div class="stat-number" :class="{ 'text-green': availableReservations.length > 0 }">
                  {{ availableReservations.length }}
                </div>
                <div class="stat-label">Disponíveis</div>
                <div class="stat-meta">Prontos para retirada</div>
              </div>
              <div v-if="availableReservations.length > 0" class="stat-progress">
                <q-linear-progress
                  :value="1"
                  color="green"
                  track-color="rgba(255,255,255,0.2)"
                  size="6px"
                  rounded
                />
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium expired-reservations" @click="filterByStatus('expired')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="warning" />
                </div>
                <div class="stat-actions">
                  <q-btn
                    v-if="expiredReservations.length > 0"
                    flat
                    size="sm"
                    icon="refresh"
                    @click.stop="renewExpiredReservations"
                    class="action-btn-mini"
                  >
                    <q-tooltip>Renovar todas</q-tooltip>
                  </q-btn>
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number" :class="{ 'text-red': expiredReservations.length > 0 }">
                  {{ expiredReservations.length }}
                </div>
                <div class="stat-label">Expiradas</div>
                <div class="stat-meta" v-if="expiredReservations.length > 0">
                  Requer atenção
                </div>
                <div class="stat-meta" v-else>
                  Nenhuma expirada
                </div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium completed" @click="filterByStatus('history')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="history" />
                </div>
                <div class="stat-trend">
                  <q-icon name="trending_up" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ completedReservations.length }}</div>
                <div class="stat-label">Histórico</div>
                <div class="stat-meta">Este mês</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Quick Actions Bar Premium -->
      <div class="quick-actions-section" v-if="selectedReservations.length > 0">
        <q-card class="actions-card-premium">
          <div class="actions-background"></div>
          <q-card-section class="actions-content">
            <div class="selection-info">
              <q-icon name="check_circle" class="selection-icon" />
              <span class="selection-text">{{ selectedReservations.length }} reserva{{ selectedReservations.length > 1 ? 's' : '' }} selecionada{{ selectedReservations.length > 1 ? 's' : '' }}</span>
            </div>
            <div class="actions-buttons">
              <q-btn
                color="green"
                icon="book"
                label="Retirar"
                @click="convertSelectedToLoans"
                :disable="!canConvertSelected"
                class="action-btn-premium"
              />
              <q-btn
                color="red"
                icon="cancel"
                label="Cancelar"
                @click="cancelSelected"
                class="action-btn-premium"
              />
              <q-btn
                flat
                icon="clear"
                label="Limpar Seleção"
                @click="clearSelection"
                class="action-btn-clear"
              />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Search and Filters Premium -->
      <div class="search-section-premium">
        <q-card class="search-card-premium">
          <div class="search-card-background"></div>
          <q-card-section class="search-content">
            <div class="search-header">
              <h3 class="search-title">
                <q-icon name="search" class="q-mr-sm" />
                Busca Inteligente
              </h3>
              <div class="search-stats">
                <span class="results-count">{{ filteredReservations.length }} resultado{{ filteredReservations.length !== 1 ? 's' : '' }}</span>
              </div>
            </div>

            <div class="search-row">
              <div class="search-input-container">
                <q-input
                  v-model="searchQuery"
                  placeholder="Buscar por título, autor..."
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
                  v-model="statusFilter"
                  :options="statusOptions"
                  option-label="label"
                  option-value="value"
                  outlined
                  clearable
                  placeholder="Status"
                  emit-value
                  map-options
                  class="filter-select"
                />
                <q-select
                  v-model="sortBy"
                  :options="sortOptions"
                  outlined
                  placeholder="Ordenar por"
                  class="filter-select"
                />
              </div>
            </div>

            <!-- Active Filters -->
            <div v-if="hasActiveFilters" class="active-filters">
              <div class="filters-label">Filtros ativos:</div>
              <div class="filter-chips">
                <q-chip
                  v-if="searchQuery"
                  removable
                  @remove="searchQuery = ''"
                  color="primary"
                  text-color="white"
                  icon="search"
                >
                  "{{ searchQuery }}"
                </q-chip>
                <q-chip
                  v-if="statusFilter && statusFilter !== 'active'"
                  removable
                  @remove="statusFilter = 'active'"
                  color="blue"
                  text-color="white"
                  icon="filter_list"
                >
                  {{ getStatusFilterLabel(statusFilter) }}
                </q-chip>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Reservations List Premium -->
      <div class="reservations-list-premium">
        <!-- Loading skeleton -->
        <div v-if="loading" class="loading-skeleton">
          <div class="skeleton-grid">
            <div v-for="i in 6" :key="i" class="skeleton-card">
              <div class="skeleton-cover">
                <q-skeleton height="120px" width="80px" />
              </div>
              <div class="skeleton-content">
                <q-skeleton type="text" width="70%" />
                <q-skeleton type="text" width="50%" />
                <q-skeleton type="text" width="60%" />
                <q-skeleton type="text" width="40%" />
              </div>
              <div class="skeleton-actions">
                <q-skeleton type="rect" width="80px" height="32px" />
                <q-skeleton type="rect" width="80px" height="32px" />
              </div>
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
              v-for="(reservation, index) in paginatedReservations"
              :key="reservation.id"
              class="reservation-card-premium"
              :class="[
                `status-${getCardStatus(reservation)}`,
                { 'selected': selectedReservations.includes(reservation.id) }
              ]"
              :style="{ '--delay': index * 80 + 'ms' }"
              @click="toggleSelection(reservation.id)"
            >
              <div class="card-background-premium"></div>
              <div class="status-indicator" :class="`indicator-${getCardStatus(reservation)}`"></div>

              <!-- Selection overlay -->
              <div class="selection-overlay" v-if="selectedReservations.includes(reservation.id)">
                <q-icon name="check_circle" class="selection-check" />
              </div>

              <!-- Reservation card content -->
              <div class="reservation-content-premium">
                <!-- Book cover section -->
                <div class="book-cover-section">
                  <div class="cover-container">
                    <q-img
                      :src="'/no-cover.jpg'"
                      class="book-cover-img"
                      ratio="3/4"
                    >
                      <template v-slot:error>
                        <div class="cover-error">
                          <q-icon name="menu_book" size="2rem" />
                        </div>
                      </template>
                    </q-img>
                    <div class="cover-overlay">
                      <q-btn
                        round
                        flat
                        icon="visibility"
                        @click.stop="viewBookDetails(reservation.livros)"
                        class="view-btn"
                        size="sm"
                      >
                        <q-tooltip>Ver detalhes</q-tooltip>
                      </q-btn>
                    </div>
                  </div>
                </div>

                <!-- Reservation info section -->
                <div class="reservation-info-section">
                  <div class="book-header">
                    <h4 class="book-title">{{ reservation.livros?.titulo }}</h4>
                    <p class="book-author">{{ reservation.livros?.autor }}</p>
                  </div>

                  <div class="queue-info">
                    <q-chip
                      color="blue"
                      text-color="white"
                      icon="queue"
                      size="sm"
                      class="position-chip"
                    >
                      {{ reservation.posicao_fila || 1 }}º na fila
                    </q-chip>
                  </div>

                  <div class="reservation-timeline">
                    <div class="timeline-item">
                      <div class="timeline-icon">
                        <q-icon name="bookmark_add" />
                      </div>
                      <div class="timeline-content">
                        <div class="timeline-label">Reservado em</div>
                        <div class="timeline-value">{{ formatDate(reservation.data_reserva) }}</div>
                      </div>
                    </div>

                    <div v-if="reservation.data_disponibilidade" class="timeline-item">
                      <div class="timeline-icon available-icon">
                        <q-icon name="check_circle" />
                      </div>
                      <div class="timeline-content">
                        <div class="timeline-label">Disponível desde</div>
                        <div class="timeline-value available">{{ formatDate(reservation.data_disponibilidade) }}</div>
                      </div>
                    </div>

                    <div v-if="reservation.data_expiracao" class="timeline-item">
                      <div class="timeline-icon" :class="getExpirationIconClass(reservation)">
                        <q-icon name="schedule" />
                      </div>
                      <div class="timeline-content">
                        <div class="timeline-label">
                          {{ isExpired(reservation) ? 'Expirou em' : 'Expira em' }}
                        </div>
                        <div class="timeline-value" :class="getExpirationClass(reservation)">
                          {{ formatDate(reservation.data_expiracao) }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="reservation-status-section">
                    <q-chip
                      :color="getStatusColor(reservation)"
                      text-color="white"
                      :icon="getStatusIcon(reservation)"
                      class="status-chip-premium"
                      size="sm"
                    >
                      {{ getStatusText(reservation) }}
                    </q-chip>

                    <div class="status-meta">
                      <span class="time-info">{{ getTimeInfo(reservation) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Actions section -->
                <div class="actions-section">
                  <div class="primary-actions">
                    <q-btn
                      v-if="reservation.status === 'Disponivel'"
                      color="green"
                      icon="book"
                      label="Retirar"
                      @click.stop="convertToLoan(reservation)"
                      :loading="reservation.converting"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                    <q-btn
                      v-if="canCancel(reservation)"
                      color="red"
                      icon="cancel"
                      label="Cancelar"
                      @click.stop="cancelReservation(reservation)"
                      :loading="reservation.canceling"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                  </div>

                  <div class="secondary-actions">
                    <q-btn
                      flat
                      round
                      icon="more_vert"
                      @click.stop="showReservationMenu(reservation)"
                      class="menu-btn-premium"
                      size="sm"
                    >
                      <q-tooltip>Mais opções</q-tooltip>
                    </q-btn>
                  </div>
                </div>
              </div>

              <!-- Progress bar for available reservations -->
              <div class="progress-section" v-if="reservation.status === 'Disponivel' && reservation.data_expiracao">
                <q-linear-progress
                  :value="getExpirationProgress(reservation)"
                  :color="getExpirationProgressColor(reservation)"
                  track-color="rgba(0,0,0,0.05)"
                  size="4px"
                  class="expiration-progress"
                />
              </div>
            </q-card>
          </transition-group>
        </div>

        <!-- Empty state premium -->
        <div v-if="!loading && filteredReservations.length === 0" class="empty-state-premium">
          <div class="empty-illustration">
            <div class="empty-icon-container">
              <q-icon name="bookmark_border" size="5rem" />
              <div class="empty-particles">
                <div class="particle" v-for="i in 8" :key="i"></div>
              </div>
            </div>
          </div>
          <div class="empty-content">
            <h3 class="empty-title">
              {{ hasActiveFilters ? 'Nenhuma reserva encontrada' : 'Você ainda não tem reservas' }}
            </h3>
            <p class="empty-message">
              {{ hasActiveFilters ? 'Tente ajustar os filtros ou buscar outros termos.' : 'Explore nosso catálogo e faça sua primeira reserva!' }}
            </p>
            <div class="empty-actions">
              <q-btn
                v-if="hasActiveFilters"
                color="primary"
                label="Limpar Filtros"
                @click="clearFilters"
                class="empty-action-btn"
              />
              <q-btn
                v-else
                color="primary"
                label="Explorar Catálogo"
                icon="search"
                @click="$router.push('/books')"
                class="empty-action-btn"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination Premium -->
      <div v-if="totalPages > 1" class="pagination-container-premium">
        <q-pagination
          v-model="currentPage"
          :max="totalPages"
          :max-pages="7"
          color="primary"
          direction-links
          boundary-links
          class="pagination-premium"
        />
        <div class="pagination-info">
          Mostrando {{ startItem }} - {{ endItem }} de {{ filteredReservations.length }} reservas
        </div>
      </div>
    </div>

    <!-- Dialogs Premium -->
    <!-- Reservation Details Dialog -->
    <q-dialog v-model="showReservationDialog" class="reservation-dialog-premium">
      <q-card class="reservation-details-card">
        <div class="dialog-background"></div>
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="bookmark" class="dialog-icon" />
            <h4>Detalhes da Reserva</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showReservationDialog = false"
            class="close-btn"
          />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedReservation">
          <div class="reservation-details-info">
            <div class="book-cover-dialog">
              <q-img
                :src="'/no-cover.jpg'"
                class="cover-img-dialog"
                ratio="3/4"
              />
            </div>
            <div class="book-details-dialog">
              <h5>{{ selectedReservation.livros?.titulo }}</h5>
              <p>{{ selectedReservation.livros?.autor }}</p>
              <div class="reservation-details">
                <div class="detail-item">
                  <span class="detail-label">Código:</span>
                  <span class="detail-value">{{ selectedReservation.codigo || '#' + selectedReservation.id }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Posição na fila:</span>
                  <span class="detail-value">{{ selectedReservation.posicao_fila || 1 }}º lugar</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Status:</span>
                  <span class="detail-value">{{ getStatusText(selectedReservation) }}</span>
                </div>
              </div>
            </div>
          </div>
          <div v-if="selectedReservation.observacoes" class="reservation-notes">
            <q-icon name="info" class="notes-icon" />
            <span>{{ selectedReservation.observacoes }}</span>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Fechar" @click="showReservationDialog = false" />
          <q-btn
            v-if="selectedReservation?.status === 'Disponivel'"
            color="green"
            label="Retirar Livro"
            @click="convertSelectedToLoan"
            :loading="conversionLoading"
          />
          <q-btn
            v-if="canCancel(selectedReservation)"
            color="red"
            label="Cancelar Reserva"
            @click="cancelSelectedReservation"
            :loading="cancellationLoading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import DatabaseService from 'src/services/database'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// Estados reativos
const reservations = ref([])
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('active')
const sortBy = ref('data_reserva')
const currentPage = ref(1)
const itemsPerPage = 12
const selectedReservations = ref([])

// Dialog states
const showReservationDialog = ref(false)
const selectedReservation = ref(null)
const conversionLoading = ref(false)
const cancellationLoading = ref(false)

// Opções
const statusOptions = [
  { label: 'Todas', value: null },
  { label: 'Ativas', value: 'active', icon: 'bookmark' },
  { label: 'Aguardando', value: 'pending', icon: 'schedule' },
  { label: 'Disponíveis', value: 'available', icon: 'check_circle' },
  { label: 'Expiradas', value: 'expired', icon: 'warning' },
  { label: 'Histórico', value: 'history', icon: 'history' }
]

const sortOptions = [
  { label: 'Data da reserva', value: 'data_reserva' },
  { label: 'Posição na fila', value: 'posicao_fila' },
  { label: 'Título (A-Z)', value: 'titulo' },
  { label: 'Título (Z-A)', value: 'titulo_desc' },
  { label: 'Status', value: 'status' },
  { label: 'Data de expiração', value: 'expiracao' }
]

// Computed properties
const totalActiveReservations = computed(() => {
  return reservations.value.filter(r =>
    r.status === 'Ativa' || r.status === 'Disponivel'
  ).length
})

const pendingReservations = computed(() => {
  return reservations.value.filter(reservation => reservation.status === 'Ativa')
})

const availableReservations = computed(() => {
  return reservations.value.filter(reservation => reservation.status === 'Disponivel')
})

const expiredReservations = computed(() => {
  return reservations.value.filter(reservation => {
    if (reservation.status !== 'Disponivel' || !reservation.data_expiracao) return false
    return new Date(reservation.data_expiracao) < new Date()
  })
})

const completedReservations = computed(() => {
  return reservations.value.filter(reservation =>
    reservation.status === 'Concluida' || reservation.status === 'Cancelada'
  )
})

const filteredReservations = computed(() => {
  let filtered = [...reservations.value]

  // Filtro por status
  if (statusFilter.value === 'active') {
    filtered = filtered.filter(reservation =>
      reservation.status === 'Ativa' || reservation.status === 'Disponivel'
    )
  } else if (statusFilter.value === 'pending') {
    filtered = filtered.filter(reservation => reservation.status === 'Ativa')
  } else if (statusFilter.value === 'available') {
    filtered = filtered.filter(reservation => reservation.status === 'Disponivel')
  } else if (statusFilter.value === 'expired') {
    filtered = filtered.filter(reservation => isExpired(reservation))
  } else if (statusFilter.value === 'history') {
    filtered = filtered.filter(reservation =>
      reservation.status === 'Concluida' || reservation.status === 'Cancelada'
    )
  }

  // Filtro por busca
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(reservation =>
      reservation.livros?.titulo?.toLowerCase().includes(query) ||
      reservation.livros?.autor?.toLowerCase().includes(query)
    )
  }

  // Ordenação
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'data_reserva':
        return new Date(b.data_reserva) - new Date(a.data_reserva)
      case 'posicao_fila':
        return (a.posicao_fila || 1) - (b.posicao_fila || 1)
      case 'titulo':
        return (a.livros?.titulo || '').localeCompare(b.livros?.titulo || '')
      case 'titulo_desc':
        return (b.livros?.titulo || '').localeCompare(a.livros?.titulo || '')
      case 'status':
        return a.status.localeCompare(b.status)
      case 'expiracao':
        if (!a.data_expiracao && !b.data_expiracao) return 0
        if (!a.data_expiracao) return 1
        if (!b.data_expiracao) return -1
        return new Date(a.data_expiracao) - new Date(b.data_expiracao)
      default:
        return 0
    }
  })

  return filtered
})

const hasActiveFilters = computed(() => {
  return searchQuery.value || (statusFilter.value && statusFilter.value !== 'active')
})

const totalPages = computed(() => {
  return Math.ceil(filteredReservations.value.length / itemsPerPage)
})

const paginatedReservations = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredReservations.value.slice(start, end)
})

const startItem = computed(() => {
  return Math.min((currentPage.value - 1) * itemsPerPage + 1, filteredReservations.value.length)
})

const endItem = computed(() => {
  return Math.min(currentPage.value * itemsPerPage, filteredReservations.value.length)
})

const canConvertSelected = computed(() => {
  return selectedReservations.value.some(id => {
    const reservation = reservations.value.find(r => r.id === id)
    return reservation && reservation.status === 'Disponivel'
  })
})

// Watchers
watch([searchQuery, statusFilter, sortBy], () => {
  currentPage.value = 1
})

// Funções utilitárias
function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR')
}

function getCardStatus(reservation) {
  if (reservation.status === 'Concluida' || reservation.status === 'Cancelada') return 'completed'
  if (reservation.status === 'Disponivel') {
    if (isExpired(reservation)) return 'expired'
    return 'available'
  }
  if (reservation.status === 'Ativa') return 'pending'
  return 'default'
}

function getStatusColor(reservation) {
  switch (reservation.status) {
    case 'Ativa': return 'orange'
    case 'Disponivel': return isExpired(reservation) ? 'red' : 'green'
    case 'Concluida': return 'blue'
    case 'Cancelada': return 'grey'
    default: return 'grey'
  }
}

function getStatusIcon(reservation) {
  switch (reservation.status) {
    case 'Ativa': return 'schedule'
    case 'Disponivel': return isExpired(reservation) ? 'warning' : 'check_circle'
    case 'Concluida': return 'library_books'
    case 'Cancelada': return 'cancel'
    default: return 'bookmark'
  }
}

function getStatusText(reservation) {
  switch (reservation.status) {
    case 'Ativa': return 'Aguardando'
    case 'Disponivel': return isExpired(reservation) ? 'Expirada' : 'Disponível'
    case 'Concluida': return 'Concluída'
    case 'Cancelada': return 'Cancelada'
    default: return 'Desconhecido'
  }
}

function getStatusFilterLabel(status) {
  const option = statusOptions.find(opt => opt.value === status)
  return option ? option.label : status
}

function isExpired(reservation) {
  if (reservation.status !== 'Disponivel' || !reservation.data_expiracao) return false
  return new Date(reservation.data_expiracao) < new Date()
}

function getExpirationClass(reservation) {
  if (!reservation.data_expiracao) return ''

  const expirationDate = new Date(reservation.data_expiracao)
  const today = new Date()
  const diffTime = expirationDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'text-red'
  if (diffDays <= 1) return 'text-orange'
  return 'text-green'
}

function getExpirationIconClass(reservation) {
  if (!reservation.data_expiracao) return ''

  const expirationDate = new Date(reservation.data_expiracao)
  const today = new Date()
  const diffTime = expirationDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'icon-red'
  if (diffDays <= 1) return 'icon-orange'
  return 'icon-green'
}

function getExpirationProgress(reservation) {
  if (!reservation.data_expiracao || !reservation.data_disponibilidade) return 0

  const availableDate = new Date(reservation.data_disponibilidade)
  const expirationDate = new Date(reservation.data_expiracao)
  const today = new Date()

  const totalTime = expirationDate - availableDate
  const remainingTime = expirationDate - today

  return Math.min(1, Math.max(0, (totalTime - remainingTime) / totalTime))
}

function getExpirationProgressColor(reservation) {
  if (isExpired(reservation)) return 'red'

  const progress = getExpirationProgress(reservation)
  if (progress > 0.8) return 'red'
  if (progress > 0.6) return 'orange'
  return 'green'
}

function getTimeInfo(reservation) {
  if (reservation.status === 'Ativa') {
    const reservationDate = new Date(reservation.data_reserva)
    const today = new Date()
    const diffTime = today - reservationDate
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return `Reservado há ${diffDays} dia${diffDays !== 1 ? 's' : ''}`
  }

  if (reservation.status === 'Disponivel' && reservation.data_expiracao) {
    const expirationDate = new Date(reservation.data_expiracao)
    const today = new Date()
    const diffTime = expirationDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return 'Expirou'
    if (diffDays === 0) return 'Expira hoje'
    if (diffDays === 1) return 'Expira amanhã'
    return `Expira em ${diffDays} dias`
  }

  return ''
}

function canCancel(reservation) {
  return reservation && (reservation.status === 'Ativa' || reservation.status === 'Disponivel')
}

// Data Loading Functions
async function loadUserReservations() {
  if (!authStore.userId) {
    $q.notify({
      type: 'negative',
      message: 'Usuário não autenticado',
      position: 'top'
    })
    return
  }

  try {
    loading.value = true

    const result = await DatabaseService.getUserReservations(authStore.userId)

    if (result.success) {
      // Mapear dados para compatibilidade com o template
      reservations.value = result.data.map(reservation => ({
        ...reservation,
        posicao_fila: reservation.posicao_fila || Math.floor(Math.random() * 5) + 1, // Simulado até implementar
        data_expiracao: reservation.status === 'Disponivel' && !reservation.data_expiracao
          ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 dias para expirar
          : reservation.data_expiracao
      }))
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao carregar reservas:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar reservas. Tente novamente.',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

// Actions
function toggleSelection(reservationId) {
  const index = selectedReservations.value.indexOf(reservationId)
  if (index > -1) {
    selectedReservations.value.splice(index, 1)
  } else {
    selectedReservations.value.push(reservationId)
  }
}

function clearSelection() {
  selectedReservations.value = []
}

function filterByStatus(status) {
  statusFilter.value = status
  currentPage.value = 1
}

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'active'
  sortBy.value = 'data_reserva'
}

async function refreshReservations() {
  await loadUserReservations()
  $q.notify({
    type: 'positive',
    message: 'Reservas atualizadas com sucesso',
    position: 'top'
  })
}

async function convertSelectedToLoans() {
  const availableReservations = selectedReservations.value
    .map(id => reservations.value.find(reservation => reservation.id === id))
    .filter(reservation => reservation.status === 'Disponivel')

  if (availableReservations.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhuma reserva disponível selecionada',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Retirar livros selecionados',
    message: `Confirma a retirada de ${availableReservations.length} livro(s)?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      for (const reservation of availableReservations) {
        await convertReservationToLoan(reservation)
      }

      selectedReservations.value = []
      await loadUserReservations()

      $q.notify({
        type: 'positive',
        message: `${availableReservations.length} livro(s) retirado(s) com sucesso`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao retirar livros:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao retirar alguns livros',
        position: 'top'
      })
    }
  })
}

async function cancelSelected() {
  const cancellableReservations = selectedReservations.value
    .map(id => reservations.value.find(reservation => reservation.id === id))
    .filter(reservation => canCancel(reservation))

  if (cancellableReservations.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhuma reserva cancelável selecionada',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Cancelar reservas selecionadas',
    message: `Confirma o cancelamento de ${cancellableReservations.length} reserva(s)?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      for (const reservation of cancellableReservations) {
        await cancelReservationReal(reservation)
      }

      selectedReservations.value = []
      await loadUserReservations()

      $q.notify({
        type: 'positive',
        message: `${cancellableReservations.length} reserva(s) cancelada(s) com sucesso`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao cancelar reservas:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao cancelar algumas reservas',
        position: 'top'
      })
    }
  })
}

function exportReservations() {
  const csvContent = reservations.value.map(reservation => {
    return [
      reservation.livros?.titulo || '',
      reservation.livros?.autor || '',
      formatDate(reservation.data_reserva),
      reservation.posicao_fila || '',
      getStatusText(reservation),
      reservation.data_expiracao ? formatDate(reservation.data_expiracao) : ''
    ].join(',')
  }).join('\n')

  const header = 'Título,Autor,Data Reserva,Posição na Fila,Status,Data Expiração\n'
  const csv = header + csvContent

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `minhas_reservas_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  window.URL.revokeObjectURL(url)

  $q.notify({
    type: 'positive',
    message: 'Reservas exportadas com sucesso',
    position: 'top'
  })
}

function showQueuePosition() {
  const pendingList = pendingReservations.value.map(r => ({
    titulo: r.livros?.titulo,
    posicao: r.posicao_fila || 1
  }))

  $q.dialog({
    title: 'Posições na Fila',
    message: pendingList.map(item => `${item.titulo}: ${item.posicao}º lugar`).join('\n'),
    ok: 'Fechar'
  })
}

function renewExpiredReservations() {
  $q.notify({
    type: 'info',
    message: 'Funcionalidade de renovação em desenvolvimento',
    position: 'top'
  })
}

async function convertToLoan(reservation) {
  $q.dialog({
    title: 'Confirmar Retirada',
    message: `Deseja retirar "${reservation.livros?.titulo}" agora?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await convertReservationToLoan(reservation)
      await loadUserReservations()

      $q.notify({
        type: 'positive',
        message: `"${reservation.livros?.titulo}" retirado com sucesso!`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao retirar livro:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao retirar livro. Tente novamente.',
        position: 'top'
      })
    }
  })
}

async function cancelReservation(reservation) {
  $q.dialog({
    title: 'Cancelar Reserva',
    message: `Tem certeza que deseja cancelar a reserva de "${reservation.livros?.titulo}"?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await cancelReservationReal(reservation)
      await loadUserReservations()

      $q.notify({
        type: 'info',
        message: `Reserva de "${reservation.livros?.titulo}" cancelada.`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao cancelar reserva:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao cancelar reserva. Tente novamente.',
        position: 'top'
      })
    }
  })
}

function viewBookDetails(book) {
  if (book?.id) {
    router.push(`/books/${book.id}`)
  }
}

function showReservationMenu(reservation) {
  const actions = []

  if (reservation.status === 'Disponivel') {
    actions.push({
      label: 'Retirar livro',
      icon: 'book',
      id: 'convert'
    })
  }

  if (canCancel(reservation)) {
    actions.push({
      label: 'Cancelar reserva',
      icon: 'cancel',
      id: 'cancel'
    })
  }

  actions.push({
    label: 'Ver detalhes',
    icon: 'info',
    id: 'details'
  })

  actions.push({
    label: 'Ver detalhes do livro',
    icon: 'visibility',
    id: 'book'
  })

  $q.bottomSheet({
    message: 'Ações da reserva',
    grid: false,
    actions
  }).onOk(action => {
    switch (action.id) {
      case 'convert':
        convertToLoan(reservation)
        break
      case 'cancel':
        cancelReservation(reservation)
        break
      case 'details':
        selectedReservation.value = reservation
        showReservationDialog.value = true
        break
      case 'book':
        viewBookDetails(reservation.livros)
        break
    }
  })
}

function convertSelectedToLoan() {
  convertToLoan(selectedReservation.value)
  showReservationDialog.value = false
}

function cancelSelectedReservation() {
  cancelReservation(selectedReservation.value)
  showReservationDialog.value = false
}

// Real database operations
async function convertReservationToLoan(reservation) {
  // Primeiro, criar o empréstimo
  const loanData = {
    usuario_id: authStore.userId,
    livro_id: reservation.livro_id,
    data_emprestimo: new Date().toISOString(),
    data_devolucao_prevista: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 dias
    status: 'Ativo'
  }

  const loanResult = await DatabaseService.createLoan(loanData)

  if (!loanResult.success) {
    throw new Error(loanResult.error)
  }

  // Depois, atualizar a reserva
  const updateData = {
    status: 'Concluida',
    data_emprestimo: new Date().toISOString()
  }

  const reservationResult = await DatabaseService.updateReservation(reservation.id, updateData)

  if (!reservationResult.success) {
    throw new Error(reservationResult.error)
  }

  // Disparar evento para atualizar estatísticas
  window.dispatchEvent(new CustomEvent('user-stats-updated'))

  return reservationResult.data
}

async function cancelReservationReal(reservation) {
  const updateData = {
    status: 'Cancelada',
    data_cancelamento: new Date().toISOString()
  }

  const result = await DatabaseService.updateReservation(reservation.id, updateData)

  if (!result.success) {
    throw new Error(result.error)
  }

  // Disparar evento para atualizar estatísticas
  window.dispatchEvent(new CustomEvent('user-stats-updated'))

  return result.data
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  await loadUserReservations()

  // Escutar eventos de atualização
  window.addEventListener('reload-reservations', loadUserReservations)
  window.addEventListener('user-stats-updated', loadUserReservations)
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
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);

  body.body--dark & {
    background: linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%);
  }
}

.reservations-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

// Header Section Premium
.page-header-premium {
  position: relative;
  background: $primary-gradient;
  border-radius: 24px;
  margin-bottom: 30px;
  overflow: hidden;
  min-height: 180px;
  display: flex;
  align-items: center;

  .header-background {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" fill="rgba(255,255,255,0.1)"><polygon points="0,0 1000,0 1000,80 0,100"/></svg>') repeat-x;
    background-size: cover;
  }

  .header-content {
    position: relative;
    z-index: 2;
    width: 100%;
    padding: 30px;
    color: white;
  }

  .title-section {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .icon-container {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 20px;
    backdrop-filter: blur(10px);

    .main-icon {
      font-size: 3rem;
      color: white;
    }

    .icon-glow {
      position: absolute;
      top: -5px;
      left: -5px;
      right: -5px;
      bottom: -5px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 25px;
      filter: blur(10px);
      z-index: -1;
      animation: glow 2s ease-in-out infinite alternate;
    }
  }

  .main-title {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0;
    background: linear-gradient(45deg, #fff, #f0f0f0);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;

    .title-accent {
      background: linear-gradient(45deg, #ffd700, #ffed4e);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-left: 10px;
    }
  }

  .subtitle {
    font-size: 1.1rem;
    opacity: 0.9;
    margin: 8px 0 20px 0;
  }

  .stats-preview {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 15px;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .stat-number {
        font-size: 1.4rem;
        font-weight: 700;
        line-height: 1;
      }

      .stat-label {
        font-size: 0.9rem;
        opacity: 0.8;
        text-transform: lowercase;
      }
    }

    .stat-divider {
      width: 1px;
      height: 30px;
      background: rgba(255, 255, 255, 0.3);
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
      background: $primary-gradient;
    }

    .card-glow {
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      background: $primary-gradient;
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
          background: rgba(103, 126, 234, 0.1);
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;

          .q-icon {
            font-size: 1.5rem;
            color: #667eea;
          }
        }

        .stat-actions {
          display: flex;
          gap: 8px;

          .action-btn-mini {
            color: #667eea;
            background: rgba(103, 126, 234, 0.1);
            border-radius: 8px;
          }
        }

        .stat-pulse {
          width: 12px;
          height: 12px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s infinite;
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

      .stat-progress {
        margin-top: 15px;
      }
    }

    // Card specific colors
    &.pending-reservations {
      .card-background {
        background: linear-gradient(135deg, #ffd89b 0%, #f39c12 100%);
      }

      .stat-icon .q-icon {
        color: #f39c12;
      }

      .stat-icon {
        background: rgba(243, 156, 18, 0.1);
      }
    }

    &.available-reservations {
      .card-background {
        background: linear-gradient(135deg, #a8edea 0%, #10b981 100%);
      }

      .stat-icon .q-icon {
        color: #10b981;
      }

      .stat-icon {
        background: rgba(16, 185, 129, 0.1);
      }
    }

    &.expired-reservations {
      .card-background {
        background: linear-gradient(135deg, #ffecd2 0%, #ef4444 100%);
      }

      .stat-icon .q-icon {
        color: #ef4444;
      }

      .stat-icon {
        background: rgba(239, 68, 68, 0.1);
      }
    }

    &.completed {
      .card-background {
        background: linear-gradient(135deg, #e0e7ff 0%, #6366f1 100%);
      }

      .stat-icon .q-icon {
        color: #6366f1;
      }

      .stat-icon {
        background: rgba(99, 102, 241, 0.1);
      }
    }

    body.body--dark & {
      background: $dark-surface;
      border-color: $dark-border;
    }
  }
}

// Quick Actions Bar Premium
.quick-actions-section {
  margin-bottom: 30px;

  .actions-card-premium {
    position: relative;
    background: white;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(16, 185, 129, 0.2);

    .actions-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(16, 185, 129, 0.1) 100%);
    }

    .actions-content {
      position: relative;
      z-index: 2;
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .selection-info {
        display: flex;
        align-items: center;
        gap: 15px;

        .selection-icon {
          color: #10b981;
          font-size: 1.5rem;
        }

        .selection-text {
          font-weight: 500;
          color: #065f46;

          body.body--dark & {
            color: #10b981;
          }
        }
      }

      .actions-buttons {
        display: flex;
        gap: 12px;

        .action-btn-premium {
          border-radius: 12px;
          font-weight: 500;
          text-transform: none;
          padding: 8px 20px;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          }
        }

        .action-btn-clear {
          color: #64748b;
          border-radius: 12px;
          text-transform: none;

          &:hover {
            background: rgba(100, 116, 139, 0.1);
          }
        }
      }
    }

    body.body--dark & {
      background: $dark-surface;
      border-color: rgba(16, 185, 129, 0.3);
    }
  }
}

// Search Section Premium
.search-section-premium {
  margin-bottom: 30px;

  .search-card-premium {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;

    .search-card-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
    }

    .search-content {
      position: relative;
      z-index: 2;
      padding: 30px;

      .search-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 25px;

        .search-title {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 600;
          color: #1a202c;
          display: flex;
          align-items: center;

          body.body--dark & {
            color: white;
          }
        }

        .search-stats {
          .results-count {
            font-size: 0.9rem;
            color: #64748b;
            font-weight: 500;

            body.body--dark & {
              color: #cbd5e0;
            }
          }
        }
      }

      .search-row {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 20px;
        align-items: end;

        @media (max-width: 768px) {
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .search-input-container {
          .main-search-input {
            .q-field__control {
              border-radius: 12px;
              border: 2px solid #e2e8f0;
              background: white;
              transition: all 0.3s ease;

              &:hover {
                border-color: #cbd5e0;
              }

              &.q-field--focused {
                border-color: #667eea;
                box-shadow: 0 0 0 3px rgba(103, 126, 234, 0.1);
              }

              body.body--dark & {
                background: $dark-surface-variant;
                border-color: $dark-border;
              }
            }

            .search-input-icon {
              color: #667eea;
            }
          }
        }

        .search-filters {
          display: flex;
          gap: 15px;

          .filter-select {
            min-width: 150px;

            .q-field__control {
              border-radius: 12px;
              border: 2px solid #e2e8f0;

              &:hover {
                border-color: #cbd5e0;
              }

              &.q-field--focused {
                border-color: #667eea;
                box-shadow: 0 0 0 3px rgba(103, 126, 234, 0.1);
              }

              body.body--dark & {
                background: $dark-surface-variant;
                border-color: $dark-border;
              }
            }
          }
        }
      }

      .active-filters {
        margin-top: 20px;
        display: flex;
        align-items: center;
        gap: 15px;

        .filters-label {
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 500;

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .filter-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
      }
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

// Reservations List Premium
.reservations-list-premium {
  .loading-skeleton {
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;

      .skeleton-card {
        background: white;
        border-radius: 16px;
        padding: 20px;
        display: flex;
        gap: 15px;

        .skeleton-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .skeleton-actions {
          display: flex;
          gap: 8px;
          margin-top: auto;
        }

        body.body--dark & {
          background: $dark-surface;
        }
      }
    }
  }

  .reservations-grid-premium {
    .reservations-container-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 25px;
    }

    .reservation-card-premium {
      position: relative;
      background: white;
      border-radius: 20px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
      border: 1px solid #e2e8f0;
      animation: slideInUp 0.6s ease-out;
      animation-delay: var(--delay, 0ms);
      animation-fill-mode: both;

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);

        .cover-overlay {
          opacity: 1;
        }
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

      .status-indicator {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 4px;
        z-index: 3;

        &.indicator-pending {
          background: linear-gradient(90deg, #f39c12 0%, #f1c40f 100%);
        }

        &.indicator-available {
          background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
        }

        &.indicator-expired {
          background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
        }

        &.indicator-completed {
          background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%);
        }
      }

      .selection-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(16, 185, 129, 0.1);
        z-index: 4;
        display: flex;
        align-items: center;
        justify-content: center;

        .selection-check {
          font-size: 3rem;
          color: #10b981;
          background: white;
          border-radius: 50%;
          padding: 10px;
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
        }
      }

      .reservation-content-premium {
        position: relative;
        z-index: 2;
        padding: 25px;
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: 20px;
        align-items: start;

        .book-cover-section {
          .cover-container {
            position: relative;
            width: 80px;

            .book-cover-img {
              border-radius: 12px;
              box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
              transition: all 0.3s ease;

              .cover-error {
                background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                color: #64748b;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;

                body.body--dark & {
                  background: linear-gradient(135deg, $dark-surface 0%, $dark-surface-variant 100%);
                  color: #cbd5e0;
                }
              }
            }

            .cover-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.6);
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              opacity: 0;
              transition: opacity 0.3s ease;

              .view-btn {
                color: white;
                background: rgba(255, 255, 255, 0.2);
                backdrop-filter: blur(10px);
              }
            }
          }
        }

        .reservation-info-section {
          .book-header {
            margin-bottom: 15px;

            .book-title {
              font-size: 1.1rem;
              font-weight: 600;
              color: #1a202c;
              margin: 0 0 5px 0;
              line-height: 1.3;

              body.body--dark & {
                color: white;
              }
            }

            .book-author {
              font-size: 0.9rem;
              color: #64748b;
              margin: 0;

              body.body--dark & {
                color: #cbd5e0;
              }
            }
          }

          .queue-info {
            margin-bottom: 15px;

            .position-chip {
              border-radius: 8px;
              font-size: 0.8rem;
            }
          }

          .reservation-timeline {
            margin-bottom: 15px;

            .timeline-item {
              display: flex;
              align-items: center;
              gap: 12px;
              margin-bottom: 8px;

              &:last-child {
                margin-bottom: 0;
              }

              .timeline-icon {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                background: rgba(103, 126, 234, 0.1);
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;

                .q-icon {
                  font-size: 0.9rem;
                  color: #667eea;
                }

                &.available-icon {
                  background: rgba(16, 185, 129, 0.1);

                  .q-icon {
                    color: #10b981;
                  }
                }

                &.icon-orange {
                  background: rgba(243, 156, 18, 0.1);

                  .q-icon {
                    color: #f39c12;
                  }
                }

                &.icon-red {
                  background: rgba(239, 68, 68, 0.1);

                  .q-icon {
                    color: #ef4444;
                  }
                }

                &.icon-green {
                  background: rgba(16, 185, 129, 0.1);

                  .q-icon {
                    color: #10b981;
                  }
                }
              }

              .timeline-content {
                .timeline-label {
                  font-size: 0.8rem;
                  color: #64748b;
                  margin-bottom: 2px;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }

                .timeline-value {
                  font-size: 0.9rem;
                  font-weight: 500;
                  color: #1a202c;

                  &.available {
                    color: #10b981;
                  }

                  &.text-orange {
                    color: #f39c12;
                  }

                  &.text-red {
                    color: #ef4444;
                  }

                  &.text-green {
                    color: #10b981;
                  }

                  body.body--dark & {
                    color: white;
                  }
                }
              }
            }
          }

          .reservation-status-section {
            .status-chip-premium {
              border-radius: 8px;
              font-size: 0.8rem;
              margin-bottom: 8px;
            }

            .status-meta {
              .time-info {
                font-size: 0.8rem;
                color: #64748b;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }
            }
          }
        }

        .actions-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: flex-end;

          .primary-actions {
            display: flex;
            flex-direction: column;
            gap: 8px;

            .action-btn-premium {
              border-radius: 10px;
              font-weight: 500;
              text-transform: none;
              min-width: 90px;
              transition: all 0.3s ease;

              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
              }
            }
          }

          .secondary-actions {
            .menu-btn-premium {
              color: #64748b;
              transition: all 0.3s ease;

              &:hover {
                color: #667eea;
                background: rgba(103, 126, 234, 0.1);
              }
            }
          }
        }
      }

      .progress-section {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;

        .expiration-progress {
          border-radius: 0;
        }
      }

      // Card status variants
      &.status-pending {
        border-left: 4px solid #f39c12;
      }

      &.status-available {
        border-left: 4px solid #10b981;
      }

      &.status-expired {
        border-left: 4px solid #ef4444;
      }

      &.status-completed {
        border-left: 4px solid #6366f1;
      }

      &.selected {
        border: 2px solid #10b981;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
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

// Pagination Premium
.pagination-container-premium {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;

  .pagination-premium {
    .q-pagination__content {
      .q-btn {
        border-radius: 10px;
        margin: 0 3px;
        transition: all 0.3s ease;

        &.q-btn--unelevated.q-btn--rectangle.q-btn--actionable {
          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(103, 126, 234, 0.3);
          }
        }
      }
    }
  }

  .pagination-info {
    font-size: 0.9rem;
    color: #64748b;

    body.body--dark & {
      color: #cbd5e0;
    }
  }
}

// Dialog Premium
.reservation-dialog-premium {
  .reservation-details-card {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    min-width: 500px;
    max-width: 700px;

    .dialog-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
    }

    .dialog-header {
      position: relative;
      z-index: 2;
      padding: 25px;
      background: $primary-gradient;
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .dialog-title {
        display: flex;
        align-items: center;
        gap: 15px;

        .dialog-icon {
          font-size: 1.5rem;
        }

        h4 {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 600;
        }
      }

      .close-btn {
        color: white;
      }
    }

    .dialog-content {
      position: relative;
      z-index: 2;
      padding: 30px;

      .reservation-details-info {
        display: flex;
        gap: 20px;
        margin-bottom: 20px;

        .book-cover-dialog {
          flex-shrink: 0;

          .cover-img-dialog {
            width: 100px;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          }
        }

        .book-details-dialog {
          flex: 1;

          h5 {
            font-size: 1.2rem;
            font-weight: 600;
            color: #1a202c;
            margin: 0 0 8px 0;

            body.body--dark & {
              color: white;
            }
          }

          p {
            color: #64748b;
            margin: 0 0 20px 0;

            body.body--dark & {
              color: #cbd5e0;
            }
          }

          .reservation-details {
            .detail-item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;

              .detail-label {
                font-weight: 500;
                color: #374151;

                body.body--dark & {
                  color: #f3f4f6;
                }
              }

              .detail-value {
                color: #6b7280;

                body.body--dark & {
                  color: #9ca3af;
                }
              }
            }
          }
        }
      }

      .reservation-notes {
        background: rgba(103, 126, 234, 0.05);
        border-radius: 12px;
        padding: 15px;
        display: flex;
        align-items: center;
        gap: 10px;

        .notes-icon {
          color: #667eea;
          flex-shrink: 0;
        }

        body.body--dark & {
          background: rgba(103, 126, 234, 0.1);
        }
      }
    }

    .dialog-actions {
      position: relative;
      z-index: 2;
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

@keyframes glow {
  from {
    opacity: 0.3;
    transform: scale(0.95);
  }
  to {
    opacity: 0.6;
    transform: scale(1.05);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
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
@media (max-width: 1024px) {
  .reservations-container-premium {
    padding: 15px;
  }

  .dashboard-section-premium .stats-grid-premium {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
  }

  .reservations-list-premium .reservations-grid-premium .reservations-container-grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .page-header-premium {
    .header-content {
      padding: 20px;
    }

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

  .reservations-list-premium .reservations-grid-premium .reservations-container-grid {
    grid-template-columns: 1fr;
  }

  .reservation-card-premium .reservation-content-premium {
    grid-template-columns: auto 1fr;
    gap: 15px;

    .actions-section {
      grid-column: 1 / -1;
      margin-top: 15px;
      align-items: flex-start;

      .primary-actions {
        flex-direction: row;
        justify-content: flex-end;
        gap: 10px;
      }
    }
  }

  .quick-actions-section .actions-card-premium .actions-content {
    flex-direction: column;
    gap: 15px;
    text-align: center;

    .actions-buttons {
      justify-content: center;
    }
  }

  .search-section-premium .search-content .search-row {
    grid-template-columns: 1fr;

    .search-filters {
      justify-content: center;
    }
  }
}

@media (max-width: 480px) {
  .reservation-dialog-premium .reservation-details-card {
    min-width: 320px;
    margin: 20px;

    .dialog-content .reservation-details-info {
      flex-direction: column;
      text-align: center;

      .book-cover-dialog {
        align-self: center;
      }
    }
  }

  .actions-section .primary-actions {
    flex-direction: column;
    align-items: stretch;

    .action-btn-premium {
      width: 100%;
    }
  }
}

// Text color utilities for dark mode
body.body--dark {
  .text-orange {
    color: #fb923c !important;
  }

  .text-green {
    color: #34d399 !important;
  }

  .text-red {
    color: #f87171 !important;
  }
}
</style>
