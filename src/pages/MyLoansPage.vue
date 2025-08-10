<template>
  <q-page class="loans-page-premium">
    <div class="loans-container-premium">
      <!-- Header Premium Melhorado -->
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
                    Meus Empréstimos
                    <span class="title-accent">{{ totalActiveLoans }}</span>
                  </h1>
                  <p class="subtitle">Gerencie sua biblioteca pessoal com facilidade</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ activeLoans.length }}</span>
                      <span class="stat-label">ativos</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ overdueLoans.length }}</span>
                      <span class="stat-label">em atraso</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ dueSoonLoans.length }}</span>
                      <span class="stat-label">vencem em breve</span>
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
                  @click="refreshLoans"
                  :loading="loading"
                  class="header-btn"
                />
                <q-btn
                  flat
                  color="white"
                  icon="download"
                  label="Exportar"
                  @click="exportLoans"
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
          <q-card class="stat-card-premium active-loans" @click="filterByStatus('active')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="library_books" />
                </div>
                <div class="stat-badge">
                  <q-chip size="sm" color="primary" text-color="white">
                    {{ ((activeLoans.length / 5) * 100).toFixed(0) }}%
                  </q-chip>
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ activeLoans.length }}</div>
                <div class="stat-label">Empréstimos Ativos</div>
                <div class="stat-meta">{{ 5 - activeLoans.length }} vagas disponíveis</div>
              </div>
              <div class="stat-progress">
                <q-linear-progress
                  :value="activeLoans.length / 5"
                  color="primary"
                  track-color="rgba(255,255,255,0.2)"
                  size="6px"
                  rounded
                />
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium overdue-loans" @click="filterByStatus('overdue')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
                <div class="stat-actions">
                  <q-btn
                    v-if="overdueLoans.length > 0"
                    flat
                    size="sm"
                    icon="refresh"
                    @click.stop="renewAllOverdue"
                    class="action-btn-mini"
                  >
                    <q-tooltip>Renovar todos</q-tooltip>
                  </q-btn>
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number" :class="{ 'text-red': overdueLoans.length > 0 }">
                  {{ overdueLoans.length }}
                </div>
                <div class="stat-label">Em Atraso</div>
                <div class="stat-meta" v-if="overdueLoans.length > 0">
                  Ação necessária
                </div>
                <div class="stat-meta" v-else>
                  Tudo em dia!
                </div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium due-soon" @click="filterByStatus('due_soon')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="watch_later" />
                </div>
                <div class="stat-pulse" v-if="dueSoonLoans.length > 0"></div>
              </div>
              <div class="stat-info">
                <div class="stat-number" :class="{ 'text-orange': dueSoonLoans.length > 0 }">
                  {{ dueSoonLoans.length }}
                </div>
                <div class="stat-label">Vencem em Breve</div>
                <div class="stat-meta">Próximos 3 dias</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium completed" @click="filterByStatus('history')">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="check_circle" />
                </div>
                <div class="stat-trend">
                  <q-icon name="trending_up" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ completedLoans.length }}</div>
                <div class="stat-label">Devolvidos</div>
                <div class="stat-meta">Este mês</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Quick Actions Bar Premium -->
      <div class="quick-actions-section" v-if="selectedLoans.length > 0">
        <q-card class="actions-card-premium">
          <div class="actions-background"></div>
          <q-card-section class="actions-content">
            <div class="selection-info">
              <q-icon name="check_circle" class="selection-icon" />
              <span class="selection-text">{{ selectedLoans.length }} empréstimo{{ selectedLoans.length > 1 ? 's' : '' }} selecionado{{ selectedLoans.length > 1 ? 's' : '' }}</span>
            </div>
            <div class="actions-buttons">
              <q-btn
                color="primary"
                icon="refresh"
                label="Renovar"
                @click="renewSelected"
                :disable="!canRenewSelected"
                class="action-btn-premium"
              />
              <q-btn
                color="green"
                icon="keyboard_return"
                label="Devolver"
                @click="returnSelected"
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
                <span class="results-count">{{ filteredLoans.length }} resultado{{ filteredLoans.length !== 1 ? 's' : '' }}</span>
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

      <!-- Loans List Premium -->
      <div class="loans-list-premium">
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

        <!-- Loans Grid -->
        <div v-else class="loans-grid-premium">
          <transition-group
            name="loan-card"
            tag="div"
            class="loans-container-grid"
            appear
          >
            <q-card
              v-for="(loan, index) in paginatedLoans"
              :key="loan.id"
              class="loan-card-premium"
              :class="[
                `status-${getCardStatus(loan)}`,
                { 'selected': selectedLoans.includes(loan.id) }
              ]"
              :style="{ '--delay': index * 80 + 'ms' }"
              @click="toggleSelection(loan.id)"
            >
              <div class="card-background-premium"></div>
              <div class="status-indicator" :class="`indicator-${getCardStatus(loan)}`"></div>

              <!-- Selection overlay -->
              <div class="selection-overlay" v-if="selectedLoans.includes(loan.id)">
                <q-icon name="check_circle" class="selection-check" />
              </div>

              <!-- Loan card content -->
              <div class="loan-content-premium">
                <!-- Book cover section -->
                <div class="book-cover-section">
                  <div class="cover-container">
                    <q-img
                      :src="'/no-cover.jpg'"
                      class="book-cover-loan"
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
                        @click.stop="viewBookDetails(loan.livros)"
                        class="view-btn"
                        size="sm"
                      >
                        <q-tooltip>Ver detalhes</q-tooltip>
                      </q-btn>
                    </div>
                  </div>
                </div>

                <!-- Loan info section -->
                <div class="loan-info-section">
                  <div class="book-header">
                    <h4 class="book-title">{{ loan.livros?.titulo }}</h4>
                    <p class="book-author">{{ loan.livros?.autor }}</p>
                  </div>

                  <div class="loan-timeline">
                    <div class="timeline-item">
                      <div class="timeline-icon">
                        <q-icon name="event" />
                      </div>
                      <div class="timeline-content">
                        <div class="timeline-label">Emprestado em</div>
                        <div class="timeline-value">{{ formatDate(loan.data_emprestimo) }}</div>
                      </div>
                    </div>

                    <div class="timeline-item">
                      <div class="timeline-icon" :class="getDueDateIconClass(loan)">
                        <q-icon name="schedule" />
                      </div>
                      <div class="timeline-content">
                        <div class="timeline-label">
                          {{ loan.status === 'devolvido' ? 'Devolvido em' : 'Devolução' }}
                        </div>
                        <div class="timeline-value" :class="getDueDateClass(loan)">
                          {{ formatDate(loan.status === 'devolvido' ? loan.data_devolucao_real : loan.data_devolucao_prevista) }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="loan-status-section">
                    <q-chip
                      :color="getStatusColor(getCardStatus(loan))"
                      text-color="white"
                      :icon="getStatusIcon(getCardStatus(loan))"
                      class="status-chip-premium"
                      size="sm"
                    >
                      {{ getStatusLabel(getCardStatus(loan)) }}
                    </q-chip>

                    <div class="status-meta">
                      <span class="days-info">{{ getDaysRemaining(loan) }}</span>
                      <span v-if="loan.renovacoes > 0" class="renovations-info">
                        <q-icon name="refresh" size="xs" />
                        {{ loan.renovacoes }}/2
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Actions section -->
                <div class="actions-section">
                  <div class="primary-actions">
                    <q-btn
                      v-if="loan.status === 'Ativo'"
                      color="green"
                      icon="menu_book"
                      label="Ler"
                      @click.stop="readBook(loan)"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                    <q-btn
                      v-if="loan.status === 'Ativo'"
                      color="blue"
                      icon="preview"
                      label="Prévia"
                      @click.stop="previewBook(loan)"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                    <q-btn
                      v-if="canRenew(loan)"
                      color="primary"
                      icon="refresh"
                      label="Renovar"
                      @click.stop="renewLoan(loan)"
                      :loading="loan.renewing"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                    <q-btn
                      v-if="loan.status === 'Ativo'"
                      color="orange"
                      icon="keyboard_return"
                      label="Devolver"
                      @click.stop="returnLoan(loan)"
                      :loading="loan.returning"
                      class="action-btn-premium"
                      size="sm"
                      no-caps
                    />
                    <q-btn
                      v-if="!canRenew(loan) && loan.status !== 'Ativo'"
                      color="blue"
                      icon="visibility"
                      label="Ver Detalhes"
                      @click.stop="viewBookDetails(loan.livros)"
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
                      @click.stop="showLoanMenu(loan)"
                      class="menu-btn-premium"
                      size="sm"
                    >
                      <q-tooltip>Mais opções</q-tooltip>
                    </q-btn>
                  </div>
                </div>
              </div>

              <!-- Progress bar -->
              <div class="progress-section" v-if="loan.status === 'ativo'">
                <q-linear-progress
                  :value="getProgressValue(loan)"
                  :color="getProgressColor(loan)"
                  track-color="rgba(0,0,0,0.05)"
                  size="4px"
                  class="due-progress"
                />
              </div>
            </q-card>
          </transition-group>
        </div>

        <!-- Empty state premium -->
        <div v-if="!loading && filteredLoans.length === 0" class="empty-state-premium">
          <div class="empty-illustration">
            <div class="empty-icon-container">
              <q-icon name="library_books" size="5rem" />
              <div class="empty-particles">
                <div class="particle" v-for="i in 8" :key="i"></div>
              </div>
            </div>
          </div>
          <div class="empty-content">
            <h3 class="empty-title">
              {{ hasActiveFilters ? 'Nenhum empréstimo encontrado' : 'Você ainda não tem empréstimos' }}
            </h3>
            <p class="empty-message">
              {{ hasActiveFilters ? 'Tente ajustar os filtros ou buscar outros termos.' : 'Explore nosso catálogo e faça seu primeiro empréstimo!' }}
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
          Mostrando {{ startItem }} - {{ endItem }} de {{ filteredLoans.length }} empréstimos
        </div>
      </div>
    </div>

    <!-- Dialogs Premium -->
    <!-- Renewal Confirmation Dialog -->
    <q-dialog v-model="showRenewDialog" class="renewal-dialog-premium">
      <q-card class="renewal-card-premium">
        <div class="dialog-background"></div>
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="refresh" class="dialog-icon" />
            <h4>Renovar Empréstimo</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showRenewDialog = false"
            class="close-btn"
          />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedRenewalLoan">
          <div class="renewal-book-info">
            <div class="book-cover-dialog">
              <q-img
                :src="'/no-cover.jpg'"
                class="cover-img-dialog"
                ratio="3/4"
              />
            </div>
            <div class="book-details-dialog">
              <h5>{{ selectedRenewalLoan.livros?.titulo }}</h5>
              <p>{{ selectedRenewalLoan.livros?.autor }}</p>
              <div class="renewal-info">
                <div class="info-item">
                  <span class="info-label">Vencimento atual:</span>
                  <span class="info-value">{{ formatDate(selectedRenewalLoan.data_devolucao_prevista) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Novo vencimento:</span>
                  <span class="info-value new-date">{{ getNewDueDate(selectedRenewalLoan) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Renovações:</span>
                  <span class="info-value">{{ selectedRenewalLoan.renovacoes + 1 }}/2</span>
                </div>
              </div>
            </div>
          </div>
          <div class="renewal-terms">
            <q-icon name="info" class="terms-icon" />
            <span>O empréstimo será renovado por mais 14 dias</span>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Cancelar" @click="showRenewDialog = false" />
          <q-btn
            color="primary"
            label="Confirmar Renovação"
            @click="confirmRenewal"
            :loading="renewalLoading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Return Confirmation Dialog -->
    <q-dialog v-model="showReturnDialog" class="return-dialog-premium">
      <q-card class="return-card-premium">
        <div class="dialog-background"></div>
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="keyboard_return" class="dialog-icon" />
            <h4>Devolver Livro</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showReturnDialog = false"
            class="close-btn"
          />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedReturnLoan">
          <div class="return-book-info">
            <div class="book-cover-dialog">
              <q-img
                :src="'/no-cover.jpg'"
                class="cover-img-dialog"
                ratio="3/4"
              />
            </div>
            <div class="book-details-dialog">
              <h5>{{ selectedReturnLoan.livros?.titulo }}</h5>
              <p>{{ selectedReturnLoan.livros?.autor }}</p>
            </div>
          </div>

          <div class="rating-section">
            <h6>Avalie sua experiência (opcional)</h6>
            <q-rating
              v-model="returnRating"
              size="2rem"
              color="amber"
              icon="star_border"
              icon-selected="star"
              class="rating-input"
            />
          </div>

          <div class="review-section">
            <q-input
              v-model="returnReview"
              type="textarea"
              placeholder="Compartilhe sua opinião sobre o livro..."
              outlined
              rows="3"
              class="review-input"
            />
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Cancelar" @click="showReturnDialog = false" />
          <q-btn
            color="green"
            label="Confirmar Devolução"
            @click="confirmReturn"
            :loading="returnLoading"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Floating Action Button for Quick Actions -->
    <q-page-sticky position="bottom-right" :offset="[18, 18]" v-if="!loading && loans.length > 0">
      <q-fab
        color="primary"
        icon="add"
        direction="up"
        class="fab-premium"
      >
        <q-fab-action
          v-if="overdueLoans.length > 0"
          color="red"
          icon="warning"
          @click="filterByStatus('overdue')"
          :label="`${overdueLoans.length} em atraso`"
        />
        <q-fab-action
          v-if="dueSoonLoans.length > 0"
          color="orange"
          icon="watch_later"
          @click="filterByStatus('due_soon')"
          :label="`${dueSoonLoans.length} vencem em breve`"
        />
        <q-fab-action
          color="green"
          icon="refresh"
          @click="refreshLoans"
          label="Atualizar"
        />
        <q-fab-action
          color="blue"
          icon="download"
          @click="exportLoans"
          label="Exportar"
        />
      </q-fab>
    </q-page-sticky>

    <!-- Preview Book Dialog -->
    <q-dialog v-model="showPreviewDialog" class="preview-dialog-premium" maximized transition-show="scale" transition-hide="scale">
      <q-card class="preview-card-premium">
        <div class="preview-background"></div>

        <!-- Header da prévia -->
        <q-card-section class="preview-header">
          <div class="preview-title-section">
            <div class="book-preview-info">
              <q-icon name="preview" class="preview-icon" />
              <div class="preview-book-details">
                <h4 class="preview-book-title">{{ selectedPreviewLoan?.livros?.titulo }}</h4>
                <p class="preview-book-author">{{ selectedPreviewLoan?.livros?.autor }}</p>
              </div>
            </div>
            <div class="preview-status">
              <q-chip color="blue" text-color="white" size="sm">
                <q-icon name="visibility" size="sm" class="q-mr-xs" />
                Prévia
              </q-chip>
            </div>
          </div>
          <div class="preview-controls">
            <q-btn
              flat
              round
              icon="fullscreen"
              @click="togglePreviewFullscreen"
              class="control-btn"
            >
              <q-tooltip>Tela cheia</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              icon="menu_book"
              @click="readBookFromPreview"
              color="green"
              class="control-btn"
            >
              <q-tooltip>Abrir leitor completo</q-tooltip>
            </q-btn>
            <q-btn
              flat
              round
              icon="close"
              @click="closePreview"
              class="control-btn"
            />
          </div>
        </q-card-section>

        <!-- Conteúdo da prévia -->
        <q-card-section class="preview-content">
          <div class="preview-reading-area">
            <div v-if="loadingPreview" class="preview-loading">
              <q-spinner-dots size="40px" color="primary" />
              <p class="loading-text">Carregando prévia do livro...</p>
            </div>

            <div v-else-if="previewPages.length > 0" class="preview-page-container">
              <!-- Página atual -->
              <div class="preview-page">
                <div class="preview-page-header">
                  <span class="preview-chapter">{{ currentPreviewChapter }}</span>
                  <span class="preview-page-number">Página {{ currentPreviewPage }} de {{ maxPreviewPages }}</span>
                </div>

                <div class="preview-page-content" v-html="currentPreviewContent"></div>

                <div class="preview-page-footer">
                  <div class="preview-book-info">
                    <span class="preview-footer-title">{{ selectedPreviewLoan?.livros?.titulo }}</span>
                  </div>
                  <div class="preview-limitation">
                    <q-icon name="info" size="sm" />
                    <span>Prévia limitada - {{ maxPreviewPages }} primeiras páginas</span>
                  </div>
                </div>
              </div>

              <!-- Navegação da prévia -->
              <div class="preview-navigation">
                <q-btn
                  flat
                  icon="chevron_left"
                  label="Anterior"
                  @click="previousPreviewPage"
                  :disable="currentPreviewPage === 1"
                  class="nav-btn-preview"
                />

                <div class="preview-page-selector">
                  <q-input
                    v-model.number="currentPreviewPage"
                    type="number"
                    :min="1"
                    :max="maxPreviewPages"
                    @keyup.enter="goToPreviewPage"
                    @blur="goToPreviewPage"
                    outlined
                    dense
                    class="page-input-preview"
                  />
                  <span class="page-total-preview">/ {{ maxPreviewPages }}</span>
                </div>

                <q-btn
                  flat
                  icon="chevron_right"
                  label="Próxima"
                  @click="nextPreviewPage"
                  :disable="currentPreviewPage >= maxPreviewPages"
                  class="nav-btn-preview"
                />
              </div>
            </div>

            <div v-else class="preview-error">
              <q-icon name="error_outline" size="3rem" color="grey-5" />
              <h5>Prévia não disponível</h5>
              <p>Não foi possível carregar a prévia deste livro.</p>
              <q-btn
                color="green"
                icon="menu_book"
                label="Abrir Leitor Completo"
                @click="readBookFromPreview"
                class="open-reader-btn"
              />
            </div>
          </div>
        </q-card-section>

        <!-- Footer da prévia -->
        <q-card-section class="preview-footer-section">
          <div class="preview-progress">
            <q-linear-progress
              :value="currentPreviewPage / maxPreviewPages"
              color="blue"
              size="4px"
              class="progress-bar-preview"
            />
            <div class="progress-info">
              <span class="progress-text">{{ Math.round((currentPreviewPage / maxPreviewPages) * 100) }}% da prévia</span>
            </div>
          </div>

          <div class="preview-actions">
            <q-btn
              flat
              label="Fechar Prévia"
              @click="closePreview"
              class="preview-action-btn"
            />
            <q-btn
              color="green"
              icon="menu_book"
              label="Ler Livro Completo"
              @click="readBookFromPreview"
              class="preview-action-btn"
            />
          </div>
        </q-card-section>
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
const loans = ref([])
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('active')
const sortBy = ref('vencimento')
const currentPage = ref(1)
const itemsPerPage = 12
const selectedLoans = ref([])

// Dialog states
const showRenewDialog = ref(false)
const selectedRenewalLoan = ref(null)
const showReturnDialog = ref(false)
const selectedReturnLoan = ref(null)
const renewalLoading = ref(false)
const returnLoading = ref(false)
const returnRating = ref(0)
const returnReview = ref('')

// Preview states
const showPreviewDialog = ref(false)
const selectedPreviewLoan = ref(null)
const loadingPreview = ref(false)
const previewPages = ref([])
const currentPreviewPage = ref(1)
const maxPreviewPages = ref(5) // Limitar prévia a 5 páginas
const isPreviewFullscreen = ref(false)

// Opções
const statusOptions = [
  { label: 'Todos', value: null },
  { label: 'Ativos', value: 'active' },
  { label: 'Em Atraso', value: 'overdue' },
  { label: 'Vencem em Breve', value: 'due_soon' },
  { label: 'Histórico', value: 'history' }
]

const sortOptions = [
  { label: 'Vencimento (próximo)', value: 'vencimento' },
  { label: 'Vencimento (distante)', value: 'vencimento_desc' },
  { label: 'Título (A-Z)', value: 'titulo' },
  { label: 'Título (Z-A)', value: 'titulo_desc' },
  { label: 'Data do empréstimo', value: 'emprestimo' },
  { label: 'Status', value: 'status' }
]

// Computed properties
const totalActiveLoans = computed(() => activeLoans.value.length)

const activeLoans = computed(() => {
  return loans.value.filter(loan => loan.status === 'Ativo')
})

const overdueLoans = computed(() => {
  return loans.value.filter(loan => {
    if (loan.status !== 'Ativo') return false
    return new Date(loan.data_devolucao_prevista) < new Date()
  })
})

const dueSoonLoans = computed(() => {
  return loans.value.filter(loan => {
    if (loan.status !== 'Ativo') return false
    const dueDate = new Date(loan.data_devolucao_prevista)
    const today = new Date()
    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 3
  })
})

const completedLoans = computed(() => {
  return loans.value.filter(loan => loan.status === 'Devolvido')
})

const filteredLoans = computed(() => {
  let filtered = [...loans.value]

  // Filtro por status
  if (statusFilter.value === 'active') {
    filtered = filtered.filter(loan => loan.status === 'Ativo' && !isOverdue(loan) && !isDueSoon(loan))
  } else if (statusFilter.value === 'overdue') {
    filtered = filtered.filter(loan => isOverdue(loan))
  } else if (statusFilter.value === 'due_soon') {
    filtered = filtered.filter(loan => isDueSoon(loan))
  } else if (statusFilter.value === 'history') {
    filtered = filtered.filter(loan => loan.status === 'Devolvido')
  }

  // Filtro por busca
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(loan =>
      loan.livros?.titulo?.toLowerCase().includes(query) ||
      loan.livros?.autor?.toLowerCase().includes(query)
    )
  }

  // Ordenação
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'vencimento':
        return new Date(a.data_devolucao_prevista) - new Date(b.data_devolucao_prevista)
      case 'vencimento_desc':
        return new Date(b.data_devolucao_prevista) - new Date(a.data_devolucao_prevista)
      case 'titulo':
        return (a.livros?.titulo || '').localeCompare(b.livros?.titulo || '')
      case 'titulo_desc':
        return (b.livros?.titulo || '').localeCompare(a.livros?.titulo || '')
      case 'emprestimo':
        return new Date(b.data_emprestimo) - new Date(a.data_emprestimo)
      case 'status':
        return a.status.localeCompare(b.status)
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
  return Math.ceil(filteredLoans.value.length / itemsPerPage)
})

const paginatedLoans = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredLoans.value.slice(start, end)
})

const startItem = computed(() => {
  return Math.min((currentPage.value - 1) * itemsPerPage + 1, filteredLoans.value.length)
})

const endItem = computed(() => {
  return Math.min(currentPage.value * itemsPerPage, filteredLoans.value.length)
})

const canRenewSelected = computed(() => {
  return selectedLoans.value.some(id => {
    const loan = loans.value.find(l => l.id === id)
    return loan && canRenew(loan)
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

function getCardStatus(loan) {
  if (loan.status === 'Devolvido') return 'returned'
  if (isOverdue(loan)) return 'overdue'
  if (isDueSoon(loan)) return 'due_soon'
  return 'active'
}

function getStatusColor(status) {
  switch (status) {
    case 'returned': return 'green'
    case 'active': return 'blue'
    case 'overdue': return 'red'
    case 'due_soon': return 'orange'
    default: return 'blue'
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'returned': return 'check_circle'
    case 'active': return 'library_books'
    case 'overdue': return 'warning'
    case 'due_soon': return 'schedule'
    default: return 'library_books'
  }
}

function getStatusLabel(status) {
  switch (status) {
    case 'returned': return 'Devolvido'
    case 'active': return 'Ativo'
    case 'overdue': return 'Em Atraso'
    case 'due_soon': return 'Vence em Breve'
    default: return 'Ativo'
  }
}

function getStatusFilterLabel(status) {
  const option = statusOptions.find(opt => opt.value === status)
  return option ? option.label : status
}

function isOverdue(loan) {
  return loan.status === 'Ativo' && new Date(loan.data_devolucao_prevista) < new Date()
}

function isDueSoon(loan) {
  if (loan.status !== 'Ativo') return false
  const dueDate = new Date(loan.data_devolucao_prevista)
  const today = new Date()
  const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
  return diffDays >= 0 && diffDays <= 3
}

function getDueDateClass(loan) {
  if (isOverdue(loan)) return 'text-red'
  if (isDueSoon(loan)) return 'text-orange'
  return 'text-green'
}

function getDueDateIconClass(loan) {
  if (isOverdue(loan)) return 'icon-red'
  if (isDueSoon(loan)) return 'icon-orange'
  return 'icon-green'
}

function getDaysRemaining(loan) {
  if (loan.status === 'Devolvido') return 'Devolvido'

  const dueDate = new Date(loan.data_devolucao_prevista)
  const today = new Date()
  const diffTime = dueDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return `${Math.abs(diffDays)} dias em atraso`
  if (diffDays === 0) return 'Vence hoje'
  if (diffDays === 1) return 'Vence amanhã'
  return `${diffDays} dias restantes`
}

function getProgressValue(loan) {
  if (loan.status !== 'Ativo') return 1

  const loanDate = new Date(loan.data_emprestimo)
  const dueDate = new Date(loan.data_devolucao_prevista)
  const today = new Date()

  const totalDays = Math.ceil((dueDate - loanDate) / (1000 * 60 * 60 * 24))
  const remainingDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))

  return Math.min(1, Math.max(0, (totalDays - remainingDays) / totalDays))
}

function getProgressColor(loan) {
  if (isOverdue(loan)) return 'red'
  if (isDueSoon(loan)) return 'orange'
  return 'green'
}

function canRenew(loan) {
  // Implementar lógica real baseada nas regras de negócio
  // Por exemplo: máximo de 2 renovações, não pode estar em atraso
  const renewals = loan.observacoes ? (loan.observacoes.match(/Renovado/g) || []).length : 0
  return loan.status === 'Ativo' && renewals < 2 && !isOverdue(loan)
}

function getNewDueDate(loan) {
  const newDate = new Date(loan.data_devolucao_prevista)
  newDate.setDate(newDate.getDate() + 14)
  return formatDate(newDate)
}

// Preview computed properties
const currentPreviewContent = computed(() => {
  if (previewPages.value.length === 0 || currentPreviewPage.value > previewPages.value.length) {
    return '<p>Carregando conteúdo...</p>'
  }

  const page = previewPages.value[currentPreviewPage.value - 1]
  if (page && page.content) {
    // Formatar o conteúdo para HTML
    return page.content.split('\n').map(paragraph =>
      `<p>${paragraph.trim()}</p>`
    ).join('')
  }

  return '<p>Conteúdo não disponível</p>'
})

const currentPreviewChapter = computed(() => {
  if (currentPreviewPage.value <= 1) return 'Introdução'
  if (currentPreviewPage.value <= 2) return 'Prefácio'
  return `Capítulo ${Math.ceil((currentPreviewPage.value - 2) / 2)}`
})

// Preview functions
async function previewBook(loan) {
  try {
    console.log('🔍 Iniciando prévia do livro:', loan.livros?.titulo)

    selectedPreviewLoan.value = loan
    showPreviewDialog.value = true
    loadingPreview.value = true
    currentPreviewPage.value = 1
    previewPages.value = []

    // Carregar as primeiras páginas do livro
    await loadPreviewPages(loan.livros?.id || loan.livro_id)

  } catch (error) {
    console.error('❌ Erro ao carregar prévia:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar prévia do livro',
      caption: 'Tente novamente ou abra o leitor completo',
      position: 'top'
    })
  } finally {
    loadingPreview.value = false
  }
}

async function loadPreviewPages(bookId) {
  try {
    console.log('📖 Carregando páginas da prévia para o livro:', bookId)

    // Primeiro, tentar carregar páginas do banco
    const pagesResult = await DatabaseService.getBookPages(bookId)

    if (pagesResult.success && pagesResult.data && pagesResult.data.length > 0) {
      // Limitar às primeiras 5 páginas para prévia
      const limitedPages = pagesResult.data.slice(0, maxPreviewPages.value)
      previewPages.value = limitedPages
      console.log('✅ Páginas da prévia carregadas:', limitedPages.length)
    } else {
      // Fallback: gerar conteúdo simulado para prévia
      console.log('🔄 Gerando prévia simulada')
      await generatePreviewContent()
    }

  } catch (error) {
    console.error('❌ Erro ao carregar páginas da prévia:', error)
    // Gerar conteúdo de fallback
    await generatePreviewContent()
  }
}

async function generatePreviewContent() {
  const book = selectedPreviewLoan.value.livros
  const simulatedPages = []

  for (let i = 1; i <= maxPreviewPages.value; i++) {
    simulatedPages.push({
      page_number: i,
      content: generatePreviewPageContent(i, book),
      type: 'text',
      extracted_from: 'preview_generated'
    })
  }

  previewPages.value = simulatedPages
  console.log('📄 Prévia simulada gerada:', simulatedPages.length, 'páginas')
}

function generatePreviewPageContent(pageNumber, book) {
  const bookTitle = book?.titulo || 'Livro'
  const bookAuthor = book?.autor || 'Autor'

  if (pageNumber === 1) {
    return `${bookTitle}\n\nPor ${bookAuthor}\n\nEsta é uma prévia limitada deste livro. Você está visualizando as primeiras páginas para ter uma ideia do conteúdo e estilo da obra.\n\nPara ler o livro completo, clique em "Ler Livro Completo" ou use o botão "Ler" na sua lista de empréstimos.\n\nEsta prévia foi criada para ajudá-lo a decidir se quer começar a leitura agora ou deixar para mais tarde.`
  }

  if (pageNumber === 2) {
    return `Prefácio\n\nBem-vindo à leitura de "${bookTitle}". Esta obra de ${bookAuthor} oferece uma jornada única através de suas páginas.\n\nNesta prévia, você pode experimentar as primeiras páginas do livro para conhecer o estilo de escrita e os temas que serão abordados.\n\nLembre-se de que esta é apenas uma amostra limitada. O livro completo oferece muito mais conteúdo, desenvolvimentos detalhados e uma experiência de leitura completa.`
  }

  // Páginas subsequentes
  const chapterNum = Math.ceil((pageNumber - 2) / 2)
  return `Capítulo ${chapterNum}\n\nEsta é a página ${pageNumber} da prévia de "${bookTitle}".\n\n${bookAuthor} nos apresenta aqui os conceitos e ideias que serão desenvolvidos ao longo da obra completa.\n\nCada página foi cuidadosamente elaborada para transmitir conhecimento e proporcionar uma experiência de leitura envolvente.\n\nPara continuar a leitura além desta prévia, acesse o leitor completo através do botão "Ler" em sua lista de empréstimos.\n\nEsta prévia limitada serve para que você possa ter um gostinho do que encontrará no livro completo.`
}

function nextPreviewPage() {
  if (currentPreviewPage.value < maxPreviewPages.value && currentPreviewPage.value < previewPages.value.length) {
    currentPreviewPage.value++
  }
}

function previousPreviewPage() {
  if (currentPreviewPage.value > 1) {
    currentPreviewPage.value--
  }
}

function goToPreviewPage() {
  const page = parseInt(currentPreviewPage.value)
  if (page >= 1 && page <= maxPreviewPages.value && page <= previewPages.value.length) {
    currentPreviewPage.value = page
  } else {
    currentPreviewPage.value = 1
  }
}

function togglePreviewFullscreen() {
  isPreviewFullscreen.value = !isPreviewFullscreen.value
  // TODO: Implementar lógica de tela cheia se necessário
}

function readBookFromPreview() {
  closePreview()
  readBook(selectedPreviewLoan.value)
}

function closePreview() {
  showPreviewDialog.value = false
  selectedPreviewLoan.value = null
  previewPages.value = []
  currentPreviewPage.value = 1
  loadingPreview.value = false
  isPreviewFullscreen.value = false
}

// Data Loading Functions
async function loadUserLoans() {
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

    const result = await DatabaseService.getUserLoans(authStore.userId)

    if (result.success) {
      // Mapear dados para compatibilidade com o template
      loans.value = result.data.map(loan => ({
        ...loan,
        livro: loan.livros, // Mapear livros para livro para compatibilidade
        renovacoes: loan.observacoes ? (loan.observacoes.match(/Renovado/g) || []).length : 0
      }))
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao carregar empréstimos:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar empréstimos. Tente novamente.',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

// Actions
function toggleSelection(loanId) {
  const index = selectedLoans.value.indexOf(loanId)
  if (index > -1) {
    selectedLoans.value.splice(index, 1)
  } else {
    selectedLoans.value.push(loanId)
  }
}

function clearSelection() {
  selectedLoans.value = []
}

function filterByStatus(status) {
  statusFilter.value = status
  currentPage.value = 1
}

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'active'
  sortBy.value = 'vencimento'
}

async function refreshLoans() {
  await loadUserLoans()
  $q.notify({
    type: 'positive',
    message: 'Empréstimos atualizados com sucesso',
    position: 'top'
  })
}

async function renewSelected() {
  const renewableLoans = selectedLoans.value
    .map(id => loans.value.find(loan => loan.id === id))
    .filter(loan => canRenew(loan))

  if (renewableLoans.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhum empréstimo selecionado pode ser renovado',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Renovar empréstimos selecionados',
    message: `Confirma a renovação de ${renewableLoans.length} empréstimo(s)?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      for (const loan of renewableLoans) {
        await renewLoanReal(loan)
      }

      selectedLoans.value = []
      await loadUserLoans()

      $q.notify({
        type: 'positive',
        message: `${renewableLoans.length} empréstimo(s) renovado(s) com sucesso`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao renovar empréstimos:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao renovar alguns empréstimos',
        position: 'top'
      })
    }
  })
}

async function returnSelected() {
  const activeLoans = selectedLoans.value
    .map(id => loans.value.find(loan => loan.id === id))
    .filter(loan => loan.status === 'Ativo')

  if (activeLoans.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhum empréstimo ativo selecionado',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Devolver empréstimos selecionados',
    message: `Confirma a devolução de ${activeLoans.length} livro(s)?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      for (const loan of activeLoans) {
        await returnLoanReal(loan)
      }

      selectedLoans.value = []
      await loadUserLoans()

      $q.notify({
        type: 'positive',
        message: `${activeLoans.length} livro(s) devolvido(s) com sucesso`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao devolver empréstimos:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao devolver alguns empréstimos',
        position: 'top'
      })
    }
  })
}

function exportLoans() {
  // Implementar exportação real
  const csvContent = loans.value.map(loan => {
    return [
      loan.livros?.titulo || '',
      loan.livros?.autor || '',
      formatDate(loan.data_emprestimo),
      formatDate(loan.data_devolucao_prevista),
      loan.status,
      getDaysRemaining(loan)
    ].join(',')
  }).join('\n')

  const header = 'Título,Autor,Data Empréstimo,Data Vencimento,Status,Dias Restantes\n'
  const csv = header + csvContent

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `meus_emprestimos_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  window.URL.revokeObjectURL(url)

  $q.notify({
    type: 'positive',
    message: 'Empréstimos exportados com sucesso',
    position: 'top'
  })
}

async function renewAllOverdue() {
  const overdue = overdueLoans.value.filter(loan => canRenew(loan))

  if (overdue.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhum empréstimo em atraso pode ser renovado',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Renovar empréstimos em atraso',
    message: `Confirma a renovação de ${overdue.length} empréstimo(s) em atraso?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      for (const loan of overdue) {
        await renewLoanReal(loan)
      }

      await loadUserLoans()

      $q.notify({
        type: 'positive',
        message: `${overdue.length} empréstimo(s) renovado(s) com sucesso`,
        position: 'top'
      })
    } catch (error) {
      console.error('Erro ao renovar empréstimos:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao renovar empréstimos em atraso',
        position: 'top'
      })
    }
  })
}

