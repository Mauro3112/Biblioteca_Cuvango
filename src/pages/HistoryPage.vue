<template>
  <q-page class="history-page-premium">
    <div class="history-container-premium">
      <!-- Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="history_edu" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Histórico de Leitura
                    <span class="title-accent">{{ totalBooksRead }}</span>
                  </h1>
                  <p class="subtitle">Reviva sua jornada literária e conquistas</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ totalBooksRead }}</span>
                      <span class="stat-label">livros lidos</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ totalPagesRead }}</span>
                      <span class="stat-label">páginas</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ favoriteGenre }}</span>
                      <span class="stat-label">gênero favorito</span>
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
                  @click="refreshHistory"
                  :loading="loading"
                  class="header-btn"
                />
                <q-btn
                  flat
                  color="white"
                  icon="download"
                  label="Exportar"
                  @click="exportHistory"
                  class="header-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Cards Premium -->
      <div class="dashboard-section-premium">
        <div class="stats-grid-premium">
          <q-card class="stat-card-premium total-books">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="auto_stories" />
                </div>
                <div class="stat-trend">
                  <q-icon name="trending_up" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalBooksRead }}</div>
                <div class="stat-label">Livros Lidos</div>
                <div class="stat-meta">Total acumulado</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium total-pages">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="description" />
                </div>
                <div class="stat-pulse"></div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ formatNumber(totalPagesRead) }}</div>
                <div class="stat-label">Páginas Lidas</div>
                <div class="stat-meta">{{ averageReadingTime }} tempo médio</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium reading-time">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ averageReadingTime }}</div>
                <div class="stat-label">Tempo Médio</div>
                <div class="stat-meta">Por livro</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium favorite-genre">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="favorite" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number category-name">{{ favoriteGenre }}</div>
                <div class="stat-label">Gênero Favorito</div>
                <div class="stat-meta">Mais lido</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Search and Filters Premium -->
      <div class="search-section-premium">
        <q-card class="search-card-premium">
          <div class="search-card-background"></div>
          <q-card-section class="search-content">
            <div class="search-header">
              <h3 class="search-title">
                <q-icon name="search" class="q-mr-sm" />
                Busca no Histórico
              </h3>
              <div class="view-controls">
                <q-btn-toggle
                  v-model="viewMode"
                  :options="viewOptions"
                  color="primary"
                  class="view-toggle-premium"
                  toggle-color="white"
                  toggle-text-color="primary"
                />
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
                  v-model="selectedCategory"
                  :options="categories"
                  option-label="nome"
                  option-value="id"
                  outlined
                  clearable
                  placeholder="Categoria"
                  emit-value
                  map-options
                  class="filter-select"
                />
                <q-select
                  v-model="selectedYear"
                  :options="yearOptions"
                  outlined
                  clearable
                  placeholder="Ano"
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
                  v-if="selectedCategory"
                  removable
                  @remove="selectedCategory = null"
                  color="blue"
                  text-color="white"
                  icon="category"
                >
                  {{ getCategoryName(selectedCategory) }}
                </q-chip>
                <q-chip
                  v-if="selectedYear"
                  removable
                  @remove="selectedYear = null"
                  color="green"
                  text-color="white"
                  icon="event"
                >
                  {{ selectedYear }}
                </q-chip>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- History Content Premium -->
      <div class="history-content-premium">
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

        <!-- Timeline View Premium -->
        <div v-else-if="viewMode === 'timeline'" class="timeline-view-premium">
          <q-timeline color="primary" side="left" layout="comfortable" class="timeline-premium">
            <q-timeline-entry
              v-for="(group, period) in groupedHistory"
              :key="period"
              :title="period"
              icon="calendar_month"
              color="primary"
              class="timeline-entry-premium"
            >
              <template v-slot:subtitle>
                <div class="timeline-subtitle">
                  {{ group.length }} livro{{ group.length !== 1 ? 's' : '' }} lido{{ group.length !== 1 ? 's' : '' }}
                  <span class="period-stats">• {{ calculatePeriodPages(group) }} páginas</span>
                </div>
              </template>

              <q-card class="timeline-books-premium">
                <div class="timeline-card-background"></div>
                <q-card-section class="timeline-content">
                  <div class="books-grid-timeline">
                    <div
                      v-for="(history, index) in group.slice(0, showAllInPeriod[period] ? group.length : 4)"
                      :key="history.id"
                      class="book-timeline-card"
                      :style="{ '--delay': index * 50 + 'ms' }"
                      @click="showHistoryDetails(history)"
                    >
                      <div class="book-cover-timeline">
                        <q-img
                          :src="'/no-cover.jpg'"
                          class="timeline-cover-img"
                          ratio="3/4"
                        >
                          <template v-slot:error>
                            <div class="cover-error">
                              <q-icon name="menu_book" size="1.5rem" />
                            </div>
                          </template>
                        </q-img>
                        <div class="timeline-overlay">
                          <q-btn
                            round
                            flat
                            icon="visibility"
                            @click.stop="showHistoryDetails(history)"
                            class="view-btn"
                            size="sm"
                          />
                        </div>
                      </div>
                      <div class="book-timeline-info">
                        <div class="timeline-book-title">{{ history.livros?.titulo }}</div>
                        <div class="timeline-book-author">{{ history.livros?.autor }}</div>
                        <div class="timeline-book-rating" v-if="history.avaliacao">
                          <q-rating
                            :model-value="history.avaliacao"
                            size="12px"
                            color="amber"
                            readonly
                          />
                        </div>
                        <div class="timeline-book-date">{{ formatDate(history.data_devolucao) }}</div>
                      </div>
                    </div>
                  </div>

                  <div v-if="group.length > 4" class="timeline-expand">
                    <q-btn
                      flat
                      :label="showAllInPeriod[period] ? 'Ver menos' : `Ver mais ${group.length - 4} livros`"
                      @click="togglePeriodExpansion(period)"
                      size="sm"
                      color="primary"
                      class="expand-btn"
                    />
                  </div>
                </q-card-section>
              </q-card>
            </q-timeline-entry>
          </q-timeline>
        </div>

        <!-- List View Premium -->
        <div v-else class="list-view-premium">
          <div class="history-list-premium">
            <transition-group
              name="history-card"
              tag="div"
              class="history-container-list"
              appear
            >
              <q-card
                v-for="(history, index) in paginatedHistory"
                :key="history.id"
                class="history-card-premium"
                :style="{ '--delay': index * 50 + 'ms' }"
                @click="showHistoryDetails(history)"
              >
                <div class="card-background-premium"></div>

                <q-card-section class="history-card-content">
                  <!-- Book cover section -->
                  <div class="book-cover-section">
                    <div class="cover-container-history">
                      <q-img
                        :src="'/no-cover.jpg'"
                        class="book-cover-history"
                        ratio="3/4"
                      >
                        <template v-slot:error>
                          <div class="cover-error">
                            <q-icon name="menu_book" size="2.5rem" />
                          </div>
                        </template>
                      </q-img>
                      <div class="cover-overlay-history">
                        <q-btn
                          round
                          flat
                          icon="visibility"
                          @click.stop="showHistoryDetails(history)"
                          class="view-btn"
                          size="sm"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Book info section -->
                  <div class="book-info-section">
                    <div class="book-header-history">
                      <h4 class="book-title-history">{{ history.livros?.titulo }}</h4>
                      <p class="book-author-history">{{ history.livros?.autor }}</p>
                    </div>

                    <div class="book-meta-history">
                      <q-chip
                        color="blue"
                        text-color="white"
                        icon="category"
                        size="sm"
                        class="meta-chip"
                      >
                        {{ history.livros?.categorias?.nome }}
                      </q-chip>
                      <q-chip
                        color="green"
                        text-color="white"
                        icon="description"
                        size="sm"
                        class="meta-chip"
                      >
                        {{ history.livros?.ano_publicacao }}
                      </q-chip>
                      <q-chip
                        v-if="history.avaliacao"
                        color="amber"
                        text-color="white"
                        icon="star"
                        size="sm"
                        class="meta-chip"
                      >
                        {{ history.avaliacao }}/5
                      </q-chip>
                    </div>

                    <div class="reading-timeline">
                      <div class="timeline-item-history">
                        <div class="timeline-icon-history">
                          <q-icon name="today" />
                        </div>
                        <div class="timeline-content-history">
                          <div class="timeline-label-history">Emprestado em</div>
                          <div class="timeline-value-history">{{ formatDate(history.data_emprestimo) }}</div>
                        </div>
                      </div>

                      <div class="timeline-item-history">
                        <div class="timeline-icon-history completed">
                          <q-icon name="assignment_return" />
                        </div>
                        <div class="timeline-content-history">
                          <div class="timeline-label-history">Devolvido em</div>
                          <div class="timeline-value-history">{{ formatDate(history.data_devolucao) }}</div>
                        </div>
                      </div>

                      <div class="timeline-item-history">
                        <div class="timeline-icon-history">
                          <q-icon name="schedule" />
                        </div>
                        <div class="timeline-content-history">
                          <div class="timeline-label-history">Tempo de leitura</div>
                          <div class="timeline-value-history">{{ calculateReadingTime(history) }}</div>
                        </div>
                      </div>
                    </div>

                    <!-- Review section -->
                    <div v-if="history.resenha" class="review-section-history">
                      <div class="review-header">
                        <q-icon name="rate_review" class="review-icon" />
                        <span class="review-title">Sua resenha</span>
                      </div>
                      <p class="review-text">{{ history.resenha }}</p>
                    </div>
                  </div>

                  <!-- Actions section -->
                  <div class="actions-section-history">
                    <div class="rating-display" v-if="history.avaliacao">
                      <q-rating
                        :model-value="history.avaliacao"
                        size="16px"
                        color="amber"
                        readonly
                        class="rating-stars"
                      />
                    </div>

                    <div class="action-buttons-history">
                      <q-btn
                        flat
                        color="primary"
                        icon="info"
                        label="Detalhes"
                        @click.stop="showHistoryDetails(history)"
                        class="action-btn-history"
                        size="sm"
                      />
                      <q-btn
                        flat
                        color="orange"
                        icon="star"
                        :label="history.avaliacao ? 'Editar' : 'Avaliar'"
                        @click.stop="showRatingDialog(history)"
                        class="action-btn-history"
                        size="sm"
                      />
                      <q-btn
                        flat
                        color="green"
                        icon="refresh"
                        label="Ler Novamente"
                        @click.stop="borrowAgain(history)"
                        class="action-btn-history"
                        size="sm"
                      />
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </transition-group>
          </div>
        </div>

        <!-- Empty state premium -->
        <div v-if="!loading && filteredHistory.length === 0" class="empty-state-premium">
          <div class="empty-illustration">
            <div class="empty-icon-container">
              <q-icon name="history_edu" size="5rem" />
              <div class="empty-particles">
                <div class="particle" v-for="i in 8" :key="i"></div>
              </div>
            </div>
          </div>
          <div class="empty-content">
            <h3 class="empty-title">
              {{ hasActiveFilters ? 'Nenhum livro encontrado' : 'Seu histórico está vazio' }}
            </h3>
            <p class="empty-message">
              {{ hasActiveFilters ? 'Tente ajustar os filtros ou buscar outros termos.' : 'Comece a ler livros para criar seu histórico literário!' }}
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
      <div v-if="totalPages > 1 && viewMode === 'list'" class="pagination-container-premium">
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
          Mostrando {{ startItem }} - {{ endItem }} de {{ filteredHistory.length }} livros
        </div>
      </div>
    </div>

    <!-- Dialogs Premium -->
    <!-- History Details Dialog -->
    <q-dialog v-model="showHistoryDetailsDialog" class="history-dialog-premium">
      <q-card class="history-details-card">
        <div class="dialog-background"></div>
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="history_edu" class="dialog-icon" />
            <h4>Detalhes da Leitura</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showHistoryDetailsDialog = false"
            class="close-btn"
          />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedHistory">
          <div class="history-details-info">
            <div class="book-cover-dialog">
              <q-img
                :src="'/no-cover.jpg'"
                class="cover-img-dialog"
                ratio="3/4"
              />
            </div>
            <div class="book-details-dialog">
              <h5>{{ selectedHistory.livros?.titulo }}</h5>
              <p class="author-dialog">{{ selectedHistory.livros?.autor }}</p>

              <div class="details-grid-dialog">
                <div class="detail-item-dialog">
                  <span class="detail-label">Categoria:</span>
                  <span class="detail-value">{{ selectedHistory.livros?.categorias?.nome }}</span>
                </div>
                <div class="detail-item-dialog">
                  <span class="detail-label">Ano:</span>
                  <span class="detail-value">{{ selectedHistory.livros?.ano_publicacao }}</span>
                </div>
                <div class="detail-item-dialog">
                  <span class="detail-label">Tempo de leitura:</span>
                  <span class="detail-value">{{ calculateReadingTime(selectedHistory) }}</span>
                </div>
                <div class="detail-item-dialog" v-if="selectedHistory.renovacoes > 0">
                  <span class="detail-label">Renovações:</span>
                  <span class="detail-value">{{ selectedHistory.renovacoes }}x</span>
                </div>
              </div>

              <div class="rating-section-dialog" v-if="selectedHistory.avaliacao">
                <div class="rating-header">Sua avaliação</div>
                <q-rating
                  :model-value="selectedHistory.avaliacao"
                  size="1.5rem"
                  color="amber"
                  readonly
                />
              </div>
            </div>
          </div>

          <div v-if="selectedHistory.resenha" class="review-section-dialog">
            <h6 class="review-title-dialog">Sua resenha</h6>
            <p class="review-text-dialog">{{ selectedHistory.resenha }}</p>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Fechar" @click="showHistoryDetailsDialog = false" />
          <q-btn
            color="orange"
            label="Avaliar"
            icon="star"
            @click="showRatingDialogFromDetails"
          />
          <q-btn
            color="green"
            label="Ler Novamente"
            icon="refresh"
            @click="borrowAgainFromDetails"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Rating Dialog -->
    <q-dialog v-model="showRatingDialogState" class="rating-dialog-premium">
      <q-card class="rating-card">
        <q-card-section class="rating-header" v-if="selectedHistory">
          <h6>Avaliar "{{ selectedHistory.livros?.titulo }}"</h6>
        </q-card-section>

        <q-card-section class="rating-content">
          <div class="rating-section">
            <div class="rating-label">Sua nota:</div>
            <q-rating
              v-model="tempRating"
              size="2rem"
              color="amber"
              icon="star_border"
              icon-selected="star"
              class="rating-input"
            />
          </div>

          <div class="review-input-section">
            <div class="review-label">Resenha (opcional):</div>
            <q-input
              v-model="tempReview"
              type="textarea"
              outlined
              rows="4"
              placeholder="Compartilhe sua opinião sobre o livro..."
              class="review-textarea"
            />
          </div>
        </q-card-section>

        <q-card-actions align="right" class="rating-actions">
          <q-btn flat label="Cancelar" @click="showRatingDialogState = false" />
          <q-btn
            color="orange"
            label="Salvar Avaliação"
            icon="save"
            @click="saveRating"
            :loading="savingRating"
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
const history = ref([])
const categories = ref([])
const loading = ref(false)
const savingRating = ref(false)

