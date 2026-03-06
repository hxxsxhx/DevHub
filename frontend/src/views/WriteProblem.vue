<template>
  <div class="write-container">
    <!-- 헤더 섹션 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-section">
          <h1 class="page-title">새 문제 작성</h1>
          <p class="page-description">개발 관련 질문이나 문제를 공유해보세요</p>
        </div>
      </div>
    </div>

    <!-- 메인 콘텐츠 -->
    <div class="main-content">
      <div class="form-container">
        <!-- 기본 정보 섹션 -->
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">
              <v-icon left color="#2563eb">mdi-information-outline</v-icon>
              기본 정보
            </h3>
            <p class="section-description">문제의 기본 정보를 입력해주세요</p>
          </div>
          
          <div class="form-grid">
            <div class="form-group full-width">
              <v-text-field 
                v-model="problem.title" 
                label="문제 제목"
                placeholder="예: React에서 state 업데이트가 안 되는 문제"
                counter="200"
                maxlength="200"
                variant="outlined"
                density="comfortable"
                class="custom-input"
              ></v-text-field>
            </div>
            
            <div class="form-group full-width">
              <v-text-field 
                v-model="writerName" 
                label="작성자"
                readonly
                variant="outlined"
                density="comfortable"
                class="custom-input readonly-input"
              ></v-text-field>
            </div>
            
            <div class="form-group">
              <v-select
                v-model="problem.difficulty"
                :items="difficultyOptions"
                label="난이도"
                placeholder="난이도 선택"
                variant="outlined"
                density="comfortable"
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
              <v-select
                v-model="problem.language"
                :items="languageOptions"
                label="프로그래밍 언어"
                placeholder="언어 선택"
                variant="outlined"
                density="comfortable"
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
          </div>
        </div>

        <!-- 내용 작성 섹션 -->
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">
              <v-icon left color="#2563eb">mdi-pencil-outline</v-icon>
              내용 작성
            </h3>
            <p class="section-description">문제 상황과 관련 코드를 작성해주세요</p>
          </div>

          <v-tabs v-model="activeTab" color="#2563eb" class="content-tabs">
            <v-tab value="description" class="tab-item">
              <v-icon start>mdi-text-box-outline</v-icon>
              문제 설명
            </v-tab>
            <v-tab value="code" class="tab-item">
              <v-icon start>mdi-code-tags</v-icon>
              예시 코드 (선택)
            </v-tab>
          </v-tabs>

          <v-window v-model="activeTab" class="tab-content">
            <v-window-item value="description">
              <div class="tab-panel">
                <v-textarea 
                  v-model="problem.description" 
                  placeholder="문제 상황을 상세히 설명해주세요&#10;&#10;💡 작성 팁:&#10;• 어떤 상황에서 문제가 발생했는지&#10;• 어떤 결과를 기대했는지&#10;• 현재 어떤 오류나 문제가 생기는지&#10;• 시도해본 해결 방법이 있는지"
                  rows="12"
                  variant="outlined"
                  no-resize
                  class="description-textarea"
                ></v-textarea>
                
                <div class="editor-tip">
                  <v-icon size="16" color="#2563eb">mdi-lightbulb-outline</v-icon>
                  <span>구체적이고 명확한 설명이 더 좋은 답변을 받는 데 도움이 됩니다</span>
                </div>
              </div>
            </v-window-item>

            <v-window-item value="code">
              <div class="tab-panel">
                <div class="code-editor-wrapper">
                  <div class="code-editor-header">
                    <div class="editor-info">
                      <v-icon size="18" color="white">mdi-code-tags</v-icon>
                      <span>코드 에디터</span>
                    </div>
                    <div class="language-badge" v-if="problem.language">
                      {{ problem.language }}
                    </div>
                  </div>
                  
                  <textarea
                    v-model="problem.codeExample"
                    placeholder="관련 코드를 입력하세요 (선택사항)&#10;&#10;// 예시:&#10;function handleClick() {&#10;    // 문제가 되는 코드&#10;    setState(newValue);&#10;}"
                    @keydown="handleCodeKeyDown"
                    rows="12"
                    class="code-textarea"
                    spellcheck="false"
                  ></textarea>
                </div>
                
                <div class="editor-tip">
                  <div class="tip-left">
                    <v-icon size="16" color="#2563eb">mdi-keyboard</v-icon>
                    <span>Tab으로 들여쓰기, Shift+Tab으로 내어쓰기</span>
                  </div>
                  <div class="tip-right" v-if="problem.language">
                    <v-chip size="small" color="#2563eb" variant="outlined">
                      {{ problem.language }}
                    </v-chip>
                  </div>
                </div>
              </div>
            </v-window-item>
          </v-window>
        </div>

        <!-- 제출 버튼 -->
        <div class="submit-section">
          <div class="submit-buttons">
            <v-btn 
              color="#2563eb" 
              @click="writeProblem()" 
              class="submit-btn" 
              size="large"
              :loading="isSubmitting"
            >
              <v-icon start>mdi-send</v-icon>
              문제 등록
            </v-btn>
            <v-btn 
              variant="outlined" 
              @click="$router.push('/')"
              class="back-btn"
              size="large"
            >
              <v-icon start>mdi-arrow-left</v-icon>
              목록으로 돌아가기
            </v-btn>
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
      activeTab: "description",
      isSubmitting: false,
      problem: {
        title: "",
        description: "",
        codeExample: "",
        difficulty: "",
        language: ""
      },
      difficultyOptions: [
        { title: "쉬움", value: "쉬움" },
        { title: "중간", value: "중간" },
        { title: "어려움", value: "어려움" }
      ],
      languageOptions: [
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
      ]
    }
  },
  
  computed: {
    writerName() {
      return this.$store.state.loginUser ? this.$store.state.loginUser.name : ""
    }
  },
  
  methods: {
    getDifficultyColor(difficulty) {
      const colors = {
        '쉬움': '#10b981',
        '중간': '#f59e0b',
        '어려움': '#ef4444'
      };
      return colors[difficulty] || '#6b7280';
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

    handleCodeKeyDown(event) {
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
        const lines = this.problem.codeExample.substring(0, start).split('\n');
        const currentLine = lines[lines.length - 1];
        
        const indentMatch = currentLine.match(/^(\s*)/);
        const currentIndent = indentMatch ? indentMatch[1] : '';
        
        let additionalIndent = '';
        if (currentLine.trim().endsWith('{') || 
            currentLine.trim().endsWith(':') ||
            currentLine.trim().endsWith('(')) {
          additionalIndent = this.getIndentString();
        }
        
        const newText = this.problem.codeExample.substring(0, start) + 
                       '\n' + currentIndent + additionalIndent + 
                       this.problem.codeExample.substring(start);
        
        this.problem.codeExample = newText;
        
        this.$nextTick(() => {
          const newPosition = start + 1 + currentIndent.length + additionalIndent.length;
          textarea.selectionStart = textarea.selectionEnd = newPosition;
        });
      }
      else if (['(', '[', '{'].includes(event.key)) {
        this.autoComplete(event);
      }
    },
    
    indentCode(textarea, start, end) {
      const indent = this.getIndentString();
      
      if (start === end) {
        const newText = this.problem.codeExample.substring(0, start) + 
                       indent + 
                       this.problem.codeExample.substring(start);
        this.problem.codeExample = newText;
        
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + indent.length;
        });
      } else {
        const beforeSelection = this.problem.codeExample.substring(0, start);
        const selection = this.problem.codeExample.substring(start, end);
        const afterSelection = this.problem.codeExample.substring(end);
        
        const indentedSelection = selection.split('\n').map(line => indent + line).join('\n');
        
        this.problem.codeExample = beforeSelection + indentedSelection + afterSelection;
      }
    },
    
    unindentCode(textarea, start, end) {
      const indentSize = this.getIndentSize();
      
      if (start === end) {
        const lines = this.problem.codeExample.substring(0, start).split('\n');
        const currentLine = lines[lines.length - 1];
        
        if (currentLine.startsWith('  ')) {
          const newText = this.problem.codeExample.substring(0, start - indentSize) + 
                         this.problem.codeExample.substring(start);
          this.problem.codeExample = newText;
          
          this.$nextTick(() => {
            textarea.selectionStart = textarea.selectionEnd = start - indentSize;
          });
        } else if (currentLine.startsWith('\t')) {
          const newText = this.problem.codeExample.substring(0, start - 1) + 
                         this.problem.codeExample.substring(start);
          this.problem.codeExample = newText;
          
          this.$nextTick(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 1;
          });
        }
      }
    },
    
    autoComplete(event) {
      const pairs = { '(': ')', '[': ']', '{': '}' };
      const closingChar = pairs[event.key];
      
      if (closingChar) {
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        const newText = this.problem.codeExample.substring(0, start) + 
                       event.key + closingChar + 
                       this.problem.codeExample.substring(end);
        
        this.problem.codeExample = newText;
        
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        });
      }
    },
    
    getIndentString() {
      if (this.problem.language === 'Python3' || this.problem.language === 'Python2') {
        return '    ';
      }
      return '  ';
    },
    
    getIndentSize() {
      return this.getIndentString().length;
    },

    async writeProblem() {
      if (!this.$store.state.loginUser) {
        alert("로그인이 필요합니다.")
        this.$router.push("/login")
        return
      }
      
      if (this.problem.title.trim() === "") {
        alert("문제 제목을 입력해주세요.")
        return
      }
      
      if (this.problem.description.trim() === "") {
        alert("문제 설명을 입력해주세요.")
        return
      }
      
      if (!this.problem.difficulty) {
        alert("난이도를 선택해주세요.")
        return
      }
      
      if (!this.problem.language) {
        alert("프로그래밍 언어를 선택해주세요.")
        return
      }

      this.isSubmitting = true;

      let finalBody = this.problem.description;
      
      if (this.problem.codeExample && this.problem.codeExample.trim()) {
        finalBody += `\n\n**예시 코드 (${this.problem.language}):**\n\`\`\`${this.problem.language.toLowerCase()}\n${this.problem.codeExample}\n\`\`\``;
      }

      try {
        const submitData = {
          title: this.problem.title,
          body: finalBody,
          difficulty: this.problem.difficulty,
          language: this.problem.language
        };

        var response = await this.$axios.post("/api/write", submitData)
        
        if (response.data.success) {
          alert("문제가 성공적으로 등록되었습니다!")
          this.$router.push("/")
        } else {
          alert(response.data.message)
        }
      } catch (error) {
        console.error("문제 등록 중 오류:", error)
        alert("문제 등록 중 오류가 발생했습니다. 다시 시도해주세요.")
      } finally {
        this.isSubmitting = false;
      }
    }
  },
  
  created() {
    if (!this.$store.state.loginUser) {
      alert("로그인이 필요합니다.")
      this.$router.push("/login")
    }
  }
}
</script>

