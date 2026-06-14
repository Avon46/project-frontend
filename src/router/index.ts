import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import UpdTime from '@/views/UpdTime.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/upd-time',
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/upd-time',
      name: 'upd-time',
      component: UpdTime,
      meta: {
        requiresAuth: true,
      },
    },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('accessToken')

  if (to.meta.requiresAuth && !token) {
    return {
      name: 'login',
    }
  }

  if (to.name === 'login' && token) {
    return {
      name: 'upd-time',
    }
  }
})

export default router
