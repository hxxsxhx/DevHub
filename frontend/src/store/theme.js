// src/store/theme.js
export default {
  namespaced: true,
  state: {
    isDarkMode: false
  },
  mutations: {
    TOGGLE_THEME(state) {
      state.isDarkMode = !state.isDarkMode;
      // localStorage에 테마 설정 저장
      localStorage.setItem('theme', state.isDarkMode ? 'dark' : 'light');
    },
    SET_THEME(state, isDark) {
      state.isDarkMode = isDark;
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    },
    INIT_THEME(state) {
      // localStorage에서 테마 설정 불러오기, 기본값은 light
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        state.isDarkMode = savedTheme === 'dark';
      } else {
        // 시스템 테마 감지 (선택사항)
        state.isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    }
  },
  getters: {
    currentTheme: state => state.isDarkMode ? 'dark' : 'light',
    isDarkMode: state => state.isDarkMode
  }
}