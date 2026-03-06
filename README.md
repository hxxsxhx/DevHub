# DevHub - 개발자 학습 플랫폼

AI 기반 코딩 학습 및 커뮤니티 플랫폼

## 프로젝트 소개

DevHub는 개발자를 위한 맞춤형 학습 플랫폼으로, 다음과 같은 기능을 제공합니다:

- **AI 코딩테스트**: OpenAI GPT-3.5를 활용한 맞춤형 알고리즘 문제 자동 생성 및 실시간 채점
- **커뮤니티 문제 공유**: 개발자들이 문제를 공유하고 토론할 수 있는 커뮤니티
- **동적 학습 로드맵**: GitHub API를 활용한 실시간 학습 자료 추천
- **다국어 지원**: 14개 프로그래밍 언어 지원 (C, C++, Java, Python, JavaScript 등)

## 기술 스택

### Frontend
- Vue.js 3
- Vue Router
- Vuex
- Vuetify (Material Design)
- Monaco Editor
- Axios

### Backend
- Node.js
- Express
- Sequelize ORM
- MySQL
- OpenAI API
- Judge0 API (RapidAPI)
- GitHub API

## 환경 설정 및 실행 방법

### 1. 사전 준비

다음 프로그램들이 설치되어 있어야 합니다:
- Node.js (v14 이상)
- MySQL (v8 이상)
- npm 또는 yarn

### 2. 저장소 클론

```bash
git clone https://github.com/hxxsxhx/DevHub.git
cd DevHub
```

### 3. 데이터베이스 설정

MySQL에서 데이터베이스를 생성합니다:

```sql
CREATE DATABASE DevHub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Backend 설정

#### 4.1 의존성 설치

```bash
cd backend
npm install
```

#### 4.2 환경 변수 설정

`backend/.env.example` 파일을 복사하여 `.env` 파일을 생성합니다:

```bash
cp .env.example .env
```

`.env` 파일을 열어 다음 항목들을 설정합니다:

```env
# OpenAI API 키
# https://platform.openai.com/account/api-keys 에서 발급
OPENAI_API_KEY=your_openai_api_key_here

# Judge0 RapidAPI 키
# https://rapidapi.com/judge0-official/api/judge0-ce 에서 구독 후 발급
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=judge0-ce.p.rapidapi.com

# GitHub API 토큰
# https://github.com/settings/tokens 에서 Personal Access Token 발급
GITHUB_TOKEN=your_github_token_here

# 데이터베이스
DB_NAME=DevHub
DB_USER=root
DB_PASSWORD=your_mysql_password_here

# 세션 (임의의 랜덤 문자열로 설정)
SESSION_SECRET=your_random_session_secret_here
```

#### 4.3 Backend 서버 실행

```bash
npm start
```

서버가 http://localhost:3000 에서 실행됩니다.

### 5. Frontend 설정

새 터미널을 열어 frontend 디렉토리로 이동합니다:

```bash
cd frontend
npm install
npm run serve
```

프론트엔드가 http://localhost:8080 에서 실행됩니다.

## API 키 발급 방법

### OpenAI API 키
1. https://platform.openai.com/account/api-keys 접속
2. "Create new secret key" 클릭
3. 생성된 키를 복사하여 `.env` 파일에 입력

### Judge0 RapidAPI 키
1. https://rapidapi.com/judge0-official/api/judge0-ce 접속
2. 회원가입 후 "Subscribe to Test" 클릭
3. 무료 플랜 선택 (월 50회 요청)
4. "X-RapidAPI-Key" 값을 복사하여 `.env` 파일에 입력

### GitHub Personal Access Token
1. https://github.com/settings/tokens 접속
2. "Generate new token (classic)" 클릭
3. 권한 선택: `public_repo` 체크
4. 생성된 토큰을 복사하여 `.env` 파일에 입력

## 주요 기능

### 1. AI 코딩테스트
- 난이도와 언어를 선택하여 맞춤형 문제 생성
- Monaco Editor로 코드 작성
- Judge0 API를 통한 실시간 채점
- 테스트케이스별 결과 확인

### 2. 커뮤니티
- 문제 작성 및 공유
- 난이도, 언어별 필터링
- 댓글 기능

### 3. 학습 로드맵
- 사용자 관심분야 기반 GitHub 자료 추천
- 로드맵, 트렌딩, Awesome 리스트 제공
- 28개 IT 직무 분야 지원

### 4. 마이페이지
- 프로필 관리
- 작성한 문제/댓글 조회
- 코딩테스트 제출 기록 확인

## 지원 언어

C, C++, C#, Go, Java, JavaScript, Kotlin, Python2, Python3, Ruby, Scala, Swift, MySQL, Oracle

## 라이선스

이 프로젝트는 개인 포트폴리오 프로젝트입니다.

## 문의

프로젝트에 대한 문의사항이나 버그 리포트는 Issues 탭을 이용해주세요.
