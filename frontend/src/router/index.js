import { createRouter, createWebHashHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import Join from '../views/Join.vue'
import Login from '../views/Login.vue'
import Problem from '../views/Problem.vue'
import WriteProblem from '../views/WriteProblem.vue'
import CodingTest from '../views/CodingTest.vue'
import MyPage from '../views/MyPage.vue'
import RoadMap from '../views/RoadMap.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/join',
    component: Join
  },
  {
    path: '/login',
    component: Login
  },
  {
    path: '/writeProblem',
    component: WriteProblem
  },
  {
    path: '/problem/:no',
    component: Problem
  },
  {
    path: '/codingTest',
    component: CodingTest
  },
  {
    path: '/myPage',
    component: MyPage
  },
  {
    path: '/roadmap',
    component: RoadMap
  },
  {
    path: '/about',
    name: 'about',
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router