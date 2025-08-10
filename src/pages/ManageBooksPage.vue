<template>
  <q-page class="manage-books-page-premium">
    <div class="page-container-premium">
      <!-- Header da página premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="breadcrumb-nav">
                  <q-icon name="dashboard" class="breadcrumb-icon" />
                  <span class="breadcrumb-text">Dashboard</span>
                  <q-icon name="chevron_right" class="breadcrumb-divider" />
                  <span class="breadcrumb-current">Gerenciar Biblioteca</span>
                </div>
                <div class="main-title-container">
                  <h1 class="main-title">
                    Biblioteca Digital
                    <div class="title-badges">
                      <q-chip color="primary" text-color="white" size="sm">ADMIN</q-chip>
                      <q-chip :color="connectionStatus === 'connected' ? 'positive' : (connectionStatus === 'offline' ? 'negative' : 'warning')" text-color="white" size="sm">
                        {{ connectionStatusText }}
                      </q-chip>
                    </div>
                  </h1>
                  <p class="subtitle">Gerencie todo o acervo digital da biblioteca</p>
                </div>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="header-actions">
                <q-btn
                  color="primary"
                  icon="add"
                  label="Novo Livro"
                  @click="showAddBookDialog"
                  class="action-btn-primary"
                  no-caps
                />
                <q-btn-dropdown color="secondary" icon="more_vert" class="action-btn-secondary">
                  <q-list>
                    <q-item clickable @click="showManageCategoriesDialog">
                      <q-item-section avatar>
                        <q-icon name="category" />
                      </q-item-section>
                      <q-item-section>Gerenciar Categorias</q-item-section>
                    </q-item>
                    <q-item clickable @click="showManagePublishersDialog">
                      <q-item-section avatar>
                        <q-icon name="business" />
                      </q-item-section>
                      <q-item-section>Gerenciar Editoras</q-item-section>
                    </q-item>
                    <q-separator />
                    <q-item clickable @click="importBooks">
                      <q-item-section avatar>
                        <q-icon name="cloud_upload" />
                      </q-item-section>
                      <q-item-section>Importar Livros</q-item-section>
                    </q-item>
                    <q-item clickable @click="exportBooks">
                      <q-item-section avatar>
                        <q-icon name="cloud_download" />
                      </q-item-section>
                      <q-item-section>Exportar Dados</q-item-section>
                    </q-item>
                  </q-list>
                </q-btn-dropdown>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Grid Premium -->
      <div class="stats-grid-premium">
        <q-card class="stat-card-premium total-books">
          <q-card-section>
            <div class="stat-content">
              <div class="stat-icon-container">
                <q-icon name="library_books" class="stat-icon" />
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalBooks }}</div>
                <div class="stat-label">Total de Livros</div>
                <div class="stat-trend positive">+{{ newBooksThisMonth }} este mês</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card-premium available-books">
          <q-card-section>
            <div class="stat-content">
              <div class="stat-icon-container">
                <q-icon name="check_circle" class="stat-icon" />
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ availableBooks }}</div>
                <div class="stat-label">Livros Disponíveis</div>
                <div class="stat-trend">{{ availabilityPercentage }}% do acervo</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card-premium total-pages">
          <q-card-section>
            <div class="stat-content">
              <div class="stat-icon-container">
                <q-icon name="description" class="stat-icon" />
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalPagesSum.toLocaleString() }}</div>
                <div class="stat-label">Total de Páginas</div>
                <div class="stat-trend">{{ avgPagesPerBook }} páginas/livro</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card-premium categories">
          <q-card-section>
            <div class="stat-content">
              <div class="stat-icon-container">
                <q-icon name="category" class="stat-icon" />
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalCategories }}</div>
                <div class="stat-label">Categorias</div>
                <div class="stat-trend">{{ mostPopularCategory }}</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Search and Filters Premium -->
      <div class="search-section-premium">
        <q-card class="search-card-premium">
          <q-card-section class="search-content">
            <div class="search-header">
              <h3 class="search-title">
                <q-icon name="search" class="q-mr-sm" />
                Buscar e Filtrar Livros
              </h3>
              <q-btn
                flat
                round
                icon="tune"
                @click="showAdvancedFilters = !showAdvancedFilters"
                :color="showAdvancedFilters ? 'primary' : 'grey'"
                class="filter-toggle-btn"
              >
                <q-tooltip>{{ showAdvancedFilters ? 'Ocultar' : 'Mostrar' }} filtros avançados</q-tooltip>
              </q-btn>
            </div>

            <div class="main-search-row">
              <div class="search-input-container">
                <q-input
                  v-model="searchQuery"
                  placeholder="Buscar por título, autor, ISBN ou descrição..."
                  outlined
                  clearable
                  class="main-search-input"
                  @input="filterBooks"
                >
                  <template v-slot:prepend>
                    <q-icon name="search" class="search-input-icon" />
                  </template>
                </q-input>
              </div>

              <div class="quick-filters">
                <q-select
                  v-model="statusFilter"
                  :options="quickFilters"
                  option-label="label"
                  option-value="value"
                  outlined
                  clearable
                  placeholder="Status"
                  emit-value
                  map-options
                  class="filter-select"
                  @update:model-value="filterBooks"
                />
                <q-select
                  v-model="sortBy"
                  :options="sortOptions"
                  outlined
                  placeholder="Ordenar por"
                  emit-value
                  map-options
                  class="filter-select"
                  @update:model-value="sortBooks"
                />
                <q-btn-toggle
                  v-model="viewMode"
                  :options="viewModeOptions"
                  color="primary"
                  class="view-toggle-premium"
                />
              </div>
            </div>

            <!-- Filtros avançados premium -->
            <q-slide-transition>
              <div v-show="showAdvancedFilters" class="advanced-filters-premium">
                <q-separator class="filter-separator" />
                <div class="advanced-filters-header">
                  <h4 class="filters-title">Filtros Avançados</h4>
                  <q-btn flat size="sm" label="Limpar Tudo" @click="clearAllFilters" class="clear-filters-btn" />
                </div>
                <div class="filters-grid">
                  <div class="filter-group">
                    <label class="filter-label">Categoria</label>
                    <q-select
                      v-model="selectedCategory"
                      :options="categoryOptions"
                      outlined
                      clearable
                      placeholder="Selecione uma categoria"
                      emit-value
                      map-options
                      class="filter-input"
                      @update:model-value="filterBooks"
                    />
                  </div>
                  <div class="filter-group">
                    <label class="filter-label">Editora</label>
                    <q-select
                      v-model="selectedPublisher"
                      :options="publisherOptions"
                      outlined
                      clearable
                      placeholder="Selecione uma editora"
                      emit-value
                      map-options
                      class="filter-input"
                      @update:model-value="filterBooks"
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
                      :max="new Date().getFullYear()"
                      class="filter-input"
                      @update:model-value="filterBooks"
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
                      :max="new Date().getFullYear()"
                      class="filter-input"
                      @update:model-value="filterBooks"
                    />
                  </div>
                </div>
              </div>
            </q-slide-transition>
          </q-card-section>
        </q-card>

        <!-- Results Summary -->
        <div class="results-summary">
          <div class="summary-info">
            <span class="results-count">
              {{ filteredBooks.length }} de {{ books.length }} livros
            </span>
            <span v-if="searchQuery || statusFilter !== 'all'" class="filter-indicator">
              (filtrado)
              <q-btn flat dense size="sm" icon="clear" @click="clearSearch" color="grey-6">
                <q-tooltip>Limpar filtros</q-tooltip>
              </q-btn>
            </span>
          </div>
          <div v-if="selectedBooks.length > 0" class="bulk-actions">
            <q-btn-dropdown color="primary" :label="`${selectedBooks.length} selecionados`" icon="checklist">
              <q-list>
                <q-item clickable @click="bulkEdit">
                  <q-item-section avatar><q-icon name="edit" /></q-item-section>
                  <q-item-section>Editar em Lote</q-item-section>
                </q-item>
                <q-item clickable @click="bulkDelete">
                  <q-item-section avatar><q-icon name="delete" /></q-item-section>
                  <q-item-section>Excluir Selecionados</q-item-section>
                </q-item>
                <q-item clickable @click="bulkExport">
                  <q-item-section avatar><q-icon name="download" /></q-item-section>
                  <q-item-section>Exportar Selecionados</q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
          </div>
        </div>
      </div>

      <!-- Content Section Premium -->
      <div class="content-section-premium">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state-premium">
          <div class="loading-animation">
            <q-spinner-dots size="60px" color="primary" />
            <div class="loading-text">
              <h3>Carregando biblioteca...</h3>
              <p>Organizando seu acervo digital</p>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredBooks.length === 0 && !loading" class="empty-state-premium">
          <div class="empty-illustration">
            <q-icon name="library_books" size="120px" color="grey-4" />
          </div>
          <div class="empty-content">
            <h2 class="empty-title">
              {{ searchQuery ? 'Nenhum livro encontrado' : 'Sua biblioteca está vazia' }}
            </h2>
            <p class="empty-message">
              {{ searchQuery
                ? 'Tente ajustar os filtros de pesquisa ou adicionar novos livros ao acervo'
                : 'Comece adicionando seu primeiro livro e construa uma biblioteca digital incrível'
              }}
            </p>
            <div class="empty-actions">
              <q-btn
                v-if="!searchQuery"
                color="primary"
                icon="add"
                label="Adicionar Primeiro Livro"
                @click="showAddBookDialog"
                size="lg"
                class="empty-action-btn"
                no-caps
              />
              <q-btn
                v-else
                flat
                color="primary"
                icon="clear"
                label="Limpar Filtros"
                @click="clearSearch"
                size="lg"
                class="empty-action-btn"
                no-caps
              />
            </div>
          </div>
        </div>

        <!-- Books Grid/List -->
        <div v-else class="books-container">
          <!-- Grid View -->
          <div v-if="viewMode === 'grid'" class="books-grid-premium">
            <q-card
              v-for="book in paginatedBooks"
              :key="book.id"
              class="book-card-premium"
              :class="{ 'selected': selectedBooks.includes(book.id) }"
            >
              <div class="book-card-header">
                <q-checkbox
                  v-model="selectedBooks"
                  :val="book.id"
                  class="selection-checkbox"
                />
                <q-btn-dropdown flat round icon="more_vert" class="book-menu-btn">
                  <q-list>
                    <q-item clickable @click="editBook(book)">
                      <q-item-section avatar><q-icon name="edit" /></q-item-section>
                      <q-item-section>Editar</q-item-section>
                    </q-item>
                    <q-item clickable @click="viewBookDetails(book)">
                      <q-item-section avatar><q-icon name="visibility" /></q-item-section>
                      <q-item-section>Visualizar</q-item-section>
                    </q-item>
                    <q-item clickable @click="duplicateBook(book)">
                      <q-item-section avatar><q-icon name="content_copy" /></q-item-section>
                      <q-item-section>Duplicar</q-item-section>
                    </q-item>
                    <q-separator />
                    <q-item clickable @click="deleteBook(book)" class="text-negative">
                      <q-item-section avatar><q-icon name="delete" /></q-item-section>
                      <q-item-section>Excluir</q-item-section>
                    </q-item>
                  </q-list>
                </q-btn-dropdown>
              </div>

              <div class="book-cover-container">
                <img
                  :src="book.capa_url || '/images/book-placeholder.png'"
                  :alt="book.titulo"
                  class="book-cover"
                  @error="handleImageError"
                />
                <div class="book-overlay">
                  <q-btn
                    round
                    color="primary"
                    icon="visibility"
                    @click="viewBookDetails(book)"
                    class="overlay-btn"
                  />
                </div>
              </div>

              <q-card-section class="book-info">
                <h4 class="book-title">{{ book.titulo }}</h4>
                <p class="book-author">{{ book.autor }}</p>
                <div class="book-meta">
                  <div class="meta-item">
                    <q-icon name="category" size="16px" />
                    <span>{{ getCategoryName(book.categoria_id) || 'Sem categoria' }}</span>
                  </div>
                  <div class="meta-item" v-if="book.ano_publicacao">
                    <q-icon name="event" size="16px" />
                    <span>{{ book.ano_publicacao }}</span>
                  </div>
                  <div class="meta-item" v-if="book.edicao">
                    <q-icon name="auto_stories" size="16px" />
                    <span>{{ book.edicao }} edição</span>
                  </div>
                  <div class="meta-item" v-if="book.arquivo_tipo">
                    <q-icon name="description" size="16px" />
                    <span>{{ getFileTypeDisplay(book.arquivo_tipo) }}</span>
                  </div>
                  <div class="meta-item" v-if="book.arquivo_tamanho">
                    <q-icon name="data_usage" size="16px" />
                    <span>{{ formatFileSize(book.arquivo_tamanho) }}</span>
                  </div>
                </div>
                <div class="book-status">
                  <q-chip
                    :color="book.disponivel ? 'positive' : 'negative'"
                    text-color="white"
                    size="sm"
                  >
                    {{ book.disponivel ? 'Disponível' : 'Indisponível' }}
                  </q-chip>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <!-- List View -->
          <div v-else class="books-list-premium">
            <q-card class="list-container">
              <q-list separator>
                <q-item
                  v-for="book in paginatedBooks"
                  :key="book.id"
                  class="book-item-premium"
                  :class="{ 'selected': selectedBooks.includes(book.id) }"
                >
                  <q-item-section avatar>
                    <q-checkbox v-model="selectedBooks" :val="book.id" />
                  </q-item-section>

                  <q-item-section avatar>
                    <q-avatar rounded size="60px">
                      <img
                        :src="book.capa_url || '/images/book-placeholder.png'"
                        :alt="book.titulo"
                        @error="handleImageError"
                      />
                    </q-avatar>
                  </q-item-section>

                  <q-item-section>
                    <q-item-label class="book-title-list">{{ book.titulo }}</q-item-label>
                    <q-item-label caption class="book-author-list">{{ book.autor }}</q-item-label>
                    <q-item-label caption class="book-meta-list">
                      <span>{{ getCategoryName(book.categoria_id) || 'Sem categoria' }}</span>
                      <q-separator vertical class="q-mx-sm" />
                      <span>{{ book.ano_publicacao || 'N/A' }}</span>
                      <span v-if="book.edicao">
                        <q-separator vertical class="q-mx-sm" />
                        <span>{{ book.edicao }} ed.</span>
                      </span>
                      <q-separator vertical class="q-mx-sm" />
                      <span>ISBN: {{ book.isbn || 'N/A' }}</span>
                      <span v-if="book.arquivo_tipo">
                        <q-separator vertical class="q-mx-sm" />
                        <span>{{ getFileTypeDisplay(book.arquivo_tipo) }}</span>
                      </span>
                      <span v-if="book.arquivo_tamanho">
                        <q-separator vertical class="q-mx-sm" />
                        <span>{{ formatFileSize(book.arquivo_tamanho) }}</span>
                      </span>
                    </q-item-label>
                  </q-item-section>

                  <q-item-section side>
                    <div class="list-item-actions">
                      <q-chip
                        :color="book.disponivel ? 'positive' : 'negative'"
                        text-color="white"
                        size="sm"
                        class="status-chip"
                      >
                        {{ book.disponivel ? 'Disponível' : 'Indisponível' }}
                      </q-chip>
                      <div class="action-buttons">
                        <q-btn flat round icon="edit" @click="editBook(book)" color="primary" size="sm">
                          <q-tooltip>Editar</q-tooltip>
                        </q-btn>
                        <q-btn flat round icon="visibility" @click="viewBookDetails(book)" color="info" size="sm">
                          <q-tooltip>Visualizar</q-tooltip>
                        </q-btn>
                        <q-btn flat round icon="delete" @click="deleteBook(book)" color="negative" size="sm">
                          <q-tooltip>Excluir</q-tooltip>
                        </q-btn>
                      </div>
                    </div>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-card>
          </div>

          <!-- Pagination -->
          <div class="pagination-container">
            <q-pagination
              v-model="currentPage"
              :max="totalPages"
              direction-links
              boundary-links
              color="primary"
              size="lg"
              class="pagination-premium"
            />
            <div class="pagination-info">
              Mostrando {{ ((currentPage - 1) * itemsPerPage) + 1 }} a
              {{ Math.min(currentPage * itemsPerPage, filteredBooks.length) }}
              de {{ filteredBooks.length }} livros
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog para adicionar/editar livro -->
    <q-dialog v-model="showBookDialog" persistent maximized>
      <q-card class="book-dialog">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon :name="editingBook ? 'edit' : 'add'" class="q-mr-sm" />
            {{ editingBook ? 'Editar Livro' : 'Adicionar Novo Livro' }}
          </div>
          <q-btn flat round dense icon="close" @click="closeBookDialog" />
        </q-card-section>

        <q-card-section class="dialog-content">
          <q-form @submit="saveBook" class="book-form">
            <div class="form-container">
              <!-- Upload Section -->
              <div class="upload-section">
                <div class="upload-group">
                  <div class="upload-area cover-upload">
                    <label class="form-label">Capa do Livro</label>
                    <div class="upload-container">
                      <div v-if="bookForm.capa_url || coverPreview" class="image-preview">
                        <img
                          :src="coverPreview || bookForm.capa_url"
                          alt="Capa do livro"
                          class="preview-image"
                        />
                        <div class="image-overlay">
                          <q-btn
                            round
                            color="negative"
                            icon="delete"
                            size="sm"
                            @click="removeCover"
                            class="remove-btn"
                          />
                        </div>
                      </div>
                      <div v-else class="upload-placeholder" @click="$refs.coverInput.click()">
                        <q-icon name="image" size="48px" color="grey-5" />
                        <p>Clique para adicionar capa</p>
                        <p class="upload-hint">JPG, PNG até 5MB</p>
                      </div>
                      <input
                        ref="coverInput"
                        type="file"
                        accept="image/*"
                        @change="handleCoverUpload"
                        style="display: none"
                      />
                      <div class="upload-actions" v-if="!coverPreview && !bookForm.capa_url">
                        <q-btn
                          outline
                          color="primary"
                          icon="cloud_upload"
                          label="Selecionar Capa"
                          @click="$refs.coverInput.click()"
                          :loading="uploadingCover"
                          :disable="uploadingCover"
                          class="upload-btn"
                        />
                      </div>
                    </div>
                  </div>

                  <div class="upload-area file-upload">
                    <label class="form-label">Arquivo do Livro</label>
                    <div class="upload-container">
                      <div v-if="bookForm.arquivo_url || selectedFile" class="file-preview">
                        <div class="file-info">
                          <q-icon
                            :name="getFileIcon(selectedFile?.type || bookForm.arquivo_tipo)"
                            size="48px"
                            :color="getFileIconColor(selectedFile?.type || bookForm.arquivo_tipo)"
                          />
                          <div class="file-details">
                            <p class="file-name">
                              {{ selectedFile?.name || getFileNameFromUrl(bookForm.arquivo_url) || 'Arquivo carregado' }}
                            </p>
                            <p class="file-size">
                              {{ formatFileSize(selectedFile?.size || bookForm.arquivo_tamanho || 0) }}
                            </p>
                            <p class="file-type" v-if="selectedFile?.type || bookForm.arquivo_tipo">
                              {{ getFileTypeDisplay(selectedFile?.type || bookForm.arquivo_tipo) }}
                            </p>
                          </div>
                        </div>
                        <q-btn
                          round
                          color="negative"
                          icon="delete"
                          size="sm"
                          @click="removeFile"
                          class="remove-file-btn"
                        />
                      </div>
                      <div v-else class="upload-placeholder" @click="$refs.fileInput.click()">
                        <q-icon name="description" size="48px" color="grey-5" />
                        <p>Clique para adicionar arquivo</p>
                        <p class="upload-hint">PDF, EPUB até 50MB</p>
                      </div>
                      <input
                        ref="fileInput"
                        type="file"
                        accept=".pdf,.epub,.mobi"
                        @change="handleFileUpload"
                        style="display: none"
                      />
                      <div class="upload-actions" v-if="!selectedFile && !bookForm.arquivo_url">
                        <q-btn
                          outline
                          color="secondary"
                          icon="attach_file"
                          label="Selecionar Arquivo"
                          @click="$refs.fileInput.click()"
                          :loading="uploadingFile"
                          :disable="uploadingFile"
                          class="upload-btn"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Form Fields -->
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Título *</label>
                  <q-input
                    v-model="bookForm.titulo"
                    outlined
                    required
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Autor *</label>
                  <q-input
                    v-model="bookForm.autor"
                    outlined
                    required
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">ISBN</label>
                  <q-input
                    v-model="bookForm.isbn"
                    outlined
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Edição</label>
                  <q-input
                    v-model="bookForm.edicao"
                    outlined
                    placeholder="Ex: 1ª, 2ª, 3ª"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Ano de Publicação</label>
                  <q-input
                    v-model="bookForm.ano_publicacao"
                    type="number"
                    outlined
                    :min="1800"
                    :max="new Date().getFullYear()"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Categoria</label>
                  <q-select
                    v-model="bookForm.categoria_id"
                    :options="categoryOptions"
                    option-label="label"
                    option-value="value"
                    outlined
                    emit-value
                    map-options
                    clearable
                    placeholder="Selecione uma categoria"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Editora</label>
                  <q-select
                    v-model="bookForm.editora_id"
                    :options="publisherOptions"
                    option-label="label"
                    option-value="value"
                    outlined
                    emit-value
                    map-options
                    clearable
                    placeholder="Selecione uma editora"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Total de Páginas</label>
                  <q-input
                    v-model="bookForm.total_paginas"
                    type="number"
                    outlined
                    min="1"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Disponível</label>
                  <q-toggle
                    v-model="bookForm.disponivel"
                    color="primary"
                    size="lg"
                    class="q-mt-sm"
                  />
                </div>

                <div class="form-group span-full">
                  <label class="form-label">Descrição</label>
                  <q-input
                    v-model="bookForm.descricao"
                    type="textarea"
                    outlined
                    rows="4"
                    placeholder="Descrição do livro, sinopse, resumo..."
                    class="form-input"
                  />
                </div>
              </div>
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions class="dialog-actions">
          <q-btn flat label="Cancelar" @click="closeBookDialog" />
          <q-btn
            color="primary"
            :label="editingBook ? 'Atualizar' : 'Adicionar'"
            @click="saveBook"
            :loading="savingBook"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog para visualizar detalhes do livro -->
    <q-dialog v-model="showDetailsDialog" maximized>
      <q-card class="book-details-dialog">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="visibility" class="q-mr-sm" />
            Detalhes do Livro
          </div>
          <q-btn flat round dense icon="close" @click="showDetailsDialog = false" />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedBook">
          <div class="details-container">
            <div class="book-cover-section">
              <img
                :src="selectedBook.capa_url || '/images/book-placeholder.png'"
                :alt="selectedBook.titulo"
                class="details-cover"
              />
            </div>
            <div class="book-info-section">
              <h3 class="details-title">{{ selectedBook.titulo }}</h3>
              <p class="details-author">{{ selectedBook.autor }}</p>

              <div class="details-meta">
                <div class="meta-row">
                  <strong>ISBN:</strong> {{ selectedBook.isbn || 'N/A' }}
                </div>
                <div class="meta-row" v-if="selectedBook.edicao">
                  <strong>Edição:</strong> {{ selectedBook.edicao }}
                </div>
                <div class="meta-row">
                  <strong>Ano:</strong> {{ selectedBook.ano_publicacao || 'N/A' }}
                </div>
                <div class="meta-row" v-if="selectedBook.categoria_id">
                  <strong>Categoria:</strong> {{ getCategoryName(selectedBook.categoria_id) }}
                </div>
                <div class="meta-row" v-if="selectedBook.editora_id">
                  <strong>Editora:</strong> {{ getPublisherName(selectedBook.editora_id) }}
                </div>
                <div class="meta-row">
                  <strong>Páginas:</strong> {{ selectedBook.total_paginas || 'N/A' }}
                </div>
                <div class="meta-row" v-if="selectedBook.total_paginas_processadas > 0">
                  <strong>Páginas Processadas:</strong> {{ selectedBook.total_paginas_processadas }}
                </div>
                <div class="meta-row" v-if="selectedBook.arquivo_tipo">
                  <strong>Tipo de Arquivo:</strong> {{ getFileTypeDisplay(selectedBook.arquivo_tipo) }}
                </div>
                <div class="meta-row" v-if="selectedBook.arquivo_tamanho">
                  <strong>Tamanho do Arquivo:</strong> {{ formatFileSize(selectedBook.arquivo_tamanho) }}
                </div>
                <div class="meta-row">
                  <strong>Status:</strong>
                  <q-chip
                    :color="selectedBook.disponivel ? 'positive' : 'negative'"
                    text-color="white"
                    size="sm"
                  >
                    {{ selectedBook.disponivel ? 'Disponível' : 'Indisponível' }}
                  </q-chip>
                </div>
              </div>

              <div class="details-description" v-if="selectedBook.descricao">
                <h4>Descrição</h4>
                <p>{{ selectedBook.descricao }}</p>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Dialog para gerenciar categorias -->
    <q-dialog v-model="showCategoriesDialog" persistent>
      <q-card class="management-dialog">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="category" class="q-mr-sm" />
            Gerenciar Categorias
          </div>
          <q-btn flat round dense icon="close" @click="showCategoriesDialog = false" />
        </q-card-section>

        <q-card-section class="dialog-content">
          <div class="management-container">
            <!-- Formulário para nova categoria -->
            <div class="add-form-section">
              <h4 class="section-title">
                <q-icon name="add" class="q-mr-sm" />
                {{ editingCategory ? 'Editar Categoria' : 'Nova Categoria' }}
              </h4>
              <q-form @submit="saveCategory" class="add-form">
                <div class="form-row">
                  <q-input
                    v-model="categoryForm.nome"
                    label="Nome da Categoria"
                    outlined
                    required
                    class="form-input"
                    :rules="[val => val && val.length > 0 || 'Nome é obrigatório']"
                  />
                  <q-input
                    v-model="categoryForm.descricao"
                    label="Descrição (opcional)"
                    outlined
                    class="form-input"
                  />
                  <div class="form-actions">
                    <q-btn
                      v-if="editingCategory"
                      flat
                      label="Cancelar"
                      @click="cancelEditCategory"
                      class="q-mr-sm"
                    />
                    <q-btn
                      color="primary"
                      :label="editingCategory ? 'Atualizar' : 'Adicionar'"
                      type="submit"
                      :loading="savingCategory"
                      :disable="!categoryForm.nome?.trim()"
                    />
                  </div>
                </div>
              </q-form>
            </div>

            <!-- Lista de categorias -->
            <div class="items-list-section">
              <div class="list-header">
                <h4 class="section-title">
                  <q-icon name="list" class="q-mr-sm" />
                  Categorias Cadastradas ({{ categories.length }})
                </h4>
                <q-input
                  v-model="categorySearchQuery"
                  placeholder="Buscar categorias..."
                  outlined
                  dense
                  clearable
                  class="search-input"
                >
                  <template v-slot:prepend>
                    <q-icon name="search" />
                  </template>
                </q-input>
              </div>

              <div class="items-list">
                <div v-if="filteredCategories.length === 0" class="empty-list">
                  <q-icon name="category" size="48px" color="grey-4" />
                  <p>{{ categorySearchQuery ? 'Nenhuma categoria encontrada' : 'Nenhuma categoria cadastrada' }}</p>
                </div>
                <q-card
                  v-else
                  v-for="category in filteredCategories"
                  :key="category.id"
                  class="item-card"
                  :class="{ 'editing': editingCategory && editingCategory.id === category.id }"
                >
                  <q-card-section class="item-content">
                    <div class="item-info">
                      <h5 class="item-name">{{ category.nome }}</h5>
                      <p class="item-description" v-if="category.descricao">{{ category.descricao }}</p>
                      <div class="item-meta">
                        <q-chip size="sm" color="primary" text-color="white">
                          {{ getBooksCountByCategory(category.id) }} livros
                        </q-chip>
                      </div>
                    </div>
                    <div class="item-actions">
                      <q-btn flat round icon="edit" @click="editCategory(category)" color="primary" size="sm">
                        <q-tooltip>Editar</q-tooltip>
                      </q-btn>
                      <q-btn flat round icon="delete" @click="deleteCategory(category)" color="negative" size="sm">
                        <q-tooltip>Excluir</q-tooltip>
                      </q-btn>
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Dialog para gerenciar editoras -->
    <q-dialog v-model="showPublishersDialog" persistent>
      <q-card class="management-dialog">
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="business" class="q-mr-sm" />
            Gerenciar Editoras
          </div>
          <q-btn flat round dense icon="close" @click="showPublishersDialog = false" />
        </q-card-section>

        <q-card-section class="dialog-content">
          <div class="management-container">
            <!-- Formulário para nova editora -->
            <div class="add-form-section">
              <h4 class="section-title">
                <q-icon name="add" class="q-mr-sm" />
                {{ editingPublisher ? 'Editar Editora' : 'Nova Editora' }}
              </h4>
              <q-form @submit="savePublisher" class="add-form">
                <div class="form-row">
                  <q-input
                    v-model="publisherForm.nome"
                    label="Nome da Editora"
                    outlined
                    required
                    class="form-input"
                    :rules="[val => val && val.length > 0 || 'Nome é obrigatório']"
                  />
                  <q-input
                    v-model="publisherForm.descricao"
                    label="Descrição (opcional)"
                    outlined
                    class="form-input"
                  />
                  <div class="form-actions">
                    <q-btn
                      v-if="editingPublisher"
                      flat
                      label="Cancelar"
                      @click="cancelEditPublisher"
                      class="q-mr-sm"
                    />
                    <q-btn
                      color="primary"
                      :label="editingPublisher ? 'Atualizar' : 'Adicionar'"
                      type="submit"
                      :loading="savingPublisher"
                      :disable="!publisherForm.nome?.trim()"
                    />
                  </div>
                </div>
              </q-form>
            </div>

            <!-- Lista de editoras -->
            <div class="items-list-section">
              <div class="list-header">
                <h4 class="section-title">
                  <q-icon name="list" class="q-mr-sm" />
                  Editoras Cadastradas ({{ publishers.length }})
                </h4>
                <q-input
                  v-model="publisherSearchQuery"
                  placeholder="Buscar editoras..."
                  outlined
                  dense
                  clearable
                  class="search-input"
                >
                  <template v-slot:prepend>
                    <q-icon name="search" />
                  </template>
                </q-input>
              </div>

              <div class="items-list">
                <div v-if="filteredPublishers.length === 0" class="empty-list">
                  <q-icon name="business" size="48px" color="grey-4" />
                  <p>{{ publisherSearchQuery ? 'Nenhuma editora encontrada' : 'Nenhuma editora cadastrada' }}</p>
                </div>
                <q-card
                  v-else
                  v-for="publisher in filteredPublishers"
                  :key="publisher.id"
                  class="item-card"
                  :class="{ 'editing': editingPublisher && editingPublisher.id === publisher.id }"
                >
                  <q-card-section class="item-content">
                    <div class="item-info">
                      <h5 class="item-name">{{ publisher.nome }}</h5>
                      <p class="item-description" v-if="publisher.descricao">{{ publisher.descricao }}</p>
                      <div class="item-meta">
                        <q-chip size="sm" color="secondary" text-color="white">
                          {{ getBooksCountByPublisher(publisher.id) }} livros
                        </q-chip>
                      </div>
                    </div>
                    <div class="item-actions">
                      <q-btn flat round icon="edit" @click="editPublisher(publisher)" color="primary" size="sm">
                        <q-tooltip>Editar</q-tooltip>
                      </q-btn>
                      <q-btn flat round icon="delete" @click="deletePublisher(publisher)" color="negative" size="sm">
                        <q-tooltip>Excluir</q-tooltip>
                      </q-btn>
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onUnmounted } from 'vue'
import { supabase } from 'src/boot/supabase'
import { Notify, Dialog } from 'quasar'

