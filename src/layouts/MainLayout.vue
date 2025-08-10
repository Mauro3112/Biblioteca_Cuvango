<template>
  <q-layout view="lHh Lpr lFf" class="main-layout">
    <!-- Header Profissional e Responsivo -->
    <q-header
      elevated
      :class="getHeaderClass()"
      class="header-professional"
      height-hint="64"
    >
      <q-toolbar class="toolbar-professional">
        <!-- Botão do Menu Principal -->
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Abrir Menu de Navegação"
          @click="toggleLeftDrawer"
          class="menu-toggle-btn"
          size="md"
        >
          <q-tooltip class="tooltip-style">
            {{ leftDrawerOpen ? 'Fechar Menu Principal' : 'Abrir Menu Principal' }}
          </q-tooltip>
        </q-btn>

        <!-- Identidade Visual da Aplicação -->
        <div class="app-identity">
          <q-icon
            :name="getMainIcon()"
            class="app-icon"
          />
          <div class="app-text">
            <div class="app-title">{{ getMainTitle() }}</div>
            <div class="app-subtitle">{{ getSubTitle() }}</div>
          </div>
        </div>

        <!-- Barra de Pesquisa e Ações Próximas (Desktop) -->
        <div class="search-and-actions-section">
          <!-- Campo de Pesquisa -->
          <div class="search-container">
            <q-input
              v-model="quickSearchQuery"
              :placeholder="$q.screen.gt.md ? 'Pesquisar no sistema...' : 'Pesquisar...'"
              dense
              borderless
              class="search-field"
              @keyup.enter="performQuickSearch"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="search" color="rgba(255,255,255,0.85)" />
              </template>
              <template v-slot:append>
                <q-btn
                  flat
                  round
                  dense
                  icon="tune"
                  size="sm"
                  @click="showAdvancedSearch = true"
                  class="search-options-btn"
                >
                  <q-tooltip class="tooltip-style">Opções Avançadas de Pesquisa</q-tooltip>
                </q-btn>
              </template>
            </q-input>
          </div>

          <!-- Ações Integradas ao Campo de Pesquisa -->
          <div class="integrated-actions">
            <!-- Sincronização/Atualização -->
            <q-btn
              flat
              round
              icon="sync"
              class="sync-btn"
              @click="refreshPage"
              :loading="isRefreshing"
              size="md"
            >
              <q-tooltip class="tooltip-style">Sincronizar Dados</q-tooltip>
            </q-btn>

            <!-- Central de Notificações -->
            <q-btn
              flat
              round
              icon="notifications"
              class="notifications-btn"
              @click="showNotifications = !showNotifications"
              size="md"
            >
              <q-badge
                v-if="notificationCount > 0"
                color="red-6"
                floating
                rounded
                :label="notificationCount > 99 ? '99+' : notificationCount"
                class="notification-badge"
              />
              <q-tooltip class="tooltip-style">
                Central de Notificações
                <div v-if="notificationCount > 0" class="text-caption">
                  {{ notificationCount }} {{ notificationCount === 1 ? 'nova notificação' : 'novas notificações' }}
                </div>
              </q-tooltip>
            </q-btn>
          </div>
        </div>

        <q-separator />
        <!-- Seção do Usuário -->
        <div class="user-section">
          <!-- Pesquisa Móvel -->
          <q-btn
            flat
            round
            icon="search"
            class="mobile-search-toggle"
            @click="showMobileSearch = true"
            size="md"
          >
            <q-tooltip class="tooltip-style">Pesquisar</q-tooltip>
          </q-btn>

          <!-- Perfil do Usuário -->
          <q-btn-dropdown
            flat
            no-caps
            class="user-profile-dropdown"
            dropdown-icon="none"
            menu-anchor="bottom right"
            menu-self="top right"
          >
            <template v-slot:label>
              <div class="user-profile-section">
                <div class="user-details">
                  <div class="user-name-display">{{ formatUserName(authStore.userName) }}</div>
                  <div class="user-role-display">{{ getUserRoleLabel() }}</div>
                </div>
                <q-avatar
                  size="42px"
                  :class="getAvatarClass()"
                  class="user-avatar"
                >
                  <q-icon :name="getUserIcon()" size="24px" />
                </q-avatar>
                <q-icon name="expand_more" size="sm" class="dropdown-indicator" />
              </div>
            </template>

            <!-- Menu do Perfil do Usuário -->
            <q-list class="user-profile-menu" separator>
              <!-- Cabeçalho do Perfil -->
              <q-item class="profile-header">
                <q-item-section avatar>
                  <q-avatar size="56px" :class="getAvatarClass()">
                    <q-icon :name="getUserIcon()" size="32px" />
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-h6 text-weight-bold">
                    {{ formatUserName(authStore.userName) }}
                  </q-item-label>
                  <q-item-label caption class="text-body2">
                    {{ authStore.userEmail }}
                  </q-item-label>
                  <q-chip
                    :color="getRoleColor()"
                    text-color="white"
                    size="sm"
                    :label="getUserRoleLabel()"
                    class="q-mt-sm"
                    icon-right="verified"
                  />
                </q-item-section>
              </q-item>

              <!-- Estatísticas do Usuário -->
              <q-item v-if="authStore.isReader" class="user-statistics">
                <q-item-section>
                  <q-item-label class="text-subtitle2 text-weight-medium q-mb-sm">
                    Estatísticas Pessoais
                  </q-item-label>
                  <div class="statistics-grid">
                    <q-chip
                      size="sm"
                      color="primary"
                      text-color="white"
                      icon="library_books"
                    >
                      {{ userStats.emprestimos_ativos }} Empréstimos Ativos
                    </q-chip>
                    <q-chip
                      size="sm"
                      color="orange-7"
                      text-color="white"
                      icon="bookmark"
                    >
                      {{ userStats.reservas_ativas }} Reservas Ativas
                    </q-chip>
                  </div>
                </q-item-section>
              </q-item>

              <!-- Opções do Menu -->
              <q-item
                clickable
                v-close-popup
                @click="navigateTo('/profile')"
                class="profile-menu-item"
              >
                <q-item-section avatar>
                  <q-icon name="account_circle" color="primary" size="md" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">Gerenciar Perfil</q-item-label>
                  <q-item-label caption>Editar informações pessoais e preferências</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="chevron_right" color="grey-5" size="sm" />
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="showSettings = true"
                class="profile-menu-item"
              >
                <q-item-section avatar>
                  <q-icon name="settings" color="orange-7" size="md" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">Configurações do Sistema</q-item-label>
                  <q-item-label caption>Personalizar experiência e preferências</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="chevron_right" color="grey-5" size="sm" />
                </q-item-section>
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="toggleTheme"
                class="profile-menu-item"
              >
                <q-item-section avatar>
                  <q-icon
                    :name="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
                    color="purple-6"
                    size="md"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">
                    {{ $q.dark.isActive ? 'Ativar Modo Claro' : 'Ativar Modo Escuro' }}
                  </q-item-label>
                  <q-item-label caption>Alternar tema da interface do usuário</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-toggle
                    v-model="$q.dark.isActive"
                    @update:model-value="toggleTheme"
                    color="purple-6"
                    size="sm"
                  />
                </q-item-section>
              </q-item>

              <q-separator class="q-my-sm" />

              <q-item
                clickable
                v-close-popup
                @click="handleLogout"
                class="logout-menu-item"
              >
                <q-item-section avatar>
                  <q-icon name="logout" color="negative" size="md" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">Encerrar Sessão</q-item-label>
                  <q-item-label caption>Sair do sistema com segurança</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-icon name="chevron_right" color="grey-5" size="sm" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>

      <!-- Indicador de Progresso Global -->
      <q-linear-progress
        v-if="isLoading"
        indeterminate
        color="white"
        size="3px"
        class="loading-indicator"
      />
    </q-header>

    <!-- Modal de Pesquisa Móvel -->
    <q-dialog
      v-model="showMobileSearch"
      position="top"
      class="mobile-search-dialog"
    >
      <q-card class="mobile-search-card">
        <q-card-section class="q-pa-lg">
          <div class="text-h6 q-mb-md">Pesquisar no Sistema</div>
          <q-input
            v-model="quickSearchQuery"
            placeholder="Digite sua pesquisa..."
            autofocus
            @keyup.enter="performMobileSearch"
            outlined
            clearable
          >
            <template v-slot:prepend>
              <q-icon name="search" color="primary" />
            </template>
            <template v-slot:append>
              <q-btn
                flat
                round
                icon="close"
                @click="showMobileSearch = false"
                class="text-grey-6"
              />
            </template>
          </q-input>
          <div class="q-mt-md">
            <q-btn
              color="primary"
              label="Pesquisar"
              @click="performMobileSearch"
              :disable="!quickSearchQuery.trim()"
              class="full-width"
            />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Sidebar com design baseado no papel do usuário -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :class="getSidebarClass()"
      :width="280"
      class="sidebar-modern"
    >
      <!-- Header da sidebar -->
      <div class="sidebar-header" :class="getSidebarHeaderClass()">
        <q-avatar size="60px" class="sidebar-avatar">
          <q-icon :name="getUserIcon()" size="40px" />
        </q-avatar>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">{{ authStore.userName }}</div>
          <div class="sidebar-user-role">{{ getUserRoleLabel() }}</div>
        </div>
      </div>

      <!-- Menu dinâmico baseado no papel -->
      <q-scroll-area class="fit sidebar-scroll">
        <q-list class="sidebar-menu">
          <!-- Dashboard -->
          <q-item
            clickable
            @click="navigateTo('/')"
            :class="getActiveClass('/')"
            class="menu-item"
          >
            <q-item-section avatar>
              <q-icon name="dashboard" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Dashboard</q-item-label>
            </q-item-section>
          </q-item>

          <!-- Menu específico para cada tipo de usuário -->
          <template v-if="authStore.isReader">
            <q-item-label header class="menu-header reader-header">
              <q-icon name="menu_book" class="q-mr-xs" />
              Biblioteca Pessoal
            </q-item-label>

            <q-item clickable @click="navigateTo('/books')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="search" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Catálogo de Livros</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/my-loans')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="library_books" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Meus Empréstimos</q-item-label>
              </q-item-section>
              <q-item-section side v-if="userStats.emprestimos_ativos > 0">
                <q-chip size="sm" color="primary" text-color="white">
                  {{ userStats.emprestimos_ativos }}
                </q-chip>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/my-reservations')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="bookmark" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Minhas Reservas</q-item-label>
              </q-item-section>
              <q-item-section side v-if="userStats.reservas_ativas > 0">
                <q-chip size="sm" color="orange" text-color="white">
                  {{ userStats.reservas_ativas }}
                </q-chip>
              </q-item-section>
            </q-item>

            <!--
            <q-item clickable @click="navigateTo('/my-fines')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="account_balance_wallet" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Minhas Multas</q-item-label>
              </q-item-section>
              <q-item-section side v-if="userStats.multas_pendentes > 0">
                <q-chip size="sm" color="red" text-color="white">
                  {{ userStats.multas_pendentes }}
                </q-chip>
              </q-item-section>
            </q-item>

