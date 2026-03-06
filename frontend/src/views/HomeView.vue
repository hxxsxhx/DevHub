<template>
  <div class="home-container">
    <!-- 헤더 섹션 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-section">
          <h1 class="page-title">문제 목록</h1>
          <p class="page-description">개발자들과 함께 문제를 공유하고 토론해보세요</p>
        </div>
      </div>
    </div>

    <!-- 검색 및 필터 섹션 -->
    <div class="search-filter-section">
      <div class="search-container">
        <!-- 검색바 -->
        <div class="search-bar">
          <v-text-field
            v-model="searchKeyword"
            placeholder="문제 제목 또는 작성자를 검색하세요"
            variant="outlined"
            density="comfortable"
            hide-details
            class="search-input"
            @keyup.enter="searchProblems"
          >
            <template v-slot:append-inner>
              <v-btn
                @click="searchProblems"
                variant="text"
                size="small"
                class="search-btn"
              >
                <v-icon>mdi-magnify</v-icon>
              </v-btn>
            </template>
          </v-text-field>
        </div>

        <!-- 필터 영역 -->
        <div class="filter-row">
          <div class="filter-group">
            <v-select
              v-model="selectedDifficulty"
              :items="difficultyOptions"
              label="난이도"
              variant="outlined"
              density="comfortable"
              hide-details
              class="filter-select"
              @update:model-value="searchProblems"
            >
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props" :title="item.title">
                  <template v-slot:prepend>
                    <v-icon :color="getDifficultyColor(item.value)">
                      {{ getDifficultyIcon(item.value) }}
                    </v-icon>
                  </template>
                </v-list-item>
              </template>
            </v-select>
            
            <v-select
              v-model="selectedLanguage"
              :items="languageOptions"
              label="언어"
              variant="outlined"
              density="comfortable"
              hide-details
              class="filter-select"
              @update:model-value="searchProblems"
            >
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props" :title="item.title">
                  <template v-slot:prepend>
                    <v-icon>{{ getLanguageIcon(item.value) }}</v-icon>
                  </template>
                </v-list-item>
              </template>
            </v-select>
          </div>
        </div>

        <!-- 활성 필터 태그 -->
        <div class="active-filters" v-if="hasActiveFilters">
          <div class="filter-header">
            <span class="filter-label">활성 필터:</span>
            <v-btn
              @click="clearAllFilters"
              variant="text"
              size="small"
              class="clear-all-btn"
            >
              <v-icon size="16">mdi-refresh</v-icon>
              초기화
            </v-btn>
          </div>
          
          <div class="filter-chips">
            <v-chip
              v-if="selectedDifficulty !== '전체'"
              closable
              @click:close="clearDifficultyFilter"
              size="small"
              class="filter-chip"
            >
              {{ selectedDifficulty }}
            </v-chip>
            
            <v-chip
              v-if="selectedLanguage !== '전체'"
              closable
              @click:close="clearLanguageFilter"
              size="small"
              class="filter-chip"
            >
              {{ selectedLanguage }}
            </v-chip>
            
            <v-chip
              v-if="searchKeyword"
              closable
              @click:close="clearSearchFilter"
              size="small"
              class="filter-chip"
            >
              "{{ searchKeyword }}"
            </v-chip>
          </div>
        </div>
      </div>
    </div>

    <!-- 결과 섹션 -->
    <div class="results-section">
      <div class="results-header">
        <div class="results-info">
          <span class="total-count">{{ totalCount.toLocaleString() }}개 문제</span>
          <span class="current-page-info" v-if="totalPages > 1">
            ({{ currentPage }}/{{ totalPages }} 페이지)
          </span>
        </div>
        
        <div class="results-actions">
          <v-btn
            @click="goToWriteProblem"
            color="#2563eb"
            class="write-button"
            size="default"
          >
            <v-icon left size="18">mdi-plus</v-icon>
            문제 등록
          </v-btn>
          
          <v-select
            v-model="sortBy"
            :items="sortOptions"
            variant="outlined"
            density="comfortable"
            hide-details
            class="sort-select"
            @update:model-value="searchProblems"
          ></v-select>
        </div>
      </div>

      <!-- 문제 테이블 -->
      <div class="problem-table-container">
        <div v-if="loading" class="loading-state">
          <v-progress-circular 
            indeterminate 
            color="#2563eb" 
            size="32"
          ></v-progress-circular>
          <p>문제를 불러오는 중...</p>
        </div>

        <div v-else-if="!loading && problems.length === 0" class="empty-state">
          <div class="empty-icon">
            <v-icon size="64" color="#9ca3af">mdi-file-document-outline</v-icon>
          </div>
          <h3>검색 결과가 없습니다</h3>
          <p>다른 검색어나 필터를 시도해보세요</p>
        </div>

        <div v-else class="problem-table">
          <!-- 테이블 헤더 -->
          <div class="table-header">
            <div class="col col-title">제목</div>
            <div class="col col-difficulty">난이도</div>
            <div class="col col-language">언어</div>
            <div class="col col-author">작성자</div>
            <div class="col col-stats">조회수</div>
            <div class="col col-date">등록일</div>
          </div>

          <!-- 테이블 바디 -->
          <div class="table-body">
            <div 
              v-for="problem in problems" 
              :key="problem.no"
              class="table-row"
              @click="viewProblem(problem.no)"
            >
              <div class="col col-title">
                <div class="problem-info">
                  <h4 class="problem-title">{{ problem.title }}</h4>
                </div>
              </div>
              
              <div class="col col-difficulty">
                <v-chip 
                  v-if="problem.difficulty"
                  :style="{ backgroundColor: getDifficultyColor(problem.difficulty), color: 'white' }"
                  size="small"
                  class="difficulty-chip"
                >
                  {{ problem.difficulty }}
                </v-chip>
                <span v-else class="no-difficulty">-</span>
              </div>
              
              <div class="col col-language">
                <span class="language-tag">{{ problem.language }}</span>
              </div>
              
              <div class="col col-author">
                <span class="author-name">{{ problem.writerName }}</span>
              </div>
              
              <div class="col col-stats">
                <div class="stats-info">
                  <span class="hits-count">
                    <v-icon size="14" color="#6b7280">mdi-eye</v-icon>
                    {{ formatNumber(problem.hits) }}
                  </span>
                </div>
              </div>
              
              <div class="col col-date">
                <span class="date-text">{{ formatDate(problem.writeTime) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 페이지네이션 -->
      <div v-if="totalPages > 1" class="pagination-container">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          @update:model-value="changePage"
          class="custom-pagination"
        ></v-pagination>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      searchKeyword: "",
      selectedDifficulty: "전체",
      selectedLanguage: "전체",
      sortBy: "최신순",
      
      problems: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 1,
      loading: false,
      
      difficultyOptions: [
        { title: "전체", value: "전체" },
        { title: "쉬움", value: "쉬움" },
        { title: "중간", value: "중간" },
        { title: "어려움", value: "어려움" }
      ],
      languageOptions: [
        { title: "전체", value: "전체" },
        { title: "C", value: "C" },
        { title: "C++", value: "C++" },
        { title: "C#", value: "C#" },
        { title: "Go", value: "Go" },
        { title: "Java", value: "Java" },
        { title: "JavaScript", value: "JavaScript" },
        { title: "Kotlin", value: "Kotlin" },
        { title: "Python2", value: "Python2" },
        { title: "Python3", value: "Python3" },
        { title: "Ruby", value: "Ruby" },
        { title: "Scala", value: "Scala" },
        { title: "Swift", value: "Swift" },
        { title: "MySQL", value: "MySQL" },
        { title: "Oracle", value: "Oracle" }
      ],
      sortOptions: [
        { title: "최신순", value: "최신순" },
        { title: "조회순", value: "조회순" }
      ]
    }
  },
  
  computed: {
    hasActiveFilters() {
      return this.selectedDifficulty !== "전체" || 
             this.selectedLanguage !== "전체" || 
             this.searchKeyword.trim() !== "";
    },
    
    isLoggedIn() {
      return this.$store.state.loginUser !== null;
    }
  },
  
  methods: {
    async searchProblems() {
      this.loading = true;
      
      try {
        const requestData = {
          difficulty: this.selectedDifficulty === "전체" ? null : this.selectedDifficulty,
          language: this.selectedLanguage === "전체" ? null : this.selectedLanguage,
          search: this.searchKeyword.trim() || null,
          page: this.currentPage,
          limit: 20,
          sortBy: this.sortBy
        };
        
        const response = await this.$axios.post("/api/list", requestData);
        
        if (response.data.success) {
          this.problems = response.data.problems;
          this.totalCount = response.data.pagination.totalCount;
          this.totalPages = response.data.pagination.totalPages;
        } else {
          alert("문제 목록을 불러오는데 실패했습니다: " + response.data.message);
        }
      } catch (error) {
        console.error("문제 목록 조회 오류:", error);
        alert("문제 목록을 불러오는 중 오류가 발생했습니다.");
      } finally {
        this.loading = false;
      }
    },
    
    changePage(page) {
      this.currentPage = page;
      this.searchProblems();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    viewProblem(problemNo) {
      this.$router.push(`/problem/${problemNo}`);
    },
    
    goToWriteProblem() {
      if (!this.isLoggedIn) {
        alert("문제를 등록하려면 로그인이 필요합니다.");
        this.$router.push("/login");
        return;
      }
      
      this.$router.push("/writeProblem");
    },
    
    clearDifficultyFilter() {
      this.selectedDifficulty = "전체";
      this.searchProblems();
    },
    
    clearLanguageFilter() {
      this.selectedLanguage = "전체";
      this.searchProblems();
    },
    
    clearSearchFilter() {
      this.searchKeyword = "";
      this.searchProblems();
    },
    
    clearAllFilters() {
      this.searchKeyword = "";
      this.selectedDifficulty = "전체";
      this.selectedLanguage = "전체";
      this.searchProblems();
    },
    
    getDifficultyColor(difficulty) {
      switch (difficulty) {
        case "쉬움": return "#10b981";
        case "중간": return "#f59e0b";
        case "어려움": return "#ef4444";
        default: return "#6b7280";
      }
    },
    
    getDifficultyIcon(difficulty) {
      const icons = {
        '쉬움': 'mdi-circle',
        '중간': 'mdi-circle-half-full',
        '어려움': 'mdi-circle-multiple',
        '전체': 'mdi-filter'
      };
      return icons[difficulty] || 'mdi-circle-outline';
    },
    
    getLanguageIcon(language) {
      const icons = {
        'JavaScript': 'mdi-language-javascript',
        'Python3': 'mdi-language-python',
        'Python2': 'mdi-language-python',
        'Java': 'mdi-language-java',
        'C': 'mdi-language-c',
        'C++': 'mdi-language-cpp',
        'C#': 'mdi-language-csharp',
        'Swift': 'mdi-language-swift',
        'Go': 'mdi-language-go',
        '전체': 'mdi-code-tags'
      };
      return icons[language] || 'mdi-code-tags';
    },
    
    formatDate(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return '오늘';
      } else if (diffDays === 1) {
        return '어제';
      } else if (diffDays < 7) {
        return `${diffDays}일 전`;
      } else {
        return date.toLocaleDateString('ko-KR', {
          month: 'short',
          day: 'numeric'
        });
      }
    },
    
    formatNumber(num) {
      if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
      }
      return num.toString();
    }
  },
  
  created() {
    this.searchProblems();
  }
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  padding-top: 64px;
  transition: all 0.3s ease;
}

