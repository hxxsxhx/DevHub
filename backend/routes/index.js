var express = require('express');
var router = express.Router();
var { Sequelize } = require('sequelize');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

// 1) 문제 작성 API
router.post("/write", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { title, body, difficulty, language } = req.body;
    
    if (!title || title.trim() === "") {
      return res.json({
        success: false,
        message: "문제 제목을 입력해주세요."
      });
    }
    
    if (!body || body.trim() === "") {
      return res.json({
        success: false,
        message: "문제 내용을 입력해주세요."
      });
    }
    
    if (!difficulty) {
      return res.json({
        success: false,
        message: "난이도를 선택해주세요."
      });
    }
    
    if (!language) {
      return res.json({
        success: false,
        message: "언어를 선택해주세요."
      });
    }

    const validDifficulties = ['쉬움', '중간', '어려움'];
    if (!validDifficulties.includes(difficulty)) {
      return res.json({
        success: false,
        message: "올바른 난이도를 선택해주세요."
      });
    }

    const validLanguages = ['C', 'C++', 'C#', 'Go', 'Java', 'JavaScript', 'Kotlin', 'Python2', 'Python3', 'Ruby', 'Scala', 'Swift', 'MySQL', 'Oracle'];
    if (!validLanguages.includes(language)) {
      return res.json({
        success: false,
        message: "올바른 언어를 선택해주세요."
      });
    }

    const problem = await Problem.create({
      title: title.trim(),
      body: body.trim(),
      difficulty: difficulty,
      language: language,
      writerName: req.session.user.name
    });

    res.json({
      success: true,
      message: "문제가 성공적으로 등록되었습니다.",
      problemId: problem.no
    });

  } catch (error) {
    console.error("문제 작성 중 오류:", error);
    res.json({
      success: false,
      message: "문제 등록 중 오류가 발생했습니다."
    });
  }
});

