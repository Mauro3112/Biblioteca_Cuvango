<template>
  <q-page class="users-page">
    <!-- Header Section -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">
            <q-icon name="people" class="title-icon" />
            Gerenciar Usuários
          </h1>
          <p class="page-subtitle">Gerencie usuários, permissões e cadastre bibliotecários</p>
        </div>

        <div class="header-actions">
          <q-btn
            color="primary"
            icon="person_add"
            label="Novo Usuário"
            @click="showCreateUserDialog = true"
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
              <q-icon name="people" class="stat-icon total" />
              <div class="stat-info">
                <div class="stat-value">{{ totalUsers }}</div>
                <div class="stat-label">Total de Usuários</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="menu_book" class="stat-icon readers" />
              <div class="stat-info">
                <div class="stat-value">{{ readersCount }}</div>
                <div class="stat-label">Leitores</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="work" class="stat-icon librarians" />
              <div class="stat-info">
                <div class="stat-value">{{ librariansCount }}</div>
                <div class="stat-label">Bibliotecários</div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <q-card class="stat-card">
          <q-card-section>
            <div class="stat-content">
              <q-icon name="admin_panel_settings" class="stat-icon admins" />
              <div class="stat-info">
                <div class="stat-value">{{ adminsCount }}</div>
                <div class="stat-label">Administradores</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="filters-section">
      <q-card class="filters-card">
        <q-card-section>
          <div class="filters-content">
            <div class="search-area">
              <q-input
                v-model="searchQuery"
                placeholder="Pesquisar usuários por nome, email ou NIF..."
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
                v-model="typeFilter"
                :options="typeOptions"
                label="Tipo"
                outlined
                dense
                clearable
                class="filter-select"
              />

              <q-select
                v-model="statusFilter"
                :options="statusOptions"
                label="Status"
                outlined
                dense
                clearable
                class="filter-select"
              />

              <q-btn
                flat
                icon="refresh"
                @click="refreshUsers"
                class="refresh-btn"
                size="md"
              >
                <q-tooltip>Atualizar lista</q-tooltip>
              </q-btn>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Users Table -->
    <div class="table-section">
      <q-card class="table-card">
        <q-card-section>
          <q-table
            :rows="filteredUsers"
            :columns="columns"
            row-key="id"
            :loading="loading"
            :pagination="pagination"
            class="users-table"
            flat
            bordered
          >
            <template v-slot:body-cell-avatar="props">
              <q-td :props="props">
                <q-avatar size="40px" :class="getAvatarClass(props.row.tipo)">
                  <q-icon :name="getUserIcon(props.row.tipo)" size="20px" />
                </q-avatar>
              </q-td>
            </template>

            <template v-slot:body-cell-name="props">
              <q-td :props="props">
                <div class="user-name">
                  <div class="name">{{ props.row.nome }}</div>
                  <div class="email">{{ props.row.email }}</div>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-tipo="props">
              <q-td :props="props">
                <q-chip
                  :color="getTypeColor(props.row.tipo)"
                  text-color="white"
                  size="sm"
                  :icon="getUserIcon(props.row.tipo)"
                >
                  {{ formatUserType(props.row.tipo) }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-status="props">
              <q-td :props="props">
                <q-chip
                  :color="props.row.ativo ? 'green' : 'red'"
                  text-color="white"
                  size="sm"
                  :icon="props.row.ativo ? 'check_circle' : 'block'"
                >
                  {{ props.row.ativo ? 'Ativo' : 'Inativo' }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-actions="props">
              <q-td :props="props">
                <div class="action-buttons">
                  <q-btn
                    flat
                    round
                    icon="edit"
                    size="sm"
                    @click="editUser(props.row)"
                    class="edit-btn"
                  >
                    <q-tooltip>Editar usuário</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    round
                    :icon="props.row.ativo ? 'block' : 'check_circle'"
                    size="sm"
                    @click="toggleUserStatus(props.row)"
                    :class="props.row.ativo ? 'deactivate-btn' : 'activate-btn'"
                  >
                    <q-tooltip>{{ props.row.ativo ? 'Desativar' : 'Ativar' }} usuário</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    round
                    icon="more_vert"
                    size="sm"
                    class="more-btn"
                  >
                    <q-menu>
                      <q-list>
                        <q-item clickable @click="viewUserDetails(props.row)">
                          <q-item-section avatar>
                            <q-icon name="visibility" />
                          </q-item-section>
                          <q-item-section>Ver detalhes</q-item-section>
                        </q-item>
                        <q-item clickable @click="resetUserPassword(props.row)">
                          <q-item-section avatar>
                            <q-icon name="lock_reset" />
                          </q-item-section>
                          <q-item-section>Redefinir senha</q-item-section>
                        </q-item>
                        <q-separator />
                        <q-item
                          clickable
                          @click="deleteUser(props.row)"
                          v-if="props.row.id !== authStore.userId"
                        >
                          <q-item-section avatar>
                            <q-icon name="delete" color="negative" />
                          </q-item-section>
                          <q-item-section>Excluir usuário</q-item-section>
                        </q-item>
                      </q-list>
                    </q-menu>
                  </q-btn>
                </div>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </div>

    <!-- Create/Edit User Dialog -->
    <q-dialog
      v-model="showCreateUserDialog"
      persistent
      maximized
      transition-show="slide-up"
      transition-hide="slide-down"
    >
      <q-card class="user-dialog">
        <q-card-section class="dialog-header">
          <div class="header-content">
            <div class="header-info">
              <h3 class="dialog-title">
                <q-icon :name="editingUser ? 'edit' : 'person_add'" class="title-icon" />
                {{ editingUser ? 'Editar Usuário' : 'Novo Usuário' }}
              </h3>
              <p class="dialog-subtitle">
                {{ editingUser ? 'Modifique os dados do usuário' : 'Preencha os dados para criar um novo usuário' }}
              </p>
            </div>

            <q-btn
              flat
              round
              icon="close"
              @click="closeUserDialog"
              class="close-btn"
            />
          </div>
        </q-card-section>

        <q-card-section class="dialog-content">
          <q-form @submit="saveUser" class="user-form">
            <div class="form-grid">
              <!-- Informações Básicas -->
              <div class="form-section">
                <h4 class="section-title">
                  <q-icon name="person" />
                  Informações Pessoais
                </h4>

                <div class="form-row">
                  <q-input
                    v-model="userForm.nome"
                    label="Nome Completo *"
                    outlined
                    :rules="[val => !!val || 'Nome é obrigatório']"
                    class="form-input"
                  />
                </div>

                <div class="form-row">
                  <q-input
                    v-model="userForm.email"
                    type="email"
                    label="Email *"
                    outlined
                    :rules="emailRules"
                    class="form-input"
                  />
                </div>

                <div class="form-row">
                  <q-input
                    v-model="userForm.nif"
                    label="NIF *"
                    outlined
                    mask="#########"
                    :rules="nifRules"
                    class="form-input"
                  />
                </div>

                <div class="form-row">
                  <q-input
                    v-model="userForm.telefone"
                    label="Telefone *"
                    outlined
                    :rules="phoneRules"
                    class="form-input"
                  />
                </div>

                <div class="form-row">
                  <q-input
                    v-model="userForm.morada"
                    label="Morada"
                    type="textarea"
                    rows="2"
                    outlined
                    class="form-input"
                  />
                </div>
              </div>

              <!-- Configurações do Sistema -->
              <div class="form-section">
                <h4 class="section-title">
                  <q-icon name="settings" />
                  Configurações do Sistema
                </h4>

                <div class="form-row">
                  <q-select
                    v-model="userForm.tipo"
                    :options="userTypeOptions"
                    label="Tipo de Usuário *"
                    outlined
                    emit-value
                    map-options
                    class="form-input"
                  />
                </div>

                <div class="form-row">
                  <q-toggle
                    v-model="userForm.ativo"
                    label="Usuário ativo"
                    color="primary"
                    class="form-toggle"
                  />
                </div>

                <div v-if="!editingUser" class="form-row">
                  <q-input
                    v-model="userForm.senha"
                    type="password"
                    label="Senha Temporária *"
                    outlined
                    :rules="passwordRules"
                    class="form-input"
                  />
                  <q-banner class="password-info">
                    <template v-slot:avatar>
                      <q-icon name="info" color="blue" />
                    </template>
                    <div>
                      <strong>Importante:</strong> O usuário será criado no sistema de autenticação e poderá fazer login imediatamente.
                      <br>
                      Recomenda-se que altere esta senha no primeiro acesso.
                    </div>
                  </q-banner>
                </div>
              </div>
            </div>
          </q-form>
        </q-card-section>

        <q-card-actions class="dialog-actions">
          <q-btn
            flat
            label="Cancelar"
            @click="closeUserDialog"
            class="cancel-btn"
          />
          <q-btn
            color="primary"
            :label="editingUser ? 'Salvar Alterações' : 'Criar Usuário'"
            @click="saveUser"
            :loading="saving"
            class="save-btn"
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
const users = ref([])
const loading = ref(false)
const saving = ref(false)
const searchQuery = ref('')
const typeFilter = ref(null)
const statusFilter = ref(null)
const showCreateUserDialog = ref(false)
const editingUser = ref(null)

// Form data
const userForm = ref({
  nome: '',
  email: '',
  nif: '',
  telefone: '',
  morada: '',
  tipo: 'Leitor',
  ativo: true,
  senha: ''
})

// Table configuration
const pagination = ref({
  sortBy: 'nome',
  descending: false,
  page: 1,
  rowsPerPage: 10
})

const columns = [
  { name: 'avatar', label: '', field: 'avatar', align: 'center', style: 'width: 60px' },
  { name: 'name', label: 'Nome', field: 'nome', align: 'left', sortable: true },
  { name: 'nif', label: 'NIF', field: 'nif', align: 'left', sortable: true },
  { name: 'telefone', label: 'Telefone', field: 'telefone', align: 'left' },
  { name: 'tipo', label: 'Tipo', field: 'tipo', align: 'center', sortable: true },
  { name: 'status', label: 'Status', field: 'ativo', align: 'center', sortable: true },
  { name: 'criado_em', label: 'Criado em', field: 'criado_em', align: 'center', sortable: true, format: val => new Date(val).toLocaleDateString() },
  { name: 'actions', label: 'Ações', field: 'actions', align: 'center', style: 'width: 120px' }
]

// Options
const userTypeOptions = [
  { label: 'Leitor', value: 'Leitor' },
  { label: 'Bibliotecário', value: 'Bibliotecario' },
  { label: 'Administrador', value: 'Administrador' }
]

const typeOptions = [
  { label: 'Leitor', value: 'Leitor' },
  { label: 'Bibliotecário', value: 'Bibliotecario' },
  { label: 'Administrador', value: 'Administrador' }
]

const statusOptions = [
  { label: 'Ativo', value: true },
  { label: 'Inativo', value: false }
]

// Validation rules
const emailRules = [
  val => !!val || 'Email é obrigatório',
  val => /.+@.+\..+/.test(val) || 'Email deve ser válido'
]

const nifRules = [
  val => !!val || 'NIF é obrigatório',
  val => /^\d{9}$/.test(val) || 'NIF deve ter exatamente 9 dígitos'
]

const phoneRules = [
  val => !!val || 'Telefone é obrigatório',
  val => /^\+?[\d\s\-()]{8,15}$/.test(val) || 'Formato de telefone inválido'
]

const passwordRules = [
  val => !!val || 'Senha é obrigatória',
  val => val.length >= 8 || 'Senha deve ter pelo menos 8 caracteres'
]

// Computed properties
const filteredUsers = computed(() => {
  let filtered = users.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user =>
      user.nome.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.nif.includes(query)
    )
  }

  if (typeFilter.value) {
    filtered = filtered.filter(user => user.tipo === typeFilter.value)
  }

  if (statusFilter.value !== null) {
    filtered = filtered.filter(user => user.ativo === statusFilter.value)
  }

  return filtered
})

