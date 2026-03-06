<template>
  <div class="mypage-container">
    <!-- 헤더 섹션 -->
    <div class="header-section">
      <div class="header-content">
        <div class="title-section">
          <h1 class="page-title">마이페이지</h1>
          <p class="page-description">내 정보와 활동 내역을 확인하고 관리하세요</p>
        </div>
      </div>
    </div>

    <!-- 메인 콘텐츠 -->
    <div class="main-content">
      <div class="content-layout">
        <!-- 좌측 사이드바 -->
        <div class="sidebar">
          <div class="sidebar-card">
            <div class="sidebar-header">
              <h3>메뉴</h3>
            </div>
            <div class="sidebar-menu">
              <div 
                class="menu-item"
                :class="{ active: currentView === 'profile' }"
                @click="setCurrentView('profile')"
              >
                <v-icon size="20">mdi-account</v-icon>
                <span>내 정보</span>
              </div>
              <div 
                class="menu-item"
                :class="{ active: currentView === 'changeName' }"
                @click="setCurrentView('changeName')"
              >
                <v-icon size="20">mdi-account-edit</v-icon>
                <span>이름 변경</span>
              </div>
              <div 
                class="menu-item"
                :class="{ active: currentView === 'changePassword' }"
                @click="setCurrentView('changePassword')"
              >
                <v-icon size="20">mdi-lock</v-icon>
                <span>비밀번호 변경</span>
              </div>
              <div 
                class="menu-item"
                :class="{ active: currentView === 'interests' }"
                @click="setCurrentView('interests')"
              >
                <v-icon size="20">mdi-heart</v-icon>
                <span>관심분야 수정</span>
              </div>
              <div 
                class="menu-item"
                :class="{ active: currentView === 'activity' }"
                @click="setCurrentView('activity')"
              >
                <v-icon size="20">mdi-chart-line</v-icon>
                <span>내 활동</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 우측 메인 콘텐츠 -->
        <div class="main-panel">
          <!-- 내 정보 -->
          <div v-if="currentView === 'profile'" class="content-card">
            <div class="content-header">
              <h2>내 정보</h2>
            </div>
            
            <div class="profile-section">
              <!-- 프로필 아바타 -->
              <div class="profile-avatar">
                <div class="avatar-circle">
                  <v-icon size="48" color="white">mdi-account</v-icon>
                </div>
              </div>

              <!-- 기본 정보 -->
              <div class="basic-info">
                <div class="info-row">
                  <span class="info-label">아이디</span>
                  <span class="info-value">{{ userInfo.id }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">이름</span>
                  <span class="info-value">{{ userInfo.name }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">총 점수</span>
                  <span class="info-value">
                    <v-icon size="16" color="#ffd700" class="mr-1">mdi-trophy</v-icon>
                    {{ userInfo.totalScore.toLocaleString() }}점
                  </span>
                </div>
              </div>

              <!-- 개발자 등급 표시 -->
              <div class="level-section">
                <div class="level-header">
                  <h3 class="level-title">
                    <v-icon size="20" color="#2563eb" class="mr-2">mdi-star-circle</v-icon>
                    개발자 등급
                  </h3>
                  <div class="current-level-badge">
                    <v-chip 
                      :color="getLevelColor(currentLevel)"
                      variant="flat"
                      size="small"
                      class="level-chip"
                    >
                      <v-icon start size="14">{{ getLevelIcon(currentLevel) }}</v-icon>
                      {{ getLevelText(currentLevel) }}
                    </v-chip>
                  </div>
                </div>

                <div class="level-progress-container">
                  <!-- 레벨 포인트들 -->
                  <div class="level-points">
                    <div 
                      v-for="(level, index) in levelConfig"
                      :key="level.key"
                      class="level-point"
                      :class="{ 
                        'active': userInfo.totalScore >= level.minScore,
                        'current': currentLevel === level.key
                      }"
                    >
                      <div class="point-circle">
                        <v-icon 
                          :size="currentLevel === level.key ? '18' : '14'"
                          :color="userInfo.totalScore >= level.minScore ? level.color : '#e5e7eb'"
                        >
                          {{ level.icon }}
                        </v-icon>
                      </div>
                      <div class="point-label">
                        <span class="level-name">{{ level.name }}</span>
                        <span class="level-score">{{ level.minScore.toLocaleString() }}점</span>
                      </div>
                    </div>
                  </div>

                  <!-- 진행 바 -->
                  <div class="progress-track">
                    <div 
                      class="progress-fill"
                      :style="{ width: progressPercentage + '%' }"
                    ></div>
                    
                    <!-- 현재 위치 표시 -->
                    <div 
                      class="current-position"
                      :style="{ left: progressPercentage + '%' }"
                    >
                      <div class="position-marker">
                        <div class="marker-pulse"></div>
                        <div class="marker-dot"></div>
                      </div>
                      <div class="position-tooltip">
                        <span class="tooltip-score">{{ userInfo.totalScore.toLocaleString() }}점</span>
                        <span class="tooltip-text">현재 위치</span>
                      </div>
                    </div>
                  </div>

                  <!-- 다음 레벨 정보 -->
                  <div v-if="nextLevelInfo" class="next-level-info">
                    <div class="next-level-card">
                      <div class="card-icon">
                        <v-icon :color="nextLevelInfo.color" size="20">{{ nextLevelInfo.icon }}</v-icon>
                      </div>
                      <div class="card-content">
                        <h4 class="next-level-title">다음 등급: {{ nextLevelInfo.name }}</h4>
                        <p class="next-level-desc">
                          <span class="remaining-score">{{ remainingScore.toLocaleString() }}점</span> 더 얻으면 승급!
                        </p>
                        <div class="mini-progress">
                          <div class="mini-progress-bg"></div>
                          <div 
                            class="mini-progress-fill"
                            :style="{ width: nextLevelProgress + '%' }"
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div v-else class="max-level-info">
                    <div class="max-level-card">
                      <div class="card-icon">
                        <v-icon color="#ffd700" size="24">mdi-crown</v-icon>
                      </div>
                      <div class="card-content">
                        <h4 class="max-level-title">🎉 최고 등급 달성!</h4>
                        <p class="max-level-desc">축하합니다! 최고 개발자 등급에 도달했습니다.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 관심 분야 -->
              <div class="interests-section">
                <div class="section-title">
                  <h3>관심 분야</h3>
                  <span class="selection-count">({{ userInfo.interests.length }}/3)</span>
                </div>
                
                <div class="interests-display">
                  <div v-if="userInfo.interests.length > 0" class="interests-tags">
                    <v-chip
                      v-for="interest in userInfo.interests"
                      :key="interest"
                      color="#2563eb"
                      variant="flat"
                      size="small"
                      class="interest-tag"
                    >
                      {{ interest }}
                    </v-chip>
                  </div>
                  <div v-else class="no-interests">
                    선택된 관심 분야가 없습니다.
                  </div>
                  
                  <v-btn
                    color="#2563eb"
                    variant="outlined"
                    size="small"
                    @click="setCurrentView('interests')"
                    class="edit-btn"
                  >
                    <v-icon start size="16">mdi-pencil</v-icon>
                    관심분야 수정하러 가기
                  </v-btn>
                </div>
              </div>
            </div>
          </div>

          <!-- 이름 변경 -->
          <div v-if="currentView === 'changeName'" class="content-card">
            <div class="content-header">
              <h2>이름 변경</h2>
            </div>
            
            <div class="form-section">
              <v-form ref="nameForm" v-model="nameFormValid">
                <div class="form-group">
                  <label class="form-label">현재 이름</label>
                  <div class="input-container">
                    <v-text-field
                      :value="userInfo.name"
                      readonly
                      variant="outlined"
                      density="comfortable"
                      class="styled-input readonly-input"
                      hide-details
                    ></v-text-field>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">새 이름</label>
                  <div class="input-container">
                    <v-text-field
                      v-model="nameInfo.newName"
                      placeholder="새로운 이름을 입력하세요"
                      variant="outlined"
                      density="comfortable"
                      class="styled-input"
                      :rules="[
                        v => !!v || '새 이름을 입력해주세요',
                        v => v.length >= 2 || '이름은 2자 이상이어야 합니다',
                        v => v.length <= 30 || '이름은 30자 이하여야 합니다'
                      ]"
                    ></v-text-field>
                  </div>
                </div>

                <div class="form-actions">
                  <v-btn
                    color="#2563eb"
                    @click="changeName"
                    :loading="nameLoading"
                    :disabled="!nameFormValid"
                  >
                    이름 변경
                  </v-btn>
                </div>
              </v-form>
            </div>
          </div>

          <!-- 비밀번호 변경 -->
          <div v-if="currentView === 'changePassword'" class="content-card">
            <div class="content-header">
              <h2>비밀번호 변경</h2>
            </div>
            
            <div class="form-section">
              <v-form ref="passwordForm" v-model="passwordFormValid">
                <div class="form-group">
                  <label class="form-label">현재 비밀번호</label>
                  <div class="input-container">
                    <v-text-field
                      v-model="passwordInfo.currentPassword"
                      type="password"
                      placeholder="현재 비밀번호를 입력하세요"
                      variant="outlined"
                      density="comfortable"
                      class="styled-input"
                      :rules="[v => !!v || '현재 비밀번호를 입력해주세요']"
                    ></v-text-field>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">새 비밀번호</label>
                  <div class="input-container">
                    <v-text-field
                      v-model="passwordInfo.newPassword"
                      type="password"
                      placeholder="새 비밀번호를 입력하세요"
                      variant="outlined"
                      density="comfortable"
                      class="styled-input"
                      :rules="[
                        v => !!v || '새 비밀번호를 입력해주세요',
                        v => v.length >= 6 || '비밀번호는 6자 이상이어야 합니다'
                      ]"
                    ></v-text-field>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">새 비밀번호 확인</label>
                  <div class="input-container">
                    <v-text-field
                      v-model="passwordInfo.confirmPassword"
                      type="password"
                      placeholder="새 비밀번호를 다시 입력하세요"
                      variant="outlined"
                      density="comfortable"
                      class="styled-input"
                      :rules="[
                        v => !!v || '비밀번호 확인을 입력해주세요',
                        v => v === passwordInfo.newPassword || '비밀번호가 일치하지 않습니다'
                      ]"
                    ></v-text-field>
                  </div>
                </div>

                <div class="form-actions">
                  <v-btn
                    color="#2563eb"
                    @click="changePassword"
                    :loading="passwordLoading"
                    :disabled="!passwordFormValid"
                  >
                    비밀번호 변경
                  </v-btn>
                </div>
              </v-form>
            </div>
          </div>

          <!-- 관심분야 수정 -->
          <div v-if="currentView === 'interests'" class="content-card">
            <div class="content-header">
              <h2>관심분야 수정</h2>
            </div>
            
            <div class="form-section">
              <div class="interests-edit">
                <div class="current-interests-display">
                  <h3 class="current-title">현재 선택된 관심분야</h3>
                  <div v-if="userInfo.interests.length > 0" class="current-interests-tags">
                    <v-chip
                      v-for="interest in userInfo.interests"
                      :key="interest"
                      color="#2563eb"
                      variant="flat"
                      size="small"
                      class="interest-tag"
                    >
                      {{ interest }}
                    </v-chip>
                  </div>
                  <div v-else class="no-current-interests">
                    현재 선택된 관심 분야가 없습니다.
                  </div>
                </div>

                <div class="interests-selection">
                  <h4 class="selection-title">관심 분야를 선택해주세요 (최대 3개)</h4>
                  <div class="interests-grid-edit">
                    <div
                      v-for="interest in interestOptions"
                      :key="interest"
                      class="interest-card"
                      :class="{ 
                        'selected': userInfo.interests.includes(interest),
                        'disabled': !userInfo.interests.includes(interest) && userInfo.interests.length >= 3
                      }"
                      @click="toggleInterest(interest)"
                    >
                      <span class="interest-text">{{ interest }}</span>
                      <v-icon 
                        v-if="userInfo.interests.includes(interest)" 
                        size="16" 
                        color="white"
                        class="check-icon"
                      >
                        mdi-check
                      </v-icon>
                    </div>
                  </div>
                </div>
                
                <div class="edit-actions">
                  <v-btn
                    color="#2563eb"
                    @click="saveUserInfo"
                    :loading="loading"
                  >
                    저장
                  </v-btn>
                  <v-btn
                    variant="outlined"
                    @click="cancelEditing"
                    :disabled="loading"
                  >
                    취소
                  </v-btn>
                </div>
              </div>
            </div>
          </div>

          <!-- 내 활동 -->
          <div v-if="currentView === 'activity'" class="content-card">
            <div class="content-header">
              <h2>내 활동</h2>
            </div>
            
            <div class="activity-section">
              <div class="tabs-container">
                <v-tabs v-model="activeTab" color="#2563eb" class="activity-tabs">
                  <v-tab value="problems">
                    <v-icon start size="18">mdi-file-document</v-icon>
                    내 문제
                  </v-tab>
                  <v-tab value="comments">
                    <v-icon start size="18">mdi-comment</v-icon>
                    내 댓글
                  </v-tab>
                  <v-tab value="submissions">
                    <v-icon start size="18">mdi-code-braces</v-icon>
                    제출 기록
                  </v-tab>
                </v-tabs>
              </div>

              <v-window v-model="activeTab" class="activity-content">
                <!-- 내 문제 -->
                <v-window-item value="problems">
                  <div v-if="loadingProblems" class="loading-state">
                    <v-progress-circular indeterminate color="#2563eb" size="32"></v-progress-circular>
                    <p>문제 목록을 불러오는 중...</p>
                  </div>
                  
                  <div v-else-if="!myProblems || myProblems.length === 0" class="empty-state">
                    <v-icon size="48" color="#9ca3af">mdi-file-document-outline</v-icon>
                    <p>작성한 문제가 없습니다.</p>
                  </div>
                  
                  <div v-else class="activity-list">
                    <div
                      v-for="problem in myProblems"
                      :key="problem.no"
                      class="activity-item"
                      @click="goToProblem(problem.no)"
                    >
                      <div class="item-content">
                        <div class="item-header">
                          <h4 class="item-title">{{ problem.title }}</h4>
                          <v-chip 
                            :color="getDifficultyColor(problem.difficulty)"
                            size="small"
                          >
                            {{ problem.difficulty }}
                          </v-chip>
                        </div>
                        <div class="item-meta">
                          <span>{{ problem.language }}</span>
                          <span>조회수: {{ problem.hits }}</span>
                          <span>{{ formatDate(problem.writeTime) }}</span>
                        </div>
                      </div>
                      <v-icon color="#2563eb">mdi-chevron-right</v-icon>
                    </div>
                  </div>
                </v-window-item>

                <!-- 내 댓글 -->
                <v-window-item value="comments">
                  <div v-if="loadingComments" class="loading-state">
                    <v-progress-circular indeterminate color="#2563eb" size="32"></v-progress-circular>
                    <p>댓글 목록을 불러오는 중...</p>
                  </div>
                  
                  <div v-else-if="!myComments || myComments.length === 0" class="empty-state">
                    <v-icon size="48" color="#9ca3af">mdi-comment-outline</v-icon>
                    <p>작성한 댓글이 없습니다.</p>
                  </div>
                  
                  <div v-else class="activity-list">
                    <div
                      v-for="comment in myComments"
                      :key="comment.id"
                      class="activity-item"
                      :class="{ 'deleted-item': comment.isDeleted }"
                      @click="goToProblemFromComment(comment)"
                    >
                      <div class="item-content">
                        <div class="item-header">
                          <h4 class="item-title">{{ truncateText(comment.content, 40) }}</h4>
                        </div>
                        <div class="item-meta">
                          <span>문제: {{ comment.problemTitle }}</span>
                          <span>{{ formatDate(comment.createdAt) }}</span>
                        </div>
                      </div>
                      <v-icon :color="comment.isDeleted ? '#9ca3af' : '#2563eb'">
                        mdi-chevron-right
                      </v-icon>
                    </div>
                  </div>
                </v-window-item>

                <!-- 제출 기록 -->
                <v-window-item value="submissions">
                  <div v-if="loadingSubmissions" class="loading-state">
                    <v-progress-circular indeterminate color="#2563eb" size="32"></v-progress-circular>
                    <p>제출 기록을 불러오는 중...</p>
                  </div>
                  
                  <div v-else-if="!mySubmissions || mySubmissions.length === 0" class="empty-state">
                    <v-icon size="48" color="#9ca3af">mdi-code-braces</v-icon>
                    <p>제출 기록이 없습니다.</p>
                  </div>
                  
                  <div v-else class="activity-list">
                    <div
                      v-for="submission in mySubmissions"
                      :key="submission.id"
                      class="activity-item"
                      @click="showSubmissionDetail(submission)"
                    >
                      <div class="item-content">
                        <div class="item-header">
                          <h4 class="item-title">{{ submission.problemTitle }}</h4>
                          <v-chip 
                            :color="getResultColor(submission.result)"
                            size="small"
                          >
                            {{ submission.result }}
                          </v-chip>
                        </div>
                        <div class="item-meta">
                          <span>점수: {{ submission.score }}점</span>
                          <span>{{ formatDate(submission.submitTime) }}</span>
                        </div>
                      </div>
                      <v-icon color="#2563eb">mdi-chevron-right</v-icon>
                    </div>
                  </div>
                </v-window-item>
              </v-window>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 제출 기록 상세 다이얼로그 -->
    <v-dialog v-model="submissionDetailDialog" max-width="800px">
      <v-card>
        <v-card-title class="dialog-title">
          <span>제출 기록 상세</span>
          <v-btn icon variant="text" @click="submissionDetailDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text v-if="selectedSubmission" class="dialog-content">
          <div class="submission-detail">
            <div class="detail-section">
              <h3>기본 정보</h3>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="detail-label">문제:</span>
                  <span class="detail-value">{{ selectedSubmission.problemTitle }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">난이도:</span>
                  <v-chip 
                    :color="getDifficultyColor(selectedSubmission.difficulty)"
                    size="small"
                    variant="flat"
                    class="compact-chip"
                  >
                    {{ selectedSubmission.difficulty }}
                  </v-chip>
                </div>
                <div class="detail-item">
                  <span class="detail-label">결과:</span>
                  <v-chip 
                    :color="getResultColor(selectedSubmission.result)"
                    size="small"
                    variant="flat"
                    class="compact-chip"
                  >
                    {{ selectedSubmission.result }}
                  </v-chip>
                </div>
                <div class="detail-item">
                  <span class="detail-label">점수:</span>
                  <span class="detail-value">{{ selectedSubmission.score }}점</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">제출 시간:</span>
                  <span class="detail-value">{{ formatDetailDate(selectedSubmission.submitTime) }}</span>
                </div>
                <div v-if="selectedSubmission.executionTime" class="detail-item">
                  <span class="detail-label">실행 시간:</span>
                  <span class="detail-value">{{ selectedSubmission.executionTime }}초</span>
                </div>
              </div>
            </div>

            <div v-if="selectedSubmission.problemDescription" class="detail-section">
              <h3>문제 설명</h3>
              <div class="problem-description">
                <pre>{{ selectedSubmission.problemDescription }}</pre>
              </div>
            </div>

            <div v-if="selectedSubmission.inputExample || selectedSubmission.outputExample" class="detail-section">
              <h3>입출력 예시</h3>
              <div class="example-container">
                <div v-if="selectedSubmission.inputExample" class="example-box">
                  <h4>입력 예시</h4>
                  <pre>{{ selectedSubmission.inputExample }}</pre>
                </div>
                <div v-if="selectedSubmission.outputExample" class="example-box">
                  <h4>출력 예시</h4>
                  <pre>{{ selectedSubmission.outputExample }}</pre>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h3>제출한 코드</h3>
              <div class="code-display">
                <pre>{{ selectedSubmission.userCode }}</pre>
              </div>
            </div>

            <div v-if="selectedSubmission.feedback" class="detail-section">
              <h3>피드백</h3>
              <div class="feedback-display">
                {{ selectedSubmission.feedback }}
              </div>
            </div>
          </div>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="#2563eb" @click="submissionDetailDialog = false">
            닫기
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      currentView: 'profile',
      userInfo: {
        id: '',
        name: '',
        interests: [],
        totalScore: 0
      },
      originalUserInfo: null,
      isEditing: false,
      loading: false,
      passwordLoading: false,
      nameLoading: false,
      nameFormValid: false,
      passwordFormValid: false,
      passwordInfo: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      nameInfo: {
        newName: ''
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
      ],
      activeTab: 'problems',
      myProblems: [],
      myComments: [],
      mySubmissions: [],
      loadingProblems: false,
      loadingComments: false,
      loadingSubmissions: false,
      
      submissionDetailDialog: false,
      selectedSubmission: null,
      
      // 레벨 설정
      levelConfig: [
        {
          key: 'beginner',
          name: '초급 개발자',
          minScore: 0,
          color: '#10b981',
          icon: 'mdi-sprout'
        },
        {
          key: 'intermediate',
          name: '중급 개발자',
          minScore: 500,
          color: '#f59e0b',
          icon: 'mdi-flash'
        },
        {
          key: 'advanced',
          name: '고급 개발자',
          minScore: 2000,
          color: '#8b5cf6',
          icon: 'mdi-crown'
        }
      ]
    }
  },
  
  computed: {
    currentLevel() {
      if (this.userInfo.totalScore >= 2000) return 'advanced';
      if (this.userInfo.totalScore >= 500) return 'intermediate';
      return 'beginner';
    },
    
    nextLevel() {
      const currentIndex = this.levelConfig.findIndex(level => level.key === this.currentLevel);
      return currentIndex < this.levelConfig.length - 1 ? this.levelConfig[currentIndex + 1] : null;
    },
    
    nextLevelInfo() {
      return this.nextLevel;
    },
    
    remainingScore() {
      return this.nextLevel ? this.nextLevel.minScore - this.userInfo.totalScore : 0;
    },
    
    progressPercentage() {
      const maxScore = 2000;
      return Math.min((this.userInfo.totalScore / maxScore) * 100, 100);
    },
    
    nextLevelProgress() {
      if (!this.nextLevel) return 100;
      
      const currentLevelMin = this.levelConfig.find(level => level.key === this.currentLevel).minScore;
      const nextLevelMin = this.nextLevel.minScore;
      const levelRange = nextLevelMin - currentLevelMin;
      const currentProgress = this.userInfo.totalScore - currentLevelMin;
      
      return Math.min((currentProgress / levelRange) * 100, 100);
    }
  },
  
  async created() {
    if (!this.$store.state.loginUser) {
      alert('로그인이 필요합니다.');
      this.$router.push('/login');
      return;
    }
    await this.loadUserInfo();
  },

  watch: {
    currentView(newView) {
      if (newView === 'activity' && this.myProblems.length === 0) {
        this.loadMyProblems();
      }
    },
    
    activeTab(newTab) {
      if (newTab === 'problems' && this.myProblems.length === 0) {
        this.loadMyProblems();
      } else if (newTab === 'comments' && this.myComments.length === 0) {
        this.loadMyComments();
      } else if (newTab === 'submissions' && this.mySubmissions.length === 0) {
        this.loadMySubmissions();
      }
    }
  },
  
  methods: {
    setCurrentView(view) {
      this.currentView = view;
      // 편집 모드 초기화
      if (view !== 'interests') {
        this.isEditing = false;
      } else {
        // 관심분야 수정 페이지로 이동할 때 편집 모드 활성화
        this.startEditing();
      }
    },

    toggleInterest(interest) {
      if (!this.isEditing) return;
      
      const index = this.userInfo.interests.indexOf(interest)
      
      if (index > -1) {
        this.userInfo.interests.splice(index, 1)
      } else {
        if (this.userInfo.interests.length < 3) {
          this.userInfo.interests.push(interest)
        }
      }
    },
    
    // 레벨 관련 메서드들
    getLevelText(level) {
      const levelData = this.levelConfig.find(l => l.key === level);
      return levelData ? levelData.name : '알 수 없음';
    },
    
    getLevelColor(level) {
      const levelData = this.levelConfig.find(l => l.key === level);
      return levelData ? levelData.color : '#6b7280';
    },
    
    getLevelIcon(level) {
      const levelData = this.levelConfig.find(l => l.key === level);
      return levelData ? levelData.icon : 'mdi-help-circle';
    },
    
    async loadUserInfo() {
      try {
        const response = await this.$axios.get('/api/users/profile');
        
        if (response.data.success) {
          this.userInfo = {
            id: response.data.user.id,
            name: response.data.user.name,
            interests: response.data.user.interests || [],
            totalScore: response.data.user.totalScore || 0
          };
          this.originalUserInfo = JSON.parse(JSON.stringify(this.userInfo));
        } else {
          alert(response.data.message || '사용자 정보를 불러오는데 실패했습니다.');
        }
      } catch (error) {
        console.error('사용자 정보 로드 중 오류:', error);
        alert('사용자 정보를 불러오는 중 오류가 발생했습니다.');
      }
    },

    startEditing() {
      this.isEditing = true;
    },

    cancelEditing() {
      this.userInfo = JSON.parse(JSON.stringify(this.originalUserInfo));
      this.isEditing = false;
      // 관심분야 수정 페이지에서 취소하면 프로필로 돌아가기
      if (this.currentView === 'interests') {
        this.setCurrentView('profile');
      }
    },

    async saveUserInfo() {
      this.loading = true;
      try {
        const response = await this.$axios.put('/api/users/profile', {
          interests: this.userInfo.interests
        });

        if (response.data.success) {
          this.originalUserInfo = JSON.parse(JSON.stringify(this.userInfo));
          this.isEditing = false;
          alert('관심분야가 성공적으로 수정되었습니다!');
          
          if (response.data.user) {
            this.$store.commit('login', response.data.user);
          }
          
          // 저장 후 프로필 페이지로 이동
          this.setCurrentView('profile');
        } else {
          alert(response.data.message || '관심분야 수정에 실패했습니다.');
        }
      } catch (error) {
        console.error('관심분야 수정 중 오류:', error);
        alert('관심분야 수정 중 오류가 발생했습니다.');
      } finally {
        this.loading = false;
      }
    },

    async changePassword() {
      if (!this.passwordFormValid) return;

      this.passwordLoading = true;
      try {
        const response = await this.$axios.put('/api/users/password', {
          currentPassword: this.passwordInfo.currentPassword,
          newPassword: this.passwordInfo.newPassword
        });

        if (response.data.success) {
          alert('비밀번호가 성공적으로 변경되었습니다!');
          
          this.passwordInfo = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          };
          this.$refs.passwordForm.reset();
          this.passwordFormValid = false;
        } else {
          alert(response.data.message || '비밀번호 변경에 실패했습니다.');
        }
      } catch (error) {
        console.error('비밀번호 변경 중 오류:', error);
        alert('비밀번호 변경 중 오류가 발생했습니다.');
      } finally {
        this.passwordLoading = false;
      }
    },

    async changeName() {
      if (!this.nameFormValid) return;

      this.nameLoading = true;
      try {
        const response = await this.$axios.put('/api/users/name', {
          newName: this.nameInfo.newName
        });

        if (response.data.success) {
          alert('이름이 성공적으로 변경되었습니다!');
          
          this.userInfo.name = response.data.user.name;
          this.originalUserInfo.name = response.data.user.name;
          
          if (response.data.user) {
            this.$store.commit('login', response.data.user);
          }
          
          this.nameInfo.newName = '';
          this.$refs.nameForm.reset();
          this.nameFormValid = false;
        } else {
          alert(response.data.message || '이름 변경에 실패했습니다.');
        }
      } catch (error) {
        console.error('이름 변경 중 오류:', error);
        alert('이름 변경 중 오류가 발생했습니다.');
      } finally {
        this.nameLoading = false;
      }
    },

    async loadMyProblems() {
      this.loadingProblems = true;
      try {
        const response = await this.$axios.get('/api/users/my-problems');
        
        if (response.data.success) {
          this.myProblems = response.data.data ? response.data.data.problems : [];
        } else {
          this.myProblems = [];
          console.error('문제 목록 로드 실패:', response.data.message);
        }
      } catch (error) {
        this.myProblems = [];
        console.error('문제 목록 로드 중 오류:', error);
      } finally {
        this.loadingProblems = false;
      }
    },

    async loadMyComments() {
      this.loadingComments = true;
      try {
        const response = await this.$axios.get('/api/users/my-comments');
        
        if (response.data.success) {
          this.myComments = response.data.data ? response.data.data.comments : [];
        } else {
          this.myComments = [];
          console.error('댓글 목록 로드 실패:', response.data.message);
        }
      } catch (error) {
        this.myComments = [];
        console.error('댓글 목록 로드 중 오류:', error);
      } finally {
        this.loadingComments = false;
      }
    },

    async loadMySubmissions() {
      this.loadingSubmissions = true;
      try {
        const response = await this.$axios.get('/api/users/my-submissions');
        
        if (response.data.success) {
          this.mySubmissions = response.data.data ? response.data.data.submissions : [];
        } else {
          this.mySubmissions = [];
          console.error('제출 기록 로드 실패:', response.data.message);
        }
      } catch (error) {
        this.mySubmissions = [];
        console.error('제출 기록 로드 중 오류:', error);
      } finally {
        this.loadingSubmissions = false;
      }
    },

    goToProblem(problemNo) {
      this.$router.push(`/problem/${problemNo}`);
    },

    goToProblemFromComment(comment) {
      if (comment.isDeleted) {
        alert('삭제된 문제입니다.');
        return;
      }
      this.$router.push(`/problem/${comment.problemNo}`);
    },

    async showSubmissionDetail(submission) {
      try {
        const response = await this.$axios.get(`/api/users/submission-detail/${submission.id}`);
        
        if (response.data.success) {
          this.selectedSubmission = response.data.submission;
          this.submissionDetailDialog = true;
        } else {
          alert('제출 기록 상세 정보를 불러올 수 없습니다.');
        }
      } catch (error) {
        console.error('제출 기록 상세 조회 중 오류:', error);
        alert('제출 기록 상세 정보를 불러오는 중 오류가 발생했습니다.');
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

    getResultColor(result) {
      switch (result) {
        case '정답': return '#10b981';
        case '오답': return '#ef4444';
        case '부분점수': return '#f59e0b';
        case '시간초과': return '#8b5cf6';
        case '메모리초과': return '#ec4899';
        case '런타임에러': return '#a16207';
        default: return '#6b7280';
      }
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
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      }
    },

    formatDetailDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    },

    truncateText(text, maxLength) {
      if (text.length <= maxLength) {
        return text;
      }
      return text.substring(0, maxLength) + '...';
    }
  }
}
</script>

