<template>
  <div class="login-container">
    <!-- 메인 컨테이너 -->
    <div class="main-wrapper">
      <!-- 왼쪽 히어로 섹션 -->
      <div class="hero-section">
        <div class="hero-content">
          <!-- 브랜드 로고 -->
          <div class="brand-header">
            <div class="brand-logo">
              <v-icon size="32" color="white">mdi-code-tags</v-icon>
            </div>
            <div class="brand-text">
              <h1 class="brand-name">DevHub</h1>
              <span class="brand-sub">Code · Learn · Grow</span>
            </div>
          </div>

          <!-- 메인 메시지 -->
          <div class="hero-message">
            <h2 class="hero-title">
              안녕하세요, 개발자의 성장을 돕는<br>
              <span class="highlight">DevHub</span>입니다.
            </h2>
            <p class="hero-subtitle">
              AI 기반 코딩테스트와 실시간 학습 로드맵으로<br>
              당신의 개발 실력을 한 단계 끌어올려보세요.
            </p>
          </div>

          <!-- 일러스트레이션 영역 -->
          <div class="illustration">
            <div class="floating-element code-element">
              <v-icon size="24" color="rgba(255,255,255,0.9)">mdi-code-braces</v-icon>
            </div>
            <div class="floating-element laptop-element">
              <v-icon size="48" color="rgba(255,255,255,0.8)">mdi-laptop</v-icon>
            </div>
            <div class="floating-element chart-element">
              <v-icon size="20" color="rgba(255,255,255,0.7)">mdi-chart-line</v-icon>
            </div>
            <div class="floating-element lightbulb-element">
              <v-icon size="16" color="rgba(255,255,255,0.6)">mdi-lightbulb</v-icon>
            </div>
            <div class="floating-element rocket-element">
              <v-icon size="28" color="rgba(255,255,255,0.9)">mdi-rocket</v-icon>
            </div>
          </div>

          <!-- 기능 소개 -->
          <div class="features-preview">
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-robot</v-icon>
              <span>AI 맞춤형 문제 생성</span>
            </div>
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-map-marker-path</v-icon>
              <span>실시간 학습 로드맵</span>
            </div>
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-account-group</v-icon>
              <span>개발자 커뮤니티</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 오른쪽 로그인 폼 -->
      <div class="form-section">
        <div class="form-container">
          <!-- 상태 알림 -->
          <div v-if="successMessage" class="status-alert success-alert">
            <v-icon left size="16" color="#10b981">mdi-check-circle</v-icon>
            {{ successMessage }}
          </div>

          <!-- 로그인 폼 헤더 -->
          <div class="form-header">
            <h3 class="form-title">DevHub 로그인</h3>
            <p class="form-subtitle">계정에 로그인하여 시작하세요</p>
          </div>

          <!-- 로그인 폼 -->
          <div class="login-form">
            <div class="input-group">
              <label class="input-label">아이디</label>
              <div class="input-wrapper">
                <v-icon class="input-icon" size="18" color="#9ca3af">mdi-account</v-icon>
                <input
                  v-model="user.id"
                  type="text"
                  placeholder="아이디를 입력해 주세요"
                  class="custom-input"
                  :class="{ 'error': errors.id.length > 0 }"
                  @input="clearError('id')"
                />
              </div>
              <div v-if="errors.id.length > 0" class="error-message">
                {{ errors.id[0] }}
              </div>
            </div>

            <div class="input-group">
              <label class="input-label">비밀번호</label>
              <div class="input-wrapper">
                <v-icon class="input-icon" size="18" color="#9ca3af">mdi-lock</v-icon>
                <input
                  v-model="user.password"
                  type="password"
                  placeholder="비밀번호를 입력해 주세요"
                  class="custom-input"
                  :class="{ 'error': errors.password.length > 0 }"
                  @input="clearError('password')"
                  @keyup.enter="login()"
                />
                <v-icon class="password-icon" size="18" color="#d1d5db">mdi-eye-off</v-icon>
              </div>
              <div v-if="errors.password.length > 0" class="error-message">
                {{ errors.password[0] }}
              </div>
            </div>

            <button
              @click="login()"
              :disabled="isLoading || !user.id.trim() || !user.password.trim()"
              class="login-button"
              :class="{ 'loading': isLoading }"
            >
              <v-progress-circular
                v-if="isLoading"
                indeterminate
                size="20"
                width="2"
                color="white"
                class="mr-2"
              ></v-progress-circular>
              <span v-if="!isLoading">로그인</span>
              <span v-else>로그인 중...</span>
            </button>
          </div>

          <!-- 회원가입 섹션 -->
          <div class="signup-section">
            <div class="signup-header">
              <span class="signup-text">아직 회원이 아니신가요?</span>
            </div>
            
            <button
              @click="goToSignup"
              class="signup-button"
            >
              회원가입
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: {
        id: "",
        password: ""
      },
      isLoading: false,
      successMessage: "",
      errors: {
        id: [],
        password: []
      }
    }
  },
  methods: {
    clearError(field) {
      this.errors[field] = [];
    },

    validateForm() {
      this.errors = { id: [], password: [] };
      let isValid = true;

      if (!this.user.id.trim()) {
        this.errors.id.push("아이디를 입력해주세요");
        isValid = false;
      }

      if (!this.user.password.trim()) {
        this.errors.password.push("비밀번호를 입력해주세요");
        isValid = false;
      }

      return isValid;
    },

    async login() {
      if (!this.validateForm()) {
        return;
      }

      this.isLoading = true;

      try {
        const response = await this.$axios.post("/api/users/login", this.user);
        
        if (response.data.success) {
          this.$store.commit("login", response.data.user);
          this.successMessage = "로그인이 완료되었습니다!";
          
          setTimeout(() => {
            this.$router.push("/");
          }, 1000);
        } else {
          this.errors.password.push(response.data.message || "로그인에 실패했습니다");
          this.user.password = "";
        }
      } catch (error) {
        console.error("로그인 중 오류 발생:", error);
        this.errors.password.push("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
      } finally {
        this.isLoading = false;
      }
    },

    goToSignup() {
      this.$router.push("/join");
    }
  },
  
  created() {
    if (this.$store.state.loginUser) {
      this.$router.push("/");
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 84px 20px 20px 20px; /* 상단바 높이만큼 여백 추가 */
  transition: var(--theme-transition);
}

.main-wrapper {
  display: flex;
  width: 100%;
  max-width: 1200px;
  min-height: 600px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 16px;
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  transition: var(--theme-transition);
}

/* 히어로 섹션 */
.hero-section {
  flex: 1;
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)) 0%, rgb(var(--v-theme-primary-darken-1)) 50%, rgb(var(--v-theme-primary-darken-1)) 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
  max-width: 400px;
}