-->


            <q-item clickable @click="navigateTo('/history')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="history" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Histórico</q-item-label>
              </q-item-section>
            </q-item>
          </template>

          <!-- Menu para Bibliotecários -->
          <template v-if="authStore.isLibrarian">
            <q-item-label header class="menu-header librarian-header">
              <q-icon name="work" class="q-mr-xs" />
              Gestão Bibliotecário
            </q-item-label>

            <q-item clickable @click="navigateTo('/books')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="search" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Catálogo</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/manage-books')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="library_add" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Gerenciar Livros</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/loans')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="assignment" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Empréstimos</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-chip size="sm" color="blue" text-color="white">
                  {{ systemStats.emprestimos_ativos || 0 }}
                </q-chip>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/reservations')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="event" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Reservas</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/reports')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="assessment" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Relatórios</q-item-label>
              </q-item-section>
            </q-item>
          </template>

          <!-- Menu para Administradores -->
          <template v-if="authStore.isAdmin">
            <q-item-label header class="menu-header admin-header">
              <q-icon name="admin_panel_settings" class="q-mr-xs" />
              Administração
            </q-item-label>

            <q-item clickable @click="navigateTo('/books')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="search" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Catálogo</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/manage-books')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="library_add" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Gerenciar Livros</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/users')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="people" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Usuários</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-chip size="sm" color="green" text-color="white">
                  {{ systemStats.total_usuarios || 0 }}
                </q-chip>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/loans')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="assignment" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Empréstimos</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/reports')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="analytics" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Relatórios Avançados</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/system')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="settings_system_daydream" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Sistema</q-item-label>
              </q-item-section>
            </q-item>

            <q-item clickable @click="navigateTo('/audit')" class="menu-item">
              <q-item-section avatar>
                <q-icon name="security" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Auditoria</q-item-label>
              </q-item-section>
            </q-item>
          </template>

          <q-separator class="q-my-md" />

          <!-- Menu comum -->
          <q-item clickable @click="navigateTo('/profile')" class="menu-item">
            <q-item-section avatar>
              <q-icon name="person" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Meu Perfil</q-item-label>
            </q-item-section>
          </q-item>

          <q-item clickable @click="navigateTo('/help')" class="menu-item">
            <q-item-section avatar>
              <q-icon name="help" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Ajuda</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-scroll-area>

      <!-- Footer da sidebar -->
      <div class="sidebar-footer">
        <q-item clickable @click="handleLogout" class="logout-sidebar">
          <q-item-section avatar>
            <q-icon name="logout" color="negative" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Sair</q-item-label>
          </q-item-section>
        </q-item>
      </div>
    </q-drawer>

    <!-- Painel de notificações -->
    <q-drawer
      v-model="showNotifications"
      side="right"
      bordered
      :width="350"
      class="notification-panel"
    >
      <div class="notification-header">
        <div class="text-h6">Notificações</div>
        <q-btn flat round icon="close" @click="showNotifications = false" />
      </div>
      <q-list>
        <q-item v-for="notification in notifications" :key="notification.id">
          <q-item-section avatar>
            <q-icon :name="notification.icon" :color="notification.color" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ notification.title }}</q-item-label>
            <q-item-label caption>{{ notification.message }}</q-item-label>
            <q-item-label caption class="text-grey-6">{{ notification.time }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <!-- Conteúdo principal -->
    <q-page-container class="page-container">
      <router-view v-slot="{ Component }">
        <transition
          appear
          enter-active-class="animated fadeIn"
          leave-active-class="animated fadeOut"
        >
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>

    <!-- Dialog de configurações -->
    <q-dialog v-model="showSettings">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Configurações</div>
        </q-card-section>
        <q-card-section>
          <q-list>
            <q-item>
              <q-item-section avatar>
                <q-icon name="palette" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Tema</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle v-model="$q.dark.isActive" @update:model-value="toggleTheme" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Fechar" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import DatabaseService from 'src/services/database'

const router = useRouter()
const route = useRoute()
const $q = useQuasar()
const authStore = useAuthStore()

// Estados reativos
const leftDrawerOpen = ref(false)
const showNotifications = ref(false)
const showSettings = ref(false)
const showShortcuts = ref(false)
const showAdvancedSearch = ref(false)
const showMobileSearch = ref(false)
const isLoading = ref(false)
const isRefreshing = ref(false)
const quickSearchQuery = ref('')

// Busca global - for future advanced search functionality
// eslint-disable-next-line no-unused-vars
const advancedSearchQuery = ref('')
// eslint-disable-next-line no-unused-vars
const searchCategory = ref('')
// eslint-disable-next-line no-unused-vars
const searchType = ref('')

// Dados do sistema
const systemStats = ref({
  total_usuarios: 0,
  total_livros: 0,
  emprestimos_ativos: 0,
  reservas_ativas: 0
})

// Dados do usuário
const userStats = ref({
  emprestimos_ativos: 0,
  emprestimos_vencendo: 0,
  reservas_ativas: 0
})

// Notificações mockadas com mais dados
const notifications = ref([
  {
    id: 1,
    icon: 'schedule',
    color: 'orange',
    title: 'Livro a vencer',
    message: 'O livro "Dom Casmurro" vence amanhã',
    time: '2 horas atrás',
    read: false,
    type: 'warning'
  },
  {
    id: 2,
    icon: 'check_circle',
    color: 'green',
    title: 'Reserva disponível',
    message: 'O livro "O Alquimista" está disponível',
    time: '1 dia atrás',
    read: false,
    type: 'success'
  },
  {
    id: 3,
    icon: 'library_books',
    color: 'blue',
    title: 'Novo livro adicionado',
    message: 'Confira "Sapiens" no catálogo',
    time: '3 dias atrás',
    read: true,
    type: 'info'
  }
])

const notificationCount = computed(() =>
  notifications.value.filter(n => !n.read).length
)

// Funções de navegação e UI
function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function navigateTo(path) {
  router.push(path)
  if ($q.platform.is.mobile) {
    leftDrawerOpen.value = false
  }
}

function getActiveClass(path) {
  return route.path === path ? 'active-menu-item' : ''
}

// Funções baseadas no papel do usuário
function getUserIcon() {
  if (authStore.isAdmin) return 'admin_panel_settings'
  if (authStore.isLibrarian) return 'work'
  return 'person'
}

function getUserRoleLabel() {
  if (authStore.isAdmin) return 'Administrador do Sistema'
  if (authStore.isLibrarian) return 'Bibliotecário Responsável'
  return 'Usuário Leitor'
}

function getRoleColor() {
  if (authStore.isAdmin) return 'red-7'
  if (authStore.isLibrarian) return 'orange-7'
  return 'blue-7'
}

function getMainIcon() {
  if (authStore.isAdmin) return 'admin_panel_settings'
  if (authStore.isLibrarian) return 'local_library'
  return 'menu_book'
}

function getMainTitle() {
  if (authStore.isAdmin) return 'Painel Administrativo'
  if (authStore.isLibrarian) return 'Sistema Bibliotecário'
  return 'Biblioteca Digital'
}

function getSubTitle() {
  if (authStore.isAdmin) return 'Gestão Completa do Sistema'
  if (authStore.isLibrarian) return 'Gestão de Acervo e Usuários'
  return 'Portal de Leitura Digital'
}

function getHeaderClass() {
  if (authStore.isAdmin) return 'admin-header'
  if (authStore.isLibrarian) return 'librarian-header'
  return 'reader-header'
}

function getSidebarClass() {
  if (authStore.isAdmin) return 'admin-sidebar'
  if (authStore.isLibrarian) return 'librarian-sidebar'
  return 'reader-sidebar'
}

function getSidebarHeaderClass() {
  if (authStore.isAdmin) return 'admin-sidebar-header'
  if (authStore.isLibrarian) return 'librarian-sidebar-header'
  return 'reader-sidebar-header'
}

function getAvatarClass() {
  if (authStore.isAdmin) return 'admin-avatar'
  if (authStore.isLibrarian) return 'librarian-avatar'
  return 'reader-avatar'
}

// Nova função para formatar nome do usuário
function formatUserName(name) {
  if (!name) return 'Usuário'

  // Capitaliza as primeiras letras de cada palavra
  return name
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// Funções de busca - implementação real
function focusGlobalSearch() {
  // Focar no campo de busca rápida
  const searchInput = document.querySelector('.search-field input')
  if (searchInput) {
    searchInput.focus()
  }
}

async function performQuickSearch() {
  if (!quickSearchQuery.value.trim()) return

  isLoading.value = true
  try {
    // Implementar busca rápida real
    await router.push({
      path: '/books',
      query: {
        search: quickSearchQuery.value.trim(),
        type: 'quick'
      }
    })
  } catch (error) {
    console.error('Erro na busca rápida:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao realizar busca',
      position: 'top'
    })
  } finally {
    isLoading.value = false
  }
}

async function performMobileSearch() {
  showMobileSearch.value = false
  await performQuickSearch()
}

async function refreshPage() {
  isRefreshing.value = true
  try {
    // Recarregar dados específicos da página atual
    await reloadCurrentPageData()

    $q.notify({
      type: 'positive',
      message: 'Dados atualizados com sucesso',
      position: 'top',
      timeout: 2000
    })
  } catch (error) {
    console.error('Erro ao atualizar:', error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao atualizar dados',
      position: 'top'
    })
  } finally {
    isRefreshing.value = false
  }
}

