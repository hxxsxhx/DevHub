const axios = require('axios');

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';  // 누락된 baseURL 추가
    this.headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'DevHub-App',
      'Authorization': `token ${process.env.GITHUB_TOKEN}`
    };
  }

  // 관심분야별 인기 리포지토리 검색
  async searchRepositories(interest, type = 'roadmap') {
    try {
      const searchQueries = this.getSearchQueries(interest, type);
      const results = [];

      for (const query of searchQueries) {
        const response = await axios.get(`${this.baseURL}/search/repositories`, {
          headers: this.headers,
          params: {
            q: query,
            sort: 'stars',
            order: 'desc',
            per_page: 5
          }
        });

        const repos = response.data.items.map(repo => ({
          title: repo.name,
          description: repo.description || '설명이 없습니다',
          url: repo.html_url,
          stars: repo.stargazers_count,
          language: repo.language,
          updated: repo.updated_at,
          type: type,
          platform: 'GitHub'
        }));

        results.push(...repos);
      }

      return this.deduplicateAndSort(results);

    } catch (error) {
      console.error('GitHub API 오류:', error.message);
      return [];
    }
  }

  // 최신 기술 트렌드 리포지토리
  async getTrendingRepos(interest) {
    try {
      const searchQuery = this.getTrendingQuery(interest);
      const response = await axios.get(`${this.baseURL}/search/repositories`, {
        headers: this.headers,
        params: {
          q: searchQuery,
          sort: 'stars',
          order: 'desc',
          per_page: 8
        }
      });

      return response.data.items.map(repo => ({
        title: repo.name,
        description: repo.description,
        url: repo.html_url,
        stars: repo.stargazers_count,
        language: repo.language,
        type: 'trending',
        platform: 'GitHub'
      }));

    } catch (error) {
      console.error('트렌딩 조회 오류:', error.message);
      return [];
    }
  }

  // 특정 awesome 리스트 조회
  async getAwesomeList(interest) {
    try {
      const awesomeQuery = this.getAwesomeQuery(interest);
      const response = await axios.get(`${this.baseURL}/search/repositories`, {
        headers: this.headers,
        params: {
          q: awesomeQuery,
          sort: 'stars',
          order: 'desc',
          per_page: 3
        }
      });

      return response.data.items.map(repo => ({
        title: `Awesome ${interest}`,
        description: `${interest} 분야의 큐레이션된 자료 모음`,
        url: repo.html_url,
        stars: repo.stargazers_count,
        type: 'awesome',
        platform: 'GitHub'
      }));

    } catch (error) {
      console.error('Awesome 리스트 조회 오류:', error.message);
      return [];
    }
  }

  // 👇 API 제한 확인 메서드 추가!
  async checkRateLimit() {
    try {
      const response = await axios.get(`${this.baseURL}/rate_limit`, {
        headers: this.headers
      });
      const rate = response.data.rate;
      console.log(`🔍 GitHub API 잔여: ${rate.remaining}/${rate.limit} (재설정: ${new Date(rate.reset * 1000).toLocaleTimeString()})`);
      return rate;
    } catch (error) {
      console.error('Rate limit 체크 실패:', error.message);
      return null;
    }
  }

  // 관심분야별 검색 쿼리 생성 (전체 분야 포함)
  getSearchQueries(interest, type) {
    const queryMap = {
      "서버/백엔드": {
        roadmap: ["backend roadmap", "server development guide", "api development"],
        tutorial: ["backend tutorial", "nodejs tutorial", "express tutorial"],
        project: ["backend projects", "api projects", "microservices examples"]
      },
      "프론트엔드": {
        roadmap: ["frontend roadmap", "web development guide", "javascript learning path"],
        tutorial: ["frontend tutorial", "react tutorial", "vue tutorial"],
        project: ["frontend projects", "javascript projects", "web app examples"]
      },
      "웹 풀스택": {
        roadmap: ["fullstack roadmap", "web development complete", "full stack guide"],
        tutorial: ["fullstack tutorial", "web development course", "complete web guide"],
        project: ["fullstack projects", "web application examples", "complete web apps"]
      },
      "안드로이드 앱": {
        roadmap: ["android development roadmap", "mobile development guide"],
        tutorial: ["android tutorial", "kotlin tutorial", "android studio guide"],
        project: ["android projects", "mobile app examples", "kotlin projects"]
      },
      "아이폰 앱": {
        roadmap: ["ios development roadmap", "swift learning path"],
        tutorial: ["ios tutorial", "swift tutorial", "xcode guide"],
        project: ["ios projects", "swift projects", "iphone app examples"]
      },
      "머신러닝": {
        roadmap: ["machine learning roadmap", "ml learning path", "machine learning guide"],
        tutorial: ["machine learning tutorial", "ml course", "sklearn tutorial"],
        project: ["machine learning projects", "ml examples", "data science projects"]
      },
      "인공지능(AI)": {
        roadmap: ["AI roadmap", "artificial intelligence guide", "deep learning path"],
        tutorial: ["AI tutorial", "deep learning tutorial", "neural network course"],
        project: ["AI projects", "deep learning projects", "neural network examples"]
      },
      "데이터 엔지니어": {
        roadmap: ["data engineering roadmap", "big data guide", "data pipeline"],
        tutorial: ["data engineering tutorial", "spark tutorial", "kafka tutorial"],
        project: ["data engineering projects", "etl projects", "data pipeline examples"]
      },
      "DBA": {
        roadmap: ["database administrator roadmap", "DBA guide", "database management"],
        tutorial: ["DBA tutorial", "database administration", "sql optimization"],
        project: ["database projects", "sql examples", "database optimization"]
      },
      "모바일 개발": {
        roadmap: ["mobile development roadmap", "cross platform guide"],
        tutorial: ["mobile development tutorial", "react native tutorial", "flutter tutorial"],
        project: ["mobile projects", "cross platform apps", "mobile app examples"]
      },
      "게임 클라이언트": {
        roadmap: ["game development roadmap", "game client development"],
        tutorial: ["game development tutorial", "unity tutorial", "game programming"],
        project: ["game projects", "unity projects", "game development examples"]
      },
      "게임 서버": {
        roadmap: ["game server development", "multiplayer game architecture"],
        tutorial: ["game server tutorial", "multiplayer programming", "game networking"],
        project: ["game server projects", "multiplayer games", "game backend"]
      },
      "시스템/네트워크": {
        roadmap: ["system administration roadmap", "network engineering guide"],
        tutorial: ["system admin tutorial", "network tutorial", "linux administration"],
        project: ["system projects", "network examples", "infrastructure projects"]
      },
      "시스템 소프트웨어": {
        roadmap: ["system programming roadmap", "systems software development"],
        tutorial: ["system programming tutorial", "OS development", "kernel programming"],
        project: ["system software projects", "OS projects", "kernel examples"]
      },
      "데브옵스": {
        roadmap: ["devops roadmap", "infrastructure automation", "CI/CD guide"],
        tutorial: ["devops tutorial", "docker tutorial", "kubernetes tutorial"],
        project: ["devops projects", "infrastructure examples", "automation projects"]
      },
      "인터넷 보안": {
        roadmap: ["cybersecurity roadmap", "security engineering guide"],
        tutorial: ["cybersecurity tutorial", "ethical hacking", "security testing"],
        project: ["security projects", "penetration testing", "security tools"]
      },
      "임베디드 소프트웨어": {
        roadmap: ["embedded systems roadmap", "IoT development guide"],
        tutorial: ["embedded tutorial", "arduino tutorial", "raspberry pi projects"],
        project: ["embedded projects", "IoT projects", "hardware programming"]
      },
      "로보틱스 미들웨어": {
        roadmap: ["robotics development roadmap", "ROS guide"],
        tutorial: ["robotics tutorial", "ROS tutorial", "robot programming"],
        project: ["robotics projects", "ROS projects", "robot examples"]
      },
      "QA": {
        roadmap: ["QA engineering roadmap", "software testing guide"],
        tutorial: ["QA tutorial", "testing tutorial", "automation testing"],
        project: ["QA projects", "testing frameworks", "automation examples"]
      },
      "사물인터넷(IoT)": {
        roadmap: ["IoT development roadmap", "smart device development"],
        tutorial: ["IoT tutorial", "sensor programming", "smart home projects"],
        project: ["IoT projects", "smart device examples", "sensor projects"]
      },
      "응용 프로그램": {
        roadmap: ["application development roadmap", "desktop app development"],
        tutorial: ["desktop app tutorial", "GUI programming", "application design"],
        project: ["desktop applications", "GUI projects", "application examples"]
      },
      "블록체인": {
        roadmap: ["blockchain development roadmap", "web3 guide"],
        tutorial: ["blockchain tutorial", "smart contract tutorial", "web3 development"],
        project: ["blockchain projects", "smart contracts", "DApp examples"]
      },
      "개발PM": {
        roadmap: ["technical PM roadmap", "product management for developers"],
        tutorial: ["tech PM tutorial", "product management", "agile methodology"],
        project: ["PM case studies", "product examples", "management frameworks"]
      },
      "웹 퍼블리싱": {
        roadmap: ["web publishing roadmap", "frontend markup guide"],
        tutorial: ["web publishing tutorial", "HTML CSS tutorial", "responsive design"],
        project: ["web publishing projects", "responsive websites", "markup examples"]
      },
      "크로스 플랫폼": {
        roadmap: ["cross platform development roadmap", "multi platform guide"],
        tutorial: ["react native tutorial", "flutter tutorial", "electron tutorial"],
        project: ["cross platform projects", "multi platform apps", "hybrid applications"]
      },
      "VR/AR/3D": {
        roadmap: ["VR AR development roadmap", "3D programming guide"],
        tutorial: ["VR development tutorial", "AR tutorial", "3D graphics programming"],
        project: ["VR projects", "AR applications", "3D graphics examples"]
      },
      "ERP": {
        roadmap: ["ERP development roadmap", "enterprise software guide"],
        tutorial: ["ERP tutorial", "enterprise development", "business software"],
        project: ["ERP projects", "enterprise applications", "business software examples"]
      },
      "그래픽스": {
        roadmap: ["computer graphics roadmap", "graphics programming guide"],
        tutorial: ["graphics programming tutorial", "OpenGL tutorial", "shader programming"],
        project: ["graphics projects", "rendering examples", "visual effects"]
      },
      "데이터 분석": {
        roadmap: ["data analysis roadmap", "data science guide"],
        tutorial: ["data analysis tutorial", "pandas tutorial", "data visualization"],
        project: ["data analysis projects", "visualization examples", "analytics projects"]
      }
    };

    return queryMap[interest]?.[type] || [`${interest} ${type}`];
  }

  // 트렌딩 검색 쿼리
  getTrendingQuery(interest) {
    const trendingMap = {
      "서버/백엔드": "backend OR server OR API created:>2023-01-01",
      "프론트엔드": "frontend OR react OR vue created:>2023-01-01",
      "웹 풀스택": "fullstack OR web-development created:>2023-01-01",
      "안드로이드 앱": "android OR kotlin created:>2023-01-01",
      "아이폰 앱": "ios OR swift created:>2023-01-01",
      "머신러닝": "machine-learning OR ML created:>2023-01-01",
      "인공지능(AI)": "artificial-intelligence OR deep-learning created:>2023-01-01",
      "데이터 엔지니어": "data-engineering OR big-data created:>2023-01-01",
      "DBA": "database OR DBA OR sql created:>2023-01-01",
      "모바일 개발": "mobile-development OR cross-platform created:>2023-01-01",
      "게임 클라이언트": "game-development OR unity created:>2023-01-01",
      "게임 서버": "game-server OR multiplayer created:>2023-01-01",
      "시스템/네트워크": "system-administration OR networking created:>2023-01-01",
      "시스템 소프트웨어": "system-programming OR OS created:>2023-01-01",
      "데브옵스": "devops OR kubernetes OR docker created:>2023-01-01",
      "인터넷 보안": "cybersecurity OR security created:>2023-01-01",
      "임베디드 소프트웨어": "embedded OR IoT OR arduino created:>2023-01-01",
      "로보틱스 미들웨어": "robotics OR ROS created:>2023-01-01",
      "QA": "testing OR QA OR automation created:>2023-01-01",
      "사물인터넷(IoT)": "IoT OR smart-device created:>2023-01-01",
      "응용 프로그램": "desktop-app OR GUI created:>2023-01-01",
      "블록체인": "blockchain OR web3 OR smart-contract created:>2023-01-01",
      "개발PM": "product-management OR tech-PM created:>2023-01-01",
      "웹 퍼블리싱": "web-publishing OR responsive-design created:>2023-01-01",
      "크로스 플랫폼": "cross-platform OR react-native OR flutter created:>2023-01-01",
      "VR/AR/3D": "VR OR AR OR 3D-graphics created:>2023-01-01",
      "ERP": "ERP OR enterprise-software created:>2023-01-01",
      "그래픽스": "computer-graphics OR OpenGL created:>2023-01-01",
      "데이터 분석": "data-analysis OR data-science created:>2023-01-01"
    };

    return trendingMap[interest] || `${interest} created:>2023-01-01`;
  }

  // Awesome 리스트 검색 쿼리
  getAwesomeQuery(interest) {
    const awesomeMap = {
      "서버/백엔드": "awesome backend OR awesome server",
      "프론트엔드": "awesome frontend OR awesome javascript",
      "웹 풀스택": "awesome fullstack OR awesome web-development",
      "안드로이드 앱": "awesome android OR awesome kotlin",
      "아이폰 앱": "awesome ios OR awesome swift",
      "머신러닝": "awesome machine-learning OR awesome ML",
      "인공지능(AI)": "awesome artificial-intelligence OR awesome deep-learning",
      "데이터 엔지니어": "awesome data-engineering OR awesome big-data",
      "DBA": "awesome database OR awesome sql",
      "모바일 개발": "awesome mobile OR awesome cross-platform",
      "게임 클라이언트": "awesome game-development OR awesome unity",
      "게임 서버": "awesome game-server OR awesome multiplayer",
      "시스템/네트워크": "awesome system-admin OR awesome networking",
      "시스템 소프트웨어": "awesome system-programming OR awesome OS",
      "데브옵스": "awesome devops OR awesome kubernetes",
      "인터넷 보안": "awesome cybersecurity OR awesome security",
      "임베디드 소프트웨어": "awesome embedded OR awesome IoT",
      "로보틱스 미들웨어": "awesome robotics OR awesome ROS",
      "QA": "awesome testing OR awesome QA",
      "사물인터넷(IoT)": "awesome IoT OR awesome smart-home",
      "응용 프로그램": "awesome desktop OR awesome GUI",
      "블록체인": "awesome blockchain OR awesome web3",
      "개발PM": "awesome product-management OR awesome PM",
      "웹 퍼블리싱": "awesome web-design OR awesome CSS",
      "크로스 플랫폼": "awesome react-native OR awesome flutter",
      "VR/AR/3D": "awesome VR OR awesome AR OR awesome 3D",
      "ERP": "awesome enterprise OR awesome ERP",
      "그래픽스": "awesome graphics OR awesome OpenGL",
      "데이터 분석": "awesome data-science OR awesome analytics"
    };

    return awesomeMap[interest] || `awesome ${interest}`;
  }

  // 중복 제거 및 정렬
  deduplicateAndSort(results) {
    const unique = results.filter((repo, index, self) => 
      index === self.findIndex(r => r.url === repo.url)
    );

    return unique
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 10);
  }
}

module.exports = new GitHubService();