export default defineComponent({
  name: 'ManageBooksPage',
  setup() {
    const loading = ref(false)
    const searchQuery = ref('')
    const statusFilter = ref('all')
    const sortBy = ref('titulo')
    const viewMode = ref('grid')
    const showAdvancedFilters = ref(false)
    const selectedCategory = ref(null)
    const selectedPublisher = ref(null)
    const yearFrom = ref(null)
    const yearTo = ref(null)
    const currentPage = ref(1)
    const itemsPerPage = ref(12)
    const selectedBooks = ref([])

    // Dialog state
    const showBookDialog = ref(false)
    const showDetailsDialog = ref(false)
    const showCategoriesDialog = ref(false)
    const showPublishersDialog = ref(false)
    const editingBook = ref(false)
    const savingBook = ref(false)
    const selectedBook = ref(null)

    // Categories management state
    const editingCategory = ref(null)
    const savingCategory = ref(false)
    const categorySearchQuery = ref('')
    const categoryForm = ref({
      nome: '',
      descricao: ''
    })

    // Publishers management state
    const editingPublisher = ref(null)
    const savingPublisher = ref(false)
    const publisherSearchQuery = ref('')
    const publisherForm = ref({
      nome: '',
      descricao: ''
    })

    // Form data
    const bookForm = ref({
      titulo: '',
      autor: '',
      isbn: '',
      ano_publicacao: null,
      categoria_id: null,
      editora_id: null,
      edicao: '',
      descricao: '',
      total_paginas: null,
      total_paginas_processadas: 0,
      disponivel: true,
      capa_url: '',
      arquivo_url: '',
      arquivo_path: '',
      arquivo_tipo: '',
      arquivo_tamanho: null
    })

    // Upload state
    const coverPreview = ref(null)
    const selectedFile = ref(null)
    const uploadingCover = ref(false)
    const uploadingFile = ref(false)

    // Data
    const books = ref([])
    const categories = ref([])
    const publishers = ref([])
    const isOnline = ref(navigator.onLine)
    const supabaseConnected = ref(false)
    const lastConnectionCheck = ref(null)
    const connectionCheckInterval = ref(null)

    // Computed
    const totalBooks = computed(() => books.value.length)
    const availableBooks = computed(() => books.value.filter(book => book.disponivel).length)
    const totalPagesSum = computed(() => books.value.reduce((sum, book) => sum + (book.total_paginas || 0), 0))
    const totalCategories = computed(() => categories.value.length)
    const newBooksThisMonth = computed(() => {
      const thisMonth = new Date().getMonth()
      return books.value.filter(book => {
        const bookDate = new Date(book.criado_em)
        return bookDate.getMonth() === thisMonth
      }).length
    })
    const availabilityPercentage = computed(() =>
      totalBooks.value > 0 ? Math.round((availableBooks.value / totalBooks.value) * 100) : 0
    )
    const avgPagesPerBook = computed(() =>
      totalBooks.value > 0 ? Math.round(totalPagesSum.value / totalBooks.value) : 0
    )
    const mostPopularCategory = computed(() =>
      categories.value.length > 0 ? categories.value[0]?.nome || 'N/A' : 'N/A'
    )

    // Connection status computed properties
    const connectionStatus = computed(() => {
      if (!isOnline.value) return 'offline'
      if (!supabaseConnected.value) return 'disconnected'
      return 'connected'
    })

    const connectionStatusText = computed(() => {
      switch (connectionStatus.value) {
        case 'offline':
          return 'OFFLINE'
        case 'disconnected':
          return 'DESCONECTADO'
        case 'connected':
          return 'ONLINE'
        default:
          return 'VERIFICANDO...'
      }
    })

    const quickFilters = ref([
      { label: 'Todos', value: 'all' },
      { label: 'Disponíveis', value: 'available' },
      { label: 'Indisponíveis', value: 'unavailable' }
    ])

    const sortOptions = ref([
      { label: 'Título', value: 'titulo' },
      { label: 'Autor', value: 'autor' },
      { label: 'Ano', value: 'ano_publicacao' },
      { label: 'Data de Adição', value: 'criado_em' }
    ])

    const viewModeOptions = ref([
      { label: 'Grade', value: 'grid', icon: 'grid_view' },
      { label: 'Lista', value: 'list', icon: 'list' }
    ])

    const categoryOptions = computed(() =>
      categories.value.map(cat => ({ label: cat.nome, value: cat.id }))
    )

    const publisherOptions = computed(() =>
      publishers.value.map(pub => ({ label: pub.nome, value: pub.id }))
    )

    const filteredBooks = computed(() => {
      let filtered = books.value

      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(book =>
          book.titulo?.toLowerCase().includes(query) ||
          book.autor?.toLowerCase().includes(query) ||
          book.isbn?.toLowerCase().includes(query)
        )
      }

      if (statusFilter.value === 'available') {
        filtered = filtered.filter(book => book.disponivel)
      } else if (statusFilter.value === 'unavailable') {
        filtered = filtered.filter(book => !book.disponivel)
      }

      if (selectedCategory.value) {
        filtered = filtered.filter(book => book.categoria_id === selectedCategory.value)
      }

      if (selectedPublisher.value) {
        filtered = filtered.filter(book => book.editora_id === selectedPublisher.value)
      }

      if (yearFrom.value) {
        filtered = filtered.filter(book => book.ano_publicacao >= yearFrom.value)
      }

      if (yearTo.value) {
        filtered = filtered.filter(book => book.ano_publicacao <= yearTo.value)
      }

      return filtered
    })

    const totalPages = computed(() => Math.ceil(filteredBooks.value.length / itemsPerPage.value))

    const paginatedBooks = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredBooks.value.slice(start, end)
    })

    const filteredCategories = computed(() => {
      if (!categorySearchQuery.value) return categories.value
      return categories.value.filter(category =>
        category.nome.toLowerCase().includes(categorySearchQuery.value.toLowerCase())
      )
    })

    const filteredPublishers = computed(() => {
      if (!publisherSearchQuery.value) return publishers.value
      return publishers.value.filter(publisher =>
        publisher.nome.toLowerCase().includes(publisherSearchQuery.value.toLowerCase())
      )
    })

    const getBooksCountByCategory = (categoryId) => {
      return books.value.filter(book => book.categoria_id === categoryId).length
    }

    const getBooksCountByPublisher = (publisherId) => {
      return books.value.filter(book => book.editora_id === publisherId).length
    }

    // Methods
    const loadBooks = async () => {
      try {
        loading.value = true

        // Verificar conectividade antes da query
        if (!navigator.onLine) {
          console.log('🚫 Sem conexão, usando dados mockados para livros...')
          books.value = getMockBooksData()
          return
        }

        const { data, error } = await supabase
          .from('livros')
          .select('*')
          .order('criado_em', { ascending: false })

        if (error) {
          // Verificar se é erro de conectividade
          const isConnectionError =
            error.message.includes('fetch') ||
            error.message.includes('network') ||
            error.message.includes('ERR_CONNECTION') ||
            error.message.includes('Failed to fetch') ||
            error.code === ''

          if (isConnectionError) {
            console.log('🔄 Erro de conectividade ao carregar livros, usando dados mockados...')
            supabaseConnected.value = false
            books.value = getMockBooksData()
            return
          }

          throw error
        }

        books.value = data || []

        // Atualizar status de conexão se bem-sucedido
        if (!supabaseConnected.value) {
          supabaseConnected.value = true
        }

      } catch (error) {
        console.error('Erro ao carregar livros:', error)

        // Se for erro de conectividade, usar dados mockados
        const isConnectionError =
          error.message.includes('fetch') ||
          error.message.includes('network') ||
          error.message.includes('ERR_CONNECTION') ||
          error.message.includes('Failed to fetch') ||
          !navigator.onLine

        if (isConnectionError) {
          console.log('🔄 Usando dados mockados devido a erro de conectividade...')
          books.value = getMockBooksData()
        } else {
          Notify.create({
            type: 'negative',
            message: 'Erro ao carregar livros: ' + error.message
          })
        }
      } finally {
        loading.value = false
      }
    }

    const getMockBooksData = () => {
      return [
        {
          id: 1,
          titulo: 'O Senhor dos Anéis',
          autor: 'J.R.R. Tolkien',
          isbn: '978-0547928227',
          ano_publicacao: 1954,
          categoria_id: 1,
          editora_id: 1,
          edicao: '1ª',
          descricao: 'Uma épica jornada pela Terra Média',
          total_paginas: 1216,
          disponivel: true,
          capa_url: '/images/book-placeholder.png',
          criado_em: new Date().toISOString()
        },
        {
          id: 2,
          titulo: '1984',
          autor: 'George Orwell',
          isbn: '978-0451524935',
          ano_publicacao: 1949,
          categoria_id: 2,
          editora_id: 2,
          edicao: '1ª',
          descricao: 'Distopia sobre vigilância e controle',
          total_paginas: 328,
          disponivel: true,
          capa_url: '/images/book-placeholder.png',
          criado_em: new Date().toISOString()
        }
      ]
    }

    const loadCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categorias')
          .select('*')
          .order('nome')

        if (error) throw error
        categories.value = data || []
      } catch (error) {
        console.error('Erro ao carregar categorias:', error)
      }
    }

    const loadPublishers = async () => {
      try {
        const { data, error } = await supabase
          .from('editoras')
          .select('*')
          .order('nome')

        if (error) throw error
        publishers.value = data || []
      } catch (error) {
        console.error('Erro ao carregar editoras:', error)
      }
    }

    const filterBooks = () => {
      currentPage.value = 1
    }

    const sortBooks = () => {
      // Sorting logic here
    }

    const clearAllFilters = () => {
      searchQuery.value = ''
      statusFilter.value = 'all'
      selectedCategory.value = null
      selectedPublisher.value = null
      yearFrom.value = null
      yearTo.value = null
      currentPage.value = 1
    }

    const clearSearch = () => {
      searchQuery.value = ''
      statusFilter.value = 'all'
      currentPage.value = 1
    }

    const showAddBookDialog = () => {
      editingBook.value = false
      bookForm.value = {
        titulo: '',
        autor: '',
        isbn: '',
        ano_publicacao: null,
        categoria_id: null,
        editora_id: null,
        edicao: '',
        descricao: '',
        total_paginas: null,
        total_paginas_processadas: 0,
        disponivel: true,
        capa_url: '',
        arquivo_url: '',
        arquivo_path: '',
        arquivo_tipo: '',
        arquivo_tamanho: null
      }
      showBookDialog.value = true
    }

    const editBook = (book) => {
      editingBook.value = true
      bookForm.value = { ...book }
      showBookDialog.value = true
    }

    const viewBookDetails = (book) => {
      selectedBook.value = book
      showDetailsDialog.value = true
    }

    const deleteBook = (book) => {
      Dialog.create({
        title: 'Confirmar exclusão',
        message: `Deseja realmente excluir o livro "${book.titulo}"?`,
        cancel: true,
        persistent: true
      }).onOk(async () => {
        try {
          const { error } = await supabase
            .from('livros')
            .delete()
            .eq('id', book.id)

          if (error) throw error

          books.value = books.value.filter(b => b.id !== book.id)
          Notify.create({
            type: 'positive',
            message: 'Livro excluído com sucesso'
          })
        } catch (error) {
          console.error('Erro ao excluir livro:', error)
          Notify.create({
            type: 'negative',
            message: 'Erro ao excluir livro'
          })
        }
      })
    }

    const duplicateBook = (book) => {
      editingBook.value = false
      bookForm.value = {
        ...book,
        id: undefined,
        titulo: `${book.titulo} (Cópia)`,
        isbn: '', // Clear ISBN to avoid duplicate constraint
        capa_url: '', // Clear URLs to avoid conflicts
        arquivo_url: '',
        arquivo_path: '',
        arquivo_tipo: book.arquivo_tipo || '',
        arquivo_tamanho: book.arquivo_tamanho || null,
        total_paginas_processadas: 0 // Reset processed pages
      }
      coverPreview.value = null
      selectedFile.value = null
      showBookDialog.value = true
    }

    const handleImageError = (event) => {
      event.target.src = '/images/book-placeholder.png'
    }

    const bulkEdit = () => {
      // Bulk edit logic
    }

    const bulkDelete = () => {
      // Bulk delete logic
    }

    const bulkExport = () => {
      if (selectedBooks.value.length === 0) {
        Notify.create({
          type: 'warning',
          message: 'Selecione pelo menos um livro para exportar'
        })
        return
      }

      try {
        // Create CSV content for selected books
        const selectedBooksData = books.value.filter(book => selectedBooks.value.includes(book.id))
        const headers = ['Título', 'Autor', 'ISBN', 'Ano', 'Categoria', 'Editora', 'Páginas', 'Disponível']
        const csvContent = [
          headers.join(','),
          ...selectedBooksData.map(book => {
            const category = categories.value.find(c => c.id === book.categoria_id)?.nome || ''
            const publisher = publishers.value.find(p => p.id === book.editora_id)?.nome || ''
            return [
              `"${book.titulo || ''}"`,
              `"${book.autor || ''}"`,
              `"${book.isbn || ''}"`,
              book.ano_publicacao || '',
              `"${category}"`,
              `"${publisher}"`,
              book.total_paginas || '',
              book.disponivel ? 'Sim' : 'Não'
            ].join(',')
          })
        ].join('\n')

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `biblioteca_livros_selecionados_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        Notify.create({
          type: 'positive',
          message: `${selectedBooks.value.length} livros exportados com sucesso`
        })
      } catch (error) {
        console.error('Erro ao exportar livros selecionados:', error)
        Notify.create({
          type: 'negative',
          message: 'Erro ao exportar livros selecionados'
        })
      }
    }

    const importBooks = () => {
      // Import books logic
    }

    const exportBooks = () => {
      try {
        // Create CSV content for all books
        const headers = ['Título', 'Autor', 'ISBN', 'Ano', 'Categoria', 'Editora', 'Páginas', 'Disponível']
        const csvContent = [
          headers.join(','),
          ...books.value.map(book => {
            const category = categories.value.find(c => c.id === book.categoria_id)?.nome || ''
            const publisher = publishers.value.find(p => p.id === book.editora_id)?.nome || ''
            return [
              `"${book.titulo || ''}"`,
              `"${book.autor || ''}"`,
              `"${book.isbn || ''}"`,
              book.ano_publicacao || '',
              `"${category}"`,
              `"${publisher}"`,
              book.total_paginas || '',
              book.disponivel ? 'Sim' : 'Não'
            ].join(',')
          })
        ].join('\n')

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `biblioteca_todos_livros_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        Notify.create({
          type: 'positive',
          message: `${books.value.length} livros exportados com sucesso`
        })
      } catch (error) {
        console.error('Erro ao exportar todos os livros:', error)
        Notify.create({
          type: 'negative',
          message: 'Erro ao exportar dados'
        })
      }
    }

    const closeBookDialog = () => {
      showBookDialog.value = false
      editingBook.value = false
      coverPreview.value = null
      selectedFile.value = null
      bookForm.value = {
        titulo: '',
        autor: '',
        isbn: '',
        ano_publicacao: null,
        categoria_id: null,
        editora_id: null,
        edicao: '',
        descricao: '',
        total_paginas: null,
        total_paginas_processadas: 0,
        disponivel: true,
        capa_url: '',
        arquivo_url: '',
        arquivo_path: '',
        arquivo_tipo: '',
        arquivo_tamanho: null
      }
    }

    // Upload methods
    const sanitizeFileName = (fileName) => {
      // Remove extension
      const extension = fileName.split('.').pop()
      const nameWithoutExtension = fileName.replace(`.${extension}`, '')

      // Remove accents and special characters more aggressively
      const sanitized = nameWithoutExtension
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove accents
        .replace(/[^a-zA-Z0-9]/g, '_') // Replace any non-alphanumeric with underscore
        .replace(/_+/g, '_') // Replace multiple underscores with single
        .replace(/^_|_$/g, '') // Remove leading/trailing underscores
        .toLowerCase()
        .substring(0, 50) // Limit length to 50 characters

      // Ensure we have a valid filename
      const finalName = sanitized || 'file'

      return `${finalName}.${extension.toLowerCase()}`
    }

    const handleCoverUpload = (event) => {
      const file = event.target.files[0]
      if (!file) return

      // Validate file type
      if (!file.type.startsWith('image/')) {
        Notify.create({
          type: 'negative',
          message: 'Por favor, selecione apenas arquivos de imagem'
        })
        return
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        Notify.create({
          type: 'negative',
          message: 'A imagem deve ter no máximo 5MB'
        })
        return
      }

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        coverPreview.value = e.target.result
      }
      reader.readAsDataURL(file)

      // Upload to Supabase Storage
      uploadCoverToStorage(file)
    }

    const handleFileUpload = (event) => {
      const file = event.target.files[0]
      if (!file) return

      // Validate file type
      const allowedTypes = ['application/pdf', 'application/epub+zip', 'application/x-mobipocket-ebook']
      if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf') &&
          !file.name.toLowerCase().endsWith('.epub') && !file.name.toLowerCase().endsWith('.mobi')) {
        Notify.create({
          type: 'negative',
          message: 'Por favor, selecione apenas arquivos PDF, EPUB ou MOBI'
        })
        return
      }

      // Validate file size (50MB max)
      if (file.size > 50 * 1024 * 1024) {
        Notify.create({
          type: 'negative',
          message: 'O arquivo deve ter no máximo 50MB'
        })
        return
      }

      selectedFile.value = file

      // Upload to Supabase Storage
      uploadFileToStorage(file)
    }

    const uploadCoverToStorage = async (file) => {
      try {
        uploadingCover.value = true

        // Sanitize filename and generate unique filename
        const sanitizedName = sanitizeFileName(file.name)
        const fileName = `covers/${Date.now()}-${sanitizedName}`

        console.log('Original filename:', file.name)
        console.log('Sanitized filename:', sanitizedName)
        console.log('Uploading cover to:', fileName)

        const { error } = await supabase.storage
          .from('book-files')
          .upload(fileName, file)

        if (error) {
          console.error('Supabase upload error:', error)
          throw error
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('book-files')
          .getPublicUrl(fileName)

        bookForm.value.capa_url = urlData.publicUrl

        Notify.create({
          type: 'positive',
          message: 'Capa carregada com sucesso'
        })
      } catch (error) {
        console.error('Erro ao fazer upload da capa:', error)
        Notify.create({
          type: 'negative',
          message: `Erro ao carregar capa: ${error.message || 'Erro desconhecido'}`
        })
        // Reset preview on error
        coverPreview.value = null
      } finally {
        uploadingCover.value = false
      }
    }

    const uploadFileToStorage = async (file) => {
      try {
        uploadingFile.value = true

        // Sanitize filename and generate unique filename
        const sanitizedName = sanitizeFileName(file.name)
        const fileName = `books/${Date.now()}-${sanitizedName}`

        console.log('Original filename:', file.name)
        console.log('Sanitized filename:', sanitizedName)
        console.log('Uploading file to:', fileName)

        const { error } = await supabase.storage
          .from('book-files')
          .upload(fileName, file)

        if (error) {
          console.error('Supabase upload error:', error)
          throw error
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('book-files')
          .getPublicUrl(fileName)

        // Set file metadata
        bookForm.value.arquivo_url = urlData.publicUrl
        bookForm.value.arquivo_path = fileName
        bookForm.value.arquivo_tipo = file.type || getFileTypeFromExtension(file.name)
        bookForm.value.arquivo_tamanho = file.size

        Notify.create({
          type: 'positive',
          message: 'Arquivo carregado com sucesso'
        })
      } catch (error) {
        console.error('Erro ao fazer upload do arquivo:', error)
        Notify.create({
          type: 'negative',
          message: `Erro ao carregar arquivo: ${error.message || 'Erro desconhecido'}`
        })
        // Reset file selection on error
        selectedFile.value = null
      } finally {
        uploadingFile.value = false
      }
    }

    const getFileTypeFromExtension = (filename) => {
      const extension = filename.toLowerCase().split('.').pop()
      const typeMap = {
        'pdf': 'application/pdf',
        'epub': 'application/epub+zip',
        'mobi': 'application/x-mobipocket-ebook'
      }
      return typeMap[extension] || 'application/octet-stream'
    }

    const removeCover = async () => {
      // If there's an existing cover URL, try to delete it from storage
      if (bookForm.value.capa_url && bookForm.value.capa_url.includes('book-files')) {
        try {
          const path = bookForm.value.capa_url.split('/book-files/')[1]
          if (path) {
            await supabase.storage
              .from('book-files')
              .remove([path])
          }
        } catch (error) {
          console.warn('Erro ao remover capa anterior:', error)
        }
      }

      coverPreview.value = null
      bookForm.value.capa_url = ''
    }

    const removeFile = async () => {
      // If there's an existing file URL, try to delete it from storage
      if (bookForm.value.arquivo_url && bookForm.value.arquivo_url.includes('book-files')) {
        try {
          const path = bookForm.value.arquivo_url.split('/book-files/')[1]
          if (path) {
            await supabase.storage
              .from('book-files')
              .remove([path])
          }
        } catch (error) {
          console.warn('Erro ao remover arquivo anterior:', error)
        }
      }

      selectedFile.value = null
      bookForm.value.arquivo_url = ''
      bookForm.value.arquivo_path = ''
      bookForm.value.arquivo_tipo = ''
      bookForm.value.arquivo_tamanho = null
    }

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const saveBook = async () => {
      try {
        savingBook.value = true

        // Validate required fields
        if (!bookForm.value.titulo?.trim()) {
          Notify.create({
            type: 'negative',
            message: 'O título é obrigatório'
          })
          return
        }

        if (!bookForm.value.autor?.trim()) {
          Notify.create({
            type: 'negative',
            message: 'O autor é obrigatório'
          })
          return
        }

        // Prepare the data to save
        const bookData = {
          titulo: bookForm.value.titulo?.trim(),
          autor: bookForm.value.autor?.trim(),
          isbn: bookForm.value.isbn?.trim() || null,
          ano_publicacao: bookForm.value.ano_publicacao || null,
          categoria_id: bookForm.value.categoria_id || null,
          editora_id: bookForm.value.editora_id || null,
          edicao: bookForm.value.edicao?.trim() || null,
          descricao: bookForm.value.descricao?.trim() || null,
          total_paginas: bookForm.value.total_paginas || null,
          total_paginas_processadas: bookForm.value.total_paginas_processadas || 0,
          disponivel: bookForm.value.disponivel,
          capa_url: bookForm.value.capa_url || null,
          arquivo_url: bookForm.value.arquivo_url || null,
          arquivo_path: bookForm.value.arquivo_path || null,
          arquivo_tipo: bookForm.value.arquivo_tipo || null,
          arquivo_tamanho: bookForm.value.arquivo_tamanho || null
        }

        if (editingBook.value) {
          // Update existing book
          const { error } = await supabase
            .from('livros')
            .update(bookData)
            .eq('id', bookForm.value.id)

          if (error) {
            console.error('Erro ao atualizar livro:', error)
            throw error
          }

          // Update local data
          const index = books.value.findIndex(b => b.id === bookForm.value.id)
          if (index !== -1) {
            books.value[index] = { ...bookForm.value, ...bookData }
          }

          Notify.create({
            type: 'positive',
            message: 'Livro atualizado com sucesso'
          })
        } else {
          // Create new book
          const { data, error } = await supabase
            .from('livros')
            .insert([bookData])
            .select()

          if (error) {
            console.error('Erro ao criar livro:', error)
            throw error
          }

          // Add to local data
          if (data && data.length > 0) {
            books.value.unshift(data[0])
          }

          Notify.create({
            type: 'positive',
            message: 'Livro adicionado com sucesso'
          })
        }

        closeBookDialog()
      } catch (error) {
        console.error('Erro ao salvar livro:', error)

        // Handle specific database errors
        let errorMessage = 'Erro ao salvar livro'
        if (error.message?.includes('duplicate')) {
          errorMessage = 'Já existe um livro com este ISBN'
        } else if (error.message?.includes('foreign key')) {
          errorMessage = 'Categoria ou editora inválida'
        } else if (error.message) {
          errorMessage = error.message
        }

        Notify.create({
          type: 'negative',
          message: errorMessage
        })
      } finally {
        savingBook.value = false
      }
    }

    // Connectivity functions
    const checkSupabaseConnection = async () => {
      try {
        console.log('🔍 Verificando conexão com Supabase...')

        const { error } = await supabase
          .from('categorias')
          .select('id')
          .limit(1)

        if (error) {
          throw error
        }

        if (!supabaseConnected.value) {
          console.log('✅ Conexão com Supabase estabelecida')
          supabaseConnected.value = true

          Notify.create({
            type: 'positive',
            message: 'Conexão restaurada',
            caption: 'Todas as funcionalidades estão disponíveis',
            icon: 'cloud_done',
            position: 'top',
            timeout: 3000
          })
        }

        lastConnectionCheck.value = new Date()
        return true

      } catch (error) {
        console.error('❌ Erro na conexão com Supabase:', error)

        if (supabaseConnected.value) {
          supabaseConnected.value = false

          Notify.create({
            type: 'negative',
            message: 'Problema de conexão com o servidor',
            caption: 'Tentando reconectar automaticamente...',
            icon: 'cloud_off',
            position: 'top',
            timeout: 5000,
            actions: [
              {
                label: 'Tentar Agora',
                color: 'white',
                handler: () => checkSupabaseConnection()
              }
            ]
          })
        }

        return false
      }
    }

    const setupConnectionListeners = () => {
      window.addEventListener('online', () => {
        console.log('🌐 Conexão de rede restaurada')
        isOnline.value = true
        checkSupabaseConnection()
      })

      window.addEventListener('offline', () => {
        console.log('🚫 Conexão de rede perdida')
        isOnline.value = false
        supabaseConnected.value = false

        Notify.create({
          type: 'warning',
          message: 'Sem conexão com a internet',
          caption: 'Algumas funcionalidades podem não estar disponíveis',
          icon: 'wifi_off',
          position: 'top',
          timeout: 5000
        })
      })
    }

    const startConnectionMonitoring = () => {
      // Verificar conexão a cada 30 segundos
      connectionCheckInterval.value = setInterval(() => {
        if (isOnline.value && !supabaseConnected.value) {
          checkSupabaseConnection()
        }
      }, 30000)
    }

    const stopConnectionMonitoring = () => {
      if (connectionCheckInterval.value) {
        clearInterval(connectionCheckInterval.value)
        connectionCheckInterval.value = null
      }
    }

    onMounted(async () => {
      // Setup connectivity monitoring
      setupConnectionListeners()
      startConnectionMonitoring()

      // Initial connection check
      await checkSupabaseConnection()

      // Load data
      await Promise.all([
        loadBooks(),
        loadCategories(),
        loadPublishers()
      ])
    })

    onUnmounted(() => {
      stopConnectionMonitoring()

      // Remove event listeners
      window.removeEventListener('online', () => {})
      window.removeEventListener('offline', () => {})
    })

    const getCategoryName = (categoryId) => {
      if (!categoryId) return null
      const category = categories.value.find(cat => cat.id === categoryId)
      return category ? category.nome : null
    }

    const getFileTypeDisplay = (fileType) => {
      const typeMap = {
        'application/pdf': 'PDF',
        'application/epub+zip': 'EPUB',
        'application/x-mobipocket-ebook': 'MOBI',
        'text/plain': 'TXT'
      }
      return typeMap[fileType] || 'Arquivo'
    }

    const getPublisherName = (publisherId) => {
      if (!publisherId) return null
      const publisher = publishers.value.find(pub => pub.id === publisherId)
      return publisher ? publisher.nome : null
    }

    const getFileIcon = (fileType) => {
      const iconMap = {
        'application/pdf': 'picture_as_pdf',
        'application/epub+zip': 'auto_stories',
        'application/x-mobipocket-ebook': 'menu_book',
        'text/plain': 'description'
      }
      return iconMap[fileType] || 'description'
    }

    const getFileIconColor = (fileType) => {
      const colorMap = {
        'application/pdf': 'red-5',
        'application/epub+zip': 'blue-5',
        'application/x-mobipocket-ebook': 'green-5',
        'text/plain': 'grey-5'
      }
      return colorMap[fileType] || 'grey-5'
    }

    const getFileNameFromUrl = (url) => {
      if (!url) return null
      try {
        const urlParts = url.split('/')
        const fileName = urlParts[urlParts.length - 1]
        // Remove timestamp prefix if exists (format: timestamp-filename)
        const cleanName = fileName.replace(/^\d+-/, '')
        return decodeURIComponent(cleanName)
      } catch {
        return 'Arquivo carregado'
      }
    }

    // Categories management functions
    const showManageCategoriesDialog = () => {
      showCategoriesDialog.value = true
      editingCategory.value = null
      categoryForm.value = { nome: '', descricao: '' }
      categorySearchQuery.value = ''
    }

    const saveCategory = async () => {
      try {
        savingCategory.value = true

        if (!categoryForm.value.nome?.trim()) {
          Notify.create({
            type: 'negative',
            message: 'O nome da categoria é obrigatório'
          })
          return
        }

        const categoryData = {
          nome: categoryForm.value.nome.trim(),
          descricao: categoryForm.value.descricao?.trim() || null
        }

        if (editingCategory.value) {
          // Update existing category
          const { error } = await supabase
            .from('categorias')
            .update(categoryData)
            .eq('id', editingCategory.value.id)

          if (error) {
            console.error('Erro ao atualizar categoria:', error)
            throw error
          }

          // Update local data
          const index = categories.value.findIndex(c => c.id === editingCategory.value.id)
          if (index !== -1) {
            categories.value[index] = { ...editingCategory.value, ...categoryData }
          }

          Notify.create({
            type: 'positive',
            message: 'Categoria atualizada com sucesso'
          })
        } else {
          // Create new category
          const { data, error } = await supabase
            .from('categorias')
            .insert([categoryData])
            .select()

          if (error) {
            console.error('Erro ao criar categoria:', error)
            throw error
          }

          // Add to local data
          if (data && data.length > 0) {
            categories.value.push(data[0])
          }

          Notify.create({
            type: 'positive',
            message: 'Categoria adicionada com sucesso'
          })
        }

        // Reset form
        editingCategory.value = null
        categoryForm.value = { nome: '', descricao: '' }

      } catch (error) {
        console.error('Erro ao salvar categoria:', error)

        let errorMessage = 'Erro ao salvar categoria'
        if (error.message?.includes('duplicate')) {
          errorMessage = 'Já existe uma categoria com este nome'
        } else if (error.message) {
          errorMessage = error.message
        }

        Notify.create({
          type: 'negative',
          message: errorMessage
        })
      } finally {
        savingCategory.value = false
      }
    }

    const editCategory = (category) => {
      editingCategory.value = category
      categoryForm.value = {
        nome: category.nome,
        descricao: category.descricao || ''
      }
    }

    const cancelEditCategory = () => {
      editingCategory.value = null
      categoryForm.value = { nome: '', descricao: '' }
    }

    const deleteCategory = (category) => {
      const booksCount = getBooksCountByCategory(category.id)

      if (booksCount > 0) {
        Notify.create({
          type: 'warning',
          message: `Não é possível excluir esta categoria pois ela possui ${booksCount} livro(s) associado(s)`
        })
        return
      }

      Dialog.create({
        title: 'Confirmar exclusão',
        message: `Deseja realmente excluir a categoria "${category.nome}"?`,
        cancel: true,
        persistent: true
      }).onOk(async () => {
        try {
          const { error } = await supabase
            .from('categorias')
            .delete()
            .eq('id', category.id)

          if (error) throw error

          categories.value = categories.value.filter(c => c.id !== category.id)

          // Reset editing if this category was being edited
          if (editingCategory.value && editingCategory.value.id === category.id) {
            editingCategory.value = null
            categoryForm.value = { nome: '', descricao: '' }
          }

          Notify.create({
            type: 'positive',
            message: 'Categoria excluída com sucesso'
          })
        } catch (error) {
          console.error('Erro ao excluir categoria:', error)
          Notify.create({
            type: 'negative',
            message: 'Erro ao excluir categoria'
          })
        }
      })
    }

    // Publishers management functions
    const showManagePublishersDialog = () => {
      showPublishersDialog.value = true
      editingPublisher.value = null
      publisherForm.value = { nome: '', descricao: '' }
      publisherSearchQuery.value = ''
    }

    const savePublisher = async () => {
      try {
        savingPublisher.value = true

        if (!publisherForm.value.nome?.trim()) {
          Notify.create({
            type: 'negative',
            message: 'O nome da editora é obrigatório'
          })
          return
        }

        const publisherData = {
          nome: publisherForm.value.nome.trim(),
          descricao: publisherForm.value.descricao?.trim() || null
        }

        if (editingPublisher.value) {
          // Update existing publisher
          const { error } = await supabase
            .from('editoras')
            .update(publisherData)
            .eq('id', editingPublisher.value.id)

          if (error) {
            console.error('Erro ao atualizar editora:', error)
            throw error
          }

          // Update local data
          const index = publishers.value.findIndex(p => p.id === editingPublisher.value.id)
          if (index !== -1) {
            publishers.value[index] = { ...editingPublisher.value, ...publisherData }
          }

          Notify.create({
            type: 'positive',
            message: 'Editora atualizada com sucesso'
          })
        } else {
          // Create new publisher
          const { data, error } = await supabase
            .from('editoras')
            .insert([publisherData])
            .select()

          if (error) {
            console.error('Erro ao criar editora:', error)
            throw error
          }

          // Add to local data
          if (data && data.length > 0) {
            publishers.value.push(data[0])
          }

          Notify.create({
            type: 'positive',
            message: 'Editora adicionada com sucesso'
          })
        }

        // Reset form
        editingPublisher.value = null
        publisherForm.value = { nome: '', descricao: '' }

      } catch (error) {
        console.error('Erro ao salvar editora:', error)

        let errorMessage = 'Erro ao salvar editora'
        if (error.message?.includes('duplicate')) {
          errorMessage = 'Já existe uma editora com este nome'
        } else if (error.message) {
          errorMessage = error.message
        }

        Notify.create({
          type: 'negative',
          message: errorMessage
        })
      } finally {
        savingPublisher.value = false
      }
    }

    const editPublisher = (publisher) => {
      editingPublisher.value = publisher
      publisherForm.value = {
        nome: publisher.nome,
        descricao: publisher.descricao || ''
      }
    }

    const cancelEditPublisher = () => {
      editingPublisher.value = null
      publisherForm.value = { nome: '', descricao: '' }
    }

    const deletePublisher = (publisher) => {
      const booksCount = getBooksCountByPublisher(publisher.id)

      if (booksCount > 0) {
        Notify.create({
          type: 'warning',
          message: `Não é possível excluir esta editora pois ela possui ${booksCount} livro(s) associado(s)`
        })
        return
      }

      Dialog.create({
        title: 'Confirmar exclusão',
        message: `Deseja realmente excluir a editora "${publisher.nome}"?`,
        cancel: true,
        persistent: true
      }).onOk(async () => {
        try {
          const { error } = await supabase
            .from('editoras')
            .delete()
            .eq('id', publisher.id)

          if (error) throw error

          publishers.value = publishers.value.filter(p => p.id !== publisher.id)

          // Reset editing if this publisher was being edited
          if (editingPublisher.value && editingPublisher.value.id === publisher.id) {
            editingPublisher.value = null
            publisherForm.value = { nome: '', descricao: '' }
          }

          Notify.create({
            type: 'positive',
            message: 'Editora excluída com sucesso'
          })
        } catch (error) {
          console.error('Erro ao excluir editora:', error)
          Notify.create({
            type: 'negative',
            message: 'Erro ao excluir editora'
          })
        }
      })
    }

    return {
      loading,
      searchQuery,
      statusFilter,
      sortBy,
      viewMode,
      showAdvancedFilters,
      selectedCategory,
      selectedPublisher,
      yearFrom,
      yearTo,
      currentPage,
      itemsPerPage,
      selectedBooks,
      books,
      categories,
      publishers,
      isOnline,
      supabaseConnected,
      lastConnectionCheck,
      connectionCheckInterval,
      connectionStatus,
      connectionStatusText,
      totalBooks,
      availableBooks,
      totalPagesSum,
      totalCategories,
      newBooksThisMonth,
      availabilityPercentage,
      avgPagesPerBook,
      mostPopularCategory,
      quickFilters,
      sortOptions,
      viewModeOptions,
      categoryOptions,
      publisherOptions,
      filteredBooks,
      totalPages,
      paginatedBooks,
      filterBooks,
      sortBooks,
      clearAllFilters,
      clearSearch,
      showAddBookDialog,
      editBook,
      viewBookDetails,
      deleteBook,
      duplicateBook,
      handleImageError,
      bulkEdit,
      bulkDelete,
      bulkExport,
      importBooks,
      exportBooks,
      showBookDialog,
      showDetailsDialog,
      editingBook,
      savingBook,
      selectedBook,
      bookForm,
      closeBookDialog,
      saveBook,
      coverPreview,
      selectedFile,
      uploadingCover,
      uploadingFile,
      handleCoverUpload,
      handleFileUpload,
      removeCover,
      removeFile,
      formatFileSize,
      sanitizeFileName,
      getFileTypeFromExtension,
      getCategoryName,
      getFileTypeDisplay,
      getPublisherName,
      getFileIcon,
      getFileIconColor,
      getFileNameFromUrl,
      showCategoriesDialog,
      editingCategory,
      savingCategory,
      categorySearchQuery,
      categoryForm,
      showPublishersDialog,
      editingPublisher,
      savingPublisher,
      publisherSearchQuery,
      publisherForm,
      filteredCategories,
      filteredPublishers,
      getBooksCountByCategory,
      getBooksCountByPublisher,
      showManageCategoriesDialog,
      saveCategory,
      editCategory,
      cancelEditCategory,
      deleteCategory,
      showManagePublishersDialog,
      savePublisher,
      editPublisher,
      cancelEditPublisher,
      deletePublisher,
      checkSupabaseConnection,
      setupConnectionListeners,
      startConnectionMonitoring,
      stopConnectionMonitoring,
      getMockBooksData
    }
  }
})
</script>