.brand-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40px;
}

.brand-logo {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 12px;
  margin-right: 12px;
  backdrop-filter: blur(10px);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 28px;
  font-weight: 700;
  margin: 0;
  letter-spacing: 0.5px;
  line-height: 1;
}

.brand-sub {
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 0.5px;
  margin-top: 2px;
}

.hero-message {
  margin-bottom: 40px;
}

.hero-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 16px;
}

.highlight {
  color: rgb(var(--v-theme-accent));
  font-weight: 700;
}

.hero-subtitle {
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.9;
  margin: 0;
}

/* 일러스트레이션 */
.illustration {
  position: relative;
  height: 120px;
  margin: 40px 0;
}

.floating-element {
  position: absolute;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 12px;
  backdrop-filter: blur(10px);
  animation: float 6s ease-in-out infinite;
}

.code-element {
  top: 10px;
  left: 20px;
  animation-delay: 0s;
}

.laptop-element {
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  animation-delay: 1s;
}

.chart-element {
  top: 20px;
  right: 30px;
  animation-delay: 2s;
}

.lightbulb-element {
  bottom: 40px;
  left: 30px;
  animation-delay: 3s;
}

.rocket-element {
  bottom: 20px;
  right: 20px;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.features-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  opacity: 0.9;
}

/* 폼 섹션 */
.form-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: rgb(var(--v-theme-surface));
  transition: var(--theme-transition);
}

.form-container {
  width: 100%;
  max-width: 400px;
}

.status-alert {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  transition: var(--theme-transition);
}

.success-alert {
  background: rgba(var(--v-theme-success), 0.1);
  color: rgb(var(--v-theme-success));
  border: 1px solid rgba(var(--v-theme-success), 0.3);
}

.form-header {
  text-align: center;
  margin-bottom: 32px;
}

.form-title {
  font-size: 24px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
  transition: var(--theme-transition);
}

