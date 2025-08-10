<template>
  <q-page class="audit-page">
    <!-- Header Section -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">
            <q-icon name="security" class="title-icon" />
            Auditoria do Sistema
          </h1>
          <p class="page-subtitle">Monitore atividades e logs de segurança do sistema</p>
        </div>

        <div class="header-actions">
          <q-btn
            color="primary"
            icon="download"
            label="Exportar Logs"
            @click="exportLogs"
            class="action-btn"
            no-caps
          />
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-section">
      <div class="stats-grid">
        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="history" class="stat-icon total" />
              <div class="stat-info">
                <div class="stat-value">{{ totalLogs }}</div>
                <div class="stat-label">Total de Logs</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="today" class="stat-icon today" />
              <div class="stat-info">
                <div class="stat-value">{{ todayLogs }}</div>
                <div class="stat-label">Logs de Hoje</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="warning" class="stat-icon warnings" />
              <div class="stat-info">
                <div class="stat-value">{{ warningLogs }}</div>
                <div class="stat-label">Avisos</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="error" class="stat-icon errors" />
              <div class="stat-info">
                <div class="stat-value">{{ errorLogs }}</div>
                <div class="stat-label">Erros</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="filters-section">
      <q-card class="filters-card">
        <q-card-section>
          <div class="filters-content">
            <div class="search-area">
              <q-input
                v-model="searchQuery"
                placeholder="Pesquisar logs por ação, usuário ou IP..."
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

            <div class="filter-controls">
              <q-select
                v-model="actionFilter"
                :options="actionOptions"
                label="Ação"
                outlined
                dense
                clearable
                class="filter-select"
              />

              <q-select
                v-model="levelFilter"
                :options="levelOptions"
                label="Nível"
                outlined
                dense
                clearable
                class="filter-select"
              />

              <q-input
                v-model="dateFilter"
                type="date"
                label="Data"
                outlined
                dense
                clearable
                class="filter-select"
              />

              <q-btn
                flat
                icon="refresh"
                @click="refreshLogs"
                class="refresh-btn"
                size="md"
              >
                <q-tooltip>Atualizar logs</q-tooltip>
              </q-btn>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Audit Logs Table -->
    <div class="table-section">
      <q-card class="table-card">
        <q-card-section>
          <q-table
            :rows="filteredLogs"
            :columns="columns"
            row-key="id"
            :loading="loading"
            :pagination="pagination"
            class="audit-table"
            flat
            bordered
          >
            <template v-slot:body-cell-level="props">
              <q-td :props="props">
                <q-chip
                  :color="getLevelColor(props.row.level)"
                  text-color="white"
                  size="sm"
                  :icon="getLevelIcon(props.row.level)"
                >
                  {{ props.row.level }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-user="props">
              <q-td :props="props">
                <div class="user-info">
                  <div class="user-name">{{ props.row.user_name || 'Sistema' }}</div>
                  <div class="user-email">{{ props.row.user_email || 'N/A' }}</div>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-action="props">
              <q-td :props="props">
                <div class="action-info">
                  <div class="action-type">{{ props.row.action }}</div>
                  <div class="action-resource">{{ props.row.resource }}</div>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-ip="props">
              <q-td :props="props">
                <q-chip
                  size="sm"
                  outline
                  color="grey-8"
                  :label="props.row.ip_address"
                  icon="router"
                />
              </q-td>
            </template>

            <template v-slot:body-cell-timestamp="props">
              <q-td :props="props">
                <div class="timestamp-info">
                  <div class="date">{{ formatDate(props.row.created_at) }}</div>
                  <div class="time">{{ formatTime(props.row.created_at) }}</div>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-actions="props">
              <q-td :props="props">
                <div class="action-buttons">
                  <q-btn
                    flat
                    round
                    icon="visibility"
                    size="sm"
                    @click="viewLogDetails(props.row)"
                    class="view-btn"
                  >
                    <q-tooltip>Ver detalhes</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    round
                    icon="content_copy"
                    size="sm"
                    @click="copyLogData(props.row)"
                    class="copy-btn"
                  >
                    <q-tooltip>Copiar dados</q-tooltip>
                  </q-btn>
                </div>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </div>

    <!-- Log Details Dialog -->
    <q-dialog
      v-model="showLogDialog"
      persistent
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card class="log-dialog">
        <q-card-section class="dialog-header">
          <div class="header-content">
            <div class="header-info">
              <h3 class="dialog-title">
                <q-icon name="visibility" class="title-icon" />
                Detalhes do Log de Auditoria
              </h3>
              <p class="dialog-subtitle">
                Informações completas sobre a ação registrada
              </p>
            </div>

            <q-btn
              flat
              round
              icon="close"
              @click="closeLogDialog"
              class="close-btn"
            />
          </div>
        </q-card-section>

        <q-card-section class="dialog-content" v-if="selectedLog">
          <div class="log-details">
            <!-- Log Overview -->
            <div class="detail-section">
              <h4 class="section-title">
                <q-icon name="info" />
                Visão Geral
              </h4>

              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">ID do Log:</span>
                  <span class="value">{{ selectedLog.id }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Nível:</span>
                  <q-chip
                    :color="getLevelColor(selectedLog.level)"
                    text-color="white"
                    size="sm"
                    :icon="getLevelIcon(selectedLog.level)"
                  >
                    {{ selectedLog.level }}
                  </q-chip>
                </div>
                <div class="detail-item">
                  <span class="label">Ação:</span>
                  <span class="value">{{ selectedLog.action }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Recurso:</span>
                  <span class="value">{{ selectedLog.resource }}</span>
                </div>
              </div>
            </div>

            <!-- User Information -->
            <div class="detail-section">
              <h4 class="section-title">
                <q-icon name="person" />
                Informações do Usuário
              </h4>

              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">Nome:</span>
                  <span class="value">{{ selectedLog.user_name || 'Sistema' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Email:</span>
                  <span class="value">{{ selectedLog.user_email || 'N/A' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">IP:</span>
                  <span class="value">{{ selectedLog.ip_address }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">User Agent:</span>
                  <span class="value">{{ selectedLog.user_agent || 'N/A' }}</span>
                </div>
              </div>
            </div>

            <!-- Technical Details -->
            <div class="detail-section">
              <h4 class="section-title">
                <q-icon name="code" />
                Detalhes Técnicos
              </h4>

              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">Timestamp:</span>
                  <span class="value">{{ formatFullTimestamp(selectedLog.created_at) }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Sessão ID:</span>
                  <span class="value">{{ selectedLog.session_id || 'N/A' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Request ID:</span>
                  <span class="value">{{ selectedLog.request_id || 'N/A' }}</span>
                </div>
              </div>
            </div>

            <!-- Additional Data -->
            <div class="detail-section" v-if="selectedLog.additional_data">
              <h4 class="section-title">
                <q-icon name="data_object" />
                Dados Adicionais
              </h4>

              <q-card class="data-card">
                <q-card-section>
                  <pre class="data-content">{{ formatJsonData(selectedLog.additional_data) }}</pre>
                </q-card-section>
              </q-card>
            </div>

            <!-- Description -->
            <div class="detail-section">
              <h4 class="section-title">
                <q-icon name="description" />
                Descrição
              </h4>

              <div class="description-content">
                {{ selectedLog.description || 'Nenhuma descrição disponível.' }}
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions class="dialog-actions">
          <q-btn
            flat
            label="Copiar Dados"
            icon="content_copy"
            @click="copyLogData(selectedLog)"
            class="copy-btn"
          />
          <q-btn
            flat
            label="Fechar"
            @click="closeLogDialog"
            class="close-btn"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import DatabaseService from 'src/services/database'

const $q = useQuasar()

// Estados reativos
const loading = ref(false)
const auditLogs = ref([])
const searchQuery = ref('')
const actionFilter = ref(null)
const levelFilter = ref(null)
const dateFilter = ref('')
const showLogDialog = ref(false)
const selectedLog = ref(null)

// Estatísticas
const totalLogs = ref(0)
const todayLogs = ref(0)
const warningLogs = ref(0)
const errorLogs = ref(0)

// Opções de filtro
const actionOptions = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'LOGIN',
  'LOGOUT',
  'ACCESS',
  'EXPORT',
  'IMPORT'
]

const levelOptions = [
  'INFO',
  'WARNING',
  'ERROR',
  'CRITICAL'
]

// Configuração da tabela
const pagination = ref({
  sortBy: 'created_at',
  descending: true,
  page: 1,
  rowsPerPage: 20
})

const columns = [
  {
    name: 'level',
    label: 'Nível',
    field: 'level',
    align: 'center',
    sortable: true
  },
  {
    name: 'timestamp',
    label: 'Data/Hora',
    field: 'created_at',
    align: 'center',
    sortable: true
  },
  {
    name: 'user',
    label: 'Usuário',
    field: 'user_name',
    align: 'left',
    sortable: true
  },
  {
    name: 'action',
    label: 'Ação',
    field: 'action',
    align: 'left',
    sortable: true
  },
  {
    name: 'ip',
    label: 'IP',
    field: 'ip_address',
    align: 'center',
    sortable: true
  },
  {
    name: 'actions',
    label: 'Ações',
    field: 'actions',
    align: 'center'
  }
]

// Logs filtrados
const filteredLogs = computed(() => {
  let logs = auditLogs.value

  // Filtro por busca
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    logs = logs.filter(log =>
      log.action?.toLowerCase().includes(query) ||
      log.user_name?.toLowerCase().includes(query) ||
      log.user_email?.toLowerCase().includes(query) ||
      log.ip_address?.toLowerCase().includes(query) ||
      log.description?.toLowerCase().includes(query)
    )
  }

  // Filtro por ação
  if (actionFilter.value) {
    logs = logs.filter(log => log.action === actionFilter.value)
  }

  // Filtro por nível
  if (levelFilter.value) {
    logs = logs.filter(log => log.level === levelFilter.value)
  }

  // Filtro por data
  if (dateFilter.value) {
    logs = logs.filter(log => {
      const logDate = new Date(log.created_at).toISOString().split('T')[0]
      return logDate === dateFilter.value
    })
  }

  return logs
})

// Funções de utilidade
function getLevelColor(level) {
  switch (level) {
    case 'INFO': return 'blue'
    case 'WARNING': return 'orange'
    case 'ERROR': return 'red'
    case 'CRITICAL': return 'purple'
    default: return 'grey'
  }
}

function getLevelIcon(level) {
  switch (level) {
    case 'INFO': return 'info'
    case 'WARNING': return 'warning'
    case 'ERROR': return 'error'
    case 'CRITICAL': return 'report_problem'
    default: return 'help'
  }
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('pt-BR')
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('pt-BR')
}

function formatFullTimestamp(timestamp) {
  return new Date(timestamp).toLocaleString('pt-BR')
}

function formatJsonData(data) {
  try {
    if (typeof data === 'string') {
      return JSON.stringify(JSON.parse(data), null, 2)
    }
    return JSON.stringify(data, null, 2)
  } catch {
    return data?.toString() || 'Dados inválidos'
  }
}

// Ações da tabela
function viewLogDetails(log) {
  selectedLog.value = log
  showLogDialog.value = true
}

function closeLogDialog() {
  showLogDialog.value = false
  selectedLog.value = null
}

function copyLogData(log) {
  const data = {
    id: log.id,
    level: log.level,
    action: log.action,
    resource: log.resource,
    user: {
      name: log.user_name,
      email: log.user_email
    },
    ip_address: log.ip_address,
    timestamp: log.created_at,
    description: log.description,
    additional_data: log.additional_data
  }

  navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => {
    $q.notify({
      type: 'positive',
      message: 'Dados do log copiados para a área de transferência',
      position: 'top'
    })
  }).catch(() => {
    $q.notify({
      type: 'negative',
      message: 'Erro ao copiar dados',
      position: 'top'
    })
  })
}

// Carregar dados de auditoria
async function loadAuditLogs() {
  loading.value = true
  try {
    // Buscar logs reais do banco de dados
    const filters = {
      search: searchQuery.value,
      action: actionFilter.value,
      table: levelFilter.value,
      startDate: dateFilter.value ? new Date(dateFilter.value).toISOString() : null,
      limit: 100
    }

    const result = await DatabaseService.getAuditLogs(filters)

    if (result.success) {
      auditLogs.value = result.data
      await updateStatistics()

      $q.notify({
        type: 'positive',
        message: `${result.data.length} logs de auditoria carregados`,
        position: 'top'
      })
    } else {
      throw new Error(result.error)
    }
  } catch (error) {
    console.error('Erro ao carregar logs de auditoria:', error)

    // Fallback para dados mockados em caso de erro
    console.log('Usando dados mockados como fallback...')
    const mockLogs = generateMockAuditLogs()
    auditLogs.value = mockLogs
    updateStatistics()

    $q.notify({
      type: 'warning',
      message: 'Dados de auditoria simulados (servidor indisponível)',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

// Atualizar estatísticas
async function updateStatistics() {
  try {
    // Tentar obter estatísticas reais do banco
    const result = await DatabaseService.getAuditStats()

    if (result.success) {
      totalLogs.value = result.data.totalLogs
      todayLogs.value = result.data.todayLogs
      warningLogs.value = result.data.warningLogs
      errorLogs.value = result.data.errorLogs
    } else {
      // Fallback para cálculo local
      updateStatisticsFromLocal()
    }
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    // Fallback para cálculo local
    updateStatisticsFromLocal()
  }
}

function updateStatisticsFromLocal() {
  totalLogs.value = auditLogs.value.length

  const today = new Date().toISOString().split('T')[0]
  todayLogs.value = auditLogs.value.filter(log =>
    new Date(log.created_at).toISOString().split('T')[0] === today
  ).length

  warningLogs.value = auditLogs.value.filter(log =>
    log.level === 'WARNING'
  ).length

  errorLogs.value = auditLogs.value.filter(log =>
    ['ERROR', 'CRITICAL'].includes(log.level)
  ).length
}

// Gerar dados mockados
function generateMockAuditLogs() {
  const logs = []
  const users = [
    { name: 'Admin Sistema', email: 'admin@biblioteca.com' },
    { name: 'João Silva', email: 'joao.silva@email.com' },
    { name: 'Maria Santos', email: 'maria.santos@email.com' },
    { name: 'Sistema', email: null }
  ]

  const actions = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ACCESS', 'EXPORT']
  const levels = ['INFO', 'WARNING', 'ERROR', 'CRITICAL']
  const resources = ['usuarios', 'livros', 'emprestimos', 'reservas', 'sistema']
  const ips = ['192.168.1.1', '10.0.0.5', '172.16.0.10', '127.0.0.1']

  for (let i = 1; i <= 150; i++) {
    const user = users[Math.floor(Math.random() * users.length)]
    const action = actions[Math.floor(Math.random() * actions.length)]
    const level = levels[Math.floor(Math.random() * levels.length)]
    const resource = resources[Math.floor(Math.random() * resources.length)]
    const ip = ips[Math.floor(Math.random() * ips.length)]

    // Data aleatória nos últimos 30 dias
    const date = new Date()
    date.setDate(date.getDate() - Math.floor(Math.random() * 30))

    logs.push({
      id: i,
      level,
      action,
      resource,
      user_name: user.name,
      user_email: user.email,
      ip_address: ip,
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      session_id: `sess_${Math.random().toString(36).substr(2, 16)}`,
      request_id: `req_${Math.random().toString(36).substr(2, 12)}`,
      description: generateLogDescription(action, resource, user.name),
      additional_data: generateAdditionalData(action, resource),
      created_at: date.toISOString()
    })
  }

  return logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

function generateLogDescription(action, resource, userName) {
  const descriptions = {
    CREATE: `${userName} criou um novo registro em ${resource}`,
    UPDATE: `${userName} atualizou um registro em ${resource}`,
    DELETE: `${userName} excluiu um registro de ${resource}`,
    LOGIN: `${userName} fez login no sistema`,
    LOGOUT: `${userName} fez logout do sistema`,
    ACCESS: `${userName} acessou ${resource}`,
    EXPORT: `${userName} exportou dados de ${resource}`
  }
  return descriptions[action] || `Ação ${action} executada por ${userName}`
}

function generateAdditionalData(action, resource) {
  const baseData = {
    resource,
    timestamp: new Date().toISOString(),
    source: 'web_application'
  }

  switch (action) {
    case 'CREATE':
      return { ...baseData, record_id: Math.floor(Math.random() * 1000) }
    case 'UPDATE':
      return { ...baseData, record_id: Math.floor(Math.random() * 1000), fields_changed: ['nome', 'email'] }
    case 'DELETE':
      return { ...baseData, record_id: Math.floor(Math.random() * 1000), cascade: false }
    case 'LOGIN':
      return { ...baseData, login_method: 'email_password', two_factor: false }
    case 'EXPORT':
      return { ...baseData, format: 'CSV', record_count: Math.floor(Math.random() * 500) }
    default:
      return baseData
  }
}

// Exportar logs
async function exportLogs() {
  try {
    const csvContent = generateCSV(filteredLogs.value)
    downloadCSV(csvContent, 'audit_logs.csv')

    $q.notify({
      type: 'positive',
      message: 'Logs exportados com sucesso',
      position: 'top'
    })
  } catch (error) {
    console.error('Erro ao exportar logs:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao exportar logs',
      position: 'top'
    })
  }
}

function generateCSV(logs) {
  const headers = ['ID', 'Nível', 'Data/Hora', 'Usuário', 'Email', 'Ação', 'Recurso', 'IP', 'Descrição']
  const rows = logs.map(log => [
    log.id,
    log.level,
    formatFullTimestamp(log.created_at),
    log.user_name || 'Sistema',
    log.user_email || 'N/A',
    log.action,
    log.resource,
    log.ip_address,
    log.description
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  return csvContent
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

// Atualizar logs
function refreshLogs() {
  loadAuditLogs()
}

// Carregar dados ao montar
onMounted(() => {
  loadAuditLogs()
})
</script>

<style lang="scss" scoped>
// Variáveis de cores
$primary-color: #1976d2;
$secondary-color: #42a5f5;
$admin-color: #d32f2f;
$accent-color: #00bcd4;
$warning-color: #ff9800;
$error-color: #f44336;
$success-color: #4caf50;

// Layout principal
.audit-page {
  padding: 24px;
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
  min-height: 100vh;

  @media (max-width: 768px) {
    padding: 16px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }
}

// Header da página
.page-header {
  margin-bottom: 32px;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;

    @media (max-width: 768px) {
      flex-direction: column;
      align-items: flex-start;
      gap: 20px;
    }
  }

  .header-info {
    flex: 1;

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: $admin-color;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 16px;

      .title-icon {
        font-size: 2.5rem;
        filter: drop-shadow(0 2px 4px rgba(211, 47, 47, 0.3));
      }

      @media (max-width: 768px) {
        font-size: 2.2rem;

        .title-icon {
          font-size: 2.2rem;
        }
      }

      @media (max-width: 480px) {
        font-size: 1.8rem;

        .title-icon {
          font-size: 1.8rem;
        }
      }
    }

    .page-subtitle {
      font-size: 1.1rem;
      color: rgba(0, 0, 0, 0.7);
      margin: 0;
      font-weight: 400;

      @media (max-width: 768px) {
        font-size: 1rem;
      }
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;
    align-items: center;

    .action-btn {
      font-weight: 600;
      border-radius: 12px;
      padding: 12px 24px;
      box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(25, 118, 210, 0.4);
      }

      @media (max-width: 480px) {
        padding: 10px 16px;
        font-size: 0.875rem;
      }
    }
  }
}

// Seção de estatísticas
.stats-section {
  margin-bottom: 32px;

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;

    @media (max-width: 768px) {
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
      gap: 12px;
    }
  }

  .stat-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    overflow: hidden;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 4px 0;

      .stat-icon {
        font-size: 3rem;
        border-radius: 12px;
        padding: 12px;

        &.total {
          background: linear-gradient(135deg, $primary-color, $secondary-color);
          color: white;
        }

        &.today {
          background: linear-gradient(135deg, $success-color, #66bb6a);
          color: white;
        }

        &.warnings {
          background: linear-gradient(135deg, $warning-color, #ffb74d);
          color: white;
        }

        &.errors {
          background: linear-gradient(135deg, $error-color, #e57373);
          color: white;
        }
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 2.2rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1;

          @media (max-width: 768px) {
            font-size: 1.8rem;
          }
        }

        .stat-label {
          font-size: 0.9rem;
          color: rgba(0, 0, 0, 0.6);
          font-weight: 500;
          margin-top: 4px;
        }
      }
    }
  }
}

// Seção de filtros
.filters-section {
  margin-bottom: 24px;

  .filters-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

    .filters-content {
      display: flex;
      flex-direction: column;
      gap: 20px;

      .search-area {
        .search-input {
          :deep(.q-field__control) {
            border-radius: 12px;
          }
        }
      }

      .filter-controls {
        display: flex;
        gap: 16px;
        align-items: center;
        flex-wrap: wrap;

        @media (max-width: 768px) {
          gap: 12px;
        }

        .filter-select {
          min-width: 150px;

          :deep(.q-field__control) {
            border-radius: 12px;
          }

          @media (max-width: 768px) {
            min-width: 120px;
          }

          @media (max-width: 480px) {
            flex: 1;
            min-width: auto;
          }
        }

        .refresh-btn {
          border-radius: 12px;
          width: 44px;
          height: 44px;
          transition: all 0.3s ease;

          &:hover {
            background-color: rgba(25, 118, 210, 0.1);
            transform: rotate(180deg);
          }
        }
      }
    }
  }
}

// Seção da tabela
.table-section {
  .table-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    overflow: hidden;

    .audit-table {
      :deep(.q-table__top) {
        padding: 16px 20px;
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      }

      :deep(.q-table thead th) {
        background: #f8f9fa;
        font-weight: 600;
        font-size: 0.875rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        padding: 16px 12px;
        border-bottom: 2px solid #e0e0e0;
      }

      :deep(.q-table tbody td) {
        padding: 12px;
        border-bottom: 1px solid #f0f0f0;
        vertical-align: middle;
      }

      :deep(.q-table tbody tr:hover) {
        background-color: rgba(25, 118, 210, 0.05);
      }

      .user-info {
        .user-name {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .user-email {
          font-size: 0.8rem;
          color: rgba(0, 0, 0, 0.6);
        }
      }

      .action-info {
        .action-type {
          font-weight: 600;
          color: $primary-color;
          margin-bottom: 4px;
        }

        .action-resource {
          font-size: 0.8rem;
          color: rgba(0, 0, 0, 0.6);
          font-style: italic;
        }
      }

      .timestamp-info {
        text-align: center;

        .date {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .time {
          font-size: 0.8rem;
          color: rgba(0, 0, 0, 0.6);
        }
      }

      .action-buttons {
        display: flex;
        gap: 4px;
        justify-content: center;

        .view-btn {
          color: $primary-color;
          transition: all 0.2s ease;

          &:hover {
            background-color: rgba(25, 118, 210, 0.1);
            transform: scale(1.1);
          }
        }

        .copy-btn {
          color: $success-color;
          transition: all 0.2s ease;

          &:hover {
            background-color: rgba(76, 175, 80, 0.1);
            transform: scale(1.1);
          }
        }
      }
    }
  }
}

// Dialog de detalhes do log
.log-dialog {
  .dialog-header {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-bottom: 1px solid #e0e0e0;

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-info {
        .dialog-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: $admin-color;
          margin: 0 0 8px 0;
          display: flex;
          align-items: center;
          gap: 12px;

          .title-icon {
            font-size: 1.5rem;
          }
        }

        .dialog-subtitle {
          font-size: 0.9rem;
          color: rgba(0, 0, 0, 0.7);
          margin: 0;
        }
      }

      .close-btn {
        transition: all 0.2s ease;

        &:hover {
          background-color: rgba(244, 67, 54, 0.1);
          transform: scale(1.1);
        }
      }
    }
  }

  .dialog-content {
    max-height: 70vh;
    overflow: auto;

    .log-details {
      .detail-section {
        margin-bottom: 32px;

        &:last-child {
          margin-bottom: 0;
        }

        .section-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: $primary-color;
          margin: 0 0 16px 0;
          display: flex;
          align-items: center;
          gap: 8px;
          padding-bottom: 8px;
          border-bottom: 2px solid rgba(25, 118, 210, 0.1);
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 16px;

          @media (max-width: 768px) {
            grid-template-columns: 1fr;
          }

          .detail-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            background: rgba(25, 118, 210, 0.03);
            border-radius: 8px;
            border-left: 4px solid $primary-color;

            .label {
              font-weight: 600;
              color: #1a1a1a;
              margin-right: 12px;
            }

            .value {
              color: rgba(0, 0, 0, 0.8);
              text-align: right;
              word-break: break-all;
            }
          }
        }

        .data-card {
          border-radius: 12px;
          border: 1px solid rgba(0, 0, 0, 0.1);

          .data-content {
            background: #f8f9fa;
            color: #1a1a1a;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 0.8rem;
            line-height: 1.5;
            margin: 0;
            padding: 16px;
            border-radius: 8px;
            overflow: auto;
            max-height: 300px;
          }
        }

        .description-content {
          background: rgba(25, 118, 210, 0.03);
          padding: 16px;
          border-radius: 12px;
          border-left: 4px solid $primary-color;
          font-size: 0.95rem;
          line-height: 1.6;
          color: rgba(0, 0, 0, 0.8);
        }
      }
    }
  }

  .dialog-actions {
    background: #f8f9fa;
    border-top: 1px solid #e0e0e0;
    padding: 16px 24px;

    .copy-btn {
      color: $success-color;
      font-weight: 600;

      &:hover {
        background-color: rgba(76, 175, 80, 0.1);
      }
    }

    .close-btn {
      color: rgba(0, 0, 0, 0.6);
      font-weight: 600;

      &:hover {
        background-color: rgba(0, 0, 0, 0.05);
      }
    }
  }
}

// Modo escuro
body.body--dark {
  .audit-page {
    background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%);
  }

  .page-header .header-info .page-title {
    color: #e57373;
  }

  .page-header .header-info .page-subtitle {
    color: rgba(255, 255, 255, 0.7);
  }

  .stat-card {
    background: #2a2a2a;
    border-color: rgba(255, 255, 255, 0.1);

    .stat-content .stat-info {
      .stat-value {
        color: #ffffff;
      }

      .stat-label {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }

  .filters-card {
    background: #2a2a2a;
    border-color: rgba(255, 255, 255, 0.1);
  }

  .table-card {
    background: #2a2a2a;
    border-color: rgba(255, 255, 255, 0.1);

    .audit-table {
      :deep(.q-table__top) {
        background: linear-gradient(135deg, #2a2a2a 0%, #1e1e1e 100%);
      }

      :deep(.q-table thead th) {
        background: #1e1e1e;
        color: #ffffff;
        border-bottom-color: rgba(255, 255, 255, 0.1);
      }

      :deep(.q-table tbody td) {
        border-bottom-color: rgba(255, 255, 255, 0.05);
        color: #ffffff;
      }

      :deep(.q-table tbody tr:hover) {
        background-color: rgba(255, 255, 255, 0.05);
      }

      .user-info .user-name {
        color: #ffffff;
      }

      .action-info .action-type {
        color: #64b5f6;
      }

      .timestamp-info .date {
        color: #ffffff;
      }
    }
  }

  .log-dialog {
    background: #2a2a2a;

    .dialog-header {
      background: linear-gradient(135deg, #2a2a2a 0%, #1e1e1e 100%);
      border-bottom-color: rgba(255, 255, 255, 0.1);

      .dialog-title {
        color: #e57373;
      }

      .dialog-subtitle {
        color: rgba(255, 255, 255, 0.7);
      }
    }

    .log-details .detail-section {
      .section-title {
        color: #64b5f6;
        border-bottom-color: rgba(100, 181, 246, 0.2);
      }

      .detail-grid .detail-item {
        background: rgba(100, 181, 246, 0.05);
        border-left-color: #64b5f6;

        .label {
          color: #ffffff;
        }

        .value {
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .data-card .data-content {
        background: #1e1e1e;
        color: #ffffff;
      }

      .description-content {
        background: rgba(100, 181, 246, 0.05);
        border-left-color: #64b5f6;
        color: rgba(255, 255, 255, 0.8);
      }
    }

    .dialog-actions {
      background: #1e1e1e;
      border-top-color: rgba(255, 255, 255, 0.1);
    }
  }
}

// Animações
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.audit-page {
  animation: fadeIn 0.5s ease-out;
}

// Responsividade aprimorada
@media (max-width: 1200px) {
  .filters-content .filter-controls {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .dialog-content .log-details .detail-section .detail-grid {
    gap: 12px;
  }

  .dialog-content .log-details .detail-section .detail-grid .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    .value {
      text-align: left;
    }
  }
}
</style>
