const { Sequelize } = require("sequelize")

function define(connection) {
    global.User = connection.define("user", {
        id: {
            type: Sequelize.STRING(30),
            primaryKey: true,
            allowNull: false
        },
        name: {
            type: Sequelize.STRING(30),
            allowNull: false,
            unique: true
        },
        password: {
            type: Sequelize.STRING(200),
            allowNull: false
        },
        interest: {
            type: Sequelize.STRING(50),
            allowNull: true
        },
        joinDate: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        totalScore: {
            type: Sequelize.INTEGER,
            defaultValue: 0,
        }
    })

    global.Problem = connection.define("problem", {
        no: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        title: {
            type: Sequelize.STRING(200),
            allowNull: false
        },
        body: {
            type: Sequelize.TEXT("long"),
            allowNull: false
        },
        difficulty: {
            type: Sequelize.ENUM('쉬움', '중간', '어려움'),
            allowNull: false
        },
        language: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        writerName: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        writeTime: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        hits: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        }
    })

    global.Comment = connection.define("comment", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        problem_id: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        author_name: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        content: {
            type: Sequelize.TEXT("long"),
            allowNull: false
        },
        createdAt: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    })

    global.CodingProblem = connection.define("coding_problem", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        title: {
            type: Sequelize.STRING(200),
            allowNull: false,
        },
        description: {
            type: Sequelize.TEXT("long"),
            allowNull: false,
        },
        difficulty: {
            type: Sequelize.ENUM('쉬움', '중간', '어려움'),
            allowNull: false
        },
        language: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        inputExample: {
            type: Sequelize.TEXT,
            allowNull: false,
        },
        outputExample: {
            type: Sequelize.TEXT,
            allowNull: false,
        },
        testCases: {
            type: Sequelize.JSON,
            allowNull: false,
        },
        correctAnswer: {
            type: Sequelize.TEXT("long"),
            allowNull: false,
        },
        createdAt: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    })

    global.CodingSubmission = connection.define("coding_submission", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        userName: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        problemId: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        userCode: {
            type: Sequelize.TEXT("long"),
            allowNull: false,
        },
        result: {
            type: Sequelize.STRING(50),
            allowNull: false,
        },
        score: {
            type: Sequelize.INTEGER,
            defaultValue: 0,
        },
        feedback: {
            type: Sequelize.TEXT,
            allowNull: true,
        },
        executionTime: {
            type: Sequelize.FLOAT,
            allowNull: true,
        },
        submitTime: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    })

    Problem.belongsTo(User, {
        foreignKey: 'writerName',
        targetKey: 'name',
        as: 'writer'
    });
    
    User.hasMany(Problem, {
        foreignKey: 'writerName',
        sourceKey: 'name',
        as: 'problems'
    });

    Comment.belongsTo(Problem, {
        foreignKey: 'problem_id',
        targetKey: 'no',
        as: 'problem'
    });
    
    Problem.hasMany(Comment, {
        foreignKey: 'problem_id',
        sourceKey: 'no',
        as: 'comments'
    });

    Comment.belongsTo(User, {
        foreignKey: 'author_name',
        targetKey: 'name',
        as: 'author'
    });
    
    User.hasMany(Comment, {
        foreignKey: 'author_name',
        sourceKey: 'name',
        as: 'comments'
    });

    CodingSubmission.belongsTo(User, {
        foreignKey: 'userName',
        targetKey: 'name',
        as: 'user'
    });
    
    User.hasMany(CodingSubmission, {
        foreignKey: 'userName',
        sourceKey: 'name',
        as: 'codingSubmissions'
    });

    CodingSubmission.belongsTo(CodingProblem, {
        foreignKey: 'problemId',
        targetKey: 'id',
        as: 'codingProblem'
    });
    
    CodingProblem.hasMany(CodingSubmission, {
        foreignKey: 'problemId',
        sourceKey: 'id',
        as: 'submissions'
    });

    connection.sync({
        alter: true
    })
}

module.exports = define