.form-subtitle {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
  transition: var(--theme-transition);
}

.login-form {
  margin-bottom: 32px;
}

.input-group {
  margin-bottom: 20px;
}

.input-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 8px;
  transition: var(--theme-transition);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  z-index: 1;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.password-icon {
  position: absolute;
  right: 16px;
  cursor: pointer;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.password-icon:hover {
  color: rgb(var(--v-theme-primary));
}

.custom-input {
  width: 100%;
  padding: 16px 48px 16px 48px;
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  font-size: 16px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-primary));
  transition: var(--theme-transition);
}

.custom-input:focus {
  outline: none;
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.1);
}

.custom-input.error {
  border-color: rgb(var(--v-theme-error));
}

.custom-input::placeholder {
  color: rgb(var(--v-theme-text-disabled));
}

.error-message {
  margin-top: 6px;
  font-size: 13px;
  color: rgb(var(--v-theme-error));
  transition: var(--theme-transition);
}

.login-button {
  width: 100%;
  padding: 16px;
  background: rgb(var(--v-theme-secondary));
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--theme-transition);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-button:hover:not(:disabled) {
  background: rgb(var(--v-theme-secondary-darken-1));
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.signup-section {
  margin-bottom: 24px;
  text-align: center;
}

.signup-header {
  margin-bottom: 12px;
}

.signup-text {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  font-weight: 500;
  transition: var(--theme-transition);
}

.signup-button {
  width: 100%;
  padding: 14px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-primary));
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: var(--theme-transition);
}

.signup-button:hover {
  border-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-primary));
  transform: translateY(-1px);
  box-shadow: var(--shadow);
}

.sns-section {
  margin-bottom: 24px;
}

.sns-header {
  text-align: center;
  margin-bottom: 16px;
}

.sns-text {
  font-size: 13px;
  color: rgb(var(--v-theme-text-disabled));
  transition: var(--theme-transition);
}

.sns-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.sns-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: var(--theme-transition);
  min-width: 80px;
}

.sns-button.google {
  background: #ea4335;
  color: white;
}

.sns-button.github {
  background: #24292e;
  color: white;
}

.sns-button.kakao {
  background: #fee500;
  color: #3c1e1e;
}

.sns-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.sns-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.google-icon {
  background: white;
  color: #ea4335;
  font-weight: bold;
  font-size: 14px;
}

.kakao-icon {
  background: #3c1e1e;
  color: #fee500;
  font-weight: bold;
  font-size: 14px;
}

.sns-button span {
  font-size: 12px;
  font-weight: 500;
}

.footer-links {
  text-align: center;
  font-size: 12px;
  color: rgb(var(--v-theme-text-disabled));
  transition: var(--theme-transition);
}

.footer-link {
  color: rgb(var(--v-theme-text-secondary));
  text-decoration: none;
  transition: var(--theme-transition);
}

.footer-link:hover {
  color: rgb(var(--v-theme-primary));
}

.separator {
  margin: 0 8px;
}

/* 다크 모드에서 SNS 버튼 조정 */
.v-theme--dark .sns-button.google {
  background: #ea4335;
}

.v-theme--dark .sns-button.github {
  background: #f6f8fa;
  color: #24292e;
}

.v-theme--dark .sns-button.kakao {
  background: #fee500;
  color: #3c1e1e;
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .main-wrapper {
    flex-direction: column;
    max-width: 500px;
  }

  .hero-section {
    padding: 40px 30px;
  }

  .form-section {
    padding: 30px;
  }

  .illustration {
    height: 80px;
  }
}

@media (max-width: 768px) {
  .login-container {
    padding: 16px;
  }

  .main-wrapper {
    border-radius: 12px;
  }

  .hero-section {
    padding: 30px 20px;
  }

  .form-section {
    padding: 20px;
  }

  .hero-title {
    font-size: 20px;
  }

  .brand-name {
    font-size: 24px;
  }

  .sns-buttons {
    flex-direction: column;
  }

  .sns-button {
    flex-direction: row;
    justify-content: flex-start;
    gap: 12px;
    padding: 12px 16px;
  }
}

@media (max-width: 480px) {
  .hero-content {
    max-width: 280px;
  }

  .form-container {
    max-width: 320px;
  }

  .custom-input {
    font-size: 16px; /* iOS zoom 방지 */
  }
}
</style>