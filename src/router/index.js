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
      meta: { guest: true }
    },
    {
      path: '/register',
      name: 'register',
      component: Register,
      meta: { guest: true }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPassword,
      meta: { guest: true }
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