const totalUsers = computed(() => users.value.length)
const readersCount = computed(() => users.value.filter(u => u.tipo === 'Leitor').length)
const librariansCount = computed(() => users.value.filter(u => u.tipo === 'Bibliotecario').length)
const adminsCount = computed(() => users.value.filter(u => u.tipo === 'Administrador').length)

// Helper functions
function getUserIcon(tipo) {
  if (tipo === 'Administrador') return 'admin_panel_settings'
  if (tipo === 'Bibliotecario') return 'work'
  return 'person'
}

function getAvatarClass(tipo) {
  if (tipo === 'Administrador') return 'admin-avatar'
  if (tipo === 'Bibliotecario') return 'librarian-avatar'
  return 'reader-avatar'
}

function getTypeColor(tipo) {
  if (tipo === 'Administrador') return 'red-7'
  if (tipo === 'Bibliotecario') return 'orange-7'
  return 'blue-7'
}

function formatUserType(tipo) {
  if (tipo === 'Bibliotecario') return 'Bibliotecário'
  return tipo
}

// Functions
async function loadUsers() {
  loading.value = true
  try {
    const result = await DatabaseService.getAllUsers()
    if (result.success) {
      users.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar usuários:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao carregar usuários',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

function editUser(user) {
  editingUser.value = user
  userForm.value = {
    ...user,
    senha: '' // Don't load existing password
  }
  showCreateUserDialog.value = true
}

function closeUserDialog() {
  showCreateUserDialog.value = false
  editingUser.value = null
  userForm.value = {
    nome: '',
    email: '',
    nif: '',
    telefone: '',
    morada: '',
    tipo: 'Leitor',
    ativo: true,
    senha: ''
  }
}

async function saveUser() {
  saving.value = true
  try {
    // Validação básica do formulário
    if (!userForm.value.nome || !userForm.value.email || !userForm.value.nif) {
      $q.notify({
        type: 'negative',
        message: 'Preencha todos os campos obrigatórios',
        position: 'top'
      })
      return
    }

    if (!editingUser.value && !userForm.value.senha) {
      $q.notify({
        type: 'negative',
        message: 'Senha é obrigatória para novos usuários',
        position: 'top'
      })
      return
    }

    let result
    if (editingUser.value) {
      result = await DatabaseService.updateUser(editingUser.value.id, userForm.value)
    } else {
      result = await DatabaseService.createUserAdmin(userForm.value)
    }

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: result.message || `Usuário ${editingUser.value ? 'atualizado' : 'criado'} com sucesso`,
        position: 'top',
        timeout: 5000
      })

      // Se foi criação de usuário, mostrar informações adicionais
      if (!editingUser.value) {
        $q.notify({
          type: 'info',
          message: 'O usuário pode fazer login imediatamente com as credenciais fornecidas',
          position: 'top',
          timeout: 7000
        })
      }

      closeUserDialog()
      await loadUsers()
    } else {
      throw new Error(result.error)
    }
  } catch (error) {
    console.error('Erro ao salvar usuário:', error)
    $q.notify({
      type: 'negative',
      message: error.message || `Erro ao ${editingUser.value ? 'atualizar' : 'criar'} usuário`,
      position: 'top'
    })
  } finally {
    saving.value = false
  }
}