async function reloadCurrentPageData() {
  // Recarregar dados baseado na rota atual
  const currentRoute = route.path

  try {
    if (currentRoute === '/') {
      // Dashboard - recarregar estatísticas
      await loadUserStatistics()
      await loadSystemStatistics()
    } else if (currentRoute === '/books') {
      // Emitir evento para recarregar livros
      window.dispatchEvent(new CustomEvent('reload-books'))
    } else if (currentRoute === '/my-loans') {
      // Emitir evento para recarregar empréstimos
      window.dispatchEvent(new CustomEvent('reload-loans'))
    } else if (currentRoute === '/my-reservations') {
      // Emitir evento para recarregar reservas
      window.dispatchEvent(new CustomEvent('reload-reservations'))
    }
  } catch (error) {
    console.error('Erro ao recarregar dados da página:', error)
    throw new Error('Falha ao recarregar dados da página')
  }
}

// Carregar estatísticas do usuário em tempo real
async function loadUserStatistics() {
  if (!authStore.isReader || !authStore.userId) return

  try {
    const result = await DatabaseService.getUserStats(authStore.userId)

    if (result.success) {
      userStats.value = {
        ...userStats.value,
        ...result.data
      }
    }
  } catch (error) {
    console.error('Erro ao carregar estatísticas do usuário:', error)
  }
}

