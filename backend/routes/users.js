var express = require('express');
var router = express.Router();

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

// 1) 회원가입 API
router.post("/join", async function(req, res) {
    var user = req.body
    
    var alreadyUser = await User.findOne({
        where: {
            id: user.id
        }
    })
    
    if(alreadyUser) {
        res.json({
            success: false,
            message: "이미 가입된 아이디입니다."
        })
        return
    }
    
    await User.create(user)
    
    res.json({
        success: true
    })
})

// 2) 로그인 API
router.post("/login", async function(req, res) {
    var user = req.body
    
    var alreadyUser = await User.findOne({
        where: {
            id: user.id,
            password: user.password
        }
    })
    
    if(!alreadyUser) {
        res.json({
            success: false,
            message: "아이디 또는 패스워드가 틀립니다."
        })
        return
    }
    
    req.session.user = alreadyUser
    
    res.json({
        success: true,
        user: alreadyUser
    })
})

// 3) 로그아웃 API
router.post("/logout", function(req, res) {
    req.session.destroy()
    
    res.json({
        success: true
    })
})

// 4) 사용자 정보 확인 API
router.post("/info", async function(req, res) {
    var sessionUser = req.session.user
    
    if(!sessionUser) {
        return res.json({
            isLogin: false,
            user: null
        })
    }
    
    var user = await User.findOne({
        where: {
            id: sessionUser.id
        }
    })
    
    if(!user) {
        return res.json({
            isLogin: false,
            user: null
        })
    }
    
    res.json({
        isLogin: true,
        user: user
    })
})

// 5) 사용자 프로필 조회 API
router.get("/profile", async function(req, res) {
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

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        interests: user.interest ? user.interest.split(', ') : [],
        totalScore: user.totalScore || 0
      }
    });

  } catch (error) {
    console.error("프로필 조회 중 오류:", error);
    res.json({
      success: false,
      message: "프로필 정보를 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 6) 관심분야 수정 API
router.put("/profile", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { interests } = req.body;

    if (!Array.isArray(interests)) {
      return res.json({
        success: false,
        message: "관심분야 형식이 올바르지 않습니다."
      });
    }

    if (interests.length > 3) {
      return res.json({
        success: false,
        message: "관심분야는 최대 3개까지 선택할 수 있습니다."
      });
    }

    const allowedInterests = [
      "서버/벡엔드", "프론트엔드", "웹 풀스택",
      "안드로이드 앱", "아이폰 앱", "머신러닝",
      "인공지능(AI)", "데이터 엔지니어", "DBA",
      "모바일 개발", "게임 클라이언트", "게임 서버",
      "시스템/네트워크", "시스템 소프트웨어", "데브옵스",
      "인터넷 보안", "임베디드 소프트웨어",
      "로보틱스 미들웨어", "QA", "사물인터넷(IoT)",
      "응용 프로그램", "블록체인", "개발PM", "웹 퍼블리싱",
      "크로스 플랫폼", "VR/AR/3D", "ERP", "그래픽스",
      "데이터 분석"
    ];

    const invalidInterests = interests.filter(interest => !allowedInterests.includes(interest));
    if (invalidInterests.length > 0) {
      return res.json({
        success: false,
        message: `허용되지 않은 관심분야가 있습니다: ${invalidInterests.join(', ')}`
      });
    }

    const interestString = interests.length > 0 ? interests.join(', ') : '';
    await User.update(
      { interest: interestString },
      { where: { id: req.session.user.id } }
    );

    const updatedUser = await User.findOne({
      where: { id: req.session.user.id }
    });

    req.session.user = updatedUser;

    res.json({
      success: true,
      message: "관심분야가 성공적으로 수정되었습니다.",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        interests: updatedUser.interest ? updatedUser.interest.split(', ') : [],
        totalScore: updatedUser.totalScore || 0
      }
    });

  } catch (error) {
    console.error("관심분야 수정 중 오류:", error);
    res.json({
      success: false,
      message: "관심분야 수정 중 오류가 발생했습니다."
    });
  }
});

// 7) 이름 변경 API
router.put("/name", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { newName } = req.body;

    if (!newName || newName.trim() === "") {
      return res.json({
        success: false,
        message: "새 이름을 입력해주세요."
      });
    }

    const trimmedName = newName.trim();

    if (trimmedName.length < 2) {
      return res.json({
        success: false,
        message: "이름은 2자 이상이어야 합니다."
      });
    }

    if (trimmedName.length > 30) {
      return res.json({
        success: false,
        message: "이름은 30자 이하여야 합니다."
      });
    }

    if (trimmedName === req.session.user.name) {
      return res.json({
        success: false,
        message: "현재 이름과 동일합니다."
      });
    }

    const existingUser = await User.findOne({
      where: { name: trimmedName }
    });

    if (existingUser) {
      return res.json({
        success: false,
        message: "이미 사용 중인 이름입니다."
      });
    }

    await User.update(
      { name: trimmedName },
      { where: { id: req.session.user.id } }
    );

    const updatedUser = await User.findOne({
      where: { id: req.session.user.id }
    });

    req.session.user = updatedUser;

    res.json({
      success: true,
      message: "이름이 성공적으로 변경되었습니다.",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        interests: updatedUser.interest ? updatedUser.interest.split(', ') : [],
        totalScore: updatedUser.totalScore || 0
      }
    });

  } catch (error) {
    console.error("이름 변경 중 오류:", error);
    res.json({
      success: false,
      message: "이름 변경 중 오류가 발생했습니다."
    });
  }
});

