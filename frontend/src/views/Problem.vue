<template>
  <div class="problem-detail-container">
    <div v-if="loading" class="loading-section">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
      <p>문제를 불러오는 중...</p>
    </div>

    <div v-else-if="error" class="error-section">
      <v-alert type="error" prominent>
        <div class="text-h6">문제를 불러올 수 없습니다</div>
        <div>{{ errorMessage }}</div>
      </v-alert>
      <v-btn @click="$router.push('/')" color="primary" class="mt-4">
        목록으로 돌아가기
      </v-btn>
    </div>

    <div v-else-if="problem" class="content-layout">
      <div class="problem-section">
        <div class="problem-header">
          <h1 class="problem-title">{{ problem.title }}</h1>
          
          <div class="problem-meta">
            <div class="meta-item">
              <span class="meta-label">작성자:</span>
              <span class="meta-value">{{ problem.writerName }}</span>
            </div>
            
            <div class="meta-item">
              <span class="meta-label">난이도:</span>
              <v-chip 
                :color="getDifficultyColor(problem.difficulty)"
                size="small"
                class="meta-chip"
              >
                Lv. {{ problem.difficulty }}
              </v-chip>
            </div>
            
            <div class="meta-item">
              <span class="meta-label">언어:</span>
              <v-chip color="primary" variant="outlined" size="small" class="meta-chip">
                {{ problem.language }}
              </v-chip>
            </div>
            
            <div class="meta-item">
              <span class="meta-label">조회수:</span>
              <span class="meta-value">{{ problem.hits.toLocaleString() }}회</span>
            </div>
            
            <div class="meta-item">
              <span class="meta-label">등록일:</span>
              <span class="meta-value">{{ formatDate(problem.writeTime) }}</span>
            </div>
          </div>
        </div>

        <v-divider class="my-4"></v-divider>

        <div class="problem-body">
          <div v-if="parsedContent.description" class="problem-description-section">
            <h2 class="section-title">
              <v-icon color="primary">mdi-text</v-icon>
              <span class="title-text">문제 설명</span>
            </h2>
            <div class="problem-description">
              {{ parsedContent.description }}
            </div>
          </div>

          <div v-if="parsedContent.hasCode" class="problem-code-section">
            <h2 class="section-title">
              <v-icon color="primary">mdi-code-tags</v-icon>
              <span class="title-text">예시 코드</span>
              <v-chip size="small" color="secondary" variant="outlined" class="ml-2">
                {{ parsedContent.codeLanguage }}
              </v-chip>
            </h2>
            <div class="code-container">
              <div class="code-header">
                <span class="code-language">{{ parsedContent.codeLanguage }}</span>
                <v-btn 
                  @click="copyCode(parsedContent.codeContent)" 
                  size="small" 
                  variant="text" 
                  color="primary"
                  class="copy-btn"
                >
                  <v-icon size="16">mdi-content-copy</v-icon>
                  복사
                </v-btn>
              </div>
              <div class="code-content">
                <pre><code>{{ parsedContent.codeContent }}</code></pre>
              </div>
            </div>
          </div>
        </div>

        <div class="problem-actions">
          <v-btn @click="$router.push('/')" variant="outlined" color="primary">
            <v-icon left>mdi-arrow-left</v-icon>
            목록으로 돌아가기
          </v-btn>
        </div>
      </div>

      <div class="comment-section">
        <div class="comment-header">
          <h2 class="section-title">
            <v-icon color="primary">mdi-comment-multiple</v-icon>
            <span class="title-text">댓글 <span class="comment-count">({{ commentCount }})</span></span>
          </h2>
        </div>

        <div class="comment-form">
          <v-tabs v-model="commentTab" color="primary" class="comment-tabs">
            <v-tab value="text">
              <v-icon left size="16">mdi-text</v-icon>
              댓글
            </v-tab>
            <v-tab value="code">
              <v-icon left size="16">mdi-code-tags</v-icon>
              코드 (선택)
            </v-tab>
          </v-tabs>

          <v-window v-model="commentTab" class="comment-tab-content">
            <v-window-item value="text">
              <v-textarea
                v-model="newComment.text"
                placeholder="댓글을 입력하세요..."
                rows="4"
                variant="outlined"
                :disabled="!isLoggedIn"
                class="comment-textarea"
              ></v-textarea>
            </v-window-item>

            <v-window-item value="code">
              <div class="comment-code-editor">
                <textarea
                  v-model="newComment.code"
                  placeholder="관련 코드를 입력하세요 (선택사항)..."
                  @keydown="handleCommentCodeKeyDown"
                  rows="8"
                  class="comment-code-textarea"
                  spellcheck="false"
                  :disabled="!isLoggedIn"
                ></textarea>
              </div>
            </v-window-item>
          </v-window>
          
          <div class="comment-form-actions">
            <div v-if="!isLoggedIn" class="login-notice">
              댓글을 작성하려면 로그인이 필요합니다.
            </div>
            <div class="comment-buttons">
              <v-btn 
                @click="writeComment"
                color="primary"
                :disabled="!isLoggedIn || (!newComment.text.trim() && !newComment.code.trim())"
                :loading="commentLoading"
              >
                댓글 작성
              </v-btn>
            </div>
          </div>
        </div>

        <v-divider class="my-4"></v-divider>

        <div class="comment-list">
          <div v-if="commentListLoading" class="comment-loading">
            <v-progress-circular size="24" indeterminate></v-progress-circular>
            <span>댓글을 불러오는 중...</span>
          </div>
          
          <div v-else-if="comments.length === 0" class="no-comments">
            첫 번째 댓글을 작성해보세요!
          </div>
          
          <div v-else>
            <div 
              v-for="comment in comments" 
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-author">
                {{ comment.author_name }}
                <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
              </div>
              <div class="comment-content">
                <div v-if="comment.parsedContent.text" class="comment-text">
                  {{ comment.parsedContent.text }}
                </div>
                <div v-if="comment.parsedContent.hasCode" class="comment-code">
                  <div class="comment-code-header">
                    <div class="comment-code-label">첨부된 코드:</div>
                    <v-btn 
                      @click="copyCode(comment.parsedContent.codeContent)" 
                      size="small" 
                      variant="text" 
                      color="primary"
                      class="comment-copy-btn"
                    >
                      <v-icon size="14">mdi-content-copy</v-icon>
                      복사
                    </v-btn>
                  </div>
                  <div class="comment-code-block">
                    <pre><code>{{ comment.parsedContent.codeContent }}</code></pre>
                  </div>
                </div>
              </div>
              <div v-if="canDeleteComment(comment)" class="comment-actions">
                <v-btn 
                  @click="deleteComment(comment.id)"
                  size="small"
                  variant="text"
                  color="error"
                >
                  삭제
                </v-btn>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 코드 복사 성공 스낵바 -->
    <v-snackbar
      v-model="copySnackbar"
      :timeout="3000"
      color="success"
      location="bottom"
    >
      <v-icon left size="20">mdi-check-circle</v-icon>
      코드가 클립보드에 복사되었습니다!
    </v-snackbar>
  </div>
