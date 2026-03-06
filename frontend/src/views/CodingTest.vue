<template>
  <div class="test-container">
    <!-- 헤더 섹션 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-section">
          <h1 class="page-title">코딩테스트</h1>
          <p class="page-description">AI가 생성하는 맞춤형 문제로 실력을 향상시켜보세요</p>
        </div>
      </div>
    </div>

    <!-- 메인 콘텐츠 -->
    <div v-if="!currentProblem" class="main-layout">
      <!-- 왼쪽: 문제 생성 영역 -->
      <div class="generate-section">
        <div class="generate-card">
          <div class="card-header">
            <div class="header-icon">
              <v-icon size="32" color="#2563eb">mdi-robot</v-icon>
            </div>
            <div class="header-text">
              <h2 class="card-title">문제 생성하기</h2>
              <p class="card-subtitle">난이도와 언어를 선택해주세요</p>
            </div>
          </div>
          
          <div class="form-section">
            <div class="form-group">
              <label class="form-label">
                <v-icon size="18" color="#6b7280" class="mr-2">mdi-chart-line</v-icon>
                난이도
              </label>
              <v-select
                v-model="selectedDifficulty"
                :items="difficultyItems"
                variant="outlined"
                density="comfortable"
                placeholder="난이도를 선택하세요"
                hide-details
                class="custom-select"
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
            </div>
            
            <div class="form-group">
              <label class="form-label">
                <v-icon size="18" color="#6b7280" class="mr-2">mdi-code-tags</v-icon>
                프로그래밍 언어
              </label>
              <v-select
                v-model="selectedLanguage"
                :items="languageItems"
                variant="outlined"
                density="comfortable"
                placeholder="언어를 선택하세요"
                hide-details
                class="custom-select"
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
            
            <v-btn 
              @click="generateProblem"
              color="#2563eb"
              size="large"
              :disabled="!selectedDifficulty || !selectedLanguage"
              :loading="generating"
              block
              class="generate-btn"
            >
              <v-icon left size="20">{{ generating ? 'mdi-loading mdi-spin' : 'mdi-plus' }}</v-icon>
              {{ generating ? 'AI가 문제를 생성 중입니다...' : '문제 생성하기' }}
            </v-btn>
          </div>

          <!-- 통계 섹션 -->
          <div class="stats-section">
            <h3 class="stats-title">오늘의 통계</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-value">{{ (todayStats && todayStats.generated) || 0 }}</div>
                <div class="stat-label">생성된 문제</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ (todayStats && todayStats.solved) || 0 }}</div>
                <div class="stat-label">해결된 문제</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 오른쪽: 랭킹 영역 -->
      <div class="ranking-section">
        <div class="ranking-card">
          <div class="card-header">
            <div class="header-icon">
              <v-icon size="32" color="#f59e0b">mdi-trophy</v-icon>
            </div>
            <div class="header-text">
              <h2 class="card-title">실시간 랭킹</h2>
              <p class="card-subtitle">코딩테스트 상위 랭커들</p>
            </div>
          </div>

          <div class="ranking-content">
            <div v-if="rankingLoading" class="ranking-loading">
              <v-progress-circular indeterminate size="24" color="#2563eb"></v-progress-circular>
              <span>랭킹을 불러오는 중...</span>
            </div>

            <div v-else-if="ranking.length === 0" class="empty-ranking">
              <div class="empty-icon">
                <v-icon size="48" color="#9ca3af">mdi-trophy-outline</v-icon>
              </div>
              <p>아직 랭킹 데이터가 없습니다</p>
              <span>첫 번째 랭커가 되어보세요!</span>
            </div>

            <div v-else class="ranking-list">
              <div 
                v-for="(user, index) in ranking.slice(0, 10)" 
                :key="user.rank"
                class="ranking-item"
                :class="{ 
                  'my-rank': user.name === currentUserName,
                  'top-rank': index < 3
                }"
              >
                <div class="rank-badge">
                  <v-icon 
                    v-if="index === 0" 
                    color="#ffd700" 
                    size="20"
                  >mdi-crown</v-icon>
                  <v-icon 
                    v-else-if="index === 1" 
                    color="#c0c0c0" 
                    size="18"
                  >mdi-medal</v-icon>
                  <v-icon 
                    v-else-if="index === 2" 
                    color="#cd7f32" 
                    size="18"
                  >mdi-medal</v-icon>
                  <span v-else class="rank-number">{{ user.rank }}</span>
                </div>
                <div class="user-info">
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-score">{{ user.score.toLocaleString() }}점</div>
                </div>
              </div>
            </div>

            <div v-if="ranking.length > 10" class="ranking-footer">
              <v-btn
                variant="text"
                size="small"
                color="#6b7280"
                @click="showFullRanking"
              >
                전체 랭킹 보기
                <v-icon right size="16">mdi-arrow-right</v-icon>
              </v-btn>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 동적 2단/3단 레이아웃: 문제 해결 화면 -->
    <div v-else class="problem-layout" :class="{ 'has-result': !!result }">
      <!-- 1단: 문제 설명 -->
      <div class="problem-section">
        <div class="section-card">
          <div class="section-header">
            <div class="section-title-row">
              <h2 class="section-title">
                <v-icon left color="#2563eb">mdi-file-document-outline</v-icon>
                문제 설명
              </h2>
              <div class="problem-actions">
                <v-btn 
                  @click="goHome"
                  variant="outlined"
                  color="#6b7280"
                  size="small"
                  class="mr-2"
                >
                  <v-icon left size="16">mdi-home</v-icon>
                  홈으로
                </v-btn>
                <v-btn 
                  @click="resetTest"
                  variant="outlined"
                  color="#2563eb"
                  size="small"
                >
                  <v-icon left size="16">mdi-refresh</v-icon>
                  새 문제
                </v-btn>
              </div>
            </div>

            <div class="problem-meta-row">
              <h3 class="problem-title">{{ currentProblem.title }}</h3>
              <div class="problem-chips">
                <v-chip 
                  :style="{ backgroundColor: getDifficultyColor(currentProblem.difficulty), color: 'white' }"
                  size="small"
                  class="difficulty-chip"
                >
                  {{ currentProblem.difficulty }}
                </v-chip>
                <v-chip 
                  color="#2563eb" 
                  variant="outlined" 
                  size="small"
                >
                  {{ currentProblem.language }}
                </v-chip>
                <v-chip 
                  v-if="hasSubmitted"
                  color="#10b981"
                  variant="outlined"
                  size="small"
                >
                  <v-icon left size="14">mdi-check</v-icon>
                  제출 완료
                </v-chip>
              </div>
            </div>
          </div>

          <div class="section-content">
            <div class="problem-description">
              <pre class="description-text">{{ currentProblem.description }}</pre>
            </div>
            
            <div v-if="currentProblem.inputExample || currentProblem.outputExample" class="examples-section">
              <div v-if="currentProblem.inputExample" class="example-item">
                <div class="example-header">
                  <v-icon size="16" color="#10b981">mdi-arrow-down</v-icon>
                  <span class="example-label">입력 예시</span>
                </div>
                <div class="example-content">
                  <pre>{{ currentProblem.inputExample }}</pre>
                </div>
              </div>
              
              <div v-if="currentProblem.outputExample" class="example-item">
                <div class="example-header">
                  <v-icon size="16" color="#f59e0b">mdi-arrow-up</v-icon>
                  <span class="example-label">출력 예시</span>
                </div>
                <div class="example-content">
                  <pre>{{ currentProblem.outputExample }}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2단: 코드 에디터 -->
      <div class="code-section">
        <div class="section-card">
          <div class="section-header">
            <h2 class="section-title">
              <v-icon left color="#2563eb">mdi-code-braces</v-icon>
              코드 작성
            </h2>
            <div class="code-info">
              <span class="language-badge">{{ currentProblem.language }}</span>
            </div>
          </div>

          <div class="section-content">
            <div class="code-editor-container">
              <div class="editor-wrapper">
                <textarea
                  v-model="userCode"
                  placeholder="여기에 코드를 작성하세요..."
                  class="code-textarea"
                  :disabled="submitting || hasSubmitted || !isLoggedIn"
                  @keydown="handleKeyDown"
                  rows="24"
                  spellcheck="false"
                ></textarea>
              </div>
              
              <div v-if="!isLoggedIn" class="login-overlay">
                <div class="login-overlay-content">
                  <v-icon size="48" color="#2563eb" class="mb-4">mdi-lock</v-icon>
                  <h3 class="overlay-title">로그인이 필요합니다</h3>
                  <p class="overlay-message">코드를 작성하고 제출하려면 로그인해주세요</p>
                  <div class="overlay-buttons">
                    <v-btn 
                      @click="goToLogin"
                      variant="outlined"
                      color="#6b7280"
                      size="large"
                      class="mr-2"
                    >
                      로그인
                    </v-btn>
                    <v-btn 
                      @click="goToSignup"
                      color="#2563eb"
                      size="large"
                    >
                      회원가입
                    </v-btn>
                  </div>
                </div>
              </div>
            </div>

            <div class="code-actions">
              <v-btn 
                @click="submitCode"
                color="#2563eb"
                size="large"
                :disabled="!userCode.trim() || !isLoggedIn || hasSubmitted"
                :loading="submitting"
                block
                class="submit-btn"
              >
                <v-icon left size="20">mdi-play</v-icon>
                {{ submitting ? '채점 중...' : hasSubmitted ? '이미 제출됨' : '제출하기' }}
              </v-btn>
              
              <div v-if="!isLoggedIn" class="status-message login-notice">
                <v-icon left size="16" color="#ef4444">mdi-alert-circle</v-icon>
                로그인하시면 코드 작성이 가능합니다
              </div>
              
              <div v-if="hasSubmitted" class="status-message submit-notice">
                <v-icon left size="16" color="#10b981">mdi-check-circle</v-icon>
                이 문제는 이미 제출하셨습니다. 새로운 문제에 도전해보세요!
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3단: 결과 영역 (제출 후 나타남) -->
      <div v-if="result" class="result-section" :class="{ 'result-visible': !!result }">
        <div class="section-card">
          <div class="section-header">
            <h2 class="section-title">
              <v-icon left color="#2563eb">mdi-chart-box-outline</v-icon>
              채점 결과
            </h2>
            <div class="result-score-badge">
              <span class="score-text">{{ result.score }}점</span>
            </div>
          </div>

          <div class="section-content">
            <!-- 결과 요약 -->
            <div class="result-summary">
              <v-alert 
                :type="getResultType(result.overallResult)"
                prominent
                class="result-alert"
              >
                <div class="alert-content">
                  <div class="alert-title">{{ getResultTitle(result.overallResult) }}</div>
                  <div class="alert-message">{{ result.feedback }}</div>
                </div>
              </v-alert>
            </div>

            <!-- 테스트케이스 결과 -->
            <div v-if="result.testResults && result.testResults.length > 0" class="test-results-section">
              <h4 class="subsection-title">테스트케이스 결과</h4>
              <div class="test-cases-grid">
                <div 
                  v-for="(test, index) in result.testResults" 
                  :key="index"
                  class="test-case-card"
                  :class="`test-${test.status.replace(' ', '-').toLowerCase()}`"
                >
                  <div class="test-case-header">
                    <span class="test-case-number">TC {{ test.testCase }}</span>
                    <v-chip 
                      :color="getTestStatusColor(test.status)"
                      size="small"
                      class="status-chip"
                    >
                      {{ test.status }}
                    </v-chip>
                  </div>
                  
                  <div v-if="test.expected && test.actual" class="test-case-details">
                    <div class="test-detail-row">
                      <span class="detail-label">기대값:</span>
                      <code class="detail-value">{{ test.expected }}</code>
                    </div>
                    <div class="test-detail-row">
                      <span class="detail-label">실제값:</span>
                      <code class="detail-value">{{ test.actual }}</code>
                    </div>
                    <div v-if="test.executionTime" class="test-detail-row">
                      <span class="detail-label">실행시간:</span>
                      <span class="detail-value">{{ test.executionTime }}초</span>
                    </div>
                  </div>
                  
                  <div v-if="test.error" class="test-case-error">
                    <span class="error-label">오류:</span>
                    <span class="error-message">{{ test.error }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 코드 비교 -->
            <div v-if="result.correctAnswer && result.userCode" class="code-comparison-section">
              <h4 class="subsection-title">코드 비교</h4>
              <div class="comparison-tabs">
                <v-tabs v-model="activeComparisonTab" color="#2563eb" class="comparison-nav">
                  <v-tab value="ai">
                    <v-icon left size="16">mdi-robot</v-icon>
                    AI 정답 코드
                  </v-tab>
                  <v-tab value="user">
                    <v-icon left size="16">mdi-account</v-icon>
                    내 코드
                  </v-tab>
                </v-tabs>
                
                <v-window v-model="activeComparisonTab" class="comparison-content">
                  <v-window-item value="ai">
                    <div class="code-display-container">
                      <pre class="code-display ai-code">{{ result.correctAnswer }}</pre>
                    </div>
                  </v-window-item>
                  <v-window-item value="user">
                    <div class="code-display-container">
                      <pre class="code-display user-code">{{ result.userCode }}</pre>
                    </div>
                  </v-window-item>
                </v-window>
              </div>
            </div>

            <!-- 액션 버튼들 -->
            <div class="result-actions">
              <v-btn 
                @click="resetTest"
                color="#2563eb"
                variant="elevated"
                size="large"
                class="action-btn"
              >
                <v-icon left>mdi-refresh</v-icon>
                새 문제 도전
              </v-btn>
              
              <v-btn 
                @click="goHome"
                variant="outlined"
                color="#6b7280"
                size="large"
                class="action-btn"
              >
                <v-icon left>mdi-home</v-icon>
                홈으로 돌아가기
              </v-btn>
            </div>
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
      selectedDifficulty: '',
      selectedLanguage: '',
      generating: false,
      
      currentProblem: null,
      
      userCode: '',
      submitting: false,
      result: null,
      hasSubmitted: false,
      
      ranking: [],
      rankingLoading: false,
      
      todayStats: {
        generated: 0,
        solved: 0
      },

      activeComparisonTab: 'ai'
    }
  },
  
  computed: {
    isLoggedIn() {
      return this.$store.state.loginUser !== null;
    },
    
    currentUserName() {
      return this.$store.state.loginUser?.name || '';
    },

    difficultyItems() {
      return [
        { title: '쉬움', value: '쉬움' },
        { title: '중간', value: '중간' },
        { title: '어려움', value: '어려움' }
      ];
    },

    languageItems() {
      return [
        { title: 'C', value: 'C' },
        { title: 'C++', value: 'C++' },
        { title: 'C#', value: 'C#' },
        { title: 'Go', value: 'Go' },
        { title: 'Java', value: 'Java' },
        { title: 'JavaScript', value: 'JavaScript' },
        { title: 'Kotlin', value: 'Kotlin' },
        { title: 'Python2', value: 'Python2' },
        { title: 'Python3', value: 'Python3' },
        { title: 'Ruby', value: 'Ruby' },
        { title: 'Scala', value: 'Scala' },
        { title: 'Swift', value: 'Swift' }
      ];
    }
  },
  
  methods: {
    async generateProblem() {
      this.generating = true;
      
      try {
        const response = await this.$axios.post('/api/coding/generate', {
          difficulty: this.selectedDifficulty,
          language: this.selectedLanguage
        });
        
        if (response.data.success) {
          this.currentProblem = response.data.problem;
          this.userCode = '';
          this.result = null;
          this.hasSubmitted = false;
          this.activeComparisonTab = 'ai';
          console.log('✅ 문제 생성 완료:', this.currentProblem);
          
          if (!this.isLoggedIn) {
            console.log('ℹ️ 비로그인 사용자 - 임시 문제 생성됨');
          }
        } else {
          alert('문제 생성 실패: ' + response.data.message);
        }
      } catch (error) {
        console.error('문제 생성 오류:', error);
        alert('문제 생성 중 오류가 발생했습니다.');
      } finally {
        this.generating = false;
      }
    },
    
    async submitCode() {
      if (!this.userCode.trim() || !this.isLoggedIn || this.hasSubmitted) {
        if (this.hasSubmitted) {
          alert('이미 제출된 문제입니다. 새로운 문제에 도전해보세요!');
        } else {
          alert('코드를 입력해주세요.');
        }
        return;
      }
      
      this.submitting = true;
      this.result = null;
      
      try {
        const isCustomExecution = this.currentProblem && 
                                 (this.currentProblem.language === 'JavaScript' || 
                                  this.currentProblem.language === 'Python3');
        
        const apiUrl = isCustomExecution 
            ? '/api/code/execute'
            : '/api/coding/submit';
            
        const requestData = isCustomExecution
            ? {
                code: this.userCode,
                language: this.currentProblem ? this.currentProblem.language : '',
                testCases: this.currentProblem ? this.currentProblem.testCases : [],
                problemId: this.currentProblem ? this.currentProblem.id : ''
            }
            : {
                problemId: this.currentProblem ? this.currentProblem.id : '',
                userCode: this.userCode,
                language: this.currentProblem ? this.currentProblem.language : ''
            };
        
        console.log('🚀 API 호출:', apiUrl, requestData);
        
        const response = await this.$axios.post(apiUrl, requestData);
        
        if (response.data.success) {
          this.result = response.data.result;
          this.hasSubmitted = true;
          console.log('✅ 코드 실행 완료:', this.result);
          
          if (this.result.isAuthenticated) {
            if (this.result.savedToDatabase) {
              console.log('💾 데이터베이스에 저장됨');
            }
            if (this.result.overallResult === '정답' || this.result.overallResult === '부분 정답') {
              this.loadRanking();
              // 통계도 함께 업데이트
              this.loadTodayStats();
            }
          }
        } else {
          alert('코드 실행 실패: ' + response.data.message);
        }
      } catch (error) {
        console.error('코드 실행 오류:', error);
        alert('코드 실행 중 오류가 발생했습니다.');
      } finally {
        this.submitting = false;
      }
    },
    
    resetTest() {
      this.currentProblem = null;
      this.userCode = '';
      this.result = null;
      this.hasSubmitted = false;
      this.selectedDifficulty = '';
      this.selectedLanguage = '';
      this.activeComparisonTab = 'ai';
      // 새 문제 도전 시 통계 업데이트
      this.loadTodayStats();
    },
    
    goHome() {
      this.$router.push('/');
    },
    
    goToLogin() {
      this.$router.push('/login');
    },
    
    goToSignup() {
      this.$router.push('/join');
    },

    showFullRanking() {
      console.log('전체 랭킹 보기');
    },

    getDifficultyIcon(difficulty) {
      const icons = {
        '쉬움': 'mdi-circle',
        '중간': 'mdi-circle-half-full',
        '어려움': 'mdi-circle-multiple'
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
        'Go': 'mdi-language-go'
      };
      return icons[language] || 'mdi-code-tags';
    },
    
    handleKeyDown(event) {
      if (event.key === 'Tab') {
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        if (event.shiftKey) {
          this.unindentCode(textarea, start, end);
        } else {
          this.indentCode(textarea, start, end);
        }
      }
      else if (event.key === 'Enter') {
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const lines = this.userCode.substring(0, start).split('\n');
        const currentLine = lines[lines.length - 1];
        
        const indentMatch = currentLine.match(/^(\s*)/);
        const currentIndent = indentMatch ? indentMatch[1] : '';
        
        let additionalIndent = '';
        if (currentLine.trim().endsWith('{') || 
            currentLine.trim().endsWith(':') ||
            currentLine.trim().endsWith('(')) {
          additionalIndent = this.getIndentString();
        }
        
        const newText = this.userCode.substring(0, start) + 
                       '\n' + currentIndent + additionalIndent + 
                       this.userCode.substring(start);
        
        this.userCode = newText;
        
        this.$nextTick(() => {
          const newPosition = start + 1 + currentIndent.length + additionalIndent.length;
          textarea.selectionStart = textarea.selectionEnd = newPosition;
        });
      }
      else if (event.key === '(' || event.key === '[' || event.key === '{') {
        this.autoComplete(event);
      }
    },
    
    indentCode(textarea, start, end) {
      const indent = this.getIndentString();
      
      if (start === end) {
        const newText = this.userCode.substring(0, start) + 
                       indent + 
                       this.userCode.substring(start);
        this.userCode = newText;
        
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + indent.length;
        });
      } else {
        const beforeSelection = this.userCode.substring(0, start);
        const selection = this.userCode.substring(start, end);
        const afterSelection = this.userCode.substring(end);
        
        const indentedSelection = selection.split('\n').map(line => indent + line).join('\n');
        
        this.userCode = beforeSelection + indentedSelection + afterSelection;
      }
    },
    
    unindentCode(textarea, start, end) {
      const indentSize = this.getIndentSize();
      
      if (start === end) {
        const lines = this.userCode.substring(0, start).split('\n');
        const currentLine = lines[lines.length - 1];
        
        if (currentLine.startsWith('  ')) {
          const newText = this.userCode.substring(0, start - indentSize) + 
                         this.userCode.substring(start);
          this.userCode = newText;
          
          this.$nextTick(() => {
            textarea.selectionStart = textarea.selectionEnd = start - indentSize;
          });
        } else if (currentLine.startsWith('\t')) {
          const newText = this.userCode.substring(0, start - 1) + 
                         this.userCode.substring(start);
          this.userCode = newText;
          
          this.$nextTick(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 1;
          });
        }
      }
    },
    
    autoComplete(event) {
      const pairs = {
        '(': ')',
        '[': ']',
        '{': '}'
      };
      
      const closingChar = pairs[event.key];
      if (closingChar) {
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        const newText = this.userCode.substring(0, start) + 
                       event.key + closingChar + 
                       this.userCode.substring(end);
        
        this.userCode = newText;
        
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        });
      }
    },
    
    getIndentString() {
      if (this.currentProblem && (this.currentProblem.language === 'Python3' || this.currentProblem.language === 'Python2')) {
        return '    ';
      }
      return '  ';
    },
    
    getIndentSize() {
      return this.getIndentString().length;
    },
    
    async loadTodayStats() {
      try {
        const response = await this.$axios.get('/api/coding/stats/today');
        if (response.data.success) {
          this.todayStats = response.data.stats;
        }
      } catch (error) {
        console.error('오늘 통계 조회 오류:', error);
      }
    },
    
    async loadRanking() {
      this.rankingLoading = true;
      
      try {
        const response = await this.$axios.get('/api/coding/ranking');
        
        if (response.data.success) {
          this.ranking = response.data.ranking;
        }
      } catch (error) {
        console.error('랭킹 조회 오류:', error);
      } finally {
        this.rankingLoading = false;
      }
    },
    
    getDifficultyColor(difficulty) {
      switch (difficulty) {
        case '쉬움': return '#10b981';
        case '중간': return '#f59e0b';
        case '어려움': return '#ef4444';
        default: return '#6b7280';
      }
    },
    
    getResultType(result) {
      switch (result) {
        case '정답': return 'success';
        case '부분 정답': return 'warning';
        case '컴파일 오류': return 'error';
        case '실행 오류': return 'error';
        case '시스템 오류': return 'error';
        default: return 'info';
      }
    },
    
    getResultTitle(result) {
      switch (result) {
        case '정답': return '🎉 정답입니다!';
        case '부분 정답': return '⚡ 부분 정답입니다';
        case '컴파일 오류': return '⚠️ 컴파일 오류';
        case '실행 오류': return '💥 실행 오류';
        case '시스템 오류': return '🔧 시스템 오류';
        default: return '결과';
      }
    },

    getTestStatusColor(status) {
      switch (status) {
        case '통과': return '#10b981';
        case '다른 결과': return '#f59e0b';
        case '시간 초과': return '#ef4444';
        case '컴파일 오류': return '#ef4444';
        case '실행 오류': return '#ef4444';
        case '시스템 오류': return '#ef4444';
        default: return '#6b7280';
      }
    }
  },
  
  created() {
    this.loadRanking();
    this.loadTodayStats();
  }
}
</script>

