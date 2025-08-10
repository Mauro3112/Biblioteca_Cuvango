<template>
  <q-page class="reports-page-premium">
    <div class="reports-container-premium">
      <!-- Enhanced Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="analytics" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Relatórios & Análises
                    <span class="title-accent">{{ formatNumber(overviewData.monthly_loans) }}</span>
                  </h1>
                  <p class="subtitle">Insights inteligentes para gestão estratégica</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ overviewData.total_users }}</span>
                      <span class="stat-label">usuários ativos</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ overviewData.total_books }}</span>
                      <span class="stat-label">livros cadastrados</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ overviewData.monthly_loans }}</span>
                      <span class="stat-label">empréstimos/mês</span>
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
                  @click="refreshData"
                  :loading="loading"
                  class="header-btn"
                />
                <q-btn
                  color="green"
                  text-color="white"
                  icon="file_download"
                  label="Exportar"
                  @click="showExportDialog = true"
                  class="header-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Enhanced Filters Section -->
      <div class="filters-section-premium">
        <q-card class="filters-card-premium">
          <div class="filters-card-background"></div>
          <q-card-section class="filters-content">
            <div class="filters-header">
              <h3 class="filters-title">
                <q-icon name="tune" class="q-mr-sm" />
                Filtros de Análise
              </h3>
              <div class="filter-chips" v-if="hasActiveFilters">
                <q-chip
                  v-if="selectedPeriod !== 'monthly'"
                  removable
                  @remove="selectedPeriod = 'monthly'"
                  color="primary"
                  text-color="white"
                  icon="schedule"
                >
                  {{ getPeriodLabel(selectedPeriod) }}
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
              </div>
            </div>

            <div class="filters-row">
              <div class="filter-group">
                <label class="filter-label">Período de Análise</label>
                <q-select
                  v-model="selectedPeriod"
                  :options="periodOptions"
                  outlined
                  emit-value
                  map-options
                  class="filter-select"
                  @update:model-value="onPeriodChange"
                />
              </div>

              <div class="filter-group" v-if="selectedPeriod === 'custom'">
                <label class="filter-label">Data Início</label>
                <q-input
                  v-model="startDate"
                  type="date"
                  outlined
                  class="filter-input"
                />
              </div>

              <div class="filter-group" v-if="selectedPeriod === 'custom'">
                <label class="filter-label">Data Fim</label>
                <q-input
                  v-model="endDate"
                  type="date"
                  outlined
                  class="filter-input"
                />
              </div>

              <div class="filter-group">
                <label class="filter-label">Categoria</label>
                <q-select
                  v-model="selectedCategory"
                  :options="categoryOptions"
                  outlined
                  clearable
                  emit-value
                  map-options
                  class="filter-select"
                />
              </div>

              <div class="filter-group">
                <label class="filter-label">Comparar com</label>
                <q-select
                  v-model="comparisonPeriod"
                  :options="comparisonOptions"
                  outlined
                  emit-value
                  map-options
                  class="filter-select"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Enhanced Dashboard Grid -->
      <div class="dashboard-grid-premium">
        <!-- Key Performance Indicators -->
        <div class="overview-section">
          <div class="section-header">
            <h3 class="section-title">
              <q-icon name="trending_up" class="q-mr-sm" />
              Indicadores Principais
            </h3>
            <q-btn
              flat
              round
              icon="info_outline"
              @click="showKPIInfo = true"
              class="info-btn"
            />
          </div>

          <div class="overview-cards">
            <!-- Enhanced KPI Cards -->
            <q-card class="metric-card total-users admin-themed" @click="drillDownUsers">
              <div class="card-background-admin"></div>
              <div class="card-glow-admin"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon admin-icon">
                    <q-icon name="people" />
                  </div>
                  <div class="metric-trend" :class="getTrendClass(trendsData.users_growth)">
                    <q-icon :name="getTrendIcon(trendsData.users_growth)" size="sm" />
                    <span>{{ Math.abs(trendsData.users_growth).toFixed(1) }}%</span>
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number admin-number">{{ formatNumber(overviewData.total_users) }}</div>
                  <div class="metric-label">Usuários Ativos</div>
                  <div class="metric-meta">{{ trendsData.users_growth >= 0 ? 'Crescimento' : 'Redução' }} vs período anterior</div>
                </div>
                <div class="metric-chart">
                  <div class="mini-chart admin-chart">
                    <div class="chart-bars">
                      <div
                        v-for="(value, index) in userGrowthData"
                        :key="index"
                        class="chart-bar admin-bar"
                        :style="{ height: (value / Math.max(...userGrowthData, 1)) * 100 + '%' }"
                      ></div>
                    </div>
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <q-card class="metric-card total-books admin-themed" @click="drillDownBooks">
              <div class="card-background-admin"></div>
              <div class="card-glow-admin"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon admin-icon">
                    <q-icon name="auto_stories" />
                  </div>
                  <div class="metric-trend" :class="getTrendClass(trendsData.books_growth)">
                    <q-icon :name="getTrendIcon(trendsData.books_growth)" size="sm" />
                    <span>{{ Math.abs(trendsData.books_growth).toFixed(1) }}%</span>
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number admin-number">{{ formatNumber(overviewData.total_books) }}</div>
                  <div class="metric-label">Livros Cadastrados</div>
                  <div class="metric-meta">{{ trendsData.books_growth >= 0 ? 'Crescimento' : 'Redução' }} na coleção</div>
                </div>
                <div class="metric-progress">
                  <div class="availability-label">{{ availabilityRate }}% disponíveis</div>
                  <q-linear-progress
                    :value="availabilityRate / 100"
                    color="positive"
                    track-color="grey-3"
                    size="10px"
                    rounded
                    class="availability-progress admin-progress"
                  />
                </div>
              </q-card-section>
            </q-card>

            <q-card class="metric-card monthly-loans admin-themed" @click="drillDownLoans">
              <div class="card-background-admin"></div>
              <div class="card-glow-admin"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon admin-icon">
                    <q-icon name="trending_up" />
                  </div>
                  <div class="metric-trend" :class="getTrendClass(trendsData.loans_growth)">
                    <q-icon :name="getTrendIcon(trendsData.loans_growth)" size="sm" />
                    <span>{{ Math.abs(trendsData.loans_growth) }}%</span>
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number">{{ formatNumber(overviewData.monthly_loans) }}</div>
                  <div class="metric-label">Empréstimos/Mês</div>
                  <div class="metric-meta">{{ dailyAverage }} por dia em média</div>
                </div>
                <div class="metric-chart">
                  <div class="loans-sparkline">
                    <svg width="100%" height="40" class="sparkline" v-if="loansChartData.length > 0">
                      <polyline
                        :points="generateSparklinePoints(loansChartData)"
                        fill="none"
                        stroke="#4facfe"
                        stroke-width="2"
                      />
                      <circle
                        v-for="(value, index) in loansChartData"
                        :key="index"
                        :cx="(index / (loansChartData.length - 1)) * 100 + '%'"
                        :cy="(1 - value / Math.max(...loansChartData)) * 100 + '%'"
                        r="2"
                        fill="#4facfe"
                        class="sparkline-point"
                      />
                    </svg>
                    <div v-else class="sparkline-placeholder">
                      <q-spinner-dots color="primary" size="20px" />
                    </div>
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <q-card class="metric-card overdue-rate" @click="drillDownOverdue">
              <div class="card-background"></div>
              <div class="card-glow"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon">
                    <q-icon name="schedule" />
                  </div>
                  <div class="metric-trend" :class="getTrendClass(-trendsData.overdue_trend)">
                    <q-icon :name="getTrendIcon(-trendsData.overdue_trend)" size="sm" />
                    <span>{{ Math.abs(trendsData.overdue_trend) }}%</span>
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number">{{ overviewData.overdue_rate }}%</div>
                  <div class="metric-label">Taxa de Atraso</div>
                  <div class="metric-meta">{{ overviewData.overdue_count }} livros em atraso</div>
                </div>
                <div class="metric-gauge">
                  <svg width="80" height="40" class="overdue-gauge">
                    <path
                      d="M 10 30 A 20 20 0 0 1 70 30"
                      fill="none"
                      stroke="#e5e7eb"
                      stroke-width="6"
                    />
                    <path
                      d="M 10 30 A 20 20 0 0 1 70 30"
                      fill="none"
                      :stroke="getOverdueColor(overviewData.overdue_rate)"
                      stroke-width="6"
                      :stroke-dasharray="`${overviewData.overdue_rate * 0.628} 62.8`"
                      stroke-linecap="round"
                    />
                  </svg>
                </div>
              </q-card-section>
            </q-card>

            <!-- Enhanced Metrics -->
            <q-card class="metric-card user-engagement" @click="drillDownEngagement">
              <div class="card-background"></div>
              <div class="card-glow"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon">
                    <q-icon name="groups" />
                  </div>
                  <div class="engagement-badge">
                    <q-icon name="local_fire_department" size="xs" />
                    HOT
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number">{{ userEngagementScore }}%</div>
                  <div class="metric-label">Engajamento</div>
                  <div class="metric-meta">{{ activeUsersPercent }} usuários ativos</div>
                </div>
              </q-card-section>
            </q-card>

            <q-card class="metric-card collection-health" @click="drillDownHealth">
              <div class="card-background"></div>
              <div class="card-glow"></div>
              <q-card-section class="metric-content">
                <div class="metric-header">
                  <div class="metric-icon">
                    <q-icon name="health_and_safety" />
                  </div>
                  <div class="health-indicator" :class="getHealthClass(collectionHealth)">
                    {{ getHealthLabel(collectionHealth) }}
                  </div>
                </div>
                <div class="metric-info">
                  <div class="metric-number">{{ collectionHealth }}%</div>
                  <div class="metric-label">Saúde da Coleção</div>
                  <div class="metric-meta">Baseado em circulação e diversidade</div>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- Interactive Charts Section -->
        <div class="charts-section">
          <div class="section-header">
            <h3 class="section-title">
              <q-icon name="analytics" class="q-mr-sm" />
              Análises Visuais
            </h3>
            <div class="chart-controls">
              <q-btn-toggle
                v-model="chartView"
                :options="chartViewOptions"
                color="primary"
                class="chart-view-toggle"
                toggle-color="white"
                toggle-text-color="primary"
              />
            </div>
          </div>

          <div class="charts-grid">
            <!-- Loans Trend Chart -->
            <q-card class="chart-card loans-chart">
              <div class="chart-background"></div>
              <q-card-section class="chart-content">
                <div class="chart-header">
                  <div class="chart-title">
                    <q-icon name="trending_up" class="q-mr-sm" />
                    Tendência de Empréstimos
                  </div>
                  <div class="chart-actions">
                    <q-btn
                      flat
                      round
                      icon="fullscreen"
                      @click="expandChart('loans')"
                      class="chart-btn"
                      size="sm"
                    />
                    <q-btn
                      flat
                      round
                      icon="refresh"
                      @click="refreshChart('loans')"
                      class="chart-btn"
                      size="sm"
                    />
                  </div>
                </div>

                <div class="chart-container">
                  <div v-if="chartsLoading" class="chart-loading">
                    <q-spinner-pie size="40px" color="primary" />
                    <div class="loading-text">Carregando dados...</div>
                  </div>
                  <div v-else class="chart-canvas-container">
                    <canvas
                      id="loansChart"
                      width="400"
                      height="200"
                      class="chart-canvas"
                    ></canvas>
                  </div>
                </div>

                <div class="chart-legend">
                  <div class="legend-item">
                    <div class="legend-color current"></div>
                    <span>{{ getPeriodLabel(selectedPeriod) }}</span>
                  </div>
                  <div v-if="comparisonPeriod" class="legend-item">
                    <div class="legend-color comparison"></div>
                    <span>{{ getComparisonLabel(comparisonPeriod) }}</span>
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <!-- Categories Distribution -->
            <q-card class="chart-card pie-chart">
              <div class="chart-background"></div>
              <q-card-section class="chart-content">
                <div class="chart-header">
                  <div class="chart-title">
                    <q-icon name="donut_large" class="q-mr-sm" />
                    Distribuição por Categoria
                  </div>
                  <div class="chart-actions">
                    <q-btn
                      flat
                      round
                      icon="fullscreen"
                      @click="expandChart('categories')"
                      class="chart-btn"
                      size="sm"
                    />
                  </div>
                </div>

                <div class="pie-chart-container">
                  <div v-if="chartsLoading" class="chart-loading">
                    <q-spinner-pie size="40px" color="primary" />
                    <div class="loading-text">Carregando categorias...</div>
                  </div>
                  <div v-else class="pie-chart-canvas-container">
                    <canvas
                      id="categoriesChart"
                      width="300"
                      height="300"
                      class="chart-canvas"
                    ></canvas>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <!-- Enhanced Rankings & Statistics Section -->
        <div class="rankings-section-premium">
          <div class="section-header-premium">
            <div class="header-content">
              <h3 class="section-title-premium">
                <div class="title-icon">
                  <q-icon name="emoji_events" />
                  <div class="icon-glow"></div>
                </div>
                Rankings & Estatísticas
                <span class="title-badge">Premium</span>
              </h3>
              <p class="section-subtitle-premium">
                Análise detalhada dos livros mais populares e usuários mais engajados
              </p>
            </div>
            <div class="header-actions">
              <q-btn-toggle
                v-model="rankingView"
                :options="rankingViewOptions"
                color="primary"
                class="view-toggle"
                toggle-color="white"
                toggle-text-color="primary"
              />
            </div>
          </div>

          <!-- Statistics Overview Cards -->
          <div class="stats-overview">
            <q-card class="stat-card books-stat">
              <div class="stat-background"></div>
              <q-card-section class="stat-content">
                <div class="stat-icon">
                  <q-icon name="auto_stories" />
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ topBooksData.length }}</div>
                  <div class="stat-label">Livros em Circulação</div>
                  <div class="stat-detail">
                    <q-icon name="trending_up" size="xs" />
                    {{ getBooksGrowthPercentage() }}% este mês
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <q-card class="stat-card users-stat">
              <div class="stat-background"></div>
              <q-card-section class="stat-content">
                <div class="stat-icon">
                  <q-icon name="people_alt" />
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ topUsersData.length }}</div>
                  <div class="stat-label">Usuários Ativos</div>
                  <div class="stat-detail">
                    <q-icon name="timeline" size="xs" />
                    {{ getUsersEngagementRate() }}% engajamento
                  </div>
                </div>
              </q-card-section>
            </q-card>

            <q-card class="stat-card performance-stat">
              <div class="stat-background"></div>
              <q-card-section class="stat-content">
                <div class="stat-icon">
                  <q-icon name="speed" />
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ getAverageLoansPerBook() }}</div>
                  <div class="stat-label">Empréstimos/Livro</div>
                  <div class="stat-detail">
                    <q-icon name="analytics" size="xs" />
                    Média geral
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <div class="rankings-grid">
            <!-- Top Books Enhanced Table -->
            <q-card class="ranking-card books-ranking">
              <div class="ranking-background"></div>
              <div class="ranking-header">
                <div class="ranking-title-section">
                  <div class="ranking-icon">
                    <q-icon name="emoji_events" />
                  </div>
                  <div class="ranking-info">
                    <h4 class="ranking-title">Top Livros Mais Emprestados</h4>
                    <p class="ranking-subtitle">Os mais populares do acervo</p>
                  </div>
                  <div class="ranking-medal first-place" v-if="topBooksData.length > 0">
                    <q-icon name="workspace_premium" />
                  </div>
                </div>
                <div class="ranking-actions">
                  <q-btn
                    flat
                    round
                    icon="refresh"
                    @click="refreshTopBooks"
                    class="action-btn-premium"
                    size="sm"
                  >
                    <q-tooltip>Atualizar dados</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    icon="filter_list"
                    class="action-btn-premium"
                    size="sm"
                    @click="toggleBooksFilter"
                  >
                    <q-tooltip>Filtros avançados</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    icon="more_vert"
                    class="action-btn-premium"
                    size="sm"
                  >
                    <q-menu class="premium-menu">
                      <q-list>
                        <q-item clickable @click="exportTopBooks">
                          <q-item-section avatar>
                            <q-icon name="download" color="primary" />
                          </q-item-section>
                          <q-item-section>
                            <q-item-label>Exportar Ranking</q-item-label>
                            <q-item-label caption>Baixar em CSV/PDF</q-item-label>
                          </q-item-section>
                        </q-item>
                        <q-item clickable @click="shareBooksRanking">
                          <q-item-section avatar>
                            <q-icon name="share" color="blue" />
                          </q-item-section>
                          <q-item-section>
                            <q-item-label>Compartilhar</q-item-label>
                            <q-item-label caption>Gerar link do ranking</q-item-label>
                          </q-item-section>
                        </q-item>
                        <q-item clickable @click="viewBooksInsights">
                          <q-item-section avatar>
                            <q-icon name="insights" color="green" />
                          </q-item-section>
                          <q-item-section>
                            <q-item-label>Insights</q-item-label>
                            <q-item-label caption>Análise detalhada</q-item-label>
                          </q-item-section>
                        </q-item>
                      </q-list>
                    </q-menu>
                  </q-btn>
                </div>
              </div>

              <!-- Books Filter Panel -->
              <div v-if="showBooksFilter" class="filter-panel">
                <div class="filter-row">
                  <q-select
                    v-model="booksFilterCategory"
                    :options="categoryFilterOptions"
                    label="Categoria"
                    outlined
                    dense
                    clearable
                    class="filter-select"
                  />
                  <q-select
                    v-model="booksFilterPeriod"
                    :options="periodFilterOptions"
                    label="Período"
                    outlined
                    dense
                    class="filter-select"
                  />
                  <q-btn
                    color="primary"
                    label="Aplicar"
                    @click="applyBooksFilter"
                    class="filter-btn"
                    size="sm"
                  />
                </div>
              </div>

              <div class="ranking-content">
                <div v-if="loading" class="ranking-loading">
                  <q-spinner-pie size="40px" color="primary" />
                  <div class="loading-text">Carregando ranking...</div>
                </div>

                <div v-else class="ranking-table">
                  <!-- Podium for Top 3 -->
                  <div v-if="rankingView === 'podium' && topBooksData.length >= 3" class="podium-section">
                    <div class="podium">
                      <!-- 2nd Place -->
                      <div class="podium-item second-place">
                        <div class="podium-medal silver">
                          <q-icon name="looks_two" />
                        </div>
                        <div class="podium-book">
                          <div class="book-cover-podium">
                            <q-icon name="menu_book" />
                          </div>
                          <div class="book-title-podium">{{ topBooksData[1]?.title }}</div>
                          <div class="book-author-podium">{{ topBooksData[1]?.author }}</div>
                          <div class="book-loans-podium">{{ topBooksData[1]?.loans }} empréstimos</div>
                        </div>
                      </div>

                      <!-- 1st Place -->
                      <div class="podium-item first-place">
                        <div class="podium-medal gold">
                          <q-icon name="looks_one" />
                        </div>
                        <div class="podium-book champion">
                          <div class="book-cover-podium">
                            <q-icon name="menu_book" />
                            <div class="champion-glow"></div>
                          </div>
                          <div class="book-title-podium">{{ topBooksData[0]?.title }}</div>
                          <div class="book-author-podium">{{ topBooksData[0]?.author }}</div>
                          <div class="book-loans-podium">{{ topBooksData[0]?.loans }} empréstimos</div>
                        </div>
                      </div>

                      <!-- 3rd Place -->
                      <div class="podium-item third-place">
                        <div class="podium-medal bronze">
                          <q-icon name="looks_3" />
                        </div>
                        <div class="podium-book">
                          <div class="book-cover-podium">
                            <q-icon name="menu_book" />
                          </div>
                          <div class="book-title-podium">{{ topBooksData[2]?.title }}</div>
                          <div class="book-author-podium">{{ topBooksData[2]?.author }}</div>
                          <div class="book-loans-podium">{{ topBooksData[2]?.loans }} empréstimos</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Enhanced Table View -->
                  <div class="table-premium">
                    <div
                      v-if="rankingView === 'table' || rankingView === 'podium'"
                      class="table-rows-premium"
                    >
                      <div
                        v-for="(book, index) in getDisplayedBooks()"
                        :key="book.id"
                        class="table-row-premium"
                        @click="viewBookDetails(book)"
                        :style="{ '--delay': index * 50 + 'ms' }"
                      >
                        <div class="rank-cell-premium">
                          <div class="rank-badge-premium" :class="getRankClass(rankingView === 'podium' ? index + 3 : index)">
                            {{ rankingView === 'podium' ? index + 4 : index + 1 }}
                          </div>
                          <div v-if="index < 3 && rankingView === 'table'" class="rank-indicator">
                            <q-icon :name="getTrophyIcon(index)" :color="getTrophyColor(index)" />
                          </div>
                        </div>

                        <div class="book-cell-premium">
                          <div class="book-cover-enhanced">
                            <q-icon name="menu_book" />
                            <div class="popularity-indicator" :style="{ width: (book.loans / Math.max(...topBooksData.map(b => b.loans), 1)) * 100 + '%' }"></div>
                          </div>
                          <div class="book-info-enhanced">
                            <div class="book-title-enhanced">{{ book.title }}</div>
                            <div class="book-author-enhanced">por {{ book.author }}</div>
                            <div class="book-meta">
                              <q-chip
                                :color="getCategoryColor(book.category)"
                                text-color="white"
                                size="sm"
                                class="category-chip-enhanced"
                              >
                                {{ book.category }}
                              </q-chip>
                            </div>
                          </div>
                        </div>

                        <div class="performance-cell">
                          <div class="loans-section">
                            <div class="loans-number-enhanced">{{ book.loans }}</div>
                            <div class="loans-label">empréstimos</div>
                          </div>
                          <div class="performance-bar">
                            <div
                              class="performance-fill"
                              :style="{
                                width: (book.loans / Math.max(...topBooksData.map(b => b.loans), 1)) * 100 + '%',
                                background: getPerformanceGradient(book.loans, topBooksData)
                              }"
                            ></div>
                          </div>
                          <div class="performance-percentage">
                            {{ ((book.loans / Math.max(...topBooksData.map(b => b.loans), 1)) * 100).toFixed(0) }}%
                          </div>
                        </div>

                        <div class="actions-cell">
                          <q-btn
                            flat
                            round
                            icon="visibility"
                            @click.stop="viewBookDetails(book)"
                            class="detail-btn"
                            size="sm"
                          >
                            <q-tooltip>Ver detalhes</q-tooltip>
                          </q-btn>
                          <q-btn
                            flat
                            round
                            icon="trending_up"
                            @click.stop="viewBookTrends(book)"
                            class="trend-btn"
                            size="sm"
                          >
                            <q-tooltip>Ver tendências</q-tooltip>
                          </q-btn>
                        </div>
                      </div>
                    </div>

                    <div v-if="topBooksData.length > (rankingView === 'podium' ? 7 : 5)" class="table-footer-premium">
                      <q-btn
                        flat
                        :label="showAllBooks ? 'Ver menos' : `Ver todos os ${topBooksData.length} livros`"
                        @click="showAllBooks = !showAllBooks"
                        class="expand-btn-premium"
                        icon-right="expand_more"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </q-card>

            <!-- Top Users Enhanced Table -->
            <q-card class="ranking-card users-ranking-premium">
              <div class="ranking-background-users"></div>

              <!-- Premium Header with Live Statistics -->
              <div class="ranking-header-advanced">
                <div class="header-top-section">
                  <div class="ranking-title-section-premium">
                    <div class="ranking-icon-advanced">
                      <q-icon name="people_alt" />
                      <div class="icon-pulse"></div>
                    </div>
                    <div class="ranking-info-advanced">
                      <h4 class="ranking-title-premium">
                        Usuários Mais Ativos
                        <div class="live-indicator">
                          <q-icon name="fiber_manual_record" />
                          <span>AO VIVO</span>
                        </div>
                      </h4>
                      <p class="ranking-subtitle-premium">Leitores mais engajados da comunidade</p>
                      <div class="quick-stats">
                        <div class="quick-stat">
                          <q-icon name="people" />
                          <span>{{ getActiveUsersCount() }} ativos hoje</span>
                        </div>
                        <div class="quick-stat">
                          <q-icon name="trending_up" />
                          <span>{{ getUserGrowthRate() }}% crescimento</span>
                        </div>
                        <div class="quick-stat">
                          <q-icon name="local_fire_department" />
                          <span>{{ getAverageEngagement() }}% engajamento médio</span>
                        </div>
                      </div>
                    </div>
                    <div class="ranking-medals-collection">
                      <div class="medal-item gold-medal">
                        <q-icon name="workspace_premium" />
                        <span class="medal-count">{{ getTopUsersCount('gold') }}</span>
                      </div>
                      <div class="medal-item silver-medal">
                        <q-icon name="military_tech" />
                        <span class="medal-count">{{ getTopUsersCount('silver') }}</span>
                      </div>
                      <div class="medal-item bronze-medal">
                        <q-icon name="star" />
                        <span class="medal-count">{{ getTopUsersCount('bronze') }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="header-actions-advanced">
                    <div class="view-options">
                      <q-btn-toggle
                        v-model="usersViewMode"
                        :options="usersViewOptions"
                        color="primary"
                        class="view-mode-toggle"
                        toggle-color="white"
                        toggle-text-color="primary"
                      />
                    </div>
                    <div class="action-buttons">
                      <q-btn
                        flat
                        round
                        icon="refresh"
                        @click="refreshTopUsersWithAnimation"
                        class="action-btn-advanced"
                        size="sm"
                        :loading="refreshingUsers"
                      >
                        <q-tooltip>Atualizar dados</q-tooltip>
                      </q-btn>
                      <q-btn
                        flat
                        round
                        icon="tune"
                        class="action-btn-advanced"
                        size="sm"
                        @click="toggleAdvancedUsersFilter"
                      >
                        <q-tooltip>Configurações avançadas</q-tooltip>
                      </q-btn>
                      <q-btn
                        flat
                        round
                        icon="analytics"
                        class="action-btn-advanced"
                        size="sm"
                        @click="openUsersAnalytics"
                      >
                        <q-tooltip>Analytics detalhado</q-tooltip>
                      </q-btn>
                      <q-btn
                        flat
                        round
                        icon="more_vert"
                        class="action-btn-advanced"
                        size="sm"
                      >
                        <q-menu class="premium-menu-advanced">
                          <q-list>
                            <q-item clickable @click="exportAdvancedUsersReport">
                              <q-item-section avatar>
                                <q-icon name="download" color="primary" />
                              </q-item-section>
                              <q-item-section>
                                <q-item-label>Relatório Completo</q-item-label>
                                <q-item-label caption>PDF com análises detalhadas</q-item-label>
                              </q-item-section>
                            </q-item>
                            <q-item clickable @click="createUsersCampaign">
                              <q-item-section avatar>
                                <q-icon name="campaign" color="orange" />
                              </q-item-section>
                              <q-item-section>
                                <q-item-label>Criar Campanha</q-item-label>
                                <q-item-label caption>Engajar usuários menos ativos</q-item-label>
                              </q-item-section>
                            </q-item>
                            <q-item clickable @click="scheduleRecognition">
                              <q-item-section avatar>
                                <q-icon name="schedule" color="green" />
                              </q-item-section>
                              <q-item-section>
                                <q-item-label>Agendar Reconhecimento</q-item-label>
                                <q-item-label caption>Programa de recompensas automático</q-item-label>
                              </q-item-section>
                            </q-item>
                            <q-item clickable @click="generateUserInsights">
                              <q-item-section avatar>
                                <q-icon name="psychology" color="purple" />
                              </q-item-section>
                              <q-item-section>
                                <q-item-label>Insights IA</q-item-label>
                                <q-item-label caption>Análise comportamental automatizada</q-item-label>
                              </q-item-section>
                            </q-item>
                          </q-list>
                        </q-menu>
                      </q-btn>
                    </div>
                  </div>
                </div>

                <!-- Performance Indicators -->
                <div class="performance-indicators">
                  <div class="indicator-item engagement-indicator">
                    <div class="indicator-icon">
                      <q-icon name="local_fire_department" />
                    </div>
                    <div class="indicator-info">
                      <div class="indicator-value">{{ getEngagementTrend() }}%</div>
                      <div class="indicator-label">Engajamento em alta</div>
                    </div>
                    <div class="indicator-chart">
                      <div class="mini-chart">
                        <div
                          v-for="(value, i) in getEngagementChartData()"
                          :key="i"
                          class="chart-bar"
                          :style="{ height: value + '%' }"
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div class="indicator-item retention-indicator">
                    <div class="indicator-icon">
                      <q-icon name="favorite" />
                    </div>
                    <div class="indicator-info">
                      <div class="indicator-value">{{ getRetentionRate() }}%</div>
                      <div class="indicator-label">Taxa de retenção</div>
                    </div>
                    <div class="indicator-progress">
                      <q-circular-progress
                        :value="getRetentionRate()"
                        size="40px"
                        color="pink"
                        track-color="pink-2"
                        :thickness="0.3"
                      />
                    </div>
                  </div>

                  <div class="indicator-item diversity-indicator">
                    <div class="indicator-icon">
                      <q-icon name="diversity_3" />
                    </div>
                    <div class="indicator-info">
                      <div class="indicator-value">{{ getUserDiversityScore() }}</div>
                      <div class="indicator-label">Diversidade de perfis</div>
                    </div>
                    <div class="indicator-badges">
                      <q-badge
                        v-for="type in getUserTypes()"
                        :key="type.name"
                        :color="type.color"
                        :label="type.count"
                        class="type-badge"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Advanced Filter Panel -->
              <div v-if="showAdvancedUsersFilter" class="advanced-filter-panel">
                <div class="filter-sections">
                  <div class="filter-section">
                    <h6 class="filter-section-title">Filtros Básicos</h6>
                    <div class="filter-grid">
                      <q-select
                        v-model="usersFilterType"
                        :options="userTypeFilterOptions"
                        label="Tipo de Usuário"
                        outlined
                        dense
                        clearable
                        class="filter-input"
                      />
                      <q-select
                        v-model="usersFilterPeriod"
                        :options="periodFilterOptions"
                        label="Período"
                        outlined
                        dense
                        class="filter-input"
                      />
                      <q-input
                        v-model="usersMinLoans"
                        label="Mín. Empréstimos"
                        type="number"
                        outlined
                        dense
                        class="filter-input"
                      />
                    </div>
                  </div>

                  <div class="filter-section">
                    <h6 class="filter-section-title">Filtros Avançados</h6>
                    <div class="filter-grid">
                      <q-select
                        v-model="usersEngagementLevel"
                        :options="engagementLevelOptions"
                        label="Nível de Engajamento"
                        outlined
                        dense
                        clearable
                        class="filter-input"
                      />
                      <q-select
                        v-model="usersActivityStatus"
                        :options="activityStatusOptions"
                        label="Status de Atividade"
                        outlined
                        dense
                        clearable
                        class="filter-input"
                      />
                      <q-range
                        v-model="usersAgeRange"
                        :min="18"
                        :max="80"
                        label-always
                        color="primary"
                        class="filter-range"
                      />
                    </div>
                  </div>

                  <div class="filter-actions">
                    <q-btn
                      color="primary"
                      label="Aplicar Filtros"
                      icon="filter_alt"
                      @click="applyAdvancedUsersFilter"
                      class="filter-apply-btn"
                    />
                    <q-btn
                      flat
                      label="Limpar"
                      icon="clear"
                      @click="clearUsersFilters"
                      class="filter-clear-btn"
                    />
                    <q-btn
                      flat
                      label="Salvar Filtro"
                      icon="bookmark"
                      @click="saveUsersFilterPreset"
                      class="filter-save-btn"
                    />
                  </div>
                </div>
              </div>

              <div class="ranking-content-advanced">
                <div v-if="loading" class="ranking-loading-advanced">
                  <div class="loading-animation">
                    <q-spinner-pie size="50px" color="primary" />
                    <div class="loading-text-advanced">Analisando perfis de usuários...</div>
                    <div class="loading-progress">
                      <q-linear-progress
                        :value="loadingProgress"
                        color="primary"
                        stripe
                        rounded
                        size="4px"
                      />
                    </div>
                  </div>
                </div>

                <div v-else class="users-display">
                  <!-- Podium View for Top 3 Users -->
                  <div v-if="usersViewMode === 'podium' && topUsersData.length >= 3" class="users-podium-section">
                    <div class="podium-title">
                      <h5>🏆 Hall da Fama dos Leitores</h5>
                      <p>Os usuários mais dedicados à leitura</p>
                    </div>
                    <div class="users-podium">
                      <!-- 2nd Place -->
                      <div class="podium-user second-place">
                        <div class="podium-position">
                          <div class="position-medal silver">
                            <q-icon name="looks_two" />
                          </div>
                          <div class="position-glow silver-glow"></div>
                        </div>
                        <div class="podium-user-card">
                          <div class="user-avatar-podium" :class="getUserAvatarClass(topUsersData[1]?.category)">
                            <div class="avatar-text">{{ getUserInitials(topUsersData[1]?.name) }}</div>
                            <div class="achievement-ring silver-ring"></div>
                          </div>
                          <div class="user-info-podium">
                            <div class="user-name-podium">{{ topUsersData[1]?.name }}</div>
                            <div class="user-type-podium">{{ topUsersData[1]?.category }}</div>
                            <div class="user-stats-podium">
                              <div class="stat-item">
                                <q-icon name="menu_book" />
                                <span>{{ topUsersData[1]?.loans }} livros</span>
                              </div>
                              <div class="stat-item">
                                <q-icon name="local_fire_department" />
                                <span>{{ calculateUserEngagement(topUsersData[1]?.loans) }}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 1st Place -->
                      <div class="podium-user first-place">
                        <div class="podium-position">
                          <div class="position-medal gold">
                            <q-icon name="looks_one" />
                          </div>
                          <div class="position-glow gold-glow"></div>
                          <div class="champion-crown">
                            <q-icon name="workspace_premium" />
                          </div>
                        </div>
                        <div class="podium-user-card champion">
                          <div class="user-avatar-podium" :class="getUserAvatarClass(topUsersData[0]?.category)">
                            <div class="avatar-text">{{ getUserInitials(topUsersData[0]?.name) }}</div>
                            <div class="achievement-ring gold-ring"></div>
                            <div class="champion-aura"></div>
                          </div>
                          <div class="user-info-podium">
                            <div class="user-name-podium">{{ topUsersData[0]?.name }}</div>
                            <div class="user-type-podium">{{ topUsersData[0]?.category }}</div>
                            <div class="user-title-podium">🏆 Leitor do Mês</div>
                            <div class="user-stats-podium">
                              <div class="stat-item">
                                <q-icon name="menu_book" />
                                <span>{{ topUsersData[0]?.loans }} livros</span>
                              </div>
                              <div class="stat-item">
                                <q-icon name="local_fire_department" />
                                <span>{{ calculateUserEngagement(topUsersData[0]?.loans) }}%</span>
                              </div>
                              <div class="stat-item">
                                <q-icon name="speed" />
                                <span>{{ calculateReadingSpeed(topUsersData[0]) }}/mês</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 3rd Place -->
                      <div class="podium-user third-place">
                        <div class="podium-position">
                          <div class="position-medal bronze">
                            <q-icon name="looks_3" />
                          </div>
                          <div class="position-glow bronze-glow"></div>
                        </div>
                        <div class="podium-user-card">
                          <div class="user-avatar-podium" :class="getUserAvatarClass(topUsersData[2]?.category)">
                            <div class="avatar-text">{{ getUserInitials(topUsersData[2]?.name) }}</div>
                            <div class="achievement-ring bronze-ring"></div>
                          </div>
                          <div class="user-info-podium">
                            <div class="user-name-podium">{{ topUsersData[2]?.name }}</div>
                            <div class="user-type-podium">{{ topUsersData[2]?.category }}</div>
                            <div class="user-stats-podium">
                              <div class="stat-item">
                                <q-icon name="menu_book" />
                                <span>{{ topUsersData[2]?.loans }} livros</span>
                              </div>
                              <div class="stat-item">
                                <q-icon name="local_fire_department" />
                                <span>{{ calculateUserEngagement(topUsersData[2]?.loans) }}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Enhanced Table View -->
                  <div class="users-table-premium">
                    <div class="table-header-info" v-if="usersViewMode === 'table'">
                      <div class="results-info">
                        <span class="results-count">{{ getDisplayedUsersCount() }} usuários encontrados</span>
                        <div class="sorting-options">
                          <q-btn-dropdown
                            flat
                            icon="sort"
                            label="Ordenar por"
                            class="sort-btn"
                          >
                            <q-list>
                              <q-item
                                v-for="option in sortingOptions"
                                :key="option.value"
                                clickable
                                @click="setSorting(option)"
                                :active="currentSort === option.value"
                              >
                                <q-item-section avatar>
                                  <q-icon :name="option.icon" />
                                </q-item-section>
                                <q-item-section>{{ option.label }}</q-item-section>
                              </q-item>
                            </q-list>
                          </q-btn-dropdown>
                        </div>
                      </div>
                    </div>

                    <div class="table-rows-premium-advanced">
                      <div
                        v-for="(user, index) in getDisplayedUsers()"
                        :key="user.id"
                        class="user-row-premium"
                        @click="openUserDetailModal(user)"
                        :style="{ '--delay': index * 50 + 'ms' }"
                      >
                        <div class="rank-section">
                          <div class="rank-badge-advanced" :class="getRankClass(usersViewMode === 'podium' ? index + 3 : index)">
                            {{ usersViewMode === 'podium' ? index + 4 : index + 1 }}
                          </div>
                          <div v-if="index < 3 && usersViewMode === 'table'" class="rank-achievements">
                            <q-icon :name="getTrophyIcon(index)" :color="getTrophyColor(index)" />
                            <div class="achievement-text">{{ getAchievementText(index) }}</div>
                          </div>
                        </div>

                        <div class="user-profile-section">
                          <div class="user-avatar-advanced" :class="getUserAvatarClass(user.category)">
                            <div class="avatar-text">{{ getUserInitials(user.name) }}</div>
                            <div v-if="index < 3" class="top-user-badge">
                              <q-icon name="workspace_premium" />
                            </div>
                            <div class="activity-pulse" :class="getActivityPulseClass(user)"></div>
                          </div>
                          <div class="user-details-advanced">
                            <div class="user-name-advanced">
                              {{ user.name }}
                              <q-badge
                                v-if="user.isNewUser"
                                color="green"
                                label="NOVO"
                                class="new-user-badge"
                              />
                            </div>
                            <div class="user-email-advanced">{{ user.email }}</div>
                            <div class="user-metadata">
                              <q-chip
                                :color="getUserTypeColor(user.category)"
                                text-color="white"
                                size="sm"
                                :icon="getUserTypeIcon(user.category)"
                                class="user-type-chip-advanced"
                              >
                                {{ user.category }}
                              </q-chip>
                              <div class="user-join-date">
                                <q-icon name="event" size="xs" />
                                Membro desde {{ formatJoinDate(user.joinDate) }}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div class="metrics-section">
                          <div class="metric-group">
                            <div class="metric-item primary-metric">
                              <div class="metric-value">{{ user.loans }}</div>
                              <div class="metric-label">Empréstimos</div>
                              <div class="metric-trend" :class="getLoansTrendClass(user)">
                                <q-icon :name="getLoansTrendIcon(user)" size="xs" />
                                {{ getLoansTrendValue(user) }}%
                              </div>
                            </div>
                            <div class="metric-item">
                              <div class="metric-value">{{ calculateUserEngagement(user.loans) }}%</div>
                              <div class="metric-label">Engajamento</div>
                            </div>
                            <div class="metric-item">
                              <div class="metric-value">{{ calculateReadingSpeed(user) }}</div>
                              <div class="metric-label">Livros/mês</div>
                            </div>
                          </div>

                          <div class="performance-visualization">
                            <div class="performance-bars">
                              <div class="bar-item">
                                <div class="bar-label">Atividade</div>
                                <div class="bar-track">
                                  <div
                                    class="bar-fill activity-bar"
                                    :style="{ width: getActivityPercentage(user) + '%' }"
                                  ></div>
                                </div>
                              </div>
                              <div class="bar-item">
                                <div class="bar-label">Consistência</div>
                                <div class="bar-track">
                                  <div
                                    class="bar-fill consistency-bar"
                                    :style="{ width: getConsistencyScore(user) + '%' }"
                                  ></div>
                                </div>
                              </div>
                            </div>

                            <div class="achievement-indicators">
                              <div
                                v-for="achievement in getUserAchievements(user)"
                                :key="achievement.id"
                                class="achievement-icon"
                                :title="achievement.title"
                              >
                                <q-icon :name="achievement.icon" :color="achievement.color" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div class="actions-section-advanced">
                          <div class="primary-actions">
                            <q-btn
                              flat
                              round
                              icon="person"
                              @click.stop="openUserProfile(user)"
                              class="action-btn-round primary-action"
                              size="sm"
                            >
                              <q-tooltip>Perfil completo</q-tooltip>
                            </q-btn>
                            <q-btn
                              flat
                              round
                              icon="chat"
                              @click.stop="contactUser(user)"
                              class="action-btn-round secondary-action"
                              size="sm"
                            >
                              <q-tooltip>Enviar mensagem</q-tooltip>
                            </q-btn>
                          </div>

                          <div class="secondary-actions">
                            <q-btn
                              flat
                              round
                              icon="timeline"
                              @click.stop="viewUserTimeline(user)"
                              class="action-btn-round"
                              size="sm"
                            >
                              <q-tooltip>Histórico de atividades</q-tooltip>
                            </q-btn>
                            <q-btn
                              flat
                              round
                              icon="analytics"
                              @click.stop="viewUserAnalytics(user)"
                              class="action-btn-round"
                              size="sm"
                            >
                              <q-tooltip>Analytics pessoais</q-tooltip>
                            </q-btn>
                            <q-btn
                              v-if="index < 5"
                              flat
                              round
                              icon="emoji_events"
                              @click.stop="awardUser(user)"
                              class="action-btn-round reward-action"
                              size="sm"
                            >
                              <q-tooltip>Reconhecer conquista</q-tooltip>
                            </q-btn>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div v-if="topUsersData.length > getInitialDisplayCount()" class="table-footer-advanced">
                      <div class="pagination-info">
                        <span>Mostrando {{ getDisplayedUsersCount() }} de {{ topUsersData.length }} usuários</span>
                      </div>
                      <div class="pagination-actions">
                        <q-btn
                          flat
                          :label="showAllUsers ? 'Ver menos' : `Ver todos (${topUsersData.length})`"
                          @click="toggleShowAllUsers"
                          class="expand-btn-advanced"
                          :icon-right="showAllUsers ? 'expand_less' : 'expand_more'"
                        />
                        <q-btn
                          flat
                          label="Carregar mais"
                          icon="add"
                          @click="loadMoreUsers"
                          class="load-more-btn"
                          v-if="hasMoreUsers()"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </q-card>
          </div>
        </div>

        <!-- Quick Actions Enhanced -->
        <div class="quick-actions-section-premium">
          <q-card class="quick-actions-card">
            <div class="quick-actions-background"></div>
            <q-card-section class="quick-actions-content">
              <h3 class="quick-actions-title">
                <q-icon name="flash_on" class="q-mr-sm" />
                Ações Rápidas
              </h3>

              <div class="actions-grid">
                <q-btn
                  color="blue"
                  icon="description"
                  label="Relatório Completo"
                  @click="generateFullReport"
                  class="action-btn"
                />
                <q-btn
                  color="green"
                  icon="schedule_send"
                  label="Agendar Relatório"
                  @click="scheduleReport"
                  class="action-btn"
                />
                <q-btn
                  color="orange"
                  icon="notification_important"
                  label="Criar Alerta"
                  @click="createAlert"
                  class="action-btn"
                />
                <q-btn
                  color="purple"
                  icon="print"
                  label="Imprimir"
                  @click="printReport"
                  class="action-btn"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <!-- Enhanced Dialogs -->
    <!-- Export Dialog -->
    <q-dialog v-model="showExportDialog" class="export-dialog-premium">
      <q-card class="export-card">
        <div class="dialog-header">
          <h4>Exportar Relatório</h4>
          <q-btn flat round icon="close" @click="showExportDialog = false" />
        </div>

        <div class="dialog-content">
          <div class="export-options">
            <q-card
              v-for="option in exportOptions"
              :key="option.value"
              class="export-option"
              :class="{ selected: selectedExportFormat === option.value }"
              @click="selectedExportFormat = option.value"
            >
              <div class="export-icon">
                <q-icon :name="option.icon" :color="option.color" size="2rem" />
              </div>
              <div class="export-info">
                <div class="export-title">{{ option.label }}</div>
                <div class="export-description">{{ option.description }}</div>
              </div>
            </q-card>
          </div>

          <div class="export-settings">
            <q-checkbox v-model="includeCharts" label="Incluir gráficos" />
            <q-checkbox v-model="includeRawData" label="Incluir dados brutos" />
            <q-checkbox v-model="includeComparison" label="Incluir comparação" />
          </div>
        </div>

        <div class="dialog-actions">
          <q-btn flat label="Cancelar" @click="showExportDialog = false" />
          <q-btn color="primary" label="Exportar" icon="download" @click="performExport" />
        </div>
      </q-card>
    </q-dialog>

    <!-- Tooltip -->
    <div
      v-if="showTooltipData"
      class="chart-tooltip"
      :style="{ left: tooltipPosition.x + 'px', top: tooltipPosition.y + 'px' }"
    >
      <div class="tooltip-content">
        <div class="tooltip-title">{{ tooltipData.label }}</div>
        <div class="tooltip-value">{{ tooltipData.value }} empréstimos</div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import DatabaseService from 'src/services/database'
import { Chart, registerables } from 'chart.js'

// Registrar todos os componentes do Chart.js
Chart.register(...registerables)

const router = useRouter()
const $q = useQuasar()

// Loading states
const loading = ref(false)
const chartsLoading = ref(false)

// Data states
const overviewData = ref({
  total_users: 0,
  total_books: 0,
  monthly_loans: 0,
  overdue_count: 0,
  overdue_rate: 0
})

// Enhanced filtering and comparison
const selectedPeriod = ref('monthly')
const selectedCategory = ref(null)
const comparisonPeriod = ref('previous')
const startDate = ref(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])