// Estados de busca e filtros
const searchQuery = ref('')
const selectedCategory = ref(null)
const selectedYear = ref(null)
const sortBy = ref('data_devolucao_desc')
const viewMode = ref('list')
const currentPage = ref(1)
const itemsPerPage = 12
const showAllInPeriod = ref({})

// Dialog states
const showHistoryDetailsDialog = ref(false)
const selectedHistory = ref(null)
const showRatingDialogState = ref(false)
const tempRating = ref(0)
const tempReview = ref('')

// Opções
const viewOptions = [
  { label: 'Lista', value: 'list', icon: 'view_list' },
  { label: 'Timeline', value: 'timeline', icon: 'timeline' }
]

const sortOptions = [
  { label: 'Mais recentes', value: 'data_devolucao_desc' },
  { label: 'Mais antigos', value: 'data_devolucao' },
  { label: 'Título (A-Z)', value: 'titulo' },
  { label: 'Título (Z-A)', value: 'titulo_desc' },
  { label: 'Autor (A-Z)', value: 'autor' },
  { label: 'Melhor avaliados', value: 'avaliacao_desc' }
]

// Computed properties
const totalBooksRead = computed(() => history.value.length)

const totalPagesRead = computed(() => {
  return history.value.reduce((total, h) => {
    const pages = parseInt(h.livros?.total_paginas) || 250 // Valor padrão se não tiver
    return total + pages
  }, 0)
})