<style scoped>
.test-container {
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
}

.page-description {
  font-size: 16px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
}

/* 메인 레이아웃 (문제 생성) */
.main-layout {
  max-width: 1600px;
  margin: 0 auto;
  padding: 32px 32px;
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 32px;
  align-items: start;
}

/* 문제 생성 섹션 */
.generate-section {
  display: flex;
  flex-direction: column;
}

.generate-card,
.ranking-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  background: rgb(var(--v-theme-surface-light));
}

.header-icon {
  margin-right: 16px;
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  padding: 12px;
  box-shadow: var(--shadow-sm);
}

.header-text {
  flex: 1;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
}

/* 폼 섹션 */
.form-section {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  font-size: 14px;
}

.custom-select :deep(.v-field) {
  border-radius: 8px;
  background: rgb(var(--v-theme-surface-light));
}

.generate-btn {
  text-transform: none !important;
  font-weight: 600;
  border-radius: 8px;
  height: 48px;
  box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
  margin-top: 8px;
}

/* 통계 섹션 */
.stats-section {
  padding: 24px;
  border-top: 1px solid rgb(var(--v-theme-divider));
  background: rgb(var(--v-theme-surface-light));
}

.stats-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 16px 0;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: rgb(var(--v-theme-surface));
  border-radius: 8px;
  border: 1px solid rgb(var(--v-theme-border-color));
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: rgb(var(--v-theme-text-secondary));
  font-weight: 500;
}