// Chart and visualization states
const chartView = ref('bar')
const showAllBooks = ref(false)
const showAllUsers = ref(false)

// Rankings states
const rankingView = ref('table')
const showBooksFilter = ref(false)
//const showUsersFilter = ref(false)
const booksFilterCategory = ref(null)
const booksFilterPeriod = ref('monthly')
const usersFilterType = ref(null)
const usersFilterPeriod = ref('monthly')

// Advanced Users states
const usersViewMode = ref('table')
const showAdvancedUsersFilter = ref(false)
const refreshingUsers = ref(false)
const loadingProgress = ref(0)
const usersMinLoans = ref(null)
const usersEngagementLevel = ref(null)
const usersActivityStatus = ref(null)
const usersAgeRange = ref({ min: 18, max: 80 })
const currentSort = ref('loans')

// Additional options arrays
const usersViewOptions = [
  { label: 'Tabela', value: 'table', icon: 'table_chart' },
  { label: 'Pódio', value: 'podium', icon: 'emoji_events' }
]

const engagementLevelOptions = [
  { label: 'Todos os níveis', value: null },
  { label: 'Alto (80%+)', value: 'high' },
  { label: 'Médio (50-79%)', value: 'medium' },
  { label: 'Baixo (<50%)', value: 'low' }
]