<style scoped>
.mypage-container {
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.content-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  align-items: start;
}

/* 사이드바 */
.sidebar-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  position: sticky;
  top: 96px;
  transition: var(--theme-transition);
}

.sidebar-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  background: rgb(var(--v-theme-surface-light));
  transition: var(--theme-transition);
}

.sidebar-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  transition: var(--theme-transition);
}

.sidebar-menu {
  padding: 8px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  cursor: pointer;
  transition: var(--theme-transition);
  color: rgb(var(--v-theme-text-secondary));
  font-size: 14px;
  font-weight: 500;
}

.menu-item:hover {
  background: rgb(var(--v-theme-surface-light));
  color: rgb(var(--v-theme-primary));
}

.menu-item.active {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  border-right: 3px solid rgb(var(--v-theme-primary));
}

/* 메인 패널 */
.main-panel {
  min-height: 600px;
}

.content-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: var(--theme-transition);
}

.content-header {
  padding: 24px 32px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  background: rgb(var(--v-theme-surface-light));
  text-align: center;
  transition: var(--theme-transition);
}

.content-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  transition: var(--theme-transition);
}

/* 프로필 섹션 */
.profile-section {
  padding: 32px;
}

.profile-avatar {
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
}

.avatar-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)) 0%, rgb(var(--v-theme-primary-darken-1)) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.basic-info {
  margin-bottom: 40px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
  transition: var(--theme-transition);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 14px;
  transition: var(--theme-transition);
}

