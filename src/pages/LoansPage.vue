<template>
  <q-page class="loans-page-premium">
    <div class="loans-container-premium">
      <!-- Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="assignment" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Gerenciar Empréstimos
                    <span class="title-accent">{{ totalLoans }}</span>
                  </h1>
                  <p class="subtitle">Controle completo de empréstimos e devoluções</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ activeLoans }}</span>
                      <span class="stat-label">ativos</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ overdueLoans }}</span>
                      <span class="stat-label">em atraso</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ todayLoans }}</span>
                      <span class="stat-label">hoje</span>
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
                  color="green"
                  text-color="white"
                  icon="add"
                  label="Novo Empréstimo"
                  @click="showAddLoanDialog"
                  class="header-btn add-loan-btn"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Cards Premium -->
      <div class="dashboard-section-premium">
        <div class="stats-grid-premium">
          <q-card class="stat-card-premium total-loans">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="assignment" />
                </div>
                <div class="stat-trend">
                  <q-icon name="trending_up" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalLoans }}</div>
                <div class="stat-label">Total Empréstimos</div>
                <div class="stat-meta">Este mês</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium active-loans">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ activeLoans }}</div>
                <div class="stat-label">Empréstimos Ativos</div>
                <div class="stat-meta">Em andamento</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium overdue-loans">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="warning" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ overdueLoans }}</div>
                <div class="stat-label">Em Atraso</div>
                <div class="stat-meta">Requer atenção</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium today-returns">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="today" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ todayReturns }}</div>
                <div class="stat-label">Devoluções Hoje</div>
                <div class="stat-meta">Para processar</div>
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
          <q-tab name="active" label="Empréstimos Ativos" icon="schedule" />
          <q-tab name="overdue" label="Em Atraso" icon="warning" />
          <q-tab name="returns" label="Devoluções Hoje" icon="assignment_return" />
          <q-tab name="history" label="Histórico" icon="history" />
        </q-tabs>
      </div>

      <!-- Content Section Premium -->
      <div class="content-section-premium">
        <q-tab-panels v-model="activeTab" class="tab-panels-premium">
          <!-- Active Loans Panel -->
          <q-tab-panel name="active">
            <div class="section-header">
              <h3 class="section-title">Empréstimos Ativos</h3>
              <p class="section-subtitle">Gerencie empréstimos em andamento</p>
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
                        placeholder="Buscar por usuário, livro, ISBN..."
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
                        outlined
                        clearable
                        placeholder="Status"
                        class="filter-select"
                      />
                      <q-btn
                        color="blue"
                        icon="download"
                        label="Exportar"
                        @click="exportLoans"
                        class="action-btn-premium"
                      />
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- Loans List -->
            <div class="loans-list-premium">
              <!-- Loading -->
              <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-grid">
                  <div v-for="i in 6" :key="i" class="skeleton-card">
                    <q-skeleton height="180px" />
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
                    v-for="(loan, index) in filteredLoans"
                    :key="loan.id"
                    class="loan-card-premium"
                    :style="{ '--delay': index * 50 + 'ms' }"
                  >
                    <div class="card-background-premium"></div>

                    <q-card-section class="loan-card-content">
                      <!-- Status Badge -->
                      <div class="loan-status-badge" :class="getLoanStatusClass(loan)">
                        {{ getLoanStatusText(loan) }}
                      </div>

                      <!-- User Info -->
                      <div class="user-info">
                        <div class="user-avatar">
                          <q-avatar color="primary" text-color="white" icon="person" />
                        </div>
                        <div class="user-details">
                          <h4 class="user-name">{{ loan.usuarios?.nome }}</h4>
                          <p class="user-email">{{ loan.usuarios?.email }}</p>
                        </div>
                      </div>

                      <!-- Book Info -->
                      <div class="book-info">
                        <div class="book-cover">
                          <q-img
                            :src="loan.livros?.capa_url || '/no-cover.jpg'"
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
                          <h5 class="book-title">{{ loan.livros?.titulo }}</h5>
                          <p class="book-author">{{ loan.livros?.autor }}</p>
                        </div>
                      </div>

                      <!-- Loan Timeline -->
                      <div class="loan-timeline">
                        <div class="timeline-item">
                          <div class="timeline-icon">
                            <q-icon name="today" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Emprestado em</div>
                            <div class="timeline-value">{{ formatDate(loan.data_emprestimo) }}</div>
                          </div>
                        </div>

                        <div class="timeline-item">
                          <div class="timeline-icon" :class="{ 'overdue': isOverdue(loan) }">
                            <q-icon name="event" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Vencimento</div>
                            <div class="timeline-value" :class="{ 'overdue-text': isOverdue(loan) }">
                              {{ formatDate(loan.data_devolucao_prevista) }}
                            </div>
                          </div>
                        </div>

                        <div v-if="loan.renovacoes > 0" class="timeline-item">
                          <div class="timeline-icon">
                            <q-icon name="refresh" />
                          </div>
                          <div class="timeline-content">
                            <div class="timeline-label">Renovações</div>
                            <div class="timeline-value">{{ loan.renovacoes }}x</div>
                          </div>
                        </div>
                      </div>

                      <!-- Actions -->
                      <div class="loan-actions">
                        <q-btn
                          flat
                          color="green"
                          icon="assignment_return"
                          label="Devolver"
                          @click="returnBook(loan)"
                          size="sm"
                        />
                        <q-btn
                          flat
                          color="orange"
                          icon="refresh"
                          label="Renovar"
                          @click="renewLoan(loan)"
                          :disable="!canRenew(loan)"
                          size="sm"
                        />
                        <q-btn
                          flat
                          color="primary"
                          icon="info"
                          label="Detalhes"
                          @click="viewLoanDetails(loan)"
                          size="sm"
                        />
                      </div>
                    </q-card-section>
                  </q-card>
                </transition-group>
              </div>

              <!-- Empty State -->
              <div v-if="!loading && filteredLoans.length === 0" class="empty-state-premium">
                <div class="empty-illustration">
                  <div class="empty-icon-container">
                    <q-icon name="assignment" size="5rem" />
                    <div class="empty-particles">
                      <div class="particle" v-for="i in 6" :key="i"></div>
                    </div>
                  </div>
                </div>
                <div class="empty-content">
                  <h3 class="empty-title">Nenhum empréstimo encontrado</h3>
                  <p class="empty-message">Não há empréstimos ativos no momento</p>
                  <div class="empty-actions">
                    <q-btn
                      color="primary"
                      label="Novo Empréstimo"
                      icon="add"
                      @click="showAddLoanDialog"
                      class="empty-action-btn"
                    />
                  </div>
                </div>
              </div>
            </div>
          </q-tab-panel>

          <!-- Other panels would follow similar pattern -->
          <q-tab-panel name="overdue">
            <div class="section-header">
              <h3 class="section-title">Empréstimos em Atraso</h3>
              <p class="section-subtitle">Empréstimos que passaram do prazo</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>

          <q-tab-panel name="returns">
            <div class="section-header">
              <h3 class="section-title">Devoluções de Hoje</h3>
              <p class="section-subtitle">Empréstimos com vencimento hoje</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>

          <q-tab-panel name="history">
            <div class="section-header">
              <h3 class="section-title">Histórico de Empréstimos</h3>
              <p class="section-subtitle">Todos os empréstimos realizados</p>
            </div>
            <!-- Similar content structure -->
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>

    <!-- Add Loan Dialog Premium -->
    <q-dialog v-model="showLoanDialog" class="loan-dialog-premium">
      <q-card class="loan-form-card">
        <div class="dialog-header">
          <div class="dialog-title">
            <q-icon name="library_add" class="dialog-icon" />
            <h4>Novo Empréstimo</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showLoanDialog = false"
            class="close-btn"
          />
        </div>

        <div class="dialog-content">
          <div class="loan-form">
            <!-- User Selection -->
            <div class="form-section">
              <div class="section-header">
                <q-icon name="person" class="section-icon" />
                <h5>Selecionar Usuário</h5>
              </div>
              <div class="form-row">
                <q-select
                  v-model="loanForm.usuario_id"
                  :options="filteredUsers"
                  option-label="nome"
                  option-value="id"
                  label="Usuário *"
                  outlined
                  emit-value
                  map-options
                  use-input
                  input-debounce="300"
                  @filter="filterUsers"
                  @update:model-value="onUserSelected"
                  :loading="loadingUsers"
                  class="form-input"
                  clearable
                >
                  <template v-slot:option="scope">
                    <q-item v-bind="scope.itemProps">
                      <q-item-section avatar>
                        <q-avatar color="primary" text-color="white" size="md">
                          {{ scope.opt.nome.charAt(0).toUpperCase() }}
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label>{{ scope.opt.nome }}</q-item-label>
                        <q-item-label caption>{{ scope.opt.email }}</q-item-label>
                        <q-item-label caption>{{ scope.opt.tipo === 'bibliotecario' ? 'Bibliotecário' : 'Leitor' }}</q-item-label>
                      </q-item-section>
                      <q-item-section side v-if="scope.opt.emprestimos_ativos > 0">
                        <q-chip color="orange" text-color="white" size="sm">
                          {{ scope.opt.emprestimos_ativos }} empréstimos
                        </q-chip>
                      </q-item-section>
                    </q-item>
                  </template>

                  <template v-slot:no-option>
                    <q-item>
                      <q-item-section class="text-grey">
                        {{ searchUsers ? 'Nenhum usuário encontrado' : 'Digite para buscar usuários' }}
                      </q-item-section>
                    </q-item>
                  </template>
                </q-select>
              </div>

              <!-- Selected User Info -->
              <div v-if="selectedUserInfo" class="user-info-card">
                <div class="user-card-header">
                  <q-avatar color="primary" text-color="white" size="lg">
                    {{ selectedUserInfo.nome.charAt(0).toUpperCase() }}
                  </q-avatar>
                  <div class="user-details">
                    <h6>{{ selectedUserInfo.nome }}</h6>
                    <p>{{ selectedUserInfo.email }}</p>
                  </div>
                </div>
                <div class="user-stats">
                  <div class="stat-item">
                    <span class="stat-label">Empréstimos ativos:</span>
                    <span class="stat-value" :class="{ 'warning': selectedUserInfo.emprestimos_ativos >= 4 }">
                      {{ selectedUserInfo.emprestimos_ativos }}/5
                    </span>
                  </div>
                  <div class="stat-item" v-if="selectedUserInfo.multas_pendentes > 0">
                    <span class="stat-label">Multas pendentes:</span>
                    <span class="stat-value warning">
                      Kz {{ selectedUserInfo.valor_multas?.toFixed(2) || '0.00' }}
                    </span>
                  </div>
                </div>

                <!-- Warning for user limits -->
                <div v-if="selectedUserInfo.emprestimos_ativos >= 5" class="user-warning">
                  <q-icon name="warning" />
                  <span>Usuário atingiu o limite máximo de empréstimos (5)</span>
                </div>

                <div v-else-if="selectedUserInfo.multas_pendentes > 0" class="user-warning">
                  <q-icon name="warning" />
                  <span>Usuário possui multas pendentes</span>
                </div>
              </div>
            </div>

            <!-- Book Selection -->
            <div class="form-section">
              <div class="section-header">
                <q-icon name="menu_book" class="section-icon" />
                <h5>Selecionar Livro</h5>
              </div>
              <div class="form-row">
                <q-select
                  v-model="loanForm.livro_id"
                  :options="filteredBooks"
                  option-label="titulo"
                  option-value="id"
                  label="Livro *"
                  outlined
                  emit-value
                  map-options
                  use-input
                  input-debounce="300"
                  @filter="filterBooks"
                  @update:model-value="onBookSelected"
                  :loading="loadingBooks"
                  class="form-input"
                  clearable
                >
                  <template v-slot:option="scope">
                    <q-item v-bind="scope.itemProps">
                      <q-item-section avatar>
                        <q-img
                          :src="scope.opt.capa_url || '/no-cover.jpg'"
                          class="book-cover-small"
                          ratio="3/4"
                        >
                          <template v-slot:error>
                            <div class="cover-error-small">
                              <q-icon name="menu_book" />
                            </div>
                          </template>
                        </q-img>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label>{{ scope.opt.titulo }}</q-item-label>
                        <q-item-label caption>{{ scope.opt.autor }}</q-item-label>
                        <q-item-label caption>{{ scope.opt.categorias?.nome || 'Sem categoria' }}</q-item-label>
                      </q-item-section>
                      <q-item-section side>
                        <div class="book-status">
                          <q-chip
                            :color="scope.opt.disponivel ? 'green' : 'red'"
                            text-color="white"
                            size="sm"
                          >
                            {{ scope.opt.disponivel ? 'Disponível' : 'Indisponível' }}
                          </q-chip>
                          <div v-if="scope.opt.exemplares_disponiveis !== undefined" class="exemplares-info">
                            {{ scope.opt.exemplares_disponiveis }} exemplar{{ scope.opt.exemplares_disponiveis !== 1 ? 'es' : '' }}
                          </div>
                        </div>
                      </q-item-section>
                    </q-item>
                  </template>

                  <template v-slot:no-option>
                    <q-item>
                      <q-item-section class="text-grey">
                        {{ searchBooks ? 'Nenhum livro encontrado' : 'Digite para buscar livros' }}
                      </q-item-section>
                    </q-item>
                  </template>
                </q-select>
              </div>

              <!-- Selected Book Info -->
              <div v-if="selectedBookInfo" class="book-info-card">
                <div class="book-card-content">
                  <div class="book-cover-container">
                    <q-img
                      :src="selectedBookInfo.capa_url || '/no-cover.jpg'"
                      class="book-cover-display"
                      ratio="3/4"
                    >
                      <template v-slot:error>
                        <div class="cover-error-display">
                          <q-icon name="menu_book" size="2rem" />
                        </div>
                      </template>
                    </q-img>
                  </div>
                  <div class="book-details">
                    <h6>{{ selectedBookInfo.titulo }}</h6>
                    <p><strong>Autor:</strong> {{ selectedBookInfo.autor }}</p>
                    <p v-if="selectedBookInfo.isbn"><strong>ISBN:</strong> {{ selectedBookInfo.isbn }}</p>
                    <p><strong>Categoria:</strong> {{ selectedBookInfo.categorias?.nome || 'Sem categoria' }}</p>
                    <p v-if="selectedBookInfo.ano_publicacao"><strong>Ano:</strong> {{ selectedBookInfo.ano_publicacao }}</p>

                    <div class="availability-info">
                      <q-chip
                        :color="selectedBookInfo.disponivel ? 'green' : 'red'"
                        text-color="white"
                        icon="check_circle"
                      >
                        {{ selectedBookInfo.disponivel ? 'Disponível' : 'Indisponível' }}
                      </q-chip>
                      <span v-if="selectedBookInfo.exemplares_disponiveis !== undefined" class="exemplares-count">
                        {{ selectedBookInfo.exemplares_disponiveis }} exemplar{{ selectedBookInfo.exemplares_disponiveis !== 1 ? 'es' : '' }} disponível{{ selectedBookInfo.exemplares_disponiveis !== 1 ? 'eis' : '' }}
                      </span>
                    </div>
                  </div>
                </div>

                <div v-if="!selectedBookInfo.disponivel" class="book-warning">
                  <q-icon name="warning" />
                  <span>Este livro não está disponível para empréstimo</span>
                </div>
              </div>
            </div>

            <!-- Loan Details -->
            <div class="form-section">
              <div class="section-header">
                <q-icon name="schedule" class="section-icon" />
                <h5>Detalhes do Empréstimo</h5>
              </div>

              <div class="form-row">
                <q-input
                  v-model="loanForm.data_emprestimo"
                  label="Data do Empréstimo *"
                  type="date"
                  outlined
                  readonly
                  class="form-input"
                />
                <q-input
                  v-model="loanForm.data_vencimento"
                  label="Data de Vencimento *"
                  type="date"
                  outlined
                  :min="minDueDate"
                  :max="maxDueDate"
                  class="form-input"
                />
              </div>

              <div class="loan-period-info">
                <div class="period-item">
                  <q-icon name="event" class="period-icon" />
                  <span>Período padrão: 14 dias</span>
                </div>
                <div class="period-item">
                  <q-icon name="refresh" class="period-icon" />
                  <span>Renovações permitidas: 2</span>
                </div>
              </div>

              <div class="form-row full-width">
                <q-input
                  v-model="loanForm.observacoes"
                  label="Observações"
                  type="textarea"
                  rows="3"
                  outlined
                  placeholder="Observações sobre o empréstimo (opcional)"
                  class="form-input"
                />
              </div>
            </div>

            <!-- Loan Summary -->
            <div v-if="loanForm.usuario_id && loanForm.livro_id" class="loan-summary">
              <div class="summary-header">
                <q-icon name="summarize" class="summary-icon" />
                <h6>Resumo do Empréstimo</h6>
              </div>
              <div class="summary-content">
                <div class="summary-item">
                  <span class="summary-label">Usuário:</span>
                  <span class="summary-value">{{ selectedUserInfo?.nome }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Livro:</span>
                  <span class="summary-value">{{ selectedBookInfo?.titulo }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Data Empréstimo:</span>
                  <span class="summary-value">{{ formatDate(loanForm.data_emprestimo) }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Data Vencimento:</span>
                  <span class="summary-value">{{ formatDate(loanForm.data_vencimento) }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Período:</span>
                  <span class="summary-value">{{ loanPeriodDays }} dia{{ loanPeriodDays !== 1 ? 's' : '' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="dialog-actions">
          <q-btn
            flat
            label="Cancelar"
            @click="showLoanDialog = false"
            class="cancel-btn"
          />
          <q-btn
            color="primary"
            label="Criar Empréstimo"
            icon="add"
            @click="saveLoan"
            :loading="savingLoan"
            :disable="!canCreateLoan"
            class="create-btn"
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
import DatabaseService from 'src/services/database'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()

// Estados reativos
const loans = ref([])
const filteredUsers = ref([])
const filteredBooks = ref([])
const loading = ref(false)
const loadingUsers = ref(false)
const loadingBooks = ref(false)
const activeTab = ref('active')
const searchQuery = ref('')
const statusFilter = ref(null)
const searchUsers = ref('')
const searchBooks = ref('')

// Dialog states
const showLoanDialog = ref(false)
const savingLoan = ref(false)

// Selected items info
const selectedUserInfo = ref(null)
const selectedBookInfo = ref(null)

// Form states
const loanForm = ref({
  usuario_id: null,
  livro_id: null,
  data_emprestimo: new Date().toISOString().split('T')[0],
  data_vencimento: '',
  observacoes: ''
})

// Options
const statusOptions = [
  { label: 'Ativo', value: 'active' },
  { label: 'Em Atraso', value: 'overdue' },
  { label: 'Devolvido', value: 'returned' }
]

// Computed properties
const totalLoans = computed(() => loans.value.length)
const activeLoans = computed(() => loans.value.filter(loan => loan.status === 'Ativo').length)
const overdueLoans = computed(() => loans.value.filter(loan => isOverdue(loan) && loan.status === 'Ativo').length)
const todayLoans = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return loans.value.filter(loan => loan.data_emprestimo.split('T')[0] === today).length
})
const todayReturns = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return loans.value.filter(loan => loan.data_devolucao_prevista.split('T')[0] === today && loan.status === 'Ativo').length
})

const filteredLoans = computed(() => {
  let filtered = [...loans.value]

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(loan =>
      loan.usuarios?.nome?.toLowerCase().includes(query) ||
      loan.livros?.titulo?.toLowerCase().includes(query) ||
      loan.livros?.isbn?.toLowerCase().includes(query)
    )
  }

  // Filter by status
  if (statusFilter.value) {
    if (statusFilter.value === 'overdue') {
      filtered = filtered.filter(loan => isOverdue(loan) && loan.status === 'Ativo')
    } else if (statusFilter.value === 'active') {
      filtered = filtered.filter(loan => loan.status === 'Ativo')
    } else {
      filtered = filtered.filter(loan => loan.status === statusFilter.value)
    }
  }

  // Filter by active tab
  if (activeTab.value === 'active') {
    filtered = filtered.filter(loan => loan.status === 'Ativo' && !isOverdue(loan))
  } else if (activeTab.value === 'overdue') {
    filtered = filtered.filter(loan => isOverdue(loan) && loan.status === 'Ativo')
  } else if (activeTab.value === 'returns') {
    const today = new Date().toISOString().split('T')[0]
    filtered = filtered.filter(loan => loan.data_devolucao_prevista.split('T')[0] === today && loan.status === 'Ativo')
  }

  return filtered
})

// New computed properties for loan form
const minDueDate = computed(() => {
  const today = new Date()
  today.setDate(today.getDate() + 1) // Mínimo de 1 dia
  return today.toISOString().split('T')[0]
})

const maxDueDate = computed(() => {
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + 30) // Máximo de 30 dias
  return maxDate.toISOString().split('T')[0]
})