<style scoped>
.write-container {
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  padding-top: 64px;
  transition: var(--theme-transition);
}

/* 헤더 섹션 - 다른 파일들과 동일한 스타일 */
.header-section {
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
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
  letter-spacing: 0.5px;
  transition: var(--theme-transition);
}

.page-description {
  font-size: 16px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0;
  transition: var(--theme-transition);
}

.header-actions {
  flex-shrink: 0;
}

.back-btn {
  text-transform: none !important;
  font-weight: 500;
  color: rgb(var(--v-theme-text-secondary)) !important;
  border-color: rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.back-btn:hover {
  background-color: rgb(var(--v-theme-surface-light)) !important;
  border-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-primary)) !important;
}

/* 메인 콘텐츠 */
.main-content {
  max-width: 1000px;
  margin: 0 auto;
  padding: 32px 24px;
}

.form-container {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: var(--theme-transition);
}

.form-section {
  padding: 32px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  transition: var(--theme-transition);
}

.form-section:last-child {
  border-bottom: none;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: var(--theme-transition);
}

.section-description {
  color: rgb(var(--v-theme-text-secondary));
  font-size: 14px;
  margin: 0;
  transition: var(--theme-transition);
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.custom-input, .custom-select {
  margin-bottom: 8px;
}

.custom-input :deep(.v-field) {
  border-radius: 8px;
  border-color: rgb(var(--v-theme-border-color));
  background: rgb(var(--v-theme-surface));
}

.custom-input :deep(.v-field:hover) {
  border-color: rgb(var(--v-theme-primary));
}

.custom-input :deep(.v-field--focused) {
  border-color: rgb(var(--v-theme-primary)) !important;
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.1) !important;
}

