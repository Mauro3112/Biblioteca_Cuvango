const routes = [
  // Rotas de autenticação (com AuthLayout)
  {
    path: '/auth',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        component: () => import('pages/LoginPage.vue'),
        meta: { requiresGuest: true }
      },
      {
        path: 'register',
        component: () => import('pages/RegisterPage.vue'),
        meta: { requiresGuest: true }
      },
      {
        path: 'forgot-password',
        component: () => import('pages/ForgotPasswordPage.vue'),
        meta: { requiresGuest: true }
      },
      {
        path: 'reset-password/:token',
        component: () => import('pages/ResetPasswordPage.vue'),
        meta: { requiresGuest: true }
      }
    ]
  },

  // Redirecionamentos para as novas rotas
  {
    path: '/login',
    redirect: '/auth/login'
  },
  {
    path: '/register',
    redirect: '/auth/register'
  },
  {
    path: '/forgot-password',
    redirect: '/auth/forgot-password'
  },

  // Rotas principais (com layout e autenticação)
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        component: () => import('pages/IndexPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'profile',
        component: () => import('pages/ProfilePage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'books',
        component: () => import('pages/BooksPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'my-loans',
        component: () => import('pages/MyLoansPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'read/:bookId/:loanId?',
        name: 'BookReader',
        component: () => import('pages/BookReaderPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'my-reservations',
        component: () => import('pages/MyReservationsPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'my-fines',
        component: () => import('pages/FinesPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'history',
        component: () => import('pages/HistoryPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'help',
        component: () => import('pages/HelpPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'manage-books',
        component: () => import('pages/ManageBooksPage.vue'),
        meta: { requiresAuth: true, requiresLibrarian: true }
      },
      {
        path: '/loans',
        component: () => import('pages/LoansPage.vue'),
        meta: { requiresAuth: true, requiresLibrarian: true }
      },
      {
        path: '/reservations',
        component: () => import('pages/ReservationsPage.vue'),
        meta: { requiresAuth: true, requiresLibrarian: true }
      },
      {
        path: '/reports',
        component: () => import('pages/ReportsPage.vue'),
        meta: { requiresAuth: true, requiresLibrarian: true }
      },
      {
        path: '/users',
        component: () => import('pages/UsersPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: '/system',
        component: () => import('pages/SystemPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: '/audit',
        component: () => import('pages/AuditPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
