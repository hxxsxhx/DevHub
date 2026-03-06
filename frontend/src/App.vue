<template>
  <v-app :theme="currentTheme">
    <v-app-bar
      app
      color="surface"
      flat
      class="main-navbar"
      height="64"
      elevation="0"
    >
      <!-- 하단 경계선 -->
      <div class="navbar-border"></div>
      
      <!-- 컨테이너 -->
      <div class="navbar-container">
        <!-- 로고 섹션 -->
        <div class="logo-section">
          <router-link to="/" class="logo-container">
            <div class="logo-icon">
              <v-icon size="24" color="primary">mdi-code-tags</v-icon>
            </div>
            <div class="logo-text">
              <span class="logo-main">DevHub</span>
              <span class="logo-sub">Code · Learn · Grow</span>
            </div>
          </router-link>
        </div>
        
        <!-- 메인 네비게이션 (중앙) -->
        <div class="nav-menu-center">
          <v-btn
            to="/"
            variant="text"
            class="nav-btn"
            :class="{ 'active': $route.path === '/' }"
          >
            문제 목록
          </v-btn>
          <v-btn
            to="/codingTest"
            variant="text"
            class="nav-btn"
            :class="{ 'active': $route.path === '/codingTest' }"
          >
            코딩테스트
          </v-btn>
          <v-btn
            to="/roadmap"
            variant="text"
            class="nav-btn"
            :class="{ 'active': $route.path === '/roadmap' }"
            v-if="$store.state.loginUser"
          >
            학습 로드맵
          </v-btn>
        </div>
        
        <!-- 오른쪽 영역 -->
        <div class="right-section">
          <!-- 테마 토글 버튼 -->
          <v-btn
            @click="toggleTheme"
            icon
            variant="text"
            class="theme-toggle-btn"
            size="small"
          >
            <v-icon size="20">
              {{ isDarkMode ? 'mdi-weather-sunny' : 'mdi-weather-night' }}
            </v-icon>
          </v-btn>
          
          <!-- 로그인된 사용자 영역 -->
          <div v-if="$store.state.loginUser" class="user-section">
            <v-menu offset-y>
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  variant="text"
                  class="user-menu-btn"
                  size="small"
                >
                  <span class="user-name">{{ $store.state.loginUser.name }}님</span>
                  <v-icon size="16" class="ml-1">mdi-chevron-down</v-icon>
                </v-btn>
              </template>
              <v-list class="user-dropdown-menu">
                <v-list-item to="/myPage" class="dropdown-item">
                  <template v-slot:prepend>
                    <v-icon size="18" color="text-secondary">mdi-account-cog</v-icon>
                  </template>
                  <v-list-item-title class="dropdown-text">마이페이지</v-list-item-title>
                </v-list-item>
                <v-divider></v-divider>
                <v-list-item @click="logout()" class="dropdown-item logout-item">
                  <template v-slot:prepend>
                    <v-icon size="18" color="error">mdi-logout</v-icon>
                  </template>
                  <v-list-item-title class="dropdown-text logout-text">로그아웃</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
          
          <!-- 비로그인 사용자 영역 -->
          <div v-else class="auth-section">
            <v-btn
              to="/login"
              variant="text"
              class="auth-btn"
              size="small"
            >
              로그인
            </v-btn>
            <v-btn
              to="/join"
              class="auth-btn signup-btn"
              size="small"
            >
              회원가입
            </v-btn>
          </div>
        </div>
      </div>
    </v-app-bar>
    
    <v-main class="main-content">
      <router-view/>
    </v-main>
  </v-app>
</template>

<script>
export default {
  name: 'App',
  data: () => ({
    //
  }),
  computed: {
    currentTheme() {
      return this.$store.getters['theme/currentTheme'];
    },
    isDarkMode() {
      return this.$store.getters['theme/isDarkMode'];
    }
  },
  async mounted() {
    // 테마 초기화
    this.$store.commit('theme/INIT_THEME');
    // Vuetify 테마 적용
    this.$vuetify.theme.global.name = this.currentTheme;
    
    await this.getUserInfo();
  },
  watch: {
    // 테마가 변경될 때 Vuetify 테마도 업데이트
    currentTheme(newTheme) {
      this.$vuetify.theme.global.name = newTheme;
    }
  },
  methods: {
    toggleTheme() {
      this.$store.commit('theme/TOGGLE_THEME');
    },
    async getUserInfo() {
      try {
        var response = await this.$axios.post("/api/users/info")
        if(response.data.isLogin) {
          this.$store.commit("login", response.data.user)
        } else {
          this.$store.commit("logout")
        }
      } catch (error) {
        console.error("사용자 정보 확인 중 오류:", error)
        this.$store.commit("logout")
      }
    },
    async logout() {
      try {
        var response = await this.$axios.post("/api/users/logout")
        if(response.data.success) {
          this.$store.commit("logout")
          this.$router.push("/")
          this.$nextTick(() => {
            alert("로그아웃 되었습니다.")
          })
        }
      } catch (error) {
        console.error("로그아웃 중 오류:", error)
        this.$store.commit("logout")
        this.$router.push("/")
      }
    }
  }
}
</script>