// 8) 비밀번호 변경 API
router.put("/password", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.json({
        success: false,
        message: "현재 비밀번호와 새 비밀번호를 모두 입력해주세요."
      });
    }

    if (newPassword.length < 6) {
      return res.json({
        success: false,
        message: "새 비밀번호는 6자 이상이어야 합니다."
      });
    }

    if (currentPassword === newPassword) {
      return res.json({
        success: false,
        message: "새 비밀번호는 현재 비밀번호와 달라야 합니다."
      });
    }

    const user = await User.findOne({
      where: { 
        id: req.session.user.id,
        password: currentPassword
      }
    });

    if (!user) {
      return res.json({
        success: false,
        message: "현재 비밀번호가 일치하지 않습니다."
      });
    }

    await User.update(
      { password: newPassword },
      { where: { id: req.session.user.id } }
    );

    res.json({
      success: true,
      message: "비밀번호가 성공적으로 변경되었습니다."
    });

  } catch (error) {
    console.error("비밀번호 변경 중 오류:", error);
    res.json({
      success: false,
      message: "비밀번호 변경 중 오류가 발생했습니다."
    });
  }
});

// 9) 내가 작성한 문제 조회 API
router.get("/my-problems", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: problems } = await Problem.findAndCountAll({
      where: { writerName: req.session.user.name },
      order: [['writeTime', 'DESC']],
      limit: limit,
      offset: offset,
      attributes: ['no', 'title', 'difficulty', 'language', 'writeTime', 'hits']
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        problems: problems,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error("내 문제 조회 중 오류:", error);
    res.json({
      success: false,
      message: "내 문제 목록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 10) 내가 작성한 댓글 조회 API
router.get("/my-comments", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: comments } = await Comment.findAndCountAll({
      where: { author_name: req.session.user.name },
      include: [{
        model: Problem,
        as: 'problem',
        attributes: ['no', 'title'],
        required: false
      }],
      order: [['createdAt', 'DESC']],
      limit: limit,
      offset: offset,
      attributes: ['id', 'problem_id', 'content', 'createdAt']
    });

    const commentsWithProblemInfo = comments.map(comment => {
      const plainComment = comment.get({ plain: true });
      return {
        id: plainComment.id,
        problemId: plainComment.problem_id,
        content: plainComment.content,
        createdAt: plainComment.createdAt,
        problemTitle: plainComment.problem ? plainComment.problem.title : '삭제된 문제',
        problemNo: plainComment.problem ? plainComment.problem.no : null,
        isDeleted: !plainComment.problem
      };
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        comments: commentsWithProblemInfo,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error("내 댓글 조회 중 오류:", error);
    res.json({
      success: false,
      message: "내 댓글 목록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 11) 내가 제출한 코딩 문제 조회 API
router.get("/my-submissions", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: submissions } = await CodingSubmission.findAndCountAll({
      where: { userName: req.session.user.name },
      include: [{
        model: CodingProblem,
        as: 'codingProblem',
        attributes: ['id', 'title', 'difficulty'],
        required: false
      }],
      order: [['submitTime', 'DESC']],
      limit: limit,
      offset: offset,
      attributes: ['id', 'problemId', 'result', 'score', 'submitTime']
    });

    const submissionsWithProblemInfo = submissions.map(submission => {
      const plainSubmission = submission.get({ plain: true });
      return {
        id: plainSubmission.id,
        problemId: plainSubmission.problemId,
        result: plainSubmission.result,
        score: plainSubmission.score,
        submitTime: plainSubmission.submitTime,
        problemTitle: plainSubmission.codingProblem ? plainSubmission.codingProblem.title : '삭제된 문제',
        difficulty: plainSubmission.codingProblem ? plainSubmission.codingProblem.difficulty : null,
        isDeleted: !plainSubmission.codingProblem
      };
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        submissions: submissionsWithProblemInfo,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error("내 제출 조회 중 오류:", error);
    res.json({
      success: false,
      message: "내 제출 목록을 불러오는 중 오류가 발생했습니다."
    });
  }
});

// 12) 제출 기록 상세 조회 API
router.get("/submission-detail/:submissionId", async function(req, res) {
  try {
    if (!req.session.user) {
      return res.json({
        success: false,
        message: "로그인이 필요합니다."
      });
    }

    const submissionId = req.params.submissionId;

    const submission = await CodingSubmission.findOne({
      where: { 
        id: submissionId,
        userName: req.session.user.name
      },
      include: [{
        model: CodingProblem,
        as: 'codingProblem',
        attributes: ['id', 'title', 'description', 'difficulty', 'language', 'inputExample', 'outputExample'],
        required: false
      }],
      attributes: ['id', 'problemId', 'userCode', 'result', 'score', 'feedback', 'executionTime', 'submitTime']
    });

    if (!submission) {
      return res.json({
        success: false,
        message: "제출 기록을 찾을 수 없습니다."
      });
    }

    const submissionDetail = {
      id: submission.id,
      problemId: submission.problemId,
      userCode: submission.userCode,
      result: submission.result,
      score: submission.score,
      feedback: submission.feedback,
      executionTime: submission.executionTime,
      submitTime: submission.submitTime,
      
      problemTitle: submission.codingProblem ? submission.codingProblem.title : '삭제된 문제',
      problemDescription: submission.codingProblem ? submission.codingProblem.description : null,
      difficulty: submission.codingProblem ? submission.codingProblem.difficulty : null,
      language: submission.codingProblem ? submission.codingProblem.language : null,
      inputExample: submission.codingProblem ? submission.codingProblem.inputExample : null,
      outputExample: submission.codingProblem ? submission.codingProblem.outputExample : null,
      isDeleted: !submission.codingProblem
    };

    res.json({
      success: true,
      submission: submissionDetail
    });

  } catch (error) {
    console.error("제출 기록 상세 조회 중 오류:", error);
    res.json({
      success: false,
      message: "제출 기록 상세 정보를 불러오는 중 오류가 발생했습니다."
    });
  }
});

module.exports = router;