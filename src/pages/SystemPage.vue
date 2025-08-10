<template>
  <q-page class="system-page">
    <!-- Header Section -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">
            <q-icon name="settings_system_daydream" class="title-icon" />
            Sistema
          </h1>
          <p class="page-subtitle">Configurações e monitoramento</p>
        </div>
      </div>
    </div>

    <!-- System Status Cards -->
    <div class="status-section">
      <div class="status-grid">
        <q-card class="status-card">
          <q-card-section>
            <div class="status-content">
              <q-icon name="check_circle" class="status-icon online" />
              <div class="status-info">
                <div class="status-value">Online</div>
                <div class="status-label">Status</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="status-card">
          <q-card-section>
            <div class="status-content">
              <q-icon name="storage" class="status-icon database" />
              <div class="status-info">
                <div class="status-value">85%</div>
                <div class="status-label">Uso do Banco</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="status-card">
          <q-card-section>
            <div class="status-content">
              <q-icon name="memory" class="status-icon memory" />
              <div class="status-info">
                <div class="status-value">67%</div>
                <div class="status-label">Memória RAM</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="status-card">
          <q-card-section>
            <div class="status-content">
              <q-icon name="update" class="status-icon updates" />
              <div class="status-info">
                <div class="status-value">v2.1.0</div>
                <div class="status-label">Versão Sistema</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Configuration Sections -->
    <div class="config-section">
      <q-card class="config-card">
        <q-card-section>
          <h3 class="section-title">
            <q-icon name="tune" />
            Configurações Gerais
          </h3>

          <div class="config-grid">
            <q-input
              v-model="systemConfig.appName"
              label="Nome da Aplicação"
              outlined
              dense
              class="config-input"
            />

            <q-input
              v-model="systemConfig.maxLoans"
              label="Máximo de Empréstimos por Usuário"
              type="number"
              outlined
              dense
              class="config-input"
            />

            <q-input
              v-model="systemConfig.loanDays"
              label="Dias de Empréstimo Padrão"
              type="number"
              outlined
              dense
              class="config-input"
            />

            <q-input
              v-model="systemConfig.finePerDay"
              label="Multa por Dia (R$)"
              type="number"
              step="0.01"
              outlined
              dense
              class="config-input"
            />
          </div>

          <div class="config-actions">
            <q-btn
              color="primary"
              label="Salvar Configurações"
              @click="saveConfig"
              no-caps
              class="save-btn"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Maintenance Section -->
    <div class="maintenance-section">
      <q-card class="maintenance-card">
        <q-card-section>
          <h3 class="section-title">
            <q-icon name="build" />
            Manutenção do Sistema
          </h3>

          <div class="maintenance-grid">
            <q-btn
              color="orange"
              icon="cleaning_services"
              label="Limpar Cache"
              @click="clearCache"
              no-caps
              class="maintenance-btn"
            />

            <q-btn
              color="blue"
              icon="backup"
              label="Backup Manual"
              @click="performBackup"
              no-caps
              class="maintenance-btn"
            />

            <q-btn
              color="purple"
              icon="sync"
              label="Sincronizar Dados"
              @click="syncData"
              no-caps
              class="maintenance-btn"
            />

            <q-btn
              color="teal"
              icon="analytics"
              label="Gerar Relatório Sistema"
              @click="generateReport"
              no-caps
              class="maintenance-btn"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- System Logs Preview -->
    <div class="logs-section">
      <q-card class="logs-card">
        <q-card-section>
          <div class="logs-header">
            <h3 class="section-title">
              <q-icon name="terminal" />
              Logs Recentes do Sistema
            </h3>

            <q-btn
              flat
              icon="open_in_new"
              label="Ver Todos"
              @click="$router.push('/audit')"
              no-caps
              class="view-all-btn"
            />
          </div>

          <div class="logs-content">
            <div v-for="log in recentLogs" :key="log.id" class="log-entry">
              <q-chip
                :color="getLogColor(log.level)"
                text-color="white"
                size="sm"
                :icon="getLogIcon(log.level)"
              >
                {{ log.level }}
              </q-chip>

              <span class="log-time">{{ formatTime(log.timestamp) }}</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

// Estados reativos
const systemConfig = ref({
  appName: 'Sistema de Biblioteca',
  maxLoans: 3,
  loanDays: 14,
  finePerDay: 2.00
})

const recentLogs = ref([])

// Funções
function getLogColor(level) {
  switch (level) {
    case 'INFO': return 'blue'
    case 'WARNING': return 'orange'
    case 'ERROR': return 'red'
    case 'SUCCESS': return 'green'
    default: return 'grey'
  }
}

function getLogIcon(level) {
  switch (level) {
    case 'INFO': return 'info'
    case 'WARNING': return 'warning'
    case 'ERROR': return 'error'
    case 'SUCCESS': return 'check_circle'
    default: return 'help'
  }
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('pt-BR')
}