.info-value {
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  display: flex;
  align-items: center;
  transition: var(--theme-transition);
}

/* 개발자 등급 섹션 */
.level-section {
  border-top: 1px solid rgb(var(--v-theme-divider));
  padding-top: 32px;
  margin-bottom: 40px;
}

.level-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.level-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  display: flex;
  align-items: center;
  transition: var(--theme-transition);
}

.current-level-badge {
  display: flex;
  align-items: center;
}

.level-chip {
  font-weight: 600;
  text-transform: none;
}

.level-progress-container {
  position: relative;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 16px;
  padding: 24px;
  border: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.level-points {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
  position: relative;
  z-index: 2;
}

.level-point {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  flex: 1;
  transition: var(--theme-transition);
}

.point-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgb(var(--v-theme-surface));
  border: 3px solid rgb(var(--v-theme-border-color));
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  transition: var(--theme-transition);
  box-shadow: var(--shadow);
}

.level-point.active .point-circle {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(var(--v-theme-primary), 0.3);
}

.level-point.current .point-circle {
  border-width: 4px;
  border-color: rgb(var(--v-theme-primary));
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)), rgb(var(--v-theme-primary-darken-1)));
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 4px 16px rgba(var(--v-theme-primary), 0.3); }
  50% { box-shadow: 0 6px 24px rgba(var(--v-theme-primary), 0.5); }
}