const loanPeriodDays = computed(() => {
  if (!loanForm.value.data_emprestimo || !loanForm.value.data_vencimento) return 0
  const startDate = new Date(loanForm.value.data_emprestimo)
  const endDate = new Date(loanForm.value.data_vencimento)
  const diffTime = Math.abs(endDate - startDate)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

const canCreateLoan = computed(() => {
  return loanForm.value.usuario_id &&
         loanForm.value.livro_id &&
         loanForm.value.data_vencimento &&
         selectedUserInfo.value &&
         selectedBookInfo.value &&
         selectedUserInfo.value.emprestimos_ativos < 5 &&
         selectedBookInfo.value.disponivel
})

// Functions
function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR')
}

function isOverdue(loan) {
  if (loan.status !== 'Ativo') return false
  const today = new Date()
  const dueDate = new Date(loan.data_devolucao_prevista)
  return dueDate < today
}

function getLoanStatusClass(loan) {
  if (loan.status === 'Devolvido') return 'returned'
  if (isOverdue(loan)) return 'overdue'
  return 'active'
}

function getLoanStatusText(loan) {
  if (loan.status === 'Devolvido') return 'Devolvido'
  if (isOverdue(loan)) return 'Em Atraso'
  return 'Ativo'
}

function canRenew(loan) {
  return loan.renovacoes < 2 && !isOverdue(loan)
}

function showAddLoanDialog() {
  // Reset form
  loanForm.value = {
    usuario_id: null,
    livro_id: null,
    data_emprestimo: new Date().toISOString().split('T')[0],
    data_vencimento: '',
    observacoes: ''
  }

  // Set default due date (14 days from today)
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 14)
  loanForm.value.data_vencimento = dueDate.toISOString().split('T')[0]

  selectedUserInfo.value = null
  selectedBookInfo.value = null
  filteredUsers.value = []
  filteredBooks.value = []

  showLoanDialog.value = true
}