/* 랭킹 섹션 */
.ranking-section {
  position: sticky;
  top: 80px;
}

.ranking-content {
  max-height: 600px;
  overflow-y: auto;
}

.ranking-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 40px 24px;
  color: rgb(var(--v-theme-text-secondary));
}

.empty-ranking {
  text-align: center;
  padding: 40px 24px;
  color: rgb(var(--v-theme-text-secondary));
}

.empty-icon {
  margin-bottom: 16px;
}

.empty-ranking p {
  margin: 0 0 4px 0;
  font-weight: 500;
}

.empty-ranking span {
  font-size: 14px;
  color: rgb(var(--v-theme-text-disabled));
}

.ranking-list {
  padding: 16px 24px;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 8px;
  border: 1px solid rgb(var(--v-theme-divider));
  transition: all 0.2s ease;
}

.ranking-item:hover {
  background: rgb(var(--v-theme-surface-variant));
  transform: translateY(-1px);
}

.ranking-item.my-rank {
  background: rgba(var(--v-theme-primary), 0.1);
  border-color: rgb(var(--v-theme-primary));
}

.ranking-item.top-rank {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border-color: #f59e0b;
}

.rank-badge {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
  border: 2px solid rgb(var(--v-theme-border-color));
}

.rank-number {
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  font-size: 14px;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  font-size: 14px;
  margin-bottom: 2px;
}