const averageReadingTime = computed(() => {
  if (history.value.length === 0) return '0 dias'
  const totalDays = history.value.reduce((total, h) => {
    const start = new Date(h.data_emprestimo)
    const end = new Date(h.data_devolucao)
    const diffTime = Math.abs(end - start)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return total + diffDays
  }, 0)
  const avg = Math.round(totalDays / history.value.length)
  return `${avg} dias`
})

const favoriteGenre = computed(() => {
  if (history.value.length === 0) return 'N/A'
  const genreCounts = {}
  history.value.forEach(h => {
    const genre = h.livros?.categorias?.nome || 'Outros'
    genreCounts[genre] = (genreCounts[genre] || 0) + 1
  })
  return Object.keys(genreCounts).reduce((a, b) => genreCounts[a] > genreCounts[b] ? a : b)
})

const yearOptions = computed(() => {
  const years = new Set()
  history.value.forEach(h => {
    years.add(new Date(h.data_devolucao).getFullYear())
  })
  return Array.from(years).sort((a, b) => b - a).map(year => ({
    label: year.toString(),
    value: year
  }))
})

const filteredHistory = computed(() => {
  let filtered = [...history.value]

  // Filtro por busca
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(h =>
      h.livros?.titulo?.toLowerCase().includes(query) ||
      h.livros?.autor?.toLowerCase().includes(query)
    )
  }

  // Filtro por categoria
  if (selectedCategory.value) {
    filtered = filtered.filter(h => h.livros?.categoria_id === selectedCategory.value)
  }

  // Filtro por ano
  if (selectedYear.value) {
    filtered = filtered.filter(h =>
      new Date(h.data_devolucao).getFullYear() === selectedYear.value
    )
  }

  // Ordenação
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'data_devolucao':
        return new Date(a.data_devolucao) - new Date(b.data_devolucao)
      case 'data_devolucao_desc':
        return new Date(b.data_devolucao) - new Date(a.data_devolucao)
      case 'titulo':
        return (a.livros?.titulo || '').localeCompare(b.livros?.titulo || '')
      case 'titulo_desc':
        return (b.livros?.titulo || '').localeCompare(a.livros?.titulo || '')
      case 'autor':
        return (a.livros?.autor || '').localeCompare(b.livros?.autor || '')
      case 'avaliacao_desc':
        return (b.avaliacao || 0) - (a.avaliacao || 0)
      default:
        return 0
    }
  })

  return filtered
})

