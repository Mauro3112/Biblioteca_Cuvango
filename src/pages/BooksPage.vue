<template>
  <q-page class="books-page-premium">
    <div class="books-container-premium">
      <!-- Header da página premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="library_books" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Catálogo de Livros
                    <span class="title-accent">Premium</span>
                  </h1>
                  <p class="subtitle">Descubra conhecimento infinito em nossa coleção digital</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ filteredBooks.length }}</span>
                      <span class="stat-label">livros encontrados</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ availableBooks }}</span>
                      <span class="stat-label">disponíveis</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-12 col-md-4">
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
          </div>
        </div>
      </div>

      <!-- Search section premium -->
      <div class="search-section-premium">
        <q-card class="search-card-premium">
          <div class="search-card-background"></div>
          <q-card-section class="search-content">
            <div class="search-header">
              <h3 class="search-title">
                <q-icon name="search" class="q-mr-sm" />
                Busca Inteligente
              </h3>
              <q-btn
                flat
                round
                icon="tune"
                @click="showAdvancedFilters = !showAdvancedFilters"
                :color="hasActiveFilters ? 'primary' : 'grey'"
                class="filter-toggle-btn"
              >
                <q-tooltip>{{ showAdvancedFilters ? 'Ocultar' : 'Mostrar' }} filtros avançados</q-tooltip>
              </q-btn>
            </div>

            <div class="main-search-row">
              <!-- Campo de busca principal premium -->
              <div class="search-input-container">
                <q-input
                  v-model="searchQuery"
                  placeholder="Buscar por título, autor, ISBN..."
                  outlined
                  clearable
                  class="main-search-input"
                  @keyup.enter="performSearch"
                >
                  <template v-slot:prepend>
                    <q-icon name="search" class="search-input-icon" />
                  </template>
                  <template v-slot:append>
                    <q-btn
                      round
                      dense
                      flat
                      icon="mic"
                      class="voice-search-btn"
                      @click="startVoiceSearch"
                    >
                      <q-tooltip>Busca por voz</q-tooltip>
                    </q-btn>
                  </template>
                </q-input>
              </div>

              <!-- Filtros rápidos premium -->
              <div class="quick-filters">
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
                  v-model="availability"
                  :options="availabilityOptions"
                  outlined
                  placeholder="Disponibilidade"
                  class="filter-select"
                />
                <q-btn
                  color="primary"
                  label="Buscar"
                  icon="search"
                  @click="performSearch"
                  class="search-btn-premium"
                  :loading="searchLoading"
                />
              </div>
            </div>

            <!-- Filtros avançados premium -->
            <q-slide-transition>
              <div v-show="showAdvancedFilters" class="advanced-filters-premium">
                <q-separator class="filter-separator" />
                <div class="advanced-filters-header">
                  <h4 class="filters-title">Filtros Avançados</h4>
                  <q-btn flat size="sm" label="Limpar Tudo" @click="clearFilters" class="clear-filters-btn" />
                </div>
                <div class="filters-grid">
                  <div class="filter-group">
                    <label class="filter-label">Editora</label>
                    <q-select
                      v-model="selectedPublisher"
                      :options="publishers"
                      option-label="nome"
                      option-value="id"
                      outlined
                      clearable
                      placeholder="Selecione uma editora"
                      emit-value
                      map-options
                      class="filter-input"
                    />
                  </div>
                  <div class="filter-group">
                    <label class="filter-label">Ano (de)</label>
                    <q-input
                      v-model="yearFrom"
                      type="number"
                      outlined
                      placeholder="1800"
                      min="1800"
                      :max="currentYear"
                      class="filter-input"
                    />
                  </div>
                  <div class="filter-group">
                    <label class="filter-label">Ano (até)</label>
                    <q-input
                      v-model="yearTo"
                      type="number"
                      outlined
                      placeholder="2024"
                      min="1800"
                      :max="currentYear"
                      class="filter-input"
                    />
                  </div>
                  <div class="filter-group">
                    <label class="filter-label">Avaliação mínima</label>
                    <q-rating
                      v-model="minRating"
                      size="1.5rem"
                      color="amber"
                      icon="star_border"
                      icon-selected="star"
                      class="rating-filter"
                    />
                  </div>
                </div>
              </div>
            </q-slide-transition>
          </q-card-section>
        </q-card>

        <!-- Tags de filtros ativos -->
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
              v-if="availability"
              removable
              @remove="availability = null"
              color="green"
              text-color="white"
              icon="inventory"
            >
              {{ availability }}
            </q-chip>
            <q-chip
              v-if="selectedPublisher"
              removable
              @remove="selectedPublisher = null"
              color="orange"
              text-color="white"
              icon="business"
            >
              {{ getPublisherName(selectedPublisher) }}
            </q-chip>
          </div>
        </div>
      </div>

      <!-- Results header premium -->
      <div class="results-header-premium">
        <div class="results-info">
          <div class="results-count">
            <span class="count-number">{{ filteredBooks.length }}</span>
            <span class="count-text">{{ filteredBooks.length === 1 ? 'livro encontrado' : 'livros encontrados' }}</span>
          </div>
          <div class="results-meta">
            <q-icon name="auto_awesome" class="q-mr-xs" />
            Resultados personalizados para você
          </div>
        </div>
        <div class="results-controls">
          <q-select
            v-model="sortBy"
            :options="sortOptions"
            outlined
            dense
            label="Ordenar por"
            class="sort-select"
          />
          <q-btn
            flat
            round
            icon="refresh"
            @click="refreshBooks"
            class="refresh-btn"
            :loading="refreshLoading"
          >
            <q-tooltip>Atualizar resultados</q-tooltip>
          </q-btn>
        </div>
      </div>

      <!-- Books list premium -->
      <div class="books-list-premium">
        <!-- Loading skeleton -->
        <div v-if="loading" class="loading-skeleton">
          <div class="skeleton-grid">
            <div v-for="i in 12" :key="i" class="skeleton-card">
              <q-skeleton height="200px" class="skeleton-cover" />
              <div class="skeleton-content">
                <q-skeleton type="text" width="80%" />
                <q-skeleton type="text" width="60%" />
                <q-skeleton type="text" width="40%" />
              </div>
            </div>
          </div>
        </div>

        <!-- Grid View Premium -->
        <div v-else-if="viewMode === 'grid'" class="books-grid-premium">
          <transition-group
            name="book-card"
            tag="div"
            class="books-grid-container"
            appear
          >
            <div
              v-for="(book, index) in paginatedBooks"
              :key="book.id"
              class="book-card-wrapper"
              :style="{ '--delay': index * 50 + 'ms' }"
            >
              <q-card class="book-card-premium" @click="showBookDetails(book)">
                <div class="card-background"></div>

                <!-- Book cover with effects -->
                <div class="book-cover-container">
                  <div class="cover-glow"></div>
                  <q-img
                    :src="'/no-cover.jpg'"
                    ratio="3/4"
                    class="book-cover-premium"
                    loading="lazy"
                  >
                    <template v-slot:error>
                      <div class="cover-placeholder">
                        <q-icon name="menu_book" size="3rem" />
                      </div>
                    </template>
                  </q-img>

                  <!-- Status badge -->
                  <div class="status-badge">
                    <q-chip
                      :color="getAvailabilityColor(book)"
                      text-color="white"
                      size="sm"
                      :icon="getAvailabilityIcon(book)"
                    >
                      {{ getAvailabilityText(book) }}
                    </q-chip>
                  </div>

                  <!-- Quick actions overlay -->
                  <div class="quick-actions-overlay">
                    <q-btn
                      v-if="isBookBorrowedByUser(book)"
                      round
                      color="green"
                      icon="menu_book"
                      @click.stop="readBook(book)"
                      class="action-btn"
                    >
                      <q-tooltip>Ler livro</q-tooltip>
                    </q-btn>
                    <q-btn
                      v-else-if="book.disponivel"
                      round
                      color="primary"
                      icon="book"
                      @click.stop="borrowBook(book)"
                      class="action-btn"
                    >
                      <q-tooltip>Emprestar</q-tooltip>
                    </q-btn>
                    <q-btn
                      v-else
                      round
                      color="orange"
                      icon="bookmark_add"
                      @click.stop="reserveBook(book)"
                      class="action-btn"
                    >
                      <q-tooltip>Reservar</q-tooltip>
                    </q-btn>
                    <q-btn
                      round
                      color="grey-7"
                      icon="favorite_border"
                      @click.stop="toggleFavorite(book)"
                      class="action-btn"
                    >
                      <q-tooltip>Favoritar</q-tooltip>
                    </q-btn>
                  </div>
                </div>

                <!-- Book info -->
                <q-card-section class="book-info-premium">
                  <div class="book-title-premium">{{ book.titulo }}</div>
                  <div class="book-author-premium">{{ book.autor }}</div>
                  <div class="book-meta-premium">
                    <div class="meta-item">
                      <q-icon name="category" size="xs" />
                      <span>{{ book.categoria?.nome }}</span>
                    </div>
                    <div class="meta-item">
                      <q-icon name="event" size="xs" />
                      <span>{{ book.ano_publicacao }}</span>
                    </div>
                  </div>

                  <!-- Rating -->
                  <div class="book-rating">
                    <q-rating
                      :model-value="book.rating || 0"
                      size="14px"
                      color="amber"
                      readonly
                    />
                    <span class="rating-text">{{ book.rating || 'N/A' }}</span>
                  </div>
                </q-card-section>

                <!-- Card actions -->
                <q-card-actions class="card-actions-premium">
                  <q-btn
                    v-if="book.disponivel"
                    color="primary"
                    label="Emprestar"
                    icon="book"
                    @click.stop="borrowBook(book)"
                    class="primary-action-btn"
                    :loading="book.borrowing"
                  />
                  <q-btn
                    v-else
                    color="orange"
                    label="Reservar"
                    icon="bookmark_add"
                    @click.stop="reserveBook(book)"
                    class="primary-action-btn"
                    :loading="book.reserving"
                  />
                  <q-space />
                  <q-btn
                    flat
                    round
                    icon="info"
                    @click.stop="showBookDetails(book)"
                    class="info-btn"
                  >
                    <q-tooltip>Ver detalhes</q-tooltip>
                  </q-btn>
                </q-card-actions>
              </q-card>
            </div>
          </transition-group>
        </div>

        <!-- List View Premium -->
        <div v-else class="books-list-view-premium">
          <transition-group
            name="book-list"
            tag="div"
            class="list-container"
            appear
          >
            <q-card
              v-for="(book, index) in paginatedBooks"
              :key="book.id"
              class="book-list-item-premium"
              :style="{ '--delay': index * 30 + 'ms' }"
              @click="showBookDetails(book)"
            >
              <div class="list-background"></div>
              <q-card-section class="list-content">
                <div class="book-cover-list">
                  <q-img
                    :src="'/no-cover.jpg'"
                    class="cover-list-img"
                  />
                </div>

                <div class="book-info-list">
                  <div class="book-header-list">
                    <h4 class="book-title-list">{{ book.titulo }}</h4>
                    <div class="book-status-list">
                      <q-chip
                        :color="getAvailabilityColor(book)"
                        text-color="white"
                        size="sm"
                      >
                        {{ getAvailabilityText(book) }}
                      </q-chip>
                    </div>
                  </div>

                  <div class="book-author-list">{{ book.autor }}</div>

                  <div class="book-meta-list">
                    <span class="meta-item">
                      <q-icon name="category" size="xs" />
                      {{ book.categoria?.nome }}
                    </span>
                    <span class="meta-separator">•</span>
                    <span class="meta-item">
                      <q-icon name="business" size="xs" />
                      {{ book.editora?.nome }}
                    </span>
                    <span class="meta-separator">•</span>
                    <span class="meta-item">
                      <q-icon name="event" size="xs" />
                      {{ book.ano_publicacao }}
                    </span>
                  </div>

                  <div class="book-description-list">
                    {{ book.descricao || 'Sem descrição disponível' }}
                  </div>

                  <div class="book-footer-list">
                    <div class="rating-list">
                      <q-rating
                        :model-value="book.rating || 0"
                        size="16px"
                        color="amber"
                        readonly
                      />
                      <span class="rating-count">({{ book.reviewCount || 0 }} avaliações)</span>
                    </div>
                  </div>
                </div>

                <div class="book-actions-list">
                  <q-btn
                    v-if="book.disponivel"
                    color="primary"
                    label="Emprestar"
                    icon="book"
                    @click.stop="borrowBook(book)"
                    class="action-btn-list"
                    :loading="book.borrowing"
                  />
                  <q-btn
                    v-else
                    color="orange"
                    label="Reservar"
                    icon="bookmark_add"
                    @click.stop="reserveBook(book)"
                    class="action-btn-list"
                    :loading="book.reserving"
                  />
                  <q-btn
                    flat
                    icon="info"
                    label="Detalhes"
                    @click.stop="showBookDetails(book)"
                    class="details-btn-list"
                  />
                  <q-btn
                    flat
                    round
                    icon="favorite_border"
                    @click.stop="toggleFavorite(book)"
                    class="favorite-btn-list"
                  />
                </div>
              </q-card-section>
            </q-card>
          </transition-group>
        </div>

        <!-- Empty state premium -->
        <div v-if="!loading && filteredBooks.length === 0" class="empty-state-premium">
          <div class="empty-illustration">
            <q-icon name="search_off" size="6rem" />
            <div class="empty-particles">
              <div class="particle" v-for="i in 8" :key="i"></div>
            </div>
          </div>
          <div class="empty-content">
            <h3 class="empty-title">Nenhum livro encontrado</h3>
            <p class="empty-message">
              Tente ajustar os filtros ou usar termos diferentes na busca
            </p>
            <div class="empty-actions">
              <q-btn color="primary" label="Limpar Filtros" @click="clearFilters" />
              <q-btn flat label="Ver Sugestões" @click="showSuggestions" />
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination premium -->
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
          Mostrando {{ startItem }} - {{ endItem }} de {{ filteredBooks.length }} livros
        </div>
      </div>
    </div>

    <!-- Book Details Dialog Premium -->
    <q-dialog v-model="showBookDialog" class="book-dialog-premium">
      <q-card class="book-details-card">
        <div class="dialog-background"></div>
        <q-card-section v-if="selectedBook" class="book-details-premium">
          <div class="details-header">
            <q-btn
              flat
              round
              icon="close"
              v-close-popup
              class="close-btn"
            />
          </div>

          <div class="details-content">
            <div class="book-cover-detail">
              <div class="cover-container-detail">
                <q-img
                  :src="'/no-cover.jpg'"
                  ratio="3/4"
                  class="cover-detail-img"
                />
                <div class="cover-glow-detail"></div>
              </div>
            </div>

            <div class="book-info-detail">
              <div class="info-header-detail">
                <h2 class="title-detail">{{ selectedBook.titulo }}</h2>
                <div class="status-detail">
                  <q-chip
                    :color="getAvailabilityColor(selectedBook)"
                    text-color="white"
                    :icon="getAvailabilityIcon(selectedBook)"
                  >
                    {{ getAvailabilityText(selectedBook) }}
                  </q-chip>
                </div>
              </div>

              <p class="author-detail">por {{ selectedBook.autor }}</p>

              <div class="rating-detail">
                <q-rating
                  :model-value="selectedBook.rating || 0"
                  size="1.5rem"
                  color="amber"
                  readonly
                />
                <span class="rating-value">{{ selectedBook.rating || 'N/A' }}</span>
                <span class="rating-reviews">({{ selectedBook.reviewCount || 0 }} avaliações)</span>
              </div>

              <div class="details-grid">
                <div class="detail-item">
                  <q-icon name="category" />
                  <div>
                    <div class="detail-label">Categoria</div>
                    <div class="detail-value">{{ selectedBook.categoria?.nome }}</div>
                  </div>
                </div>

                <div class="detail-item">
                  <q-icon name="business" />
                  <div>
                    <div class="detail-label">Editora</div>
                    <div class="detail-value">{{ selectedBook.editora?.nome }}</div>
                  </div>
                </div>

                <div class="detail-item">
                  <q-icon name="event" />
                  <div>
                    <div class="detail-label">Ano de Publicação</div>
                    <div class="detail-value">{{ selectedBook.ano_publicacao }}</div>
                  </div>
                </div>

                <div class="detail-item">
                  <q-icon name="qr_code" />
                  <div>
                    <div class="detail-label">ISBN</div>
                    <div class="detail-value">{{ selectedBook.isbn }}</div>
                  </div>
                </div>

                <div class="detail-item">
                  <q-icon name="inventory" />
                  <div>
                    <div class="detail-label">Exemplares</div>
                    <div class="detail-value">
                      {{ selectedBook.total_exemplares }} total
                      ({{ selectedBook.exemplares_disponiveis }} disponíveis)
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="selectedBook.descricao" class="synopsis-detail">
                <h4 class="synopsis-title">Sinopse</h4>
                <p class="synopsis-text">{{ selectedBook.descricao }}</p>
              </div>
            </div>
          </div>

          <div class="details-actions">
            <q-btn
              v-if="selectedBook?.disponivel"
              color="primary"
              size="lg"
              label="Emprestar Agora"
              icon="book"
              @click="borrowSelectedBook"
              class="primary-detail-btn"
              :loading="selectedBook.borrowing"
            />
            <q-btn
              v-else
              color="orange"
              size="lg"
              label="Fazer Reserva"
              icon="bookmark_add"
              @click="reserveSelectedBook"
              class="primary-detail-btn"
              :loading="selectedBook.reserving"
            />
            <q-btn
              flat
              label="Adicionar aos Favoritos"
              icon="favorite_border"
              @click="toggleFavorite(selectedBook)"
              class="secondary-detail-btn"
            />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Voice Search Dialog -->
    <q-dialog v-model="showVoiceDialog" class="voice-dialog">
      <q-card class="voice-card">
        <q-card-section class="voice-content">
          <div class="voice-animation">
            <div class="voice-circle" :class="{ 'listening': isListening }"></div>
            <q-icon name="mic" size="3rem" />
          </div>
          <h4>{{ isListening ? 'Escutando...' : 'Clique para falar' }}</h4>
          <p>Diga o nome do livro ou autor que você procura</p>
        </q-card-section>
        <q-card-actions align="center">
          <q-btn
            :color="isListening ? 'negative' : 'primary'"
            :icon="isListening ? 'stop' : 'mic'"
            :label="isListening ? 'Parar' : 'Começar'"
            @click="toggleVoiceSearch"
          />
          <q-btn flat label="Cancelar" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import { useRoute, useRouter } from 'vue-router'