<style lang="scss" scoped>
.manage-books-page-premium {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.page-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

// Header Premium
.page-header-premium {
  position: relative;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  margin-bottom: 30px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);

  .header-background {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('/images/library-pattern.svg') no-repeat center/cover;
    opacity: 0.1;
  }

  .header-content {
    position: relative;
    z-index: 2;
    padding: 40px;
  }

  .title-section {
    .breadcrumb-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 15px;
      color: rgba(255, 255, 255, 0.8);
      font-size: 0.9rem;

      .breadcrumb-icon,
      .breadcrumb-divider {
        font-size: 1rem;
      }

      .breadcrumb-current {
        color: white;
        font-weight: 500;
      }
    }

    .main-title-container {
      .main-title {
        font-size: 2.5rem;
        font-weight: 800;
        color: white;
        margin: 0 0 10px 0;
        display: flex;
        align-items: center;
        gap: 20px;

        .title-badges {
          display: flex;
          gap: 10px;
        }
      }

      .subtitle {
        font-size: 1.1rem;
        color: rgba(255, 255, 255, 0.9);
        margin: 0;
        font-weight: 300;
      }
    }
  }

  .header-actions {
    display: flex;
    gap: 15px;
    justify-content: flex-end;
    align-items: center;

    .action-btn-primary,
    .action-btn-secondary {
      border-radius: 12px;
      padding: 12px 20px;
      font-weight: 600;
      text-transform: none;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
      }
    }
  }
}