async function saveLoan() {
  try {
    savingLoan.value = true

    // Validações
    if (!loanForm.value.usuario_id || !loanForm.value.livro_id) {
      $q.notify({
        type: 'negative',
        message: 'Selecione um usuário e um livro',
        position: 'top'
      })
      return
    }

    if (!selectedUserInfo.value || selectedUserInfo.value.emprestimos_ativos >= 5) {
      $q.notify({
        type: 'negative',
        message: 'Usuário atingiu o limite máximo de empréstimos',
        position: 'top'
      })
      return
    }

    if (!selectedBookInfo.value || !selectedBookInfo.value.disponivel) {
      $q.notify({
        type: 'negative',
        message: 'Livro não está disponível para empréstimo',
        position: 'top'
      })
      return
    }

    // Criar dados do empréstimo
    const loanData = {
      usuario_id: loanForm.value.usuario_id,
      livro_id: loanForm.value.livro_id,
      data_emprestimo: new Date(loanForm.value.data_emprestimo).toISOString(),
      data_devolucao_prevista: new Date(loanForm.value.data_vencimento).toISOString(),
      observacoes: loanForm.value.observacoes || null,
      status: 'Ativo',
      renovacoes: 0
    }

    const result = await DatabaseService.createLoan(loanData)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Empréstimo criado com sucesso!',
        position: 'top'
      })

      showLoanDialog.value = false
      await loadLoans()
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao criar empréstimo:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao criar empréstimo. Tente novamente.',
      position: 'top'
    })
  } finally {
    savingLoan.value = false
  }
}