// Carregar estatísticas do sistema
async function loadSystemStatistics() {
  if (!authStore.isLibrarian && !authStore.isAdmin) return

  try {
    const result = await DatabaseService.getSystemStats()

    if (result.success) {
      systemStats.value = result.data
    }
  } catch (error) {
    console.error('Erro ao carregar estatísticas do sistema:', error)
  }
}

// Carregar notificações em tempo real
async function loadNotifications() {
  if (!authStore.userId) return

  try {
    // Carregar notificações baseadas no tipo de usuário
    let notificationsData = []

    if (authStore.isReader) {
      // Notificações para leitores: livros vencendo, reservas disponíveis, etc.
      const loansResult = await DatabaseService.getUserLoans(authStore.userId)
      const reservationsResult = await DatabaseService.getUserReservations(authStore.userId)

      if (loansResult.success) {
        // Verificar empréstimos vencendo
        const today = new Date()
        const vencendoEm3Dias = loansResult.data.filter(loan => {
          const vencimento = new Date(loan.data_vencimento)
          const diffTime = vencimento - today
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
          return diffDays <= 3 && diffDays >= 0 && loan.status === 'Ativo'
        })

        vencendoEm3Dias.forEach(loan => {
          const diffDays = Math.ceil((new Date(loan.data_vencimento) - today) / (1000 * 60 * 60 * 24))
          notificationsData.push({
            id: `loan-${loan.id}`,
            icon: 'schedule',
            color: diffDays <= 1 ? 'red' : 'orange',
            title: `Livro ${diffDays === 0 ? 'vence hoje' : `vence em ${diffDays} dia${diffDays > 1 ? 's' : ''}`}`,
            message: `"${loan.livro?.titulo}" deve ser devolvido`,
            time: 'Agora',
            read: false,
            type: 'warning'
          })
        })
      }

      if (reservationsResult.success) {
        // Verificar reservas disponíveis
        const disponveis = reservationsResult.data.filter(res => res.status === 'Disponível')
        disponveis.forEach(reservation => {
          notificationsData.push({
            id: `reservation-${reservation.id}`,
            icon: 'check_circle',
            color: 'green',
            title: 'Reserva disponível',
            message: `"${reservation.livro?.titulo}" está disponível para retirada`,
            time: '1 hora atrás',
            read: false,
            type: 'success'
          })
        })
      }
    }

    // Atualizar notificações
    notifications.value = notificationsData.slice(0, 10) // Manter apenas as 10 mais recentes

  } catch (error) {
    console.error('Erro ao carregar notificações:', error)
  }
}

