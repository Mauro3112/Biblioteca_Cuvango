<template>
  <q-page class="fines-page-premium">
    <div class="fines-container-premium">
      <!-- Header Premium -->
      <div class="page-header-premium">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-8">
              <div class="title-section">
                <div class="icon-container">
                  <q-icon name="account_balance_wallet" class="main-icon" />
                  <div class="icon-glow"></div>
                </div>
                <div class="text-content">
                  <h1 class="main-title">
                    Minhas Multas
                    <span class="title-accent">{{ totalFines }}</span>
                  </h1>
                  <p class="subtitle">Gerencie e quite suas multas pendentes</p>
                  <div class="stats-preview">
                    <div class="stat-item">
                      <span class="stat-number">{{ totalPendingFines }}</span>
                      <span class="stat-label">pendentes</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">Kz {{ totalAmount.toFixed(2) }}</span>
                      <span class="stat-label">valor total</span>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                      <span class="stat-number">{{ paidFines }}</span>
                      <span class="stat-label">pagas</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="header-actions">
                <q-btn
                  v-if="totalPendingFines > 0"
                  color="white"
                  text-color="red"
                  icon="payment"
                  label="Pagar Todas"
                  @click="payAllFines"
                  class="header-btn pay-all-btn"
                />
                <q-btn
                  flat
                  color="white"
                  icon="refresh"
                  label="Atualizar"
                  @click="refreshFines"
                  :loading="loading"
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
          <q-card class="stat-card-premium total-fines">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="receipt_long" />
                </div>
                <div class="stat-trend" v-if="totalPendingFines === 0">
                  <q-icon name="check_circle" size="sm" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ totalPendingFines }}</div>
                <div class="stat-label">Multas Pendentes</div>
                <div class="stat-meta">{{ totalPendingFines === 0 ? 'Situação regular' : 'Requer atenção' }}</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium total-amount">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="attach_money" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">Kz {{ totalAmount.toFixed(2) }}</div>
                <div class="stat-label">Valor Total</div>
                <div class="stat-meta">Multas pendentes</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium overdue-amount">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="schedule" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">Kz {{ overdueAmount.toFixed(2) }}</div>
                <div class="stat-label">Multas Vencidas</div>
                <div class="stat-meta">{{ overdueCount }} multa{{ overdueCount !== 1 ? 's' : '' }}</div>
              </div>
            </q-card-section>
          </q-card>

          <q-card class="stat-card-premium paid-amount">
            <div class="card-background"></div>
            <div class="card-glow"></div>
            <q-card-section class="stat-content">
              <div class="stat-header">
                <div class="stat-icon">
                  <q-icon name="paid" />
                </div>
              </div>
              <div class="stat-info">
                <div class="stat-number">Kz {{ paidAmount.toFixed(2) }}</div>
                <div class="stat-label">Total Pago</div>
                <div class="stat-meta">{{ paidFines }} pagamento{{ paidFines !== 1 ? 's' : '' }}</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <!-- Navigation Tabs Premium -->
      <div class="tabs-section-premium">
        <q-tabs
          v-model="activeTab"
          class="tabs-premium"
          indicator-color="primary"
          active-color="primary"
          align="justify"
        >
          <q-tab name="pending" icon="pending_actions" label="Pendentes" />
          <q-tab name="history" icon="history" label="Histórico" />
          <q-tab name="payment" icon="credit_card" label="Pagamento" />
        </q-tabs>
      </div>

      <!-- Content Sections -->
      <div class="content-section-premium">
        <q-tab-panels v-model="activeTab" animated class="tab-panels-premium">

          <!-- Pending Fines Panel -->
          <q-tab-panel name="pending" class="pending-panel">
            <!-- Quick Actions for Pending -->
            <div v-if="selectedFines.length > 0" class="quick-actions-section">
              <q-card class="actions-card-premium">
                <div class="actions-background"></div>
                <q-card-section class="actions-content">
                  <div class="selection-info">
                    <q-icon name="check_circle" class="selection-icon" />
                    <span class="selection-text">{{ selectedFines.length }} multa{{ selectedFines.length > 1 ? 's' : '' }} selecionada{{ selectedFines.length > 1 ? 's' : '' }}</span>
                    <span class="selection-amount">Kz {{ selectedAmount.toFixed(2) }}</span>
                  </div>
                  <div class="actions-buttons">
                    <q-btn
                      color="green"
                      icon="payment"
                      label="Pagar Selecionadas"
                      @click="paySelectedFines"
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

            <!-- Pending Fines List -->
            <div class="fines-list-premium">
              <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-grid">
                  <div v-for="i in 3" :key="i" class="skeleton-card">
                    <q-skeleton height="120px" />
                  </div>
                </div>
              </div>

              <div v-else-if="pendingFines.length === 0" class="empty-state-premium">
                <div class="empty-illustration">
                  <div class="empty-icon-container">
                    <q-icon name="check_circle" size="5rem" />
                    <div class="empty-particles">
                      <div class="particle" v-for="i in 6" :key="i"></div>
                    </div>
                  </div>
                </div>
                <div class="empty-content">
                  <h3 class="empty-title">Nenhuma multa pendente!</h3>
                  <p class="empty-message">Parabéns! Você está em dia com todas as suas obrigações.</p>
                </div>
              </div>

              <transition-group
                v-else
                name="fine-card"
                tag="div"
                class="fines-container-list"
                appear
              >
                <q-card
                  v-for="(fine, index) in pendingFines"
                  :key="fine.id"
                  class="fine-card-premium"
                  :class="{ 'fine-overdue': isOverdue(fine), 'fine-selected': selectedFines.includes(fine.id) }"
                  :style="{ '--delay': index * 50 + 'ms' }"
                  @click="toggleFineSelection(fine.id)"
                >
                  <div class="card-background-premium"></div>
                  <div class="fine-selection-indicator" v-if="selectedFines.includes(fine.id)">
                    <q-icon name="check_circle" />
                  </div>

                  <q-card-section class="fine-card-content">
                    <!-- Fine header -->
                    <div class="fine-header">
                      <div class="fine-info">
                        <div class="fine-title">
                          <q-icon :name="getFineIcon(fine)" :color="getFineColor(fine)" />
                          <span>{{ fine.motivo }}</span>
                          <q-chip
                            v-if="isOverdue(fine)"
                            color="red"
                            text-color="white"
                            size="sm"
                            icon="warning"
                            label="Vencida"
                          />
                        </div>
                        <div class="fine-book" v-if="fine.emprestimos?.livros">
                          Livro: {{ fine.emprestimos.livros.titulo }}
                        </div>
                        <div class="fine-description" v-if="fine.descricao">
                          {{ fine.descricao }}
                        </div>
                      </div>
                      <div class="fine-amount">
                        <div class="amount-value">Kz {{ parseFloat(fine.valor).toFixed(2) }}</div>
                      </div>
                    </div>

                    <!-- Fine details -->
                    <div class="fine-details">
                      <div class="detail-item">
                        <q-icon name="event" class="detail-icon" />
                        <span class="detail-label">Data:</span>
                        <span class="detail-value">{{ formatDate(fine.criado_em) }}</span>
                      </div>
                      <div class="detail-item" v-if="fine.data_vencimento">
                        <q-icon name="schedule" class="detail-icon" />
                        <span class="detail-label">Vencimento:</span>
                        <span class="detail-value" :class="{ 'text-red': isOverdue(fine) }">
                          {{ formatDate(fine.data_vencimento) }}
                        </span>
                      </div>
                      <div class="detail-item">
                        <q-icon name="info" class="detail-icon" />
                        <span class="detail-label">Status:</span>
                        <span class="detail-value">{{ fine.status }}</span>
                      </div>
                    </div>

                    <!-- Actions -->
                    <div class="fine-actions">
                      <q-btn
                        color="green"
                        icon="payment"
                        label="Pagar"
                        @click.stop="payFine(fine)"
                        class="action-btn-premium"
                        size="sm"
                      />
                      <q-btn
                        flat
                        icon="info"
                        label="Detalhes"
                        @click.stop="showFineDetails(fine)"
                        class="action-btn-premium"
                        size="sm"
                      />
                    </div>
                  </q-card-section>
                </q-card>
              </transition-group>
            </div>
          </q-tab-panel>

          <!-- History Panel -->
          <q-tab-panel name="history" class="history-panel">
            <div class="section-header">
              <h3 class="section-title">Histórico de Pagamentos</h3>
              <p class="section-subtitle">Todas as multas pagas e canceladas</p>
            </div>

            <div class="history-filters">
              <q-select
                v-model="historyFilter"
                :options="historyFilterOptions"
                outlined
                label="Filtrar por"
                class="filter-select"
              />
              <q-input
                v-model="historySearch"
                placeholder="Buscar..."
                outlined
                clearable
                class="filter-search"
              >
                <template v-slot:prepend>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>

            <div class="history-list">
              <q-card
                v-for="(fine, index) in filteredHistoryFines"
                :key="fine.id"
                class="history-fine-card"
                :style="{ '--delay': index * 50 + 'ms' }"
              >
                <q-card-section class="history-fine-content">
                  <div class="history-fine-header">
                    <div class="history-fine-info">
                      <div class="history-fine-title">
                        <q-icon :name="getFineIcon(fine)" :color="getHistoryFineColor(fine)" />
                        <span>{{ fine.motivo }}</span>
                        <q-chip
                          :color="fine.status === 'Paga' ? 'green' : 'grey'"
                          text-color="white"
                          size="sm"
                          :icon="fine.status === 'Paga' ? 'paid' : 'cancel'"
                          :label="fine.status"
                        />
                      </div>
                      <div class="history-fine-book" v-if="fine.emprestimos?.livros">
                        {{ fine.emprestimos.livros.titulo }}
                      </div>
                    </div>
                    <div class="history-fine-amount">
                      <div class="amount-value">Kz {{ parseFloat(fine.valor).toFixed(2) }}</div>
                      <div class="payment-date" v-if="fine.data_pagamento">
                        Pago em {{ formatDate(fine.data_pagamento) }}
                      </div>
                    </div>
                  </div>
                  <div class="history-fine-details" v-if="fine.metodo_pagamento">
                    <span class="payment-method">{{ fine.metodo_pagamento }}</span>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </q-tab-panel>

          <!-- Payment Panel -->
          <q-tab-panel name="payment" class="payment-panel">
            <div class="section-header">
              <h3 class="section-title">Opções de Pagamento</h3>
              <p class="section-subtitle">Escolha a forma mais conveniente para quitar suas multas</p>
            </div>

            <div class="payment-options">
              <q-card
                v-for="(method, index) in paymentMethods"
                :key="method.id"
                class="payment-method-card"
                :style="{ '--delay': index * 100 + 'ms' }"
                @click="selectPaymentMethod(method)"
                :class="{ 'selected': selectedPaymentMethod?.id === method.id }"
              >
                <q-card-section class="payment-method-content">
                  <div class="method-icon">
                    <q-icon :name="method.icon" :color="method.color" />
                  </div>
                  <div class="method-info">
                    <h4 class="method-title">{{ method.title }}</h4>
                    <p class="method-description">{{ method.description }}</p>
                    <div class="method-features">
                      <div v-for="feature in method.features" :key="feature" class="feature-item">
                        <q-icon name="check" size="xs" />
                        <span>{{ feature }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="method-action">
                    <q-btn
                      :color="method.color"
                      :label="method.actionLabel"
                      class="method-btn"
                      @click.stop="processPayment(method)"
                    />
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>

    <!-- Dialogs -->
    <!-- Fine Details Dialog -->
    <q-dialog v-model="showFineDetailsDialog" class="fine-dialog-premium">
      <q-card class="fine-details-card">
        <div class="dialog-background"></div>
        <q-card-section class="dialog-header">
          <div class="dialog-title">
            <q-icon name="receipt_long" class="dialog-icon" />
            <h4>Detalhes da Multa</h4>
          </div>
          <q-btn
            flat
            round
            icon="close"
            @click="showFineDetailsDialog = false"
            class="close-btn"
          />
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedFineDetails">
          <div class="fine-details-info">
            <div class="detail-row">
              <span class="detail-label">Motivo:</span>
              <span class="detail-value">{{ selectedFineDetails.motivo }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Valor:</span>
              <span class="detail-value amount">Kz {{ parseFloat(selectedFineDetails.valor).toFixed(2) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Data da multa:</span>
              <span class="detail-value">{{ formatDate(selectedFineDetails.criado_em) }}</span>
            </div>
            <div class="detail-row" v-if="selectedFineDetails.data_vencimento">
              <span class="detail-label">Vencimento:</span>
              <span class="detail-value">{{ formatDate(selectedFineDetails.data_vencimento) }}</span>
            </div>
            <div class="detail-row" v-if="selectedFineDetails.emprestimos?.livros">
              <span class="detail-label">Livro relacionado:</span>
              <span class="detail-value">{{ selectedFineDetails.emprestimos.livros.titulo }}</span>
            </div>
            <div class="detail-row" v-if="selectedFineDetails.descricao">
              <span class="detail-label">Descrição:</span>
              <span class="detail-value">{{ selectedFineDetails.descricao }}</span>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat label="Fechar" @click="showFineDetailsDialog = false" />
          <q-btn
            v-if="selectedFineDetails?.status === 'Pendente'"
            color="green"
            label="Pagar Agora"
            icon="payment"
            @click="payFineFromDetails"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Payment Dialog -->
    <q-dialog v-model="showPaymentDialog" class="payment-dialog-premium">
      <q-card class="payment-card">
        <q-card-section class="payment-header">
          <h4>Confirmar Pagamento</h4>
        </q-card-section>

        <q-card-section class="payment-content">
          <div class="payment-summary">
            <div class="summary-item">
              <span class="summary-label">Multas selecionadas:</span>
              <span class="summary-value">{{ paymentFines.length }}</span>
            </div>
            <div class="summary-item total">
              <span class="summary-label">Valor total:</span>
              <span class="summary-value">Kz {{ paymentAmount.toFixed(2) }}</span>
            </div>
          </div>

          <div class="payment-method-selection">
            <div class="method-label">Método de pagamento:</div>
            <q-select
              v-model="selectedPaymentMethodDialog"
              :options="paymentMethodOptions"
              option-label="title"
              option-value="id"
              outlined
              emit-value
              map-options
              class="method-select"
            />
          </div>
        </q-card-section>

        <q-card-actions align="right" class="payment-actions">
          <q-btn flat label="Cancelar" @click="showPaymentDialog = false" />
          <q-btn
            color="green"
            label="Confirmar Pagamento"
            icon="payment"
            @click="confirmPayment"
            :loading="paymentLoading"
          />
        </q-card-actions>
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
const fines = ref([])
const loading = ref(false)
const activeTab = ref('pending')
const selectedFines = ref([])
const historyFilter = ref('all')
const historySearch = ref('')

// Dialog states
const showFineDetailsDialog = ref(false)
const selectedFineDetails = ref(null)
const showPaymentDialog = ref(false)
const selectedPaymentMethod = ref(null)
const selectedPaymentMethodDialog = ref('credit_card')
const paymentFines = ref([])
const paymentAmount = ref(0)
const paymentLoading = ref(false)

// Opções de filtro do histórico
const historyFilterOptions = [
  { label: 'Todas', value: 'all' },
  { label: 'Pagas', value: 'Paga' },
  { label: 'Canceladas', value: 'Cancelada' }
]

// Métodos de pagamento
const paymentMethods = ref([
  {
    id: 'credit_card',
    title: 'Cartão de Crédito',
    description: 'Pagamento instantâneo e seguro',
    icon: 'credit_card',
    color: 'blue',
    actionLabel: 'Pagar com Cartão',
    features: ['Pagamento instantâneo', 'Parcelamento disponível', '100% seguro']
  },
  {
    id: 'pix',
    title: 'PIX',
    description: 'Transferência instantânea 24h',
    icon: 'qr_code',
    color: 'green',
    actionLabel: 'Pagar com PIX',
    features: ['Transferência instantânea', 'Disponível 24h', 'Sem taxas']
  },
  {
    id: 'bank_transfer',
    title: 'Transferência Bancária',
    description: 'TED/DOC para conta da biblioteca',
    icon: 'account_balance',
    color: 'orange',
    actionLabel: 'Ver Dados Bancários',
    features: ['Confirmação em 1 dia útil', 'Sem limite de valor', 'Comprovante necessário']
  },
  {
    id: 'presential',
    title: 'Presencial',
    description: 'Pagamento na biblioteca',
    icon: 'location_on',
    color: 'purple',
    actionLabel: 'Ver Endereço',
    features: ['Dinheiro ou cartão', 'Horário comercial', 'Recibo na hora']
  }
])

const paymentMethodOptions = computed(() => paymentMethods.value)

// Computed properties
const totalFines = computed(() => fines.value.length)

const pendingFines = computed(() => {
  return fines.value.filter(fine => fine.status === 'Pendente')
})

const totalPendingFines = computed(() => pendingFines.value.length)

const totalAmount = computed(() => {
  return pendingFines.value.reduce((sum, fine) => sum + parseFloat(fine.valor), 0)
})

const overdueAmount = computed(() => {
  return pendingFines.value
    .filter(fine => isOverdue(fine))
    .reduce((sum, fine) => sum + parseFloat(fine.valor), 0)
})

const overdueCount = computed(() => {
  return pendingFines.value.filter(fine => isOverdue(fine)).length
})

const paidFines = computed(() => {
  return fines.value.filter(fine => fine.status === 'Paga').length
})

const paidAmount = computed(() => {
  return fines.value
    .filter(fine => fine.status === 'Paga')
    .reduce((sum, fine) => sum + parseFloat(fine.valor), 0)
})

const selectedAmount = computed(() => {
  return selectedFines.value
    .map(id => fines.value.find(f => f.id === id))
    .filter(fine => fine)
    .reduce((sum, fine) => sum + parseFloat(fine.valor), 0)
})

const filteredHistoryFines = computed(() => {
  let filtered = fines.value.filter(fine => fine.status !== 'Pendente')

  if (historyFilter.value !== 'all') {
    filtered = filtered.filter(fine => fine.status === historyFilter.value)
  }

  if (historySearch.value) {
    const query = historySearch.value.toLowerCase()
    filtered = filtered.filter(fine =>
      fine.motivo.toLowerCase().includes(query) ||
      fine.emprestimos?.livros?.titulo?.toLowerCase().includes(query)
    )
  }

  return filtered.sort((a, b) => new Date(b.data_pagamento || b.atualizado_em) - new Date(a.data_pagamento || a.atualizado_em))
})

// Funções utilitárias
function formatDate(date) {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR')
}

function isOverdue(fine) {
  if (!fine.data_vencimento) return false
  return new Date(fine.data_vencimento) < new Date()
}

function getFineIcon(fine) {
  switch (fine.motivo.toLowerCase()) {
    case 'atraso na devolução':
    case 'devolução em atraso':
      return 'schedule'
    case 'dano ao livro':
    case 'livro danificado':
      return 'warning'
    case 'perda do livro':
    case 'livro perdido':
      return 'search_off'
    default:
      return 'receipt_long'
  }
}

function getFineColor(fine) {
  if (isOverdue(fine)) return 'red'
  return 'orange'
}

function getHistoryFineColor(fine) {
  if (fine.status === 'Paga') return 'green'
  return 'grey'
}

// Funções de ação
function toggleFineSelection(fineId) {
  const index = selectedFines.value.indexOf(fineId)
  if (index > -1) {
    selectedFines.value.splice(index, 1)
  } else {
    selectedFines.value.push(fineId)
  }
}

function clearSelection() {
  selectedFines.value = []
}

function showFineDetails(fine) {
  selectedFineDetails.value = fine
  showFineDetailsDialog.value = true
}

function payFine(fine) {
  paymentFines.value = [fine]
  paymentAmount.value = parseFloat(fine.valor)
  showPaymentDialog.value = true
}

function payFineFromDetails() {
  payFine(selectedFineDetails.value)
  showFineDetailsDialog.value = false
}

function paySelectedFines() {
  const finesArray = selectedFines.value
    .map(id => fines.value.find(f => f.id === id))
    .filter(fine => fine && fine.status === 'Pendente')

  if (finesArray.length === 0) {
    $q.notify({
      type: 'warning',
      message: 'Nenhuma multa válida selecionada',
      position: 'top'
    })
    return
  }

  paymentFines.value = finesArray
  paymentAmount.value = finesArray.reduce((sum, fine) => sum + parseFloat(fine.valor), 0)
  showPaymentDialog.value = true
}

function payAllFines() {
  if (pendingFines.value.length === 0) {
    $q.notify({
      type: 'info',
      message: 'Não há multas pendentes para pagar',
      position: 'top'
    })
    return
  }

  paymentFines.value = [...pendingFines.value]
  paymentAmount.value = totalAmount.value
  showPaymentDialog.value = true
}

function selectPaymentMethod(method) {
  selectedPaymentMethod.value = method
  selectedPaymentMethodDialog.value = method.id
}

function processPayment(method) {
  switch (method.id) {
    case 'credit_card':
    case 'pix':
      $q.notify({
        type: 'info',
        message: `Integração com ${method.title} em desenvolvimento`,
        position: 'top'
      })
      break
    case 'bank_transfer':
      showBankDetails()
      break
    case 'presential':
      showLibraryAddress()
      break
  }
}

function showBankDetails() {
  $q.dialog({
    title: 'Dados Bancários',
    message: `
      <div style="text-align: left;">
        <p><strong>Banco:</strong> Banco do Brasil</p>
        <p><strong>Agência:</strong> 1234-5</p>
        <p><strong>Conta:</strong> 12345-6</p>
        <p><strong>CNPJ:</strong> 12.345.678/0001-90</p>
        <p><strong>Favorecido:</strong> Biblioteca Municipal</p>
        <br>
        <p><em>Após o pagamento, envie o comprovante para:</em></p>
        <p><strong>Email:</strong> pagamentos@biblioteca.com</p>
      </div>
    `,
    html: true,
    ok: 'Entendi'
  })
}

function showLibraryAddress() {
  $q.dialog({
    title: 'Endereço da Biblioteca',
    message: `
      <div style="text-align: left;">
        <p><strong>Endereço:</strong></p>
        <p>Rua das Bibliotecas, 123</p>
        <p>Centro - Cidade/UF</p>
        <p>CEP: 12345-678</p>
        <br>
        <p><strong>Horário de Atendimento:</strong></p>
        <p>Segunda a Sexta: 8h às 18h</p>
        <p>Sábado: 8h às 12h</p>
        <br>
        <p><strong>Formas de pagamento aceitas:</strong></p>
        <p>• Dinheiro</p>
        <p>• Cartão de débito/crédito</p>
        <p>• PIX</p>
      </div>
    `,
    html: true,
    ok: 'Entendi'
  })
}

async function confirmPayment() {
  if (!selectedPaymentMethodDialog.value) {
    $q.notify({
      type: 'warning',
      message: 'Selecione um método de pagamento',
      position: 'top'
    })
    return
  }

  paymentLoading.value = true

  try {
    // Simular processamento do pagamento
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Atualizar status das multas para "Paga"
    for (const fine of paymentFines.value) {
      const fineIndex = fines.value.findIndex(f => f.id === fine.id)
      if (fineIndex !== -1) {
        fines.value[fineIndex] = {
          ...fine,
          status: 'Paga',
          data_pagamento: new Date().toISOString(),
          metodo_pagamento: paymentMethods.value.find(m => m.id === selectedPaymentMethodDialog.value)?.title
        }
      }
    }

    // Limpar seleção
    selectedFines.value = []

    $q.notify({
      type: 'positive',
      message: `Pagamento de Kz ${paymentAmount.value.toFixed(2)} processado com sucesso!`,
      position: 'top'
    })

    showPaymentDialog.value = false

    // Mudar para aba de histórico
    activeTab.value = 'history'

  } catch (error) {
    console.error('Erro ao processar pagamento:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao processar pagamento. Tente novamente.',
      position: 'top'
    })
  } finally {
    paymentLoading.value = false
  }
}

async function refreshFines() {
  await loadUserFines()
  $q.notify({
    type: 'positive',
    message: 'Multas atualizadas com sucesso',
    position: 'top'
  })
}

// Data Loading Functions
async function loadUserFines() {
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

    const result = await DatabaseService.getUserFines(authStore.userId)

    if (result.success) {
      fines.value = result.data || []
    } else {
      throw new Error(result.error)
    }

  } catch (error) {
    console.error('Erro ao carregar multas:', error)

    // Dados de exemplo para demonstração
    fines.value = [
      {
        id: 1,
        valor: 15.00,
        motivo: 'Atraso na devolução',
        descricao: 'Livro devolvido com 3 dias de atraso',
        status: 'Pendente',
        data_vencimento: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        criado_em: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        emprestimos: {
          livros: {
            titulo: 'O Pequeno Príncipe',
            autor: 'Antoine de Saint-Exupéry'
          }
        }
      },
      {
        id: 2,
        valor: 25.50,
        motivo: 'Dano ao livro',
        descricao: 'Páginas danificadas por líquido',
        status: 'Pendente',
        data_vencimento: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        criado_em: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        emprestimos: {
          livros: {
            titulo: 'Dom Casmurro',
            autor: 'Machado de Assis'
          }
        }
      },
      {
        id: 3,
        valor: 10.00,
        motivo: 'Atraso na devolução',
        descricao: 'Livro devolvido com 2 dias de atraso',
        status: 'Paga',
        data_pagamento: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        criado_em: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        metodo_pagamento: 'PIX',
        emprestimos: {
          livros: {
            titulo: 'Harry Potter e a Pedra Filosofal',
            autor: 'J.K. Rowling'
          }
        }
      }
    ]

    $q.notify({
      type: 'info',
      message: 'Carregando dados de exemplo (simulação)',
      position: 'top'
    })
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

  await loadUserFines()

  // Escutar eventos de atualização
  window.addEventListener('reload-fines', loadUserFines)
  window.addEventListener('user-stats-updated', loadUserFines)
})
</script>

<style lang="scss" scoped>
// Premium variables
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$secondary-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
$success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
$warning-gradient: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
$danger-gradient: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);

// Dark mode variables
$dark-bg: #121212;
$dark-surface: #1e1e1e;
$dark-surface-variant: #2d2d30;
$dark-border: rgba(255, 255, 255, 0.12);

// Main container
.fines-page-premium {
  background:
    radial-gradient(ellipse at top left, rgba(255, 154, 158, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at bottom right, rgba(250, 208, 196, 0.1) 0%, transparent 50%),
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
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,154,158,0.05)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
    pointer-events: none;
    z-index: 0;
  }

  body.body--dark & {
    background: linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%);
  }
}