import DatabaseService from 'src/services/database'

const $q = useQuasar()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

// Estados reativos
const books = ref([])
const categories = ref([])
const publishers = ref([])
const loading = ref(false)
const searchLoading = ref(false)

// Estados da busca
const searchQuery = ref('')
const selectedCategory = ref(null)
const selectedPublisher = ref(null)
const availability = ref(null)
const yearFrom = ref(null)
const yearTo = ref(null)
const minRating = ref(0)
const showAdvancedFilters = ref(false)

// Estados da interface
const viewMode = ref('grid')
const selectedBook = ref(null)
const showBookDialog = ref(false)
const currentPage = ref(1)
const itemsPerPage = 12

// Opções de visualização
const viewOptions = [
  { label: 'Grade', value: 'grid', icon: 'view_module' },
  { label: 'Lista', value: 'list', icon: 'view_list' }
]

// Opções de disponibilidade
const availabilityOptions = [
  { label: 'Todos', value: null },
  { label: 'Disponível', value: 'disponivel' },
  { label: 'Indisponível', value: 'indisponivel' },
  { label: 'Reservado', value: 'reservado' }
]

// Ano atual para validação
const currentYear = new Date().getFullYear()

// Computed properties
const filteredBooks = computed(() => {
  let filtered = books.value

  // Aplicar filtros
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(book =>
      book.titulo?.toLowerCase().includes(query) ||
      book.autor?.toLowerCase().includes(query) ||
      book.isbn?.toLowerCase().includes(query) ||
      book.descricao?.toLowerCase().includes(query)
    )
  }

  if (selectedCategory.value) {
    filtered = filtered.filter(book => book.categoria_id === selectedCategory.value)
  }

  if (selectedPublisher.value) {
    filtered = filtered.filter(book => book.editora_id === selectedPublisher.value)
  }

  if (availability.value) {
    switch (availability.value) {
      case 'disponivel':
        filtered = filtered.filter(book => book.disponivel && book.exemplares_disponiveis > 0)
        break
      case 'indisponivel':
        filtered = filtered.filter(book => !book.disponivel || book.exemplares_disponiveis === 0)
        break
      case 'reservado':
        // Implementar lógica de livros reservados
        break
    }
  }

  if (yearFrom.value) {
    filtered = filtered.filter(book => book.ano_publicacao >= parseInt(yearFrom.value))
  }

  if (yearTo.value) {
    filtered = filtered.filter(book => book.ano_publicacao <= parseInt(yearTo.value))
  }

  if (minRating.value > 0) {
    filtered = filtered.filter(book => (book.rating || 0) >= minRating.value)
  }

  return filtered
})