async function toggleUserStatus(user) {
  try {
    const result = await DatabaseService.updateUser(user.id, { ativo: !user.ativo })
    if (result.success) {
      await loadUsers()
      $q.notify({
        type: 'positive',
        message: `Usuário ${user.ativo ? 'desativado' : 'ativado'} com sucesso`,
        position: 'top'
      })
    }
  } catch (error) {
    console.error('Erro ao alterar status do usuário:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao alterar status do usuário',
      position: 'top'
    })
  }
}

function deleteUser(user) {
  $q.dialog({
    title: 'Confirmar Exclusão',
    message: `Tem certeza que deseja excluir o usuário "${user.nome}"? Esta ação não pode ser desfeita.`,
    cancel: true,
    persistent: true,
    focus: 'cancel'
  }).onOk(async () => {
    try {
      const result = await DatabaseService.deleteUser(user.id)
      if (result.success) {
        await loadUsers()
        $q.notify({
          type: 'positive',
          message: 'Usuário excluído com sucesso',
          position: 'top'
        })
      }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao excluir usuário',
        position: 'top'
      })
    }
  })
}

function viewUserDetails(user) {
  $q.dialog({
    title: `Detalhes do Usuário: ${user.nome}`,
    message: `
      <div style="text-align: left;">
        <p><strong>Nome:</strong> ${user.nome}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>NIF:</strong> ${user.nif}</p>
        <p><strong>Telefone:</strong> ${user.telefone}</p>
        <p><strong>Morada:</strong> ${user.morada || 'Não informado'}</p>
        <p><strong>Tipo:</strong> ${formatUserType(user.tipo)}</p>
        <p><strong>Status:</strong> ${user.ativo ? 'Ativo' : 'Inativo'}</p>
        <p><strong>Criado em:</strong> ${new Date(user.criado_em).toLocaleDateString()}</p>
      </div>
    `,
    html: true,
    ok: 'Fechar'
  })
}