function renewLoan(loan) {
  selectedRenewalLoan.value = loan
  showRenewDialog.value = true
}

function returnLoan(loan) {
  selectedReturnLoan.value = loan
  returnRating.value = 0
  returnReview.value = ''
  showReturnDialog.value = true
}

async function confirmRenewal() {
  if (!selectedRenewalLoan.value) return

  renewalLoading.value = true

  try {
    await renewLoanReal(selectedRenewalLoan.value)
    await loadUserLoans()

    $q.notify({
      type: 'positive',
      message: 'Empréstimo renovado com sucesso',
      position: 'top'
    })

    showRenewDialog.value = false
    selectedRenewalLoan.value = null
  } catch (error) {
    console.error('Erro ao renovar empréstimo:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao renovar empréstimo. Tente novamente.',
      position: 'top'
    })
  } finally {
    renewalLoading.value = false
  }
}

async function confirmReturn() {
  if (!selectedReturnLoan.value) return

  returnLoading.value = true

  try {
    await returnLoanReal(selectedReturnLoan.value, {
      rating: returnRating.value,
      review: returnReview.value
    })

    await loadUserLoans()

    $q.notify({
      type: 'positive',
      message: 'Livro devolvido com sucesso',
      position: 'top'
    })

    showReturnDialog.value = false
    selectedReturnLoan.value = null
  } catch (error) {
    console.error('Erro ao devolver livro:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao devolver livro. Tente novamente.',
      position: 'top'
    })
  } finally {
    returnLoading.value = false
  }
}