const paginatedBooks = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredBooks.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredBooks.value.length / itemsPerPage)
})

const availableBooks = computed(() => {
  return filteredBooks.value.filter(book => book.disponivel && book.exemplares_disponiveis > 0).length
})

const hasActiveFilters = computed(() => {
  return searchQuery.value ||
    selectedCategory.value ||
    selectedPublisher.value ||
    availability.value ||
    yearFrom.value ||
    yearTo.value ||
    minRating.value > 0
})

// Watchers para detecção de mudanças na URL
watch(() => route.query, (newQuery) => {
  if (newQuery.search) {
    searchQuery.value = newQuery.search
    if (newQuery.type === 'quick') {
      performSearch()
    }
  }
}, { immediate: true })

// Carregar dados reais do banco de dados
async function loadBooks() {
  try {
    searchLoading.value = true

    // Construir filtros baseados no estado atual
    const filters = {}

    if (searchQuery.value) {
      filters.titulo = searchQuery.value
      filters.autor = searchQuery.value
    }

    if (selectedCategory.value) {
      filters.categoria_id = selectedCategory.value
    }

    if (availability.value === 'disponivel') {
      filters.disponivel = true
    } else if (availability.value === 'indisponivel') {
      filters.disponivel = false
    }

    const result = await DatabaseService.getAllBooks(filters)

    if (result.success) {
      books.value = result.data.map(book => ({
        ...book,
        categoria: book.categorias,
        editora: book.editoras,
        rating: Math.random() * 5 // Temporário - implementar sistema de rating real
      }))
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao carregar livros:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar catálogo de livros',
      position: 'top'
    })

    // Usar dados de fallback se necessário
    books.value = []
  } finally {
    searchLoading.value = false
  }
}

