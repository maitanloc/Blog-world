import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeFeed from '../views/HomeFeed.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import ForgotPassword from '../views/ForgotPassword.vue'
import CreatePost from '../views/CreatePost.vue'
import PostEdit from '../views/PostEdit.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeFeed
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { guest: true, authGroup: true }
    },
    {
      path: '/register',
      name: 'register',
      component: Register,
      meta: { guest: true, authGroup: true }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPassword,
      meta: { guest: true, authGroup: true }
    },
    {
       path: '/create',
       name: 'create-post',
       component: CreatePost,
       meta: { requiresAuth: true }
    },
    {
       path: '/post/edit/:id',
       name: 'post-edit',
       component: PostEdit,
       meta: { requiresAuth: true }
    },
    {
       path: '/post/:id',
       name: 'post-detail',
       component: () => import('../views/PostDetail.vue'),
    },
    {
       path: '/profile',
       name: 'profile',
       component: () => import('../views/Profile.vue'),
       meta: { requiresAuth: true }
    },
    // Public profile of any user
    {
       path: '/user/:id',
       name: 'user-profile',
       component: () => import('../views/UserProfile.vue'),
    },
    // Search Results
    {
       path: '/search',
       name: 'search',
       component: () => import('../views/SearchResults.vue'),
    },
    // Direct Messaging
    {
       path: '/messages',
       name: 'messages',
       component: () => import('../views/Messages.vue'),
       meta: { requiresAuth: true }
    },
    // ─── Settings ─────────────────────────────────────────────
    {
      path: '/settings',
      component: () => import('../views/Settings.vue'),
      meta: { requiresAuth: true },
      redirect: '/settings/profile',
      children: [
        { path: 'profile',       name: 'settings-profile',       component: () => import('../views/settings/Profile.vue') },
        { path: 'account',       name: 'settings-account',       component: () => import('../views/settings/Account.vue') },
        { path: 'privacy',       name: 'settings-privacy',       component: () => import('../views/settings/Privacy.vue') },
        { path: 'appearance',    name: 'settings-appearance',    component: () => import('../views/settings/Appearance.vue') },
        { path: 'notifications', name: 'settings-notifications', component: () => import('../views/settings/Notifications.vue') },
        { path: 'stats',         name: 'settings-stats',         component: () => import('../views/settings/Stats.vue') },
        { path: 'data',          name: 'settings-data',          component: () => import('../views/settings/Data.vue') },
        { path: 'danger',        name: 'settings-danger',        component: () => import('../views/settings/Danger.vue') },
      ]
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  }
})

// Route Guard
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login')
    } else if (to.meta.guest && authStore.isAuthenticated) {
        next('/')
    } else {
        next()
    }
})

export default router