// Real database operations
async function renewLoanReal(loan) {
  const newDueDate = new Date(loan.data_devolucao_prevista)
  newDueDate.setDate(newDueDate.getDate() + 14)

  const newObservations = loan.observacoes
    ? `${loan.observacoes}; Renovado em ${formatDate(new Date())}`
    : `Renovado em ${formatDate(new Date())}`

  const updateData = {
    data_devolucao_prevista: newDueDate.toISOString(),
    observacoes: newObservations
  }

  const result = await DatabaseService.updateLoan(loan.id, updateData)

  if (!result.success) {
    throw new Error(result.error)
  }

  return result.data
}

async function returnLoanReal(loan, feedback = {}) {
  const updateData = {
    status: 'Devolvido',
    data_devolucao_real: new Date().toISOString()
  }

  if (feedback.rating || feedback.review) {
    const feedbackText = feedback.review
      ? `Avaliação: ${feedback.rating}/5 - ${feedback.review}`
      : `Avaliação: ${feedback.rating}/5`

    updateData.observacoes = loan.observacoes
      ? `${loan.observacoes}; ${feedbackText}`
      : feedbackText
  }

  const result = await DatabaseService.updateLoan(loan.id, updateData)

  if (!result.success) {
    throw new Error(result.error)
  }

  // Atualizar disponibilidade do livro
  if (loan.livros?.id) {
    // Aqui você poderia implementar a lógica para aumentar a disponibilidade do livro
    // Não implementando agora para manter o foco nos empréstimos
  }

  // Disparar evento para atualizar estatísticas do usuário
  window.dispatchEvent(new CustomEvent('user-stats-updated'))

  return result.data
}

