<template>
  <div class="join-container">
    <!-- 메인 컨테이너 -->
    <div class="main-wrapper">
      <!-- 왼쪽 히어로 섹션 -->
      <div class="hero-section">
        <div class="hero-content" ref="heroContent">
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
              개발자로서의 여정을<br>
              <span class="highlight">DevHub</span>와 함께 시작하세요
            </h2>
            <p class="hero-subtitle">
              AI 기반 맞춤형 학습과 실시간 로드맵으로<br>
              당신만의 개발 스토리를 만들어보세요.
            </p>
          </div>

          <!-- 일러스트레이션 영역 -->
          <div class="illustration">
            <div class="floating-element user-element">
              <v-icon size="24" color="rgba(255,255,255,0.9)">mdi-account-plus</v-icon>
            </div>
            <div class="floating-element rocket-element">
              <v-icon size="48" color="rgba(255,255,255,0.8)">mdi-rocket-launch</v-icon>
            </div>
            <div class="floating-element heart-element">
              <v-icon size="20" color="rgba(255,255,255,0.7)">mdi-heart</v-icon>
            </div>
            <div class="floating-element star-element">
              <v-icon size="16" color="rgba(255,255,255,0.6)">mdi-star</v-icon>
            </div>
            <div class="floating-element trophy-element">
              <v-icon size="28" color="rgba(255,255,255,0.9)">mdi-trophy</v-icon>
            </div>
          </div>

          <!-- 회원가입 혜택 -->
          <div class="features-preview">
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-gift</v-icon>
              <span>무료 AI 문제 생성</span>
            </div>
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-chart-timeline</v-icon>
              <span>개인 맞춤 학습 로드맵</span>
            </div>
            <div class="feature-item">
              <v-icon size="16" color="rgba(255,255,255,0.8)">mdi-trophy</v-icon>
              <span>실시간 랭킹 참여</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 오른쪽 회원가입 폼 -->
      <div class="form-section" ref="formSection">
        <div class="form-container">
          <!-- 상태 알림 -->
          <div v-if="successMessage" class="status-alert success-alert">
            <v-icon left size="16" color="#10b981">mdi-check-circle</v-icon>
            {{ successMessage }}
          </div>

          <!-- 회원가입 폼 헤더 -->
          <div class="form-header">
            <h3 class="form-title">DevHub 회원가입</h3>
            <p class="form-subtitle">개발자 여정의 첫 걸음을 시작해보세요</p>
          </div>

          <!-- 회원가입 폼 -->
          <div class="join-form">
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
              <label class="input-label">이름</label>
              <div class="input-wrapper">
                <v-icon class="input-icon" size="18" color="#9ca3af">mdi-card-account-details</v-icon>
                <input
                  v-model="user.name"
                  type="text"
                  placeholder="이름을 입력해 주세요"
                  class="custom-input"
                  :class="{ 'error': errors.name.length > 0 }"
                  @input="clearError('name')"
                />
              </div>
              <div v-if="errors.name.length > 0" class="error-message">
                {{ errors.name[0] }}
              </div>
            </div>

            <div class="input-group">
              <label class="input-label">비밀번호</label>
              <div class="input-wrapper">
                <v-icon class="input-icon" size="18" color="#9ca3af">mdi-lock</v-icon>
                <input
                  v-model="user.password"
                  type="password"
                  placeholder="비밀번호를 입력해 주세요 (6자 이상)"
                  class="custom-input"
                  :class="{ 'error': errors.password.length > 0 }"
                  @input="clearError('password')"
                />
                <v-icon class="password-icon" size="18" color="#d1d5db">mdi-eye-off</v-icon>
              </div>
              <div v-if="errors.password.length > 0" class="error-message">
                {{ errors.password[0] }}
              </div>
            </div>

            <div class="input-group">
              <label class="input-label">비밀번호 확인</label>
              <div class="input-wrapper">
                <v-icon class="input-icon" size="18" color="#9ca3af">mdi-lock-check</v-icon>
                <input
                  v-model="user.password2"
                  type="password"
                  placeholder="비밀번호를 다시 입력해 주세요"
                  class="custom-input"
                  :class="{ 'error': errors.password2.length > 0 }"
                  @input="clearError('password2')"
                />
                <v-icon class="password-icon" size="18" color="#d1d5db">mdi-eye-off</v-icon>
              </div>
              <div v-if="errors.password2.length > 0" class="error-message">
                {{ errors.password2[0] }}
              </div>
            </div>

            <!-- 관심분야 섹션 -->
            <div class="interest-section">
              <label class="input-label">
                <v-icon size="16" color="#2563eb" class="mr-1">mdi-heart</v-icon>
                관심분야 (선택사항)
              </label>
              <p class="interest-description">
                관심분야를 선택하시면 맞춤형 학습 로드맵을 제공해드려요 (최대 3개)
              </p>
              
              <div class="selection-info">
                <span class="selection-count">{{ selectedInterests.length }}/3개 선택됨</span>
                <button
                  v-if="selectedInterests.length > 0"
                  @click="clearAllInterests"
                  class="clear-btn"
                >
                  전체 해제
                </button>
              </div>

              <div class="interests-grid">
                <div
                  v-for="interest in interestOptions"
                  :key="interest"
                  class="interest-card"
                  :class="{
                    'selected': selectedInterests.includes(interest),
                    'disabled': !selectedInterests.includes(interest) && selectedInterests.length >= 3
                  }"
                  @click="toggleInterest(interest)"
                >
                  <span class="interest-text">{{ interest }}</span>
                  <v-icon
                    v-if="selectedInterests.includes(interest)"
                    size="14"
                    color="white"
                    class="check-icon"
                  >
                    mdi-check
                  </v-icon>
                </div>
              </div>

              <div v-if="selectedInterests.length > 0" class="selected-display">
                <div class="selected-header">
                  <v-icon size="14" color="#2563eb">mdi-bookmark</v-icon>
                  <span>선택된 관심분야</span>
                </div>
                <div class="selected-chips">
                  <div
                    v-for="interest in selectedInterests"
                    :key="interest"
                    class="selected-chip"
                  >
                    {{ interest }}
                    <v-icon
                      @click.stop="removeInterest(interest)"
                      size="12"
                      color="#6b7280"
                      class="remove-icon"
                    >
                      mdi-close
                    </v-icon>
                  </div>
                </div>
              </div>
            </div>

            <button
              @click="join()"
              :disabled="isLoading || !isFormValid"
              class="join-button"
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
              <span v-if="!isLoading">회원가입하기</span>
              <span v-else>가입 처리 중...</span>
            </button>
          </div>

          <!-- 로그인 섹션 -->
          <div class="login-section">
            <div class="login-header">
              <span class="login-text">이미 회원이신가요?</span>
            </div>
            
            <button
              @click="goToLogin"
              class="login-button"
            >
              로그인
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
        name: "",
        password: "",
        password2: ""
      },
      selectedInterests: [],
      isLoading: false,
      successMessage: "",
      errors: {
        id: [],
        name: [],
        password: [],
        password2: []
      },
      interestOptions: [
        "서버/백엔드", "프론트엔드", "웹 풀스택",
        "안드로이드 앱", "아이폰 앱", "머신러닝",
        "인공지능(AI)", "데이터 엔지니어", "DBA",
        "모바일 개발", "게임 클라이언트", "게임 서버",
        "시스템/네트워크", "시스템 소프트웨어", "데브옵스",
        "인터넷 보안", "임베디드 소프트웨어",
        "로보틱스 미들웨어", "QA", "사물인터넷(IoT)",
        "응용 프로그램", "블록체인", "개발PM", "웹 퍼블리싱",
        "크로스 플랫폼", "VR/AR/3D", "ERP", "그래픽스",
        "데이터 분석"
      ]
    }
  },
  computed: {
    isFormValid() {
      return this.user.id.trim() && 
             this.user.name.trim() && 
             this.user.password.trim() && 
             this.user.password2.trim();
    }
  },
  methods: {
    clearError(field) {
      this.errors[field] = [];
    },

    validateForm() {
      this.errors = { id: [], name: [], password: [], password2: [] };
      let isValid = true;

      if (!this.user.id.trim()) {
        this.errors.id.push("아이디를 입력해주세요");
        isValid = false;
      }

      if (!this.user.name.trim()) {
        this.errors.name.push("이름을 입력해주세요");
        isValid = false;
      }

      if (!this.user.password.trim()) {
        this.errors.password.push("비밀번호를 입력해주세요");
        isValid = false;
      } else if (this.user.password.length < 6) {
        this.errors.password.push("비밀번호는 6자 이상이어야 합니다");
        isValid = false;
      }

      if (!this.user.password2.trim()) {
        this.errors.password2.push("비밀번호 확인을 입력해주세요");
        isValid = false;
      } else if (this.user.password !== this.user.password2) {
        this.errors.password2.push("비밀번호가 일치하지 않습니다");
        isValid = false;
      }

      return isValid;
    },

    toggleInterest(interest) {
      const index = this.selectedInterests.indexOf(interest);
      
      if (index > -1) {
        this.selectedInterests.splice(index, 1);
      } else {
        if (this.selectedInterests.length < 3) {
          this.selectedInterests.push(interest);
        }
      }
    },

    removeInterest(interest) {
      const index = this.selectedInterests.indexOf(interest);
      if (index > -1) {
        this.selectedInterests.splice(index, 1);
      }
    },

    clearAllInterests() {
      this.selectedInterests = [];
    },

    handleScroll() {
      const formSection = this.$refs.formSection;
      const heroContent = this.$refs.heroContent;
      
      if (formSection && heroContent) {
        const scrollTop = formSection.scrollTop;
        const maxScroll = formSection.scrollHeight - formSection.clientHeight;
        const scrollRatio = Math.min(scrollTop / maxScroll, 1);
        
        // 스크롤에 따라 히어로 컨텐츠를 아래로 이동 (최대 200px)
        const translateY = scrollRatio * 200;
        heroContent.style.transform = `translateY(${translateY}px)`;
        
        // 스크롤에 따라 투명도도 약간 조정
        const opacity = 1 - (scrollRatio * 0.3);
        heroContent.style.opacity = Math.max(opacity, 0.4);
      }
    },

    async join() {
      if (!this.validateForm()) {
        return;
      }

      this.isLoading = true;

      try {
        const interestString = this.selectedInterests.join(', ');
        
        const userData = {
          id: this.user.id,
          name: this.user.name,
          password: this.user.password,
          interest: interestString
        };

        const response = await this.$axios.post("/api/users/join", userData);
        
        if (response.data.success) {
          this.successMessage = "회원가입이 완료되었습니다!";
          
          setTimeout(() => {
            this.$router.push("/login");
          }, 1500);
        } else {
          // 서버 에러를 적절한 필드에 표시
          if (response.data.message.includes("아이디")) {
            this.errors.id.push(response.data.message);
          } else {
            this.errors.password2.push(response.data.message);
          }
        }
      } catch (error) {
        console.error("회원가입 중 오류 발생:", error);
        this.errors.password2.push("회원가입 중 오류가 발생했습니다. 다시 시도해주세요.");
      } finally {
        this.isLoading = false;
      }
    },

    goToLogin() {
      this.$router.push("/login");
    }
  },

  mounted() {
    // 폼 섹션에 스크롤 이벤트 리스너 추가
    const formSection = this.$refs.formSection;
    if (formSection) {
      formSection.addEventListener('scroll', this.handleScroll);
    }
  },

  beforeDestroy() {
    // 컴포넌트 제거 시 이벤트 리스너 정리
    const formSection = this.$refs.formSection;
    if (formSection) {
      formSection.removeEventListener('scroll', this.handleScroll);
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
.join-container {
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 84px 20px 20px 20px;
  transition: all 0.3s ease;
}

.main-wrapper {
  display: flex;
  width: 100%;
  max-width: 1200px;
  min-height: 600px;
  background: rgb(var(--v-theme-surface));
  border-radius: 16px;
  box-shadow: var(--shadow-xl);
  overflow: hidden;
}

/* 히어로 섹션 */
.hero-section {
  flex: 1;
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e40af 100%);
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 40px 60px 40px;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
  max-width: 400px;
  margin-top: 20px;
  transition: transform 0.5s cubic-bezier(0.4, 0.0, 0.2, 1), opacity 0.5s ease;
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
  color: #fbbf24;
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

.user-element {
  top: 10px;
  left: 20px;
  animation-delay: 0s;
}

.rocket-element {
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  animation-delay: 1s;
}

.heart-element {
  top: 20px;
  right: 30px;
  animation-delay: 2s;
}

.star-element {
  bottom: 40px;
  left: 30px;
  animation-delay: 3s;
}

.trophy-element {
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
  align-items: flex-start;
  justify-content: center;
  padding: 20px 40px;
  background: rgb(var(--v-theme-surface));
  overflow-y: auto;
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
}

.success-alert {
  background: rgba(var(--v-theme-success), 0.1);
  color: rgb(var(--v-theme-success));
  border: 1px solid rgba(var(--v-theme-success), 0.3);
}

.form-header {
  text-align: center;
  margin-bottom: 24px;
  margin-top: 20px;
}

.form-title {
  font-size: 24px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
}

.form-subtitle {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
}

.join-form {
  margin-bottom: 24px;
}

/* 입력 필드 */
.input-group {
  margin-bottom: 16px;
}

.input-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 8px;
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
  color: rgb(var(--v-theme-text-disabled));
}

.password-icon {
  position: absolute;
  right: 16px;
  cursor: pointer;
  color: rgb(var(--v-theme-text-disabled));
}

.custom-input {
  width: 100%;
  padding: 16px 48px 16px 48px;
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  font-size: 16px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-primary));
  transition: all 0.2s ease;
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
}