// Carregar categorias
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

// Carregar editoras
async function loadPublishers() {
  try {
    const result = await DatabaseService.getAllPublishers()

    if (result.success) {
      publishers.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar editoras:', error)
  }
}

// Função de pesquisa
async function performSearch() {
  currentPage.value = 1
  await loadBooks()

  // Atualizar URL com parâmetros de busca
  const query = {}
  if (searchQuery.value) query.search = searchQuery.value
  if (selectedCategory.value) query.category = selectedCategory.value
  if (availability.value) query.availability = availability.value

  router.replace({ query })
}

// Limpar filtros
function clearFilters() {
  searchQuery.value = ''
  selectedCategory.value = null
  selectedPublisher.value = null
  availability.value = null
  yearFrom.value = null
  yearTo.value = null
  minRating.value = 0
  showAdvancedFilters.value = false
  currentPage.value = 1

  // Limpar URL
  router.replace({ query: {} })

  // Recarregar livros
  loadBooks()
}

// Implementar funcionalidades de empréstimo e reserva com banco de dados
async function borrowBook(book) {
  try {
    loading.value = true

    // Verificar se o usuário pode pegar livros emprestados
    const userStats = await DatabaseService.getUserStats(authStore.userId)

    if (userStats.success && userStats.data.emprestimos_ativos >= 5) {
      $q.notify({
        type: 'warning',
        message: 'Você já atingiu o limite máximo de 5 empréstimos ativos',
        position: 'top'
      })
      return
    }

    // Criar empréstimo
    const loanData = {
      usuario_id: authStore.userId,
      livro_id: book.id,
      data_emprestimo: new Date().toISOString(),
      data_vencimento: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 dias
      data_devolucao_prevista: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 dias
      status: 'Ativo'
    }

    const result = await DatabaseService.createLoan(loanData)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: `Empréstimo de "${book.titulo}" realizado com sucesso!`,
        position: 'top'
      })

      // Atualizar disponibilidade local
      book.exemplares_disponiveis = Math.max(0, book.exemplares_disponiveis - 1)
      book.disponivel = book.exemplares_disponiveis > 0

      // Disparar evento para atualizar estatísticas
      window.dispatchEvent(new CustomEvent('user-stats-updated'))

    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao realizar empréstimo:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao realizar empréstimo. Tente novamente.',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

async function reserveBook(book) {
  try {
    loading.value = true

    // Verificar se já existe reserva
    const existingReservations = await DatabaseService.getUserReservations(authStore.userId)

    if (existingReservations.success) {
      const hasReservation = existingReservations.data.some(
        res => res.livro_id === book.id && res.status === 'Ativa'
      )

      if (hasReservation) {
        $q.notify({
          type: 'warning',
          message: 'Você já possui uma reserva ativa para este livro',
          position: 'top'
        })
        return
      }
    }

    // Criar reserva
    const today = new Date()
    const expirationDate = new Date(today)
    expirationDate.setDate(today.getDate() + 7) // Reserva expira em 7 dias

    const reservationData = {
      usuario_id: authStore.userId,
      livro_id: book.id,
      data_reserva: today.toISOString(),
      data_expiracao: expirationDate.toISOString(),
      status: 'Ativa'
    }

    const result = await DatabaseService.createReservation(reservationData)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: `Reserva de "${book.titulo}" realizada com sucesso!`,
        position: 'top'
      })

      // Disparar evento para atualizar estatísticas
      window.dispatchEvent(new CustomEvent('user-stats-updated'))

    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao realizar reserva:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao realizar reserva. Tente novamente.',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

function borrowSelectedBook() {
  borrowBook(selectedBook.value)
  showBookDialog.value = false
}

function reserveSelectedBook() {
  reserveBook(selectedBook.value)
  showBookDialog.value = false
}

function toggleFavorite(book) {
  // Implementar sistema de favoritos no futuro
  $q.notify({
    type: 'info',
    message: `Livro "${book.titulo}" ${book.favorited ? 'removido dos' : 'adicionado aos'} favoritos`,
    position: 'top'
  })

  book.favorited = !book.favorited
}

function startVoiceSearch() {
  $q.notify({
    type: 'info',
    message: 'Busca por voz em desenvolvimento',
    position: 'top'
  })
}

// Funções auxiliares
function getAvailabilityColor(book) {
  return book.disponivel && book.exemplares_disponiveis > 0 ? 'green' : 'red'
}

function getAvailabilityText(book) {
  if (book.disponivel && book.exemplares_disponiveis > 0) {
    return `${book.exemplares_disponiveis} disponível${book.exemplares_disponiveis !== 1 ? 'eis' : ''}`
  }
  return 'Indisponível'
}

function getAvailabilityIcon(book) {
  return book.disponivel && book.exemplares_disponiveis > 0 ? 'check_circle' : 'cancel'
}

function getCategoryName(categoryId) {
  const category = categories.value.find(cat => cat.id === categoryId)
  return category ? category.nome : 'Categoria'
}

function getPublisherName(publisherId) {
  const publisher = publishers.value.find(pub => pub.id === publisherId)
  return publisher ? publisher.nome : 'Editora'
}

function showBookDetails(book) {
  selectedBook.value = book
  showBookDialog.value = true
}

// Carregar dados iniciais
onMounted(async () => {
  try {
    loading.value = true

    // Carregar dados em paralelo
    await Promise.all([
      loadBooks(),
      loadCategories(),
      loadPublishers()
    ])

    // Escutar eventos de atualização
    window.addEventListener('reload-books', loadBooks)

  } catch (error) {
    console.error('Erro ao carregar dados iniciais:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar dados da página',
      position: 'top'
    })

  } finally {
    loading.value = false
  }
})