function resetUserPassword(user) {
  $q.dialog({
    title: 'Redefinir Senha',
    message: `Deseja redefinir a senha do usuário "${user.nome}"? Uma nova senha temporária será gerada.`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      const result = await DatabaseService.resetUserPassword(user.id)
      if (result.success) {
        $q.notify({
          type: 'positive',
          message: `Nova senha gerada: ${result.newPassword}`,
          position: 'top',
          timeout: 10000,
          actions: [
            {
              label: 'Copiar',
              color: 'white',
              handler: () => navigator.clipboard.writeText(result.newPassword)
            }
          ]
        })
      }
    } catch (error) {
      console.error('Erro ao redefinir senha:', error)
      $q.notify({
        type: 'negative',
        message: 'Erro ao redefinir senha',
        position: 'top'
      })
    }
  })
}

async function refreshUsers() {
  await loadUsers()
  $q.notify({
    type: 'positive',
    message: 'Lista de usuários atualizada',
    position: 'top'
  })
}

// Lifecycle
onMounted(async () => {
  await authStore.initialize()

  if (!authStore.isAuthenticated) {
    router.push('/auth/login')
    return
  }

  if (!authStore.canManageUsers) {
    $q.notify({
      type: 'negative',
      message: 'Acesso negado. Apenas administradores podem gerenciar usuários.',
      position: 'top'
    })
    router.push('/')
    return
  }

  await loadUsers()
})
</script>