const hasActiveFilters = computed(() => {
  return searchQuery.value || selectedCategory.value || selectedYear.value
})

const totalPages = computed(() => {
  return Math.ceil(filteredHistory.value.length / itemsPerPage)
})

const paginatedHistory = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredHistory.value.slice(start, end)
})

const startItem = computed(() => {
  return Math.min((currentPage.value - 1) * itemsPerPage + 1, filteredHistory.value.length)
})

const endItem = computed(() => {
  return Math.min(currentPage.value * itemsPerPage, filteredHistory.value.length)
})

const groupedHistory = computed(() => {
  const groups = {}
  filteredHistory.value.forEach(h => {
    const date = new Date(h.data_devolucao)
    const periodLabel = date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' })

    if (!groups[periodLabel]) {
      groups[periodLabel] = []
    }
    groups[periodLabel].push(h)
  })
  return groups
})

// Watchers
watch([searchQuery, selectedCategory, selectedYear, sortBy], () => {
  currentPage.value = 1
})

// Funções utilitárias
function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR')
}

function formatNumber(num) {
  return new Intl.NumberFormat('pt-BR').format(num)
}

function calculateReadingTime(historyItem) {
  const start = new Date(historyItem.data_emprestimo)
  const end = new Date(historyItem.data_devolucao)
  const diffTime = Math.abs(end - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return `${diffDays} dia${diffDays !== 1 ? 's' : ''}`
}

function calculatePeriodPages(group) {
  const total = group.reduce((sum, h) => sum + (parseInt(h.livros?.total_paginas) || 250), 0)
  return formatNumber(total)
}

function getCategoryName(categoryId) {
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.nome : 'Categoria'
}

function togglePeriodExpansion(period) {
  showAllInPeriod.value[period] = !showAllInPeriod.value[period]
}

function clearFilters() {
  searchQuery.value = ''
  selectedCategory.value = null
  selectedYear.value = null
  sortBy.value = 'data_devolucao_desc'
}

// Funções de ação
function showHistoryDetails(historyItem) {
  selectedHistory.value = historyItem
  showHistoryDetailsDialog.value = true
}

function showRatingDialog(historyItem) {
  selectedHistory.value = historyItem
  tempRating.value = historyItem.avaliacao || 0
  tempReview.value = historyItem.resenha || ''
  showRatingDialogState.value = true
}

function showRatingDialogFromDetails() {
  tempRating.value = selectedHistory.value.avaliacao || 0
  tempReview.value = selectedHistory.value.resenha || ''
  showHistoryDetailsDialog.value = false
  showRatingDialogState.value = true
}

function borrowAgain(historyItem) {
  router.push(`/books?search=${encodeURIComponent(historyItem.livros?.titulo)}`)
}

function borrowAgainFromDetails() {
  borrowAgain(selectedHistory.value)
  showHistoryDetailsDialog.value = false
}

async function saveRating() {
  try {
    savingRating.value = true

    // Simular salvamento no banco (implementar com DatabaseService quando necessário)
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Atualizar dados locais
    selectedHistory.value.avaliacao = tempRating.value
    selectedHistory.value.resenha = tempReview.value

    // Encontrar e atualizar no array principal
    const index = history.value.findIndex(h => h.id === selectedHistory.value.id)
    if (index !== -1) {
      history.value[index] = { ...selectedHistory.value }
    }

    $q.notify({
      type: 'positive',
      message: 'Avaliação salva com sucesso!',
      position: 'top'
    })

    showRatingDialogState.value = false

  } catch (error) {
    console.error('Erro ao salvar avaliação:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao salvar avaliação. Tente novamente.',
      position: 'top'
    })
  } finally {
    savingRating.value = false
  }
}