function viewBookDetails(book) {
  $q.dialog({
    title: 'Detalhes do Livro',
    message: `
      <div class="book-details-dialog">
        <div class="book-cover-section">
          <img src="/no-cover.jpg" alt="Capa do livro" class="book-cover-detail" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
          <div class="book-cover-placeholder" style="display: none;">
            <i class="q-icon material-icons" style="font-size: 3rem; color: #999;">menu_book</i>
          </div>
        </div>
        <div class="book-info-section">
          <h3 class="book-title-detail">${book.titulo}</h3>
          <p class="book-author-detail"><strong>Autor:</strong> ${book.autor}</p>
          ${book.isbn ? `<p class="book-isbn"><strong>ISBN:</strong> ${book.isbn}</p>` : ''}
          ${book.ano_publicacao ? `<p class="book-year"><strong>Ano:</strong> ${book.ano_publicacao}</p>` : ''}
          ${book.categorias?.nome ? `<p class="book-category"><strong>Categoria:</strong> ${book.categorias.nome}</p>` : ''}
          ${book.editoras?.nome ? `<p class="book-publisher"><strong>Editora:</strong> ${book.editoras.nome}</p>` : ''}
          ${book.descricao ? `<p class="book-description"><strong>Descrição:</strong> ${book.descricao}</p>` : ''}
        </div>
      </div>
      <style>
        .book-details-dialog {
          display: flex;
          gap: 20px;
          max-width: 500px;
          text-align: left;
        }
        .book-cover-section {
          flex-shrink: 0;
          width: 120px;
        }
        .book-cover-detail {
          width: 100%;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .book-cover-placeholder {
          width: 120px;
          height: 160px;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .book-info-section {
          flex: 1;
        }
        .book-title-detail {
          margin: 0 0 10px 0;
          color: #1a202c;
          font-size: 1.3rem;
          font-weight: 600;
        }
        .book-author-detail, .book-isbn, .book-year, .book-category, .book-publisher {
          margin: 5px 0;
          color: #4a5568;
          font-size: 0.9rem;
        }
        .book-description {
          margin: 10px 0 0 0;
          color: #4a5568;
          font-size: 0.9rem;
          line-height: 1.4;
        }
      </style>
    `,
    html: true,
    ok: {
      label: 'Fechar',
      color: 'primary'
    }
  })
}