.custom-input :deep(.v-field__input) {
  color: rgb(var(--v-theme-text-primary));
}

.custom-select :deep(.v-field) {
  border-radius: 8px;
  background: rgb(var(--v-theme-surface-light));
  border-color: rgb(var(--v-theme-border-color));
}

.custom-select :deep(.v-field:hover) {
  border-color: rgb(var(--v-theme-primary));
}

.custom-select :deep(.v-field__input) {
  color: rgb(var(--v-theme-text-primary));
}

.readonly-input :deep(.v-field) {
  background-color: rgb(var(--v-theme-surface-light));
  border-color: rgb(var(--v-theme-border-color));
}

.readonly-input :deep(.v-field__input) {
  color: rgb(var(--v-theme-text-secondary));
}

/* 탭 스타일 */
.content-tabs {
  border-radius: 8px 8px 0 0;
  background-color: rgb(var(--v-theme-surface-light));
  margin-bottom: 0;
  transition: var(--theme-transition);
}

.tab-item {
  font-weight: 500;
  text-transform: none !important;
  letter-spacing: normal;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.tab-item.v-tab--selected {
  color: rgb(var(--v-theme-primary));
}

.tab-content {
  border: 1px solid rgb(var(--v-theme-border-color));
  border-top: none;
  border-radius: 0 0 8px 8px;
  background: rgb(var(--v-theme-surface));
  transition: var(--theme-transition);
}

.tab-panel {
  padding: 24px;
}

/* 텍스트 에어리어 */
.description-textarea :deep(.v-field) {
  border-radius: 8px;
  border-color: rgb(var(--v-theme-border-color));
  background: rgb(var(--v-theme-surface));
}

.description-textarea :deep(.v-field:hover) {
  border-color: rgb(var(--v-theme-primary));
}

.description-textarea :deep(.v-field--focused) {
  border-color: rgb(var(--v-theme-primary)) !important;
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.1) !important;
}