function isBookBorrowedByUser(book) {
  // Implementar lógica para verificar se o livro está emprestado pelo usuário
  // Em uma implementação real, você faria uma verificação no estado global dos empréstimos
  // Por exemplo: verificar se authStore.userId tem um empréstimo ativo para book.id
  console.log('Verificando empréstimo para livro:', book.id)
  return false
}

function readBook(book) {
  if (!book?.id) {
    $q.notify({
      type: 'negative',
      message: 'Erro: informações do livro não encontradas',
      position: 'top'
    })
    return
  }

  // Verificar se o usuário tem um empréstimo ativo deste livro
  $q.notify({
    type: 'positive',
    message: 'Abrindo leitor do livro...',
    caption: `${book.titulo} - ${book.autor}`,
    position: 'top'
  })

  console.log('📖 Abrindo livro para leitura:', {
    id: book.id,
    titulo: book.titulo,
    autor: book.autor
  })

  // Navegar para a página de leitura no estilo Google Books
  router.push({
    name: 'BookReader',
    params: {
      bookId: book.id,
      loanId: `demo_${book.id}` // ID de empréstimo de demonstração
    }
  })
}
</script>

<style lang="scss" scoped>
// Variáveis premium
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);

// Layout principal premium
.books-page-premium {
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
}