.point-label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.level-name {
  font-size: 12px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  transition: var(--theme-transition);
}

.level-score {
  font-size: 11px;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.progress-track {
  position: absolute;
  top: 48px;
  left: 24px;
  right: 24px;
  height: 6px;
  background: rgb(var(--v-theme-border-color));
  border-radius: 3px;
  overflow: hidden;
  z-index: 1;
  transition: var(--theme-transition);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, rgb(var(--v-theme-success)), rgb(var(--v-theme-warning)), rgb(var(--v-theme-info)));
  border-radius: 3px;
  transition: width 1s ease-out;
  position: relative;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 20px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { transform: translateX(-20px); }
  100% { transform: translateX(20px); }
}

.current-position {
  position: absolute;
  top: 42px;
  transform: translateX(-50%);
  z-index: 3;
}

.position-marker {
  position: relative;
  display: flex;
  justify-content: center;
}

.marker-pulse {
  width: 18px;
  height: 18px;
  background: rgb(var(--v-theme-primary));
  border-radius: 50%;
  animation: ping 2s infinite;
  position: absolute;
}

@keyframes ping {
  0% { transform: scale(1); opacity: 1; }
  75%, 100% { transform: scale(1.5); opacity: 0; }
}

.marker-dot {
  width: 12px;
  height: 12px;
  background: rgb(var(--v-theme-primary));
  border: 2px solid rgb(var(--v-theme-surface));
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.4);
  z-index: 1;
  position: relative;
}

