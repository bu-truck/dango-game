/* =========================================================
   三色団子ゲーム - HTMLとJavaScript版
   確実に3回ミスでゲームオーバーになります
   ========================================================= */

class DangoGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.finalScore = document.getElementById('finalScore');
    this.maxCombo = document.getElementById('maxCombo');
    this.restartBtn = document.getElementById('restartBtn');
    
    // タイトル画面の要素
    this.titleScreen = document.getElementById('titleScreen');
    this.gameContainer = document.getElementById('gameContainer');
    this.startBtn = document.getElementById('startBtn');
    
    // ゲーム設定
    this.width = 450;
    this.height = 800;
    this.colors = [
      { id: 'white', color: '#ffffff', name: '白' },
      { id: 'matcha', color: '#90EE90', name: '抹茶' },
      { id: 'sakura', color: '#FFB6C1', name: '桜' }
    ];
    
    // ゲーム状態
    this.reset();
    
    // キーボード操作用の状態
    this.keys = {
      left: false,
      right: false
    };
    this.skewerSpeed = 5; // 串の移動速度
    
    // イベントリスナー
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
    this.restartBtn.addEventListener('click', () => this.restart());
    this.startBtn.addEventListener('click', () => this.startGame());
    
    // キーボードイベントリスナーを追加
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    
    // タイトル画面を表示（ゲームは自動開始しない）
  }
  
  reset() {
    this.score = 0;
    this.combo = 0;
    this.miss = 0;
    this.maxMiss = 3;
    this.gameRunning = true;
    this.skewerX = this.width / 2;
    this.taken = []; // 串に刺さった団子の色
    this.skewerDangos = []; // 串に刺さった団子の表示
    this.fallingDangos = []; // 落下中の団子
    this.lastSpawn = 0;
    this.spawnInterval = 1500; // 1.5秒間隔
    this.messages = []; // 画面に表示するメッセージ
    this.baseSpeed = 1.5; // 基本速度
    this.speedIncrement = 0.0003; // 速度増加量（非常に緩やかに）
    this.currentSpeed = this.baseSpeed; // 現在の速度
    this.gameTime = 0; // ゲーム時間
    this.flyingDangos = []; // ゲージに飛んでいく団子のアニメーション
    
    // 城の建設システム
    this.castleLevel = 1;
    this.castleExp = 0;
    this.castleLevelRequirements = [0, 300, 800, 1500, 2500]; // レベル1〜5の必要経験値
    this.castleGlowEffect = 0; // 城の光エフェクト
    this.castleLevelUpMessage = null; // レベルアップメッセージ
    
    // 画像読み込み
    this.images = {};
    this.imagesLoaded = false;
    this.loadImages();
    
    // カットイン演出
    this.cutinEffect = {
      active: false,
      timer: 0,
      duration: 120, // 2秒間表示
      imageKey: '',
      scale: 0,
      flashEffect: 0,
      shakeX: 0,
      shakeY: 0
    };
    
    // コンボ連鎖システム
    this.feverMode = {
      active: false,
      timer: 0,
      duration: 600, // 10秒間
      multiplier: 2
    };
    this.goldenEffect = {
      active: false,
      timer: 0,
      duration: 300 // 5秒間
    };
    this.rainbowDango = {
      active: false,
      timer: 0,
      duration: 450 // 7.5秒間
    };
    
    // ポイント演出システム
    this.pointEffects = []; // 飛び出すポイント表示
    this.scoreAnimations = {
      bounce: 0,
      glow: 0,
      lastScore: 0
    };
    
    // 三色団子豆知識システム
    this.triviaSystem = {
      active: false,
      timer: 0,
      duration: 360, // 6秒間表示
      currentTrivia: '',
      background: {
        alpha: 0,
        scale: 0
      },
      text: {
        alpha: 0,
        y: 0
      }
    };
    
    this.triviaList = [
      '姫路城（兵庫県）：白鷺城とも呼ばれ、現存する天守では日本最大級です。築城当時の技術の粋を集めた複雑な防御システムが現在も残されています。',
      '松本城（長野県）：現存12天守の一つで、黒い外観から烏城と呼ばれます。戦国時代の築城技術と江戸時代の平和な時代の建築様式が混在しています。',
      '熊本城（熊本県）：加藤清正が築いた名城で、武者返しと呼ばれる反り返った石垣が特徴です。籠城戦に備えた畳や壁の下に非常食が仕込まれていました。',
      '大阪城（大阪府）：豊臣秀吉が築いた城で、現在の天守は昭和6年に復興されました。大坂の陣では真田丸などの出城が築かれ、激戦地となりました。',
      '名古屋城（愛知県）：金のシャチホコで有名な城で、徳川家康の命により築城されました。本格的な木造復元工事が現在計画されています。',
      '二条城（京都府）：徳川家康が築いた城で、大政奉還の舞台となりました。二の丸御殿の狩野派による障壁画は国宝に指定されています。',
      '彦根城（滋賀県）：井伊家の居城で、現存12天守の一つです。ひこにゃんのモデルとなった井伊直政の兜の前立てが有名です。',
      '犬山城（愛知県）：現存12天守の中で最古の様式を持つとされ、木曽川沿いの丘陵に建つ美しい城です。平成16年まで個人所有の城として珍しい歴史を持ちます。',
      '松江城（島根県）：現存12天守の一つで、別名千鳥城と呼ばれます。城内の井戸は海抜0メートル以下まで掘られており、籠城時の水源確保が考慮されていました。',
      '竹田城（兵庫県）：天空の城として知られ、雲海に浮かぶ姿が有名です。山城としては珍しく石垣がよく残されており、虎臥城の別名もあります。'
    ];
    this.shownTrivia = []; // 既に表示した豆知識のインデックス
    
    // 100名城2択問題システム
    this.quizSystem = {
      active: false,
      timer: 0,
      duration: 600, // 10秒間表示
      currentQuiz: null,
      selectedAnswer: null,
      showResult: false,
      resultTimer: 0,
      resultDuration: 120, // 2秒間結果表示
      background: { alpha: 0, scale: 0 },
      text: { alpha: 0, y: 0 },
      hoveredOption: -1 // ホバー中の選択肢（-1: なし, 0: 選択肢1, 1: 選択肢2）
    };
    
    // 100名城2択問題データ
    this.quizList = [
      {
        question: '姫路城の別名は？',
        options: ['白鷺城', '烏城'],
        correct: 0,
        explanation: '姫路城は白い外観から「白鷺城」と呼ばれています。'
      },
      {
        question: '松本城の別名は？',
        options: ['白鷺城', '烏城'],
        correct: 1,
        explanation: '松本城は黒い外観から「烏城」と呼ばれています。'
      },
      {
        question: '熊本城の築城者は？',
        options: ['加藤清正', '徳川家康'],
        correct: 0,
        explanation: '熊本城は加藤清正によって築城されました。'
      },
      {
        question: '現存12天守で最古とされるのは？',
        options: ['犬山城', '彦根城'],
        correct: 0,
        explanation: '犬山城は現存12天守の中で最古の様式を持つとされています。'
      },
      {
        question: '金のシャチホコで有名な城は？',
        options: ['名古屋城', '大阪城'],
        correct: 0,
        explanation: '名古屋城は金のシャチホコで有名です。'
      },
      {
        question: '大政奉還の舞台となった城は？',
        options: ['二条城', '江戸城'],
        correct: 0,
        explanation: '二条城で徳川慶喜による大政奉還が行われました。'
      },
      {
        question: '天空の城として知られるのは？',
        options: ['竹田城', '備中松山城'],
        correct: 0,
        explanation: '竹田城は雲海に浮かぶ姿から「天空の城」として知られています。'
      },
      {
        question: '松江城の別名は？',
        options: ['千鳥城', '鶴ヶ城'],
        correct: 0,
        explanation: '松江城は「千鳥城」の別名で知られています。'
      },
      {
        question: '弘前城で有名な花は？',
        options: ['桜', '梅'],
        correct: 0,
        explanation: '弘前城は日本屈指の桜の名所として知られています。'
      },
      {
        question: '五稜郭の形状は？',
        options: ['星型', '円形'],
        correct: 0,
        explanation: '五稜郭は西洋式の星型要塞として建設されました。'
      },
      {
        question: '首里城の瓦の色は？',
        options: ['赤', '黒'],
        correct: 0,
        explanation: '首里城は琉球王国独特の赤瓦で葺かれています。'
      },
      {
        question: '安土城を築いたのは？',
        options: ['織田信長', '豊臣秀吉'],
        correct: 0,
        explanation: '安土城は織田信長が築いた革新的な城でした。'
      },
      {
        question: '備中松山城の特徴は？',
        options: ['現存天守で最も高い場所', '海に浮かぶ城'],
        correct: 0,
        explanation: '備中松山城は現存12天守の中で最も高い場所（430m）にあります。'
      },
      {
        question: '岡山城の別名は？',
        options: ['烏城', '白鷺城'],
        correct: 0,
        explanation: '岡山城は黒い外観から「烏城」と呼ばれています。'
      },
      {
        question: '広島城の別名は？',
        options: ['鯉城', '虎城'],
        correct: 0,
        explanation: '広島城は「鯉城」の別名で知られ、広島カープの名前の由来にもなっています。'
      },
      {
        question: '小田原城の戦国時代の城主は？',
        options: ['北条氏', '武田氏'],
        correct: 0,
        explanation: '小田原城は戦国時代に北条氏が5代にわたって居城としました。'
      },
      {
        question: '会津若松城の別名は？',
        options: ['鶴ヶ城', '亀城'],
        correct: 0,
        explanation: '会津若松城は「鶴ヶ城」の別名で親しまれています。'
      },
      {
        question: '松山城の築城者は？',
        options: ['加藤嘉明', '藤堂高虎'],
        correct: 0,
        explanation: '松山城は賤ヶ岳七本槍の一人、加藤嘉明が築城しました。'
      },
      {
        question: '高知城の現存する建物で珍しいのは？',
        options: ['本丸御殿', '石垣'],
        correct: 0,
        explanation: '高知城は現存12天守の中で唯一、本丸御殿が現存しています。'
      },
      {
        question: '丸岡城の天守の構造は？',
        options: ['2層3階', '3層4階'],
        correct: 0,
        explanation: '丸岡城は現存12天守の中で最古級の2層3階の天守です。'
      },
      {
        question: '江戸城の現在の名称は？',
        options: ['皇居', '東京城'],
        correct: 0,
        explanation: '江戸城跡は現在の皇居となっています。'
      },
      {
        question: '上田城で有名な戦いは？',
        options: ['上田合戦', '川中島の戦い'],
        correct: 0,
        explanation: '上田城は真田昌幸・幸村父子が徳川軍を撃退した上田合戦で有名です。'
      },
      {
        question: '今治城の特徴は？',
        options: ['海水を堀に利用', '山城'],
        correct: 0,
        explanation: '今治城は海水を堀に引き込んだ珍しい海城です。'
      },
      {
        question: '駿府城の築城を命じたのは？',
        options: ['徳川家康', '武田信玄'],
        correct: 0,
        explanation: '駿府城は徳川家康が大御所として居住するために築かせました。'
      }
    ];
    this.shownQuizzes = []; // 既に表示した問題のインデックス
  }
  
  loadImages() {
    const imageFiles = [
      'white_dango.png',
      'pink_dango.png', 
      'green_dango.png',
      'riri_character.png',
      'luna_character.png',
      'yaama_character.png',
      'hyorogan.png',
      'eating_character.png' // 食べているキャラクター画像
    ];
    
    let loadedCount = 0;
    
    imageFiles.forEach(filename => {
      const img = new Image();
      img.onload = () => {
        loadedCount++;
        if (loadedCount === imageFiles.length) {
          this.imagesLoaded = true;
          console.log('全ての画像が読み込まれました');
        }
      };
      img.onerror = () => {
        console.warn(`画像が読み込めませんでした: ${filename} - ゲームは従来の描画で継続します`);
        loadedCount++;
        if (loadedCount === imageFiles.length) {
          this.imagesLoaded = true;
          console.log('画像読み込み完了（一部失敗）- ゲーム開始可能');
        }
      };
      img.src = `images/${filename}`;
      
      // ファイル名から拡張子を除いてキーとして保存
      const key = filename.replace('.png', '');
      this.images[key] = img;
    });
  }

  startGame() {
    // タイトル画面を非表示にしてゲーム画面を表示
    this.titleScreen.style.display = 'none';
    this.gameContainer.style.display = 'block';
    
    // ゲームを初期化して開始
    this.init();
  }

  init() {
    this.drawBackground();
    this.gameLoop();
  }
  
  drawBackground() {
    // 空のグラデーション
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#FFE4E1');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // 雲を描画
    this.drawClouds();
    
    // お城を描画
    this.drawCastle();
  }
  
  drawClouds() {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for(let i = 0; i < 6; i++) {
      const x = 50 + (i * 70);
      const y = 80 + Math.sin(i) * 30;
      
      this.ctx.beginPath();
      this.ctx.arc(x, y, 20, 0, Math.PI * 2);
      this.ctx.arc(x + 15, y, 25, 0, Math.PI * 2);
      this.ctx.arc(x + 30, y, 20, 0, Math.PI * 2);
      this.ctx.arc(x - 15, y, 18, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
  
  drawCastle() {
    // 光エフェクトの計算
    const glowIntensity = Math.sin(this.castleGlowEffect) * 0.3 + 0.7;
    
    // 石垣（レベル1以上で表示）
    if (this.castleLevel >= 1) {
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(192, 192, 192, ${glowIntensity})` : '#C0C0C0';
      this.ctx.fillRect(this.width/2 - 120, this.height - 150, 240, 70);
      
      // 石垣の模様
      this.ctx.strokeStyle = '#808080';
      this.ctx.lineWidth = 1;
      for(let i = 0; i < 8; i++) {
        for(let j = 0; j < 3; j++) {
          this.ctx.strokeRect(this.width/2 - 120 + i * 30, this.height - 150 + j * 23, 30, 23);
        }
      }
      
      // 城門
      this.ctx.fillStyle = '#654321';
      this.ctx.fillRect(this.width/2 - 15, this.height - 180, 30, 30);
    }
    
    // 1階建物（レベル2以上で表示）
    if (this.castleLevel >= 2) {
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(248, 248, 255, ${glowIntensity})` : '#F8F8FF';
      this.ctx.fillRect(this.width/2 - 90, this.height - 230, 180, 80);
      
      // 1階屋根
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(47, 79, 79, ${glowIntensity})` : '#2F4F4F';
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 100, this.height - 230);
      this.ctx.lineTo(this.width/2 - 110, this.height - 245);
      this.ctx.lineTo(this.width/2 + 110, this.height - 245);
      this.ctx.lineTo(this.width/2 + 100, this.height - 230);
      this.ctx.fill();
      
      // 屋根の装飾
      this.ctx.strokeStyle = '#1C1C1C';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 110, this.height - 245);
      this.ctx.quadraticCurveTo(this.width/2, this.height - 250, this.width/2 + 110, this.height - 245);
      this.ctx.stroke();
      
      // 1階の窓
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(this.width/2 - 60, this.height - 210, 12, 16);
      this.ctx.fillRect(this.width/2 - 20, this.height - 210, 12, 16);
      this.ctx.fillRect(this.width/2 + 20, this.height - 210, 12, 16);
      this.ctx.fillRect(this.width/2 + 60, this.height - 210, 12, 16);
    }
    
    // 2階建物（レベル3以上で表示）
    if (this.castleLevel >= 3) {
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(248, 248, 255, ${glowIntensity})` : '#F8F8FF';
      this.ctx.fillRect(this.width/2 - 70, this.height - 280, 140, 50);
      
      // 2階屋根
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(47, 79, 79, ${glowIntensity})` : '#2F4F4F';
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 80, this.height - 280);
      this.ctx.lineTo(this.width/2 - 90, this.height - 295);
      this.ctx.lineTo(this.width/2 + 90, this.height - 295);
      this.ctx.lineTo(this.width/2 + 80, this.height - 280);
      this.ctx.fill();
      
      // 屋根の装飾
      this.ctx.strokeStyle = '#1C1C1C';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 90, this.height - 295);
      this.ctx.quadraticCurveTo(this.width/2, this.height - 300, this.width/2 + 90, this.height - 295);
      this.ctx.stroke();
      
      // 2階の窓
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(this.width/2 - 40, this.height - 260, 10, 14);
      this.ctx.fillRect(this.width/2, this.height - 260, 10, 14);
      this.ctx.fillRect(this.width/2 + 40, this.height - 260, 10, 14);
    }
    
    // 3階建物（天守閣）（レベル4以上で表示）
    if (this.castleLevel >= 4) {
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(248, 248, 255, ${glowIntensity})` : '#F8F8FF';
      this.ctx.fillRect(this.width/2 - 50, this.height - 320, 100, 40);
      
      // 3階屋根
      this.ctx.fillStyle = this.castleGlowEffect > 0 ? `rgba(47, 79, 79, ${glowIntensity})` : '#2F4F4F';
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 60, this.height - 320);
      this.ctx.lineTo(this.width/2 - 70, this.height - 340);
      this.ctx.lineTo(this.width/2 + 70, this.height - 340);
      this.ctx.lineTo(this.width/2 + 60, this.height - 320);
      this.ctx.fill();
      
      // 屋根の装飾
      this.ctx.strokeStyle = '#1C1C1C';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 70, this.height - 340);
      this.ctx.quadraticCurveTo(this.width/2, this.height - 345, this.width/2 + 70, this.height - 340);
      this.ctx.stroke();
      
      // 3階の窓
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(this.width/2 - 20, this.height - 305, 8, 12);
      this.ctx.fillRect(this.width/2 + 12, this.height - 305, 8, 12);
    }
    
    // 鯱鉾（レベル5で金色に）
    if (this.castleLevel >= 4) {
      this.ctx.fillStyle = this.castleLevel >= 5 ? '#FFD700' : '#CD853F';
      this.ctx.beginPath();
      this.ctx.moveTo(this.width/2 - 10, this.height - 340);
      this.ctx.lineTo(this.width/2 - 5, this.height - 355);
      this.ctx.lineTo(this.width/2, this.height - 350);
      this.ctx.lineTo(this.width/2 + 5, this.height - 355);
      this.ctx.lineTo(this.width/2 + 10, this.height - 340);
      this.ctx.fill();
      
      // レベル5では鯱鉾が光る
      if (this.castleLevel >= 5) {
        this.ctx.fillStyle = `rgba(255, 215, 0, ${Math.sin(this.gameTime * 0.1) * 0.3 + 0.7})`;
        this.ctx.beginPath();
        this.ctx.moveTo(this.width/2 - 10, this.height - 340);
        this.ctx.lineTo(this.width/2 - 5, this.height - 355);
        this.ctx.lineTo(this.width/2, this.height - 350);
        this.ctx.lineTo(this.width/2 + 5, this.height - 355);
        this.ctx.lineTo(this.width/2 + 10, this.height - 340);
        this.ctx.fill();
      }
    }
    
    // 桜の木
    this.drawSakuraTrees();
  }
  
  drawSakuraTrees() {
    // 左の桜の木
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(this.width/2 - 150, this.height - 120, 8, 40);
    
    // 桜の花
    this.ctx.fillStyle = '#FFB6C1';
    for(let i = 0; i < 15; i++) {
      const x = this.width/2 - 170 + Math.random() * 40;
      const y = this.height - 140 + Math.random() * 30;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
    
    // 右の桜の木
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(this.width/2 + 142, this.height - 120, 8, 40);
    
    // 桜の花
    this.ctx.fillStyle = '#FFB6C1';
    for(let i = 0; i < 15; i++) {
      const x = this.width/2 + 130 + Math.random() * 40;
      const y = this.height - 140 + Math.random() * 30;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
  
  handleMouseMove(e) {
    if (!this.gameRunning) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // クイズが表示中の場合、問題全体でポインターカーソルにして選択肢のホバー状態を更新
    if (this.quizSystem.active && !this.quizSystem.showResult) {
      this.canvas.style.cursor = 'pointer';
      
      const option1Y = this.quizSystem.text.y + 20;
      const option2Y = this.quizSystem.text.y + 50;
      const optionHeight = 25;
      const optionWidth = 300;
      const optionX = (this.width - optionWidth) / 2;
      
      // ホバー状態を更新（視覚的フィードバックのため）
      if (mouseX >= optionX && mouseX <= optionX + optionWidth) {
        if (mouseY >= option1Y && mouseY <= option1Y + optionHeight) {
          this.quizSystem.hoveredOption = 0;
        } else if (mouseY >= option2Y && mouseY <= option2Y + optionHeight) {
          this.quizSystem.hoveredOption = 1;
        } else {
          this.quizSystem.hoveredOption = -1;
        }
      } else {
        this.quizSystem.hoveredOption = -1;
      }
    } else {
      this.quizSystem.hoveredOption = -1;
      this.canvas.style.cursor = 'none';
    }
    
    this.skewerX = Math.max(30, Math.min(this.width - 30, mouseX));
    
    this.updateSkewerDangos();
  }
  
  handleCanvasClick(e) {
    if (!this.gameRunning || !this.quizSystem.active || this.quizSystem.showResult) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // 問題背景全体でのクリック判定（より使いやすく）
    const bgWidth = 380 * this.quizSystem.background.scale;
    const bgHeight = 180 * this.quizSystem.background.scale;
    const bgX = (this.width - bgWidth) / 2;
    const bgY = (this.height - bgHeight) / 2;
    
    // 問題背景内をクリックした場合
    if (clickX >= bgX && clickX <= bgX + bgWidth && 
        clickY >= bgY && clickY <= bgY + bgHeight) {
      
      // 選択肢の詳細な判定
      const option1Y = this.quizSystem.text.y + 20;
      const option2Y = this.quizSystem.text.y + 50;
      const optionHeight = 25;
      const optionWidth = 300;
      const optionX = (this.width - optionWidth) / 2;
      
      if (clickX >= optionX && clickX <= optionX + optionWidth) {
        if (clickY >= option1Y && clickY <= option1Y + optionHeight) {
          this.selectQuizAnswer(0);
          return;
        } else if (clickY >= option2Y && clickY <= option2Y + optionHeight) {
          this.selectQuizAnswer(1);
          return;
        }
      }
      
      // 選択肢以外の問題背景をクリックした場合は、より近い選択肢を選択
      const centerY = this.quizSystem.text.y + 35; // 2つの選択肢の中間
      if (clickY < centerY) {
        this.selectQuizAnswer(0); // 上半分なら選択肢1
      } else {
        this.selectQuizAnswer(1); // 下半分なら選択肢2
      }
    }
  }
  
  handleKeyDown(e) {
    if (!this.gameRunning) return;
    
    // クイズが表示中の場合、1キー/2キーで回答
    if (this.quizSystem.active && !this.quizSystem.showResult) {
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        this.selectQuizAnswer(0);
        e.preventDefault();
        return;
      } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
        this.selectQuizAnswer(1);
        e.preventDefault();
        return;
      }
    }
    
    switch(e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.keys.left = true;
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keys.right = true;
        e.preventDefault();
        break;
    }
  }
  
  handleKeyUp(e) {
    switch(e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.keys.left = false;
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keys.right = false;
        e.preventDefault();
        break;
    }
  }
  
  updateSkewerPosition() {
    if (!this.gameRunning) return;
    
    // キーボード入力による串の移動
    if (this.keys.left) {
      this.skewerX -= this.skewerSpeed;
    }
    if (this.keys.right) {
      this.skewerX += this.skewerSpeed;
    }
    
    // 串の位置を画面内に制限
    const margin = 30;
    this.skewerX = Math.max(margin, Math.min(this.width - margin, this.skewerX));
    
    this.updateSkewerDangos();
  }
  
  updateSkewerDangos() {
    // 串に刺さった団子の位置も更新（上部配置を維持）
    this.skewerDangos.forEach((dango, index) => {
      dango.x = this.skewerX;
      dango.y = this.height - 170 - (index * 30);
    });
  }
  
  spawnDango() {
    // 5%の確率で兵糧丸を落とす
    if (Math.random() < 0.05) {
      this.spawnHyorogan();
      return;
    }
    
    // レインボー団子モード中は特殊団子を生成
    if (this.rainbowDango.active && Math.random() < 0.4) {
      this.spawnRainbowDangoItem();
      return;
    }
    
    const color = this.colors[Math.floor(Math.random() * this.colors.length)];
    const willTransform = Math.random() < 0.3; // 30%の確率でキャラクターに変身
    
    const dango = {
      x: Math.random() * (this.width - 60) + 30,
      y: -50,
      color: color,
      speed: this.currentSpeed, // 現在の速度を使用
      radius: 24,
      isDango: true,
      willTransform: willTransform,
      transformY: this.height - 300, // 串の300px上で変身
      type: 'dango'
    };
    this.fallingDangos.push(dango);
    
    // ランダムにクイズを表示（10%の確率で適度なテンポで出現）
    if (Math.random() < 0.1 && this.combo >= 3) {
      setTimeout(() => this.showQuiz(), 1500); // 1.5秒後に表示
    }
  }
  
  spawnRainbowDangoItem() {
    const rainbowDango = {
      x: Math.random() * (this.width - 60) + 30,
      y: -50,
      speed: this.currentSpeed * 0.8, // 少し遅めに落下
      radius: 28, // 少し大きく
      type: 'rainbow',
      rainbowHue: 0 // 虹色アニメーション用
    };
    this.fallingDangos.push(rainbowDango);
  }
  
  spawnHyorogan() {
    const hyorogan = {
      x: Math.random() * (this.width - 60) + 30,
      y: -50,
      speed: this.currentSpeed * 0.8, // 少し遅めに落下
      radius: 20,
      type: 'hyorogan'
    };
    this.fallingDangos.push(hyorogan);
  }
  
  drawDango(dango, x = null, y = null) {
    const drawX = x !== null ? x : dango.x;
    const drawY = y !== null ? y : dango.y;
    
    // 兵糧丸の場合
    if (dango.type === 'hyorogan') {
      this.drawHyorogan(drawX, drawY, dango.radius);
      return;
    }
    
    // レインボー団子の場合
    if (dango.type === 'rainbow') {
      this.drawRainbowDango(drawX, drawY, dango.radius, dango.rainbowHue);
      return;
    }
    
    // アニメーション用のスケール計算
    let scale = 1;
    if (dango.isAnimating && dango.bounceScale !== undefined) {
      scale = Math.max(0.1, dango.bounceScale); // 最小スケールを制限
    }
    
    if (dango.isDango) {
      // 団子の描画
      this.drawDangoImage(drawX, drawY, dango.color.id, dango.radius, scale);
    } else {
      // キャラクターの描画
      this.drawCharacterImage(drawX, drawY, dango.color.id, dango.radius);
    }
  }
  
  drawDangoImage(x, y, colorId, radius, scale = 1) {
    // 画像が読み込まれていない場合は従来の描画
    if (!this.imagesLoaded) {
      this.drawDangoShape(x, y, this.getColorByColorId(colorId), radius, scale);
      return;
    }
    
    // 画像キーを決定
    let imageKey = '';
    switch(colorId) {
      case 'white':
        imageKey = 'white_dango';
        break;
      case 'sakura':
        imageKey = 'pink_dango';
        break;
      case 'matcha':
        imageKey = 'green_dango';
        break;
    }
    
    const img = this.images[imageKey];
    if (img && img.complete) {
      const size = radius * 2.4 * scale; // 1.2倍大きく表示
      this.ctx.drawImage(img, x - size/2, y - size/2, size, size);
    } else {
      // 画像がない場合は従来の描画
      this.drawDangoShape(x, y, this.getColorByColorId(colorId), radius, scale);
    }
  }
  
  drawCharacterImage(x, y, colorId, radius) {
    // 画像が読み込まれていない場合は従来の描画
    if (!this.imagesLoaded) {
      this.drawCharacter(x, y, colorId, radius);
      return;
    }
    
    // 画像キーを決定
    let imageKey = '';
    switch(colorId) {
      case 'white':
        imageKey = 'riri_character';
        break;
      case 'sakura':
        imageKey = 'luna_character';
        break;
      case 'matcha':
        imageKey = 'yaama_character';
        break;
    }
    
    const img = this.images[imageKey];
    if (img && img.complete) {
      const size = radius * 2.4; // 1.2倍大きく表示
      this.ctx.drawImage(img, x - size/2, y - size/2, size, size);
    } else {
      // 画像がない場合は従来の描画
      this.drawCharacter(x, y, colorId, radius);
    }
  }
  
  getColorByColorId(colorId) {
    const colorObj = this.colors.find(c => c.id === colorId);
    return colorObj ? colorObj.color : '#ffffff';
  }
  
  drawDangoShape(x, y, color, radius, scale = 1) {
    // スケールを適用
    const scaledRadius = radius * scale;
    
    // 団子の影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.beginPath();
    this.ctx.arc(x + 2, y + 2, scaledRadius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 団子本体
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, scaledRadius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 団子の縁
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    
    // ハイライト
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 6 * scale, y - 8 * scale, 8 * scale, 6 * scale, 0, 0, Math.PI * 2);
    this.ctx.fill();
  }
  
  drawCharacter(x, y, colorId, radius) {
    // 影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.beginPath();
    this.ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    switch(colorId) {
      case 'sakura': // ピンク → うさぎ
        this.drawRabbit(x, y, radius);
        break;
      case 'matcha': // 緑 → 鬼
        this.drawOni(x, y, radius);
        break;
      case 'white': // 白 → パンダ
        this.drawPanda(x, y, radius);
        break;
    }
  }
  
  drawRabbit(x, y, radius) {
    // うさぎの体（ピンク）
    this.ctx.fillStyle = '#FFB6C1';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 縁取り
    this.ctx.strokeStyle = '#FF69B4';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    // 耳
    this.ctx.fillStyle = '#FFB6C1';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 10, y - 20, 6, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(x + 10, y - 20, 6, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 耳の中
    this.ctx.fillStyle = '#FF91A4';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 10, y - 18, 3, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(x + 10, y - 18, 3, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x - 8, y - 5, 3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 8, y - 5, 3, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 鼻
    this.ctx.fillStyle = '#FF69B4';
    this.ctx.beginPath();
    this.ctx.arc(x, y + 2, 2, 0, Math.PI * 2);
    this.ctx.fill();
  }
  
  drawOni(x, y, radius) {
    // 鬼の体（緑）
    this.ctx.fillStyle = '#90EE90';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 縁取り
    this.ctx.strokeStyle = '#228B22';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    // 角
    this.ctx.fillStyle = '#FFD700';
    this.ctx.beginPath();
    this.ctx.moveTo(x - 8, y - 20);
    this.ctx.lineTo(x - 12, y - 30);
    this.ctx.lineTo(x - 4, y - 25);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(x + 8, y - 20);
    this.ctx.lineTo(x + 12, y - 30);
    this.ctx.lineTo(x + 4, y - 25);
    this.ctx.fill();
    
    // 目（怒った目）
    this.ctx.fillStyle = '#FF0000';
    this.ctx.beginPath();
    this.ctx.arc(x - 8, y - 5, 3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 8, y - 5, 3, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 眉毛（怒り）
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 12, y - 10);
    this.ctx.lineTo(x - 4, y - 8);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(x + 12, y - 10);
    this.ctx.lineTo(x + 4, y - 8);
    this.ctx.stroke();
    
    // 口（牙）
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.moveTo(x - 3, y + 8);
    this.ctx.lineTo(x - 1, y + 15);
    this.ctx.lineTo(x + 1, y + 15);
    this.ctx.lineTo(x + 3, y + 8);
    this.ctx.fill();
  }
  
  drawPanda(x, y, radius) {
    // パンダの体（白）
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 縁取り
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    // 耳（黒）
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x - 15, y - 15, 8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 15, y - 15, 8, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目の周り（黒）
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x - 8, y - 3, 6, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 8, y - 3, 6, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目（白）
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(x - 8, y - 3, 3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 8, y - 3, 3, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目の中（黒）
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x - 8, y - 3, 1, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 8, y - 3, 1, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 鼻
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x, y + 3, 2, 0, Math.PI * 2);
    this.ctx.fill();
  }
  
  drawHyorogan(x, y, radius) {
    // 画像が読み込まれている場合は画像を使用
    if (this.imagesLoaded && this.images['hyorogan'] && this.images['hyorogan'].complete) {
      const size = radius * 2.4; // 1.2倍大きく表示
      this.ctx.drawImage(this.images['hyorogan'], x - size/2, y - size/2, size, size);
      return;
    }
    
    // 画像がない場合は従来の描画
    // まっくろくろすけの影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // まっくろくろすけの本体（真っ黒）
    this.ctx.fillStyle = '#1C1C1C';
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 毛玉のような質感を表現する細かい線
    this.ctx.strokeStyle = '#333333';
    this.ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI * 2) / 12;
      const startX = x + Math.cos(angle) * (radius * 0.7);
      const startY = y + Math.sin(angle) * (radius * 0.7);
      const endX = x + Math.cos(angle) * (radius * 0.9);
      const endY = y + Math.sin(angle) * (radius * 0.9);
      this.ctx.beginPath();
      this.ctx.moveTo(startX, startY);
      this.ctx.lineTo(endX, endY);
      this.ctx.stroke();
    }
    
    // 大きな白い目を二つ
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.arc(x - 6, y - 2, 6, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 6, y - 2, 6, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目の瞳（小さな黒い点）
    this.ctx.fillStyle = '#000000';
    this.ctx.beginPath();
    this.ctx.arc(x - 6, y - 2, 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 6, y - 2, 2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 目のハイライト
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.arc(x - 7, y - 3, 1, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(x + 5, y - 3, 1, 0, Math.PI * 2);
    this.ctx.fill();
  }
  
  drawRainbowDango(x, y, radius, hue) {
    // 虹色の団子
    const rainbowColor = `hsl(${hue}, 80%, 60%)`;
    
    // 影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.beginPath();
    this.ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 虹色のグラデーション
    const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `hsl(${hue}, 80%, 80%)`);
    gradient.addColorStop(0.7, `hsl(${hue}, 80%, 60%)`);
    gradient.addColorStop(1, `hsl(${hue}, 80%, 40%)`);
    
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    // キラキラの縁取り
    this.ctx.strokeStyle = `hsl(${(hue + 180) % 360}, 80%, 70%)`;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    
    // レインボーハイライト
    this.ctx.fillStyle = `hsla(${(hue + 120) % 360}, 80%, 80%, 0.6)`;
    this.ctx.beginPath();
    this.ctx.ellipse(x - 6, y - 8, 8, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // 周りにキラキラ
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      const sparkleX = x + Math.cos(angle) * (radius + 10);
      const sparkleY = y + Math.sin(angle) * (radius + 10);
      
      this.ctx.fillStyle = `hsla(${(hue + i * 60) % 360}, 80%, 70%, 0.8)`;
      this.ctx.beginPath();
      this.ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
  
  drawSkewer() {
    // 串の棒
    this.ctx.fillStyle = '#D2691E';
    this.ctx.fillRect(this.skewerX - 8, this.height - 240, 16, 180);
    
    // 串の持ち手
    this.ctx.fillStyle = '#8B4513';
    this.ctx.fillRect(this.skewerX - 10, this.height - 65, 20, 10);
    
    // 串に刺さった団子を描画（上部から順番に）
    this.skewerDangos.forEach((dango, index) => {
      // 3つ目の団子が串の先端（上）、1つ目が串の中程になるよう配置
      const y = this.height - 170 - (index * 30); // 団子一つ分下げて調整
      
      // レインボー団子の場合は特殊描画
      if (dango.isRainbow) {
        this.drawRainbowDango(this.skewerX, y, dango.radius, (this.gameTime * 10) % 360);
      } else {
        this.drawDango(dango, this.skewerX, y);
      }
    });
  }
  
  drawUI() {
    // 可愛いUI背景
    this.drawUIBackground();
    
    // スコア（アニメーション付き）
    this.drawAnimatedScore();
    
    // コンボ（フィーバー中は色を変更）
    const comboColor = this.feverMode.active ? '#FFD700' : '#FF6B6B';
    const comboShadow = this.feverMode.active ? '#FFA500' : '#FFE4E1';
    this.drawCuteText('コンボ', this.combo, 25, 75, comboColor, comboShadow, 24);
    
    // ミス
    this.drawCuteText('ミス', `${this.miss}/${this.maxMiss}`, 25, 115, '#4ECDC4', '#E0FFFF', 22);
    
    // フィーバーモード表示
    if (this.feverMode.active) {
      const remaining = Math.ceil((this.feverMode.duration - this.feverMode.timer) / 60);
      this.drawCuteText('フィーバー', `${remaining}秒`, 25, 155, '#FF1493', '#FFB6C1', 20);
      
      // 点滅エフェクト
      if (Math.floor(this.gameTime / 10) % 2 === 0) {
        this.ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        this.ctx.fillRect(0, 0, this.width, this.height);
      }
    }
  }
  
  drawUIBackground() {
    // 可愛い角丸背景
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    this.ctx.strokeStyle = '#FFB6C1';
    this.ctx.lineWidth = 3;
    
    // スコアの桁数に応じて幅を動的に調整
    const scoreText = `スコア: ${this.score}`;
    this.ctx.font = 'bold 28px Comic Sans MS';
    const scoreWidth = this.ctx.measureText(scoreText).width;
    const minWidth = Math.max(180, scoreWidth + 40); // 最低180px、必要に応じて拡張
    
    // 角丸四角形を描画（フィーバー中は高さを拡張）
    const x = 10;
    const y = 10;
    const width = minWidth;
    const height = this.feverMode.active ? 160 : 120;
    const radius = 15;
    
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.quadraticCurveTo(x, y, x + radius, y);
    this.ctx.closePath();
    
    this.ctx.fill();
    this.ctx.stroke();
    
    // キラキラ装飾
    this.drawUISparkles();
  }
  
  drawUISparkles() {
    const sparkles = [
      {x: 170, y: 25, size: 3},
      {x: 160, y: 45, size: 2},
      {x: 175, y: 65, size: 2.5},
      {x: 165, y: 85, size: 2},
      {x: 180, y: 105, size: 3}
    ];
    
    sparkles.forEach(sparkle => {
      const time = this.gameTime * 0.1;
      const twinkle = Math.sin(time + sparkle.x * 0.1) * 0.5 + 0.5;
      
      this.ctx.fillStyle = `rgba(255, 215, 0, ${twinkle})`;
      this.ctx.beginPath();
      this.ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 十字の光
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${twinkle * 0.8})`;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(sparkle.x - sparkle.size * 2, sparkle.y);
      this.ctx.lineTo(sparkle.x + sparkle.size * 2, sparkle.y);
      this.ctx.moveTo(sparkle.x, sparkle.y - sparkle.size * 2);
      this.ctx.lineTo(sparkle.x, sparkle.y + sparkle.size * 2);
      this.ctx.stroke();
    });
  }
  
  drawCuteText(label, value, x, y, mainColor, shadowColor, fontSize) {
    // 影（複数層で立体感）
    this.ctx.font = `bold ${fontSize}px Comic Sans MS`;
    
    // 一番濃い影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillText(`${label}: ${value}`, x + 3, y + 3);
    
    // 中間の影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.fillText(`${label}: ${value}`, x + 2, y + 2);
    
    // 薄い影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillText(`${label}: ${value}`, x + 1, y + 1);
    
    // カラフルな縁取り
    this.ctx.strokeStyle = shadowColor;
    this.ctx.lineWidth = 4;
    this.ctx.strokeText(`${label}: ${value}`, x, y);
    
    // 白い縁取り（内側）
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeText(`${label}: ${value}`, x, y);
    
    // メインテキスト
    this.ctx.fillStyle = mainColor;
    this.ctx.fillText(`${label}: ${value}`, x, y);
    
    // ハイライト効果
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.fillText(`${label}`, x, y - 2);
  }
  
  drawAnimatedScore() {
    // バウンスアニメーションの計算
    let bounceScale = 1;
    if (this.scoreAnimations.bounce > 0) {
      const bounceIntensity = this.scoreAnimations.bounce / 30;
      bounceScale = 1 + Math.sin(bounceIntensity * Math.PI * 6) * bounceIntensity * 0.3;
    }
    
    // グローエフェクトの計算
    let glowIntensity = 0;
    if (this.scoreAnimations.glow > 0) {
      glowIntensity = this.scoreAnimations.glow / 60;
    }
    
    // フォントサイズをスケールに応じて調整
    const fontSize = Math.round(28 * bounceScale);
    
    // 影（複数層で立体感）
    this.ctx.font = `bold ${fontSize}px Comic Sans MS`;
    
    // グロー効果（光る輪郭）
    if (glowIntensity > 0) {
      for (let i = 1; i <= 3; i++) {
        this.ctx.strokeStyle = `rgba(255, 105, 180, ${glowIntensity * 0.3 * (4 - i)})`;
        this.ctx.lineWidth = i * 3;
        this.ctx.strokeText(`スコア: ${this.score}`, 25, 35);
      }
    }
    
    // 一番濃い影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillText(`スコア: ${this.score}`, 25 + 3, 35 + 3);
    
    // 中間の影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.fillText(`スコア: ${this.score}`, 25 + 2, 35 + 2);
    
    // 薄い影
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillText(`スコア: ${this.score}`, 25 + 1, 35 + 1);
    
    // カラフルな縁取り（グロー中はより明るく）
    const shadowColor = glowIntensity > 0 ? `rgba(255, 192, 203, ${1 + glowIntensity})` : '#FFCCCB';
    this.ctx.strokeStyle = shadowColor;
    this.ctx.lineWidth = 4;
    this.ctx.strokeText(`スコア: ${this.score}`, 25, 35);
    
    // 白い縁取り（内側）
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeText(`スコア: ${this.score}`, 25, 35);
    
    // メインテキスト（グロー中はより鮮やかに）
    const mainColor = glowIntensity > 0 ? 
      `rgba(255, 20, 147, ${1 + glowIntensity * 0.5})` : '#FF69B4';
    this.ctx.fillStyle = mainColor;
    this.ctx.fillText(`スコア: ${this.score}`, 25, 35);
    
    // ハイライト効果
    this.ctx.fillStyle = `rgba(255, 255, 255, ${0.6 + glowIntensity * 0.4})`;
    this.ctx.fillText(`スコア`, 25, 35 - 2);
    
    // 花火エフェクト（大きなポイント獲得時）
    if (this.scoreAnimations.bounce > 25) {
      this.drawScoreFireworks();
    }
  }
  
  drawScoreFireworks() {
    const centerX = 100;
    const centerY = 35;
    
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI * 2) / 8;
      const distance = 30 + Math.random() * 20;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      
      // 星の形の花火
      this.ctx.fillStyle = `hsla(${i * 45}, 80%, 70%, 0.8)`;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 線の花火
      this.ctx.strokeStyle = `hsla(${i * 45}, 80%, 70%, 0.6)`;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(centerX, centerY);
      this.ctx.lineTo(x, y);
      this.ctx.stroke();
    }
  }
  
  drawPointEffects() {
    this.pointEffects.forEach((effect, index) => {
      const lifeRatio = effect.life / effect.maxLife;
      
      // フェーズに応じた透明度設定
      let alpha = lifeRatio;
      if (effect.phase === 'rising') {
        alpha = Math.min(1, (1 - lifeRatio) * 3); // 登場時は徐々に濃く
      } else if (effect.phase === 'floating') {
        alpha = 1; // 浮遊時は完全に見える
      } else {
        alpha = lifeRatio / 0.3; // 消失時は徐々に薄く
      }
      
      // 回転を適用して描画
      this.ctx.save();
      this.ctx.translate(effect.x, effect.y);
      this.ctx.rotate(effect.rotation);
      this.ctx.scale(effect.scale, effect.scale);
      
      // ポイント数に応じて色を変更
      let color = '#FFD700';
      let shadowColor = '#FFA500';
      if (effect.points >= 100) {
        color = '#FF69B4';
        shadowColor = '#FF1493';
      }
      if (effect.points >= 200) {
        color = '#FF4757';
        shadowColor = '#FF0000';
      }
      
      // 適度な影効果
      const shadowAlpha = alpha * 0.5;
      this.ctx.font = 'bold 28px Comic Sans MS';
      this.ctx.textAlign = 'center';
      
      // 3層の影でより立体感
      this.ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha * 0.8})`;
      this.ctx.fillText(`+${effect.points}`, 4, 4);
      this.ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha * 0.5})`;
      this.ctx.fillText(`+${effect.points}`, 2, 2);
      this.ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha * 0.3})`;
      this.ctx.fillText(`+${effect.points}`, 1, 1);
      
      // より太いアウトライン
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      this.ctx.lineWidth = 8;
      this.ctx.strokeText(`+${effect.points}`, 0, 0);
      
      // カラフルなアウトライン（内側）
      this.ctx.strokeStyle = `rgba(${parseInt(shadowColor.slice(1, 3), 16)}, ${parseInt(shadowColor.slice(3, 5), 16)}, ${parseInt(shadowColor.slice(5, 7), 16)}, ${alpha})`;
      this.ctx.lineWidth = 3;
      this.ctx.strokeText(`+${effect.points}`, 0, 0);
      
      // メインテキスト
      this.ctx.fillStyle = `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, ${alpha})`;
      this.ctx.fillText(`+${effect.points}`, 0, 0);
      
      // フェーズに応じたエフェクト
      if (effect.phase === 'floating') {
        // 浮遊時は周りにゆらゆらするキラキラ
        for (let i = 0; i < 6; i++) {
          const sparkleAngle = i * Math.PI * 0.33 + Date.now() * 0.003;
          const sparkleDistance = 25 + Math.sin(Date.now() * 0.005 + i) * 8;
          const sparkleX = Math.cos(sparkleAngle) * sparkleDistance;
          const sparkleY = Math.sin(sparkleAngle) * sparkleDistance;
          
          this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
          this.ctx.beginPath();
          this.ctx.arc(sparkleX, sparkleY, 3, 0, Math.PI * 2);
          this.ctx.fill();
          
          // 十字の光
          this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
          this.ctx.lineWidth = 2;
          this.ctx.beginPath();
          this.ctx.moveTo(sparkleX - 5, sparkleY);
          this.ctx.lineTo(sparkleX + 5, sparkleY);
          this.ctx.moveTo(sparkleX, sparkleY - 5);
          this.ctx.lineTo(sparkleX, sparkleY + 5);
          this.ctx.stroke();
        }
      }
      
      this.ctx.restore();
    });
    
    this.ctx.textAlign = 'left';
  }
  
  drawMessages() {
    this.messages.forEach((message, index) => {
      this.ctx.font = `bold ${message.size}px Comic Sans MS`;
      this.ctx.fillStyle = message.color;
      this.ctx.strokeStyle = message.stroke || '#000000';
      this.ctx.lineWidth = 4;
      this.ctx.textAlign = 'center';
      this.ctx.globalAlpha = message.alpha;
      
      // 改行文字を処理して複数行表示
      const lines = message.text.split('\\n');
      const lineHeight = message.size + 5;
      const startY = message.y - ((lines.length - 1) * lineHeight / 2);
      
      lines.forEach((line, lineIndex) => {
        const y = startY + (lineIndex * lineHeight);
        this.ctx.strokeText(line, this.width/2, y);
        this.ctx.fillText(line, this.width/2, y);
      });
      
      message.y -= 0.8; // 少し速く上昇
      message.alpha -= 0.012; // 少し速く消える
      
      if (message.alpha <= 0) {
        this.messages.splice(index, 1);
      }
    });
    this.ctx.globalAlpha = 1;
    this.ctx.textAlign = 'left';
  }
  
  drawCastleProgress() {
    // プログレスバーの位置と大きさ
    const barX = this.width/2 - 120;
    const barY = this.height - 80;
    const barWidth = 240;
    const barHeight = 12;
    
    // 現在のレベルの必要経験値を取得
    const currentLevelExp = this.castleLevelRequirements[this.castleLevel - 1] || 0;
    const nextLevelExp = this.castleLevelRequirements[this.castleLevel] || this.castleLevelRequirements[this.castleLevelRequirements.length - 1];
    
    // プログレスの計算
    const progress = this.castleLevel >= 5 ? 1 : (this.castleExp - currentLevelExp) / (nextLevelExp - currentLevelExp);
    
    // プログレスバーの背景
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // プログレスバーの枠
    this.ctx.strokeStyle = '#8B4513';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    // プログレスバーの進捗
    this.ctx.fillStyle = this.castleLevel >= 5 ? '#FFD700' : '#4ECDC4';
    this.ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * progress, barHeight - 4);
    
    // レベル表示
    this.ctx.font = 'bold 14px Comic Sans MS';
    this.ctx.fillStyle = '#2E4057';
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.textAlign = 'center';
    
    const levelText = this.castleLevel >= 5 ? '城レベル MAX' : `城レベル ${this.castleLevel}`;
    this.ctx.strokeText(levelText, this.width/2, barY - 5);
    this.ctx.fillText(levelText, this.width/2, barY - 5);
    
    // 経験値表示
    if (this.castleLevel < 5) {
      this.ctx.font = 'bold 12px Comic Sans MS';
      this.ctx.fillStyle = '#666666';
      const expText = `${this.castleExp - currentLevelExp}/${nextLevelExp - currentLevelExp}`;
      this.ctx.strokeText(expText, this.width/2, barY + 25);
      this.ctx.fillText(expText, this.width/2, barY + 25);
    }
    
    this.ctx.textAlign = 'left';
  }
  
  drawFlyingDangos() {
    this.flyingDangos.forEach(flyingDango => {
      // 遅延時間が経過していない場合はスキップ
      if (flyingDango.delay > 0) {
        return;
      }
      
      // specialタイプの団子の処理
      if (flyingDango.type === 'special') {
        if (flyingDango.useNormalSystem) {
          // 通常のflyingDangoシステムを使用（処理は下で継続）
          flyingDango.timer = (flyingDango.timer || 0) + 1;
        } else {
          // 旧システム（下で処理されるので削除予定）
          this.drawSpecialFlyingDango(flyingDango);
          return;
        }
      }
      
      // イージング関数（加速して減速）
      const easeInOutCubic = (t) => {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      };
      
      const progress = Math.min(flyingDango.progress, 1);
      const easedProgress = easeInOutCubic(progress);
      
      // 現在位置を計算（放物線を描くように）
      const currentX = flyingDango.startX + (flyingDango.targetX - flyingDango.startX) * easedProgress;
      // 特別な三色団子はより高い弧を描く
      const arcHeight = (flyingDango.type === 'special' && flyingDango.useNormalSystem) ? 120 : 80;
      const currentY = flyingDango.startY + (flyingDango.targetY - flyingDango.startY) * easedProgress 
                      - Math.sin(easedProgress * Math.PI) * arcHeight;
      
      // 透明度を計算（目的地に近づくと薄くなる）
      const alpha = progress >= 1 ? Math.max(0, 1 - (flyingDango.progress - 1) * 5) : 1;
      
      // 透明度を適用して描画
      this.ctx.globalAlpha = alpha;
      
      // スケールも変化させる（小さくなる）
      const scale = 1 - progress * 0.3;
      const originalRadius = flyingDango.radius;
      flyingDango.radius = originalRadius * scale;
      
      // 特別な三色団子の場合はかわいい描画を使用
      if (flyingDango.type === 'special' && flyingDango.useNormalSystem) {
        flyingDango.x = currentX;
        flyingDango.y = currentY;
        this.drawCuteDango(flyingDango);
      } else {
        this.drawDango(flyingDango, currentX, currentY);
      }
      
      // 半径を元に戻す
      flyingDango.radius = originalRadius;
      
      // 透明度をリセット
      this.ctx.globalAlpha = 1;
    });
  }
  
  drawSpecialFlyingDango(flyingDango) {
    // 通常の flyingDango システムを使用する場合の処理
    if (flyingDango.useNormalSystem) {
      return this.drawCuteDango(flyingDango);
    }
    
    // 旧システム（削除予定）
    flyingDango.timer++;
    if (flyingDango.timer >= flyingDango.maxTimer) {
      return;
    }
    
    const progress = flyingDango.timer / flyingDango.maxTimer;
    const alpha = 1 - progress;
    
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.drawCuteDango(flyingDango);
    this.ctx.restore();
  }
  
  drawCuteDango(flyingDango) {
    // かわいい三色団子の描画
    this.ctx.save();
    this.ctx.translate(flyingDango.x, flyingDango.y);
    
    // キラキラエフェクト（団子の周りに）
    if (flyingDango.sparkles) {
      flyingDango.sparkles.forEach(sparkle => {
        sparkle.rotation += 0.1;
        this.ctx.save();
        this.ctx.translate(sparkle.x, sparkle.y);
        this.ctx.rotate(sparkle.rotation);
        this.ctx.globalAlpha = sparkle.alpha * Math.sin((flyingDango.timer || 0) * 0.15);
        
        // 星形のキラキラ
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2;
          const x = Math.cos(angle) * sparkle.size;
          const y = Math.sin(angle) * sparkle.size;
          if (i === 0) this.ctx.moveTo(x, y);
          else this.ctx.lineTo(x, y);
          
          const innerAngle = ((i + 0.5) / 5) * Math.PI * 2;
          const innerX = Math.cos(innerAngle) * sparkle.size * 0.4;
          const innerY = Math.sin(innerAngle) * sparkle.size * 0.4;
          this.ctx.lineTo(innerX, innerY);
        }
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
      });
    }
    
    // ゆっくりとした回転アニメーション
    if (flyingDango.rotation !== undefined) {
      flyingDango.rotation += (flyingDango.rotationSpeed || 0.02);
      this.ctx.rotate(flyingDango.rotation);
    }
    
    const baseScale = flyingDango.scale || 1;
    const pulseScale = 1 + Math.sin((flyingDango.timer || 0) * 0.2) * 0.1;
    this.ctx.scale(baseScale * pulseScale, baseScale * pulseScale);
    
    // 串を最初に描画（団子の後ろに隠れるように）
    const dangoSize = 14;
    const dangoSpacing = 20;
    
    // 串の本体（団子の間から見える部分のみ）
    this.ctx.strokeStyle = '#CD853F';
    this.ctx.lineWidth = 3;
    this.ctx.lineCap = 'round';
    
    // 上の串（一番上の団子の上）
    this.ctx.beginPath();
    this.ctx.moveTo(0, -dangoSpacing - dangoSize - 5);
    this.ctx.lineTo(0, -dangoSpacing - dangoSize + 5);
    this.ctx.stroke();
    
    // 団子間の串（上と真ん中の間）
    this.ctx.beginPath();
    this.ctx.moveTo(0, -dangoSpacing + dangoSize + 2);
    this.ctx.lineTo(0, -dangoSize - 2);
    this.ctx.stroke();
    
    // 団子間的串（真ん中と下の間）
    this.ctx.beginPath();
    this.ctx.moveTo(0, dangoSize + 2);
    this.ctx.lineTo(0, dangoSpacing - dangoSize - 2);
    this.ctx.stroke();
    
    // 下の串（一番下の団子の下）
    this.ctx.beginPath();
    this.ctx.moveTo(0, dangoSpacing + dangoSize + 2);
    this.ctx.lineTo(0, dangoSpacing + dangoSize + 15);
    this.ctx.stroke();
    
    // 串の先端
    this.ctx.fillStyle = '#8B4513';
    this.ctx.beginPath();
    this.ctx.arc(0, -dangoSpacing - dangoSize - 5, 1.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(0, dangoSpacing + dangoSize + 15, 1.5, 0, Math.PI * 2);
    this.ctx.fill();
    
    // かわいい三色団子を描画（串の上に重ねる）
    const colors = ['#FFB6C1', '#FFFFFF', '#90EE90']; // ピンク、白、緑
    
    for (let i = 0; i < 3; i++) {
      const y = (i - 1) * dangoSpacing;
      
      // 影（ふんわり）
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      this.ctx.beginPath();
      this.ctx.arc(1.5, y + 1.5, dangoSize * 1.1, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 団子の外側（少し濃い色でボーダー効果）
      const borderColors = ['#FF8FA3', '#F0F0F0', '#7FDD7F'];
      this.ctx.fillStyle = borderColors[i];
      this.ctx.beginPath();
      this.ctx.arc(0, y, dangoSize + 1, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 団子本体
      this.ctx.fillStyle = colors[i];
      this.ctx.beginPath();
      this.ctx.arc(0, y, dangoSize, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 大きなハイライト（ぷにっと感）
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      this.ctx.beginPath();
      this.ctx.arc(-4, y - 4, dangoSize * 0.4, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 小さなハイライト
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      this.ctx.beginPath();
      this.ctx.arc(-2, y - 2, dangoSize * 0.15, 0, Math.PI * 2);
      this.ctx.fill();
      
      // チークや模様（かわいさアップ）
      if (i === 0) { // ピンクの団子にチーク
        this.ctx.fillStyle = 'rgba(255, 182, 193, 0.6)';
        this.ctx.beginPath();
        this.ctx.arc(-6, y + 2, dangoSize * 0.2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(6, y + 2, dangoSize * 0.2, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
    
    this.ctx.restore();
  }
  
  addMessage(text, color = '#FFD700', size = 28) {
    // 古いメッセージを削除して重複を防ぐ
    this.messages = this.messages.filter(msg => msg.alpha < 0.8);
    
    // Y位置を少しランダムにして重複を避ける
    const baseY = this.height/2 - 80;
    const randomOffset = (Math.random() - 0.5) * 40;
    
    this.messages.push({
      text: text,
      color: color,
      size: size,
      y: baseY + randomOffset,
      alpha: 1,
      stroke: '#000000'
    });
  }
  
  checkCollision() {
    this.fallingDangos.forEach((dango, index) => {
      const distance = Math.sqrt(
        Math.pow(dango.x - this.skewerX, 2) + 
        Math.pow(dango.y - (this.height - 150), 2)
      );
      
      if (distance < 40) {
        this.hitDango(dango, index);
      }
    });
  }
  
  hitDango(dango, index) {
    // 落下中の団子を削除
    this.fallingDangos.splice(index, 1);
    
    // 兵糧丸の場合
    if (dango.type === 'hyorogan') {
      if (this.miss > 0) {
        this.miss -= 1;
        this.addMessage('兵糧丸GET！\\nミス回復', '#FFD700', 28);
        console.log('兵糧丸ゲット！ミス数:', this.miss);
      } else {
        this.addMessage('兵糧丸GET！\\n(効果なし)', '#FFD700', 24);
      }
      return;
    }
    
    // レインボー団子の場合（どの色でも受け入れる）
    if (dango.type === 'rainbow') {
      // 現在不足している色として扱う
      const neededColors = this.colors.filter(color => !this.taken.includes(color.id));
      if (neededColors.length > 0) {
        const assignedColor = neededColors[0];
        this.taken.push(assignedColor.id);
        
        // レインボー団子用の特殊演出
        const rainbowDango = {
          ...dango,
          color: assignedColor,
          isDango: true,
          bounceTime: 0,
          bounceAmplitude: 0.5,
          bounceFrequency: 0.4,
          isAnimating: true,
          animationDuration: 60,
          isRainbow: true // レインボー効果を維持
        };
        this.skewerDangos.push(rainbowDango);
        
        this.addMessage(`レインボー団子！\\n${assignedColor.name}として追加！`, '#FF69B4', 32);
        console.log('レインボー団子が', assignedColor.name, 'として刺さった！');
        
        // 3色揃ったかチェック
        if (this.taken.length === 3) {
          setTimeout(() => this.doSuccess(), 300);
        }
      } else {
        // 既に3色揃っている場合はボーナスポイント
        this.addScore(100, this.skewerX, this.height - 150);
        this.addMessage('レインボーボーナス！\\n+100ポイント', '#FFD700', 32);
      }
      return;
    }
    
    // キャラクターに変身している場合は失敗
    if (!dango.isDango) {
      console.log('キャラクターに当たった！失敗', dango.color.id);
      
      // キャラクターごとのメッセージ
      let message = '';
      switch(dango.color.id) {
        case 'white':
          message = 'リーリーだよ！';
          break;
        case 'matcha':
          message = 'ヤーマだよ！';
          break;
        case 'sakura':
          message = 'ルナだよ！';
          break;
        default:
          message = 'キャラクターはダメ！';
      }
      
      console.log('表示するメッセージ:', message);
      this.addMessage(message, '#FF4757', 32);
      this.doMissWithoutMessage(); // メッセージなしのミス処理
      return;
    }
    
    // 同色チェック
    if (this.taken.includes(dango.color.id)) {
      this.doMiss();
      return;
    }
    
    // 新しい色を追加（団子の場合のみ）
    this.taken.push(dango.color.id);
    
    // 団子にアニメーション情報を追加
    dango.bounceTime = 0; // アニメーション時間
    dango.bounceAmplitude = 0.4; // バウンス振幅
    dango.bounceFrequency = 0.3; // バウンス周波数
    dango.isAnimating = true; // アニメーション中フラグ
    dango.animationDuration = 60; // アニメーション持続時間（フレーム数）
    
    this.skewerDangos.push(dango);
    
    console.log('団子が刺さった！', dango.color.name, '現在の数:', this.taken.length);
    
    // 3色揃ったかチェック
    if (this.taken.length === 3) {
      setTimeout(() => this.doSuccess(), 300);
    }
  }
  
  doSuccess() {
    this.combo += 1;
    let points = 30 * this.combo;
    
    // フィーバーモード中は得点2倍
    if (this.feverMode.active) {
      points *= this.feverMode.multiplier;
    }
    
    // コンボ連鎖システムのチェック
    this.checkComboEffects();
    
    // 串の団子をゲージに飛ばすアニメーション開始
    this.startFlyingAnimation(points);
    
    // 城の光エフェクトを開始
    this.castleGlowEffect = 30; // 30フレーム光る
    
    // メッセージにフィーバー表示を追加
    const feverText = this.feverMode.active ? ' (FEVER!)' : '';
    this.addMessage(`三色団子完成！\\n+${points}ポイント${feverText}`);
    
    // 適度な頻度でクイズを表示（5コンボごと、またはスコア節目）
    if (this.combo % 5 === 0 && this.combo >= 5) {
      setTimeout(() => this.showQuiz(), 1000); // 1秒後に表示
    }
    
    // スコア節目でクイズを表示（より頻繁に）
    const scoreThresholds = [300, 600, 1000, 1500, 2000, 3000, 4000, 5000];
    if (scoreThresholds.some(threshold => 
      this.score >= threshold && this.score - points < threshold)) {
      setTimeout(() => this.showQuiz(), 1200); // 1.2秒後に表示
    }
    
    console.log('成功！スコア:', this.score, 'コンボ:', this.combo);
  }
  
  checkComboEffects() {
    switch(this.combo) {
      case 3:
        // 3コンボ: フィーバータイム突入
        this.startFeverMode();
        this.addMessage('3コンボ！\\nフィーバータイム！', '#FFD700', 36);
        break;
      case 5:
        // 5コンボ: 全画面ゴールド効果
        this.startGoldenEffect();
        this.addMessage('5コンボ！\\nゴールデン！', '#FFD700', 40);
        break;
      case 10:
        // 10コンボ: レインボー団子出現
        this.startRainbowDango();
        this.addMessage('10コンボ！\\nレインボー団子！', '#FF69B4', 44);
        break;
      case 15:
        // 15コンボ: 城が一気にレベルアップ
        if (this.castleLevel < 5) {
          this.castleLevel += 1;
          this.castleGlowEffect = 120; // より長く光る
          this.addMessage('15コンボ！\\n城レベル大幅UP！', '#FF4757', 48);
          if (this.imagesLoaded && this.images['eating_character'] && this.images['eating_character'].complete) {
            this.startCutinEffect();
          }
        } else {
          this.addMessage('15コンボ！\\n究極コンボ！', '#FF4757', 48);
        }
        break;
    }
  }
  
  startFeverMode() {
    this.feverMode = {
      active: true,
      timer: 0,
      duration: 600, // 10秒間
      multiplier: 2
    };
  }
  
  startGoldenEffect() {
    this.goldenEffect = {
      active: true,
      timer: 0,
      duration: 300 // 5秒間
    };
  }
  
  startRainbowDango() {
    this.rainbowDango = {
      active: true,
      timer: 0,
      duration: 450 // 7.5秒間
    };
  }
  
  startFlyingAnimation(points) {
    // 串の団子を一つずつゲージに飛ばす
    this.skewerDangos.forEach((dango, index) => {
      const flyingDango = {
        ...dango,
        startX: this.skewerX,
        startY: this.height - 170 - (index * 30),
        targetX: 150, // スコア表示の近く
        targetY: 30,
        progress: 0,
        delay: index * 200, // 200ms間隔で順番に飛ぶ
        pointsPerDango: points / 3, // 3個の団子で点数を分割
        hasAddedScore: false
      };
      this.flyingDangos.push(flyingDango);
    });
    
    // 串をリセット
    this.taken = [];
    this.skewerDangos = [];
  }
  
  doMiss() {
    // フィーバー中はミスしてもカウントしない
    if (!this.feverMode.active) {
      this.miss += 1;
      this.combo = 0;
      console.log('ミス！現在のミス数:', this.miss, '/', this.maxMiss);
      this.addMessage('あっ！同じ色が...', '#FF4757', 24);
    } else {
      // フィーバー中は特別メッセージ
      console.log('フィーバー中のミス（ノーダメージ）');
      this.addMessage('フィーバー中はノーダメージ！', '#FFD700', 24);
    }
    
    // 串をリセット（フィーバー中でもリセットはする）
    this.taken = [];
    this.skewerDangos = [];
    
    // 3回ミスでゲームオーバー（フィーバー中は適用されない）
    if (this.miss >= this.maxMiss) {
      console.log('3回ミス到達！ゲームオーバー！');
      this.gameOver();
    }
  }
  
  doMissWithoutMessage() {
    // フィーバー中はミスしてもカウントしない
    if (!this.feverMode.active) {
      this.miss += 1;
      this.combo = 0;
      console.log('ミス！現在のミス数:', this.miss, '/', this.maxMiss);
    } else {
      console.log('フィーバー中のミス（ノーダメージ）');
    }
    
    // メッセージは表示しない（既にキャラクター名を表示済み）
    
    // 串をリセット（フィーバー中でもリセットはする）
    this.taken = [];
    this.skewerDangos = [];
    
    // 3回ミスでゲームオーバー（フィーバー中は適用されない）
    if (this.miss >= this.maxMiss) {
      console.log('3回ミス到達！ゲームオーバー！');
      this.gameOver();
    }
  }
  
  gameOver() {
    this.gameRunning = false;
    console.log('ゲームオーバー処理開始');
    
    // ゲームオーバー画面を表示
    this.finalScore.textContent = `最終スコア: ${this.score}`;
    this.maxCombo.textContent = `最大コンボ: ${this.combo}`;
    this.gameOverScreen.style.display = 'flex';
  }
  
  restart() {
    console.log('ゲームリスタート');
    this.gameOverScreen.style.display = 'none';
    this.gameContainer.style.display = 'none';
    this.titleScreen.style.display = 'flex';
    this.reset();
  }
  
  updateSkewerDangoBounce() {
    this.skewerDangos.forEach(dango => {
      if (dango.isAnimating) {
        dango.bounceTime += 1;
        
        // 減衰振動の計算（ぽよんっとした弾力感）
        const dampingFactor = Math.exp(-dango.bounceTime * 0.08); // 減衰係数
        const oscillation = Math.sin(dango.bounceTime * dango.bounceFrequency) * dampingFactor;
        dango.bounceScale = 1.0 + (oscillation * dango.bounceAmplitude);
        
        // アニメーション終了判定
        if (dango.bounceTime >= dango.animationDuration || dampingFactor < 0.01) {
          dango.bounceScale = 1.0;
          dango.isAnimating = false;
        }
      }
    });
  }
  
  updateFlyingDangos() {
    this.flyingDangos.forEach((flyingDango, index) => {
      // 特別な団子の処理（旧システム）
      if (flyingDango.type === 'special' && !flyingDango.useNormalSystem) {
        if (flyingDango.timer >= flyingDango.maxTimer) {
          this.flyingDangos.splice(index, 1);
        }
        return;
      }
      
      // 遅延を考慮したアニメーション開始チェック
      flyingDango.delay -= 16; // 約60FPSを想定
      
      if (flyingDango.delay > 0) {
        return; // まだ遅延中
      }
      
      // アニメーション進行（特別な三色団子はよりゆっくり）
      const speed = (flyingDango.type === 'special' && flyingDango.useNormalSystem) ? 0.012 : 0.03;
      flyingDango.progress += speed;
      
      if (flyingDango.progress >= 1) {
        // 目的地に到達したらスコア加算と城の経験値追加
        if (!flyingDango.hasAddedScore) {
          const points = Math.round(flyingDango.pointsPerDango);
          this.addScore(points);
          this.addCastleExp(points);
          flyingDango.hasAddedScore = true;
        }
        
        // アニメーション完了で削除
        if (flyingDango.progress >= 1.2) {
          this.flyingDangos.splice(index, 1);
        }
      }
    });
  }

  update() {
    if (!this.gameRunning) return;
    
    // キーボード入力による串の移動を更新
    this.updateSkewerPosition();
    
    // ゲーム時間を更新して速度を徐々に上げる
    this.gameTime += 1;
    this.currentSpeed = this.baseSpeed + (this.gameTime * this.speedIncrement);
    
    // 団子生成
    const now = Date.now();
    if (now - this.lastSpawn > this.spawnInterval) {
      this.spawnDango();
      this.lastSpawn = now;
    }
    
    // 落下中の団子を更新
    this.fallingDangos.forEach((dango, index) => {
      dango.y += dango.speed;
      
      // レインボー団子の色変化
      if (dango.type === 'rainbow') {
        dango.rainbowHue = (dango.rainbowHue + 5) % 360;
      }
      
      // 変身する設定の団子のみ、串に近づいたらキャラクターに変身
      if (dango.isDango && dango.willTransform && dango.y >= dango.transformY) {
        dango.isDango = false;
        console.log(`${dango.color.name}がキャラクターに変身！`);
      }
      
      // 画面下に落ちたら削除
      if (dango.y > this.height + 50) {
        this.fallingDangos.splice(index, 1);
      }
    });
    
    // 当たり判定
    this.checkCollision();
    
    // 串に刺さった団子のアニメーション更新
    this.updateSkewerDangoBounce();
    
    // 飛んでいく団子のアニメーション更新
    this.updateFlyingDangos();
    
    // 城の光エフェクト更新
    this.updateCastleEffects();
    
    // コンボエフェクト更新
    this.updateComboEffects();
    
    // ポイントエフェクト更新
    this.updatePointEffects();
    
    // 豆知識システムの更新
    this.updateTriviaSystem();
    
    // クイズシステムの更新
    this.updateQuizSystem();
  }
  
  addCastleExp(points) {
    this.castleExp += points;
    
    // レベルアップチェック
    if (this.castleLevel < 5) {
      const nextLevelExp = this.castleLevelRequirements[this.castleLevel];
      if (this.castleExp >= nextLevelExp) {
        this.castleLevel += 1;
        this.castleGlowEffect = 60; // レベルアップ時はより長く光る
        this.addMessage(`城レベルアップ！\\nレベル${this.castleLevel}`, '#FFD700', 32);
        
        // カットイン演出を開始（画像が読み込まれている場合のみ）
        if (this.imagesLoaded && this.images['eating_character'] && this.images['eating_character'].complete) {
          this.startCutinEffect();
        }
        
        console.log('城レベルアップ！レベル:', this.castleLevel);
      }
    }
  }
  
  startCutinEffect() {
    // カットイン演出開始
    this.cutinEffect = {
      active: true,
      timer: 0,
      duration: 120, // 2秒間表示
      imageKey: 'eating_character',
      scale: 0,
      flashEffect: 30, // フラッシュ効果
      shakeX: 0,
      shakeY: 0
    };
  }
  
  updateCastleEffects() {
    // 光エフェクトの減衰
    if (this.castleGlowEffect > 0) {
      this.castleGlowEffect -= 1;
    }
    
    // カットイン演出の更新
    if (this.cutinEffect.active) {
      this.cutinEffect.timer += 1;
      
      // シャキーン！な登場アニメーション
      if (this.cutinEffect.timer < 10) {
        // 0.17秒で画面外から高速で飛び込む
        this.cutinEffect.scale = 0.2 + (this.cutinEffect.timer / 10) * 2.0; // 0.2から2.2倍まで
        // 画面震え効果
        this.cutinEffect.shakeX = (Math.random() - 0.5) * 20;
        this.cutinEffect.shakeY = (Math.random() - 0.5) * 20;
      } else if (this.cutinEffect.timer < 20) {
        // 0.17秒で適正サイズに戻る（バウンス）
        const progress = (this.cutinEffect.timer - 10) / 10;
        this.cutinEffect.scale = 2.2 - progress * 1.0; // 2.2から1.2倍に
        // 震え減衰
        this.cutinEffect.shakeX = (Math.random() - 0.5) * 10 * (1 - progress);
        this.cutinEffect.shakeY = (Math.random() - 0.5) * 10 * (1 - progress);
      } else if (this.cutinEffect.timer < 30) {
        // 0.17秒で最終サイズに
        const progress = (this.cutinEffect.timer - 20) / 10;
        this.cutinEffect.scale = 1.2 - progress * 0.1; // 1.2から1.1倍に
        this.cutinEffect.shakeX = 0;
        this.cutinEffect.shakeY = 0;
      } else if (this.cutinEffect.timer < this.cutinEffect.duration - 20) {
        // 安定表示（画面いっぱい）
        this.cutinEffect.scale = 1.1;
        this.cutinEffect.shakeX = 0;
        this.cutinEffect.shakeY = 0;
      } else {
        // フェードアウト
        const fadeProgress = (this.cutinEffect.timer - (this.cutinEffect.duration - 20)) / 20;
        this.cutinEffect.scale = 1.1 * (1 - fadeProgress);
      }
      
      // フラッシュ効果の減衰
      if (this.cutinEffect.flashEffect > 0) {
        this.cutinEffect.flashEffect -= 1;
      }
      
      // 演出終了
      if (this.cutinEffect.timer >= this.cutinEffect.duration) {
        this.cutinEffect.active = false;
      }
    }
  }
  
  updateComboEffects() {
    // フィーバーモードの更新
    if (this.feverMode.active) {
      this.feverMode.timer += 1;
      if (this.feverMode.timer >= this.feverMode.duration) {
        this.feverMode.active = false;
        this.addMessage('フィーバー終了！', '#FFB6C1', 24);
      }
    }
    
    // ゴールド効果の更新
    if (this.goldenEffect.active) {
      this.goldenEffect.timer += 1;
      if (this.goldenEffect.timer >= this.goldenEffect.duration) {
        this.goldenEffect.active = false;
      }
    }
    
    // レインボー団子の更新
    if (this.rainbowDango.active) {
      this.rainbowDango.timer += 1;
      if (this.rainbowDango.timer >= this.rainbowDango.duration) {
        this.rainbowDango.active = false;
        this.addMessage('レインボー終了！', '#FFB6C1', 24);
      }
    }
  }
  
  addScore(points, x = null, y = null) {
    // スコアに加算
    this.score += points;
    
    // スコアアニメーション開始
    this.scoreAnimations.bounce = 30; // 0.5秒間バウンス
    this.scoreAnimations.glow = 60; // 1秒間光る
    
    // ポイント飛び出しエフェクト
    if (x !== null && y !== null) {
      this.createPointEffect(points, x, y);
    } else {
      // デフォルト位置（スコア表示近く）
      this.createPointEffect(points, 150, 35);
    }
  }
  
  createPointEffect(points, x, y) {
    // 中央寄りの位置から開始して全方向に飛び散る
    const centerBias = 100; // 中央寄りに調整
    const clampedX = Math.max(centerBias, Math.min(this.width - centerBias, x));
    const clampedY = Math.max(centerBias, Math.min(this.height - centerBias, y));
    
    // ランダムな方向に飛び散る（上下左右全方向）
    const angle = Math.random() * Math.PI * 2; // 0-360度のランダムな角度
    const speed = 2.0 + Math.random() * 1.5; // 2.0-3.5の速度
    
    const effect = {
      points: points,
      x: clampedX,
      y: clampedY,
      startY: clampedY,
      vx: Math.cos(angle) * speed, // 角度に基づく水平速度
      vy: Math.sin(angle) * speed, // 角度に基づく垂直速度（上下両方向）
      gravity: 0.02, // 軽めの重力
      life: 180, // 3秒間表示
      maxLife: 180,
      scale: 1.2, // 少し大きめで開始
      rotation: 0,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      phase: 'rising'
    };
    
    this.pointEffects.push(effect);
  }
  
  updatePointEffects() {
    // スコアアニメーションの更新
    if (this.scoreAnimations.bounce > 0) {
      this.scoreAnimations.bounce -= 1;
    }
    if (this.scoreAnimations.glow > 0) {
      this.scoreAnimations.glow -= 1;
    }
    
    // ポイントエフェクトの更新
    this.pointEffects.forEach((effect, index) => {
      const lifeRatio = effect.life / effect.maxLife;
      
      // 3段階のフェーズ管理
      if (lifeRatio > 0.7) {
        effect.phase = 'rising';
      } else if (lifeRatio > 0.3) {
        effect.phase = 'floating';
      } else {
        effect.phase = 'falling';
      }
      
      // フェーズに応じた物理演算
      switch(effect.phase) {
        case 'rising':
          // 上昇フェーズ：勢いよく上に
          effect.vy += effect.gravity;
          effect.x += effect.vx;
          effect.y += effect.vy;
          break;
          
        case 'floating':
          // 浮遊フェーズ：ゆっくりと漂う
          effect.vx *= 0.98; // 水平速度減衰
          effect.vy *= 0.95; // 垂直速度も減衰
          effect.vy += Math.sin(Date.now() * 0.005 + index) * 0.3; // ゆらゆら
          effect.x += effect.vx;
          effect.y += effect.vy;
          break;
          
        case 'falling':
          // 落下フェーズ：ゆっくり消える
          effect.vx *= 0.9;
          effect.vy *= 0.9;
          effect.x += effect.vx;
          effect.y += effect.vy;
          break;
      }
      
      // 緩やかな回転
      effect.rotation += effect.rotationSpeed;
      
      // 画面境界でのバウンド処理（画面内に留める）
      const margin = 40;
      if (effect.x < margin) {
        effect.x = margin;
        effect.vx = Math.abs(effect.vx) * 0.7; // 反射して減衰
      } else if (effect.x > this.width - margin) {
        effect.x = this.width - margin;
        effect.vx = -Math.abs(effect.vx) * 0.7;
      }
      
      if (effect.y < margin) {
        effect.y = margin;
        effect.vy = Math.abs(effect.vy) * 0.7;
      } else if (effect.y > this.height - margin) {
        effect.y = this.height - margin;
        effect.vy = -Math.abs(effect.vy) * 0.7;
      }
      
      // より大きくダイナミックなスケール変化
      if (lifeRatio > 0.9) {
        // 登場時：大きくインパクトのある登場
        effect.scale = 1.2 + (1 - (lifeRatio - 0.9) / 0.1) * 0.6;
      } else if (lifeRatio > 0.7) {
        // 安定期：見やすいサイズ
        effect.scale = 1.2;
      } else if (lifeRatio > 0.3) {
        // 浮遊期：見やすいサイズ維持
        effect.scale = 1.2;
      } else {
        // 消失期：徐々に小さく
        effect.scale = 1.2 * (lifeRatio / 0.3);
      }
      
      // ライフ減少
      effect.life -= 1;
      
      // 削除判定
      if (effect.life <= 0) {
        this.pointEffects.splice(index, 1);
      }
    });
  }
  
  draw() {
    // 背景を再描画
    this.drawBackground();
    
    // 串を描画
    this.drawSkewer();
    
    // 落下中の団子を描画
    this.fallingDangos.forEach(dango => {
      this.drawDango(dango);
    });
    
    // 飛んでいく団子を描画
    this.drawFlyingDangos();
    
    // UI描画
    this.drawUI();
    
    // 城のプログレスバー描画
    this.drawCastleProgress();
    
    // メッセージ描画
    this.drawMessages();
    
    // ポイントエフェクト描画
    this.drawPointEffects();
    
    // コンボエフェクト描画
    this.drawComboEffects();
    
    // カットイン演出描画
    this.drawCutinEffect();
    
    // 豆知識描画
    this.drawTrivia();
    
    // クイズ描画
    this.drawQuiz();
  }
  
  drawCutinEffect() {
    if (!this.cutinEffect.active) return;
    
    const img = this.images[this.cutinEffect.imageKey];
    if (!img || !img.complete) {
      // 画像がない場合は演出をスキップ
      this.cutinEffect.active = false;
      return;
    }
    
    // フラッシュ効果（白いフラッシュ）
    if (this.cutinEffect.flashEffect > 0) {
      const flashAlpha = this.cutinEffect.flashEffect / 30;
      this.ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha * 0.8})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    // 集中線エフェクト
    this.drawConcentrationLines();
    
    // 画面いっぱいサイズで計算
    const maxSize = Math.max(this.width, this.height) * 0.8;
    const size = maxSize * this.cutinEffect.scale;
    
    // 震え効果を加えた位置
    const x = this.width / 2 + this.cutinEffect.shakeX;
    const y = this.height / 2 + this.cutinEffect.shakeY;
    
    // 影効果（ドロップシャドウ）
    this.ctx.globalAlpha = 0.5;
    this.ctx.drawImage(img, x - size/2 + 8, y - size/2 + 8, size, size);
    this.ctx.globalAlpha = 1;
    
    // メインキャラクター画像を描画
    this.ctx.globalAlpha = Math.min(this.cutinEffect.scale, 1);
    this.ctx.drawImage(img, x - size/2, y - size/2, size, size);
    this.ctx.globalAlpha = 1;
    
    // 爆発的キラキラエフェクト
    this.drawExplosiveSparkles(x, y, size);
    
    // シャキーン！の効果線
    this.drawShakiinLines(x, y, size);
  }
  
  drawComboEffects() {
    // フィーバーモードの背景エフェクト
    if (this.feverMode.active) {
      this.drawFeverBackground();
    }
    
    // ゴールド効果の全画面エフェクト
    if (this.goldenEffect.active) {
      this.drawGoldenOverlay();
    }
  }
  
  drawFeverBackground() {
    const time = this.feverMode.timer;
    
    // 虹色の波動エフェクト
    for (let i = 0; i < 5; i++) {
      const radius = (time * 3 + i * 50) % 400;
      const alpha = Math.max(0, 0.1 - (radius / 400) * 0.1);
      
      // HSLで虹色を作成
      const hue = (time * 2 + i * 60) % 360;
      this.ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${alpha})`;
      this.ctx.lineWidth = 8;
      
      this.ctx.beginPath();
      this.ctx.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    
    // フィーバー文字表示
    this.ctx.font = 'bold 24px Comic Sans MS';
    this.ctx.fillStyle = `hsla(${(time * 10) % 360}, 80%, 60%, 0.8)`;
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3;
    this.ctx.textAlign = 'center';
    
    const feverText = `FEVER TIME! 残り${Math.ceil((this.feverMode.duration - this.feverMode.timer) / 60)}秒`;
    this.ctx.strokeText(feverText, this.width / 2, 150);
    this.ctx.fillText(feverText, this.width / 2, 150);
    
    this.ctx.textAlign = 'left';
  }
  
  drawGoldenOverlay() {
    const time = this.goldenEffect.timer;
    const alpha = Math.sin(time * 0.2) * 0.1 + 0.1;
    
    // 金色のオーバーレイ
    this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // 金色のキラキラ粒子
    for (let i = 0; i < 20; i++) {
      const x = (time * 2 + i * 50) % (this.width + 100) - 50;
      const y = 100 + Math.sin(time * 0.1 + i) * 300;
      const size = 3 + Math.sin(time * 0.3 + i) * 2;
      
      this.ctx.fillStyle = `rgba(255, 215, 0, ${0.8 - Math.abs(Math.sin(time * 0.2 + i)) * 0.6})`;
      this.ctx.beginPath();
      this.ctx.arc(x, y, size, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
  
  drawConcentrationLines() {
    const lineCount = 16;
    const time = this.cutinEffect.timer;
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    
    this.ctx.strokeStyle = `rgba(255, 255, 255, 0.6)`;
    this.ctx.lineWidth = 3;
    
    for (let i = 0; i < lineCount; i++) {
      const angle = (i * Math.PI * 2) / lineCount;
      const startDistance = 100 + time * 5;
      const endDistance = Math.max(this.width, this.height);
      
      const startX = centerX + Math.cos(angle) * startDistance;
      const startY = centerY + Math.sin(angle) * startDistance;
      const endX = centerX + Math.cos(angle) * endDistance;
      const endY = centerY + Math.sin(angle) * endDistance;
      
      this.ctx.beginPath();
      this.ctx.moveTo(startX, startY);
      this.ctx.lineTo(endX, endY);
      this.ctx.stroke();
    }
  }
  
  drawExplosiveSparkles(x, y, size) {
    const sparkleCount = 20;
    const time = this.cutinEffect.timer;
    
    for (let i = 0; i < sparkleCount; i++) {
      const angle = (i * Math.PI * 2) / sparkleCount + time * 0.2;
      const distance = (size * 0.3) + Math.sin(time * 0.3 + i) * 50 + (time * 3);
      const sparkleX = x + Math.cos(angle) * distance;
      const sparkleY = y + Math.sin(angle) * distance;
      const sparkleSize = 4 + Math.sin(time * 0.5 + i) * 3;
      
      // 金色の星
      this.ctx.fillStyle = `rgba(255, 215, 0, ${Math.max(0, 1 - distance / (size * 0.6))})`;
      this.ctx.beginPath();
      this.ctx.arc(sparkleX, sparkleY, sparkleSize, 0, Math.PI * 2);
      this.ctx.fill();
      
      // 白い十字の光
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 0.8 - distance / (size * 0.5))})`;
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();
      this.ctx.moveTo(sparkleX - sparkleSize * 3, sparkleY);
      this.ctx.lineTo(sparkleX + sparkleSize * 3, sparkleY);
      this.ctx.moveTo(sparkleX, sparkleY - sparkleSize * 3);
      this.ctx.lineTo(sparkleX, sparkleY + sparkleSize * 3);
      this.ctx.stroke();
    }
  }
  
  drawShakiinLines(x, y, size) {
    if (this.cutinEffect.timer < 30) {
      const intensity = Math.max(0, 1 - this.cutinEffect.timer / 30);
      
      // 対角線の効果線
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${intensity * 0.8})`;
      this.ctx.lineWidth = 5;
      
      // 左上から右下
      this.ctx.beginPath();
      this.ctx.moveTo(x - size * 0.7, y - size * 0.7);
      this.ctx.lineTo(x - size * 0.3, y - size * 0.3);
      this.ctx.stroke();
      
      // 右上から左下
      this.ctx.beginPath();
      this.ctx.moveTo(x + size * 0.7, y - size * 0.7);
      this.ctx.lineTo(x + size * 0.3, y - size * 0.3);
      this.ctx.stroke();
      
      // 水平線
      this.ctx.beginPath();
      this.ctx.moveTo(x - size * 0.6, y);
      this.ctx.lineTo(x - size * 0.2, y);
      this.ctx.stroke();
      
      this.ctx.beginPath();
      this.ctx.moveTo(x + size * 0.2, y);
      this.ctx.lineTo(x + size * 0.6, y);
      this.ctx.stroke();
    }
  }
  
  showTrivia() {
    if (this.triviaSystem.active) return; // 既に表示中は無視
    
    // まだ表示していない豆知識をランダム選択
    const availableTrivia = this.triviaList.filter((_, index) => !this.shownTrivia.includes(index));
    
    if (availableTrivia.length === 0) {
      // 全部表示したらリセット
      this.shownTrivia = [];
      return this.showTrivia();
    }
    
    const randomIndex = Math.floor(Math.random() * availableTrivia.length);
    const selectedTriviaIndex = this.triviaList.indexOf(availableTrivia[randomIndex]);
    
    this.shownTrivia.push(selectedTriviaIndex);
    this.triviaSystem.currentTrivia = availableTrivia[randomIndex];
    this.triviaSystem.active = true;
    this.triviaSystem.timer = 0;
    
    // アニメーション初期化
    this.triviaSystem.background.alpha = 0;
    this.triviaSystem.background.scale = 0;
    this.triviaSystem.text.alpha = 0;
    this.triviaSystem.text.y = this.height / 2 + 30;
  }
  
  updateTriviaSystem() {
    if (!this.triviaSystem.active) return;
    
    this.triviaSystem.timer++;
    const progress = this.triviaSystem.timer / this.triviaSystem.duration;
    
    if (progress < 0.15) {
      // フェードイン
      const fadeProgress = progress / 0.15;
      this.triviaSystem.background.alpha = fadeProgress * 0.8;
      this.triviaSystem.background.scale = 0.5 + fadeProgress * 0.5;
      this.triviaSystem.text.alpha = fadeProgress;
      this.triviaSystem.text.y = this.height / 2 + (1 - fadeProgress) * 30;
    } else if (progress < 0.85) {
      // 表示中
      this.triviaSystem.background.alpha = 0.8;
      this.triviaSystem.background.scale = 1.0;
      this.triviaSystem.text.alpha = 1.0;
      this.triviaSystem.text.y = this.height / 2;
    } else {
      // フェードアウト
      const fadeProgress = (progress - 0.85) / 0.15;
      this.triviaSystem.background.alpha = (1 - fadeProgress) * 0.8;
      this.triviaSystem.background.scale = 1.0 - fadeProgress * 0.2;
      this.triviaSystem.text.alpha = 1 - fadeProgress;
      this.triviaSystem.text.y = this.height / 2 - fadeProgress * 20;
    }
    
    // 終了判定
    if (this.triviaSystem.timer >= this.triviaSystem.duration) {
      this.triviaSystem.active = false;
    }
  }
  
  drawTrivia() {
    if (!this.triviaSystem.active) return;
    
    this.ctx.save();
    
    // 背景
    this.ctx.fillStyle = `rgba(255, 240, 220, ${this.triviaSystem.background.alpha})`;
    this.ctx.strokeStyle = `rgba(255, 150, 100, ${this.triviaSystem.background.alpha})`;
    this.ctx.lineWidth = 4;
    
    const bgWidth = 400 * this.triviaSystem.background.scale;
    const bgHeight = 140 * this.triviaSystem.background.scale;
    const bgX = (this.width - bgWidth) / 2;
    const bgY = (this.height - bgHeight) / 2;
    
    // 角丸背景
    this.ctx.beginPath();
    this.ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 20);
    this.ctx.fill();
    this.ctx.stroke();
    
    // タイトル
    this.ctx.font = 'bold 20px Comic Sans MS';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = `rgba(255, 100, 50, ${this.triviaSystem.text.alpha})`;
    this.ctx.fillText('🏯 日本100名城豆知識 🏯', this.width / 2, this.triviaSystem.text.y - 35);
    
    // 豆知識テキスト（改行対応）
    this.ctx.font = '16px Comic Sans MS';
    this.ctx.fillStyle = `rgba(80, 50, 30, ${this.triviaSystem.text.alpha})`;
    
    const maxWidth = 340;
    const lineHeight = 22;
    const words = this.triviaSystem.currentTrivia.split('');
    let line = '';
    let y = this.triviaSystem.text.y - 5;
    
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i];
      const metrics = this.ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && line !== '') {
        this.ctx.fillText(line, this.width / 2, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    this.ctx.fillText(line, this.width / 2, y);
    
    this.ctx.restore();
  }
  
  // クイズシステムのメソッド
  showQuiz() {
    if (this.quizSystem.active || this.triviaSystem.active) return; // 既に表示中は無視
    
    // まだ表示していない問題をランダム選択
    const availableQuizzes = this.quizList.filter((_, index) => !this.shownQuizzes.includes(index));
    
    if (availableQuizzes.length === 0) {
      // 全部表示したらリセット
      this.shownQuizzes = [];
      return this.showQuiz();
    }
    
    const randomIndex = Math.floor(Math.random() * availableQuizzes.length);
    const selectedQuizIndex = this.quizList.indexOf(availableQuizzes[randomIndex]);
    
    this.shownQuizzes.push(selectedQuizIndex);
    this.quizSystem.currentQuiz = availableQuizzes[randomIndex];
    this.quizSystem.active = true;
    this.quizSystem.timer = 0;
    this.quizSystem.selectedAnswer = null;
    this.quizSystem.showResult = false;
    this.quizSystem.hoveredOption = -1;
    
    // アニメーション初期化
    this.quizSystem.background.alpha = 0;
    this.quizSystem.background.scale = 0;
    this.quizSystem.text.alpha = 0;
    this.quizSystem.text.y = this.height / 2 + 30;
  }
  
  selectQuizAnswer(answerIndex) {
    if (!this.quizSystem.active || this.quizSystem.showResult) return;
    
    this.quizSystem.selectedAnswer = answerIndex;
    this.quizSystem.showResult = true;
    this.quizSystem.resultTimer = 0;
    
    const isCorrect = answerIndex === this.quizSystem.currentQuiz.correct;
    
    if (isCorrect) {
      // 正解時の処理
      const bonusPoints = 200;
      this.score += bonusPoints;
      this.addMessage(`正解！\\n+${bonusPoints}ポイント`);
      
      // 特別な三色団子アニメーション
      this.createSpecialDangoAnimation();
      
      // 城の経験値も追加
      this.addCastleExp(bonusPoints);
    } else {
      // 不正解時の処理
      this.addMessage('残念...\\n正解は: ' + this.quizSystem.currentQuiz.options[this.quizSystem.currentQuiz.correct]);
    }
  }
  
  createSpecialDangoAnimation() {
    // かわいい三色団子がポイントに向かって飛ぶアニメーション
    const bonusPoints = 200;
    
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const specialDango = {
          startX: this.width / 2 + (Math.random() - 0.5) * 100,
          startY: this.height / 2 + (Math.random() - 0.5) * 100,
          targetX: 50,
          targetY: 50,
          progress: 0,
          delay: 0,
          pointsPerDango: bonusPoints / 3,
          hasAddedScore: false,
          type: 'special',
          useNormalSystem: true,
          scale: 1.2 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.08, // よりゆっくりな回転速度
          timer: 0,
          x: this.width / 2 + (Math.random() - 0.5) * 100,
          y: this.height / 2 + (Math.random() - 0.5) * 100,
          // キラキラエフェクト用
          sparkles: []
        };
        
        // キラキラエフェクトを追加
        for (let j = 0; j < 5; j++) {
          specialDango.sparkles.push({
            x: (Math.random() - 0.5) * 60,
            y: (Math.random() - 0.5) * 60,
            size: Math.random() * 3 + 1,
            alpha: Math.random() * 0.8 + 0.2,
            rotation: Math.random() * Math.PI * 2
          });
        }
        
        this.flyingDangos.push(specialDango);
      }, i * 300); // 0.3秒間隔で3つ（よりゆっくりと順次出現）
    }
  }
  
  updateQuizSystem() {
    if (!this.quizSystem.active) return;
    
    if (!this.quizSystem.showResult) {
      // 問題表示中のアニメーション
      this.quizSystem.timer++;
      const progress = this.quizSystem.timer / this.quizSystem.duration;
      
      if (progress < 0.2) {
        // フェードイン
        const fadeProgress = progress / 0.2;
        this.quizSystem.background.alpha = fadeProgress * 0.9;
        this.quizSystem.background.scale = 0.5 + fadeProgress * 0.5;
        this.quizSystem.text.alpha = fadeProgress;
        this.quizSystem.text.y = this.height / 2 + (1 - fadeProgress) * 30;
      } else if (progress < 0.9) {
        // 表示中
        this.quizSystem.background.alpha = 0.9;
        this.quizSystem.background.scale = 1.0;
        this.quizSystem.text.alpha = 1.0;
        this.quizSystem.text.y = this.height / 2;
      } else {
        // 時間切れでフェードアウト
        const fadeProgress = (progress - 0.9) / 0.1;
        this.quizSystem.background.alpha = (1 - fadeProgress) * 0.9;
        this.quizSystem.background.scale = 1.0 - fadeProgress * 0.2;
        this.quizSystem.text.alpha = 1 - fadeProgress;
        this.quizSystem.text.y = this.height / 2 - fadeProgress * 20;
      }
      
      if (this.quizSystem.timer >= this.quizSystem.duration) {
        // 時間切れ
        this.quizSystem.active = false;
      }
    } else {
      // 結果表示中
      this.quizSystem.resultTimer++;
      if (this.quizSystem.resultTimer >= this.quizSystem.resultDuration) {
        this.quizSystem.active = false;
      }
    }
  }
  
  drawQuiz() {
    if (!this.quizSystem.active) return;
    
    this.ctx.save();
    
    // 背景
    this.ctx.fillStyle = `rgba(240, 248, 255, ${this.quizSystem.background.alpha})`;
    this.ctx.strokeStyle = `rgba(100, 149, 237, ${this.quizSystem.background.alpha})`;
    this.ctx.lineWidth = 4;
    
    const bgWidth = 380 * this.quizSystem.background.scale;
    const bgHeight = 180 * this.quizSystem.background.scale;
    const bgX = (this.width - bgWidth) / 2;
    const bgY = (this.height - bgHeight) / 2;
    
    // 角丸背景
    this.ctx.beginPath();
    this.ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 20);
    this.ctx.fill();
    this.ctx.stroke();
    
    if (!this.quizSystem.showResult) {
      // 問題表示
      // タイトル
      this.ctx.font = 'bold 18px Comic Sans MS';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = `rgba(70, 130, 180, ${this.quizSystem.text.alpha})`;
      this.ctx.fillText('🏯 100名城クイズ 🏯', this.width / 2, this.quizSystem.text.y - 50);
      
      // 操作説明
      this.ctx.font = '12px Comic Sans MS';
      this.ctx.fillStyle = `rgba(100, 100, 100, ${this.quizSystem.text.alpha * 0.8})`;
      this.ctx.fillText('クリックまたは1/2キーで回答', this.width / 2, this.quizSystem.text.y - 30);
      
      // 問題文
      this.ctx.font = 'bold 16px Comic Sans MS';
      this.ctx.fillStyle = `rgba(25, 25, 112, ${this.quizSystem.text.alpha})`;
      this.ctx.fillText(this.quizSystem.currentQuiz.question, this.width / 2, this.quizSystem.text.y - 10);
      
      // 選択肢
      this.ctx.font = '14px Comic Sans MS';
      const option1Y = this.quizSystem.text.y + 20;
      const option2Y = this.quizSystem.text.y + 50;
      
      // 選択肢1の背景
      const isOption1Hovered = this.quizSystem.hoveredOption === 0;
      this.ctx.fillStyle = isOption1Hovered ? 
        `rgba(173, 216, 230, ${this.quizSystem.text.alpha})` : 
        `rgba(255, 255, 255, ${this.quizSystem.text.alpha * 0.8})`;
      this.ctx.strokeStyle = `rgba(100, 149, 237, ${this.quizSystem.text.alpha})`;
      this.ctx.lineWidth = isOption1Hovered ? 3 : 2;
      
      this.ctx.beginPath();
      this.ctx.roundRect((this.width - 300) / 2, option1Y, 300, 25, 10);
      this.ctx.fill();
      this.ctx.stroke();
      
      // 選択肢2の背景
      const isOption2Hovered = this.quizSystem.hoveredOption === 1;
      this.ctx.fillStyle = isOption2Hovered ? 
        `rgba(173, 216, 230, ${this.quizSystem.text.alpha})` : 
        `rgba(255, 255, 255, ${this.quizSystem.text.alpha * 0.8})`;
      this.ctx.strokeStyle = `rgba(100, 149, 237, ${this.quizSystem.text.alpha})`;
      this.ctx.lineWidth = isOption2Hovered ? 3 : 2;
      
      this.ctx.beginPath();
      this.ctx.roundRect((this.width - 300) / 2, option2Y, 300, 25, 10);
      this.ctx.fill();
      this.ctx.stroke();
      
      // 選択肢テキスト
      this.ctx.fillStyle = `rgba(25, 25, 112, ${this.quizSystem.text.alpha})`;
      this.ctx.fillText(`1. ${this.quizSystem.currentQuiz.options[0]}`, this.width / 2, option1Y + 17);
      this.ctx.fillText(`2. ${this.quizSystem.currentQuiz.options[1]}`, this.width / 2, option2Y + 17);
      
    } else {
      // 結果表示
      const isCorrect = this.quizSystem.selectedAnswer === this.quizSystem.currentQuiz.correct;
      
      this.ctx.font = 'bold 20px Comic Sans MS';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = isCorrect ? 'rgba(34, 139, 34, 1)' : 'rgba(220, 20, 60, 1)';
      this.ctx.fillText(isCorrect ? '🎉 正解！' : '❌ 不正解', this.width / 2, this.quizSystem.text.y - 30);
      
      // 説明文
      this.ctx.font = '14px Comic Sans MS';
      this.ctx.fillStyle = 'rgba(25, 25, 112, 1)';
      this.ctx.fillText(this.quizSystem.currentQuiz.explanation, this.width / 2, this.quizSystem.text.y + 10);
    }
    
    this.ctx.restore();
  }
  
  gameLoop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.gameLoop());
  }
}

// ゲーム開始
window.addEventListener('load', () => {
  new DangoGame();
});