.books-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

// Header premium com animações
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

    .view-controls {
      display: flex;
      justify-content: flex-end;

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
            background: white;
            color: var(--q-primary);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }
        }
      }
    }
  }
}

// Search section premium
.search-section-premium {
  margin-bottom: 32px;

  .search-card-premium {
    border-radius: 20px;
    backdrop-filter: blur(20px);
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.3);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
    position: relative;
    overflow: hidden;

    .search-card-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 10% 20%, rgba(102, 126, 234, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 90% 80%, rgba(118, 75, 162, 0.05) 0%, transparent 50%);
    }

    .search-content {
      position: relative;
      z-index: 2;
      padding: 32px;

      .search-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;

        .search-title {
          font-size: 1.3rem;
          font-weight: 700;
          color: #2d3748;
          margin: 0;
          display: flex;
          align-items: center;
        }

        .filter-toggle-btn {
          transition: all 0.3s ease;

          &:hover {
            transform: scale(1.1);
          }
        }
      }

      .main-search-row {
        display: flex;
        gap: 16px;
        align-items: flex-end;
        margin-bottom: 24px;

        .search-input-container {
          flex: 1;

          .main-search-input {
            .q-field__control {
              border-radius: 16px;
              background: rgba(255, 255, 255, 0.8);
              border: 2px solid transparent;
              transition: all 0.3s ease;

              &:hover {
                background: white;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
              }

              &.q-field--focused {
                border-color: var(--q-primary);
                box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
              }
            }

            .search-input-icon {
              color: var(--q-primary);
            }

            .voice-search-btn {
              transition: all 0.3s ease;

              &:hover {
                background: rgba(102, 126, 234, 0.1);
              }
            }
          }
        }

        .quick-filters {
          display: flex;
          gap: 16px;

          .filter-select {
            min-width: 180px;

            .q-field__control {
              border-radius: 12px;
              background: rgba(255, 255, 255, 0.8);
            }
          }

          .search-btn-premium {
            border-radius: 12px;
            padding: 0 24px;
            height: 56px;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);

            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
            }
          }
        }
      }

      .advanced-filters-premium {
        .filter-separator {
          margin: 24px 0;
          background: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.1) 50%, transparent 100%);
        }

        .advanced-filters-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;

          .filters-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #4a5568;
            margin: 0;
          }

          .clear-filters-btn {
            color: #718096;

            &:hover {
              background: rgba(113, 128, 150, 0.1);
            }
          }
        }

        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;

          .filter-group {
            .filter-label {
              font-size: 0.9rem;
              font-weight: 600;
              color: #4a5568;
              margin-bottom: 8px;
              display: block;
            }

            .filter-input {
              .q-field__control {
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.6);
              }
            }

            .rating-filter {
              margin-top: 4px;
            }
          }
        }
      }
    }
  }

  .active-filters {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 16px;

    .filters-label {
      font-weight: 600;
      color: #4a5568;
      font-size: 0.9rem;
    }

    .filter-chips {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }
}

// Results header premium
.results-header-premium {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .results-info {
    .results-count {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 4px;

      .count-number {
        font-size: 2rem;
        font-weight: 700;
        color: var(--q-primary);
      }

      .count-text {
        font-size: 1rem;
        color: #718096;
      }
    }

    .results-meta {
      color: #a0aec0;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
    }
  }

  .results-controls {
    display: flex;
    align-items: center;
    gap: 12px;

    .sort-select {
      min-width: 200px;

      .q-field__control {
        border-radius: 12px;
      }
    }

    .refresh-btn {
      transition: all 0.3s ease;

      &:hover {
        transform: rotate(180deg);
      }
    }
  }
}