.user-score {
  font-size: 12px;
  color: rgb(var(--v-theme-text-secondary));
}

.ranking-footer {
  padding: 16px 24px;
  text-align: center;
  border-top: 1px solid rgb(var(--v-theme-divider));
}

/* 동적 레이아웃: 문제 해결 화면 */
.problem-layout {
  max-width: 1600px;
  margin: 0 auto;
  padding: 24px 32px;
  display: grid;
  gap: 24px;
  align-items: start;
  transition: grid-template-columns 0.3s ease;
}

/* 2단 레이아웃 (제출 전) */
.problem-layout:not(.has-result) {
  grid-template-columns: 1fr 1.5fr;
}

/* 3단 레이아웃 (제출 후) */
.problem-layout.has-result {
  grid-template-columns: 1fr 1.2fr 1fr;
}

/* 공통 섹션 카드 */
.section-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  height: fit-content;
}

.section-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  background: rgb(var(--v-theme-surface-light));
}

.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.problem-actions {
  display: flex;
  gap: 8px;
}

.problem-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.problem-title {
  font-size: 20px;
  font-weight: 700;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  flex: 1;
}

.problem-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.difficulty-chip {
  font-weight: 600;
}

.section-content {
  padding: 24px;
}

/* 문제 설명 섹션 */
.problem-description {
  margin-bottom: 24px;
}