.fines-container-premium {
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
    background: $danger-gradient;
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

        &.pay-all-btn {
          background: rgba(244, 67, 54, 0.2);
          border-color: rgba(244, 67, 54, 0.4);

          &:hover {
            background: rgba(244, 67, 54, 0.3);
          }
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
    border: 1px solid rgba(255, 154, 158, 0.1);

    &:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 40px rgba(255, 154, 158, 0.2);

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

    // Card specific colors and styles
    &.total-fines {
      .card-background {
        background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
      }

      .stat-icon {
        background: rgba(239, 68, 68, 0.1);

        .q-icon {
          color: #ef4444;
        }
      }
    }

    &.total-amount {
      .card-background {
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      }

      .stat-icon {
        background: rgba(251, 191, 36, 0.1);

        .q-icon {
          color: #fbbf24;
        }
      }
    }

    &.overdue-amount {
      .card-background {
        background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      }

      .stat-icon {
        background: rgba(220, 38, 38, 0.1);

        .q-icon {
          color: #dc2626;
        }
      }
    }

    &.paid-amount {
      .card-background {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }

      .card-glow {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }

      .stat-icon {
        background: rgba(16, 185, 129, 0.1);

        .q-icon {
          color: #10b981;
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
        background: rgba(255, 154, 158, 0.1);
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
    .section-header {
      text-align: center;
      margin-bottom: 30px;

      .section-title {
        font-size: 1.8rem;
        font-weight: 700;
        color: #1a202c;
        margin: 0 0 8px 0;

        body.body--dark & {
          color: white;
        }
      }

      .section-subtitle {
        font-size: 1rem;
        color: #64748b;
        margin: 0;

        body.body--dark & {
          color: #cbd5e0;
        }
      }
    }

    // Quick Actions Section
    .quick-actions-section {
      margin-bottom: 30px;

      .actions-card-premium {
        position: relative;
        background: white;
        border-radius: 16px;
        overflow: hidden;

        .actions-background {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%);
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
              font-weight: 600;
              color: #1a202c;

              body.body--dark & {
                color: white;
              }
            }

            .selection-amount {
              background: #10b981;
              color: white;
              padding: 4px 12px;
              border-radius: 12px;
              font-weight: 600;
              font-size: 1.1rem;
            }
          }

          .actions-buttons {
            display: flex;
            gap: 12px;

            .action-btn-premium {
              border-radius: 12px;
              font-weight: 500;
              text-transform: none;
              transition: all 0.3s ease;

              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
              }
            }

            .action-btn-clear {
              border-radius: 12px;
              font-weight: 500;
              text-transform: none;
            }
          }
        }

        body.body--dark & {
          background: $dark-surface;
        }
      }
    }

    // Fines List Premium
    .fines-list-premium {
      .loading-skeleton {
        .skeleton-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;

          .skeleton-card {
            background: white;
            border-radius: 16px;
            padding: 20px;

            body.body--dark & {
              background: $dark-surface;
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
              color: #10b981;
              display: block;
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
                background: #10b981;
                border-radius: 50%;
                animation: float 3s ease-in-out infinite;

                @for $i from 1 through 6 {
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
            color: #10b981;
            margin-bottom: 10px;
          }

          .empty-message {
            font-size: 1rem;
            color: #6b7280;
            max-width: 400px;
            margin: 0 auto;

            body.body--dark & {
              color: #9ca3af;
            }
          }
        }
      }

      .fines-container-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .fine-card-premium {
        position: relative;
        background: white;
        border-radius: 20px;
        overflow: hidden;
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
        border: 2px solid transparent;
        animation: slideInUp 0.6s ease-out;
        animation-delay: var(--delay, 0ms);
        animation-fill-mode: both;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
        }

        &.fine-overdue {
          border-color: #ef4444;
          box-shadow: 0 4px 20px rgba(239, 68, 68, 0.2);
        }

        &.fine-selected {
          border-color: #10b981;
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.2);

          .fine-selection-indicator {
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
          background: $danger-gradient;
        }

        .fine-selection-indicator {
          position: absolute;
          top: 15px;
          right: 15px;
          z-index: 3;
          background: #10b981;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;

          .q-icon {
            color: white;
            font-size: 1rem;
          }
        }

        .fine-card-content {
          position: relative;
          z-index: 2;
          padding: 25px;

          .fine-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 20px;

            .fine-info {
              flex: 1;

              .fine-title {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 8px;

                .q-icon {
                  font-size: 1.2rem;
                }

                span {
                  font-size: 1.2rem;
                  font-weight: 600;
                  color: #1a202c;

                  body.body--dark & {
                    color: white;
                  }
                }
              }

              .fine-book {
                color: #64748b;
                margin-bottom: 6px;
                font-size: 0.9rem;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .fine-description {
                color: #94a3b8;
                font-size: 0.85rem;

                body.body--dark & {
                  color: #9ca3af;
                }
              }
            }

            .fine-amount {
              .amount-value {
                font-size: 2rem;
                font-weight: 700;
                color: #ef4444;
                text-align: right;
              }
            }
          }

          .fine-details {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;

            .detail-item {
              display: flex;
              align-items: center;
              gap: 8px;

              .detail-icon {
                color: #94a3b8;
                font-size: 1rem;
              }

              .detail-label {
                font-weight: 500;
                color: #64748b;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .detail-value {
                color: #1a202c;

                &.text-red {
                  color: #ef4444;
                }

                body.body--dark & {
                  color: white;
                }
              }
            }
          }

          .fine-actions {
            display: flex;
            gap: 12px;
            justify-content: flex-end;

            .action-btn-premium {
              border-radius: 10px;
              font-weight: 500;
              text-transform: none;
              transition: all 0.3s ease;

              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
              }
            }
          }
        }

        body.body--dark & {
          background: $dark-surface;
        }
      }
    }

    // History Panel
    .history-panel {
      .history-filters {
        display: flex;
        gap: 20px;
        margin-bottom: 30px;

        .filter-select,
        .filter-search {
          min-width: 200px;

          .q-field__control {
            border-radius: 12px;

            body.body--dark & {
              background: $dark-surface-variant;
              border-color: $dark-border;
            }
          }
        }
      }

      .history-list {
        display: flex;
        flex-direction: column;
        gap: 16px;

        .history-fine-card {
          background: white;
          border-radius: 16px;
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          .history-fine-content {
            padding: 20px;

            .history-fine-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;

              .history-fine-info {
                flex: 1;

                .history-fine-title {
                  display: flex;
                  align-items: center;
                  gap: 10px;
                  margin-bottom: 8px;

                  .q-icon {
                    font-size: 1.1rem;
                  }

                  span {
                    font-weight: 600;
                    color: #1a202c;

                    body.body--dark & {
                      color: white;
                    }
                  }
                }

                .history-fine-book {
                  color: #64748b;
                  font-size: 0.9rem;

                  body.body--dark & {
                    color: #cbd5e0;
                  }
                }
              }

              .history-fine-amount {
                text-align: right;

                .amount-value {
                  font-size: 1.3rem;
                  font-weight: 600;
                  color: #1a202c;

                  body.body--dark & {
                    color: white;
                  }
                }

                .payment-date {
                  font-size: 0.8rem;
                  color: #10b981;
                  margin-top: 4px;
                }
              }
            }

            .history-fine-details {
              margin-top: 12px;

              .payment-method {
                background: #f3f4f6;
                color: #374151;
                padding: 4px 8px;
                border-radius: 6px;
                font-size: 0.8rem;
                font-weight: 500;

                body.body--dark & {
                  background: $dark-surface-variant;
                  color: #f3f4f6;
                }
              }
            }
          }

          body.body--dark & {
            background: $dark-surface;
          }
        }
      }
    }

    // Payment Panel
    .payment-panel {
      .payment-options {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
        gap: 24px;

        .payment-method-card {
          background: white;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
          border: 2px solid transparent;
          animation: slideInUp 0.6s ease-out;
          animation-delay: var(--delay, 0ms);
          animation-fill-mode: both;

          &:hover {
            transform: translateY(-8px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
          }

          &.selected {
            border-color: var(--q-primary);
            box-shadow: 0 8px 25px rgba(103, 126, 234, 0.3);
          }

          .payment-method-content {
            padding: 30px;

            .method-icon {
              text-align: center;
              margin-bottom: 20px;

              .q-icon {
                font-size: 3rem;
              }
            }

            .method-info {
              text-align: center;
              margin-bottom: 25px;

              .method-title {
                font-size: 1.3rem;
                font-weight: 600;
                color: #1a202c;
                margin: 0 0 8px 0;

                body.body--dark & {
                  color: white;
                }
              }

              .method-description {
                color: #64748b;
                margin: 0 0 15px 0;

                body.body--dark & {
                  color: #cbd5e0;
                }
              }

              .method-features {
                .feature-item {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  margin-bottom: 6px;
                  font-size: 0.9rem;
                  color: #374151;

                  .q-icon {
                    color: #10b981;
                    font-size: 0.8rem;
                  }

                  body.body--dark & {
                    color: #f3f4f6;
                  }
                }
              }
            }

            .method-action {
              text-align: center;

              .method-btn {
                border-radius: 12px;
                font-weight: 500;
                text-transform: none;
                padding: 12px 24px;
                transition: all 0.3s ease;

                &:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
                }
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
}

// Dialogs Premium
.fine-dialog-premium {
  .fine-details-card {
    max-width: 600px;
    border-radius: 20px;

    .dialog-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(255, 154, 158, 0.05) 0%, rgba(250, 208, 196, 0.05) 100%);
    }

    .dialog-header {
      position: relative;
      z-index: 2;
      padding: 25px;
      background: $danger-gradient;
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

      .fine-details-info {
        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #e5e7eb;

          &:last-child {
            border-bottom: none;
          }

          .detail-label {
            font-weight: 500;
            color: #374151;

            body.body--dark & {
              color: #f3f4f6;
            }
          }

          .detail-value {
            color: #1a202c;

            &.amount {
              font-weight: 700;
              font-size: 1.2rem;
              color: #ef4444;
            }

            body.body--dark & {
              color: white;
            }
          }

          body.body--dark & {
            border-color: $dark-border;
          }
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

.payment-dialog-premium {
  .payment-card {
    max-width: 500px;
    border-radius: 20px;

    .payment-header {
      padding: 25px 25px 0;
      background: $success-gradient;
      color: white;

      h4 {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 600;
      }
    }

    .payment-content {
      padding: 25px;

      .payment-summary {
        margin-bottom: 25px;

        .summary-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;

          &.total {
            border-top: 2px solid #e5e7eb;
            margin-top: 10px;
            padding-top: 15px;
            font-weight: 700;

            .summary-value {
              font-size: 1.3rem;
              color: #10b981;
            }

            body.body--dark & {
              border-color: $dark-border;
            }
          }

          .summary-label {
            color: #64748b;

            body.body--dark & {
              color: #cbd5e0;
            }
          }

          .summary-value {
            color: #1a202c;

            body.body--dark & {
              color: white;
            }
          }
        }
      }

      .payment-method-selection {
        .method-label {
          font-weight: 600;
          color: #1a202c;
          margin-bottom: 10px;

          body.body--dark & {
            color: white;
          }
        }

        .method-select {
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

    .payment-actions {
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
  .fines-container-premium {
    padding: 15px;
  }

  .dashboard-section-premium .stats-grid-premium {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
  }

  .payment-options {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }
}

@media (max-width: 768px) {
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

  .quick-actions-section .actions-card-premium .actions-content {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .history-filters {
    flex-direction: column;
    gap: 15px;

    .filter-select,
    .filter-search {
      min-width: 100%;
    }
  }

  .payment-options {
    grid-template-columns: 1fr;
  }

  .fine-card-premium .fine-card-content {
    .fine-header {
      flex-direction: column;
      gap: 15px;
      text-align: center;
    }

    .fine-details {
      grid-template-columns: 1fr;
    }

    .fine-actions {
      justify-content: center;
    }
  }
}

@media (max-width: 480px) {
  .fine-dialog-premium .fine-details-card,
  .payment-dialog-premium .payment-card {
    margin: 20px;
  }

  .tabs-premium .q-tabs__content {
    flex-wrap: wrap;
  }

  .stats-preview {
    flex-direction: column;
    gap: 8px;

    .stat-divider {
      display: none;
    }
  }
}
</style>