// Books list premium
.books-list-premium {
  .loading-skeleton {
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 24px;

      .skeleton-card {
        background: white;
        border-radius: 16px;
        padding: 16px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

        .skeleton-cover {
          border-radius: 12px;
          margin-bottom: 16px;
        }

        .skeleton-content {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
      }
    }
  }

  .books-grid-premium {
    .books-grid-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;

      .book-card-wrapper {
        animation: bookCardAppear 0.6s ease-out both;
        animation-delay: var(--delay);

        .book-card-premium {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          cursor: pointer;

          .card-background {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background:
              radial-gradient(circle at 20% 80%, rgba(102, 126, 234, 0.02) 0%, transparent 50%);
            opacity: 0;
            transition: opacity 0.3s ease;
          }

          &:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

            .card-background {
              opacity: 1;
            }

            .cover-glow {
              opacity: 1;
            }

            .quick-actions-overlay {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .book-cover-container {
            position: relative;
            overflow: hidden;

            .cover-glow {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background:
                radial-gradient(circle at center, rgba(102, 126, 234, 0.2) 0%, transparent 70%);
              opacity: 0;
              transition: opacity 0.3s ease;
            }

            .book-cover-premium {
              border-radius: 0;

              .cover-placeholder {
                background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                color: #a0aec0;
              }
            }

            .status-badge {
              position: absolute;
              top: 12px;
              right: 12px;
              z-index: 2;
            }

            .quick-actions-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.6);
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
              opacity: 0;
              transform: translateY(20px);
              transition: all 0.3s ease;

              .action-btn {
                backdrop-filter: blur(10px);
                background: rgba(255, 255, 255, 0.2);
                border: 1px solid rgba(255, 255, 255, 0.3);

                &:hover {
                  background: rgba(255, 255, 255, 0.3);
                  transform: scale(1.1);
                }
              }
            }
          }

          .book-info-premium {
            padding: 20px;

            .book-title-premium {
              font-size: 1.1rem;
              font-weight: 700;
              color: #2d3748;
              margin-bottom: 8px;
              line-height: 1.3;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            .book-author-premium {
              color: #718096;
              font-size: 0.95rem;
              margin-bottom: 12px;
            }

            .book-meta-premium {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;

              .meta-item {
                display: flex;
                align-items: center;
                gap: 4px;
                color: #a0aec0;
                font-size: 0.85rem;
              }
            }

            .book-rating {
              display: flex;
              align-items: center;
              gap: 8px;

              .rating-text {
                font-size: 0.9rem;
                color: #718096;
                font-weight: 600;
              }
            }
          }

          .card-actions-premium {
            padding: 16px 20px;
            border-top: 1px solid #e2e8f0;

            .primary-action-btn {
              flex: 1;
              border-radius: 12px;
              font-weight: 600;

              &:hover {
                transform: translateY(-1px);
              }
            }

            .info-btn {
              transition: all 0.3s ease;

              &:hover {
                background: rgba(102, 126, 234, 0.1);
              }
            }
          }
        }
      }
    }
  }

  .books-list-view-premium {
    .list-container {
      display: flex;
      flex-direction: column;
      gap: 16px;

      .book-list-item-premium {
        background: white;
        border-radius: 16px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        transition: all 0.3s ease;
        animation: bookListAppear 0.5s ease-out both;
        animation-delay: var(--delay);
        cursor: pointer;

        .list-background {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background:
            linear-gradient(90deg, rgba(102, 126, 234, 0.02) 0%, transparent 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        &:hover {
          transform: translateX(8px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);

          .list-background {
            opacity: 1;
          }
        }

        .list-content {
          padding: 24px;
          display: flex;
          gap: 24px;
          position: relative;
          z-index: 2;

          .book-cover-list {
            flex-shrink: 0;

            .cover-list-img {
              width: 80px;
              height: 110px;
              border-radius: 8px;
            }
          }

          .book-info-list {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 8px;

            .book-header-list {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;

              .book-title-list {
                font-size: 1.2rem;
                font-weight: 700;
                color: #2d3748;
                margin: 0;
              }
            }

            .book-author-list {
              color: #718096;
              font-size: 1rem;
            }

            .book-meta-list {
              display: flex;
              align-items: center;
              gap: 8px;
              color: #a0aec0;
              font-size: 0.9rem;

              .meta-item {
                display: flex;
                align-items: center;
                gap: 4px;
              }

              .meta-separator {
                margin: 0 4px;
              }
            }

            .book-description-list {
              color: #718096;
              font-size: 0.95rem;
              line-height: 1.5;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            .book-footer-list {
              margin-top: auto;

              .rating-list {
                display: flex;
                align-items: center;
                gap: 8px;

                .rating-count {
                  color: #a0aec0;
                  font-size: 0.85rem;
                }
              }
            }
          }

          .book-actions-list {
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            gap: 8px;
            align-items: flex-end;

            .action-btn-list {
              border-radius: 8px;
              min-width: 120px;

              &:hover {
                transform: translateY(-1px);
              }
            }

            .details-btn-list,
            .favorite-btn-list {
              transition: all 0.3s ease;

              &:hover {
                background: rgba(102, 126, 234, 0.1);
              }
            }
          }
        }
      }
    }
  }

  .empty-state-premium {
    text-align: center;
    padding: 80px 24px;

    .empty-illustration {
      position: relative;
      margin-bottom: 32px;
      display: inline-block;

      .q-icon {
        color: #cbd5e0;
        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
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
          background: #cbd5e0;
          border-radius: 50%;
          animation: particleFloat 3s ease-in-out infinite;

          &:nth-child(1) { top: -40px; left: -20px; animation-delay: 0s; }
          &:nth-child(2) { top: -30px; right: -25px; animation-delay: 0.5s; }
          &:nth-child(3) { bottom: -35px; left: -15px; animation-delay: 1s; }
          &:nth-child(4) { bottom: -25px; right: -30px; animation-delay: 1.5s; }
          &:nth-child(5) { top: 0; left: -50px; animation-delay: 2s; }
          &:nth-child(6) { top: 0; right: -50px; animation-delay: 2.5s; }
          &:nth-child(7) { bottom: 0; left: -40px; animation-delay: 1.2s; }
          &:nth-child(8) { bottom: 0; right: -40px; animation-delay: 1.8s; }
        }
      }
    }

    .empty-content {
      .empty-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: #4a5568;
        margin-bottom: 12px;
      }

      .empty-message {
        color: #718096;
        font-size: 1rem;
        margin-bottom: 24px;
        line-height: 1.5;
      }

      .empty-actions {
        display: flex;
        gap: 12px;
        justify-content: center;
        flex-wrap: wrap;
      }
    }
  }
}

// Pagination premium
.pagination-container-premium {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 40px;

  .pagination-premium {
    .q-btn {
      border-radius: 8px;

      &:hover {
        transform: translateY(-1px);
      }
    }
  }

  .pagination-info {
    color: #718096;
    font-size: 0.9rem;
  }
}