// Stats Grid Premium
.stats-grid-premium {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;

  .stat-card-premium {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    overflow: hidden;

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 25px;

      .stat-icon-container {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.8rem;
        color: white;
      }

      .stat-info {
        flex: 1;

        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          color: #2c3e50;
          line-height: 1;
          margin-bottom: 5px;
        }

        .stat-label {
          font-size: 0.95rem;
          font-weight: 600;
          color: #34495e;
          margin-bottom: 3px;
        }

        .stat-trend {
          font-size: 0.8rem;
          color: #7f8c8d;

          &.positive {
            color: #27ae60;
          }
        }
      }
    }

    &.total-books .stat-icon-container {
      background: linear-gradient(135deg, #3498db, #2980b9);
    }

    &.available-books .stat-icon-container {
      background: linear-gradient(135deg, #27ae60, #229954);
    }

    &.total-pages .stat-icon-container {
      background: linear-gradient(135deg, #f39c12, #e67e22);
    }

    &.categories .stat-icon-container {
      background: linear-gradient(135deg, #9b59b6, #8e44ad);
    }
  }
}

// Search Section Premium
.search-section-premium {
  margin-bottom: 30px;

  .search-card-premium {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

    .search-content {
      padding: 30px;

      .search-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 25px;

        .search-title {
          font-size: 1.3rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0;
          display: flex;
          align-items: center;
        }

        .filter-toggle-btn {
          border-radius: 50%;
        }
      }

      .main-search-row {
        display: flex;
        gap: 20px;
        align-items: center;
        margin-bottom: 20px;

        .search-input-container {
          flex: 2;

          .main-search-input {
            .q-field__control {
              border-radius: 12px;
              height: 50px;
            }
          }
        }

        .quick-filters {
          display: flex;
          gap: 15px;
          align-items: center;

          .filter-select {
            min-width: 140px;

            .q-field__control {
              border-radius: 12px;
              height: 50px;
            }
          }

          .view-toggle-premium {
            border-radius: 12px;
          }
        }
      }
    }
  }

  .advanced-filters-premium {
    padding-top: 20px;

    .advanced-filters-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;

      .filters-title {
        font-size: 1.1rem;
        font-weight: 600;
        color: #2c3e50;
        margin: 0;
      }
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;

      .filter-group {
        .filter-label {
          display: block;
          font-size: 0.9rem;
          font-weight: 500;
          color: #34495e;
          margin-bottom: 8px;
        }

        .filter-input .q-field__control {
          border-radius: 8px;
          height: 45px;
        }
      }
    }
  }

  .results-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    border-top: 1px solid #eee;
    margin-top: 20px;

    .summary-info {
      display: flex;
      align-items: center;
      gap: 10px;

      .results-count {
        font-weight: 600;
        color: #2c3e50;
      }

      .filter-indicator {
        font-size: 0.9rem;
        color: #7f8c8d;
        display: flex;
        align-items: center;
        gap: 5px;
      }
    }
  }
}

