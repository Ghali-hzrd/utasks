import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import BoardsView from '../views/BoardsView.vue'
import BoardDetailsView from '../views/BoardDetailsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/boards',
      name: 'boards',
      component: BoardsView,
    },
    {
      path: '/boards/:boardId',
      name: 'board-details',
      component: BoardDetailsView,
    },
  ],
})

export default router