function toggleTheme() {
  $q.dark.toggle()

  // Salvar preferência
  localStorage.setItem('darkMode', $q.dark.isActive.toString())

  // Feedback visual
  $q.notify({
    message: `Tema ${$q.dark.isActive ? 'escuro' : 'claro'} ativado`,
    icon: $q.dark.isActive ? 'dark_mode' : 'light_mode',
    timeout: 2000,
    position: 'top'
  })
}

async function handleLogout() {
  $q.dialog({
    title: 'Confirmar Logout',
    message: 'Tem certeza que deseja sair do sistema?',
    cancel: true,
    persistent: true,
    focus: 'cancel'
  }).onOk(async () => {
    // Loading durante logout
    const loading = $q.loading.show({
      message: 'Saindo do sistema...'
    })

    try {
      await authStore.logout()
      router.push('/auth/login')
    } catch {
      $q.notify({
        type: 'negative',
        message: 'Erro ao fazer logout',
        position: 'top'
      })
    } finally {
      loading()
    }
  })
}

// Atalhos de teclado
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ctrl+K para busca global
    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault()
      focusGlobalSearch()
    }

    // Ctrl+B para toggle sidebar
    if (e.ctrlKey && e.key === 'b') {
      e.preventDefault()
      toggleLeftDrawer()
    }

    // Ctrl+D para dashboard
    if (e.ctrlKey && e.key === 'd') {
      e.preventDefault()
      navigateTo('/')
    }

    // ? para mostrar atalhos
    if (e.key === '?' && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      showShortcuts.value = true
    }

    // ESC para fechar modais
    if (e.key === 'Escape') {
      showNotifications.value = false
      showSettings.value = false
      showShortcuts.value = false
      showAdvancedSearch.value = false
    }
  })
}

// Carregar dados ao montar
onMounted(async () => {
  // 🧪 TESTE DE CONECTIVIDADE SUPABASE
  console.log('🔗 Testando conectividade com Supabase...')
  try {
    const { runFullDiagnostic } = await import('src/services/supabase-test')
    const diagnostic = await runFullDiagnostic()

    if (!diagnostic.success) {
      console.error('❌ Problema detectado:', diagnostic.message)

      let notificationMessage = 'Servidor temporariamente indisponível'
      let notificationCaption = diagnostic.solution

      if (diagnostic.issue === 'rls') {
        notificationMessage = 'Problema de autenticação'
        notificationCaption = 'Faça login para acessar os dados'
      }

      $q.notify({
        type: 'warning',
        message: notificationMessage,
        caption: notificationCaption,
        position: 'top',
        timeout: 8000,
        actions: [
          {
            label: 'Recarregar',
            color: 'white',
            handler: () => window.location.reload()
          }
        ]
      })

      // Continuar com dados mockados ao invés de parar
      console.log('🔄 Usando dados simulados como fallback...')
    } else {
      console.log('✅ Supabase funcionando perfeitamente')
    }
  } catch (error) {
    console.error('❌ Erro no diagnóstico:', error)
  }

  // Configurar tema baseado na preferência salva
  const savedTheme = localStorage.getItem('darkMode')
  if (savedTheme !== null) {
    $q.dark.set(savedTheme === 'true')
  }

  // Configurar atalhos de teclado
  setupKeyboardShortcuts()

  try {
    // Carregar estatísticas do usuário se for leitor
    if (authStore.isReader) {
      await loadUserStatistics()
    }

    // Carregar estatísticas do sistema se for bibliotecário/admin
    if (authStore.isLibrarian || authStore.isAdmin) {
      await loadSystemStatistics()
    }

    // Carregar notificações em tempo real
    await loadNotifications()

  } catch (error) {
    console.error('Erro ao carregar dados iniciais:', error)
    // Usar dados mockados como fallback
    if (authStore.isReader) {
      userStats.value = {
        emprestimos_ativos: 2,
        emprestimos_vencendo: 1,
        reservas_ativas: 1,
        multas_pendentes: 0,
        total_livros_lidos: 15
      }
    }

    if (authStore.isLibrarian || authStore.isAdmin) {
      systemStats.value = {
        total_usuarios: 156,
        total_livros: 2340,
        emprestimos_ativos: 45,
        reservas_ativas: 12
      }
    }
  }

  // Configurar atualização automática de notificações
  const notificationInterval = setInterval(async () => {
    try {
      await loadNotifications()
    } catch (error) {
      console.error('Erro ao atualizar notificações:', error)
    }
  }, 30000) // A cada 30 segundos

  // Limpar interval quando o componente for desmontado
  window.addEventListener('beforeunload', () => {
    clearInterval(notificationInterval)
  })

  // Configurar listeners para eventos personalizados
  window.addEventListener('user-stats-updated', loadUserStatistics)
  window.addEventListener('system-stats-updated', loadSystemStatistics)
  window.addEventListener('notifications-updated', loadNotifications)
})
</script>