// Content Section Premium
.content-section-premium {
  .loading-state-premium,
  .empty-state-premium {
    text-align: center;
    padding: 60px 20px;

    .loading-animation,
    .empty-illustration {
      margin-bottom: 30px;
    }

    .loading-text,
    .empty-content {
      h2,
      h3 {
        font-weight: 600;
        color: #2c3e50;
        margin-bottom: 10px;
      }

      p {
        color: #7f8c8d;
        margin-bottom: 30px;
        max-width: 500px;
        margin-left: auto;
        margin-right: auto;
      }
    }

    .empty-action-btn {
      border-radius: 12px;
      padding: 12px 30px;
    }
  }

  .books-container {
    .books-grid-premium {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 40px;

      .book-card-premium {
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
        }

        &.selected {
          border: 2px solid #667eea;
        }

        .book-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          background: #f8f9fa;
        }

        .book-cover-container {
          position: relative;
          height: 250px;
          overflow: hidden;

          .book-cover {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .book-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s ease;

            .overlay-btn {
              transform: scale(0.8);
              transition: transform 0.3s ease;
            }
          }

          &:hover .book-overlay {
            opacity: 1;

            .overlay-btn {
              transform: scale(1);
            }
          }
        }

        .book-info {
          padding: 20px;

          .book-title {
            font-size: 1.1rem;
            font-weight: 600;
            color: #2c3e50;
            margin: 0 0 8px 0;
            line-height: 1.3;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
          }

          .book-author {
            font-size: 0.95rem;
            color: #7f8c8d;
            margin: 0 0 15px 0;
          }

          .book-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 15px;

            .meta-item {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: 0.85rem;
              color: #95a5a6;
            }
          }

          .book-status {
            display: flex;
            justify-content: center;
          }
        }
      }
    }

    .books-list-premium {
      .list-container {
        background: white;
        border-radius: 16px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        margin-bottom: 40px;

        .book-item-premium {
          padding: 20px;
          transition: background-color 0.3s ease;

          &:hover {
            background-color: #f8f9fa;
          }

          &.selected {
            background-color: rgba(102, 126, 234, 0.1);
            border-left: 4px solid #667eea;
          }

          .book-title-list {
            font-size: 1.1rem;
            font-weight: 600;
            color: #2c3e50;
          }

          .book-author-list {
            font-size: 0.95rem;
            color: #7f8c8d;
          }

          .book-meta-list {
            font-size: 0.85rem;
            color: #95a5a6;
          }

          .list-item-actions {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 10px;

            .status-chip {
              margin-bottom: 5px;
            }

            .action-buttons {
              display: flex;
              gap: 5px;
            }
          }
        }
      }
    }

    .pagination-container {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      gap: 20px;
      padding: 40px 0;

      .pagination-info {
        font-size: 0.9rem;
        color: #7f8c8d;
        text-align: center;
      }
    }
  }
}

