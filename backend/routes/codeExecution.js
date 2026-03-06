const express = require('express');
const router = express.Router();
const vm = require('vm');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// global 객체에서 모델 가져오기
const { CodingProblem, CodingSubmission, User } = global;

// JavaScript 코드 실행 함수
function executeJavaScript(userCode, input) {
    return new Promise((resolve, reject) => {
        try {
            let output = '';
            let hasError = false;
            const startTime = process.hrtime();  // 시작 시간 기록
            
            // 안전한 실행 환경 구성
            const context = {
                // console.log 출력 캡처
                console: {
                    log: (...args) => {
                        output += args.join(' ') + '\n';
                    }
                },
                // 입력 데이터 제공
                input: input.trim(),
                // 입력을 줄별로 분리해서 제공
                inputLines: input.trim().split('\n'),
                // 위험한 전역 객체들 차단
                require: undefined,
                process: undefined,
                global: undefined,
                Buffer: undefined
            };
            
            // 코드 실행 (5초 시간 제한)
            vm.runInNewContext(userCode, context, {
                timeout: 5000,
                displayErrors: true
            });
            
            // 실행 시간 계산 (밀리초 단위)
            const [seconds, nanoseconds] = process.hrtime(startTime);
            const executionTime = seconds + nanoseconds / 1e9;
            
            resolve({
                success: true,
                output: output.trim(),
                error: null,
                executionTime: executionTime  // 실행 시간 추가
            });
            
        } catch (error) {
            resolve({
                success: false,
                output: '',
                error: error.message,
                executionTime: null
            });
        }
    });
}

// Python 코드 실행 함수
function executePython(userCode, input) {
    return new Promise((resolve, reject) => {
        try {
            const startTime = process.hrtime();  // 시작 시간 기록
            // 임시 파일명 생성
            const tempFileName = `temp_${Date.now()}_${Math.random().toString(36).substring(7)}.py`;
            const tempFilePath = path.join('C:', 'workspace', 'project', 'backend', 'temp', tempFileName);
            
            // temp 폴더가 없으면 생성
            const tempDir = path.dirname(tempFilePath);
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir, { recursive: true });
            }
            
            // UTF-8 인코딩으로 Python 코드 파일 저장
            fs.writeFileSync(tempFilePath, userCode, 'utf8');
            
            // Python 프로세스 실행 (중요: 인코딩 옵션 추가)
            const python = spawn('python', ['-u', tempFilePath], {
                env: {
                    ...process.env,
                    PYTHONIOENCODING: 'utf-8'  // Python 출력 인코딩을 UTF-8로 강제
                }
            });
            
            let output = '';
            let error = '';
            let hasTimedOut = false;
            
            // 5초 타임아웃 설정
            const timeout = setTimeout(() => {
                hasTimedOut = true;
                python.kill('SIGTERM');
                
                // 임시 파일 삭제
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
                
                resolve({
                    success: false,
                    output: '',
                    error: '시간 초과 (5초)',
                    executionTime: null
                });
            }, 5000);
            
            // 표준 출력 수집 (UTF-8 인코딩으로 처리)
            python.stdout.setEncoding('utf8');
            python.stdout.on('data', (data) => {
                output += data; // 이미 UTF-8로 디코딩됨
            });
            
            // 에러 출력 수집 (UTF-8 인코딩으로 처리)
            python.stderr.setEncoding('utf8');
            python.stderr.on('data', (data) => {
                error += data; // 이미 UTF-8로 디코딩됨
            });
            
            // 프로세스 종료 처리
            python.on('close', (code) => {
                if (hasTimedOut) return; // 이미 타임아웃 처리됨
                
                clearTimeout(timeout);
                
                // 임시 파일 삭제
                try {
                    if (fs.existsSync(tempFilePath)) {
                        fs.unlinkSync(tempFilePath);
                    }
                } catch (unlinkError) {
                    console.error('임시 파일 삭제 오류:', unlinkError);
                }
                
                // 실행 시간 계산 (밀리초 단위)
                const [seconds, nanoseconds] = process.hrtime(startTime);
                const executionTime = seconds + nanoseconds / 1e9;
                
                if (code === 0 && !error) {
                    resolve({
                        success: true,
                        output: output.trim(),
                        error: null,
                        executionTime: executionTime  // 실행 시간 추가
                    });
                } else {
                    resolve({
                        success: false,
                        output: output.trim(),
                        error: error.trim() || `프로세스가 코드 ${code}로 종료됨`,
                        executionTime: executionTime  // 실행 시간 추가
                    });
                }
            });
            
            // 프로세스 실행 오류 처리
            python.on('error', (err) => {
                clearTimeout(timeout);
                
                // 임시 파일 삭제
                try {
                    if (fs.existsSync(tempFilePath)) {
                        fs.unlinkSync(tempFilePath);
                    }
                } catch (unlinkError) {
                    console.error('임시 파일 삭제 오류:', unlinkError);
                }
                
                resolve({
                    success: false,
                    output: '',
                    error: `Python 실행 오류: ${err.message}`,
                    executionTime: null
                });
            });
            
            // 입력 데이터 전달 (UTF-8 인코딩으로)
            if (input) {
                python.stdin.setEncoding('utf8');
                python.stdin.write(input);
            }
            python.stdin.end();
            
        } catch (error) {
            resolve({
                success: false,
                output: '',
                error: `Python 실행 준비 오류: ${error.message}`,
                executionTime: null
            });
        }
    });
}