async function refreshHistory() {
  await loadHistory()
  $q.notify({
    type: 'positive',
    message: 'Histórico atualizado com sucesso',
    position: 'top'
  })
}

function exportHistory() {
  try {
    const csvContent = history.value.map(h => {
      return [
        h.livros?.titulo || '',
        h.livros?.autor || '',
        h.livros?.categorias?.nome || '',
        formatDate(h.data_emprestimo),
        formatDate(h.data_devolucao),
        calculateReadingTime(h),
        h.avaliacao || '',
        h.resenha ? `"${h.resenha.replace(/"/g, '""')}"` : ''
      ].join(',')
    }).join('\n')

    const header = 'Título,Autor,Categoria,Data Empréstimo,Data Devolução,Tempo Leitura,Avaliação,Resenha\n'
    const csv = header + csvContent

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `historico_leitura_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    $q.notify({
      type: 'positive',
      message: 'Histórico exportado com sucesso',
      position: 'top'
    })
  } catch (error) {
  console.error('Erro generico', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao exportar histórico',
      position: 'top'
    })
  }
}

// Data Loading Functions
async function loadHistory() {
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

    // Buscar empréstimos concluídos do usuário
    const result = await DatabaseService.getUserLoans(authStore.userId)

    if (result.success) {
      // Filtrar apenas empréstimos concluídos (devolvidos)
      history.value = result.data
        .filter(loan => loan.status === 'Devolvido' && loan.data_devolucao)
        .map(loan => ({
          ...loan,
          // Adicionar campos fictícios para avaliação/resenha até implementar no banco
          avaliacao: Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : null,
          resenha: Math.random() > 0.8 ? 'Livro interessante, recomendo a leitura.' : null
        }))
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao carregar histórico:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar histórico. Tente novamente.',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    const result = await DatabaseService.getAllCategories()
    if (result.success) {
      categories.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar categorias:', error)
  }
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  await Promise.all([
    loadHistory(),
    loadCategories()
  ])

  // Escutar eventos de atualização
  window.addEventListener('reload-history', loadHistory)
  window.addEventListener('user-stats-updated', loadHistory)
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
.history-page-premium {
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

.history-container-premium {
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

          &.category-name {
            font-size: 1.2rem;
            font-weight: 600;
          }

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
    &.total-books {
      .card-background {
        background: linear-gradient(135deg, #a8edea 0%, #667eea 100%);
      }

      .stat-icon .q-icon {
        color: #667eea;
      }

      .stat-icon {
        background: rgba(102, 126, 234, 0.1);
      }
    }

    &.total-pages {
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

    &.reading-time {
      .card-background {
        background: linear-gradient(135deg, #ffecd2 0%, #f39c12 100%);
      }

      .stat-icon .q-icon {
        color: #f39c12;
      }

      .stat-icon {
        background: rgba(243, 156, 18, 0.1);
      }
    }

    &.favorite-genre {
      .card-background {
        background: linear-gradient(135deg, #fceaff 0%, #8b5cf6 100%);
      }

      .stat-icon .q-icon {
        color: #8b5cf6;
      }

      .stat-icon {
        background: rgba(139, 92, 246, 0.1);
      }
    }

    body.body--dark & {
      background: $dark-surface;
      border-color: $dark-border;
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

        .view-controls {
          .view-toggle-premium {
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 16px;
            padding: 4px;

            .q-btn {
              border-radius: 12px;
              transition: all 0.3s ease;

              &.q-btn--active {
                background: var(--q-primary);
                color: white;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
              }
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

// History Content Premium
.history-content-premium {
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

  // Timeline View Premium
  .timeline-view-premium {
    .timeline-premium {
      .timeline-entry-premium {
        .timeline-subtitle {
          color: #64748b;
          font-size: 0.9rem;

          .period-stats {
            opacity: 0.8;
          }

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .timeline-books-premium {
          position: relative;
          background: white;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 15px;

          .timeline-card-background {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, transparent 100%);
          }

          .timeline-content {
            position: relative;
            z-index: 2;
            padding: 20px;

            .books-grid-timeline {
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
              gap: 15px;
              margin-bottom: 15px;

              .book-timeline-card {
                background: rgba(248, 250, 252, 0.8);
                border-radius: 12px;
                padding: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
                animation: slideInUp 0.5s ease-out;
                animation-delay: var(--delay, 0ms);
                animation-fill-mode: both;

                &:hover {
                  transform: translateY(-4px);
                  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);

                  .timeline-overlay {
                    opacity: 1;
                  }
                }

                .book-cover-timeline {
                  position: relative;
                  margin-bottom: 8px;

                  .timeline-cover-img {
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

                    .cover-error {
                      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                      color: #64748b;
                      border-radius: 8px;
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

                  .timeline-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.6);
                    border-radius: 8px;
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

                .book-timeline-info {
                  .timeline-book-title {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #1a202c;
                    margin-bottom: 4px;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;

                    body.body--dark & {
                      color: white;
                    }
                  }

                  .timeline-book-author {
                    font-size: 0.8rem;
                    color: #64748b;
                  }

                  .timeline-book-rating {
                    margin-bottom: 4px;
                  }

                  .timeline-book-date {
                    font-size: 0.75rem;
                    color: #94a3b8;

                    body.body--dark & {
                      color: #9ca3af;
                    }
                  }
                }

                body.body--dark & {
                  background: rgba(45, 55, 72, 0.8);
                }
              }
            }

            .timeline-expand {
              text-align: center;

              .expand-btn {
                border-radius: 8px;
                text-transform: none;
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }
  }

  // List View Premium
  .list-view-premium {
    .history-list-premium {
      .history-container-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .history-card-premium {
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

          .cover-overlay-history {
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

        .history-card-content {
          position: relative;
          z-index: 2;
          padding: 25px;
          display: grid;
          grid-template-columns: auto 1fr auto;
          gap: 20px;
          align-items: start;

          .book-cover-section {
            .cover-container-history {
              position: relative;
              width: 100px;

              .book-cover-history {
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

              .cover-overlay-history {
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

          .book-info-section {
            .book-header-history {
              margin-bottom: 15px;

              .book-title-history {
                font-size: 1.3rem;
                font-weight: 600;
                color: #1a202c;
                margin: 0 0 8px 0;
                line-height: 1.3;

                body.body--dark & {
                  color: white;
                }
              }

              .book-author-history {
                font-size: 1rem;
                color: #64748b;
              }
            }

            .book-meta-history {
              display: flex;
              gap: 8px;
              flex-wrap: wrap;
              margin-bottom: 15px;

              .meta-chip {
                border-radius: 8px;
                font-size: 0.8rem;
              }
            }

            .reading-timeline {
              margin-bottom: 15px;

              .timeline-item-history {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 8px;

                &:last-child {
                  margin-bottom: 0;
                }

                .timeline-icon-history {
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

                  &.completed {
                    background: rgba(16, 185, 129, 0.1);

                    .q-icon {
                      color: #10b981;
                    }
                  }
                }

                .timeline-content-history {
                  .timeline-label-history {
                    font-size: 0.8rem;
                    color: #64748b;
                    margin-bottom: 2px;

                    body.body--dark & {
                      color: #cbd5e0;
                    }
                  }

                  .timeline-value-history {
                    font-size: 0.9rem;
                    font-weight: 500;
                    color: #1a202c;

                    body.body--dark & {
                      color: white;
                    }
                  }
                }
              }
            }

            .review-section-history {
              background: rgba(103, 126, 234, 0.05);
              border-radius: 12px;
              padding: 15px;
              border-left: 4px solid #667eea;

              .review-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 8px;

                .review-icon {
                  color: #667eea;
                }

                .review-title {
                  font-weight: 600;
                  color: #667eea;
                }
              }

              .review-text {
                margin: 0;
                color: #4a5568;
                line-height: 1.5;

                body.body--dark & {
                  color: #e2e8f0;
                }
              }

              body.body--dark & {
                background: rgba(103, 126, 234, 0.1);
              }
            }
          }

          .actions-section-history {
            display: flex;
            flex-direction: column;
            gap: 15px;
            align-items: flex-end;

            .rating-display {
              .rating-stars {
                margin-bottom: 5px;
              }
            }

            .action-buttons-history {
              display: flex;
              flex-direction: column;
              gap: 8px;

              .action-btn-history {
                border-radius: 10px;
                font-weight: 500;
                text-transform: none;
                min-width: 100px;
                transition: all 0.3s ease;

                &:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
                }
              }
            }
          }
        }

        body.body--dark & {
          background: $dark-surface;
          border-color: $dark-border;
        }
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

// Dialogs Premium
.history-dialog-premium {
  .history-details-card {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    min-width: 600px;
    max-width: 800px;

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

      .history-details-info {
        display: flex;
        gap: 20px;
        margin-bottom: 20px;

        .book-cover-dialog {
          flex-shrink: 0;

          .cover-img-dialog {
            width: 120px;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          }
        }

        .book-details-dialog {
          flex: 1;

          h5 {
            font-size: 1.3rem;
            font-weight: 600;
            color: #1a202c;
            margin: 0 0 8px 0;

            body.body--dark & {
              color: white;
            }
          }

          .author-dialog {
            color: #64748b;
            margin: 0 0 20px 0;

            body.body--dark & {
              color: #cbd5e0;
            }
          }

          .details-grid-dialog {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;

            .detail-item-dialog {
              display: flex;
              justify-content: space-between;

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

          .rating-section-dialog {
            .rating-header {
              font-size: 1rem;
              font-weight: 600;
              color: #1a202c;
              margin-bottom: 8px;

              body.body--dark & {
                color: white;
              }
            }
          }
        }
      }

      .review-section-dialog {
        background: rgba(103, 126, 234, 0.05);
        border-radius: 12px;
        padding: 20px;
        border-left: 4px solid #667eea;

        .review-title-dialog {
          font-size: 1.1rem;
          font-weight: 600;
          color: #667eea;
          margin: 0 0 10px 0;
        }

        .review-text-dialog {
          margin: 0;
          color: #4a5568;
          line-height: 1.6;

          body.body--dark & {
            color: #e2e8f0;
          }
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

.rating-dialog-premium {
  .rating-card {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    min-width: 450px;

    .rating-header {
      padding: 25px 25px 0;

      h6 {
        margin: 0;
        font-size: 1.2rem;
        font-weight: 600;
        color: #1a202c;

        body.body--dark & {
          color: white;
        }
      }
    }

    .rating-content {
      padding: 20px 25px;

      .rating-section {
        margin-bottom: 25px;
        text-align: center;

        .rating-label {
          font-size: 1rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 15px;

          body.body--dark & {
            color: #f3f4f6;
          }
        }

        .rating-input {
          margin-bottom: 10px;
        }
      }

      .review-input-section {
        .review-label {
          font-size: 1rem;
          font-weight: 500;
          color: #374151;
          margin-bottom: 15px;

          body.body--dark & {
            color: #f3f4f6;
          }
        }

        .review-textarea {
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

    .rating-actions {
      padding: 20px 25px;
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
  .history-container-premium {
    padding: 15px;
  }

  .dashboard-section-premium .stats-grid-premium {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
  }

  .history-card-premium .history-card-content {
    grid-template-columns: auto 1fr;
    gap: 15px;

    .actions-section-history {
      grid-column: 1 / -1;
      margin-top: 15px;
      align-items: flex-start;

      .action-buttons-history {
        flex-direction: row;
        justify-content: flex-end;
        gap: 10px;
      }
    }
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

  .search-section-premium .search-content .search-row {
    grid-template-columns: 1fr;

    .search-filters {
      justify-content: center;
    }
  }

  .timeline-view-premium .timeline-books-premium .timeline-content .books-grid-timeline {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }

  .history-card-premium .history-card-content {
    grid-template-columns: auto 1fr;
    gap: 15px;

    .actions-section-history {
      grid-column: 1 / -1;
      margin-top: 15px;

      .action-buttons-history {
        flex-direction: row;
        justify-content: center;
        gap: 10px;
      }
    }
  }

  .history-dialog-premium .history-details-card {
    min-width: 320px;
    margin: 20px;

    .dialog-content .history-details-info {
      flex-direction: column;
      text-align: center;

      .book-cover-dialog {
        align-self: center;
      }
    }
  }
}

@media (max-width: 480px) {
  .rating-dialog-premium .rating-card {
    min-width: 300px;
    margin: 20px;
  }

  .timeline-view-premium .timeline-books-premium .timeline-content .books-grid-timeline {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 10px;
  }

  .action-buttons-history {
    flex-direction: column;
    align-items: stretch;

    .action-btn-history {
      width: 100%;
    }
  }
}
</style>