.description-text {
  background: rgb(var(--v-theme-surface-light));
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid rgb(var(--v-theme-primary));
  font-family: inherit;
  line-height: 1.6;
  white-space: pre-wrap;
  margin: 0;
  color: rgb(var(--v-theme-text-primary));
}

/* 예시 섹션 - 새로운 깔끔한 스타일 */
.examples-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 8px;
}

.example-item {
  margin-bottom: 0;
}

.example-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid rgb(var(--v-theme-border-color));
}

.example-label {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
}

.example-content {
  background: rgb(var(--v-theme-surface-variant));
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid rgb(var(--v-theme-primary));
  transition: var(--theme-transition);
}

.v-theme--dark .example-content {
  background: #1e293b;
  border-left-color: rgb(var(--v-theme-primary));
}

.example-content pre {
  margin: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  white-space: pre-wrap;
  line-height: 1.5;
  color: rgb(var(--v-theme-text-primary));
}

/* 코드 에디터 섹션 */
.code-info {
  display: flex;
  align-items: center;
  margin-top: 8px;
}

.language-badge {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
}

.code-editor-container {
  position: relative;
  margin-bottom: 16px;
}

.editor-wrapper {
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  overflow: hidden;
}

.code-textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  padding: 20px;
  background: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  letter-spacing: 0.5px;
  tab-size: 2;
  white-space: pre;
  overflow-wrap: normal;
  overflow-x: auto;
  min-height: 500px;
}