</template>

<script>
export default {
  data() {
    return {
      problem: null,
      loading: true,
      error: false,
      errorMessage: "",
      problemNo: null,
      
      comments: [],
      commentCount: 0,
      newComment: {
        text: "",
        code: ""
      },
      commentTab: "text",
      commentLoading: false,
      commentListLoading: false,
      copySnackbar: false
    }
  },
  
  computed: {
    isLoggedIn() {
      return this.$store.state.loginUser !== null;
    },
    
    currentUser() {
      return this.$store.state.loginUser;
    },

    parsedContent() {
      if (!this.problem || !this.problem.body) {
        return { description: "", hasCode: false, codeContent: "", codeLanguage: "" };
      }

      const body = this.problem.body;
      
      const codeBlockRegex = /\*\*예시 코드.*?\*\*\n```(\w+)?\n([\s\S]*?)```/;
      const match = body.match(codeBlockRegex);
      
      if (match) {
        const beforeCode = body.substring(0, match.index).trim();
        const codeLanguage = match[1] || this.problem.language || "코드";
        const codeContent = match[2].trim();
        
        return {
          description: beforeCode,
          hasCode: true,
          codeContent: codeContent,
          codeLanguage: codeLanguage
        };
      }
      
      return {
        description: body,
        hasCode: false,
        codeContent: "",
        codeLanguage: ""
      };
    }
  },
  
  methods: {
    async loadProblem() {
      this.loading = true;
      this.error = false;
      
      try {
        const response = await this.$axios.get(`/api/problem/${this.problemNo}`);
        
        if (response.data.success) {
          this.problem = response.data.problem;
          this.loadComments();
        } else {
          this.error = true;
          this.errorMessage = response.data.message || "문제를 찾을 수 없습니다.";
        }
      } catch (error) {
        console.error("문제 조회 오류:", error);
        this.error = true;
        this.errorMessage = "문제를 불러오는 중 오류가 발생했습니다.";
      } finally {
        this.loading = false;
      }
    },
    
    async loadComments() {
      this.commentListLoading = true;
      
      try {
        const response = await this.$axios.get(`/api/comment/list/${this.problemNo}`);
        
        if (response.data.success) {
          this.comments = response.data.comments.map(comment => ({
            ...comment,
            parsedContent: this.parseCommentContent(comment.content)
          }));
          this.commentCount = response.data.commentCount;
        }
      } catch (error) {
        console.error("댓글 조회 오류:", error);
      } finally {
        this.commentListLoading = false;
      }
    },

    parseCommentContent(content) {
      const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/;
      const match = content.match(codeBlockRegex);
      
      if (match) {
        const beforeCode = content.substring(0, match.index).trim();
        const codeLanguage = match[1] || "코드";
        const codeContent = match[2].trim();
        
        return {
          text: beforeCode,
          hasCode: true,
          codeContent: codeContent,
          codeLanguage: codeLanguage
        };
      }
      
      return {
        text: content,
        hasCode: false,
        codeContent: "",
        codeLanguage: ""
      };
    },

    handleCommentCodeKeyDown(event) {
      if (event.key === 'Tab') {
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        const indent = '  ';
        
        if (start === end) {
          const newText = this.newComment.code.substring(0, start) + 
                         indent + 
                         this.newComment.code.substring(start);
          this.newComment.code = newText;
          
          this.$nextTick(() => {
            textarea.selectionStart = textarea.selectionEnd = start + indent.length;
          });
        }
      }
      else if (['(', '[', '{'].includes(event.key)) {
        const pairs = { '(': ')', '[': ']', '{': '}' };
        const closingChar = pairs[event.key];
        
        event.preventDefault();
        const textarea = event.target;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        
        const newText = this.newComment.code.substring(0, start) + 
                       event.key + closingChar + 
                       this.newComment.code.substring(end);
        
        this.newComment.code = newText;
        
        this.$nextTick(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
        });
      }
    },
    
    async writeComment() {
      if (!this.newComment.text.trim() && !this.newComment.code.trim()) return;
      
      this.commentLoading = true;
      
      try {
        let commentContent = this.newComment.text.trim();
        
        if (this.newComment.code.trim()) {
          if (commentContent) commentContent += '\n\n';
          commentContent += `\`\`\`${this.problem.language || 'code'}\n${this.newComment.code.trim()}\n\`\`\``;
        }

        const response = await this.$axios.post("/api/comment/write", {
          problemNo: this.problemNo,
          content: commentContent
        });
        
        if (response.data.success) {
          this.clearComment();
          this.loadComments();
        } else {
          alert("댓글 작성 실패: " + response.data.message);
        }
      } catch (error) {
        console.error("댓글 작성 오류:", error);
        alert("댓글 작성 중 오류가 발생했습니다.");
      } finally {
        this.commentLoading = false;
      }
    },

    clearComment() {
      this.newComment.text = "";
      this.newComment.code = "";
      this.commentTab = "text";
    },

    async copyCode(codeContent) {
      try {
        await navigator.clipboard.writeText(codeContent);
        this.copySnackbar = true;
      } catch (err) {
        console.error('코드 복사 실패:', err);
        // 클립보드 API가 지원되지 않는 경우 대체 방법 사용
        try {
          const textArea = document.createElement('textarea');
          textArea.value = codeContent;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          textArea.style.top = '-999999px';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          this.copySnackbar = true;
        } catch (fallbackError) {
          console.error('대체 복사 방법도 실패:', fallbackError);
          alert('코드 복사에 실패했습니다. 수동으로 선택하여 복사해주세요.');
        }
      }
    },
    
    async deleteComment(commentNo) {
      if (!confirm("댓글을 삭제하시겠습니까?")) return;
      
      try {
        const response = await this.$axios.delete(`/api/comment/${commentNo}`);
        
        if (response.data.success) {
          this.loadComments();
        } else {
          alert("댓글 삭제 실패: " + response.data.message);
        }
      } catch (error) {
        console.error("댓글 삭제 오류:", error);
        alert("댓글 삭제 중 오류가 발생했습니다.");
      }
    },
    
    canDeleteComment(comment) {
      // author_name으로 비교하도록 수정
      return this.isLoggedIn && 
         this.currentUser && 
         comment.author_name === this.currentUser.name;
    },
    
    getDifficultyColor(difficulty) {
      switch (difficulty) {
        case "쉬움": return "success";
        case "중간": return "warning"; 
        case "어려움": return "error";
        default: return "primary";
      }
    },
    
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  },
  
  created() {
    this.problemNo = this.$route.params.no;
    
    if (!this.problemNo || isNaN(this.problemNo)) {
      this.error = true;
      this.errorMessage = "올바르지 않은 문제 번호입니다.";
      this.loading = false;
      return;
    }
    
    this.loadProblem();
  },
  
  watch: {
    '$route'(to, from) {
      if (to.params.no !== from.params.no) {
        this.problemNo = to.params.no;
        this.loadProblem();
      }
    }
  }
}
</script>