<style lang="scss" scoped>
// Variáveis de cores baseadas no papel
$reader-primary: #1976d2;
$reader-secondary: #42a5f5;
$librarian-primary: #f57c00;
$librarian-secondary: #ffb74d;
$admin-primary: #d32f2f;
$admin-secondary: #e57373;

// Layout principal
.main-layout {
  font-family: 'Roboto', 'Segoe UI', 'Arial', sans-serif;
  overflow-x: hidden;
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
}

// Header profissional
.header-professional {
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(15px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    opacity: 0.05;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  }
}

// Toolbar profissional
.toolbar-professional {
  width: 100%;
  max-width: 100vw;
  padding: 0 20px;
  min-height: 64px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  position: relative;
  z-index: 2;

  @media (max-width: 1400px) {
    gap: 10px;
  }

  @media (max-width: 1200px) {
    padding: 0 16px;
    gap: 8px;
  }

  @media (max-width: 768px) {
    padding: 0 12px;
    gap: 6px;
    min-height: 60px;
  }

  @media (max-width: 480px) {
    padding: 0 8px;
    gap: 4px;
    min-height: 56px;
  }
}

// Botão do menu principal
.menu-toggle-btn {
  flex-shrink: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 12px;

  &:hover {
    background-color: rgba(255, 255, 255, 0.15);
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &:active {
    transform: scale(0.95);
  }
}

// Identidade visual da aplicação
.app-identity {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  min-width: 0;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 16px;
  transition: all 0.3s ease;

  &:hover {
    background-color: rgba(255, 255, 255, 0.08);
  }

  @media (max-width: 1200px) {
    gap: 10px;
    padding: 4px 8px;
  }

  @media (max-width: 768px) {
    gap: 8px;
    padding: 4px 6px;
  }
}

.app-icon {
  flex-shrink: 0;
  font-size: 2.2rem !important;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.15));
  transition: all 0.4s ease;

  &:hover {
    transform: scale(1.08) rotate(5deg);
    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.25));
  }

  @media (max-width: 1200px) {
    font-size: 2rem !important;
  }

  @media (max-width: 768px) {
    font-size: 1.8rem !important;
  }

  @media (max-width: 480px) {
    font-size: 1.6rem !important;
  }
}

.app-text {
  min-width: 0;
  flex: 1;

  .app-title {
    font-size: 1.4rem;
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: -0.02em;

    @media (max-width: 1200px) {
      font-size: 1.2rem;
    }

    @media (max-width: 768px) {
      font-size: 1.1rem;
    }

    @media (max-width: 480px) {
      font-size: 1rem;
    }
  }

  .app-subtitle {
    font-size: 0.78rem;
    opacity: 0.85;
    line-height: 1;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @media (max-width: 1200px) {
      font-size: 0.72rem;
    }

    @media (max-width: 768px) {
      font-size: 0.68rem;
    }

    @media (max-width: 560px) {
      display: none;
    }
  }
}

// Seção de pesquisa e ações próximas
.search-and-actions-section {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  margin-left: 16px;

  @media (max-width: 1400px) {
    margin-left: 12px;
    gap: 6px;
  }

  @media (max-width: 1200px) {
    margin-left: 8px;
    gap: 4px;
  }

  @media (max-width: 1024px) {
    margin-left: 6px;
    gap: 2px;
  }

  @media (max-width: 768px) {
    display: none;
  }
}