async function returnBook(loan) {
  $q.dialog({
    title: 'Confirmar Devolução',
    message: `Confirmar devolução do livro "${loan.livros?.titulo}"?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const updateData = {
        status: 'Devolvido',
        data_devolucao: new Date().toISOString()
      }

      const result = await DatabaseService.updateLoan(loan.id, updateData)

      if (result.success) {
        $q.notify({
          type: 'positive',
          message: 'Livro devolvido com sucesso!',
          position: 'top'
        })
        await loadLoans()
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      console.error('Erro ao processar devolução:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao processar devolução',
        position: 'top'
      })
    }
  })
}

async function renewLoan(loan) {
  if (!canRenew(loan)) {
    $q.notify({
      type: 'warning',
      message: 'Este empréstimo não pode ser renovado',
      position: 'top'
    })
    return
  }

  $q.dialog({
    title: 'Renovar Empréstimo',
    message: `Renovar empréstimo do livro "${loan.livros?.titulo}" por mais 14 dias?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const newDueDate = new Date(loan.data_devolucao_prevista)
      newDueDate.setDate(newDueDate.getDate() + 14)

      const updateData = {
        data_devolucao_prevista: newDueDate.toISOString(),
        renovacoes: loan.renovacoes + 1,
        observacoes: loan.observacoes ? `${loan.observacoes}\nRenovado em ${new Date().toLocaleDateString('pt-BR')}` : `Renovado em ${new Date().toLocaleDateString('pt-BR')}`
      }

      const result = await DatabaseService.updateLoan(loan.id, updateData)

      if (result.success) {
        $q.notify({
          type: 'positive',
          message: 'Empréstimo renovado com sucesso!',
          position: 'top'
        })
        await loadLoans()
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      console.error('Erro ao renovar empréstimo:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao renovar empréstimo',
        position: 'top'
      })
    }
  })
}