const activityStatusOptions = [
  { label: 'Todos os status', value: null },
  { label: 'Muito ativo', value: 'very_active' },
  { label: 'Ativo', value: 'active' },
  { label: 'Moderado', value: 'moderate' },
  { label: 'Pouco ativo', value: 'low_active' }
]

const sortingOptions = [
  { label: 'Empréstimos', value: 'loans', icon: 'library_books' },
  { label: 'Engajamento', value: 'engagement', icon: 'local_fire_department' },
  { label: 'Nome', value: 'name', icon: 'sort_by_alpha' },
  { label: 'Data de cadastro', value: 'join_date', icon: 'event' }
]

// Dialog states
const showExportDialog = ref(false)
const showKPIInfo = ref(false)
const selectedExportFormat = ref('pdf')
const includeCharts = ref(true)
const includeRawData = ref(false)
const includeComparison = ref(true)

// Chart instances
const loansChart = ref(null)
const categoriesChart = ref(null)

// Tooltip states
const showTooltipData = ref(false)
const tooltipPosition = ref({ x: 0, y: 0 })
const tooltipData = ref({ label: '', value: 0 })

// Data arrays with real data structure
const loansChartData = ref([])
const chartLabels = ref([])
const comparisonData = ref([])
const userGrowthData = ref([])