<style scoped>
.main-navbar {
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  z-index: 1000;
}

.navbar-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 100%;
}

/* 로고 섹션 */
.logo-section {
  flex-shrink: 0;
}

.logo-container {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: inherit;
  transition: opacity 0.2s ease;
}

.logo-container:hover {
  opacity: 0.8;
}

.logo-icon {
  margin-right: 12px;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 8px;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-main {
  font-size: 20px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  line-height: 1;
  letter-spacing: 0.5px;
}

.logo-sub {
  font-size: 9px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-secondary));
  letter-spacing: 0.5px;
  margin-top: 1px;
}

/* 중앙 네비게이션 */
.nav-menu-center {
  display: flex;
  align-items: center;
  gap: 0;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.nav-btn {
  color: rgb(var(--v-theme-text-secondary)) !important;
  text-transform: none !important;
  font-weight: 500;
  font-size: 15px;
  border-radius: 0;
  padding: 16px 24px;
  transition: all 0.2s ease;
  position: relative;
  min-height: 64px;
}

.nav-btn:hover {
  color: rgb(var(--v-theme-primary)) !important;
  background: transparent !important;
}

.nav-btn.active {
  color: rgb(var(--v-theme-primary)) !important;
  font-weight: 600;
}

.nav-btn.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgb(var(--v-theme-primary));
}

/* 오른쪽 섹션 */
.right-section {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 8px;
}

/* 테마 토글 버튼 */
.theme-toggle-btn {
  color: rgb(var(--v-theme-text-secondary)) !important;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.theme-toggle-btn:hover {
  background: rgb(var(--v-theme-surface-light)) !important;
  color: rgb(var(--v-theme-primary)) !important;
}

/* 사용자 섹션 */
.user-section {
  display: flex;
  align-items: center;
}

.user-menu-btn {
  color: rgb(var(--v-theme-text-primary)) !important;
  text-transform: none !important;
  font-weight: 500;
  font-size: 14px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
  min-width: auto;
  display: flex;
  align-items: center;
}

.user-menu-btn:hover {
  background: rgb(var(--v-theme-surface-light)) !important;
}

.user-name {
  color: rgb(var(--v-theme-text-primary));
  font-weight: 500;
  font-size: 14px;
}

.user-dropdown-menu {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  min-width: 160px;
  padding: 8px 0;
  margin-top: 8px;
}

.dropdown-item {
  padding: 12px 16px;
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.dropdown-item:hover {
  background: rgb(var(--v-theme-surface-light));
}

.logout-item:hover {
  background: rgba(239, 68, 68, 0.1);
}

.dropdown-text {
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  margin-left: 8px;
}

.logout-text {
  color: rgb(var(--v-theme-error));
}

/* 인증 섹션 - 분리된 버튼들 */
.auth-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 로그인 버튼 개선 */
.auth-btn {
  color: rgb(var(--v-theme-text-primary)) !important;
  text-transform: none !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  padding: 10px 20px !important;
  border-radius: 8px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  min-width: auto !important;
  height: 36px !important;
  position: relative;
  overflow: hidden;
}

.auth-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.auth-btn:hover::before {
  left: 100%;
}

.auth-btn:hover {
  color: rgb(var(--v-theme-primary)) !important;
  background: rgba(var(--v-theme-primary), 0.1) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.2);
}

/* 회원가입 버튼 개선 */
.signup-btn {
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)), rgb(var(--v-theme-primary-darken-1))) !important;
  color: white !important;
  text-transform: none !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  padding: 10px 20px !important;
  border-radius: 8px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  min-width: auto !important;
  height: 36px !important;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.3);
}

.signup-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.signup-btn:hover::before {
  left: 100%;
}

.signup-btn:hover {
  background: linear-gradient(135deg, rgb(var(--v-theme-primary-darken-1)), rgb(var(--v-theme-primary))) !important;
  color: white !important;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(var(--v-theme-primary), 0.4);
}

/* 메인 콘텐츠 */
.main-content {
  padding-top: 0;
  background: rgb(var(--v-theme-background));
  min-height: 100vh;
}

/* 반응형 디자인 */
@media (max-width: 1200px) {
  .navbar-container {
    padding: 0 20px;
  }
  .nav-btn {
    padding: 16px 20px;
    font-size: 14px;
  }
}

@media (max-width: 960px) {
  .nav-menu-center {
    display: none;
  }
  .navbar-container {
    justify-content: space-between;
  }
  .logo-sub {
    display: none;
  }
}

@media (max-width: 600px) {
  .navbar-container {
    padding: 0 16px;
  }
  .logo-main {
    font-size: 18px;
  }
  .user-name {
    display: none;
  }
  
  .auth-section {
    gap: 8px;
  }
  
  .auth-btn,
  .signup-btn {
    font-size: 13px !important;
    padding: 8px 16px !important;
    height: 32px !important;
  }
}

@media (max-width: 480px) {
  .logo-text {
    display: none;
  }
  .logo-icon {
    margin-right: 0;
  }
}
</style>