function showLoanMenu(loan) {
  const actions = []

  // Ações principais baseadas no status
  if (loan.status === 'Ativo') {
    actions.push({
      label: 'Ler Livro',
      icon: 'menu_book',
      color: 'green',
      id: 'read'
    })

    if (canRenew(loan)) {
      actions.push({
        label: 'Renovar Empréstimo',
        icon: 'refresh',
        color: 'primary',
        id: 'renew'
      })
    }

    actions.push({
      label: 'Devolver Livro',
      icon: 'keyboard_return',
      color: 'orange',
      id: 'return'
    })

    actions.push({
      label: 'Ver Histórico',
      icon: 'history',
      color: 'blue',
      id: 'history'
    })
  }

  // Ações de informação (sempre disponíveis)
  actions.push({
    label: 'Detalhes do Livro',
    icon: 'visibility',
    color: 'primary',
    id: 'book_details'
  })

  actions.push({
    label: 'Detalhes do Empréstimo',
    icon: 'description',
    color: 'info',
    id: 'loan_details'
  })

  // Ações de compartilhamento
  actions.push({
    label: 'Compartilhar',
    icon: 'share',
    color: 'secondary',
    id: 'share'
  })

  if (loan.status === 'Devolvido') {
    actions.push({
      label: 'Emprestar Novamente',
      icon: 'replay',
      color: 'orange',
      id: 'borrow_again'
    })
  }

  $q.dialog({
    title: 'Opções do Empréstimo',
    message: `${loan.livros?.titulo} - ${loan.livros?.autor}`,
    options: {
      type: 'radio',
      model: '',
      items: actions.map(action => ({
        label: action.label,
        value: action.id
      }))
    },
    cancel: true,
    persistent: false
  }).onOk(actionId => {
    switch (actionId) {
      case 'read':
        readBook(loan)
        break
      case 'renew':
        renewLoan(loan)
        break
      case 'return':
        returnLoan(loan)
        break
      case 'book_details':
        viewBookDetails(loan.livros || loan.livro)
        break
      case 'loan_details':
        showLoanDetails(loan)
        break
      case 'history':
        showLoanHistory(loan)
        break
      case 'share':
        shareBook(loan.livros || loan.livro)
        break
      case 'borrow_again':
        borrowAgain(loan.livros || loan.livro)
        break
    }
  })
}