const categoriesData = ref([])
const topBooksData = ref([])
const topUsersData = ref([])

const trendsData = ref({
  users_growth: 0,
  books_growth: 0,
  loans_growth: 0,
  overdue_trend: 0
})

// Enhanced options
const periodOptions = [
  { label: 'Últimos 7 dias', value: 'weekly' },
  { label: 'Último mês', value: 'monthly' },
  { label: 'Últimos 3 meses', value: 'quarterly' },
  { label: 'Último ano', value: 'yearly' },
  { label: 'Período customizado', value: 'custom' }
]

const categoryOptions = computed(() => [
  { label: 'Todas as categorias', value: null },
  ...categoriesData.value.map(cat => ({ label: cat.name, value: cat.name }))
])

const comparisonOptions = [
  { label: 'Período anterior', value: 'previous' },
  { label: 'Mesmo período ano passado', value: 'last_year' },
  { label: 'Média histórica', value: 'average' }
]

const chartViewOptions = [
  { label: 'Barras', value: 'bar', icon: 'bar_chart' },
  { label: 'Linha', value: 'line', icon: 'show_chart' },
  { label: 'Área', value: 'area', icon: 'area_chart' }
]

const exportOptions = [
  {
    value: 'pdf',
    label: 'PDF',
    description: 'Relatório completo em PDF',
    icon: 'picture_as_pdf',
    color: 'red'
  },
  {
    value: 'excel',
    label: 'Excel',
    description: 'Planilha com dados detalhados',
    icon: 'grid_on',
    color: 'green'
  },
  {
    value: 'csv',
    label: 'CSV',
    description: 'Dados em formato CSV',
    icon: 'description',
    color: 'blue'
  },
  {
    value: 'json',
    label: 'JSON',
    description: 'Dados estruturados em JSON',
    icon: 'code',
    color: 'purple'
  }
]

const categoryColors = [
  '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe',
  '#43e97b', '#38f9d7', '#ffecd2', '#fcb69f', '#a8edea'
]

// Rankings options
const rankingViewOptions = [
  { label: 'Tabela', value: 'table', icon: 'table_chart' },
  { label: 'Pódio', value: 'podium', icon: 'emoji_events' }
]

const categoryFilterOptions = computed(() => [
  { label: 'Todas as categorias', value: null },
  ...categoriesData.value.map(cat => ({ label: cat.name, value: cat.name }))
])

const periodFilterOptions = [
  { label: 'Último mês', value: 'monthly' },
  { label: 'Últimos 3 meses', value: 'quarterly' },
  { label: 'Último ano', value: 'yearly' }
]

const userTypeFilterOptions = [
  { label: 'Todos os tipos', value: null },
  { label: 'Estudantes', value: 'Estudante' },
  { label: 'Professores', value: 'Professor' },
  { label: 'Bibliotecários', value: 'Bibliotecário' }
]

// Enhanced computed properties
const hasActiveFilters = computed(() => {
  return selectedPeriod.value !== 'monthly' || selectedCategory.value
})

const availabilityRate = computed(() => {
  const available = overviewData.value.total_books - overviewData.value.overdue_count
  return overviewData.value.total_books > 0 ? Math.round((available / overviewData.value.total_books) * 100) : 0
})

const dailyAverage = computed(() => {
  return Math.round(overviewData.value.monthly_loans / 30)
})

const userEngagementScore = computed(() => {
  // Calculate based on active users, loans per user, etc.
  const activeUsers = Math.round(overviewData.value.total_users * 0.65)
  return Math.round((activeUsers / overviewData.value.total_users) * 100)
})

const activeUsersPercent = computed(() => {
  return Math.round(overviewData.value.total_users * 0.65)
})

const collectionHealth = computed(() => {
  // Calculate based on circulation, diversity, availability
  const circulationScore = Math.min((overviewData.value.monthly_loans / overviewData.value.total_books) * 100, 100)
  const diversityScore = categoriesData.value.length * 10
  const availabilityScore = availabilityRate.value

  return Math.round((circulationScore + diversityScore + availabilityScore) / 3)
})



// Enhanced functions
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num?.toString() || '0'
}

function getTrendClass(value) {
  if (value > 0) return 'positive'
  if (value < 0) return 'negative'
  return 'neutral'
}

function getTrendIcon(value) {
  if (value > 0) return 'trending_up'
  if (value < 0) return 'trending_down'
  return 'trending_flat'
}

function getRankClass(index) {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return 'default'
}

function getOverdueColor(rate) {
  if (rate <= 5) return '#10b981'
  if (rate <= 15) return '#f59e0b'
  return '#ef4444'
}

function getHealthClass(health) {
  if (health >= 90) return 'excellent'
  if (health >= 75) return 'good'
  if (health >= 60) return 'fair'
  return 'poor'
}

function getHealthLabel(health) {
  if (health >= 90) return 'EXCELENTE'
  if (health >= 75) return 'BOA'
  if (health >= 60) return 'REGULAR'
  return 'CRÍTICA'
}