.code-textarea::placeholder {
  color: #888;
}

.code-textarea:focus {
  outline: 2px solid rgb(var(--v-theme-primary));
}

.code-textarea:disabled {
  background: #2d2d2d;
  color: #888;
  cursor: not-allowed;
}

.login-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(var(--v-theme-surface), 0.95);
  backdrop-filter: blur(2px);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.login-overlay-content {
  text-align: center;
  padding: 32px;
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  border: 1px solid rgb(var(--v-theme-border-color));
  max-width: 380px;
}

.overlay-title {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 8px;
}

.overlay-message {
  color: rgb(var(--v-theme-text-secondary));
  margin-bottom: 24px;
  line-height: 1.5;
}

.overlay-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.code-actions {
  margin-top: 16px;
}

.submit-btn {
  text-transform: none !important;
  font-weight: 600;
  border-radius: 8px;
  height: 48px;
  box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
}

.status-message {
  text-align: center;
  font-size: 14px;
  margin-top: 12px;
  padding: 8px 16px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-notice {
  background: rgba(var(--v-theme-error), 0.1);
  color: rgb(var(--v-theme-error));
  border: 1px solid rgba(var(--v-theme-error), 0.3);
}

.submit-notice {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
}

/* 결과 섹션 - 제출 후에만 표시 */
.result-section {
  opacity: 0;
  transform: translateX(30px);
  transition: all 0.4s ease;
  overflow: hidden;
  max-width: 0;
}

.result-section.result-visible {
  opacity: 1;
  transform: translateX(0);
  max-width: none;
}

.result-score-badge {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  padding: 6px 16px;
  border-radius: 20px;
  font-weight: 600;
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
  margin-top: 8px;
}

.score-text {
  font-size: 14px;
}

.result-summary {
  margin-bottom: 24px;
}

.result-alert {
  border-radius: 8px;
  margin-bottom: 0;
}

.alert-content {
  padding: 4px 0;
}

.alert-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.alert-message {
  font-size: 14px;
  opacity: 0.9;
}

/* 테스트케이스 결과 */
.test-results-section,
.code-comparison-section {
  margin-bottom: 24px;
}

.subsection-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 2px solid rgb(var(--v-theme-border-color));
}