function showLoanDetails(loan) {
  const statusText = loan.status === 'Ativo' ? 'Empréstimo Ativo' :
                    loan.status === 'Devolvido' ? 'Livro Devolvido' : loan.status

  $q.dialog({
    title: 'Detalhes do Empréstimo',
    message: `
      <div class="loan-details-dialog">
        <div class="loan-header">
          <h3>${loan.livros?.titulo}</h3>
          <div class="status-badge status-${loan.status.toLowerCase()}">
            <i class="q-icon material-icons">${getStatusIcon(getCardStatus(loan))}</i>
            ${statusText}
          </div>
        </div>

        <div class="loan-timeline-detail">
          <div class="timeline-item">
            <div class="timeline-icon">
              <i class="q-icon material-icons">event</i>
            </div>
            <div class="timeline-content">
              <strong>Data do Empréstimo</strong>
              <span>${formatDate(loan.data_emprestimo)}</span>
            </div>
          </div>

          <div class="timeline-item">
            <div class="timeline-icon ${isOverdue(loan) ? 'overdue' : ''}">
              <i class="q-icon material-icons">schedule</i>
            </div>
            <div class="timeline-content">
              <strong>Data de Vencimento</strong>
              <span class="${isOverdue(loan) ? 'text-red' : ''}">${formatDate(loan.data_devolucao_prevista)}</span>
              <small>${getDaysRemaining(loan)}</small>
            </div>
          </div>

          ${loan.data_devolucao_real ? `
            <div class="timeline-item">
              <div class="timeline-icon completed">
                <i class="q-icon material-icons">check_circle</i>
              </div>
              <div class="timeline-content">
                <strong>Data de Devolução</strong>
                <span>${formatDate(loan.data_devolucao_real)}</span>
              </div>
            </div>
          ` : ''}

          ${loan.renovacoes > 0 ? `
            <div class="timeline-item">
              <div class="timeline-icon">
                <i class="q-icon material-icons">refresh</i>
              </div>
              <div class="timeline-content">
                <strong>Renovações</strong>
                <span>${loan.renovacoes} de 2 permitidas</span>
              </div>
            </div>
          ` : ''}
        </div>

        ${loan.observacoes ? `
          <div class="loan-notes">
            <strong>Observações:</strong>
            <p>${loan.observacoes}</p>
          </div>
        ` : ''}
      </div>

      <style>
        .loan-details-dialog {
          text-align: left;
          max-width: 450px;
        }
        .loan-header {
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 2px solid #e2e8f0;
        }
        .loan-header h3 {
          margin: 0 0 10px 0;
          color: #1a202c;
          font-size: 1.2rem;
        }
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .status-badge.status-ativo {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }
        .status-badge.status-devolvido {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
        .loan-timeline-detail {
          margin-bottom: 20px;
        }
        .timeline-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 15px;
        }
        .timeline-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .timeline-icon.overdue {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
        .timeline-icon.completed {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
        .timeline-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .timeline-content strong {
          color: #374151;
          font-size: 0.9rem;
        }
        .timeline-content span {
          color: #6b7280;
          font-size: 0.85rem;
        }
        .timeline-content small {
          color: #9ca3af;
          font-size: 0.75rem;
          font-style: italic;
        }
        .text-red {
          color: #ef4444 !important;
          font-weight: 500;
        }
        .loan-notes {
          background: #f8fafc;
          padding: 15px;
          border-radius: 8px;
          border-left: 4px solid #3b82f6;
        }
        .loan-notes strong {
          color: #374151;
          font-size: 0.9rem;
        }
        .loan-notes p {
          margin: 8px 0 0 0;
          color: #6b7280;
          font-size: 0.85rem;
          line-height: 1.4;
        }
      </style>
    `,
    html: true,
    ok: {
      label: 'Fechar',
      color: 'primary'
    }
  })
}

function showLoanHistory() {
  // Esta funcionalidade pode ser expandida para mostrar histórico completo
  $q.notify({
    type: 'info',
    message: 'Funcionalidade de histórico em desenvolvimento',
    position: 'top'
  })
}

function shareBook(book) {
  if (navigator.share) {
    navigator.share({
      title: book.titulo,
      text: `Confira este livro: ${book.titulo} por ${book.autor}`,
      url: window.location.href
    }).catch(console.error)
  } else {
    // Fallback para navegadores sem Web Share API
    navigator.clipboard.writeText(`${book.titulo} por ${book.autor} - ${window.location.href}`)
      .then(() => {
        $q.notify({
          type: 'positive',
          message: 'Informações do livro copiadas para a área de transferência',
          position: 'top'
        })
      })
      .catch(() => {
        $q.notify({
          type: 'info',
          message: `${book.titulo} por ${book.autor}`,
          position: 'top'
        })
      })
  }
}

function borrowAgain(book) {
  $q.dialog({
    title: 'Emprestar Novamente',
    message: `Deseja fazer uma nova reserva do livro "${book.titulo}"?`,
    cancel: true,
    persistent: true,
    ok: {
      label: 'Sim, fazer reserva',
      color: 'primary'
    }
  }).onOk(() => {
    router.push(`/books/${book.id}`)
  })
}

function readBook(loan) {
  const book = loan.livros || loan.livro

  if (!book?.id) {
    $q.notify({
      type: 'negative',
      message: 'Erro: informações do livro não encontradas',
      position: 'top'
    })
    return
  }

  // Navegar para a página de leitura
  router.push({
    name: 'BookReader',
    params: {
      bookId: book.id,
      loanId: loan.id
    }
  })
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  await loadUserLoans()

  // Escutar eventos de atualização
  window.addEventListener('reload-loans', loadUserLoans)
  window.addEventListener('user-stats-updated', loadUserLoans)
})
</script>

<style lang="scss" scoped>
// Variáveis premium
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
$error-gradient: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);

// Layout principal premium
.loans-page-premium {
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

.loans-container-premium {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

// Header premium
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
      gap: 12px;
      justify-content: flex-end;

      .header-btn {
        border-radius: 12px;
        backdrop-filter: blur(10px);
        background: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        font-weight: 600;

        &:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateY(-2px);
        }
      }
    }
  }
}

// Dashboard cards premium
.dashboard-section-premium {
  margin-bottom: 32px;

  .stats-grid-premium {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;

    .stat-card-premium {
      background: white;
      border-radius: 20px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      cursor: pointer;

      .card-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .card-glow {
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
        opacity: 0;
        border-radius: 24px;
        transition: opacity 0.3s ease;
      }

      &:hover {
        transform: translateY(-8px) scale(1.02);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

        .card-background {
          opacity: 1;
        }

        .card-glow {
          opacity: 1;
        }
      }

      &.active-loans {
        .card-background {
          background: linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, rgba(30, 136, 229, 0.05) 100%);
        }

        .card-glow {
          background: radial-gradient(circle, rgba(33, 150, 243, 0.2) 0%, transparent 70%);
        }
      }

      &.overdue-loans {
        .card-background {
          background: linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(229, 57, 53, 0.05) 100%);
        }

        .card-glow {
          background: radial-gradient(circle, rgba(244, 67, 54, 0.2) 0%, transparent 70%);
        }
      }

      &.due-soon {
        .card-background {
          background: linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(251, 140, 0, 0.05) 100%);
        }

        .card-glow {
          background: radial-gradient(circle, rgba(255, 152, 0, 0.2) 0%, transparent 70%);
        }
      }

      &.completed {
        .card-background {
          background: linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(67, 160, 71, 0.05) 100%);
        }

        .card-glow {
          background: radial-gradient(circle, rgba(76, 175, 80, 0.2) 0%, transparent 70%);
        }
      }

      .stat-content {
        padding: 24px;
        position: relative;
        z-index: 2;

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;

          .stat-icon {
            font-size: 2rem;
            color: var(--q-primary);
          }

          .stat-badge {
            opacity: 0.8;
          }

          .stat-actions {
            .action-btn-mini {
              transition: all 0.3s ease;

              &:hover {
                transform: scale(1.1);
              }
            }
          }

          .stat-pulse {
            width: 12px;
            height: 12px;
            background: #ff9800;
            border-radius: 50%;
            animation: pulse 2s infinite;
          }

          .stat-trend {
            color: #4caf50;
            font-size: 1.2rem;
          }
        }

        .stat-info {
          .stat-number {
            font-size: 2.5rem;
            font-weight: 800;
            margin-bottom: 4px;
            color: #2d3748;

            &.text-red {
              color: #f56565;
            }

            &.text-orange {
              color: #ed8936;
            }
          }

          .stat-label {
            font-size: 1rem;
            color: #718096;
            font-weight: 600;
            margin-bottom: 8px;
          }

          .stat-meta {
            font-size: 0.85rem;
            color: #a0aec0;
          }
        }

        .stat-progress {
          margin-top: 16px;

          .q-linear-progress {
            border-radius: 10px;
          }
        }
      }
    }
  }
}

// Quick actions section
.quick-actions-section {
  margin-bottom: 24px;

  .actions-card-premium {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: 2px solid var(--q-primary);
    position: relative;
    overflow: hidden;

    .actions-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(90deg, rgba(102, 126, 234, 0.05) 0%, transparent 100%);
    }

    .actions-content {
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 2;

      .selection-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .selection-icon {
          color: var(--q-primary);
          font-size: 1.5rem;
        }

        .selection-text {
          font-weight: 600;
          color: #2d3748;
        }
      }

      .actions-buttons {
        display: flex;
        gap: 12px;

        .action-btn-premium {
          border-radius: 10px;
          font-weight: 600;

          &:hover {
            transform: translateY(-1px);
          }
        }

        .action-btn-clear {
          &:hover {
            background: rgba(244, 67, 54, 0.1);
            color: #f44336;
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

        .search-stats {
          .results-count {
            font-size: 0.9rem;
            color: #718096;
            font-weight: 600;
          }
        }
      }

      .search-row {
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
          }
        }

        .search-filters {
          display: flex;
          gap: 16px;

          .filter-select {
            min-width: 160px;

            .q-field__control {
              border-radius: 12px;
              background: rgba(255, 255, 255, 0.8);
            }
          }
        }
      }

      .active-filters {
        display: flex;
        align-items: center;
        gap: 16px;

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
  }
}