// Responsive Design
@media (max-width: 768px) {
  .page-header-premium .header-content {
    padding: 30px 20px;

    .title-section .main-title-container .main-title {
      font-size: 1.8rem;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .header-actions {
      flex-direction: column;
      align-items: stretch;
    }
  }

  .stats-grid-premium {
    grid-template-columns: 1fr;
  }

  .search-section-premium .search-card-premium .search-content {
    padding: 20px;

    .main-search-row {
      flex-direction: column;
      align-items: stretch;

      .quick-filters {
        flex-direction: column;
        align-items: stretch;
      }
    }
  }

  .books-container .books-grid-premium {
    grid-template-columns: 1fr;
  }
}

// Dialog Styles
.book-dialog,
.book-details-dialog {
  .dialog-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 25px 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .dialog-title {
      font-size: 1.3rem;
      font-weight: 600;
      display: flex;
      align-items: center;
    }
  }

  .dialog-content {
    padding: 30px;
    max-height: calc(100vh - 200px);
    overflow-y: auto;
  }

  .dialog-actions {
    padding: 20px 30px;
    background: #f8f9fa;
    border-top: 1px solid #e9ecef;
    justify-content: flex-end;
    gap: 15px;
  }
}

// Form Styles
.book-form {
  .form-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 25px;

    .upload-section {
      grid-column: 1 / -1;
      margin-bottom: 20px;

      .upload-group {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;

        .upload-area {
          .form-label {
            font-size: 1rem;
            font-weight: 600;
            color: #2c3e50;
            margin-bottom: 15px;
            display: block;
          }

          .upload-container {
            .upload-placeholder {
              border: 2px dashed #d1d5db;
              border-radius: 12px;
              padding: 40px 20px;
              text-align: center;
              cursor: pointer;
              transition: all 0.3s ease;
              background: #f8f9fa;

              &:hover {
                border-color: #667eea;
                background: #f0f4ff;
              }

              p {
                margin: 10px 0 5px 0;
                color: #6b7280;
                font-weight: 500;

                &.upload-hint {
                  font-size: 0.85rem;
                  color: #9ca3af;
                  margin: 5px 0 0 0;
                }
              }
            }

            .image-preview {
              position: relative;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

              .preview-image {
                width: 100%;
                height: 200px;
                object-fit: cover;
                display: block;
              }

              .image-overlay {
                position: absolute;
                top: 0;
                right: 0;
                padding: 10px;

                .remove-btn {
                  background: rgba(0, 0, 0, 0.6);
                  color: white;
                  border: none;
                }
              }
            }

            .file-preview {
              border: 1px solid #e5e7eb;
              border-radius: 12px;
              padding: 20px;
              background: white;
              display: flex;
              align-items: center;
              justify-content: space-between;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);

              .file-info {
                display: flex;
                align-items: center;
                gap: 15px;
                flex: 1;

                .file-details {
                  .file-name {
                    font-weight: 600;
                    color: #2c3e50;
                    margin: 0 0 5px 0;
                    font-size: 0.95rem;
                    word-break: break-word;
                    max-width: 200px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  }

                  .file-size {
                    color: #6b7280;
                    font-size: 0.85rem;
                    margin: 0 0 3px 0;
                  }

                  .file-type {
                    color: #9ca3af;
                    font-size: 0.8rem;
                    margin: 0;
                    font-weight: 500;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                  }
                }
              }

              .remove-file-btn {
                background: rgba(239, 68, 68, 0.1);
                color: #ef4444;
                border: none;

                &:hover {
                  background: rgba(239, 68, 68, 0.2);
                }
              }
            }

            .upload-actions {
              margin-top: 15px;
              text-align: center;

              .upload-btn {
                border-radius: 8px;
                padding: 8px 20px;
                font-weight: 500;
              }
            }
          }
        }

        // Cover upload specific styling
        .cover-upload {
          .upload-placeholder {
            min-height: 200px;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
        }

        // File upload specific styling
        .file-upload {
          .upload-placeholder {
            min-height: 120px;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
        }
      }
    }

    .form-grid {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;

      .form-group {
        display: flex;
        flex-direction: column;

        &.span-full {
          grid-column: 1 / -1;
        }

        .form-label {
          font-size: 0.95rem;
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 8px;
        }

        .form-input {
          .q-field__control {
            border-radius: 8px;
            min-height: 50px;
          }
        }
      }
    }
  }
}