.test-cases-grid {
  display: grid;
  gap: 12px;
}

.test-case-card {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  padding: 16px;
  transition: all 0.2s ease;
}

.test-case-card:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.test-case-card.test-통과 {
  border-left: 4px solid #10b981;
  background: #f0fdf4;
}

.test-case-card.test-다른-결과 {
  border-left: 4px solid #f59e0b;
  background: #fffbeb;
}

.test-case-card.test-시간-초과,
.test-case-card.test-컴파일-오류,
.test-case-card.test-실행-오류 {
  border-left: 4px solid #ef4444;
  background: #fef2f2;
}

.test-case-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.test-case-number {
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  font-size: 14px;
}

.status-chip {
  color: white !important;
  font-weight: 600;
  font-size: 11px;
}

.test-case-details {
  display: grid;
  gap: 8px;
}

.test-detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-label {
  font-weight: 500;
  color: rgb(var(--v-theme-text-secondary));
  min-width: 60px;
}

.detail-value {
  background: rgb(var(--v-theme-surface-variant));
  padding: 2px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: rgb(var(--v-theme-text-primary));
}

.test-case-error {
  padding: 12px;
  background: rgba(var(--v-theme-error), 0.1);
  border: 1px solid rgba(var(--v-theme-error), 0.3);
  border-radius: 6px;
  font-size: 13px;
}