<style scoped>
.problem-detail-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  padding-top: 84px; /* 상단바와 겹치지 않도록 여백 추가 */
  min-height: 100vh;
  background: rgb(var(--v-theme-background));
  transition: var(--theme-transition);
}

.loading-section,
.error-section {
  text-align: center;
  padding: 60px 20px;
  
  p {
    margin-top: 16px;
    color: rgb(var(--v-theme-text-secondary));
    font-size: 16px;
    transition: var(--theme-transition);
  }
}

.content-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: start;
}

.problem-section {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  padding: 32px;
  transition: var(--theme-transition);
  
  .problem-header {
    margin-bottom: 24px;
    
    .problem-title {
      font-size: 28px;
      font-weight: bold;
      color: rgb(var(--v-theme-primary));
      margin-bottom: 20px;
      line-height: 1.3;
      transition: var(--theme-transition);
    }
    
    .problem-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      
      .meta-item {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .meta-label {
          font-weight: 500;
          color: rgb(var(--v-theme-text-secondary));
          font-size: 14px;
          transition: var(--theme-transition);
        }
        
        .meta-value {
          color: rgb(var(--v-theme-text-primary));
          font-size: 14px;
          transition: var(--theme-transition);
        }
        
        .meta-chip {
          margin: 0;
        }
      }
    }
  }
  
  .problem-body {
    margin-bottom: 32px;
    
    .section-title {
      font-size: 20px;
      font-weight: bold;
      color: rgb(var(--v-theme-text-primary));
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 2px solid rgb(var(--v-theme-primary));
      display: flex;
      align-items: center;
      gap: 12px;
      transition: var(--theme-transition);
      
      .title-text {
        flex: 1;
      }
    }
  }

  .problem-description-section {
    margin-bottom: 30px;
    
    .problem-description {
      background-color: rgb(var(--v-theme-surface-light));
      padding: 24px;
      border-radius: 8px;
      border-left: 4px solid rgb(var(--v-theme-primary));
      line-height: 1.6;
      font-size: 16px;
      color: rgb(var(--v-theme-text-primary));
      white-space: pre-wrap;
      transition: var(--theme-transition);
    }
  }

  .problem-code-section {
    .code-container {
      background: rgb(var(--v-theme-surface-variant));
      border-radius: 8px;
      overflow: hidden;
      transition: var(--theme-transition);
      
      .code-header {
        background: rgb(var(--v-theme-surface-variant));
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgb(var(--v-theme-border-color));
        
        .code-language {
          color: rgb(var(--v-theme-text-primary));
          font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
          font-size: 14px;
          transition: var(--theme-transition);
        }
        
        .copy-btn {
          min-width: auto !important;
        }
      }
      
      .code-content {
        padding: 0;
        
        pre {
          margin: 0;
          padding: 20px;
          overflow-x: auto;
          background: rgb(var(--v-theme-surface-variant));
          
          code {
            color: rgb(var(--v-theme-text-primary));
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.5;
          }
        }
      }
    }
  }

  /* 다크 모드에서 코드 블록 스타일 */
  .v-theme--dark & .problem-code-section .code-container {
    background: #1e293b;
    
    .code-header {
      background: #1e293b;
      border-bottom-color: #334155;
      
      .code-language {
        color: #e2e8f0;
      }
    }
    
    .code-content pre {
      background: #1e293b;
      
      code {
        color: #e2e8f0;
      }
    }
  }
  
  .problem-actions {
    padding-top: 20px;
    border-top: 1px solid rgb(var(--v-theme-divider));
    transition: var(--theme-transition);
  }
}

