<template>
  <div class="roadmap-container">
    <!-- 헤더 섹션 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-section">
          <h1 class="page-title">학습 로드맵</h1>
          <p class="page-description">
            <span v-if="userInfo.name">
              {{ userInfo.name }}님의 관심분야를 기반으로 GitHub에서 실시간으로 가져온 학습 자료들입니다
            </span>
            <span v-else>
              관심분야를 기반으로 GitHub에서 실시간으로 가져온 학습 자료들입니다
            </span>
          </p>
        </div>
      </div>
    </div>

    <!-- 메인 콘텐츠 -->
    <div class="main-content">
      <!-- 로딩 상태 -->
      <div v-if="loading" class="loading-section">
        <v-progress-circular indeterminate color="#2563eb" size="64"></v-progress-circular>
        <p>실시간 로드맵을 생성하는 중...</p>
        <p class="loading-detail">GitHub에서 최신 자료를 검색하고 있어요</p>
      </div>

      <!-- 에러 상태 -->
      <div v-else-if="error" class="error-section">
        <div class="error-card">
          <v-icon size="64" color="#ef4444" class="mb-4">mdi-alert-circle-outline</v-icon>
          <h3 class="error-title">{{ errorMessage }}</h3>
          <div class="error-actions">
            <v-btn 
              v-if="needsInterestSetting" 
              to="/myPage" 
              color="#2563eb" 
              size="large"
              class="mt-4"
            >
              <v-icon left>mdi-cog</v-icon>
              관심분야 설정하러 가기
            </v-btn>
            <v-btn 
              v-else
              @click="loadRoadmap" 
              color="#2563eb" 
              size="large"
              class="mt-4"
            >
              <v-icon left>mdi-refresh</v-icon>
              다시 시도
            </v-btn>
          </div>
        </div>
      </div>

      <!-- 로드맵 콘텐츠 -->
      <div v-else class="roadmap-content">
        <!-- 사용자 정보 카드 -->
        <div class="user-info-section">
          <div class="user-info-card">
            <div class="user-info-header">
              <div class="user-avatar">
                <v-icon size="32" color="white">mdi-account-circle</v-icon>
              </div>
              <div class="user-basic-info">
                <h2 class="user-name">{{ userInfo.name }}님</h2>
                <p class="user-level">{{ getLevelText(userInfo.level) }} 개발자</p>
              </div>
            </div>

            <div class="user-stats-grid">
              <div class="stat-card">
                <div class="stat-icon">
                  <v-icon color="#2563eb" size="24">mdi-trophy</v-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ userInfo.totalScore.toLocaleString() }}</div>
                  <div class="stat-label">점수</div>
                </div>
              </div>
              
              <div class="stat-card">
                <div class="stat-icon">
                  <v-icon color="#10b981" size="24">mdi-book-open</v-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.totalResources }}</div>
                  <div class="stat-label">학습 자료</div>
                </div>
              </div>
              
              <div class="stat-card">
                <div class="stat-icon">
                  <v-icon color="#f59e0b" size="24">mdi-clock-check</v-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">실시간</div>
                  <div class="stat-label">업데이트</div>
                </div>
              </div>
            </div>

            <div class="interests-section">
              <h3 class="interests-title">관심분야</h3>
              <div class="interests-chips">
                <v-chip
                  v-for="interest in userInfo.interests"
                  :key="interest"
                  color="#2563eb"
                  variant="outlined"
                  size="small"
                  class="interest-chip"
                >
                  {{ interest }}
                </v-chip>
              </div>
            </div>

            <div class="update-info">
              <v-icon size="16" color="#6b7280">mdi-update</v-icon>
              <span>{{ formatTime(stats.generatedAt) }}에 업데이트됨</span>
            </div>
          </div>
        </div>

        <!-- 관심분야별 학습 자료 -->
        <div v-for="(resources, interest) in dynamicRoadmap" :key="interest" class="interest-section">
          <div class="section-header">
            <h2 class="section-title">
              <v-icon left color="#2563eb" size="28">mdi-lightbulb</v-icon>
              <span>{{ interest }}</span>
              <v-chip 
                v-if="resources.dataSource === 'real-time'" 
                color="#10b981" 
                size="small" 
                variant="outlined"
                class="realtime-badge"
              >
                <v-icon left size="12">mdi-wifi</v-icon>
                실시간
              </v-chip>
            </h2>
          </div>

          <v-alert 
            v-if="resources.error" 
            type="warning" 
            variant="tonal" 
            class="error-alert"
          >
            <v-icon left>mdi-alert-triangle</v-icon>
            {{ resources.error }}
          </v-alert>

          <div class="resources-container">
            <!-- 학습 로드맵 -->
            <div v-if="resources.learningResources.roadmaps && resources.learningResources.roadmaps.length > 0" class="resource-category">
              <h3 class="category-title">
                <v-icon left size="20" color="#8b5cf6">mdi-map-marker-path</v-icon>
                <span>학습 로드맵</span>
              </h3>
              <div class="resource-grid">
                <div
                  v-for="roadmap in resources.learningResources.roadmaps"
                  :key="roadmap.url"
                  class="resource-card roadmap-card"
                  @click="openLink(roadmap.url)"
                >
                  <div class="card-header">
                    <div class="card-icon">
                      <v-icon color="#8b5cf6" size="24">mdi-map</v-icon>
                    </div>
                    <div class="card-badges">
                      <v-chip size="small" color="#8b5cf6" variant="flat">로드맵</v-chip>
                      <div class="star-badge">
                        <v-icon size="12" color="#fbbf24">mdi-star</v-icon>
                        <span>{{ formatStars(roadmap.stars) }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="card-content">
                    <h4 class="card-title">{{ roadmap.title }}</h4>
                    <p class="card-description">{{ roadmap.description }}</p>
                    <div class="card-meta">
                      <span class="meta-platform">{{ roadmap.platform }}</span>
                      <span v-if="roadmap.language" class="meta-language">{{ roadmap.language }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 최신 트렌드 프로젝트 -->
            <div v-if="resources.learningResources.trending && resources.learningResources.trending.length > 0" class="resource-category">
              <h3 class="category-title">
                <v-icon left size="20" color="#f59e0b">mdi-trending-up</v-icon>
                <span>최신 트렌드 프로젝트</span>
              </h3>
              <div class="resource-grid">
                <div
                  v-for="trending in resources.learningResources.trending"
                  :key="trending.url"
                  class="resource-card trending-card"
                  @click="openLink(trending.url)"
                >
                  <div class="card-header">
                    <div class="card-icon">
                      <v-icon color="#f59e0b" size="24">mdi-trending-up</v-icon>
                    </div>
                    <div class="card-badges">
                      <v-chip size="small" color="#f59e0b" variant="flat">트렌딩</v-chip>
                      <div class="star-badge">
                        <v-icon size="12" color="#fbbf24">mdi-star</v-icon>
                        <span>{{ formatStars(trending.stars) }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="card-content">
                    <h4 class="card-title">{{ trending.title }}</h4>
                    <p class="card-description">{{ trending.description }}</p>
                    <div class="card-meta">
                      <span class="meta-platform">GitHub</span>
                      <span v-if="trending.language" class="meta-language">{{ trending.language }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Awesome 큐레이션 -->
            <div v-if="resources.learningResources.awesomeLists && resources.learningResources.awesomeLists.length > 0" class="resource-category">
              <h3 class="category-title">
                <v-icon left size="20" color="#10b981">mdi-star</v-icon>
                <span>Awesome 큐레이션</span>
              </h3>
              <div class="resource-grid">
                <div
                  v-for="awesome in resources.learningResources.awesomeLists"
                  :key="awesome.url"
                  class="resource-card awesome-card"
                  @click="openLink(awesome.url)"
                >
                  <div class="card-header">
                    <div class="card-icon">
                      <v-icon color="#10b981" size="24">mdi-star</v-icon>
                    </div>
                    <div class="card-badges">
                      <v-chip size="small" color="#10b981" variant="flat">Awesome</v-chip>
                      <div class="star-badge">
                        <v-icon size="12" color="#fbbf24">mdi-star</v-icon>
                        <span>{{ formatStars(awesome.stars) }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="card-content">
                    <h4 class="card-title">{{ awesome.title }}</h4>
                    <p class="card-description">{{ awesome.description }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 추천 문제 -->
        <div v-if="recommendedProblems.length > 0" class="recommended-section">
          <div class="section-header">
            <h2 class="section-title">
              <v-icon left color="#2563eb" size="28">mdi-code-braces</v-icon>
              <span>관심분야 관련 인기 문제</span>
            </h2>
          </div>
          
          <div class="problems-grid">
            <div
              v-for="problem in recommendedProblems"
              :key="problem.no"
              class="problem-card"
              @click="goToProblem(problem.no)"
            >
              <div class="problem-header">
                <v-chip
                  :style="{ backgroundColor: getDifficultyColor(problem.difficulty), color: 'white' }"
                  size="small"
                  class="difficulty-chip"
                >
                  {{ problem.difficulty }}
                </v-chip>
                <v-chip color="#2563eb" variant="outlined" size="small">
                  {{ problem.language }}
                </v-chip>
              </div>
              <h4 class="problem-title">{{ problem.title }}</h4>
              <div class="problem-meta">
                <v-icon size="14" color="#6b7280">mdi-eye</v-icon>
                <span>{{ problem.hits.toLocaleString() }}회</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RoadMap',
  data() {
    return {
      loading: true,
      error: false,
      errorMessage: '',
      needsInterestSetting: false,
      userInfo: {
        name: '',
        interests: [],
        totalScore: 0,
        level: 'beginner'
      },
      dynamicRoadmap: {},
      recommendedProblems: [],
      stats: {
        totalResources: 0,
        generatedAt: '',
        dataFreshness: 'real-time'
      }
    }
  },
  async created() {
    await this.loadRoadmap();
  },
  methods: {
    async loadRoadmap() {
      this.loading = true;
      this.error = false;
      this.needsInterestSetting = false;
      
      try {
        const response = await this.$axios.get('/api/roadmap/dynamic');
        
        if (response.data.success) {
          const data = response.data.data;
          this.userInfo = data.userInfo;
          this.dynamicRoadmap = data.dynamicRoadmap;
          this.recommendedProblems = data.recommendedProblems;
          this.stats = data.stats;
        } else {
          this.error = true;
          this.errorMessage = response.data.message;
          this.needsInterestSetting = response.data.needsInterestSetting || false;
        }
      } catch (error) {
        console.error('로드맵 로드 중 오류:', error);
        this.error = true;
        this.errorMessage = '로드맵을 불러오는 중 오류가 발생했습니다.';
      } finally {
        this.loading = false;
      }
    },
    
    openLink(url) {
      window.open(url, '_blank');
    },
    
    goToProblem(problemNo) {
      this.$router.push(`/problem/${problemNo}`);
    },
    
    getLevelText(level) {
      const levelMap = {
        'beginner': '초급',
        'intermediate': '중급', 
        'advanced': '고급'
      };
      return levelMap[level] || level;
    },
    
    getDifficultyColor(difficulty) {
      switch (difficulty) {
        case '쉬움': return '#10b981';
        case '중간': return '#f59e0b';
        case '어려움': return '#ef4444';
        default: return '#6b7280';
      }
    },

    formatStars(stars) {
      if (!stars) return '0';
      if (stars >= 1000) {
        return (stars / 1000).toFixed(1) + 'k';
      }
      return stars.toString();
    },

    formatTime(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString('ko-KR', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
}
</script>

<style scoped>
.roadmap-container {
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  padding-top: 64px;
  transition: var(--theme-transition);
}

/* 헤더 섹션 */
.header-section {
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.header-content {
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px 32px;
}

.title-section {
  text-align: center;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
  transition: var(--theme-transition);
}

.page-description {
  font-size: 16px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
  transition: var(--theme-transition);
}

/* 메인 콘텐츠 */
.main-content {
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px 32px;
}

/* 로딩 섹션 */
.loading-section {
  text-align: center;
  padding: 80px 20px;
}

.loading-section p {
  margin-top: 16px;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 16px;
  transition: var(--theme-transition);
}

.loading-detail {
  font-size: 14px;
  color: rgb(var(--v-theme-text-disabled));
  transition: var(--theme-transition);
}

/* 에러 섹션 */
.error-section {
  display: flex;
  justify-content: center;
  padding: 80px 20px;
}

.error-card {
  text-align: center;
  background: rgb(var(--v-theme-surface));
  padding: 48px;
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  max-width: 500px;
  transition: var(--theme-transition);
}

.error-title {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 16px;
  transition: var(--theme-transition);
}

/* 사용자 정보 섹션 */
.user-info-section {
  margin-bottom: 40px;
}

.user-info-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  padding: 32px;
  transition: var(--theme-transition);
}

.user-info-header {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
}

.user-avatar {
  margin-right: 16px;
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)) 0%, rgb(var(--v-theme-primary-darken-1)) 100%);
  border-radius: 50%;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-basic-info {
  flex: 1;
}

.user-name {
  font-size: 24px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 4px 0;
  transition: var(--theme-transition);
}

.user-level {
  font-size: 16px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
  transition: var(--theme-transition);
}

.user-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  transition: var(--theme-transition);
}

.stat-icon {
  margin-right: 16px;
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
  padding: 12px;
  box-shadow: var(--shadow-sm);
  transition: var(--theme-transition);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 2px;
  transition: var(--theme-transition);
}

.stat-label {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.interests-section {
  margin-bottom: 24px;
}

.interests-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 12px 0;
  transition: var(--theme-transition);
}

.interests-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.interest-chip {
  font-weight: 500;
}

.update-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  padding-top: 24px;
  border-top: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

/* 관심분야 섹션 */
.interest-section {
  margin-bottom: 48px;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 24px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 3px solid rgb(var(--v-theme-primary));
  transition: var(--theme-transition);
}

.realtime-badge {
  margin-left: auto;
}

.error-alert {
  margin-bottom: 24px;
}

/* 리소스 컨테이너 */
.resources-container {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.resource-category {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: var(--theme-transition);
}

.category-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  padding: 20px 24px;
  background: rgb(var(--v-theme-surface-light));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  display: flex;
  align-items: center;
  gap: 12px;
  transition: var(--theme-transition);
}

.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  padding: 24px;
}

.resource-card {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: var(--theme-transition);
}

.resource-card:hover {
  background: rgb(var(--v-theme-surface));
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-icon {
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
  padding: 8px;
  box-shadow: var(--shadow-sm);
  transition: var(--theme-transition);
}

.card-badges {
  display: flex;
  align-items: center;
  gap: 8px;
}

.star-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: rgb(var(--v-theme-text-secondary));
  font-weight: 500;
  transition: var(--theme-transition);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
  line-height: 1.4;
  transition: var(--theme-transition);
}

.card-description {
  color: rgb(var(--v-theme-text-secondary));
  font-size: 14px;
  line-height: 1.5;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: var(--theme-transition);
}

.card-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
}

.meta-platform,
.meta-language {
  color: rgb(var(--v-theme-text-secondary));
  background: rgb(var(--v-theme-surface-variant));
  padding: 2px 8px;
  border-radius: 4px;
  transition: var(--theme-transition);
}

/* 추천 문제 섹션 */
.recommended-section {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: var(--theme-transition);
}

.recommended-section .section-header {
  padding: 20px 24px;
  background: rgb(var(--v-theme-surface-light));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  margin-bottom: 0;
  transition: var(--theme-transition);
}

.recommended-section .section-title {
  border-bottom: none;
  padding-bottom: 0;
}

.problems-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  padding: 24px;
}

.problem-card {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: var(--theme-transition);
}

.problem-card:hover {
  background: rgb(var(--v-theme-surface));
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-1px);
  box-shadow: var(--shadow);
}

.problem-header {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.difficulty-chip {
  font-weight: 600;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
  line-height: 1.4;
  transition: var(--theme-transition);
}

.problem-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .resource-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
  
  .user-stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
}

@media (max-width: 768px) {
  .header-content,
  .main-content {
    padding: 24px 20px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .user-info-card {
    padding: 24px;
  }
  
  .user-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .resource-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
  
  .problems-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
  
  .section-title {
    font-size: 20px;
  }
  
  .interests-chips {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .header-content,
  .main-content {
    padding: 16px;
  }
  
  .user-info-header {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .user-avatar {
    margin-right: 0;
    margin-bottom: 8px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>