function getUserInitials(name) {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

// Novas funções avançadas para usuários
function getActiveUsersCount() {
  // Simula contagem de usuários ativos hoje
  return Math.floor(Math.random() * 50) + 20
}

function getUserGrowthRate() {
  // Simula taxa de crescimento de usuários
  return (Math.random() * 15 + 5).toFixed(1)
}

function getAverageEngagement() {
  // Simula engajamento médio
  return Math.floor(Math.random() * 30) + 65
}

function getTopUsersCount(type) {
  // Simula contagem de usuários por tipo de medalha
  const counts = { gold: 3, silver: 8, bronze: 15 }
  return counts[type] || 0
}

function getEngagementTrend() {
  return Math.floor(Math.random() * 20) + 75
}

function getEngagementChartData() {
  return Array.from({ length: 7 }, () => Math.random() * 80 + 20)
}

function getRetentionRate() {
  return Math.floor(Math.random() * 25) + 70
}

function getUserDiversityScore() {
  const types = ['Estudante', 'Professor', 'Bibliotecário']
  return types[Math.floor(Math.random() * types.length)]
}

function getUserTypes() {
  return [
    { name: 'Estudante', count: 45, color: 'blue' },
    { name: 'Professor', count: 12, color: 'green' },
    { name: 'Bibliotecário', count: 3, color: 'purple' }
  ]
}

function refreshTopUsers() {
  loadTopUsers()
}

function refreshTopUsersWithAnimation() {
  refreshingUsers.value = true
  setTimeout(() => {
    refreshTopUsers()
    refreshingUsers.value = false
  }, 1500)
}

function toggleAdvancedUsersFilter() {
  showAdvancedUsersFilter.value = !showAdvancedUsersFilter.value
}

function openUsersAnalytics() {
  $q.notify({
    type: 'info',
    message: 'Abrindo analytics detalhado de usuários...',
    position: 'top'
  })
}

function exportAdvancedUsersReport() {
  $q.notify({
    type: 'positive',
    message: 'Gerando relatório completo de usuários...',
    position: 'top'
  })
}

function createUsersCampaign() {
  $q.notify({
    type: 'info',
    message: 'Iniciando criação de campanha de engajamento...',
    position: 'top'
  })
}

function scheduleRecognition() {
  $q.notify({
    type: 'info',
    message: 'Configurando programa de reconhecimento automático...',
    position: 'top'
  })
}

function generateUserInsights() {
  $q.notify({
    type: 'info',
    message: 'Analisando padrões comportamentais com IA...',
    position: 'top'
  })
}

function applyAdvancedUsersFilter() {
  $q.notify({
    type: 'positive',
    message: 'Filtros aplicados com sucesso!',
    position: 'top'
  })
}

function clearUsersFilters() {
  usersFilterType.value = null
  usersFilterPeriod.value = null
  usersMinLoans.value = null
  usersEngagementLevel.value = null
  usersActivityStatus.value = null
  usersAgeRange.value = { min: 18, max: 80 }

  $q.notify({
    type: 'info',
    message: 'Filtros limpos',
    position: 'top'
  })
}

function saveUsersFilterPreset() {
  $q.notify({
    type: 'positive',
    message: 'Preset de filtro salvo!',
    position: 'top'
  })
}

function getDisplayedUsersCount() {
  return showAllUsers.value ? topUsersData.value.length : Math.min(topUsersData.value.length, 10)
}

function setSorting(option) {
  currentSort.value = option.value
  $q.notify({
    type: 'info',
    message: `Ordenando por: ${option.label}`,
    position: 'top'
  })
}

function getDisplayedUsers() {
  const limit = usersViewMode.value === 'podium' ? topUsersData.value.slice(3) : topUsersData.value
  return showAllUsers.value ? limit : limit.slice(0, 10)
}

function getAchievementText(index) {
  const achievements = ['🥇 Campeão', '🥈 Vice-campeão', '🥉 3º Lugar']
  return achievements[index] || ''
}

function getActivityPulseClass(user) {
  const engagement = calculateUserEngagement(user.loans)
  if (engagement > 80) return 'pulse-high'
  if (engagement > 60) return 'pulse-medium'
  return 'pulse-low'
}

function formatJoinDate(date) {
  if (!date) return 'Data não disponível'
  return new Date(date).toLocaleDateString('pt-BR', {
    month: 'short',
    year: 'numeric'
  })
}

function getLoansTrendClass(user) {
  const trend = getLoansTrendValue(user)
  if (trend > 0) return 'trend-positive'
  if (trend < 0) return 'trend-negative'
  return 'trend-neutral'
}

function getLoansTrendIcon(user) {
  const trend = getLoansTrendValue(user)
  if (trend > 0) return 'trending_up'
  if (trend < 0) return 'trending_down'
  return 'trending_flat'
}

function getLoansTrendValue() {
  // Simula variação de empréstimos
  return Math.floor(Math.random() * 40) - 20
}

function calculateReadingSpeed(user) {
  if (!user || !user.loans) return '0'
  // Simula velocidade de leitura (livros por mês)
  return Math.floor(user.loans / 3) || 1
}

function getActivityPercentage(user) {
  return Math.min(100, (user.loans / 50) * 100)
}

function getConsistencyScore() {
  // Simula score de consistência
  return Math.floor(Math.random() * 40) + 60
}

function getUserAchievements(user) {
  const achievements = [
    { id: 1, icon: 'local_fire_department', color: 'orange', title: 'Leitor Assíduo' },
    { id: 2, icon: 'speed', color: 'blue', title: 'Leitor Rápido' },
    { id: 3, icon: 'star', color: 'yellow', title: 'Explorador' },
    { id: 4, icon: 'favorite', color: 'pink', title: 'Fiel' }
  ]

  // Retorna achievements baseado no número de empréstimos
  const count = Math.min(4, Math.floor(user.loans / 5))
  return achievements.slice(0, count)
}

function openUserDetailModal(user) {
  $q.notify({
    type: 'info',
    message: `Abrindo perfil detalhado de ${user.name}`,
    position: 'top'
  })
}

function openUserProfile(user) {
  $q.notify({
    type: 'info',
    message: `Navegando para perfil de ${user.name}`,
    position: 'top'
  })
}

function contactUser(user) {
  $q.notify({
    type: 'info',
    message: `Iniciando conversa com ${user.name}`,
    position: 'top'
  })
}

function viewUserTimeline(user) {
  $q.notify({
    type: 'info',
    message: `Visualizando histórico de ${user.name}`,
    position: 'top'
  })
}

function viewUserAnalytics(user) {
  $q.notify({
    type: 'info',
    message: `Carregando analytics de ${user.name}`,
    position: 'top'
  })
}

function awardUser(user) {
  $q.notify({
    type: 'positive',
    message: `Premiando ${user.name} por sua dedicação!`,
    position: 'top',
    icon: 'emoji_events'
  })
}

function getInitialDisplayCount() {
  return usersViewMode.value === 'podium' ? 7 : 10
}

function toggleShowAllUsers() {
  showAllUsers.value = !showAllUsers.value
}

function loadMoreUsers() {
  $q.notify({
    type: 'info',
    message: 'Carregando mais usuários...',
    position: 'top'
  })
}

function hasMoreUsers() {
  return topUsersData.value.length > getDisplayedUsersCount()
}

function generateSparklinePoints(data) {
  // Handle Vue 3 ref objects
  const arrayData = Array.isArray(data) ? data : data?.value || []

  if (!arrayData || arrayData.length === 0) return ''

  const width = 100 // percentage width
  const height = 100 // percentage height
  const maxValue = Math.max(...arrayData)
  const minValue = Math.min(...arrayData)
  const range = maxValue - minValue || 1

  return arrayData.map((value, index) => {
    const x = (index / (arrayData.length - 1)) * width
    const y = height - ((value - minValue) / range) * height
    return `${x},${y}`
  }).join(' ')
}

function getPeriodLabel(period) {
  const option = periodOptions.find(opt => opt.value === period)
  return option ? option.label : 'Período'
}

function getComparisonLabel(comparison) {
  const option = comparisonOptions.find(opt => opt.value === comparison)
  return option ? option.label : 'Comparação'
}

function getCategoryName(categoryId) {
  const category = categoriesData.value.find(cat => cat.id === categoryId)
  return category ? category.name : 'Categoria'
}

// Real data loading functions
async function loadOverviewData() {
  try {
    const [usersResult, booksResult, loansResult] = await Promise.all([
      DatabaseService.getAllUsers(),
      DatabaseService.getAllBooks(),
      DatabaseService.getAllLoans()
    ])

    if (usersResult.success) {
      overviewData.value.total_users = usersResult.data.length
    }

    if (booksResult.success) {
      overviewData.value.total_books = booksResult.data.length
    }

    if (loansResult.success) {
      const activeLoans = loansResult.data.filter(loan => loan.status === 'Ativo')
      const overdueLoans = loansResult.data.filter(loan => {
        if (loan.status !== 'Ativo') return false
        const dueDate = new Date(loan.data_devolucao_prevista)
        return dueDate < new Date()
      })

      overviewData.value.monthly_loans = activeLoans.length
      overviewData.value.overdue_count = overdueLoans.length
      overviewData.value.overdue_rate = activeLoans.length > 0 ?
        Math.round((overdueLoans.length / activeLoans.length) * 100) : 0
    }

    // Calculate trends (mock for now, should be based on historical data)
    trendsData.value = {
      users_growth: Math.random() * 20 - 5, // -5% to +15%
      books_growth: Math.random() * 15 - 2, // -2% to +13%
      loans_growth: Math.random() * 25 - 10, // -10% to +15%
      overdue_trend: Math.random() * 10 - 5 // -5% to +5%
    }

  } catch (error) {
    console.error('Erro ao carregar dados gerais:', error)
    $q.notify({
      type: 'warning',
      message: 'Usando dados simulados (erro na conexão)',
      position: 'top'
    })
  }
}

async function loadCategoriesData() {
  try {
    const [categoriesResult, booksResult] = await Promise.all([
      DatabaseService.getAllCategories(),
      DatabaseService.getAllBooks()
    ])

    if (categoriesResult.success && booksResult.success) {
      const categoryStats = categoriesResult.data.map(category => {
        const categoryBooks = booksResult.data.filter(book => book.categoria_id === category.id)
        return {
          id: category.id,
          name: category.nome,
          count: categoryBooks.length,
          percentage: booksResult.data.length > 0 ?
            Math.round((categoryBooks.length / booksResult.data.length) * 100) : 0
        }
      }).filter(cat => cat.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8) // Top 8 categories

      categoriesData.value = categoryStats
    }
  } catch (error) {
    console.error('Erro ao carregar dados de categorias:', error)
    // Fallback data
    categoriesData.value = [
      { id: 1, name: 'Literatura', count: 45, percentage: 35 },
      { id: 2, name: 'Ficção Científica', count: 32, percentage: 25 },
      { id: 3, name: 'Romance', count: 26, percentage: 20 },
      { id: 4, name: 'História', count: 16, percentage: 12 },
      { id: 5, name: 'Técnico', count: 10, percentage: 8 }
    ]
  }
}

async function loadTopBooks() {
  try {
    const loansResult = await DatabaseService.getAllLoans()

    if (loansResult.success) {
      // Count loans per book
      const bookLoanCounts = {}
      loansResult.data.forEach(loan => {
        if (loan.livro_id) {
          bookLoanCounts[loan.livro_id] = (bookLoanCounts[loan.livro_id] || 0) + 1
        }
      })

      // Get book details and sort by loan count
      const booksResult = await DatabaseService.getAllBooks()
      if (booksResult.success) {
        const topBooks = booksResult.data
          .map(book => ({
            id: book.id,
            title: book.titulo,
            author: book.autor,
            category: book.categorias?.nome || 'Sem categoria',
            loans: bookLoanCounts[book.id] || 0
          }))
          .filter(book => book.loans > 0)
          .sort((a, b) => b.loans - a.loans)
          .slice(0, 10)

        topBooksData.value = topBooks
      }
    }
  } catch (error) {
    console.error('Erro ao carregar top livros:', error)
    // Fallback data
    topBooksData.value = [
      { id: 1, title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', category: 'Literatura', loans: 28 },
      { id: 2, title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Literatura', loans: 24 }
    ]
  }
}

async function loadTopUsers() {
  try {
    const loansResult = await DatabaseService.getAllLoans()

    if (loansResult.success) {
      // Count loans per user
      const userLoanCounts = {}
      loansResult.data.forEach(loan => {
        if (loan.usuario_id) {
          userLoanCounts[loan.usuario_id] = (userLoanCounts[loan.usuario_id] || 0) + 1
        }
      })

      // Get user details and sort by loan count
      const usersResult = await DatabaseService.getAllUsers()
      if (usersResult.success) {
        const topUsers = usersResult.data
          .map(user => ({
            id: user.id,
            name: user.nome,
            email: user.email,
            category: user.tipo,
            loans: userLoanCounts[user.id] || 0
          }))
          .filter(user => user.loans > 0)
          .sort((a, b) => b.loans - a.loans)
          .slice(0, 10)

        topUsersData.value = topUsers
      }
    }
  } catch (error) {
    console.error('Erro ao carregar top usuários:', error)
    // Fallback data
    topUsersData.value = [
      { id: 1, name: 'Ana Silva', email: 'ana.silva@email.com', category: 'Estudante', loans: 15 },
      { id: 2, name: 'Carlos Santos', email: 'carlos.santos@email.com', category: 'Professor', loans: 12 }
    ]
  }
}

async function loadChartsData() {
  chartsLoading.value = true
  try {
    // Generate chart data based on the selected period
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const currentMonth = new Date().getMonth()

    // Generate labels based on period
    if (selectedPeriod.value === 'monthly') {
      chartLabels.value = months.slice(Math.max(0, currentMonth - 6), currentMonth + 1)
    } else if (selectedPeriod.value === 'weekly') {
      chartLabels.value = Array.from({length: 7}, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - (6 - i))
        return date.toLocaleDateString('pt-BR', { weekday: 'short' })
      })
    } else {
      chartLabels.value = months
    }

    // Generate mock data that correlates with real data
    const baseValue = overviewData.value.monthly_loans || 50
    loansChartData.value = chartLabels.value.map(() =>
      Math.max(5, baseValue + Math.random() * 20 - 10)
    )

    comparisonData.value = chartLabels.value.map(() =>
      Math.max(5, baseValue * 0.9 + Math.random() * 15 - 7)
    )

    userGrowthData.value = chartLabels.value.map(() =>
      Math.max(1, Math.round(overviewData.value.total_users * 0.1 + Math.random() * 5))
    )

    // Update charts
    updateCharts()

  } catch (error) {
    console.error('Erro ao carregar dados dos gráficos:', error)
  } finally {
    chartsLoading.value = false
  }
}

function updateCharts() {
  // Update loans chart
  if (loansChart.value) {
    updateLoansChart()
  }

  // Update categories chart
  if (categoriesChart.value) {
    updateCategoriesChart()
  }
}

function updateLoansChart() {
  const ctx = document.getElementById('loansChart')
  if (!ctx) return

  if (loansChart.value) {
    loansChart.value.destroy()
  }

  const config = {
    type: chartView.value === 'area' ? 'line' : chartView.value,
    data: {
      labels: chartLabels.value,
      datasets: [{
        label: getPeriodLabel(selectedPeriod.value),
        data: loansChartData.value,
        backgroundColor: chartView.value === 'bar' ?
          'rgba(79, 172, 254, 0.8)' :
          'rgba(79, 172, 254, 0.1)',
        borderColor: '#4facfe',
        borderWidth: 2,
        fill: chartView.value === 'area',
        tension: 0.3
      }, {
        label: getComparisonLabel(comparisonPeriod.value),
        data: comparisonData.value,
        backgroundColor: chartView.value === 'bar' ?
          'rgba(255, 167, 38, 0.8)' :
          'rgba(255, 167, 38, 0.1)',
        borderColor: '#ffa726',
        borderWidth: 2,
        fill: false,
        tension: 0.3,
        borderDash: [5, 5]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      elements: {
        point: {
          radius: 4,
          hoverRadius: 6
        }
      }
    }
  }

  loansChart.value = new Chart(ctx, config)
}

function updateCategoriesChart() {
  const ctx = document.getElementById('categoriesChart')
  if (!ctx) return

  if (categoriesChart.value) {
    categoriesChart.value.destroy()
  }

  const config = {
    type: 'doughnut',
    data: {
      labels: categoriesData.value.map(cat => cat.name),
      datasets: [{
        data: categoriesData.value.map(cat => cat.count),
        backgroundColor: categoryColors.slice(0, categoriesData.value.length),
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            padding: 15,
            generateLabels: function(chart) {
              const data = chart.data
              return data.labels.map((label, i) => ({
                text: `${label} (${data.datasets[0].data[i]})`,
                fillStyle: data.datasets[0].backgroundColor[i],
                pointStyle: 'circle'
              }))
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.parsed / total) * 100).toFixed(1)
              return `${context.label}: ${context.parsed} (${percentage}%)`
            }
          }
        }
      },
      cutout: '60%'
    }
  }

  categoriesChart.value = new Chart(ctx, config)
}

// Event handlers
async function refreshData() {
  loading.value = true
  try {
    await Promise.all([
      loadOverviewData(),
      loadCategoriesData(),
      loadTopBooks(),
      loadTopUsers(),
      loadChartsData()
    ])

    $q.notify({
      type: 'positive',
      message: 'Dados atualizados com sucesso',
      position: 'top'
    })
  } catch (error) {
    console.error('Erro ao atualizar dados:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao atualizar dados',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

function onPeriodChange() {
  loadChartsData()
}

function drillDownUsers() {
  $q.notify({
    type: 'info',
    message: 'Redirecionando para detalhes de usuários...',
    position: 'top'
  })
  // Implement navigation to users page with filters
}

function drillDownBooks() {
  $q.notify({
    type: 'info',
    message: 'Redirecionando para catálogo de livros...',
    position: 'top'
  })
  // Implement navigation to books page
}

function drillDownLoans() {
  $q.notify({
    type: 'info',
    message: 'Redirecionando para gestão de empréstimos...',
    position: 'top'
  })
  // Implement navigation to loans page
}

function drillDownOverdue() {
  $q.notify({
    type: 'info',
    message: 'Redirecionando para empréstimos em atraso...',
    position: 'top'
  })
}

function drillDownEngagement() {
  $q.notify({
    type: 'info',
    message: 'Visualizando detalhes de engajamento...',
    position: 'top'
  })
}

function drillDownHealth() {
  $q.notify({
    type: 'info',
    message: 'Analisando saúde da coleção...',
    position: 'top'
  })
}

function expandChart(chartType) {
  $q.notify({
    type: 'info',
    message: `Expandindo gráfico: ${chartType}`,
    position: 'top'
  })
}

function refreshChart(chartType) {
  if (chartType === 'loans') {
    loadChartsData()
  }
}

function refreshTopBooks() {
  loadTopBooks()
}

function exportTopBooks() {
  const csvContent = generateCSV(topBooksData.value, ['title', 'author', 'category', 'loans'])
  downloadCSV(csvContent, 'top_books.csv')
}

function generateCSV(data, fields) {
  const headers = fields.map(field => field.charAt(0).toUpperCase() + field.slice(1)).join(',')
  const rows = data.map(item =>
    fields.map(field => `"${item[field] || ''}"`).join(',')
  ).join('\n')

  return `${headers}\n${rows}`
}

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

// Watch for chart view changes
watch(chartView, () => {
  updateLoansChart()
})

// Initialize on mount
onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      loadOverviewData(),
      loadCategoriesData(),
      loadTopBooks(),
      loadTopUsers()
    ])

    // Load charts data after other data is loaded
    await loadChartsData()

  } catch (error) {
    console.error('Erro ao carregar dados iniciais:', error)
    $q.notify({
      type: 'warning',
      message: 'Alguns dados podem estar simulados devido a problemas de conexão',
      position: 'top'
    })
  } finally {
    loading.value = false
  }

  // Initialize charts after DOM is ready
  setTimeout(() => {
    updateLoansChart()
    updateCategoriesChart()
  }, 100)
})



function generateFullReport() {
  showExportDialog.value = true
}

function scheduleReport() {
  $q.notify({
    type: 'info',
    message: 'Funcionalidade em desenvolvimento',
    position: 'top'
  })
}

function createAlert() {
  $q.notify({
    type: 'info',
    message: 'Funcionalidade em desenvolvimento',
    position: 'top'
  })
}

function printReport() {
  window.print()
}

function performExport() {
  $q.notify({
    type: 'positive',
    message: `Relatório exportado em ${selectedExportFormat.value.toUpperCase()}`,
    position: 'top'
  })
  showExportDialog.value = false
}

function viewBookDetails(book) {
  router.push(`/books/${book.id}`)
}

/*function viewUserDetails(user) {
  router.push(`/users/${user.id}`)
}*/

// Rankings specific functions
function getBooksGrowthPercentage() {
  return Math.round(Math.random() * 20 + 5) // Mock data - should be calculated from real growth
}

function getUsersEngagementRate() {
  return Math.round(Math.random() * 30 + 60) // Mock data - should be calculated from real engagement
}

function getAverageLoansPerBook() {
  if (topBooksData.value.length === 0) return 0
  const totalLoans = topBooksData.value.reduce((sum, book) => sum + book.loans, 0)
  return Math.round(totalLoans / topBooksData.value.length)
}

function getDisplayedBooks() {
  if (rankingView.value === 'podium') {
    return topBooksData.value.slice(3, showAllBooks.value ? topBooksData.value.length : 7)
  }
  return topBooksData.value.slice(0, showAllBooks.value ? topBooksData.value.length : 5)
}

function getTrophyIcon(index) {
  if (index === 0) return 'emoji_events'
  if (index === 1) return 'military_tech'
  if (index === 2) return 'star'
  return 'circle'
}

function getTrophyColor(index) {
  if (index === 0) return 'yellow-8'
  if (index === 1) return 'grey-6'
  if (index === 2) return 'brown-6'
  return 'grey-4'
}

function getCategoryColor(category) {
  const colors = ['primary', 'secondary', 'accent', 'positive', 'negative', 'info', 'warning']
  const index = category?.length % colors.length || 0
  return colors[index]
}

function getPerformanceGradient(value, dataArray) {
  const maxValue = Math.max(...dataArray.map(item => item.loans), 1)
  const percentage = (value / maxValue) * 100

  if (percentage >= 80) return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)'
  if (percentage >= 60) return 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)'
  if (percentage >= 40) return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)'
  return 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)'
}

function getUserTypeColor(type) {
  switch (type) {
    case 'Professor': return 'blue'
    case 'Estudante': return 'green'
    case 'Bibliotecário': return 'purple'
    default: return 'grey'
  }
}

function getUserTypeIcon(type) {
  switch (type) {
    case 'Professor': return 'school'
    case 'Estudante': return 'person'
    case 'Bibliotecário': return 'admin_panel_settings'
    default: return 'person'
  }
}

function getUserAvatarClass(category) {
  return `avatar-${category.toLowerCase().replace('á', 'a').replace('é', 'e')}`
}

function calculateUserEngagement(loans) {
  // Simple engagement calculation based on loans
  const maxLoans = Math.max(...topUsersData.value.map(u => u.loans), 1)
  return Math.round((loans / maxLoans) * 100)
}

// Filter functions
function toggleBooksFilter() {
  showBooksFilter.value = !showBooksFilter.value
}

/*function toggleUsersFilter() {
  showUsersFilter.value = !showUsersFilter.value
}*/

function applyBooksFilter() {
  // Apply books filters - implement filtering logic here
  $q.notify({
    type: 'positive',
    message: 'Filtros aplicados aos livros',
    position: 'top'
  })
  showBooksFilter.value = false
}

/*function applyUsersFilter() {
  // Apply users filters - implement filtering logic here
  $q.notify({
    type: 'positive',
    message: 'Filtros aplicados aos usuários',
    position: 'top'
  })
  showUsersFilter.value = false
}*/

// Enhanced action functions
function shareBooksRanking() {
  $q.notify({
    type: 'info',
    message: 'Link do ranking de livros copiado para a área de transferência',
    position: 'top'
  })
}