.position-tooltip {
  position: absolute;
  top: -60px;
  left: 50%;
  transform: translateX(-50%);
  background: rgb(var(--v-theme-text-primary));
  color: rgb(var(--v-theme-surface));
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
  white-space: nowrap;
  text-align: center;
  box-shadow: var(--shadow-md);
  transition: var(--theme-transition);
}

.position-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 4px solid rgb(var(--v-theme-text-primary));
}

.tooltip-score {
  display: block;
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
}

.tooltip-text {
  display: block;
  font-size: 10px;
  color: rgb(var(--v-theme-text-secondary));
}

.next-level-info,
.max-level-info {
  margin-top: 24px;
}

.next-level-card,
.max-level-card {
  background: rgba(var(--v-theme-primary), 0.05);
  border: 1px solid rgba(var(--v-theme-primary), 0.2);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: var(--theme-transition);
}

.next-level-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.max-level-card {
  background: rgba(var(--v-theme-warning), 0.1);
  border-color: rgba(var(--v-theme-warning), 0.3);
}

.card-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow);
}

.card-content {
  flex: 1;
}

.next-level-title,
.max-level-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 6px 0;
  transition: var(--theme-transition);
}

.next-level-desc,
.max-level-desc {
  font-size: 13px;
  color: rgb(var(--v-theme-text-secondary));
  margin: 0 0 12px 0;
  transition: var(--theme-transition);
}