// Responsive Design for Upload Section
@media (max-width: 768px) {
  .book-form {
    .form-container {
      grid-template-columns: 1fr;

      .upload-section {
        .upload-group {
          grid-template-columns: 1fr;
          gap: 20px;

          .upload-area {
            .upload-container {
              .upload-placeholder {
                padding: 30px 15px;
                min-height: auto;
              }

              .image-preview .preview-image {
                height: 150px;
              }
            }
          }
        }
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 15px;
      }
    }
  }
}

// Management Dialog Styles
.management-dialog {
  width: 90vw;
  max-width: 1000px;
  height: 80vh;

  .dialog-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 25px 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .dialog-title {
      font-size: 1.3rem;
      font-weight: 600;
      display: flex;
      align-items: center;
    }
  }

  .dialog-content {
    padding: 0;
    height: calc(80vh - 80px);
    overflow: hidden;
  }

  .management-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    height: 100%;

    .add-form-section {
      padding: 30px;
      background: #f8f9fa;
      border-right: 1px solid #e9ecef;

      .section-title {
        font-size: 1.1rem;
        font-weight: 600;
        color: #2c3e50;
        margin: 0 0 20px 0;
        display: flex;
        align-items: center;
      }

      .add-form {
        .form-row {
          display: flex;
          flex-direction: column;
          gap: 20px;

          .form-input {
            .q-field__control {
              border-radius: 8px;
              min-height: 50px;
            }
          }

          .form-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 10px;
          }
        }
      }
    }

    .items-list-section {
      padding: 30px;
      background: white;
      display: flex;
      flex-direction: column;

      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        gap: 20px;

        .section-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0;
          display: flex;
          align-items: center;
          white-space: nowrap;
        }

        .search-input {
          flex: 1;
          max-width: 300px;

          .q-field__control {
            border-radius: 8px;
            height: 40px;
          }
        }
      }

      .items-list {
        flex: 1;
        overflow-y: auto;
        padding-right: 10px;

        &::-webkit-scrollbar {
          width: 6px;
        }

        &::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }

        &::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }

        .empty-list {
          text-align: center;
          padding: 60px 20px;
          color: #7f8c8d;
        }

        .item-card {
          margin-bottom: 15px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
          }

          &.editing {
            border: 2px solid #667eea;
            background: rgba(102, 126, 234, 0.05);
          }

          .item-content {
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;

            .item-info {
              flex: 1;

              .item-name {
                font-size: 1.1rem;
                font-weight: 600;
                color: #2c3e50;
                margin: 0 0 8px 0;
                line-height: 1.3;
              }

              .item-description {
                color: #7f8c8d;
                margin: 0 0 12px 0;
                font-size: 0.9rem;
                line-height: 1.4;
                max-width: 300px;
              }

              .item-meta {
                display: flex;
                gap: 10px;
                align-items: center;
              }
            }

            .item-actions {
              display: flex;
              gap: 5px;
              flex-shrink: 0;
            }
          }
        }
      }
    }
  }
}

// Responsive Design for Management Dialogs
@media (max-width: 768px) {
  .management-dialog {
    width: 95vw;
    height: 90vh;

    .management-container {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;

      .add-form-section {
        border-right: none;
        border-bottom: 1px solid #e9ecef;
        padding: 20px;
      }

      .items-list-section {
        padding: 20px;

        .list-header {
          flex-direction: column;
          align-items: stretch;
          gap: 15px;

          .search-input {
            max-width: none;
          }
        }
      }
    }
  }
}
</style>