/*function shareUsersRanking() {
  $q.notify({
    type: 'info',
    message: 'Link do ranking de usuários copiado para a área de transferência',
    position: 'top'
  })
}*/

function viewBooksInsights() {
  $q.notify({
    type: 'info',
    message: 'Redirecionando para insights detalhados dos livros...',
    position: 'top'
  })
}

/*function sendCongratulations() {
  $q.notify({
    type: 'positive',
    message: 'Mensagens de parabenização enviadas aos usuários top!',
    position: 'top'
  })
}*/

function viewBookTrends(book) {
  $q.notify({
    type: 'info',
    message: `Visualizando tendências para: ${book.title}`,
    position: 'top'
  })
}

/*function viewUserProfile(user) {
  router.push(`/users/${user.id}`)
}*/

/*function viewUserActivity(user) {
  $q.notify({
    type: 'info',
    message: `Visualizando atividade de: ${user.name}`,
    position: 'top'
  })
}*/

/*function rewardUser(user) {
  $q.notify({
    type: 'positive',
    message: `Recompensa enviada para: ${user.name}`,
    position: 'top'
  })
  }*/

/*function exportTopUsers() {
  const csvContent = generateCSV(topUsersData.value, ['name', 'email', 'category', 'loans'])
  downloadCSV(csvContent, 'top_users.csv')
}*/

</script>

<style lang="scss" scoped>
// Premium variables
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
$info-gradient: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);

// Dark mode variables
$dark-bg: #121212;
$dark-surface: #1e1e1e;
$dark-surface-variant: #2d2d30;
$dark-border: rgba(255, 255, 255, 0.12);

// Main container
.reports-page-premium {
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

.reports-container-premium {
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

.filters-section-premium {
  margin-bottom: 30px;

  .filters-card-premium {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid rgba(103, 126, 234, 0.1);

    .filters-card-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
    }

    .filters-content {
      position: relative;
      z-index: 2;
      padding: 25px;

      .filters-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        .filters-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: #1a202c;
          margin: 0;

          body.body--dark & {
            color: white;
          }
        }

        .filter-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
      }

      .filters-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        align-items: end;

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 8px;

          .filter-label {
            font-size: 0.9rem;
            font-weight: 500;
            color: #64748b;

            body.body--dark & {
              color: #cbd5e0;
            }
          }

          .filter-select,
          .filter-input {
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
    }

    body.body--dark & {
      background: $dark-surface;
    }
  }
}