// Loans list premium
.loans-list-premium {
  .loading-skeleton {
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;

      .skeleton-card {
        background: white;
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        display: flex;
        gap: 16px;

        .skeleton-cover {
          flex-shrink: 0;
        }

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
      }
    }
  }

  .loans-grid-premium {
    .loans-container-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;

      .loan-card-premium {
        background: white;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        cursor: pointer;
        animation: loanCardAppear 0.6s ease-out both;
        animation-delay: var(--delay);

        .card-background-premium {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .status-indicator {
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          z-index: 3;

          &.indicator-active {
            background: #2196f3;
          }

          &.indicator-overdue {
            background: #f44336;
          }

          &.indicator-due_soon {
            background: #ff9800;
          }

          &.indicator-returned {
            background: #4caf50;
          }
        }

        .selection-overlay {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 4;
          background: var(--q-primary);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: selectionPulse 0.3s ease-out;

          .selection-check {
            color: white;
            font-size: 1.2rem;
          }
        }

        &.selected {
          border: 2px solid var(--q-primary);
          box-shadow: 0 12px 40px rgba(102, 126, 234, 0.2);

          .card-background-premium {
            opacity: 1;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, transparent 100%);
          }
        }

        &:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

          .card-background-premium {
            opacity: 1;
          }
        }

        &.status-overdue {
          .card-background-premium {
            background: linear-gradient(135deg, rgba(244, 67, 54, 0.05) 0%, transparent 100%);
          }
        }

        &.status-due_soon {
          .card-background-premium {
            background: linear-gradient(135deg, rgba(255, 152, 0, 0.05) 0%, transparent 100%);
          }
        }

        &.status-returned {
          opacity: 0.8;

          .card-background-premium {
            background: linear-gradient(135deg, rgba(76, 175, 80, 0.05) 0%, transparent 100%);
          }
        }

        .loan-content-premium {
          padding: 24px;
          display: flex;
          gap: 20px;

          .book-cover-section {
            flex-shrink: 0;

            .cover-container {
              position: relative;

              .book-cover-loan {
                width: 80px;
                height: 110px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

                .cover-error {
                  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: #a0aec0;
                  height: 100%;
                }
              }

              .cover-overlay {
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
                border-radius: 8px;

                .view-btn {
                  background: rgba(255, 255, 255, 0.9);
                  color: var(--q-primary);

                  &:hover {
                    background: white;
                    transform: scale(1.1);
                  }
                }
              }

              &:hover .cover-overlay {
                opacity: 1;
              }
            }
          }

          .loan-info-section {
            flex: 1;
            display: flex;
            flex-direction: column;

            .book-header {
              margin-bottom: 16px;

              .book-title {
                font-size: 1.1rem;
                font-weight: 700;
                color: #2d3748;
                margin: 0 0 4px 0;
                line-height: 1.3;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
              }

              .book-author {
                color: #718096;
                font-size: 0.9rem;
                margin: 0;
              }
            }

            .loan-timeline {
              flex: 1;
              display: flex;
              flex-direction: column;
              gap: 12px;
              margin-bottom: 16px;

              .timeline-item {
                display: flex;
                align-items: center;
                gap: 12px;

                .timeline-icon {
                  width: 32px;
                  height: 32px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  background: #f7fafc;
                  color: #718096;
                  font-size: 0.9rem;

                  &.icon-red {
                    background: rgba(244, 67, 54, 0.1);
                    color: #f44336;
                  }

                  &.icon-orange {
                    background: rgba(255, 152, 0, 0.1);
                    color: #ff9800;
                  }

                  &.icon-green {
                    background: rgba(76, 175, 80, 0.1);
                    color: #4caf50;
                  }
                }

                .timeline-content {
                  flex: 1;

                  .timeline-label {
                    font-size: 0.8rem;
                    color: #a0aec0;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                  }

                  .timeline-value {
                    font-size: 0.9rem;
                    color: #4a5568;
                    font-weight: 600;

                    &.text-red {
                      color: #f56565;
                    }

                    &.text-orange {
                      color: #ed8936;
                    }

                    &.text-green {
                      color: #48bb78;
                    }
                  }
                }
              }
            }

            .loan-status-section {
              .status-chip-premium {
                margin-bottom: 8px;
              }

              .status-meta {
                display: flex;
                justify-content: space-between;
                align-items: center;

                .days-info {
                  font-size: 0.85rem;
                  color: #718096;
                  font-weight: 600;
                }

                .renovations-info {
                  font-size: 0.8rem;
                  color: #a0aec0;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                }
              }
            }
          }

          .actions-section {
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: flex-end;

            .primary-actions {
              display: flex;
              flex-direction: column;
              gap: 8px;

              .action-btn-premium {
                border-radius: 8px;
                min-width: 100px;
                font-weight: 600;

                &:hover {
                  transform: translateY(-1px);
                }
              }
            }

            .secondary-actions {
              margin-top: auto;

              .menu-btn-premium {
                transition: all 0.3s ease;

                &:hover {
                  background: rgba(102, 126, 234, 0.1);
                  transform: scale(1.1);
                }
              }
            }
          }
        }

        .progress-section {
          .due-progress {
            border-radius: 0;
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

      .empty-icon-container {
        position: relative;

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

        .empty-action-btn {
          border-radius: 12px;
          font-weight: 600;

          &:hover {
            transform: translateY(-2px);
          }
        }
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

// Dialogs premium
.renewal-dialog-premium,
.return-dialog-premium {
  .renewal-card-premium,
  .return-card-premium {
    max-width: 600px;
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

    .dialog-header {
      position: relative;
      z-index: 2;
      padding: 24px 24px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .dialog-title {
        display: flex;
        align-items: center;
        gap: 12px;

        .dialog-icon {
          font-size: 1.5rem;
          color: var(--q-primary);
        }

        h4 {
          margin: 0;
          font-weight: 700;
          color: #2d3748;
        }
      }

      .close-btn {
        background: rgba(255, 255, 255, 0.8);
        backdrop-filter: blur(10px);

        &:hover {
          background: rgba(255, 255, 255, 0.9);
        }
      }
    }

    .dialog-content {
      position: relative;
      z-index: 2;
      padding: 24px;

      .renewal-book-info,
      .return-book-info {
        display: flex;
        gap: 20px;
        margin-bottom: 24px;

        .book-cover-dialog {
          flex-shrink: 0;

          .cover-img {
            width: 80px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }
        }

        .book-details-dialog {
          flex: 1;

          h5 {
            font-size: 1.2rem;
            font-weight: 700;
            color: #2d3748;
            margin: 0 0 8px 0;
          }

          p {
            color: #718096;
            margin: 0 0 16px 0;
          }

          .renewal-info {
            display: flex;
            flex-direction: column;
            gap: 8px;

            .info-item {
              display: flex;
              justify-content: space-between;

              .info-label {
                color: #a0aec0;
                font-size: 0.9rem;
                font-weight: 600;
              }

              .info-value {
                color: #4a5568;
                font-weight: 600;

                &.new-date {
                  color: var(--q-primary);
                }
              }
            }
          }
        }
      }

      .renewal-terms {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: rgba(102, 126, 234, 0.1);
        border-radius: 12px;
        color: #4a5568;
        font-size: 0.9rem;

        .terms-icon {
          color: var(--q-primary);
        }
      }

      .rating-section {
        margin-bottom: 20px;

        h6 {
          font-size: 1rem;
          font-weight: 600;
          color: #4a5568;
          margin: 0 0 12px 0;
        }

        .rating-input {
          margin-bottom: 8px;
        }
      }

      .review-section {
        .review-input {
          .q-field__control {
            border-radius: 12px;
          }
        }
      }
    }

    .dialog-actions {
      position: relative;
      z-index: 2;
      padding: 0 24px 24px;

      .q-btn {
        border-radius: 8px;
        font-weight: 600;

        &:hover {
          transform: translateY(-1px);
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

@keyframes loanCardAppear {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes selectionPulse {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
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

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes bookPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

// Responsividade premium
@media (max-width: 768px) {
  .loans-page-premium {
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

    .header-actions {
      justify-content: center;
      margin-top: 16px;
    }
  }

  .stats-grid-premium {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
}

// Modo escuro premium
body.body--dark {
  .loans-page-premium {
    background:
      radial-gradient(ellipse at top left, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
      radial-gradient(ellipse at bottom right, rgba(118, 75, 162, 0.15) 0%, transparent 50%),
      linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  }

  .stat-card-premium {
    background: rgba(45, 55, 72, 0.9) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;

    .main-title,
    .stat-number {
      color: #f7fafc !important;
    }

    .subtitle,
    .stat-label {
      color: #a0aec0 !important;
    }
  }
}

// Floating Action Button Premium Styles
.fab-premium {
  .q-fab__actions {
    .q-fab__action {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);

      &:hover {
        transform: scale(1.1);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
      }

      .q-fab__label {
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 0.75rem;
        white-space: nowrap;
        font-weight: 500;
      }
    }
  }

  .q-btn {
    box-shadow: 0 6px 20px rgba(103, 126, 234, 0.4);
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);

    &:hover {
      transform: scale(1.05);
      box-shadow: 0 8px 30px rgba(103, 126, 234, 0.6);
    }
  }
}

// Enhanced Card Actions Styles
.loan-card-premium {
  .actions-section {
    .primary-actions {
      .action-btn-premium {
        transition: all 0.3s ease;
        font-weight: 500;
        border-radius: 8px;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        }

        &.q-btn--loading {
          pointer-events: none;
        }

        // Estilo especial para o botão de leitura
        &[aria-label*="Ler"] {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          font-weight: 600;
          position: relative;
          overflow: hidden;

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            transition: left 0.5s ease;
          }

          &:hover::before {
            left: 100%;
          }

          &:hover {
            transform: translateY(-3px) scale(1.05);
            box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
          }

          .q-icon {
            animation: bookPulse 2s ease-in-out infinite;
          }
        }
      }
    }

    .secondary-actions {
      .menu-btn-premium {
        transition: all 0.3s ease;
        border-radius: 50%;

        &:hover {
          background: rgba(103, 126, 234, 0.1);
          transform: scale(1.1);
        }

        &:active {
          transform: scale(0.95);
        }
      }
    }
  }

  &:hover {
    .menu-btn-premium {
      opacity: 1;
    }
  }
}

// Quick Actions Section Enhanced
.quick-actions-section {
  .actions-card-premium {
    position: relative;
    overflow: hidden;
    border-radius: 16px;
    border: 1px solid rgba(103, 126, 234, 0.15);

    .actions-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
    }

    .actions-content {
      position: relative;
      z-index: 2;

      .selection-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .selection-icon {
          color: #10b981;
          font-size: 1.2rem;
        }

        .selection-text {
          font-weight: 600;
          color: #1a202c;

          body.body--dark & {
            color: #f7fafc;
          }
        }
      }

      .actions-buttons {
        display: flex;
        gap: 12px;

        .action-btn-premium {
          transition: all 0.3s ease;
          border-radius: 10px;
          font-weight: 500;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
          }

          &:disabled {
            opacity: 0.6;
            pointer-events: none;
          }
        }
      }
    }

    body.body--dark & {
      background: rgba(45, 55, 72, 0.9);
      border-color: rgba(255, 255, 255, 0.1);
    }
  }
}

// Enhanced tooltips and hover effects
.q-tooltip {
  background: rgba(0, 0, 0, 0.9);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 6px 10px;
}

// Mobile responsive enhancements
@media (max-width: 480px) {
  .fab-premium {
    .q-fab__actions {
      .q-fab__action {
        .q-fab__label {
          display: none;
        }
      }
    }
  }

  .loan-card-premium {
    .actions-section {
      .primary-actions {
        flex-wrap: wrap;
        justify-content: center;
      }

      .secondary-actions {
        order: -1;
        margin-bottom: 8px;
      }
    }
  }
}

// Preview Dialog Styles
.preview-dialog-premium {
  .preview-card-premium {
    height: 100vh;
    background: #fafafa;
    position: relative;
    overflow: hidden;

    .preview-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    }

    .preview-header {
      position: relative;
      z-index: 10;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);

      .preview-title-section {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;

        .book-preview-info {
          display: flex;
          align-items: center;
          gap: 16px;

          .preview-icon {
            font-size: 2rem;
            opacity: 0.9;
          }

          .preview-book-details {
            .preview-book-title {
              margin: 0;
              font-size: 1.4rem;
              font-weight: 700;
              text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
            }

            .preview-book-author {
              margin: 4px 0 0 0;
              opacity: 0.9;
              font-size: 1rem;
            }
          }
        }

        .preview-status {
          .q-chip {
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          }
        }
      }

      .preview-controls {
        display: flex;
        gap: 8px;

        .control-btn {
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(10px);
          color: white;
          transition: all 0.3s ease;

          &:hover {
            background: rgba(255, 255, 255, 0.25);
            transform: scale(1.05);
          }
        }
      }
    }

    .preview-content {
      position: relative;
      z-index: 2;
      height: calc(100vh - 200px);
      overflow: hidden;
      padding: 40px;

      .preview-reading-area {
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .preview-loading {
          text-align: center;
          color: #666;

          .loading-text {
            margin-top: 16px;
            font-size: 1rem;
          }
        }

        .preview-page-container {
          width: 100%;
          max-width: 800px;
          height: 100%;
          display: flex;
          flex-direction: column;
          gap: 30px;

          .preview-page {
            flex: 1;
            background: white;
            border-radius: 12px;
            box-shadow:
              0 4px 20px rgba(0, 0, 0, 0.1),
              0 8px 40px rgba(0, 0, 0, 0.08);
            padding: 40px 50px;
            overflow-y: auto;
            position: relative;

            &:hover {
              transform: translateY(-2px);
              box-shadow:
                0 8px 30px rgba(0, 0, 0, 0.12),
                0 16px 60px rgba(0, 0, 0, 0.1);
            }

            .preview-page-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 30px;
              padding-bottom: 15px;
              border-bottom: 1px solid #e8e8e8;

              .preview-chapter {
                font-size: 0.9rem;
                color: #666;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }

              .preview-page-number {
                font-size: 0.85rem;
                color: #999;
                font-weight: 500;
              }
            }

            .preview-page-content {
              line-height: 1.8;
              font-size: 16px;
              color: #333;
              font-family: 'Georgia', 'Times New Roman', serif;
              text-align: justify;
              margin-bottom: 30px;

              p {
                margin-bottom: 1.5em;
                text-indent: 1.5em;

                &:first-child {
                  text-indent: 0;
                }
              }
            }

            .preview-page-footer {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-top: 15px;
              border-top: 1px solid #e8e8e8;
              font-size: 0.8rem;
              color: #888;

              .preview-footer-title {
                font-style: italic;
              }

              .preview-limitation {
                display: flex;
                align-items: center;
                gap: 6px;
                color: #667eea;
                font-weight: 500;
              }
            }
          }

          .preview-navigation {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 24px;
            background: white;
            border-radius: 12px;
            padding: 16px 24px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);

            .nav-btn-preview {
              transition: all 0.3s ease;
              border-radius: 8px;
              font-weight: 500;

              &:hover {
                background: rgba(102, 126, 234, 0.1);
                transform: translateY(-1px);
              }

              &:disabled {
                opacity: 0.5;
              }
            }

            .preview-page-selector {
              display: flex;
              align-items: center;
              gap: 8px;

              .page-input-preview {
                width: 60px;

                .q-field__control {
                  height: 36px;
                }
              }

              .page-total-preview {
                font-size: 0.9rem;
                color: #666;
                font-weight: 500;
              }
            }
          }
        }

        .preview-error {
          text-align: center;
          color: #666;
          padding: 60px 40px;

          h5 {
            margin: 16px 0 8px 0;
            color: #333;
          }

          p {
            margin-bottom: 24px;
            color: #666;
          }

          .open-reader-btn {
            transition: all 0.3s ease;

            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
            }
          }
        }
      }
    }

    .preview-footer-section {
      position: relative;
      z-index: 10;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-top: 1px solid rgba(0, 0, 0, 0.05);
      padding: 20px 24px;

      .preview-progress {
        margin-bottom: 16px;

        .progress-bar-preview {
          border-radius: 2px;
        }

        .progress-info {
          margin-top: 8px;
          text-align: center;

          .progress-text {
            font-size: 0.85rem;
            color: #666;
            font-weight: 500;
          }
        }
      }

      .preview-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .preview-action-btn {
          transition: all 0.3s ease;
          border-radius: 8px;
          font-weight: 500;

          &:hover {
            transform: translateY(-1px);
          }
        }
      }
    }

    // Dark theme support
    body.body--dark & {
      background: #1a1a1a;

      .preview-background {
        background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
      }

      .preview-page {
        background: #2d3748 !important;
        color: #e2e8f0;

        .preview-page-header,
        .preview-page-footer {
          border-color: #4a5568;
          color: #a0aec0;
        }

        .preview-page-content {
          color: #e2e8f0;
        }
      }

      .preview-navigation,
      .preview-footer-section {
        background: rgba(45, 55, 72, 0.95);
        border-color: rgba(255, 255, 255, 0.1);
      }

      .preview-error {
        color: #a0aec0;

        h5 {
          color: #e2e8f0;
        }
      }
    }
  }
}

// Mobile responsive for preview
@media (max-width: 768px) {
  .preview-dialog-premium {
    .preview-card-premium {
      .preview-header {
        padding: 16px 20px;

        .preview-title-section {
          .book-preview-info {
            gap: 12px;

            .preview-icon {
              font-size: 1.5rem;
            }

            .preview-book-details {
              .preview-book-title {
                font-size: 1.2rem;
              }

              .preview-book-author {
                font-size: 0.9rem;
              }
            }
          }
        }

        .preview-controls {
          gap: 4px;
        }
      }

      .preview-content {
        padding: 20px;
        height: calc(100vh - 180px);

        .preview-page-container {
          .preview-page {
            padding: 30px 25px;

            .preview-page-content {
              font-size: 14px;
              line-height: 1.6;
            }

            .preview-page-footer {
              flex-direction: column;
              gap: 8px;
              text-align: center;
            }
          }

          .preview-navigation {
            flex-direction: column;
            gap: 16px;
            padding: 16px;

            .nav-btn-preview {
              width: 100%;
            }

            .preview-page-selector {
              justify-content: center;
            }
          }
        }
      }

      .preview-footer-section {
        padding: 16px 20px;

        .preview-actions {
          flex-direction: column;
          gap: 12px;

          .preview-action-btn {
            width: 100%;
          }
        }
      }
    }
  }
}
</style>