.remaining-score {
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
}

.mini-progress {
  position: relative;
  height: 4px;
  margin-top: 8px;
}

.mini-progress-bg {
  width: 100%;
  height: 100%;
  background: rgba(var(--v-theme-primary), 0.2);
  border-radius: 2px;
}

.mini-progress-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: rgb(var(--v-theme-primary));
  border-radius: 2px;
  transition: width 0.8s ease-out;
}

/* 관심분야 수정 페이지 전용 스타일 */
.current-interests-display {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
  transition: var(--theme-transition);
}

.current-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 16px 0;
  text-align: center;
  transition: var(--theme-transition);
}

.current-interests-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.no-current-interests {
  color: rgb(var(--v-theme-text-disabled));
  font-style: italic;
  text-align: center;
  padding: 20px;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 8px;
  border: 1px dashed rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

/* 관심 분야 */
.interests-section {
  border-top: 1px solid rgb(var(--v-theme-divider));
  padding-top: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.section-title h3 {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  transition: var(--theme-transition);
}

.selection-count {
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

.interests-display {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.interests-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.interest-tag {
  font-size: 12px;
}

.no-interests {
  color: rgb(var(--v-theme-text-disabled));
  font-style: italic;
  padding: 20px;
  text-align: center;
  background: rgb(var(--v-theme-surface-light));
  border-radius: 8px;
  transition: var(--theme-transition);
}

.edit-btn {
  align-self: flex-start;
}

.interests-edit {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.interests-selection {
  background: rgb(var(--v-theme-surface-light));
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 12px;
  padding: 24px;
  transition: var(--theme-transition);
}

.selection-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 20px 0;
  text-align: center;
  transition: var(--theme-transition);
}

.interests-grid-edit {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.interest-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 2px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  cursor: pointer;
  transition: var(--theme-transition);
  background: rgb(var(--v-theme-surface));
  min-height: 48px;
}

.interest-card:hover {
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-1px);
  box-shadow: var(--shadow);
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
  font-size: 13px;
  font-weight: 500;
  flex: 1;
}

.check-icon {
  margin-left: 8px;
}

.edit-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 폼 섹션 */
.form-section {
  padding: 32px;
}

.form-group {
  margin-bottom: 28px;
}

.form-label {
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin-bottom: 12px;
  letter-spacing: -0.2px;
  transition: var(--theme-transition);
}

.input-container {
  position: relative;
}

.styled-input :deep(.v-field:hover) {
  border-color: rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow);
}

.styled-input :deep(.v-field--focused) {
  border-color: rgb(var(--v-theme-primary)) !important;
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.1) !important;
}

.styled-input :deep(.v-field__input) {
  padding: 16px 20px;
  font-size: 15px;
  line-height: 1.4;
  color: rgb(var(--v-theme-text-primary));
}

.styled-input :deep(.v-field__input::placeholder) {
  color: rgb(var(--v-theme-text-disabled));
  font-weight: 400;
}

.readonly-input :deep(.v-field) {
  background-color: rgb(var(--v-theme-surface-light));
  border-color: rgb(var(--v-theme-border-color));
}

.readonly-input :deep(.v-field__input) {
  color: rgb(var(--v-theme-text-secondary));
}

.readonly-input :deep(.v-field:hover) {
  border-color: rgb(var(--v-theme-border-color));
  box-shadow: var(--shadow-sm);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 32px;
}

/* 활동 섹션 */
.activity-section {
  padding: 0;
}

.tabs-container {
  display: flex;
  justify-content: center;
  background: rgb(var(--v-theme-surface-light));
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
  transition: var(--theme-transition);
}

.activity-tabs {
  background: transparent;
}

.activity-content {
  padding: 24px 32px;
  min-height: 400px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.loading-state p,
.empty-state p {
  margin-top: 16px;
  color: rgb(var(--v-theme-text-secondary));
  font-size: 16px;
  transition: var(--theme-transition);
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border: 1px solid rgb(var(--v-theme-border-color));
  border-radius: 8px;
  cursor: pointer;
  transition: var(--theme-transition);
  background: rgb(var(--v-theme-surface));
}

.activity-item:hover {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: var(--shadow);
}

.activity-item.deleted-item {
  opacity: 0.6;
  cursor: not-allowed;
}

.activity-item.deleted-item:hover {
  border-color: rgb(var(--v-theme-border-color));
  box-shadow: none;
}

.item-content {
  flex: 1;
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.item-title {
  font-size: 16px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-primary));
  margin: 0;
  transition: var(--theme-transition);
}

.item-meta {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: rgb(var(--v-theme-text-secondary));
  transition: var(--theme-transition);
}

/* 다이얼로그 */
.dialog-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px !important;
  border-bottom: 1px solid rgb(var(--v-theme-border-color));
}