/* 헤더 섹션 */
.header-section {
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
  display: flex;
  justify-content: center;
  align-items: center;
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
}

.page-description {
  font-size: 16px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
}

.header-actions {
  flex-shrink: 0;
}

.write-button {
  text-transform: none !important;
  font-weight: 600;
  border-radius: 8px;
  padding: 0 24px;
  height: 40px;
  box-shadow: var(--shadow);
}

/* 결과 헤더 */
.results-header {
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.results-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-select {
  min-width: 120px;
  max-width: 150px;
}

/* 검색 및 필터 섹션 */
.search-filter-section {
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  display: flex;
  justify-content: center;
}

.search-container {
  max-width: 600px;
  width: 100%;
  padding: 24px;
  text-align: center;
}

.search-bar {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  width: 100%;
}

.search-input {
  max-width: 100%;
  width: 100%;
}

.search-input :deep(.v-field) {
  border-radius: 12px;
  box-shadow: var(--shadow);
}

.search-btn {
  color: rgb(var(--v-theme-text-secondary));
  min-width: auto !important;
}

.filter-row {
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
  width: 100%;
}

.filter-group {
  display: flex;
  gap: 16px;
  width: 100%;
}

.filter-select {
  width: calc((100% - 16px) / 2);
  min-width: 0;
  max-width: 100%;
}

.filter-select :deep(.v-field) {
  border-radius: 8px;
  background: rgb(var(--v-theme-surface-light));
}

.active-filters {
  margin-top: 16px;
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  padding: 16px;
  text-align: left;
  width: 100%;
  box-sizing: border-box;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.filter-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-start;
  width: 100%;
}

.filter-label {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  font-weight: 500;
}

.clear-all-btn {
  color: rgb(var(--v-theme-text-secondary)) !important;
  text-transform: none !important;
  font-size: 13px;
  min-width: auto !important;
  padding: 4px 12px !important;
  height: auto !important;
}

.clear-all-btn:hover {
  background: rgb(var(--v-theme-surface-variant)) !important;
  color: rgb(var(--v-theme-text-primary)) !important;
}

.filter-chip {
  background: rgb(var(--v-theme-primary)) !important;
  color: white !important;
}

/* 결과 섹션 */
.results-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.results-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.total-count {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
}

.current-page-info {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
}

/* 테이블 컨테이너 */
.problem-table-container {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  overflow: hidden;
  box-shadow: var(--shadow);
}

/* 로딩 및 빈 상태 */
.loading-state,
.empty-state {
  padding: 80px 24px;
  text-align: center;
}

.loading-state p,
.empty-state p {
  margin-top: 16px;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 16px;
}

.empty-state h3 {
  margin: 16px 0 8px 0;
  color: rgb(var(--v-theme-text-primary));
  font-size: 20px;
  font-weight: 600;
}

.empty-icon {
  margin-bottom: 16px;
}

/* 문제 테이블 */
.problem-table {
  width: 100%;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 100px 120px 120px 100px 100px;
  background: rgb(var(--v-theme-surface-light));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  padding: 0;
}

.table-header .col {
  padding: 16px 12px;
  font-weight: 600;
  font-size: 14px;
  color: rgb(var(--v-theme-text-primary));
  border-right: 1px solid rgb(var(--v-theme-border-color));
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.table-header .col:last-child {
  border-right: none;
}

.table-body {
  background: rgb(var(--v-theme-surface));
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 100px 120px 120px 100px 100px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  cursor: pointer;
  transition: all 0.2s ease;
}

.table-row:hover {
  background: rgb(var(--v-theme-surface-light));
}

.table-row:last-child {
  border-bottom: none;
}

.table-row .col {
  padding: 16px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid rgb(var(--v-theme-divider));
  font-size: 14px;
}

.table-row .col:last-child {
  border-right: none;
}

.table-row .col-title {
  justify-content: flex-start;
}

/* 컬럼별 스타일 */
.table-row .col-title {
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: flex-start !important;
}

.problem-info {
  width: 100%;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.difficulty-chip {
  font-weight: 600;
  font-size: 12px;
  border-radius: 4px;
}

.no-difficulty {
  color: rgb(var(--v-theme-text-disabled));
  font-size: 14px;
}

.language-tag {
  background: rgb(var(--v-theme-surface-variant));
  color: rgb(var(--v-theme-text-primary));
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.author-name {
  color: rgb(var(--v-theme-text-primary));
  font-weight: 500;
}

.stats-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.hits-count {
  display: flex;
  align-items: center;
  gap: 4px;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 13px;
}

.date-text {
  color: rgb(var(--v-theme-text-secondary));
  font-size: 13px;
}

/* 페이지네이션 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.custom-pagination :deep(.v-pagination__item) {
  border-radius: 8px;
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .header-content {
    padding: 24px 20px;
  }
  
  .search-container,
  .results-section {
    padding: 20px;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 2fr 80px 100px 80px 80px;
  }
  
  .col-author {
    display: none !important;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 24px 20px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .filter-group {
    flex-direction: column;
    align-items: center;
  }
  
  .filter-select {
    max-width: 300px;
    width: 100%;
  }
  
  .results-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .results-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr 80px 80px;
  }
  
  .col-language,
  .col-stats {
    display: none !important;
  }
  
  .search-input {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .header-content,
  .search-container,
  .results-section {
    padding: 16px;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .page-description {
    font-size: 14px;
  }
  
  .results-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .write-button,
  .sort-select {
    width: 100%;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr 60px;
  }
  
  .col-date {
    display: none !important;
  }
  
  .filter-select {
    max-width: 100%;
  }
}
</style>