.comment-section {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  padding: 32px;
  transition: var(--theme-transition);
  
  .comment-header {
    .section-title {
      font-size: 20px;
      font-weight: bold;
      color: rgb(var(--v-theme-text-primary));
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      transition: var(--theme-transition);
      
      .title-text {
        flex: 1;
        
        .comment-count {
          color: rgb(var(--v-theme-text-secondary));
          font-weight: normal;
          transition: var(--theme-transition);
        }
      }
    }
  }
  
  .comment-form {
    margin-bottom: 20px;
    
    .comment-tabs {
      background: rgb(var(--v-theme-surface-light));
      border-radius: 8px 8px 0 0;
      transition: var(--theme-transition);
    }
    
    .comment-tab-content {
      border: 1px solid rgb(var(--v-theme-border-color));
      border-top: none;
      border-radius: 0 0 8px 8px;
      background: rgb(var(--v-theme-surface));
      padding: 16px;
      transition: var(--theme-transition);
    }

    .comment-textarea {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .comment-code-editor {
      .comment-code-textarea {
        width: 100%;
        border: 1px solid rgb(var(--v-theme-border-color));
        border-radius: 6px;
        padding: 12px;
        background-color: rgb(var(--v-theme-surface-variant));
        color: rgb(var(--v-theme-text-primary));
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        line-height: 1.5;
        resize: vertical;
        transition: var(--theme-transition);
        
        &::placeholder {
          color: rgb(var(--v-theme-text-disabled));
        }
        
        &:focus {
          outline: 2px solid rgb(var(--v-theme-primary));
          border-color: rgb(var(--v-theme-primary));
        }

        &:disabled {
          background-color: rgb(var(--v-theme-surface-light));
          color: rgb(var(--v-theme-text-disabled));
          cursor: not-allowed;
        }
      }
    }

    /* 다크 모드에서 코드 에디터 스타일 */
    .v-theme--dark & .comment-code-editor .comment-code-textarea {
      background-color: #1e293b;
      color: #e2e8f0;
      border-color: #334155;
      
      &::placeholder {
        color: #64748b;
      }
      
      &:disabled {
        background-color: #0f172a;
        color: #64748b;
      }
    }
    
    .comment-form-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      
      .login-notice {
        color: rgb(var(--v-theme-text-secondary));
        font-size: 14px;
        transition: var(--theme-transition);
      }

      .comment-buttons {
        display: flex;
        gap: 8px;
        align-items: center;
        margin-left: auto;
      }
    }
  }
  
  .comment-list {
    .comment-loading {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      color: rgb(var(--v-theme-text-secondary));
      transition: var(--theme-transition);
    }
    
    .no-comments {
      text-align: center;
      color: rgb(var(--v-theme-text-secondary));
      padding: 40px 20px;
      background-color: rgb(var(--v-theme-surface-light));
      border-radius: 8px;
      transition: var(--theme-transition);
    }
    
    .comment-item {
      padding: 16px;
      border: 1px solid rgb(var(--v-theme-border-color));
      border-radius: 8px;
      margin-bottom: 12px;
      background-color: rgb(var(--v-theme-surface));
      transition: var(--theme-transition);
      
      &:hover {
        box-shadow: var(--shadow);
        border-color: rgba(var(--v-theme-primary), 0.3);
      }
      
      .comment-author {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        font-weight: 500;
        color: rgb(var(--v-theme-text-primary));
        transition: var(--theme-transition);
        
        .comment-date {
          font-size: 12px;
          font-weight: normal;
          color: rgb(var(--v-theme-text-secondary));
          transition: var(--theme-transition);
        }
      }
      
      .comment-content {
        margin-bottom: 8px;

        .comment-text {
          color: rgb(var(--v-theme-text-primary));
          line-height: 1.5;
          white-space: pre-wrap;
          margin-bottom: 12px;
          transition: var(--theme-transition);
        }

        .comment-code {
          .comment-code-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
            
            .comment-code-label {
              font-size: 14px;
              color: rgb(var(--v-theme-text-secondary));
              transition: var(--theme-transition);
            }
            
            .comment-copy-btn {
              min-width: auto !important;
              padding: 4px 8px !important;
              height: auto !important;
            }
          }

          .comment-code-block {
            background: rgb(var(--v-theme-surface-variant));
            border-radius: 6px;
            overflow: auto;
            transition: var(--theme-transition);
            
            pre {
              margin: 0;
              padding: 12px;
              
              code {
                color: rgb(var(--v-theme-text-primary));
                font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                font-size: 13px;
                line-height: 1.4;
              }
            }
          }
        }

        /* 다크 모드에서 댓글 코드 블록 스타일 */
        .v-theme--dark & .comment-code .comment-code-block {
          background: #1e293b;
          
          pre code {
            color: #e2e8f0;
          }
        }
      }
      
      .comment-actions {
        text-align: right;
      }
    }
  }
}

@media (max-width: 1024px) {
  .content-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .problem-section {
    .problem-header .problem-title {
      font-size: 24px;
    }
    
    .problem-meta {
      flex-direction: column;
      gap: 12px;
      
      .meta-item {
        justify-content: space-between;
      }
    }
  }
}

@media (max-width: 768px) {
  .problem-detail-container {
    padding: 16px;
    padding-top: 80px;
  }
  
  .problem-section,
  .comment-section {
    padding: 24px;
  }
}

@media (max-width: 480px) {
  .problem-detail-container {
    padding: 12px;
    padding-top: 76px;
  }
  
  .problem-section,
  .comment-section {
    padding: 20px;
  }
}
</style>