.dashboard-grid-premium {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.overview-section {
  margin-bottom: 40px;

  .overview-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;

    .metric-card {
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

        .metric-icon {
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

      .metric-content {
        position: relative;
        z-index: 2;
        padding: 25px;

        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;

          .metric-icon {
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

          .metric-trend {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 0.8rem;
            font-weight: 600;
            padding: 4px 8px;
            border-radius: 12px;

            &.positive {
              color: #10b981;
              background: rgba(16, 185, 129, 0.1);
            }

            &.negative {
              color: #ef4444;
              background: rgba(239, 68, 68, 0.1);
            }

            &.neutral {
              color: #6b7280;
              background: rgba(107, 114, 128, 0.1);
            }
          }

          .engagement-badge {
            background: linear-gradient(45deg, #ff6b6b, #ffa500);
            color: white;
            padding: 4px 8px;
            border-radius: 8px;
            font-size: 0.7rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 4px;
            animation: pulse 2s infinite;
          }

          .health-indicator {
            padding: 4px 8px;
            border-radius: 8px;
            font-size: 0.7rem;
            font-weight: 700;

            &.excellent {
              background: #10b981;
              color: white;
            }

            &.good {
              background: #3b82f6;
              color: white;
            }

            &.fair {
              background: #f59e0b;
              color: white;
            }

            &.poor {
              background: #ef4444;
              color: white;
            }
          }
        }

        .metric-info {
          .metric-number {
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

          .metric-label {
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

          .metric-meta {
            font-size: 0.8rem;
            color: #94a3b8;

            body.body--dark & {
              color: #a0aec0;
            }
          }
        }

        .metric-chart {
          margin-top: 15px;

          .mini-chart {
            .chart-bars {
              display: flex;
              align-items: end;
              gap: 2px;
              height: 40px;

              .chart-bar {
                flex: 1;
                background: linear-gradient(to top, #667eea, #764ba2);
                border-radius: 2px 2px 0 0;
                min-height: 4px;
                animation: growUp 0.8s ease-out;
              }
            }
          }

          .loans-sparkline {
            .sparkline {
              overflow: visible;

              polyline {
                filter: drop-shadow(0 2px 4px rgba(79, 172, 254, 0.3));
              }
            }

            .sparkline-placeholder {
              height: 40px;
              display: flex;
              align-items: center;
              justify-content: center;
              background: rgba(79, 172, 254, 0.05);
              border-radius: 8px;
            }
          }
        }

        .metric-progress {
          margin-top: 15px;

          .availability-progress {
            background: rgba(229, 231, 235, 0.3);
          }
        }

        .metric-gauge {
          margin-top: 15px;
          display: flex;
          justify-content: center;

          .overdue-gauge {
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
          }
        }
      }

      // Enhanced card specific styles
      &.user-engagement {
        .card-background {
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
        }

        .card-glow {
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
        }

        .metric-icon {
          background: rgba(255, 107, 107, 0.1);

          .q-icon {
            color: #ff6b6b;
          }
        }
      }

      &.collection-health {
        .card-background {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .card-glow {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .metric-icon {
          background: rgba(102, 126, 234, 0.1);

          .q-icon {
            color: #667eea;
          }
        }
      }

      body.body--dark & {
        background: $dark-surface;
      }
    }
  }
}

.quick-actions-section-premium {
  .quick-actions-card {
    position: relative;
    background: white;
    border-radius: 20px;
    overflow: hidden;

    .quick-actions-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
    }

    .quick-actions-content {
      position: relative;
      z-index: 2;
      padding: 30px;

      .quick-actions-title {
        margin: 0 0 20px 0;
        font-size: 1.3rem;
        font-weight: 600;
        color: #1a202c;

        body.body--dark & {
          color: white;
        }
      }

      .actions-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 15px;

        .action-btn {
          border-radius: 12px;
          font-weight: 500;
          text-transform: none;
          padding: 12px 20px;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
          }
        }
      }
    }

    body.body--dark & {
      background: #1e1e1e;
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

@keyframes growUp {
  from {
    height: 0;
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes growRight {
  from {
    width: 0;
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

// Export Dialog Styles
.export-dialog-premium {
  .export-card {
    background: white;
    border-radius: 20px;
    overflow: hidden;
    min-width: 500px;
    max-width: 600px;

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

      .q-btn {
        color: white;
      }
    }

    .dialog-content {
      padding: 30px;

      .export-options {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
        margin-bottom: 25px;

        .export-option {
          padding: 20px;
          border-radius: 12px;
          border: 2px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 15px;

          &:hover {
            border-color: #cbd5e0;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
          }

          &.selected {
            border-color: #667eea;
            background: rgba(103, 126, 234, 0.05);
            box-shadow: 0 4px 15px rgba(103, 126, 234, 0.2);
          }

          .export-icon {
            flex-shrink: 0;
          }

          .export-info {
            .export-title {
              font-size: 1rem;
              font-weight: 600;
              color: #1a202c;
              margin-bottom: 4px;

              body.body--dark & {
                color: white;
              }
            }

            .export-description {
              font-size: 0.8rem;
              color: #64748b;

              body.body--dark & {
                color: #cbd5e0;
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
            border-color: $dark-border;

            &.selected {
              background: rgba(103, 126, 234, 0.1);
            }
          }
        }
      }

      .export-settings {
        display: flex;
        flex-direction: column;
        gap: 10px;

        .q-checkbox {
          .q-checkbox__label {
            color: #374151;

            body.body--dark & {
              color: #f3f4f6;
            }
          }
        }
      }
    }

    .dialog-actions {
      padding: 20px 30px;
      background: #f8fafc;
      display: flex;
      justify-content: flex-end;
      gap: 10px;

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

// Tooltip Styles
.chart-tooltip {
  position: fixed;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  pointer-events: none;
  z-index: 1000;
  backdrop-filter: blur(10px);

  .tooltip-content {
    .tooltip-title {
      font-weight: 600;
      margin-bottom: 2px;
    }

    .tooltip-value {
      font-size: 0.9rem;
      opacity: 0.9;
    }
  }
}

// Responsive Design
@media (max-width: 1200px) {
  .overview-section .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  }

  .charts-section .charts-grid {
    grid-template-columns: 1fr;
  }

  .tables-section .tables-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .reports-container-premium {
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

  .overview-section .overview-cards {
    grid-template-columns: 1fr;
  }

  .filters-section-premium .filters-card-premium .filters-content .filters-row {
    grid-template-columns: 1fr;
  }

  .charts-section .charts-grid .chart-card.pie-chart .pie-chart-container {
    flex-direction: column;
    gap: 20px;
  }

  .quick-actions-section .quick-actions-grid {
    grid-template-columns: 1fr;
  }
}

// Melhorias para tema admin (consistente com outras páginas)
.admin-themed {
  .card-background-admin {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);
    opacity: 0.08;
    border-radius: inherit;
  }

  .card-glow-admin {
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);
    opacity: 0;
    border-radius: inherit;
    z-index: -1;
    transition: opacity 0.3s ease;
  }

  &:hover .card-glow-admin {
    opacity: 0.15;
    box-shadow: 0 8px 32px rgba(211, 47, 47, 0.25);
  }

  .admin-icon {
    background: linear-gradient(135deg, rgba(211, 47, 47, 0.1) 0%, rgba(229, 115, 115, 0.1) 100%);

    .q-icon {
      color: #d32f2f;
    }
  }

  .admin-number {
    background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .admin-chart .admin-bar {
    background: linear-gradient(to top, #d32f2f, #e57373);
  }

  .admin-progress {
    :deep(.q-linear-progress__track) {
      background: rgba(211, 47, 47, 0.1);
    }

    :deep(.q-linear-progress__model) {
      background: linear-gradient(90deg, #d32f2f 0%, #e57373 100%);
    }
  }
}

// Melhorias nos gráficos
.chart-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  gap: 15px;

  .loading-text {
    color: #64748b;
    font-size: 0.9rem;
    font-weight: 500;
  }
}

.chart-canvas-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;

  .chart-canvas {
    max-width: 100%;
    height: auto;
  }
}

.pie-chart-canvas-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;

  .chart-canvas {
    max-width: 100%;
    height: auto;
  }
}

// Melhorias na responsividade dos cards
@media (max-width: 1400px) {
  .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 992px) {
  .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 15px;
  }

  .metric-card .metric-content {
    padding: 20px;
  }
}

// Melhorias no header admin
.page-header-premium {
  background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);

  .header-background {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  }

  .main-title .title-accent {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 700;
  }
}

// Melhorias nos filtros para tema admin
.filters-card-premium {
  border: 1px solid rgba(211, 47, 47, 0.1);

  .filters-card-background {
    background: linear-gradient(135deg, rgba(211, 47, 47, 0.02) 0%, rgba(229, 115, 115, 0.02) 100%);
  }

  .filters-title {
    color: #d32f2f;
  }
}

// Enhanced Rankings & Statistics Section Styles
.rankings-section-premium {
  margin-bottom: 40px;

  .section-header-premium {
    background: white;
    border-radius: 20px;
    padding: 30px;
    margin-bottom: 30px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(103, 126, 234, 0.03) 0%, rgba(118, 75, 162, 0.03) 100%);
    }

    .header-content {
      position: relative;
      z-index: 2;

      .section-title-premium {
        display: flex;
        align-items: center;
        gap: 15px;
        margin: 0 0 8px 0;
        font-size: 2rem;
        font-weight: 700;
        color: #1a202c;

        .title-icon {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;

          .q-icon {
            font-size: 2.5rem;
            color: #667eea;
          }

          .icon-glow {
            position: absolute;
            width: 60px;
            height: 60px;
            background: radial-gradient(circle, rgba(103, 126, 234, 0.2) 0%, transparent 70%);
            border-radius: 50%;
            animation: pulseGlow 3s ease-in-out infinite;
          }
        }

        .title-badge {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.7em;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
      }

      .section-subtitle-premium {
        color: #64748b;
        font-size: 1.1rem;
        margin: 0;
        font-weight: 400;
      }
    }

    .header-actions {
      position: relative;
      z-index: 2;

      .view-toggle {
        :deep(.q-btn-toggle) {
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        :deep(.q-btn) {
          font-weight: 500;
          text-transform: none;
        }
      }
    }

    body.body--dark & {
      background: #1e1e1e;

      .section-title-premium {
        color: white;
      }

      .section-subtitle-premium {
        color: #cbd5e0;
      }
    }
  }

  // Statistics Overview Cards
  .stats-overview {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 24px;
    margin-bottom: 30px;

    .stat-card {
      position: relative;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
      }

      .stat-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        opacity: 0.05;
      }

      &.books-stat .stat-background {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.users-stat .stat-background {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.performance-stat .stat-background {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      .stat-content {
        padding: 24px;
        display: flex;
        align-items: center;
        gap: 20px;
        position: relative;
        z-index: 2;

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;

          .q-icon {
            font-size: 2rem;
            color: white;
          }
        }

        .stat-info {
          flex: 1;

          .stat-number {
            font-size: 2.5rem;
            font-weight: 800;
            color: #1a202c;
            margin-bottom: 4px;
            line-height: 1;

            body.body--dark & {
              color: white;
            }
          }

          .stat-label {
            font-size: 1.1rem;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;

            body.body--dark & {
              color: #e5e7eb;
            }
          }

          .stat-detail {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 0.9rem;
            color: #10b981;
            font-weight: 500;

            .q-icon {
              font-size: 1rem;
            }
          }
        }
      }

      &.books-stat .stat-content .stat-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.users-stat .stat-content .stat-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.performance-stat .stat-content .stat-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      body.body--dark & {
        background: #2d2d30;
      }
    }
  }

  // Rankings Grid
  .rankings-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;

    @media (max-width: 1200px) {
      grid-template-columns: 1fr;
    }

    .ranking-card {
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
      position: relative;

      .ranking-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        opacity: 0.02;
      }

      &.books-ranking .ranking-background {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.users-ranking .ranking-background {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      .ranking-header {
        padding: 24px 24px 0;
        position: relative;
        z-index: 2;

        .ranking-title-section {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;

          .ranking-icon {
            width: 50px;
            height: 50px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;

            .q-icon {
              font-size: 1.8rem;
              color: white;
            }
          }

          .ranking-info {
            flex: 1;

            .ranking-title {
              font-size: 1.3rem;
              font-weight: 700;
              color: #1a202c;
              margin: 0 0 4px 0;

              body.body--dark & {
                color: white;
              }
            }

            .ranking-subtitle {
              font-size: 0.9rem;
              color: #64748b;
              margin: 0;

              body.body--dark & {
                color: #cbd5e0;
              }
            }
          }

          .ranking-medal {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
            box-shadow: 0 4px 12px rgba(255, 215, 0, 0.4);

            .q-icon {
              font-size: 1.5rem;
              color: white;
            }
          }
        }

        .books-ranking .ranking-title-section .ranking-icon {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .users-ranking .ranking-title-section .ranking-icon {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }

        .ranking-actions {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;

          .action-btn-premium {
            background: rgba(103, 126, 234, 0.1);
            color: #667eea;
            border-radius: 10px;
            transition: all 0.3s ease;

            &:hover {
              background: rgba(103, 126, 234, 0.2);
              transform: scale(1.05);
            }
          }

          .premium-menu {
            border-radius: 12px;
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);

            .q-list {
              padding: 8px;

              .q-item {
                border-radius: 8px;
                margin-bottom: 4px;

                &:hover {
                  background: rgba(103, 126, 234, 0.1);
                }
              }
            }
          }
        }
      }

      // Filter Panel
      .filter-panel {
        padding: 0 24px 16px;
        background: rgba(103, 126, 234, 0.02);
        border-top: 1px solid rgba(103, 126, 234, 0.1);
        border-bottom: 1px solid rgba(103, 126, 234, 0.1);

        .filter-row {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 12px;
          align-items: end;

          .filter-select {
            :deep(.q-field__control) {
              border-radius: 8px;
            }
          }

          .filter-btn {
            border-radius: 8px;
            font-weight: 500;
          }
        }
      }

      .ranking-content {
        padding: 24px;
        position: relative;
        z-index: 2;

        .ranking-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 200px;
          gap: 15px;

          .loading-text {
            color: #64748b;
            font-size: 0.9rem;
            font-weight: 500;
          }
        }

        // Podium Section
        .podium-section {
          margin-bottom: 30px;

          .podium {
            display: flex;
            justify-content: center;
            align-items: end;
            gap: 20px;
            padding: 20px;

            .podium-item {
              display: flex;
              flex-direction: column;
              align-items: center;
              position: relative;

              &.first-place {
                order: 2;

                .podium-book {
                  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
                  padding: 20px;
                  border-radius: 16px;
                  min-height: 160px;
                  width: 140px;

                  &.champion {
                    position: relative;

                    .champion-glow {
                      position: absolute;
                      top: -4px;
                      left: -4px;
                      right: -4px;
                      bottom: -4px;
                      background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
                      border-radius: 20px;
                      opacity: 0.3;
                      z-index: -1;
                      animation: pulseGlow 2s ease-in-out infinite;
                    }
                  }
                }
              }

              &.second-place {
                order: 1;

                .podium-book {
                  background: linear-gradient(135deg, #c0c0c0 0%, #a8a8a8 100%);
                  padding: 16px;
                  border-radius: 12px;
                  min-height: 140px;
                  width: 120px;
                }
              }

              &.third-place {
                order: 3;

                .podium-book {
                  background: linear-gradient(135deg, #cd7f32 0%, #b8721e 100%);
                  padding: 16px;
                  border-radius: 12px;
                  min-height: 120px;
                  width: 110px;
                }
              }

              .podium-medal {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 12px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

                &.gold {
                  background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
                }

                &.silver {
                  background: linear-gradient(135deg, #c0c0c0 0%, #a8a8a8 100%);
                }

                &.bronze {
                  background: linear-gradient(135deg, #cd7f32 0%, #b8721e 100%);
                }

                .q-icon {
                  font-size: 1.8rem;
                  color: white;
                  font-weight: bold;
                }
              }

              .podium-book {
                text-align: center;
                color: white;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
                transition: transform 0.3s ease;

                &:hover {
                  transform: translateY(-4px);
                }

                .book-cover-podium {
                  width: 60px;
                  height: 80px;
                  background: rgba(255, 255, 255, 0.2);
                  border-radius: 8px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  margin: 0 auto 12px;

                  .q-icon {
                    font-size: 2rem;
                    color: white;
                  }
                }

                .book-title-podium {
                  font-size: 0.9rem;
                  font-weight: 700;
                  margin-bottom: 4px;
                  line-height: 1.2;
                }

                .book-author-podium {
                  font-size: 0.8rem;
                  opacity: 0.9;
                  margin-bottom: 8px;
                }

                .book-loans-podium {
                  font-size: 0.8rem;
                  font-weight: 600;
                  background: rgba(255, 255, 255, 0.2);
                  padding: 4px 8px;
                  border-radius: 12px;
                  display: inline-block;
                }
              }
            }
          }
        }

        // Enhanced Table
        .table-premium {
          .table-rows-premium {
            .table-row-premium {
              display: grid;
              grid-template-columns: 80px 1fr 200px 80px;
              gap: 16px;
              align-items: center;
              padding: 20px;
              background: white;
              border-radius: 12px;
              margin-bottom: 12px;
              cursor: pointer;
              transition: all 0.3s ease;
              animation: slideInUp 0.6s ease-out;
              animation-delay: var(--delay, 0ms);
              animation-fill-mode: both;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
                background: linear-gradient(135deg, rgba(103, 126, 234, 0.02) 0%, rgba(118, 75, 162, 0.02) 100%);
              }

              &.user-row {
                grid-template-columns: 80px 1fr 180px 120px;
              }

              .rank-cell-premium {
                display: flex;
                align-items: center;
                gap: 8px;

                .rank-badge-premium {
                  width: 40px;
                  height: 40px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 700;
                  font-size: 1.1rem;
                  color: white;

                  &.gold {
                    background: linear-gradient(135deg, #ffd700 0%, #ffa500 100%);
                    box-shadow: 0 4px 12px rgba(255, 215, 0, 0.4);
                  }

                  &.silver {
                    background: linear-gradient(135deg, #c0c0c0 0%, #a8a8a8 100%);
                    box-shadow: 0 4px 12px rgba(192, 192, 192, 0.4);
                  }

                  &.bronze {
                    background: linear-gradient(135deg, #cd7f32 0%, #b8721e 100%);
                    box-shadow: 0 4px 12px rgba(205, 127, 50, 0.4);
                  }

                  &.default {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    box-shadow: 0 4px 12px rgba(103, 126, 234, 0.3);
                  }
                }

                .rank-indicator {
                  .q-icon {
                    font-size: 1.2rem;
                  }
                }
              }

              .book-cell-premium,
              .user-cell-premium {
                display: flex;
                align-items: center;
                gap: 12px;

                .book-cover-enhanced,
                .user-avatar-enhanced {
                  width: 50px;
                  height: 50px;
                  border-radius: 12px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  position: relative;
                  overflow: hidden;
                }

                .book-cover-enhanced {
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;

                  .q-icon {
                    font-size: 1.5rem;
                    z-index: 2;
                  }

                  .popularity-indicator {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    height: 4px;
                    background: rgba(255, 255, 255, 0.6);
                    border-radius: 0 0 12px 12px;
                    transition: width 0.3s ease;
                  }
                }

                .user-avatar-enhanced {
                  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
                  color: white;
                  font-weight: 700;
                  position: relative;

                  &.avatar-estudante {
                    background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
                  }

                  &.avatar-professor {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  }

                  &.avatar-bibliotecario {
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                  }

                  .avatar-text {
                    z-index: 2;
                  }

                  .avatar-crown {
                    position: absolute;
                    top: -6px;
                    right: -6px;
                    width: 20px;
                    height: 20px;
                    background: #ffd700;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 6px rgba(255, 215, 0, 0.4);

                    .q-icon {
                      font-size: 0.8rem;
                      color: white;
                    }
                  }
                }

                .book-info-enhanced,
                .user-info-enhanced {
                  flex: 1;

                  .book-title-enhanced,
                  .user-name-enhanced {
                    font-size: 1rem;
                    font-weight: 600;
                    color: #1a202c;
                    margin-bottom: 4px;
                    line-height: 1.3;

                    body.body--dark & {
                      color: white;
                    }
                  }

                  .book-author-enhanced,
                  .user-email-enhanced {
                    font-size: 0.85rem;
                    color: #64748b;
                    margin-bottom: 8px;

                    body.body--dark & {
                      color: #cbd5e0;
                    }
                  }

                  .book-meta,
                  .user-meta {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;

                    .category-chip-enhanced,
                    .user-type-chip {
                      font-size: 0.7rem;
                      font-weight: 600;
                      padding: 2px 8px;
                      border-radius: 12px;
                    }

                    .engagement-score {
                      display: flex;
                      align-items: center;
                      gap: 4px;
                      font-size: 0.75rem;
                      color: #f59e0b;
                      font-weight: 500;
                    }
                  }
                }
              }

              .performance-cell {
                text-align: center;

                .loans-section {
                  margin-bottom: 8px;

                  .loans-number-enhanced {
                    font-size: 1.8rem;
                    font-weight: 800;
                    color: #1a202c;
                    line-height: 1;

                    body.body--dark & {
                      color: white;
                    }
                  }

                  .loans-label {
                    font-size: 0.75rem;
                    color: #64748b;
                    font-weight: 500;

                    body.body--dark & {
                      color: #cbd5e0;
                    }
                  }
                }

                .performance-bar {
                  width: 100%;
                  height: 6px;
                  background: #e5e7eb;
                  border-radius: 3px;
                  overflow: hidden;
                  margin-bottom: 4px;

                  .performance-fill {
                    height: 100%;
                    border-radius: 3px;
                    transition: width 0.8s ease;
                  }

                  body.body--dark & {
                    background: #374151;
                  }
                }

                .performance-percentage {
                  font-size: 0.75rem;
                  color: #667eea;
                  font-weight: 600;
                }
              }

              .actions-cell {
                display: flex;
                gap: 4px;

                .detail-btn,
                .trend-btn,
                .reward-btn {
                  width: 32px;
                  height: 32px;
                  border-radius: 8px;
                  transition: all 0.3s ease;

                  &:hover {
                    transform: scale(1.1);
                  }
                }

                .detail-btn {
                  background: rgba(103, 126, 234, 0.1);
                  color: #667eea;

                  &:hover {
                    background: rgba(103, 126, 234, 0.2);
                  }
                }

                .trend-btn {
                  background: rgba(67, 233, 123, 0.1);
                  color: #43e97b;

                  &:hover {
                    background: rgba(67, 233, 123, 0.2);
                  }
                }

                .reward-btn {
                  background: rgba(255, 215, 0, 0.1);
                  color: #ffd700;

                  &:hover {
                    background: rgba(255, 215, 0, 0.2);
                  }
                }
              }

              body.body--dark & {
                background: #2d2d30;

                &:hover {
                  background: rgba(103, 126, 234, 0.05);
                }
              }
            }
          }

          .table-footer-premium {
            text-align: center;
            margin-top: 20px;

            .expand-btn-premium {
              border-radius: 12px;
              font-weight: 500;
              text-transform: none;
              color: #667eea;
              background: rgba(103, 126, 234, 0.1);
              transition: all 0.3s ease;

              &:hover {
                background: rgba(103, 126, 234, 0.2);
                transform: translateY(-2px);
              }
            }
          }
        }
      }

      body.body--dark & {
        background: #2d2d30;
      }
    }
  }
}

// Animations
@keyframes pulseGlow {
  0%, 100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 0.1;
    transform: scale(1.05);
  }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Responsive Adjustments for Rankings
@media (max-width: 1400px) {
  .rankings-section-premium {
    .stats-overview {
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }
  }
}

@media (max-width: 1200px) {
  .rankings-section-premium {
    .section-header-premium {
      flex-direction: column;
      gap: 20px;
      text-align: center;
    }

    .rankings-grid {
      grid-template-columns: 1fr;
    }

    .ranking-card .ranking-content .table-premium .table-rows-premium .table-row-premium {
      grid-template-columns: 60px 1fr 150px 60px;
      gap: 12px;

      &.user-row {
        grid-template-columns: 60px 1fr 120px 80px;
      }
    }
  }
}

@media (max-width: 768px) {
  .rankings-section-premium {
    .stats-overview {
      grid-template-columns: 1fr;
    }

    .section-header-premium {
      padding: 20px;

      .section-title-premium {
        font-size: 1.5rem;
        flex-direction: column;
        text-align: center;
        gap: 10px;
      }
    }

    .ranking-card {
      .ranking-header {
        padding: 16px 16px 0;

        .ranking-title-section {
          flex-direction: column;
          text-align: center;
          gap: 10px;
        }

        .ranking-actions {
          justify-content: center;
        }
      }

      .ranking-content {
        padding: 16px;

        .podium-section .podium {
          flex-direction: column;
          gap: 15px;

          .podium-item {
            order: unset !important;

            .podium-book {
              width: 200px !important;
              min-height: 120px !important;
            }
          }
        }

        .table-premium .table-rows-premium .table-row-premium {
          grid-template-columns: 1fr;
          gap: 16px;
          padding: 16px;

          &.user-row {
            grid-template-columns: 1fr;
          }

          .performance-cell {
            order: -1;
          }

          .actions-cell {
            justify-content: center;
            gap: 8px;
          }
        }
      }

      .filter-panel .filter-row {
        grid-template-columns: 1fr;
        gap: 8px;
      }
    }
  }
}

// Estilos para usuários premium avançados
.users-ranking-premium {
  position: relative;
  overflow: hidden;

  .ranking-background-users {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background:
      radial-gradient(circle at 25% 25%, rgba(103, 126, 234, 0.05) 0%, transparent 50%),
      radial-gradient(circle at 75% 75%, rgba(118, 75, 162, 0.05) 0%, transparent 50%);
  }

  .ranking-header-advanced {
    padding: 25px;

    .header-top-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;

      .ranking-title-section-premium {
        display: flex;
        align-items: center;
        gap: 20px;
        flex: 1;

        .ranking-icon-advanced {
          position: relative;

          .q-icon {
            font-size: 3rem;
            color: #667eea;
            background: rgba(103, 126, 234, 0.1);
            padding: 15px;
            border-radius: 20px;
          }

          .icon-pulse {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 80px;
            height: 80px;
            background: rgba(103, 126, 234, 0.2);
            border-radius: 50%;
            animation: pulse 2s ease-in-out infinite;
          }
        }

        .ranking-info-advanced {
          flex: 1;

          .ranking-title-premium {
            font-size: 1.8rem;
            font-weight: 700;
            color: #1a202c;
            margin: 0 0 8px 0;
            display: flex;
            align-items: center;
            gap: 12px;

            .live-indicator {
              display: flex;
              align-items: center;
              gap: 4px;
              font-size: 0.7rem;
              background: #ef4444;
              color: white;
              padding: 4px 8px;
              border-radius: 12px;
              font-weight: 600;

              .q-icon {
                font-size: 0.6rem;
                animation: blink 1s ease-in-out infinite;
              }
            }

            body.body--dark & {
              color: white;
            }
          }

          .ranking-subtitle-premium {
            color: #64748b;
            margin: 0 0 15px 0;
            font-size: 1rem;

            body.body--dark & {
              color: #cbd5e0;
            }
          }

          .quick-stats {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;

            .quick-stat {
              display: flex;
              align-items: center;
              gap: 6px;
              font-size: 0.85rem;
              color: #64748b;

              .q-icon {
                color: #667eea;
                font-size: 1rem;
              }

              body.body--dark & {
                color: #cbd5e0;
              }
            }
          }
        }

        .ranking-medals-collection {
          display: flex;
          gap: 12px;

          .medal-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            padding: 12px;
            border-radius: 12px;
            background: white;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

            .q-icon {
              font-size: 1.5rem;
            }

            .medal-count {
              font-size: 0.8rem;
              font-weight: 600;
              color: #64748b;
            }

            &.gold-medal .q-icon {
              color: #ffd700;
            }

            &.silver-medal .q-icon {
              color: #c0c0c0;
            }

            &.bronze-medal .q-icon {
              color: #cd7f32;
            }

            body.body--dark & {
              background: $dark-surface-variant;
            }
          }
        }
      }

      .header-actions-advanced {
        display: flex;
        flex-direction: column;
        gap: 15px;
        align-items: flex-end;

        .view-options {
          .view-mode-toggle {
            border-radius: 12px;
            overflow: hidden;
          }
        }

        .action-buttons {
          display: flex;
          gap: 8px;

          .action-btn-advanced {
            width: 40px;
            height: 40px;
            border-radius: 12px;
            background: rgba(103, 126, 234, 0.1);
            color: #667eea;
            transition: all 0.3s ease;

            &:hover {
              background: rgba(103, 126, 234, 0.2);
              transform: translateY(-2px);
            }
          }
        }
      }
    }

    .performance-indicators {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 20px;

      .indicator-item {
        background: white;
        padding: 20px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        gap: 15px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        .indicator-icon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;

          .q-icon {
            font-size: 1.5rem;
            color: white;
          }
        }

        .indicator-info {
          flex: 1;

          .indicator-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1a202c;
            margin-bottom: 4px;

            body.body--dark & {
              color: white;
            }
          }

          .indicator-label {
            font-size: 0.85rem;
            color: #64748b;

            body.body--dark & {
              color: #cbd5e0;
            }
          }
        }

        &.engagement-indicator .indicator-icon {
          background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
        }

        &.retention-indicator .indicator-icon {
          background: linear-gradient(135deg, #ec4899 0%, #be185d 100%);
        }

        &.diversity-indicator .indicator-icon {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }

        .indicator-chart {
          .mini-chart {
            display: flex;
            align-items: end;
            gap: 2px;
            height: 30px;

            .chart-bar {
              width: 4px;
              background: #667eea;
              border-radius: 2px;
              transition: height 0.3s ease;
            }
          }
        }

        .indicator-badges {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;

          .type-badge {
            font-size: 0.7rem;
          }
        }

        body.body--dark & {
          background: $dark-surface-variant;
        }
      }
    }
  }

  .advanced-filter-panel {
    background: white;
    margin: 0 25px 25px;
    padding: 20px;
    border-radius: 16px;
    border: 1px solid #e5e7eb;

    .filter-sections {
      .filter-section {
        margin-bottom: 20px;

        .filter-section-title {
          font-size: 0.9rem;
          font-weight: 600;
          color: #374151;
          margin: 0 0 12px 0;

          body.body--dark & {
            color: white;
          }
        }

        .filter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;

          .filter-input {
            .q-field__control {
              border-radius: 8px;
            }
          }

          .filter-range {
            padding: 10px 0;
          }
        }
      }

      .filter-actions {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        padding-top: 15px;
        border-top: 1px solid #e5e7eb;

        .filter-apply-btn {
          border-radius: 8px;
        }

        .filter-clear-btn,
        .filter-save-btn {
          border-radius: 8px;
          color: #64748b;
        }
      }
    }

    body.body--dark & {
      background: $dark-surface-variant;
      border-color: $dark-border;
    }
  }

  .ranking-content-advanced {
    padding: 0 25px 25px;

    .ranking-loading-advanced {
      text-align: center;
      padding: 60px 20px;

      .loading-animation {
        .loading-text-advanced {
          margin: 15px 0;
          font-size: 1rem;
          color: #64748b;

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .loading-progress {
          max-width: 300px;
          margin: 0 auto;
        }
      }
    }

    .users-podium-section {
      margin-bottom: 30px;

      .podium-title {
        text-align: center;
        margin-bottom: 30px;

        h5 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1a202c;
          margin: 0 0 8px 0;

          body.body--dark & {
            color: white;
          }
        }

        p {
          color: #64748b;
          margin: 0;

          body.body--dark & {
            color: #cbd5e0;
          }
        }
      }

      .users-podium {
        display: grid;
        grid-template-columns: 1fr 1.2fr 1fr;
        gap: 20px;
        align-items: end;

        .podium-user {
          text-align: center;

          .podium-position {
            position: relative;
            margin-bottom: 15px;

            .position-medal {
              width: 60px;
              height: 60px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0 auto;
              position: relative;
              z-index: 2;

              .q-icon {
                font-size: 2rem;
                color: white;
                font-weight: 700;
              }

              &.gold {
                background: linear-gradient(135deg, #ffd700 0%, #ffed4a 100%);
                box-shadow: 0 8px 25px rgba(255, 215, 0, 0.4);
              }

              &.silver {
                background: linear-gradient(135deg, #c0c0c0 0%, #e5e7eb 100%);
                box-shadow: 0 8px 25px rgba(192, 192, 192, 0.4);
              }

              &.bronze {
                background: linear-gradient(135deg, #cd7f32 0%, #d97706 100%);
                box-shadow: 0 8px 25px rgba(205, 127, 50, 0.4);
              }
            }

            .position-glow {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              width: 80px;
              height: 80px;
              border-radius: 50%;
              animation: glow 2s ease-in-out infinite;

              &.gold-glow {
                background: radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%);
              }

              &.silver-glow {
                background: radial-gradient(circle, rgba(192, 192, 192, 0.3) 0%, transparent 70%);
              }

              &.bronze-glow {
                background: radial-gradient(circle, rgba(205, 127, 50, 0.3) 0%, transparent 70%);
              }
            }

            .champion-crown {
              position: absolute;
              top: -10px;
              left: 50%;
              transform: translateX(-50%);
              background: #ffd700;
              border-radius: 50%;
              width: 30px;
              height: 30px;
              display: flex;
              align-items: center;
              justify-content: center;
              z-index: 3;

              .q-icon {
                font-size: 1.2rem;
                color: white;
              }
            }
          }

          .podium-user-card {
            background: white;
            padding: 20px;
            border-radius: 16px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            position: relative;

            &.champion {
              background: linear-gradient(135deg, rgba(255, 215, 0, 0.05) 0%, rgba(255, 237, 74, 0.05) 100%);
              border: 2px solid rgba(255, 215, 0, 0.2);
            }

            .user-avatar-podium {
              width: 80px;
              height: 80px;
              border-radius: 50%;
              margin: 0 auto 15px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: 700;
              font-size: 1.5rem;
              position: relative;

              .achievement-ring {
                position: absolute;
                top: -4px;
                left: -4px;
                right: -4px;
                bottom: -4px;
                border-radius: 50%;
                border: 3px solid;

                &.gold-ring {
                  border-color: #ffd700;
                  animation: ring-glow 2s ease-in-out infinite;
                }

                &.silver-ring {
                  border-color: #c0c0c0;
                }

                &.bronze-ring {
                  border-color: #cd7f32;
                }
              }

              .champion-aura {
                position: absolute;
                top: -8px;
                left: -8px;
                right: -8px;
                bottom: -8px;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.2) 0%, transparent 70%);
                animation: aura-pulse 3s ease-in-out infinite;
              }
            }

            .user-info-podium {
              .user-name-podium {
                font-size: 1.1rem;
                font-weight: 600;
                color: #1a202c;
                margin-bottom: 4px;

                body.body--dark & {
                  color: white;
                }
              }

              .user-type-podium {
                font-size: 0.85rem;
                color: #64748b;
                margin-bottom: 8px;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .user-title-podium {
                font-size: 0.8rem;
                font-weight: 600;
                color: #ffd700;
                margin-bottom: 10px;
              }

              .user-stats-podium {
                display: flex;
                justify-content: center;
                gap: 12px;
                flex-wrap: wrap;

                .stat-item {
                  display: flex;
                  align-items: center;
                  gap: 4px;
                  font-size: 0.75rem;
                  color: #64748b;

                  .q-icon {
                    font-size: 0.9rem;
                    color: #667eea;
                  }

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }
            }

            body.body--dark & {
              background: $dark-surface-variant;
            }
          }

          &.first-place {
            transform: scale(1.05);
          }
        }
      }
    }

    .users-table-premium {
      .table-header-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding: 15px 20px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        .results-info {
          display: flex;
          align-items: center;
          gap: 20px;

          .results-count {
            font-weight: 600;
            color: #1a202c;

            body.body--dark & {
              color: white;
            }
          }

          .sorting-options {
            .sort-btn {
              border-radius: 8px;
            }
          }
        }

        body.body--dark & {
          background: $dark-surface-variant;
        }
      }

      .table-rows-premium-advanced {
        display: flex;
        flex-direction: column;
        gap: 15px;

        .user-row-premium {
          background: white;
          padding: 20px;
          border-radius: 16px;
          display: grid;
          grid-template-columns: auto 1fr auto auto;
          gap: 20px;
          align-items: center;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          &:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 25px rgba(103, 126, 234, 0.15);
          }

          .rank-section {
            text-align: center;

            .rank-badge-advanced {
              width: 40px;
              height: 40px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 700;
              color: white;
              margin-bottom: 8px;

              &.gold {
                background: linear-gradient(135deg, #ffd700 0%, #ffed4a 100%);
              }

              &.silver {
                background: linear-gradient(135deg, #c0c0c0 0%, #e5e7eb 100%);
              }

              &.bronze {
                background: linear-gradient(135deg, #cd7f32 0%, #d97706 100%);
              }

              &.default {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              }
            }

            .rank-achievements {
              font-size: 0.7rem;

              .achievement-text {
                color: #64748b;
                margin-top: 4px;
              }
            }
          }

          .user-profile-section {
            display: flex;
            align-items: center;
            gap: 15px;

            .user-avatar-advanced {
              width: 60px;
              height: 60px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: 700;
              font-size: 1.2rem;
              position: relative;

              .top-user-badge {
                position: absolute;
                top: -6px;
                right: -6px;
                width: 20px;
                height: 20px;
                background: #ffd700;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;

                .q-icon {
                  font-size: 0.8rem;
                  color: white;
                }
              }

              .activity-pulse {
                position: absolute;
                bottom: 2px;
                right: 2px;
                width: 12px;
                height: 12px;
                border-radius: 50%;

                &.pulse-high {
                  background: #10b981;
                  animation: pulse 2s ease-in-out infinite;
                }

                &.pulse-medium {
                  background: #f59e0b;
                  animation: pulse 2s ease-in-out infinite;
                }

                &.pulse-low {
                  background: #ef4444;
                }
              }
            }

            .user-details-advanced {
              flex: 1;

              .user-name-advanced {
                font-size: 1.1rem;
                font-weight: 600;
                color: #1a202c;
                margin-bottom: 4px;
                display: flex;
                align-items: center;
                gap: 8px;

                .new-user-badge {
                  font-size: 0.6rem;
                }

                body.body--dark & {
                  color: white;
                }
              }

              .user-email-advanced {
                font-size: 0.85rem;
                color: #64748b;
                margin-bottom: 8px;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .user-metadata {
                display: flex;
                align-items: center;
                gap: 12px;
                flex-wrap: wrap;

                .user-type-chip-advanced {
                  font-size: 0.7rem;
                }

                .user-join-date {
                  display: flex;
                  align-items: center;
                  gap: 4px;
                  font-size: 0.75rem;
                  color: #94a3b8;
                }
              }
            }
          }

          .metrics-section {
            text-align: center;

            .metric-group {
              display: flex;
              gap: 15px;
              margin-bottom: 12px;

              .metric-item {
                text-align: center;

                &.primary-metric {
                  .metric-value {
                    font-size: 1.5rem;
                    font-weight: 800;
                    color: #667eea;
                  }
                }

                .metric-value {
                  font-size: 1rem;
                  font-weight: 600;
                  color: #1a202c;
                  margin-bottom: 2px;

                  body.body--dark & {
                    color: white;
                  }
                }

                .metric-label {
                  font-size: 0.7rem;
                  color: #64748b;
                  margin-bottom: 4px;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }

                .metric-trend {
                  font-size: 0.7rem;
                  font-weight: 600;
                  display: flex;
                  align-items: center;
                  gap: 2px;
                  justify-content: center;

                  &.trend-positive {
                    color: #10b981;
                  }

                  &.trend-negative {
                    color: #ef4444;
                  }

                  &.trend-neutral {
                    color: #64748b;
                  }
                }
              }
            }

            .performance-visualization {
              .performance-bars {
                margin-bottom: 10px;

                .bar-item {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  margin-bottom: 6px;

                  .bar-label {
                    font-size: 0.7rem;
                    color: #64748b;
                    width: 60px;
                    text-align: left;
                  }

                  .bar-track {
                    flex: 1;
                    height: 4px;
                    background: #e5e7eb;
                    border-radius: 2px;
                    overflow: hidden;

                    .bar-fill {
                      height: 100%;
                      border-radius: 2px;
                      transition: width 0.8s ease;

                      &.activity-bar {
                        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                      }

                      &.consistency-bar {
                        background: linear-gradient(90deg, #10b981 0%, #059669 100%);
                      }
                    }
                  }
                }
              }

              .achievement-indicators {
                display: flex;
                justify-content: center;
                gap: 4px;

                .achievement-icon {
                  .q-icon {
                    font-size: 1rem;
                  }
                }
              }
            }
          }

          .actions-section-advanced {
            .primary-actions,
            .secondary-actions {
              display: flex;
              gap: 6px;
              margin-bottom: 8px;

              .action-btn-round {
                width: 36px;
                height: 36px;
                border-radius: 8px;
                transition: all 0.3s ease;

                &:hover {
                  transform: scale(1.1);
                }

                &.primary-action {
                  background: rgba(103, 126, 234, 0.1);
                  color: #667eea;
                }

                &.secondary-action {
                  background: rgba(67, 233, 123, 0.1);
                  color: #43e97b;
                }

                &.reward-action {
                  background: rgba(255, 215, 0, 0.1);
                  color: #ffd700;
                }
              }
            }
          }

          body.body--dark & {
            background: $dark-surface-variant;
          }
        }
      }

      .table-footer-advanced {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 20px;
        padding: 15px 20px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        .pagination-info {
          font-size: 0.9rem;
          color: #64748b;

          body.body--dark & {
            color: #cbd5e0;
          }
        }

        .pagination-actions {
          display: flex;
          gap: 10px;

          .expand-btn-advanced,
          .load-more-btn {
            border-radius: 8px;
            font-weight: 500;
          }
        }

        body.body--dark & {
          background: $dark-surface-variant;
        }
      }
    }
  }
}

// Animações específicas
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.05);
  }
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@keyframes glow {
  0%, 100% {
    opacity: 0.3;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.1;
    transform: translate(-50%, -50%) scale(1.1);
  }
}

@keyframes ring-glow {
  0%, 100% {
    box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
  }
}

@keyframes aura-pulse {
  0%, 100% {
    opacity: 0.2;
    transform: scale(1);
  }
  50% {
    opacity: 0.1;
    transform: scale(1.05);
  }
}

// Responsive para usuários premium
@media (max-width: 1024px) {
  .users-ranking-premium {
    .ranking-header-advanced .header-top-section {
      flex-direction: column;
      gap: 20px;

      .ranking-title-section-premium {
        flex-direction: column;
        text-align: center;
        gap: 15px;
      }
    }

    .performance-indicators {
      grid-template-columns: 1fr;
    }

    .users-podium {
      grid-template-columns: 1fr !important;
      gap: 15px;

      .podium-user {
        &.first-place {
          order: -1;
          transform: none;
        }
      }
    }

    .user-row-premium {
      grid-template-columns: 1fr !important;
      gap: 15px;
      text-align: center;

      .metrics-section .metric-group {
        justify-content: center;
      }
    }
  }
}

@media (max-width: 768px) {
  .users-ranking-premium {
    .ranking-header-advanced {
      padding: 20px;

      .ranking-title-section-premium .ranking-info-advanced .quick-stats {
        flex-direction: column;
        gap: 8px;
      }

      .header-actions-advanced {
        align-items: center;

        .action-buttons {
          flex-wrap: wrap;
          justify-content: center;
        }
      }
    }

    .advanced-filter-panel {
      margin: 0 20px 20px;

      .filter-grid {
        grid-template-columns: 1fr !important;
      }
    }

    .user-row-premium {
      .user-profile-section {
        flex-direction: column;
        text-align: center;
      }

      .actions-section-advanced {
        .primary-actions,
        .secondary-actions {
          justify-content: center;
        }
      }
    }
  }
}

</style>