function viewLoanDetails(loan) {
  $q.dialog({
    title: 'Detalhes do Empréstimo',
    message: `
      <div style="text-align: left;">
        <p><strong>Usuário:</strong> ${loan.usuarios?.nome}</p>
        <p><strong>Livro:</strong> ${loan.livros?.titulo}</p>
        <p><strong>Data Empréstimo:</strong> ${formatDate(loan.data_emprestimo)}</p>
        <p><strong>Data Vencimento:</strong> ${formatDate(loan.data_devolucao_prevista)}</p>
        <p><strong>Renovações:</strong> ${loan.renovacoes}/2</p>
        <p><strong>Status:</strong> ${getLoanStatusText(loan)}</p>
        ${loan.observacoes ? `<p><strong>Observações:</strong> ${loan.observacoes}</p>` : ''}
      </div>
    `,
    html: true,
    ok: 'Fechar'
  })
}

function exportLoans() {
  try {
    const csvContent = loans.value.map(loan => {
      return [
        loan.usuarios?.nome || '',
        loan.livros?.titulo || '',
        loan.livros?.autor || '',
        formatDate(loan.data_emprestimo),
        formatDate(loan.data_devolucao_prevista),
        loan.renovacoes || 0,
        getLoanStatusText(loan),
        loan.observacoes ? `"${loan.observacoes.replace(/"/g, '""')}"` : ''
      ].join(',')
    }).join('\n')

    const header = 'Usuário,Título,Autor,Data Empréstimo,Data Vencimento,Renovações,Status,Observações\n'
    const csv = header + csvContent

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `emprestimos_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    $q.notify({
      type: 'positive',
      message: 'Empréstimos exportados com sucesso',
      position: 'top'
    })
  } catch (error) {
    console.error('Erro ao exportar:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao exportar empréstimos',
      position: 'top'
    })
  }
}

async function filterUsers(val, update) {
  if (!val || val.length < 2) {
    update(() => {
      filteredUsers.value = []
    })
    return
  }

  loadingUsers.value = true
  searchUsers.value = val

  try {
    const result = await DatabaseService.getAllUsers({
      nome: val,
      ativo: true
    })

    if (result.success) {
      // Enriquecer dados dos usuários com estatísticas
      const usersWithStats = await Promise.all(
        result.data.map(async (user) => {
          const statsResult = await DatabaseService.getUserStats(user.id)
          return {
            ...user,
            emprestimos_ativos: statsResult.success ? statsResult.data.emprestimos_ativos : 0,
            multas_pendentes: statsResult.success ? statsResult.data.multas_pendentes : 0,
            valor_multas: statsResult.success ? statsResult.data.valor_multas : 0
          }
        })
      )

      update(() => {
        filteredUsers.value = usersWithStats.filter(user =>
          user.nome.toLowerCase().includes(val.toLowerCase()) ||
          user.email.toLowerCase().includes(val.toLowerCase())
        )
      })
    }
  } catch (error) {
    console.error('Erro ao filtrar usuários:', error)
    update(() => {
      filteredUsers.value = []
    })
  } finally {
    loadingUsers.value = false
  }
}

async function filterBooks(val, update) {
  if (!val || val.length < 2) {
    update(() => {
      filteredBooks.value = []
    })
    return
  }

  loadingBooks.value = true
  searchBooks.value = val

  try {
    const result = await DatabaseService.getAllBooks({
      titulo: val,
      disponivel: true
    })

    if (result.success) {
      update(() => {
        filteredBooks.value = result.data.filter(book =>
          book.disponivel && (
            book.titulo.toLowerCase().includes(val.toLowerCase()) ||
            book.autor.toLowerCase().includes(val.toLowerCase()) ||
            (book.isbn && book.isbn.toLowerCase().includes(val.toLowerCase()))
          )
        )
      })
    }
  } catch (error) {
    console.error('Erro ao filtrar livros:', error)
    update(() => {
      filteredBooks.value = []
    })
  } finally {
    loadingBooks.value = false
  }
}

async function onUserSelected(userId) {
  if (!userId) {
    selectedUserInfo.value = null
    return
  }

  try {
    const userResult = await DatabaseService.findUserById(userId)
    const statsResult = await DatabaseService.getUserStats(userId)

    if (userResult.success && statsResult.success) {
      selectedUserInfo.value = {
        ...userResult.data,
        ...statsResult.data
      }
    }
  } catch (error) {
    console.error('Erro ao carregar informações do usuário:', error)
  }
}

async function onBookSelected(bookId) {
  if (!bookId) {
    selectedBookInfo.value = null
    return
  }

  try {
    const result = await DatabaseService.getBookById(bookId)

    if (result.success) {
      selectedBookInfo.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar informações do livro:', error)
  }
}

async function refreshLoans() {
  await loadLoans()
  $q.notify({
    type: 'positive',
    message: 'Dados atualizados com sucesso',
    position: 'top'
  })
}

// Data loading functions
async function loadLoans() {
  try {
    loading.value = true

    const result = await DatabaseService.getAllLoans()

    if (result.success) {
      loans.value = result.data || []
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

    // Em caso de erro, manter array vazio
    loans.value = []
  } finally {
    loading.value = false
  }
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  // Verificar se é bibliotecário ou admin
  if (!authStore.isLibrarian) {
    $q.notify({
      type: 'negative',
      message: 'Acesso negado. Área restrita para bibliotecários.',
      position: 'top'
    })
    router.push('/')
    return
  }

  await loadLoans()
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

  body.body--dark & {
    background: linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%);
  }
}

.loans-container-premium {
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
    &.total-loans {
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

    &.active-loans {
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

    &.overdue-loans {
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

    &.today-returns {
      .card-background {
        background: $warning-gradient;
      }

      .card-glow {
        background: $warning-gradient;
      }

      .stat-icon {
        background: rgba(245, 158, 11, 0.1);

        .q-icon {
          color: #f59e0b;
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
    .loans-grid-premium {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;

      .loan-card-premium {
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

        .loan-card-content {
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

// Loan Dialog Premium Styles
.loan-dialog-premium {
  .loan-form-card {
    max-width: 900px;
    border-radius: 20px;
    overflow: hidden;

    .dialog-header {
      background: $primary-gradient;
      color: white;
      padding: 25px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .dialog-title {
        display: flex;
        align-items: center;
        gap: 12px;

        .dialog-icon {
          font-size: 1.8rem;
        }

        h4 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
        }
      }

      .close-btn {
        color: white;
        border-radius: 50%;
        transition: all 0.3s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      }
    }

    .dialog-content {
      padding: 35px;
      max-height: 70vh;
      overflow-y: auto;

      .loan-form {
        .form-section {
          margin-bottom: 30px;
          padding: 25px;
          background: rgba(102, 126, 234, 0.02);
          border-radius: 16px;
          border: 1px solid rgba(102, 126, 234, 0.1);

          .section-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 2px solid rgba(102, 126, 234, 0.1);

            .section-icon {
              color: #667eea;
              font-size: 1.3rem;
            }

            h5 {
              margin: 0;
              font-size: 1.2rem;
              font-weight: 600;
              color: #1a202c;

              body.body--dark & {
                color: white;
              }
            }
          }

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
                border: 2px solid #e2e8f0;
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
            }
          }

          // User Info Card
          .user-info-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            margin-top: 15px;
            border: 1px solid #e5e7eb;

            .user-card-header {
              display: flex;
              align-items: center;
              gap: 15px;
              margin-bottom: 15px;

              .user-details {
                h6 {
                  margin: 0 0 5px 0;
                  font-size: 1.1rem;
                  font-weight: 600;
                  color: #1a202c;

                  body.body--dark & {
                    color: white;
                  }
                }

                p {
                  margin: 0;
                  color: #64748b;
                  font-size: 0.9rem;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }
            }

            .user-stats {
              display: flex;
              gap: 20px;
              margin-bottom: 15px;

              .stat-item {
                display: flex;
                flex-direction: column;
                gap: 5px;

                .stat-label {
                  font-size: 0.85rem;
                  color: #6b7280;

                  body.body--dark & {
                    color: #9ca3af;
                  }
                }

                .stat-value {
                  font-weight: 600;
                  color: #1a202c;

                  &.warning {
                    color: #dc2626;
                  }

                  body.body--dark & {
                    color: white;

                    &.warning {
                      color: #f87171;
                    }
                  }
                }
              }
            }

            .user-warning {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 12px;
              background: rgba(220, 38, 38, 0.1);
              border-radius: 8px;
              color: #dc2626;
              font-size: 0.9rem;

              .q-icon {
                font-size: 1.1rem;
              }

              body.body--dark & {
                background: rgba(248, 113, 113, 0.2);
                color: #f87171;
              }
            }

            body.body--dark & {
              background: $dark-surface;
              border-color: $dark-border;
            }
          }

          // Book Info Card
          .book-info-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            margin-top: 15px;
            border: 1px solid #e5e7eb;

            .book-card-content {
              display: flex;
              gap: 20px;

              .book-cover-container {
                flex-shrink: 0;

                .book-cover-display {
                  width: 80px;
                  height: 106px;
                  border-radius: 8px;
                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

                  .cover-error-display {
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
              }

              .book-details {
                flex: 1;

                h6 {
                  margin: 0 0 10px 0;
                  font-size: 1.1rem;
                  font-weight: 600;
                  color: #1a202c;
                  line-height: 1.3;

                  body.body--dark & {
                    color: white;
                  }
                }

                p {
                  margin: 0 0 8px 0;
                  color: #64748b;
                  font-size: 0.9rem;

                  strong {
                    color: #374151;

                    body.body--dark & {
                      color: #f3f4f6;
                    }
                  }

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }

                .availability-info {
                  display: flex;
                  align-items: center;
                  gap: 10px;
                  margin-top: 12px;

                  .exemplares-count {
                    font-size: 0.85rem;
                    color: #6b7280;

                    body.body--dark & {
                      color: #9ca3af;
                    }
                  }
                }
              }
            }

            .book-warning {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 12px;
              background: rgba(220, 38, 38, 0.1);
              border-radius: 8px;
              color: #dc2626;
              font-size: 0.9rem;
              margin-top: 15px;

              .q-icon {
                font-size: 1.1rem;
              }

              body.body--dark & {
                background: rgba(248, 113, 113, 0.2);
                color: #f87171;
              }
            }

            body.body--dark & {
              background: $dark-surface;
              border-color: $dark-border;
            }
          }

          // Loan Period Info
          .loan-period-info {
            display: flex;
            gap: 20px;
            padding: 15px;
            background: rgba(59, 130, 246, 0.05);
            border-radius: 10px;
            margin-bottom: 20px;

            .period-item {
              display: flex;
              align-items: center;
              gap: 8px;
              font-size: 0.9rem;
              color: #1e40af;

              .period-icon {
                font-size: 1rem;
              }

              body.body--dark & {
                color: #93c5fd;
              }
            }

            body.body--dark & {
              background: rgba(59, 130, 246, 0.1);
            }
          }

          body.body--dark & {
            background: rgba(102, 126, 234, 0.05);
            border-color: rgba(102, 126, 234, 0.2);
          }
        }

        // Loan Summary
        .loan-summary {
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          border-radius: 16px;
          padding: 25px;
          border: 1px solid #0ea5e9;

          .summary-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #0ea5e9;

            .summary-icon {
              color: #0ea5e9;
              font-size: 1.4rem;
            }

            h6 {
              margin: 0;
              font-size: 1.2rem;
              font-weight: 600;
              color: #0c4a6e;

              body.body--dark & {
                color: #7dd3fc;
              }
            }
          }

          .summary-content {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;

            .summary-item {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 12px 15px;
              background: white;
              border-radius: 10px;
              border: 1px solid #e0f2fe;

              .summary-label {
                font-size: 0.9rem;
                color: #64748b;
                font-weight: 500;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .summary-value {
                font-weight: 600;
                color: #0c4a6e;

                body.body--dark & {
                  color: #7dd3fc;
                }
              }

              body.body--dark & {
                background: $dark-surface-variant;
                border-color: #0ea5e9;
              }
            }
          }

          body.body--dark & {
            background: linear-gradient(135deg, rgba(14, 165, 233, 0.1) 0%, rgba(14, 165, 233, 0.05) 100%);
            border-color: #0ea5e9;
          }
        }
      }
    }

    .dialog-actions {
      padding: 25px 35px;
      background: #f8fafc;
      display: flex;
      justify-content: flex-end;
      gap: 15px;

      .cancel-btn {
        border-radius: 10px;
        font-weight: 500;
        text-transform: none;
        padding: 10px 25px;
      }

      .create-btn {
        border-radius: 10px;
        font-weight: 600;
        text-transform: none;
        padding: 10px 30px;
        background: $primary-gradient;
        transition: all 0.3s ease;

        &:hover:not(.disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(103, 126, 234, 0.4);
        }

        &.disabled {
          opacity: 0.6;
        }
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

// Book Cover Small Styles
.book-cover-small {
  width: 40px;
  height: 53px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .cover-error-small {
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    color: #64748b;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 1rem;

    body.body--dark & {
      background: linear-gradient(135deg, $dark-surface 0%, $dark-surface-variant 100%);
      color: #cbd5e0;
    }
  }
}

.book-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;

  .exemplares-info {
    font-size: 0.7rem;
    color: #6b7280;
    text-align: right;

    body.body--dark & {
      color: #9ca3af;
    }
  }
}

// Custom scrollbar for dialog content
.dialog-content {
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

    &:hover {
      background: #a8a8a8;
    }
  }

  body.body--dark & {
    &::-webkit-scrollbar-track {
      background: #2d2d30;
    }

    &::-webkit-scrollbar-thumb {
      background: #5a5a5a;

      &:hover {
        background: #6a6a6a;
      }
    }
  }
}

// Responsive adjustments for loan dialog
@media (max-width: 768px) {
  .loan-dialog-premium {
    .loan-form-card {
      margin: 20px;
      max-width: none;

      .dialog-content {
        padding: 25px 20px;

        .form-section {
          padding: 20px 15px;

          .form-row {
            flex-direction: column;
            gap: 15px;
          }

          .book-card-content {
            flex-direction: column;
            text-align: center;
            gap: 15px;

            .book-cover-container {
              align-self: center;
            }
          }

          .user-stats {
            flex-direction: column;
            gap: 10px;

            .stat-item {
              flex-direction: row;
              justify-content: space-between;
              align-items: center;
            }
          }
        }

        .loan-summary {
          .summary-content {
            grid-template-columns: 1fr;
          }
        }
      }

      .dialog-actions {
        padding: 20px;
        flex-direction: column-reverse;

        .cancel-btn,
        .create-btn {
          width: 100%;
          justify-content: center;
        }
      }
    }
  }
}

// ... existing code ...
</style>