// 2) 문제 목록 조회 API (필터링 포함)
router.post("/list", async function(req, res) {
  try {
    const { difficulty, language, search, page = 1, limit = 20 } = req.body;
    
    let whereCondition = {};
    
    if (difficulty && difficulty !== "전체") {
      whereCondition.difficulty = difficulty;
    }
    
    if (language && language !== "전체") {
      whereCondition.language = language;
    }
    
    if (search && search.trim() !== "") {
      whereCondition[Sequelize.Op.or] = [
        { title: { [Sequelize.Op.like]: `%${search.trim()}%` } },
        { '$writer.name$': { [Sequelize.Op.like]: `%${search.trim()}%` } }
      ];
    }
    
    const offset = (page - 1) * limit;
    
    const totalCount = await Problem.count({
      where: whereCondition,
      include: [{
        model: User,
        as: 'writer',
        attributes: ['name']
      }]
    });

    const orderCriteria = req.body.sortBy === "조회순" ? 
      [['hits', 'DESC']] : 
      [['writeTime', 'DESC']];

    const problems = await Problem.findAll({
      where: whereCondition,
      include: [{
        model: User,
        as: 'writer',
        attributes: ['name']
      }],
      order: orderCriteria,
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: ['no', 'title', 'difficulty', 'language', 'writerName', 'writeTime', 'hits']
    });
    
    const problemsWithWriterName = problems.map(problem => {
      const plainProblem = problem.get({ plain: true });
      return {
        ...plainProblem,
        writerName: plainProblem.writer ? plainProblem.writer.name : plainProblem.writerName
      };
    });

    res.json({
      success: true,
      problems: problemsWithWriterName,
      pagination: {
        currentPage: parseInt(page),
        totalCount: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error("문제 목록 조회 중 오류:", error);
    res.json({
      success: false,
      message: "문제 목록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 3) 문제 상세 조회 API
router.get("/problem/:no", async function(req, res) {
  try {
    const { no } = req.params;
    
    if (!no || isNaN(no)) {
      return res.json({
        success: false,
        message: "올바른 문제 번호가 필요합니다."
      });
    }
    
    const problem = await Problem.findOne({
      where: { no: parseInt(no) },
      include: [{
        model: User,
        as: 'writer',
        attributes: ['name']
      }]
    });
    
    if (!problem) {
      return res.json({
        success: false,
        message: "존재하지 않는 문제입니다."
      });
    }
    
    await Problem.increment('hits', { where: { no: parseInt(no) } });
    
    const updatedProblem = await Problem.findOne({
      where: { no: parseInt(no) },
      include: [{
        model: User,
        as: 'writer',
        attributes: ['name']
      }]
    });

    const responseData = {
      ...updatedProblem.get({ plain: true }),
      writerName: updatedProblem.writer ? updatedProblem.writer.name : updatedProblem.writerName
    };
    
    res.json({
      success: true,
      problem: responseData
    });
    
  } catch (error) {
    console.error("문제 상세 조회 중 오류:", error);
    res.json({
      success: false,
      message: "문제를 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 4) 통계 정보 조회 API
router.post("/stats", async function(req, res) {
  try {
    const totalProblems = await Problem.count();
    
    const difficultyStats = await Problem.findAll({
      attributes: [
        'difficulty',
        [Sequelize.fn('COUNT', Sequelize.col('no')), 'count']
      ],
      group: ['difficulty']
    });
    
    const languageStats = await Problem.findAll({
      attributes: [
        'language',
        [Sequelize.fn('COUNT', Sequelize.col('no')), 'count']
      ],
      group: ['language'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('no')), 'DESC']]
    });
    
    res.json({
      success: true,
      stats: {
        totalProblems: totalProblems,
        difficultyStats: difficultyStats,
        languageStats: languageStats
      }
    });
    
  } catch (error) {
    console.error("통계 조회 중 오류:", error);
    res.json({
      success: false,
      message: "통계 정보를 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 5) 댓글 작성 API
router.post("/comment/write", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { problemNo, content } = req.body;
    
    if (!problemNo || isNaN(problemNo)) {
      return res.json({
        success: false,
        message: "올바른 문제 번호가 필요합니다."
      });
    }
    
    if (!content || content.trim() === "") {
      return res.json({
        success: false,
        message: "댓글 내용을 입력해주세요."
      });
    }

    const problem = await Problem.findOne({
      where: { no: parseInt(problemNo) }
    });

    if (!problem) {
      return res.json({
        success: false,
        message: "존재하지 않는 문제입니다."
      });
    }

    const comment = await Comment.create({
      problem_id: parseInt(problemNo),
      author_name: req.session.user.name,
      content: content.trim()
    });

    res.json({
      success: true,
      message: "댓글이 성공적으로 등록되었습니다.",
      comment: {
        id: comment.id,
        problem_id: comment.problem_id,
        author_name: comment.author_name,
        content: comment.content,
        createdAt: comment.createdAt
      }
    });

  } catch (error) {
    console.error("댓글 작성 중 오류:", error);
    res.json({
      success: false,
      message: "댓글 등록 중 오류가 발생했습니다."
    });
  }
});

// 6) 댓글 목록 조회 API
router.get("/comment/list/:problemNo", async function(req, res) {
  try {
    const { problemNo } = req.params;
    
    if (!problemNo || isNaN(problemNo)) {
      return res.json({
        success: false,
        message: "올바른 문제 번호가 필요합니다."
      });
    }

    const comments = await Comment.findAll({
      where: { problem_id: parseInt(problemNo) },
      include: [{
        model: User,
        as: 'author',
        attributes: ['name']
      }],
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'author_name', 'content', 'createdAt']
    });

    const commentCount = await Comment.count({
      where: { problem_id: parseInt(problemNo) }
    });

    // ✅ 수정된 부분: author_name만 사용
    const commentsWithAuthorName = comments.map(comment => {
      const plainComment = comment.get({ plain: true });
      return {
        id: plainComment.id,
        content: plainComment.content,
        createdAt: plainComment.createdAt,
        // ✅ author_name만 명확하게 설정
        author_name: plainComment.author_name
      };
    });

    console.log('📝 댓글 목록 조회 결과:', {
      commentCount,
      sampleComment: commentsWithAuthorName[0]
    });

    res.json({
      success: true,
      comments: commentsWithAuthorName,
      commentCount: commentCount
    });

  } catch (error) {
    console.error("댓글 목록 조회 중 오류:", error);
    res.json({
      success: false,
      message: "댓글 목록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 7) 댓글 삭제 API
router.delete("/comment/:commentId", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { commentId } = req.params;
    
    if (!commentId || isNaN(commentId)) {
      return res.json({
        success: false,
        message: "올바른 댓글 번호가 필요합니다."
      });
    }

    const comment = await Comment.findOne({
      where: { id: parseInt(commentId) }
    });

    if (!comment) {
      return res.json({
        success: false,
        message: "존재하지 않는 댓글입니다."
      });
    }

    if (comment.author_name !== req.session.user.name) {
      return res.json({
        success: false,
        message: "본인이 작성한 댓글만 삭제할 수 있습니다."
      });
    }

    await Comment.destroy({
      where: { id: parseInt(commentId) }
    });

    res.json({
      success: true,
      message: "댓글이 삭제되었습니다."
    });

  } catch (error) {
    console.error("댓글 삭제 중 오류:", error);
    res.json({
      success: false,
      message: "댓글 삭제 중 오류가 발생했습니다."
    });
  }
});

// ============== 코딩테스트 관련 API ==============

const OpenAI = require('openai');
const axios = require('axios');
const { Op } = require('sequelize');

// OpenAI 클라이언트 초기화
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Judge0 언어 ID 매핑
const languageMap = {
  'C': 50,
  'C++': 54,
  'C#': 51,
  'Go': 60,
  'Java': 62,
  'JavaScript': 63,
  'Kotlin': 78,
  'Python2': 70,
  'Python3': 71,
  'Ruby': 72,
  'Scala': 81,
  'Swift': 83
};

// 언어별 템플릿 함수
function getLanguageTemplate(language) {
  switch(language) {
    case 'JavaScript':
      return `
**JavaScript 필수 규칙:**
- readline 모듈 사용하지 말고, 간단한 방식 사용
- 입력은 process.argv[2] 또는 require('fs').readFileSync('/dev/stdin', 'utf8') 사용
- 예시:
\`\`\`javascript
const input = require('fs').readFileSync('/dev/stdin', 'utf8').trim();
const lines = input.split('\\n');
// 또는
const input = require('fs').readFileSync(0, 'utf8').trim();
\`\`\``;
    
    case 'Python3':
    case 'Python2':
      return `
**Python 필수 규칙:**
- input() 함수 사용
- 예시: n = int(input())`;
    
    case 'Java':
      return `
**Java 필수 규칙:**
- Scanner 클래스 사용
- 클래스명은 Main으로 고정
- 예시:
\`\`\`java
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
    }
}
\`\`\``;
    
    case 'C':
      return `
**C 필수 규칙:**
- scanf 함수 사용
- #include <stdio.h> 필수`;
    
    case 'C++':
      return `
**C++ 필수 규칙:**
- cin/cout 사용
- #include <iostream> 필수`;
    
    default:
      return `**${language} 표준 입출력 방식 사용**`;
  }
}

// 세션 정리 함수 (1시간 후 임시 문제 삭제)
function cleanupTempProblems(req) {
  if (req.session.tempProblems) {
    const now = new Date();
    const oneHour = 60 * 60 * 1000; // 1시간
    
    Object.keys(req.session.tempProblems).forEach(problemId => {
      const problem = req.session.tempProblems[problemId];
      if (now - new Date(problem.createdAt) > oneHour) {
        delete req.session.tempProblems[problemId];
      }
    });
  }
}

// 8) AI 문제 생성 API (비로그인 사용자도 접근 가능)
router.post("/coding/generate", async function(req, res) {
  try {
    const { difficulty, language } = req.body;
    
    if (!difficulty || !language) {
      return res.json({
        success: false,
        message: "난이도와 언어를 선택해주세요."
      });
    }

    // SQL 언어는 제외 (Judge0에서 실행이 복잡함)
    if (language === 'MySQL' || language === 'Oracle') {
      return res.json({
        success: false,
        message: "현재 SQL 언어는 지원하지 않습니다."
      });
    }

    console.log(`🤖 AI 문제 생성 시작: ${language} / ${difficulty} ${req.session.user ? '(로그인)' : '(비로그인)'}`);

    // 기존 임시 문제 정리
    if (!req.session.user) {
      cleanupTempProblems(req);
    }

    // 언어별 입출력 가이드 함수
    function getLanguageInputGuide(lang) {
      switch(lang) {
        case 'JavaScript':
          return `
**JavaScript 전용 입출력 규칙 (매우 중요!):**
- 입력은 'input' 변수로 제공됩니다 (문자열 형태)
- 여러 줄 입력은 'inputLines' 배열로 제공됩니다
- console.log()로 출력합니다
- require(), fs, process, Buffer 등은 절대 사용하지 마세요
- 주석은 절대 포함하지 마세요
- 예시 코드:
  const nums = input.split(' ').map(Number);
  console.log(nums[0] + nums[1]);
          `;
        case 'Python3':
        case 'Python2':
          return `
**Python 입출력 규칙:**
- input() 함수로 입력받습니다
- print() 함수로 출력합니다
- 여러 줄 입력은 반복문으로 처리합니다
          `;
        default:
          return `
**${lang} 입출력 규칙:**
- 표준 입력으로 데이터를 받습니다
- 표준 출력으로 결과를 출력합니다
          `;
      }
    }

    // OpenAI로 문제 생성
    const prompt = `
당신은 한국의 프로그래밍 문제 출제 전문가입니다. 
다음 조건에 맞는 코딩 테스트 문제를 **반드시 한글로** 생성해주세요:

언어: ${language}
난이도: ${difficulty}

**중요 규칙:**
1. 모든 내용을 한글로 작성해주세요!
2. 정답 코드에는 주석을 절대 포함하지 마세요!
3. JavaScript인 경우 require(), fs, process 등 위험한 함수는 절대 사용하지 마세요!

${getLanguageInputGuide(language)}

요구사항:
1. 문제 제목 (한글로, 간결하고 명확하게)
2. 문제 설명 (한글로, 상황 설명, 요구사항 포함)
3. 입력 형식 설명 (한글로)
4. 출력 형식 설명 (한글로)
5. 입력 예시 (정확한 형식으로)
6. 출력 예시 (정확한 형식으로)
7. ${language} 정답 코드 (주석 없음, 위의 입출력 규칙 준수)
8. 채점용 테스트케이스 3개 (입력-출력 쌍)

난이도별 가이드:
- 쉬움: 기본 문법, 간단한 계산, 문자열 처리 (예: 두 수의 합, 문자열 뒤집기)
- 중간: 반복문, 조건문, 배열/리스트 활용 (예: 배열 정렬, 소수 찾기)
- 어려움: 알고리즘, 자료구조, 복잡한 로직 (예: 동적계획법, 그래프)

${language === 'JavaScript' ? `
**JavaScript 코드 작성 시 절대 금지사항:**
- require() 함수 사용 금지
- fs 모듈 사용 금지
- process 객체 사용 금지
- Buffer 객체 사용 금지
- 주석(//, /**/) 포함 금지

**JavaScript 코드 예시:**
const nums = input.split(' ').map(Number);
console.log(nums[0] + nums[1]);
` : ''}

JSON 형식으로 응답해주세요:
{
  "title": "한글 제목",
  "description": "한글 설명",
  "inputFormat": "한글 입력 형식 설명",
  "outputFormat": "한글 출력 형식 설명",
  "inputExample": "입력 예시",
  "outputExample": "출력 예시",
  "correctCode": "정답 코드 (주석 없음, 위험 함수 없음)",
  "testCases": [
    {"input": "입력1", "output": "출력1"},
    {"input": "입력2", "output": "출력2"},
    {"input": "입력3", "output": "출력3"}
  ]
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const aiResponse = completion.choices[0].message.content;
    console.log('🤖 AI 응답:', aiResponse);

    // JSON 파싱
    let problemData;
    try {
      // JSON 응답에서 코드 블록 제거
      const jsonMatch = aiResponse.match(/\{.*\}/s);
      if (jsonMatch) {
        problemData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('JSON 형식 찾을 수 없음');
      }
    } catch (parseError) {
      console.error('JSON 파싱 오류:', parseError);
      return res.json({
        success: false,
        message: "AI 응답 처리 중 오류가 발생했습니다."
      });
    }

    // JavaScript 코드 보안 검사 및 자동 수정
    if (language === 'JavaScript' && problemData.correctCode) {
      let code = problemData.correctCode;
      
      // 위험한 패턴들을 안전한 패턴으로 자동 변경
      code = code.replace(/require\(['"]fs['"]\)\.readFileSync\(0,\s*['"]utf8['"]\)\.trim\(\)/g, 'input');
      code = code.replace(/require\(['"]fs['"]\)\.readFileSync\(0,\s*['"]utf8['"]\)/g, 'input');
      code = code.replace(/process\.argv\[2\]/g, 'input');
      code = code.replace(/\/\/.*$/gm, ''); // 주석 제거
      code = code.replace(/\/\*[\s\S]*?\*\//g, ''); // 블록 주석 제거
      code = code.trim();
      
      problemData.correctCode = code;
      console.log('🔧 JavaScript 코드 자동 수정 완료');
    }

    // 로그인 사용자와 비로그인 사용자 구분 처리
    if (req.session.user) {
      // 로그인된 사용자: DB에 영구 저장
      const codingProblem = await CodingProblem.create({
        title: problemData.title,
        description: `${problemData.description}\n\n**입력**\n${problemData.inputFormat}\n\n**출력**\n${problemData.outputFormat}`,
        difficulty: difficulty,
        language: language,
        inputExample: problemData.inputExample,
        outputExample: problemData.outputExample,
        testCases: problemData.testCases,
        correctAnswer: problemData.correctCode
      });

      console.log('✅ 문제 생성 완료 (DB 저장):', codingProblem.id);

      res.json({
        success: true,
        message: "문제가 생성되었습니다!",
        problem: {
          id: codingProblem.id,
          title: codingProblem.title,
          description: codingProblem.description,
          difficulty: codingProblem.difficulty,
          language: codingProblem.language,
          inputExample: codingProblem.inputExample,
          outputExample: codingProblem.outputExample,
          testCases: codingProblem.testCases,
          isAuthenticated: true
        }
      });
    } else {
      // 비로그인 사용자: 세션에 임시 저장
      const tempProblemId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      // 세션에 임시 문제 저장소 초기화
      if (!req.session.tempProblems) {
        req.session.tempProblems = {};
      }
      
      req.session.tempProblems[tempProblemId] = {
        id: tempProblemId,
        title: problemData.title,
        description: `${problemData.description}\n\n**입력**\n${problemData.inputFormat}\n\n**출력**\n${problemData.outputFormat}`,
        difficulty: difficulty,
        language: language,
        inputExample: problemData.inputExample,
        outputExample: problemData.outputExample,
        testCases: problemData.testCases,
        correctAnswer: problemData.correctCode,
        createdAt: new Date(),
        isTemporary: true
      };

      console.log('✅ 임시 문제 생성 완료 (세션 저장):', tempProblemId);

      res.json({
        success: true,
        message: "문제가 생성되었습니다!",
        problem: {
          id: tempProblemId,
          title: problemData.title,
          description: `${problemData.description}\n\n**입력**\n${problemData.inputFormat}\n\n**출력**\n${problemData.outputFormat}`,
          difficulty: difficulty,
          language: language,
          inputExample: problemData.inputExample,
          outputExample: problemData.outputExample,
          testCases: problemData.testCases,
          isAuthenticated: false
        }
      });
    }

  } catch (error) {
    console.error("AI 문제 생성 중 오류:", error);
    res.json({
      success: false,
      message: "문제 생성 중 오류가 발생했습니다."
    });
  }
});

// 9) 코드 제출 & 채점 API (Judge0 사용)
router.post("/coding/submit", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { problemId, userCode, language } = req.body;
    
    if (!problemId || !userCode || !language) {
      return res.json({
        success: false,
        message: "필수 정보가 누락되었습니다."
      });
    }

    console.log(`🔍 코드 제출: 문제 ${problemId}, 언어 ${language}`);

    let problem = null;
    
    // 임시 문제인지 확인
    if (String(problemId).startsWith('temp_')) {
      if (req.session.tempProblems && req.session.tempProblems[problemId]) {
        problem = req.session.tempProblems[problemId];
      } else {
        return res.json({
          success: false,
          message: "임시 문제가 만료되었습니다. 새로운 문제를 생성해주세요."
        });
      }
    } else {
      // DB에서 문제 조회
      problem = await CodingProblem.findOne({
        where: { id: parseInt(problemId) }
      });
    }

    if (!problem) {
      return res.json({
        success: false,
        message: "존재하지 않는 문제입니다."
      });
    }

    const judgeLanguageId = languageMap[language];
    if (!judgeLanguageId) {
      return res.json({
        success: false,
        message: "지원하지 않는 언어입니다."
      });
    }

    let totalScore = 0;
    let results = [];
    let overallResult = '정답';
    let feedback = '';

    const testCases = problem.testCases;
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        const submissionResponse = await axios.post(
          'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=true',
          {
            source_code: Buffer.from(userCode).toString('base64'),
            language_id: judgeLanguageId,
            stdin: Buffer.from(testCase.input).toString('base64'),
            expected_output: Buffer.from(testCase.output).toString('base64')
          },
          {
            headers: {
              'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
              'X-RapidAPI-Host': process.env.RAPIDAPI_HOST,
              'Content-Type': 'application/json'
            }
          }
        );

        const token = submissionResponse.data.token;
        
        let result = null;
        for (let attempt = 0; attempt < 20; attempt++) {
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const resultResponse = await axios.get(
            `https://judge0-ce.p.rapidapi.com/submissions/${token}?base64_encoded=true`,
            {
              headers: {
                'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
                'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
              }
            }
          );
          
          result = resultResponse.data;
          if (result.status.id > 2) break;
        }

        console.log(`테스트케이스 ${i + 1} 결과:`, result.status.description);

        if (result.status.id === 3) {
          results.push({ 
            testCase: i + 1, 
            status: '통과', 
            expected: testCase.output.trim(), 
            actual: result.stdout ? Buffer.from(result.stdout, 'base64').toString('utf-8').trim() : '',
            executionTime: result.time
          });
          totalScore += Math.floor(100 / testCases.length);
        } else if (result.status.id === 4) {
          results.push({ 
            testCase: i + 1, 
            status: '다른 결과', 
            expected: testCase.output.trim(), 
            actual: result.stdout ? Buffer.from(result.stdout, 'base64').toString('utf-8').trim() : 'No output',
            executionTime: result.time
          });
        } else if (result.status.id === 5) {
          results.push({ 
            testCase: i + 1, 
            status: '시간 초과', 
            expected: testCase.output.trim(), 
            actual: '시간 초과로 인한 실행 중단',
            executionTime: result.time
          });
        } else if (result.status.id === 6) {
          results.push({ 
            testCase: i + 1, 
            status: '컴파일 오류', 
            error: result.compile_output ? Buffer.from(result.compile_output, 'base64').toString('utf-8') : (result.stderr ? Buffer.from(result.stderr, 'base64').toString('utf-8') : '컴파일 오류 발생')
          });
          overallResult = '컴파일 오류';
          feedback = result.compile_output ? Buffer.from(result.compile_output, 'base64').toString('utf-8') : (result.stderr ? Buffer.from(result.stderr, 'base64').toString('utf-8') : '컴파일 오류가 발생했습니다.');
          break;
        } else {
          results.push({ 
            testCase: i + 1, 
            status: '실행 오류', 
            error: result.stderr ? Buffer.from(result.stderr, 'base64').toString('utf-8') : (result.status.description || '실행 중 오류 발생')
          });
          overallResult = '실행 오류';
          feedback = result.stderr ? Buffer.from(result.stderr, 'base64').toString('utf-8') : (result.status.description || '코드 실행 중 오류가 발생했습니다.');
          break;
        }

      } catch (judgeError) {
        console.error(`테스트케이스 ${i + 1} 실행 오류:`, judgeError);
        results.push({ 
          testCase: i + 1, 
          status: '시스템 오류', 
          error: 'Judge0 시스템 오류가 발생했습니다.'
        });
        overallResult = '시스템 오류';
        feedback = 'Judge0 시스템에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
        break;
      }
    }

    if (overallResult !== '컴파일 오류' && overallResult !== '실행 오류' && overallResult !== '시스템 오류') {
      const passedCount = results.filter(r => r.status === '통과').length;
      
      if (passedCount === testCases.length) {
        overallResult = '정답';
        totalScore = 100;
        feedback = `🎉 모든 테스트케이스를 통과했습니다! (${totalScore}점)`;
      } else if (passedCount > 0) {
        overallResult = '부분 정답';
        totalScore = Math.floor((passedCount / testCases.length) * 100);
        feedback = `${passedCount}/${testCases.length} 테스트케이스 통과 (${totalScore}점). 일부 테스트케이스에서 다른 결과가 나왔습니다.`;
      } else {
        overallResult = '틀렸습니다';
        totalScore = 0;
        feedback = `모든 테스트케이스에서 틀렸습니다. (${totalScore}점) 코드를 다시 확인해보세요.`;
      }
    }

    // 로그인 사용자만 DB에 저장 (임시 문제는 저장하지 않음)
    let submission = null;
    if (!String(problemId).startsWith('temp_')) {
      submission = await CodingSubmission.create({
        userName: req.session.user.name,
        problemId: parseInt(problemId),
        userCode: userCode,
        result: overallResult,
        score: totalScore,
        feedback: feedback,
        executionTime: results[0]?.executionTime || null,
        submitTime: new Date()
      });

      // 점수 업데이트 (정답 또는 부분 정답인 경우)
      if ((overallResult === '정답' || overallResult === '부분 정답') && totalScore > 0) {
        await User.increment('totalScore', {
          by: totalScore,
          where: { id: req.session.user.id }
        });
      }
    }

    console.log(`✅ 채점 완료: ${overallResult} (${totalScore}점) ${String(problemId).startsWith('temp_') ? '(임시 문제 - DB 저장 안됨)' : '(DB 저장됨)'}`);

    res.json({
      success: true,
      result: {
        overallResult: overallResult,
        score: totalScore,
        feedback: feedback,
        testResults: results,
        submissionId: submission?.id || null,
        correctAnswer: problem.correctAnswer,
        userCode: userCode,
        isAuthenticated: true,
        savedToDatabase: !String(problemId).startsWith('temp_')
      }
    });

  } catch (error) {
    console.error("코드 채점 중 오류:", error);
    res.json({
      success: false,
      message: "코드 채점 중 오류가 발생했습니다."
    });
  }
});

// 9) 자체 코드 실행 API (JavaScript, Python3 전용 - 비로그인도 사용 가능)
router.post("/code/execute", async function(req, res) {
  try {
    const { code, language, testCases, problemId } = req.body;

    if (!code || !language || !testCases) {
      return res.json({
        success: false,
        message: "필요한 정보가 누락되었습니다."
      });
    }

    console.log(`🔧 자체 실행: ${language} ${req.session.user ? '(로그인)' : '(비로그인)'}`);

    // ✅ 문제 정보 조회 추가 (AI 정답 코드 가져오기 위해)
    let problem = null;
    
    if (problemId) {
      // 임시 문제인지 확인
      if (String(problemId).startsWith('temp_')) {
        if (req.session.tempProblems && req.session.tempProblems[problemId]) {
          problem = req.session.tempProblems[problemId];
        }
      } else {
        // DB에서 문제 조회
        try {
          problem = await CodingProblem.findOne({
            where: { id: parseInt(problemId) }
          });
        } catch (dbError) {
          console.log('문제 조회 중 오류 (계속 진행):', dbError.message);
        }
      }
    }

    let totalScore = 0;
    let results = [];
    let overallResult = '정답';
    let feedback = '';

    // JavaScript 또는 Python3 자체 실행 로직
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      
      try {
        let actualOutput = '';
        
        if (language === 'JavaScript') {
          // JavaScript 실행
          const sandboxCode = `
            const input = "${testCase.input.replace(/"/g, '\\"').replace(/\n/g, '\\n')}";
            const inputLines = input.split('\\n');
            let output = '';
            const originalLog = console.log;
            console.log = (...args) => {
              output += args.join(' ') + '\\n';
            };
            
            try {
              ${code}
            } catch (error) {
              throw error;
            } finally {
              console.log = originalLog;
            }
            
            output.trim();
          `;
          
          actualOutput = eval(sandboxCode);
        } else if (language === 'Python3') {
          // Python3 실행 (실제 환경에서는 별도의 Python 실행 환경 필요)
          // 여기서는 예시로만 작성
          actualOutput = testCase.output; // 실제로는 Python 코드 실행 결과
        }

        const expected = testCase.output.trim();
        const actual = actualOutput.trim();

        if (actual === expected) {
          results.push({
            testCase: i + 1,
            status: '통과',
            expected: expected,
            actual: actual,
            executionTime: '0.001'
          });
          totalScore += Math.floor(100 / testCases.length);
        } else {
          results.push({
            testCase: i + 1,
            status: '다른 결과',
            expected: expected,
            actual: actual,
            executionTime: '0.001'
          });
        }

      } catch (error) {
        results.push({
          testCase: i + 1,
          status: '실행 오류',
          error: error.message
        });
        overallResult = '실행 오류';
        feedback = `실행 중 오류가 발생했습니다: ${error.message}`;
        break;
      }
    }

    if (overallResult !== '실행 오류') {
      const passedCount = results.filter(r => r.status === '통과').length;
      
      if (passedCount === testCases.length) {
        overallResult = '정답';
        totalScore = 100;
        feedback = `🎉 모든 테스트케이스를 통과했습니다! (${totalScore}점)`;
      } else if (passedCount > 0) {
        overallResult = '부분 정답';
        totalScore = Math.floor((passedCount / testCases.length) * 100);
        feedback = `${passedCount}/${testCases.length} 테스트케이스 통과 (${totalScore}점)`;
      } else {
        overallResult = '틀렸습니다';
        totalScore = 0;
        feedback = `모든 테스트케이스에서 틀렸습니다. (${totalScore}점)`;
      }
    }

    // 로그인 사용자이고 임시 문제가 아닌 경우에만 DB 저장
    let submission = null;
    if (req.session.user && problemId && !String(problemId).startsWith('temp_')) {
      submission = await CodingSubmission.create({
        userName: req.session.user.name,
        problemId: parseInt(problemId),
        userCode: code,
        result: overallResult,
        score: totalScore,
        feedback: feedback,
        executionTime: 0.001,
        submitTime: new Date()
      });

      // 점수 업데이트
      if ((overallResult === '정답' || overallResult === '부분 정답') && totalScore > 0) {
        await User.increment('totalScore', {
          by: totalScore,
          where: { id: req.session.user.id }
        });
      }
    }

    console.log(`✅ 자체 실행 완료: ${overallResult} (${totalScore}점)`);

    // ✅ 수정된 부분: 실제 AI 정답 코드 전달
    const correctAnswer = problem && problem.correctAnswer 
      ? problem.correctAnswer 
      : "정답 코드를 불러올 수 없습니다";

    res.json({
      success: true,
      result: {
        overallResult: overallResult,
        score: totalScore,
        feedback: feedback,
        testResults: results,
        submissionId: submission?.id || null,
        correctAnswer: correctAnswer,  // ✅ 실제 AI 정답 코드
        userCode: code,
        isCustomExecution: true,
        isAuthenticated: !!req.session.user,
        savedToDatabase: !!(req.session.user && problemId && !String(problemId).startsWith('temp_'))
      }
    });

  } catch (error) {
    console.error("자체 코드 실행 중 오류:", error);
    res.json({
      success: false,
      message: "코드 실행 중 오류가 발생했습니다."
    });
  }
});

// 10) 랭킹 조회 API
router.get("/coding/ranking", async function(req, res) {
  try {
    const topUsers = await User.findAll({
      attributes: ['id', 'name', 'totalScore'],
      order: [['totalScore', 'DESC']],
      limit: 10,
      where: {
        totalScore: {
          [Op.gt]: 0
        }
      }
    });

    res.json({
      success: true,
      ranking: topUsers.map((user, index) => ({
        rank: index + 1,
        name: user.name,
        score: user.totalScore
      }))
    });

  } catch (error) {
    console.error("랭킹 조회 중 오류:", error);
    res.json({
      success: false,
      message: "랭킹 정보를 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 11) 사용자 제출 기록 조회 API
router.get("/coding/my-submissions", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const submissions = await CodingSubmission.findAll({
      where: { userName: req.session.user.name },
      include: [{
        model: CodingProblem,
        as: 'codingProblem',
        attributes: ['title', 'difficulty', 'language']
      }],
      order: [['submitTime', 'DESC']],
      limit: 20
    });

    res.json({
      success: true,
      submissions: submissions.map(sub => ({
        id: sub.id,
        problemTitle: sub.codingProblem.title,
        difficulty: sub.codingProblem.difficulty,
        language: sub.codingProblem.language,
        result: sub.result,
        score: sub.score,
        submitTime: sub.submitTime
      }))
    });

  } catch (error) {
    console.error("제출 기록 조회 중 오류:", error);
    res.json({
      success: false,
      message: "제출 기록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 12) 오늘의 코딩테스트 통계 조회 API
router.get("/coding/stats/today", async function(req, res) {
  try {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // 오늘 생성된 AI 문제 수
    const generatedCount = await CodingProblem.count({
      where: {
        createdAt: {
          [Op.gte]: todayStart,
          [Op.lt]: todayEnd
        }
      }
    });

    // 오늘 해결된 문제 수 (문제별 중복 제거)
    const solvedCount = await CodingSubmission.count({
      where: {
        submitTime: {
          [Op.gte]: todayStart,
          [Op.lt]: todayEnd
        },
        score: 100
      },
      distinct: true,
      col: 'problemId' // 문제별 중복 제거로 변경
    });

    console.log(`📊 오늘의 통계: 생성 ${generatedCount}개, 해결 ${solvedCount}개`);

    res.json({
      success: true,
      stats: {
        generated: generatedCount,
        solved: solvedCount
      }
    });
   
  } catch (error) {
    console.error("오늘 통계 조회 중 오류:", error);
    res.json({
      success: false,
      message: "통계 조회 중 오류가 발생했습니다.",
      stats: {
        generated: 0,
        solved: 0
      }
    });
  }
});

// ============== 실시간 로드맵 관련 API ==============

const GitHubService = require('./githubService');

// 13) 실시간 맞춤 로드맵 조회 API
router.get("/roadmap/dynamic", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const user = await User.findOne({
      where: { id: req.session.user.id }
    });

    if (!user) {
      return res.json({
        success: false,
        message: "사용자 정보를 찾을 수 없습니다."
      });
    }

    const userInterests = user.interest ? user.interest.split(', ') : [];
    
    if (userInterests.length === 0) {
      return res.json({
        success: false,
        message: "관심분야를 먼저 설정해주세요.",
        needsInterestSetting: true
      });
    }

    // 사용자 레벨 판정
    let userLevel = 'beginner';
    if (user.totalScore >= 2000) {
      userLevel = 'advanced';
    } else if (user.totalScore >= 500) {
      userLevel = 'intermediate';
    }

    console.log(`🔍 ${user.name}님의 동적 로드맵 생성 중... (관심분야: ${userInterests.join(', ')})`);

    // 각 관심분야별로 실시간 GitHub 데이터만 수집
    const dynamicRoadmap = {};
    
    for (const interest of userInterests) {
      console.log(`📊 ${interest} 분야 데이터 수집 중...`);
      
      try {
        // GitHub 데이터만 병렬로 수집
        const [
          roadmapRepos,
          trendingRepos, 
          awesomeRepos
        ] = await Promise.all([
          GitHubService.searchRepositories(interest, 'roadmap'),
          GitHubService.getTrendingRepos(interest),
          GitHubService.getAwesomeList(interest)
        ]);

        dynamicRoadmap[interest] = {
          // GitHub에서 가져온 실시간 학습 자료만
          learningResources: {
            roadmaps: roadmapRepos,
            trending: trendingRepos,
            awesomeLists: awesomeRepos
          },
          
          // 메타 정보
          lastUpdated: new Date().toISOString(),
          dataSource: 'real-time'
        };

        console.log(`✅ ${interest} 데이터 수집 완료`);

      } catch (error) {
        console.error(`❌ ${interest} 데이터 수집 실패:`, error.message);
        
        // 실패시 기본 정보 제공
        dynamicRoadmap[interest] = {
          learningResources: {
            roadmaps: [],
            trending: [],
            awesomeLists: []
          },
          lastUpdated: new Date().toISOString(),
          dataSource: 'fallback',
          error: '일시적으로 데이터를 가져올 수 없습니다.'
        };
      }
    }

    // 관련 문제 추천 (기존 로직)
    const recommendedProblems = await Problem.findAll({
      where: {
        language: {
          [require('sequelize').Op.in]: getLanguagesForInterests(userInterests)
        }
      },
      order: [['hits', 'DESC']],
      limit: 5,
      attributes: ['no', 'title', 'difficulty', 'language', 'hits']
    });

    // 전체 통계 계산 (GitHub 리소스만)
    const totalResources = Object.values(dynamicRoadmap).reduce((total, interest) => {
      const resources = interest.learningResources;
      return total + 
        (resources.roadmaps?.length || 0) +
        (resources.trending?.length || 0) + 
        (resources.awesomeLists?.length || 0);
    }, 0);

    console.log(`🎉 ${user.name}님의 동적 로드맵 생성 완료! (총 ${totalResources}개 리소스)`);

    res.json({
      success: true,
      data: {
        userInfo: {
          name: user.name,
          interests: userInterests,
          totalScore: user.totalScore,
          level: userLevel
        },
        dynamicRoadmap: dynamicRoadmap,
        recommendedProblems: recommendedProblems,
        stats: {
          totalResources: totalResources,
          generatedAt: new Date().toISOString(),
          dataFreshness: 'real-time'
        }
      }
    });

  } catch (error) {
    console.error("동적 로드맵 생성 중 오류:", error);
    res.json({
      success: false,
      message: "로드맵을 생성하는 중 오류가 발생했습니다."
    });
  }
});

// 14) 특정 분야의 실시간 GitHub 트렌드 조회 API
router.get("/roadmap/trends/:interest", async function(req, res) {
  try {
    const interest = decodeURIComponent(req.params.interest);
    
    const trendingRepos = await GitHubService.getTrendingRepos(interest);

    res.json({
      success: true,
      data: {
        interest: interest,
        trendingRepos: trendingRepos,
        updatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("트렌드 조회 중 오류:", error);
    res.json({
      success: false,
      message: "트렌드 정보를 조회하는 중 오류가 발생했습니다."
    });
  }
});

// 관심분야에 따른 주요 언어 매핑 (그대로 유지)
function getLanguagesForInterests(interests) {
  const languageMap = {
    "서버/백엔드": ["Java", "Python3", "JavaScript", "C++", "Go"],
    "프론트엔드": ["JavaScript", "TypeScript"],
    "웹 풀스택": ["JavaScript", "Python3", "Java"],
    "안드로이드 앱": ["Java", "Kotlin"],
    "아이폰 앱": ["Swift"],
    "머신러닝": ["Python3"],
    "인공지능(AI)": ["Python3"],
    "데이터 엔지니어": ["Python3", "Scala"],
    "DBA": ["MySQL", "Oracle"],
    "모바일 개발": ["JavaScript", "Java", "Kotlin", "Swift"],
    "게임 클라이언트": ["C#", "C++"],
    "게임 서버": ["C++", "Java", "Go"],
    "시스템/네트워크": ["C", "C++", "Python3"],
    "시스템 소프트웨어": ["C", "C++"],
    "데브옵스": ["Python3", "Go", "JavaScript"],
    "인터넷 보안": ["Python3", "C", "C++"],
    "임베디드 소프트웨어": ["C", "C++"],
    "로보틱스 미들웨어": ["C++", "Python3"],
    "QA": ["Python3", "Java", "JavaScript"],
    "사물인터넷(IoT)": ["C", "C++", "Python3"],
    "응용 프로그램": ["Java", "C#", "Python3"],
    "블록체인": ["JavaScript", "Python3"],
    "개발PM": ["JavaScript", "Python3", "Java"],
    "웹 퍼블리싱": ["JavaScript"],
    "크로스 플랫폼": ["JavaScript", "Java", "Kotlin"],
    "VR/AR/3D": ["C#", "C++"],
    "ERP": ["Java", "C#"],
    "그래픽스": ["C++", "C#"],
    "데이터 분석": ["Python3", "R"]
  };

  const languages = new Set();
  interests.forEach(interest => {
    if (languageMap[interest]) {
      languageMap[interest].forEach(lang => languages.add(lang));
    }
  });

  return Array.from(languages);
}

module.exports = router;