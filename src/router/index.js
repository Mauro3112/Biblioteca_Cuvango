import { defineRouter } from '#q-app/wrappers'
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useAuthStore } from 'src/stores/auth'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE)
  })

  // Guards de rota para autenticação
  Router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore()

    // Inicializar autenticação se ainda não foi feito
    if (!authStore.initialized) {
      await authStore.initialize()
    }

    const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
    const requiresGuest = to.matched.some(record => record.meta.requiresGuest)
    const requiresLibrarian = to.matched.some(record => record.meta.requiresLibrarian)
    const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
    const requiredRole = to.meta.requiredRole
    const requiredPermission = to.meta.requiredPermission

    // Verificar se a rota requer autenticação
    if (requiresAuth && !authStore.isAuthenticated) {
      next({
        path: '/auth/login',
        query: { redirect: to.fullPath }
      })
      return
    }

    // Verificar se a rota é apenas para visitantes
    if (requiresGuest && authStore.isAuthenticated) {
      next('/')
      return
    }

    // Verificar se requer acesso de bibliotecário
    if (requiresLibrarian && !authStore.isLibrarian) {
      console.error('Acesso negado - Rota requer bibliotecário:', to.path)
      next({
        path: '/',
        query: { error: 'access_denied' }
      })
      return
    }

    // Verificar se requer acesso de administrador
    if (requiresAdmin && !authStore.isAdmin) {
      console.error('Acesso negado - Rota requer administrador:', to.path)
      next({
        path: '/',
        query: { error: 'access_denied' }
      })
      return
    }

    // Verificar role necessária
    if (requiredRole && !authStore.hasRole(requiredRole)) {
      next({
        path: '/403', // Página de acesso negado
        query: { reason: 'insufficient_role' }
      })
      return
    }

    // Verificar permissão necessária
    if (requiredPermission && !authStore.hasPermission(requiredPermission)) {
      next({
        path: '/403',
        query: { reason: 'insufficient_permission' }
      })
      return
    }

    // Permitir navegação
    next()
  })

  return Router
})