/* 관심분야 섹션 */
.interest-section {
  margin-bottom: 16px;
}

.interest-description {
  font-size: 13px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.selection-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.selection-count {
  font-size: 13px;
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}

.clear-btn {
  background: none;
  border: none;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.clear-btn:hover {
  background: rgb(var(--v-theme-surface-light));
  color: rgb(var(--v-theme-text-primary));
}

.interests-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 12px;
}

.interest-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-primary));
  min-height: 36px;
}

.interest-card:hover {
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.1);
}

.interest-card.selected {
  background: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
  color: white;
}

.interest-card.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.interest-card.disabled:hover {
  border-color: rgb(var(--v-theme-border-color));
  transform: none;
  box-shadow: none;
}

.interest-text {
  font-size: 11px;
  font-weight: 500;
  flex: 1;
}

.check-icon {
  margin-left: 4px;
}

/* 선택된 관심분야 표시 */
.selected-display {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 4px;
}

.selected-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: rgb(var(--v-theme-primary));
  margin-bottom: 8px;
}

.selected-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.selected-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
}

.remove-icon {
  cursor: pointer;
  opacity: 0.7;
  color: rgb(var(--v-theme-text-secondary));
}

.remove-icon:hover {
  opacity: 1;
}

/* 버튼 스타일 */
.join-button {
  width: 100%;
  padding: 16px;
  background: rgb(var(--v-theme-secondary));
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.join-button:hover:not(:disabled) {
  background: rgb(var(--v-theme-secondary-darken-1));
}

.join-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 로그인 섹션 */
.login-section {
  margin-bottom: 16px;
  text-align: center;
}

.login-header {
  margin-bottom: 12px;
}

.login-text {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  font-weight: 500;
}

.login-button {
  width: 100%;
  padding: 14px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-primary));
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.login-button:hover {
  border-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-primary));
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .main-wrapper {
    flex-direction: column;
    max-width: 500px;
  }

  .hero-section {
    padding: 30px 30px 40px 30px;
  }

  .form-section {
    padding: 20px 30px;
  }

  .illustration {
    height: 80px;
  }

  .interests-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .join-container {
    padding: 16px;
  }

  .main-wrapper {
    border-radius: 12px;
  }

  .hero-section {
    padding: 20px 20px 30px 20px;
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

  .interests-grid {
    grid-template-columns: repeat(2, 1fr);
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

  .interests-grid {
    grid-template-columns: 1fr;
  }

  .selected-chips {
    justify-content: center;
  }
}
</style>