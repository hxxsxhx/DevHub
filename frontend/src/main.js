// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import vuetify from './plugins/vuetify'
import { loadFonts } from './plugins/webfontloader'
import axios from "axios"

// 글로벌 테마 스타일 import
import './styles/theme.css'

loadFonts()

var app = createApp(App)
  .use(router)
  .use(store)
  .use(vuetify)

app.config.globalProperties.$axios = axios
app.mount('#app')