<style lang="scss" scoped>
// Variables
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
$admin-gradient: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);

.users-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

// Header
.page-header {
  margin-bottom: 32px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
  }
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 16px;

  .title-icon {
    font-size: 3rem;
    background: $admin-gradient;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  @media (max-width: 768px) {
    font-size: 2rem;
    .title-icon {
      font-size: 2.5rem;
    }
  }
}

.page-subtitle {
  font-size: 1.1rem;
  color: #64748b;
  margin: 0;
}

.action-btn {
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
}

// Statistics
.stats-section {
  margin-bottom: 32px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.stat-card {
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
  }
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;

  &.total {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  &.readers {
    background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  }

  &.librarians {
    background: linear-gradient(135deg, #f57c00 0%, #ffb74d 100%);
  }

  &.admins {
    background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
}

// Filters
.filters-section {
  margin-bottom: 24px;
}

.filters-card {
  border-radius: 16px;
  border: 1px solid #e2e8f0;
}

.filters-content {
  display: flex;
  gap: 20px;
  align-items: flex-end;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
  }
}

.search-area {
  flex: 1;
  min-width: 300px;

  @media (max-width: 768px) {
    min-width: 100%;
  }
}

.search-input {
  .q-field__control {
    border-radius: 12px;
  }
}

.filter-controls {
  display: flex;
  gap: 16px;
  align-items: center;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: flex-end;
  }
}

.filter-select {
  min-width: 120px;
}

// Table
.table-card {
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.users-table {
  .q-table__top {
    padding: 20px;
  }

  .q-table thead th {
    font-weight: 600;
    color: #374151;
    background-color: #f8fafc;
  }

  .q-table tbody td {
    padding: 16px 12px;
  }
}

.user-name {
  .name {
    font-weight: 600;
    color: #1a202c;
    margin-bottom: 4px;
  }

  .email {
    font-size: 0.875rem;
    color: #64748b;
  }
}

.action-buttons {
  display: flex;
  gap: 4px;
}

// Avatar classes
.reader-avatar {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  color: white;
}

.librarian-avatar {
  background: linear-gradient(135deg, #f57c00 0%, #ffb74d 100%);
  color: white;
}

.admin-avatar {
  background: linear-gradient(135deg, #d32f2f 0%, #e57373 100%);
  color: white;
}

// Dialog
.user-dialog {
  width: 100%;
  max-width: 1000px;
  border-radius: 16px;
}

.dialog-header {
  background: $admin-gradient;
  color: white;
  padding: 24px;
}

.dialog-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-subtitle {
  margin: 0;
  opacity: 0.9;
}

.close-btn {
  color: white;
}

.dialog-content {
  padding: 32px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}

.form-section {
  .section-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1a202c;
    margin: 0 0 24px 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.form-row {
  margin-bottom: 20px;
}

.form-input {
  .q-field__control {
    border-radius: 12px;
  }
}

.form-toggle {
  margin-top: 8px;
}

.password-info {
  margin-top: 8px;
  border-radius: 8px;
}

.dialog-actions {
  padding: 24px 32px;
  gap: 16px;
  justify-content: flex-end;
}

.save-btn {
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
}

// Dark mode
body.body--dark {
  .page-title {
    color: #f1f5f9;
  }

  .stat-value {
    color: #f1f5f9;
  }
}
</style>