async function saveConfig() {
  $q.notify({
    type: 'positive',
    message: 'Configurações salvas com sucesso',
    position: 'top'
  })
}

async function clearCache() {
  $q.notify({
    type: 'positive',
    message: 'Cache limpo com sucesso',
    position: 'top'
  })
}

async function performBackup() {
  $q.notify({
    type: 'positive',
    message: 'Backup iniciado com sucesso',
    position: 'top'
  })
}

async function syncData() {
  $q.notify({
    type: 'positive',
    message: 'Sincronização iniciada',
    position: 'top'
  })
}

async function generateReport() {
  $q.notify({
    type: 'positive',
    message: 'Gerando relatório do sistema...',
    position: 'top'
  })
}

// Carregar dados mockados
function loadRecentLogs() {
  recentLogs.value = [
    {
      id: 1,
      level: 'INFO',
      timestamp: new Date(),
      message: 'Sistema inicializado com sucesso'
    },
    {
      id: 2,
      level: 'SUCCESS',
      timestamp: new Date(Date.now() - 300000),
      message: 'Backup automático concluído'
    },
    {
      id: 3,
      level: 'WARNING',
      timestamp: new Date(Date.now() - 600000),
      message: 'Uso de memória acima de 80%'
    },
    {
      id: 4,
      level: 'INFO',
      timestamp: new Date(Date.now() - 900000),
      message: 'Novo usuário registrado no sistema'
    },
    {
      id: 5,
      level: 'ERROR',
      timestamp: new Date(Date.now() - 1200000),
      message: 'Falha na conexão com serviço externo'
    }
  ]
}

onMounted(() => {
  loadRecentLogs()
})
</script>

<style lang="scss" scoped>
$primary-color: #1976d2;
$admin-color: #d32f2f;
$success-color: #4caf50;
$warning-color: #ff9800;
$error-color: #f44336;

.system-page {
  padding: 24px;
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
  min-height: 100vh;

  @media (max-width: 768px) {
    padding: 16px;
  }
}

.page-header {
  margin-bottom: 32px;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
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
    }

    .page-subtitle {
      font-size: 1.1rem;
      color: rgba(0, 0, 0, 0.7);
      margin: 0;
      font-weight: 400;
    }
  }
}

.status-section {
  margin-bottom: 32px;

  .status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
  }

  .status-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    }

    .status-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 4px 0;

      .status-icon {
        font-size: 3rem;
        border-radius: 12px;
        padding: 12px;

        &.online {
          background: linear-gradient(135deg, $success-color, #66bb6a);
          color: white;
        }

        &.database {
          background: linear-gradient(135deg, $primary-color, #42a5f5);
          color: white;
        }

        &.memory {
          background: linear-gradient(135deg, $warning-color, #ffb74d);
          color: white;
        }

        &.updates {
          background: linear-gradient(135deg, #9c27b0, #ba68c8);
          color: white;
        }
      }

      .status-info {
        flex: 1;

        .status-value {
          font-size: 2.2rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1;
        }

        .status-label {
          font-size: 0.9rem;
          color: rgba(0, 0, 0, 0.6);
          font-weight: 500;
          margin-top: 4px;
        }
      }
    }
  }
}

.config-section, .maintenance-section, .logs-section {
  margin-bottom: 32px;

  .config-card, .maintenance-card, .logs-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  .section-title {
    font-size: 1.3rem;
    font-weight: 600;
    color: $primary-color;
    margin: 0 0 24px 0;
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;

  .config-input {
    :deep(.q-field__control) {
      border-radius: 12px;
    }
  }
}

.config-actions {
  display: flex;
  justify-content: flex-end;

  .save-btn {
    font-weight: 600;
    border-radius: 12px;
    padding: 12px 24px;
  }
}

.maintenance-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;

  .maintenance-btn {
    font-weight: 600;
    border-radius: 12px;
    padding: 16px;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }
  }
}

.logs-section {
  .logs-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .view-all-btn {
      color: $primary-color;
      font-weight: 600;
    }
  }

  .logs-content {
    .log-entry {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .log-time {
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.6);
        min-width: 80px;
      }

      .log-message {
        flex: 1;
        font-size: 0.9rem;
        color: rgba(0, 0, 0, 0.8);
      }
    }
  }
}

// Modo escuro
body.body--dark {
  .system-page {
    background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%);
  }

  .page-header .header-info {
    .page-title {
      color: #e57373;
    }

    .page-subtitle {
      color: rgba(255, 255, 255, 0.7);
    }
  }

  .status-card, .config-card, .maintenance-card, .logs-card {
    background: #2a2a2a;
    border-color: rgba(255, 255, 255, 0.1);

    .status-info, .section-title {
      .status-value {
        color: #ffffff;
      }

      .status-label {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }

  .section-title {
    color: #64b5f6;
  }

  .logs-content .log-entry {
    border-bottom-color: rgba(255, 255, 255, 0.1);

    .log-time, .log-message {
      color: rgba(255, 255, 255, 0.8);
    }
  }
}
</style>