.dialog-content {
  padding: 24px !important;
}

.submission-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-text-primary));
  margin: 0 0 16px 0;
  border-bottom: 2px solid rgb(var(--v-theme-primary));
  padding-bottom: 8px;
  transition: var(--theme-transition);
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  font-weight: 500;
  color: rgb(var(--v-theme-text-secondary));
  text-transform: uppercase;
  transition: var(--theme-transition);
}

.detail-value {
  font-size: 14px;
  color: rgb(var(--v-theme-text-primary));
  transition: var(--theme-transition);
}

.code-display {
  background: rgb(var(--v-theme-surface-variant));
  border-radius: 8px;
  padding: 20px;
  overflow-x: auto;
  transition: var(--theme-transition);
}

.v-theme--dark .code-display {
  background: #1e293b;
}

.code-display pre {
  margin: 0;
  color: rgb(var(--v-theme-text-primary));
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.v-theme--dark .code-display pre {
  color: #e2e8f0;
}

.feedback-display {
  background: rgba(var(--v-theme-info), 0.1);
  border: 1px solid rgba(var(--v-theme-info), 0.3);
  border-radius: 8px;
  padding: 16px;
  color: rgb(var(--v-theme-info));
  line-height: 1.6;
  transition: var(--theme-transition);
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .content-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .sidebar-card {
    position: static;
  }
  
  .sidebar-menu {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
  }
  
  .menu-item {
    justify-content: center;
    text-align: center;
    padding: 16px 12px;
  }
  
  .menu-item.active {
    border-right: none;
    border-bottom: 3px solid rgb(var(--v-theme-primary));
  }
  
  .level-points {
    flex-direction: column;
    gap: 16px;
    margin-bottom: 20px;
  }
  
  .level-point {
    flex-direction: row;
    text-align: left;
    justify-content: flex-start;
    gap: 16px;
  }
  
  .point-circle {
    margin-bottom: 0;
    flex-shrink: 0;
  }
  
  .progress-track {
    display: none;
  }
  
  .current-position {
    display: none;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 20px 16px;
  }
  
  .profile-section,
  .form-section,
  .activity-content {
    padding: 24px 20px;
  }
  
  .content-header {
    padding: 20px;
  }
  
  .sidebar-menu {
    grid-template-columns: 1fr;
  }
  
  .interests-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
  
  .interests-grid-edit {
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 8px;
  }
  
  .edit-actions {
    flex-direction: column;
  }
  
  .item-meta {
    flex-direction: column;
    gap: 4px;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
  
  .level-progress-container {
    padding: 16px;
  }
  
  .next-level-card,
  .max-level-card {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }
  
  .card-icon {
    align-self: center;
  }
}

@media (max-width: 480px) {
  .header-content,
  .main-content {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .page-description {
    font-size: 14px;
  }
  
  .profile-section,
  .form-section,
  .activity-content {
    padding: 20px 16px;
  }
  
  .content-header {
    padding: 16px;
  }
  
  .interests-grid {
    grid-template-columns: 1fr;
  }
  
  .interests-grid-edit {
    grid-template-columns: 1fr;
  }
  
  .example-container {
    flex-direction: column;
    gap: 16px;
  }
  
  .example-grid {
    grid-template-columns: 1fr;
  }
  
  .item-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .level-header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
  
  .level-title {
    justify-content: center;
  }
  
  .point-circle {
    width: 40px;
    height: 40px;
  }
  
  .level-name {
    font-size: 11px;
  }
  
  .level-score {
    font-size: 10px;
  }
}
</style>