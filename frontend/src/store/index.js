// src/store/index.js
import { createStore } from 'vuex'
import theme from './theme'

export default createStore({
  state: {
    loginUser: null
  },
  getters: {
  },
  mutations: {
    login(state, user) {
      state.loginUser = user
    },
    logout(state) {
      state.loginUser = null
    }
  },
  actions: {
  },
  modules: {
    theme
  }
})