.error-label {
  font-weight: 600;
  color: rgb(var(--v-theme-error));
}

.error-message {
  color: rgb(var(--v-theme-error));
  font-family: 'Courier New', monospace;
}

/* 코드 비교 */
.comparison-tabs {
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  overflow: hidden;
}

.comparison-nav {
  background: rgb(var(--v-theme-surface-light));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
}

.comparison-content {
  background: rgb(var(--v-theme-surface));
}

.code-display-container {
  padding: 20px;
  background: #1e293b;
}

.code-display {
  color: #e2e8f0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  margin: 0;
  max-height: 300px;
  overflow-y: auto;
}

.ai-code {
  background: #1e293b;
}

.user-code {
  background: #1e293b;
}

/* 결과 액션 */
.result-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgb(var(--v-theme-border-color));
}

.action-btn {
  flex: 1;
  text-transform: none !important;
  font-weight: 600;
  border-radius: 8px;
  height: 44px;
}

/* 반응형 디자인 */
@media (max-width: 1400px) {
  .problem-layout:not(.has-result) {
    grid-template-columns: 1fr 1.3fr;
  }
  
  .problem-layout.has-result {
    grid-template-columns: 1fr 1fr 1fr;
  }
}

@media (max-width: 1024px) {
  .main-layout {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  
  .ranking-section {
    position: static;
  }
  
  .problem-layout:not(.has-result),
  .problem-layout.has-result {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .examples-section {
    grid-template-columns: 1fr;
  }
  
  .result-section {
    margin-top: 24px;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 24px 20px;
  }
  
  .main-layout,
  .problem-layout {
    padding: 16px 20px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .problem-meta-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .problem-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .result-actions {
    flex-direction: column;
  }
  
  .test-detail-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .detail-label {
    min-width: auto;
  }
}

@media (max-width: 480px) {
  .section-content {
    padding: 16px;
  }
  
  .card-header,
  .section-header {
    padding: 16px;
  }
  
  .overlay-buttons {
    flex-direction: column;
  }
  
  .ranking-item {
    padding: 8px 12px;
  }
  
  .rank-badge {
    width: 32px;
    height: 32px;
  }
}
</style>