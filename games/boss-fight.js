// Dynamic Handoff (DH) - Academic Integrity Sandbox Game Engine (boss-fight.js)

window.initBossFight = function(canvasId, options) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const { onWin, onLose, context, exceptions } = options;

  let width = canvas.width = 700;
  let height = canvas.height = 350;

  // Game state
  let playerHP = 100;
  let bossHP = 100;
  let gameActive = true;
  let feedbackMessage = `[DH_Kernel] 偵測到原始資料流上傳。請點擊「簽核畫押」過濾凌晨兩點的畸零異常日誌！`;
  let feedbackColor = 'var(--color-laser-green)';

  // Load assets
  const bgImg = new Image();
  bgImg.src = 'handoff/main-scene.png';

  const playerImg = new Image();
  playerImg.src = 'handoff/player-character.png';

  const bossImg = new Image();
  bossImg.src = 'handoff/monster.png';

  // Attack particle effects
  let particles = [];

  class AttackParticle {
    constructor(x, y, targetX, targetY, text) {
      this.x = x;
      this.y = y;
      this.targetX = targetX;
      this.targetY = targetY;
      this.text = text;
      this.life = 1.0;
      this.speed = 0.08;
    }
    update() {
      this.x += (this.targetX - this.x) * this.speed;
      this.y += (this.targetY - this.y) * this.speed;
      this.life -= 0.02;
    }
    draw() {
      ctx.fillStyle = `rgba(0, 255, 102, ${this.life})`;
      ctx.font = '10px monospace';
      ctx.fillText(this.text, this.x, this.y);
    }
  }

  // Handle Player Action: Sign-off Anomaly (Attack)
  window.triggerSignoff = function() {
    if (!gameActive) return;

    // Reduce boss HP
    bossHP = Math.max(0, bossHP - 10);
    
    // Spawn SHA-256 validation particles from player (left) to boss (right)
    const hash = 'SHA256:' + Math.random().toString(16).substring(2, 8).toUpperCase();
    particles.push(new AttackParticle(100, 200, 500, 200, hash));

    feedbackMessage = `[DH_Kernel] [簽核畫押成功] 已將 10 筆原始封包鎖定雜湊，剩餘未認證異常值：${bossHP}%`;
    feedbackColor = '#06D6A0';

    if (bossHP <= 0) {
      gameActive = false;
      feedbackMessage = `[DH_Kernel] [成功] 所有畸零封包已被完全寫入唯讀事件鏈！學術誠信驗證通過！`;
      setTimeout(onWin, 1500);
    }
  };

  // Boss attack loop (inject noise)
  function bossAttackLoop() {
    if (!gameActive) return;

    const delay = Math.random() * 2000 + 1500; // 1.5 - 3.5s
    setTimeout(() => {
      if (!gameActive) return;

      playerHP = Math.max(0, playerHP - 12);
      
      // Anomaly packet noise particles from right to left
      particles.push(new AttackParticle(550, 200, 150, 200, 'TIME_DRIFT_ERR'));
      
      feedbackMessage = `[DH_Kernel] [警告] 凌晨兩點畸零封包引發時間偏移！學術誠信值下降至：${playerHP}%`;
      feedbackColor = '#E63946';

      if (playerHP <= 0) {
        gameActive = false;
        feedbackMessage = `[DH_Kernel] [失敗] 系統認知過載崩潰，AI 黑箱抹除原始數據，審核失敗！`;
        setTimeout(onLose, 1500);
      } else {
        bossAttackLoop();
      }
    }, delay);
  }

  // Start boss attack
  bossAttackLoop();

  // Draw loop
  function draw() {
    // 1. Draw Background main-scene
    if (bgImg.complete) {
      ctx.drawImage(bgImg, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#1A1A24';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeRect(0, 0, width, height);
    }

    // 2. Draw Player (left)
    if (playerImg.complete) {
      ctx.drawImage(playerImg, 80, 130, 100, 100);
    } else {
      ctx.fillStyle = 'white';
      ctx.fillRect(100, 150, 60, 60);
    }

    // 3. Draw Anomaly Boss (right)
    if (bossImg.complete) {
      ctx.drawImage(bossImg, 500, 130, 100, 100);
    } else {
      ctx.fillStyle = 'red';
      ctx.fillRect(520, 150, 60, 60);
    }

    // 4. Update and draw particles
    particles.forEach((p, idx) => {
      p.update();
      p.draw();
      if (p.life <= 0) particles.splice(idx, 1);
    });

    // 5. Draw UI overlay (HP bars, status)
    // Player HP (Integrity)
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(50, 50, 200, 15);
    ctx.fillStyle = 'var(--color-laser-green)';
    ctx.fillRect(50, 50, playerHP * 2, 15);
    ctx.fillStyle = 'white';
    ctx.font = '11px monospace';
    ctx.fillText(`學術誠信防線 (Integrity): ${playerHP}%`, 50, 42);

    // Boss HP (Outliers)
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(450, 50, 200, 15);
    ctx.fillStyle = '#E63946';
    ctx.fillRect(450, 50, bossHP * 2, 15);
    ctx.fillStyle = 'white';
    ctx.fillText(`未簽核異常封包 (Anomalies): ${bossHP}%`, 450, 42);

    // Draw bottom log feedback text
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(20, 290, width - 40, 45);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.strokeRect(20, 290, width - 40, 45);
    
    ctx.fillStyle = feedbackColor;
    ctx.font = '11px monospace';
    ctx.fillText(feedbackMessage, 35, 316);

    requestAnimationFrame(draw);
  }

  // Listen for space key to trigger attack
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      window.triggerSignoff();
    }
  });

  draw();
};