// Dialog premium
.book-dialog-premium {
  .book-details-card {
    max-width: 900px;
    border-radius: 24px;
    backdrop-filter: blur(20px);
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.3);
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
    position: relative;
    overflow: hidden;

    .dialog-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 20% 80%, rgba(102, 126, 234, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(118, 75, 162, 0.05) 0%, transparent 50%);
    }

    .book-details-premium {
      position: relative;
      z-index: 2;

      .details-header {
        display: flex;
        justify-content: flex-end;
        padding: 20px 20px 0;

        .close-btn {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);

          &:hover {
            background: rgba(255, 255, 255, 0.9);
          }
        }
      }

      .details-content {
        display: flex;
        gap: 32px;
        padding: 0 32px 32px;

        .book-cover-detail {
          flex-shrink: 0;

          .cover-container-detail {
            position: relative;

            .cover-detail-img {
              width: 200px;
              border-radius: 16px;
              box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
            }

            .cover-glow-detail {
              position: absolute;
              top: -10px;
              left: -10px;
              right: -10px;
              bottom: -10px;
              background:
                radial-gradient(circle, rgba(102, 126, 234, 0.2) 0%, transparent 70%);
              border-radius: 20px;
              z-index: -1;
            }
          }
        }

        .book-info-detail {
          flex: 1;

          .info-header-detail {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 16px;

            .title-detail {
              font-size: 1.8rem;
              font-weight: 700;
              color: #2d3748;
              margin: 0;
              line-height: 1.3;
            }
          }

          .author-detail {
            font-size: 1.1rem;
            color: #718096;
            margin-bottom: 16px;
          }

          .rating-detail {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 24px;

            .rating-value {
              font-size: 1.1rem;
              font-weight: 600;
              color: #2d3748;
            }

            .rating-reviews {
              color: #a0aec0;
              font-size: 0.9rem;
            }
          }

          .details-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 16px;
            margin-bottom: 24px;

            .detail-item {
              display: flex;
              gap: 12px;
              padding: 16px;
              background: rgba(248, 250, 252, 0.8);
              border-radius: 12px;

              .q-icon {
                color: var(--q-primary);
                margin-top: 2px;
              }

              .detail-label {
                font-size: 0.85rem;
                color: #a0aec0;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 4px;
              }

              .detail-value {
                font-size: 0.95rem;
                color: #4a5568;
                font-weight: 500;
              }
            }
          }

          .synopsis-detail {
            .synopsis-title {
              font-size: 1.1rem;
              font-weight: 700;
              color: #2d3748;
              margin-bottom: 12px;
            }

            .synopsis-text {
              color: #718096;
              line-height: 1.6;
              font-size: 0.95rem;
            }
          }
        }
      }

      .details-actions {
        padding: 0 32px 32px;
        display: flex;
        gap: 16px;

        .primary-detail-btn {
          flex: 1;
          border-radius: 12px;
          padding: 16px 24px;
          font-weight: 600;
          font-size: 1rem;

          &:hover {
            transform: translateY(-2px);
          }
        }

        .secondary-detail-btn {
          border-radius: 12px;
          padding: 16px 24px;
          font-weight: 600;

          &:hover {
            background: rgba(102, 126, 234, 0.1);
          }
        }
      }
    }
  }
}

// Voice search dialog
.voice-dialog {
  .voice-card {
    border-radius: 20px;
    backdrop-filter: blur(20px);
    background: rgba(255, 255, 255, 0.95);
    min-width: 400px;
    text-align: center;

    .voice-content {
      padding: 40px;

      .voice-animation {
        position: relative;
        display: inline-block;
        margin-bottom: 24px;

        .voice-circle {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 100px;
          height: 100px;
          border: 3px solid var(--q-primary);
          border-radius: 50%;
          opacity: 0.3;

          &.listening {
            animation: voicePulse 1.5s ease-in-out infinite;
          }
        }

        .q-icon {
          color: var(--q-primary);
          position: relative;
          z-index: 2;
        }
      }
    }
  }
}

// Animações premium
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

@keyframes bookCardAppear {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes bookListAppear {
  0% {
    opacity: 0;
    transform: translateX(-30px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes particleFloat {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.6;
  }
  50% {
    transform: translateY(-10px) scale(1.2);
    opacity: 1;
  }
}

@keyframes voicePulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.3;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0.1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.3;
  }
}

// Responsividade premium
@media (max-width: 1200px) {
  .books-grid-premium .books-grid-container {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

@media (max-width: 768px) {
  .books-page-premium {
    padding: 16px;
  }

  .page-header-premium .header-content {
    padding: 24px;

    .title-section {
      flex-direction: column;
      text-align: center;
      gap: 16px;

      .text-content .main-title {
        font-size: 2rem;

        .title-accent {
          display: block;
          margin: 8px 0 0 0;
        }
      }

      .stats-preview {
        justify-content: center;
      }
    }

    .view-controls {
      justify-content: center;
      margin-top: 16px;
    }
  }

  .search-section-premium .search-card-premium .search-content {
    padding: 20px;

    .main-search-row {
      flex-direction: column;
      gap: 16px;

      .quick-filters {
        flex-direction: column;

        .filter-select {
          min-width: auto;
        }
      }
    }

    .advanced-filters-premium .filters-grid {
      grid-template-columns: 1fr;
    }
  }

  .results-header-premium {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .books-grid-premium .books-grid-container {
    grid-template-columns: 1fr;
  }

  .books-list-view-premium .book-list-item-premium .list-content {
    flex-direction: column;
    gap: 16px;

    .book-cover-list {
      align-self: center;
    }

    .book-actions-list {
      flex-direction: row;
      justify-content: center;
      gap: 12px;
    }
  }

  .book-dialog-premium .book-details-card .book-details-premium .details-content {
    flex-direction: column;
    padding: 0 20px 20px;

    .book-cover-detail {
      align-self: center;
    }

    .details-actions {
      padding: 0 20px 20px;
      flex-direction: column;
    }
  }
}

// Modo escuro premium
body.body--dark {
  .books-page-premium {
    background:
      radial-gradient(ellipse at top left, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at bottom right, rgba(118, 75, 162, 0.15) 0%, transparent 50%),
      linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  }

  .search-card-premium,
  .book-card-premium,
  .book-list-item-premium {
    background: rgba(45, 55, 72, 0.9) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;

    .book-title-premium,
    .book-title-list,
    .title-detail {
      color: #f7fafc !important;
    }

    .book-author-premium,
    .book-author-list,
    .author-detail {
      color: #a0aec0 !important;
    }
  }

  .book-details-card {
    background: rgba(45, 55, 72, 0.95) !important;

    .details-grid .detail-item {
      background: rgba(26, 32, 44, 0.5) !important;
    }
  }
}
</style>