.search-container {
  flex: 0 0 auto;
  width: 260px;

  @media (max-width: 1400px) {
    width: 220px;
  }

  @media (max-width: 1200px) {
    width: 180px;
  }

  @media (max-width: 1024px) {
    width: 160px;
  }

  .search-field {
    background: rgba(255, 255, 255, 0.12);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;
    backdrop-filter: blur(10px);

    :deep(.q-field__control) {
      border-radius: 20px;
      padding: 0 12px;
      height: 36px;
      min-height: 36px;
    }

    :deep(.q-field__native) {
      color: white;
      font-size: 0.8rem;
      font-weight: 500;

      &::placeholder {
        color: rgba(255, 255, 255, 0.75);
        font-weight: 400;
      }
    }

    &:hover {
      background: rgba(255, 255, 255, 0.18);
      border-color: rgba(255, 255, 255, 0.35);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &:focus-within {
      background: rgba(255, 255, 255, 0.25);
      border-color: rgba(255, 255, 255, 0.45);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
    }
  }
}

.search-options-btn {
  opacity: 0.7;
  transition: all 0.3s ease;

  &:hover {
    opacity: 1;
    transform: scale(1.15);
    background-color: rgba(255, 255, 255, 0.2);
  }
}

.integrated-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;

  .sync-btn, .notifications-btn {
    flex-shrink: 0;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 12px;
    position: relative;

    &:hover {
      background-color: rgba(255, 255, 255, 0.15);
      transform: scale(1.08);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &:active {
      transform: scale(0.95);
    }

    @media (max-width: 1024px) {
      width: 36px;
      height: 36px;
    }
  }

  @media (max-width: 480px) {
    gap: 2px;
  }
}

.notification-badge {
  animation: pulse-notification 2s infinite;
}

@keyframes pulse-notification {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

// Seção do usuário - agora com muito mais espaço
.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  margin-left: 10px;
  min-width: 0;

  @media (max-width: 480px) {
    gap: 8px;
  }
}

.mobile-search-toggle {
  display: none;
  flex-shrink: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 12px;

  &:hover {
    background-color: rgba(255, 255, 255, 0.15);
    transform: scale(1.08);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &:active {
    transform: scale(0.95);
  }

  @media (max-width: 768px) {
    display: inline-flex;
  }

  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
  }

  @media (max-width: 480px) {
    width: 36px;
    height: 36px;
  }
}

// Dropdown do perfil do usuário - máximo espaço disponível
.user-profile-dropdown {
  flex-shrink: 0;
  min-width: 0;
  flex: 0 0 auto;

  :deep(.q-btn-dropdown__arrow) {
    display: none;
  }
}

.user-profile-section {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 20px;
  border-radius: 24px;
  transition: all 0.3s ease;
  cursor: pointer;
  min-width: 0;

  &:hover {
    background-color: rgba(255, 255, 255, 0.15);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 1200px) {
    gap: 14px;
    padding: 8px 18px;
  }

  @media (max-width: 1024px) {
    gap: 12px;
    padding: 8px 16px;
  }

  @media (max-width: 768px) {
    gap: 8px;
    padding: 6px 12px;
  }

  @media (max-width: 480px) {
    padding: 4px;
    gap: 0;
  }
}

.user-details {
  text-align: right;
  min-width: 0;
  flex: 1;

  @media (max-width: 768px) {
    display: none;
  }

  .user-name-display {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.2;
    margin-bottom: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

    @media (max-width: 1200px) {
      font-size: 0.95rem;
      max-width: 180px;
    }

    @media (max-width: 1024px) {
      font-size: 0.9rem;
      max-width: 160px;
    }
  }

  .user-role-display {
    font-size: 0.75rem;
    opacity: 0.85;
    line-height: 1;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @media (max-width: 1200px) {
      font-size: 0.72rem;
    }

    @media (max-width: 1024px) {
      font-size: 0.7rem;
    }
  }
}

.user-avatar {
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  flex-shrink: 0;

  &:hover {
    border-color: rgba(255, 255, 255, 0.6);
    transform: scale(1.05);
  }

  @media (max-width: 1024px) {
    width: 40px;
    height: 40px;
  }

  @media (max-width: 768px) {
    width: 42px;
    height: 42px;
  }

  @media (max-width: 480px) {
    width: 36px;
    height: 36px;
  }
}

.dropdown-indicator {
  opacity: 0.7;
  transition: all 0.3s ease;
  flex-shrink: 0;

  .user-profile-section:hover & {
    opacity: 1;
    transform: rotate(180deg);
  }

  @media (max-width: 768px) {
    display: none;
  }
}

// Menu do perfil do usuário
.user-profile-menu {
  min-width: 320px;
  max-width: 380px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(0, 0, 0, 0.06);

  .profile-header {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    padding: 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .user-statistics {
    padding: 16px 20px;
    background: rgba(0, 123, 255, 0.03);
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);

    .statistics-grid {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }

  .profile-menu-item {
    padding: 14px 20px;
    transition: all 0.2s ease;
    cursor: pointer;

    &:hover {
      background-color: rgba(0, 123, 255, 0.08);
      transform: translateX(4px);
    }
  }

  .logout-menu-item {
    padding: 14px 20px;
    transition: all 0.2s ease;
    cursor: pointer;

    &:hover {
      background-color: rgba(220, 53, 69, 0.08);
      color: #dc3545;
      transform: translateX(4px);
    }
  }
}

// Tooltips personalizados
.tooltip-style {
  background: rgba(0, 0, 0, 0.85) !important;
  color: white !important;
  border-radius: 8px !important;
  font-size: 0.75rem !important;
  padding: 8px 12px !important;
  backdrop-filter: blur(10px) !important;
}

// Indicador de progresso
.loading-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1;
}

// Modal de pesquisa móvel
.mobile-search-dialog {
  .mobile-search-card {
    width: 100%;
    max-width: 400px;
    margin-top: 70px;
    border-radius: 16px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  }
}

// Cores dos headers baseadas no papel
.reader-header {
  background: linear-gradient(135deg, $reader-primary 0%, $reader-secondary 100%);
}

.librarian-header {
  background: linear-gradient(135deg, $librarian-primary 0%, $librarian-secondary 100%);
}

.admin-header {
  background: linear-gradient(135deg, $admin-primary 0%, $admin-secondary 100%);
}

// Avatares coloridos
.reader-avatar {
  background: linear-gradient(135deg, $reader-primary 0%, $reader-secondary 100%);
  color: white;
}

.librarian-avatar {
  background: linear-gradient(135deg, $librarian-primary 0%, $librarian-secondary 100%);
  color: white;
}

.admin-avatar {
  background: linear-gradient(135deg, $admin-primary 0%, $admin-secondary 100%);
  color: white;
}

// Modo escuro melhorado
body.body--dark {
  .main-layout {
    background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%);
  }

  .header-professional {
    border-bottom-color: rgba(255, 255, 255, 0.1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }

  .search-field {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.15);

    &:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.25);
    }

    &:focus-within {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.35);
    }
  }

  .user-profile-menu {
    background: #2a2a2a;
    border-color: rgba(255, 255, 255, 0.1);

    .profile-header {
      background: linear-gradient(135deg, #2a2a2a 0%, #1e1e1e 100%);
      border-bottom-color: rgba(255, 255, 255, 0.1);
    }

    .user-statistics {
      background: rgba(255, 255, 255, 0.03);
      border-bottom-color: rgba(255, 255, 255, 0.08);
    }

    .profile-menu-item {
      &:hover {
        background-color: rgba(255, 255, 255, 0.08);
      }
    }

    .logout-menu-item {
      &:hover {
        background-color: rgba(220, 53, 69, 0.15);
      }
    }
  }

  .tooltip-style {
    background: rgba(255, 255, 255, 0.9) !important;
    color: #1a1a1a !important;
  }
}