.description-textarea :deep(.v-field__input) {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: rgb(var(--v-theme-text-primary));
}

.description-textarea :deep(.v-field__input::placeholder) {
  color: rgb(var(--v-theme-text-disabled));
}

/* 코드 에디터 */
.code-editor-wrapper {
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  overflow: hidden;
  background: rgb(var(--v-theme-surface-variant));
  transition: var(--theme-transition);
}

.v-theme--dark .code-editor-wrapper {
  background: #1e293b;
}

.code-editor-header {
  background: rgb(var(--v-theme-surface-variant));
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.v-theme--dark .code-editor-header {
  background: #334155;
  border-bottom-color: #475569;
}

.editor-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgb(var(--v-theme-text-primary));
  font-size: 14px;
  font-weight: 500;
  transition: var(--theme-transition);
}

.v-theme--dark .editor-info {
  color: #cbd5e1;
}

.language-badge {
  background: rgb(var(--v-theme-primary));
  color: white;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.code-textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: vertical;
  padding: 20px;
  background-color: rgb(var(--v-theme-surface-variant));
  color: rgb(var(--v-theme-text-primary));
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: 0.5px;
  tab-size: 2;
  white-space: pre;
  overflow-wrap: normal;
  overflow-x: auto;
  transition: var(--theme-transition);
}

.v-theme--dark .code-textarea {
  background-color: #1e293b;
  color: #e2e8f0;
}

.code-textarea::placeholder {
  color: rgb(var(--v-theme-text-disabled));
  transition: var(--theme-transition);
}

.v-theme--dark .code-textarea::placeholder {
  color: #64748b;
}

.code-textarea:focus {
  background-color: rgb(var(--v-theme-surface-variant));
}

.v-theme--dark .code-textarea:focus {
  background-color: #1e293b;
}

/* 에디터 팁 */
.editor-tip {
  margin-top: 16px;
  padding: 12px 16px;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 8px;
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-left: 3px solid rgb(var(--v-theme-primary));
  transition: var(--theme-transition);
}

.tip-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 제출 섹션 */
.submit-section {
  padding: 32px;
  text-align: center;
  background: rgb(var(--v-theme-surface-light));
  transition: var(--theme-transition);
}

.submit-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.submit-btn {
  min-width: 160px;
  height: 48px;
  border-radius: 8px;
  font-weight: 600;
  text-transform: none !important;
  letter-spacing: normal;
  box-shadow: var(--shadow);
  background: rgb(var(--v-theme-primary));
  color: white;
  transition: var(--theme-transition);
}

.submit-btn:hover {
  background: rgb(var(--v-theme-primary-darken-1));
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.back-btn {
  min-width: 160px;
  height: 48px;
  border-radius: 8px;
  font-weight: 600;
  text-transform: none !important;
  letter-spacing: normal;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-text-secondary));
  border: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.back-btn:hover {
  background: rgb(var(--v-theme-surface-light));
  color: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-1px);
  box-shadow: var(--shadow);
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .header-content {
    padding: 24px 20px;
  }
  
  .main-content {
    padding: 24px 20px;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 24px 20px;
  }

  .form-section {
    padding: 24px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .tab-panel {
    padding: 20px;
  }

  .page-title {
    font-size: 24px;
  }

  .submit-buttons {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .header-content,
  .main-content {
    padding: 16px;
  }
  
  .form-section {
    padding: 16px;
  }
}
</style>