// JavaScript 코드 보안 검사
function validateJavaScriptCode(code) {
    const dangerousPatterns = [
        /require\s*\(/,           // require 함수 사용
        /import\s+/,              // ES6 import
        /process\./,              // process 객체 접근
        /global\./,               // global 객체 접근
        /Buffer\./,               // Buffer 객체 접근
        /eval\s*\(/,              // eval 함수
        /Function\s*\(/,          // Function 생성자
        /setTimeout|setInterval/, // 타이머 함수
        /while\s*\(\s*true\s*\)/, // 무한루프 패턴
        /for\s*\(\s*;\s*;\s*\)/   // 무한루프 패턴
    ];
    
    for (const pattern of dangerousPatterns) {
        if (pattern.test(code)) {
            throw new Error(`보안상 위험한 JavaScript 코드 패턴이 감지되었습니다: ${pattern.source}`);
        }
    }
    
    // 코드 길이 제한 (10KB)
    if (code.length > 10000) {
        throw new Error('코드가 너무 깁니다. (최대 10KB)');
    }
}

// Python 코드 보안 검사
function validatePythonCode(code) {
    const dangerousPatterns = [
        /import\s+os/,                    // os 모듈
        /import\s+subprocess/,            // subprocess 모듈
        /import\s+sys/,                   // sys 모듈
        /from\s+os\s+import/,            // os에서 import
        /from\s+subprocess\s+import/,     // subprocess에서 import
        /exec\s*\(/,                     // exec 함수
        /eval\s*\(/,                     // eval 함수
        /open\s*\(/,                     // 파일 열기
        /file\s*\(/,                     // 파일 접근
        /__import__/,                    // 동적 import
        /while\s+True\s*:/,              // 무한루프
        /for.*in.*range\s*\(\s*\d{7,}\s*\)/, // 너무 큰 반복
    ];
    
    for (const pattern of dangerousPatterns) {
        if (pattern.test(code)) {
            throw new Error(`보안상 위험한 Python 코드 패턴이 감지되었습니다: ${pattern.source}`);
        }
    }
    
    if (code.length > 10000) {
        throw new Error('코드가 너무 깁니다. (최대 10KB)');
    }
}

// 자체 코드 실행 API (JavaScript + Python 지원)
router.post("/execute", async function(req, res) {
    try {
        if (!req.session.user) {
            return res.json({
                success: false,
                message: "로그인이 필요합니다."
            });
        }

        const { code, language, testCases, problemId } = req.body;
        
        if (!code || !language || !testCases || !problemId) {
            return res.json({
                success: false,
                message: "필수 정보가 누락되었습니다."
            });
        }

        // 문제 존재 여부 확인
        const problem = await CodingProblem.findOne({
            where: { id: parseInt(problemId) }
        });

        if (!problem) {
            return res.json({
                success: false,
                message: "존재하지 않는 문제입니다."
            });
        }

        // 지원 언어 확인 (JavaScript + Python3 지원)
        if (language !== 'JavaScript' && language !== 'Python3') {
            return res.json({
                success: false,
                message: "현재 JavaScript와 Python3만 지원합니다."
            });
        }

        console.log(`🔍 자체 코드 실행: ${language}`);

        // 언어별 보안 검사
        if (language === 'JavaScript') {
            validateJavaScriptCode(code);
        } else if (language === 'Python3') {
            validatePythonCode(code);
        }

        let totalScore = 0;
        let results = [];
        let overallResult = '정답';
        let feedback = '';

        // 각 테스트케이스 실행
        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            
            console.log(`테스트케이스 ${i + 1} 실행 중...`);
            
            // 언어별 실행
            let executionResult;
            if (language === 'JavaScript') {
                executionResult = await executeJavaScript(code, testCase.input);
            } else if (language === 'Python3') {
                executionResult = await executePython(code, testCase.input);
            }
            
            if (!executionResult.success) {
                results.push({
                    testCase: i + 1,
                    status: '실행 오류',
                    error: executionResult.error,
                    expected: testCase.output.trim(),
                    actual: '',
                    executionTime: executionResult.executionTime  // 실행 시간 추가
                });
                overallResult = '실행 오류';
                break;
            }
            
            const actualOutput = executionResult.output;
            const expectedOutput = testCase.output.trim();
            const isCorrect = actualOutput === expectedOutput;
            
            results.push({
                testCase: i + 1,
                status: isCorrect ? '통과' : '다른 결과',
                expected: expectedOutput,
                actual: actualOutput,
                executionTime: executionResult.executionTime  // 실행 시간 추가
            });
            
            if (isCorrect) {
                totalScore += Math.floor(100 / testCases.length);
            }
        }

        // 최종 결과 판정
        if (overallResult !== '실행 오류') {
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

        // 제출 기록 저장 (첫 번째 테스트케이스의 실행 시간 사용)
        const submission = await CodingSubmission.create({
            userId: req.session.user.id,
            problemId: parseInt(problemId),
            userCode: code,
            result: overallResult,
            score: totalScore,
            feedback: feedback,
            executionTime: results[0]?.executionTime || null,  // 첫 번째 테스트케이스의 실행 시간
            submitTime: new Date()
        });

        // 점수 업데이트 (정답 또는 부분 정답인 경우)
        if ((overallResult === '정답' || overallResult === '부분 정답') && totalScore > 0) {
            await User.increment('totalScore', {
                by: totalScore,
                where: { id: req.session.user.id }
            });
        }

        console.log(`✅ 자체 실행 완료: ${overallResult} (${totalScore}점)`);

        res.json({
            success: true,
            result: {
                overallResult: overallResult,
                score: totalScore,
                feedback: feedback,
                testResults: results,
                isCustomExecution: true,
                submissionId: submission.id,
                correctAnswer: problem.correctAnswer,
                userCode: code
            }
        });

    } catch (error) {
        console.error("자체 코드 실행 중 오류:", error);
        res.json({
            success: false,
            message: error.message || "코드 실행 중 오류가 발생했습니다."
        });
    }
});

module.exports = router;