// Sidebar moderna
.sidebar-modern {
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);
}

.reader-sidebar {
  border-right: 3px solid $reader-primary;
}

.librarian-sidebar {
  border-right: 3px solid $librarian-primary;
}

.admin-sidebar {
  border-right: 3px solid $admin-primary;
}

// Header da sidebar
.sidebar-header {
  padding: 24px 16px;
  text-align: center;
  position: relative;

  .sidebar-avatar {
    margin-bottom: 12px;
    transition: all 0.3s ease;

    &:hover {
      transform: scale(1.05);
    }
  }

  .sidebar-user-info {
    .sidebar-user-name {
      font-weight: 600;
      font-size: 1rem;
      margin-bottom: 4px;
    }

    .sidebar-user-role {
      font-size: 0.8rem;
      opacity: 0.7;
    }
  }
}

.reader-sidebar-header {
  background: linear-gradient(135deg, rgba($reader-primary, 0.1) 0%, rgba($reader-secondary, 0.05) 100%);

  .sidebar-avatar {
    background: linear-gradient(135deg, $reader-primary 0%, $reader-secondary 100%);
    color: white;
  }
}

.librarian-sidebar-header {
  background: linear-gradient(135deg, rgba($librarian-primary, 0.1) 0%, rgba($librarian-secondary, 0.05) 100%);

  .sidebar-avatar {
    background: linear-gradient(135deg, $librarian-primary 0%, $librarian-secondary 100%);
    color: white;
  }
}

.admin-sidebar-header {
  background: linear-gradient(135deg, rgba($admin-primary, 0.1) 0%, rgba($admin-secondary, 0.05) 100%);

  .sidebar-avatar {
    background: linear-gradient(135deg, $admin-primary 0%, $admin-secondary 100%);
    color: white;
  }
}

// Menu da sidebar
.sidebar-scroll {
  height: calc(100vh - 200px);
}

.sidebar-menu {
  padding: 8px;

  .menu-header {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 16px 0 8px 0;
    padding: 8px 16px;
    border-radius: 8px;

    &.reader-header {
      background: linear-gradient(135deg, rgba($reader-primary, 0.1) 0%, rgba($reader-secondary, 0.05) 100%);
      color: $reader-primary;
    }

    &.librarian-header {
      background: linear-gradient(135deg, rgba($librarian-primary, 0.1) 0%, rgba($librarian-secondary, 0.05) 100%);
      color: $librarian-primary;
    }

    &.admin-header {
      background: linear-gradient(135deg, rgba($admin-primary, 0.1) 0%, rgba($admin-secondary, 0.05) 100%);
      color: $admin-primary;
    }
  }

  .menu-item {
    border-radius: 12px;
    margin: 4px 0;
    transition: all 0.2s ease;

    &:hover {
      background-color: rgba(0, 0, 0, 0.04);
      transform: translateX(4px);
    }

    &.active-menu-item {
      background: linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(66, 165, 245, 0.05) 100%);
      border-left: 4px solid #1976d2;
      font-weight: 600;
    }
  }
}

// Footer da sidebar
.sidebar-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);

  .logout-sidebar {
    border-radius: 12px;
    transition: all 0.2s ease;

    &:hover {
      background-color: rgba(244, 67, 54, 0.1);
      transform: translateX(4px);
    }
  }
}

// Painel de notificações
.notification-panel {
  background: white;

  .notification-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: #f5f5f5;
    border-bottom: 1px solid #e0e0e0;
  }
}

// Container de páginas
.page-container {
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
  min-height: 100vh;
}

// Melhorias para modo escuro - sidebar
body.body--dark {
  .sidebar-modern {
    background: linear-gradient(180deg, #1e1e1e 0%, #121212 100%);
  }

  .sidebar-header {
    background: rgba(255, 255, 255, 0.05);
  }

  .page-container {
    background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%);
  }

  .sidebar-menu {
    .menu-item {
      &:hover {
        background-color: rgba(255, 255, 255, 0.08);
      }
    }
  }
}

// Animações
.animated {
  animation-duration: 0.3s;
  animation-fill-mode: both;
}

.fadeIn {
  animation-name: fadeIn;
}

.fadeOut {
  animation-name: fadeOut;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeOut {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-20px); }
}
</style>

