/**
 * DYNAMIC HANDOFF - MAIN SCRIPT
 * High-performance vanilla logic for interactive latency experiences.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTufteCanvas();
  initHeroSimulator();
  initDiagnosticForm();
  initSystemMetrics();
});

/* ==========================================================================
   1. EDWARD TUFTE-STYLE CANVAS BACKGROUND
   ========================================================================== */
function initTufteCanvas() {
  const canvas = document.getElementById('tufte-background-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  const particles = [];
  const maxParticles = 40; // Kept low for ultra-high performance
  let mouse = { x: null, y: null, active: false };

  class DataNode {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
      this.id = Math.floor(Math.random() * 9000 + 1000);
    }

    update() {
      // Basic drift
      this.x += this.vx;
      this.y += this.vy;

      // Wrap around screen boundaries
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;

      // Mouse gravity interaction (spring friction)
      if (mouse.active && mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          const force = (180 - dist) / 180;
          this.x += (dx / dist) * force * 0.8;
          this.y += (dy / dist) * force * 0.8;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 102, 0.4)';
      ctx.fill();

      // Tufte-style fine text tags: coordinate annotations
      if (mouse.active && mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 100) {
          ctx.font = '8px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.fillText(`node_${this.id}:[${Math.floor(this.x)},${Math.floor(this.y)}]`, this.x + 8, this.y + 3);
        }
      }
    }
  }

  // Populate node array
  for (let i = 0; i < maxParticles; i++) {
    particles.push(new DataNode());
  }

  // Draw delicate Tufte background grid lines
  function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
    ctx.lineWidth = 0.5;
    const gridSize = 80;
    
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  function drawConnections() {
    ctx.lineWidth = 0.4;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
          const alpha = (150 - dist) / 150 * 0.07;
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    drawGrid();
    drawConnections();
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    requestAnimationFrame(animate);
  }

  // Events
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });

  window.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  animate();
}

/* ==========================================================================
   2. HERO PROMPT-TO-SKELETON SIMULATOR
   ========================================================================== */
function initHeroSimulator() {
  const typingPrompt = document.getElementById('typing-prompt');
  const renderedUiGrid = document.getElementById('rendered-ui-grid');
  const statusTextOutput = document.getElementById('status-text-output');
  const outputLatencyDisplay = document.getElementById('output-latency-display');
  const visualizerWindow = document.querySelector('.visualizer-window');
  const particleFlow = document.getElementById('particle-flow-container');
  
  const btnSpinner = document.getElementById('ctrl-spinner');
  const btnExpressive = document.getElementById('ctrl-expressive');
  
  if (!typingPrompt) return;

  const prompts = [
    "規劃留存分析儀表板的意圖導向路徑...",
    "渲染關鍵交易數據串流與效能瓶頸日誌...",
    "設計互動式管線監控器，繪製系統效能指標..."
  ];

  let currentPromptIndex = 0;
  let activeMode = 'expressive'; // 'spinner' or 'expressive'
  let isTransitioning = false;
  let loopTimeout = null;

  // Toggle latency simulations
  btnSpinner.addEventListener('click', () => {
    if (activeMode === 'spinner') return;
    activeMode = 'spinner';
    btnSpinner.classList.add('active');
    btnExpressive.classList.remove('active');
    visualizerWindow.classList.remove('expressive-mode');
    resetAndRestart();
  });

  btnExpressive.addEventListener('click', () => {
    if (activeMode === 'expressive') return;
    activeMode = 'expressive';
    btnExpressive.classList.add('active');
    btnSpinner.classList.remove('active');
    visualizerWindow.classList.add('expressive-mode');
    resetAndRestart();
  });

  // Apply expressive UI class by default on visualizer window
  visualizerWindow.classList.add('expressive-mode');

  function resetAndRestart() {
    clearTimeout(loopTimeout);
    isTransitioning = false;
    typingPrompt.textContent = "";
    renderedUiGrid.classList.remove('active');
    renderedUiGrid.innerHTML = "";
    statusTextOutput.textContent = "等待輸入 Prompt 指令...";
    outputLatencyDisplay.textContent = "延遲：0ms";
    particleFlow.innerHTML = "";
    
    runSimulationLoop();
  }

  function createParticles() {
    particleFlow.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'flow-particle';
        p.style.animationDelay = `${i * 0.15}s`;
        particleFlow.appendChild(p);
      }, i * 100);
    }
  }

  function renderSpinnerState() {
    statusTextOutput.textContent = "正在呼叫遠端模型 (Streaming API)...";
    renderedUiGrid.innerHTML = `
      <div class="spinner-container">
        <div class="spinner-circle"></div>
        <span>正在緩衝回應管線，請稍候...</span>
      </div>
    `;
    renderedUiGrid.classList.add('active');

    let elapsed = 0;
    const timerInterval = setInterval(() => {
      if (activeMode !== 'spinner' || !isTransitioning) {
        clearInterval(timerInterval);
        return;
      }
      elapsed += 230;
      outputLatencyDisplay.textContent = `延遲： ${(elapsed/1000).toFixed(1)} 秒`;
      
      if (elapsed >= 5200) {
        clearInterval(timerInterval);
        showSpinnerResult();
      }
    }, 230);
  }

  function showSpinnerResult() {
    if (activeMode !== 'spinner') return;
    statusTextOutput.textContent = "渲染完成。";
    renderedUiGrid.innerHTML = `
      <div class="skeleton-card skeleton-chart" style="grid-column: span 2;">
        <div class="skeleton-title" style="background:#555; width:45%;"></div>
        <div class="skeleton-chart-lines" style="border-color:#333;">
          <div class="skeleton-chart-bar" style="height: 60%; background:#2a2a2a;"></div>
          <div class="skeleton-chart-bar" style="height: 80%; background:#2a2a2a;"></div>
          <div class="skeleton-chart-bar" style="height: 40%; background:#2a2a2a;"></div>
        </div>
      </div>
    `;
    // Animate scale height
    setTimeout(() => {
      const bars = renderedUiGrid.querySelectorAll('.skeleton-chart-bar');
      if (bars.length >= 3) {
        bars[0].style.height = "70%";
        bars[1].style.height = "90%";
        bars[2].style.height = "30%";
      }
    }, 100);

    loopTimeout = setTimeout(() => {
      currentPromptIndex = (currentPromptIndex + 1) % prompts.length;
      resetAndRestart();
    }, 4000);
  }

  function renderExpressiveState() {
    statusTextOutput.textContent = "啟動動態遞交 (串流版面 Spec)...";
    outputLatencyDisplay.textContent = "延遲：28ms";
    
    // Draw initial skeletons instantly (within 100ms)
    renderedUiGrid.innerHTML = `
      <div class="skeleton-card skeleton-chart">
        <div class="skeleton-title"></div>
        <div class="skeleton-chart-lines">
          <div class="skeleton-chart-bar" style="height: 0px"></div>
          <div class="skeleton-chart-bar" style="height: 0px"></div>
          <div class="skeleton-chart-bar" style="height: 0px"></div>
          <div class="skeleton-chart-bar" style="height: 0px"></div>
          <div class="skeleton-chart-bar" style="height: 0px"></div>
        </div>
      </div>
      <div class="skeleton-card skeleton-stats">
        <div class="skeleton-line-long"></div>
        <div class="skeleton-line-short"></div>
        <div class="skeleton-line-medium"></div>
      </div>
      <div class="skeleton-card skeleton-table" style="grid-column: span 2;">
        <div class="skeleton-table-header"></div>
        <div class="skeleton-table-row" style="width: 85%"></div>
        <div class="skeleton-table-row" style="width: 60%"></div>
      </div>
    `;
    renderedUiGrid.classList.add('active');

    // Simulate progressive filling of data streams
    setTimeout(() => {
      if (activeMode !== 'expressive') return;
      statusTextOutput.textContent = "接收串流版面佈局... [神經表達流 UI]";
      outputLatencyDisplay.textContent = "延遲：110ms";
      
      // Morph chart heights smoothly
      const bars = renderedUiGrid.querySelectorAll('.skeleton-chart-bar');
      const heights = ["40%", "75%", "95%", "60%", "85%"];
      bars.forEach((bar, idx) => {
        bar.style.height = heights[idx];
      });
    }, 400);

    setTimeout(() => {
      if (activeMode !== 'expressive') return;
      statusTextOutput.textContent = "數據管線已綁定。處理完成。";
      outputLatencyDisplay.textContent = "延遲：172ms";
      
      // Let client hover trigger tactile response
      const bars = renderedUiGrid.querySelectorAll('.skeleton-chart-bar');
      bars.forEach((bar) => {
        bar.addEventListener('mouseenter', () => {
          bar.style.filter = "brightness(1.5)";
        });
        bar.addEventListener('mouseleave', () => {
          bar.style.filter = "none";
        });
      });
    }, 1000);

    // End loop and rotate to next prompt
    loopTimeout = setTimeout(() => {
      currentPromptIndex = (currentPromptIndex + 1) % prompts.length;
      resetAndRestart();
    }, 6000);
  }

  function runSimulationLoop() {
    const promptText = prompts[currentPromptIndex];
    let charIndex = 0;
    statusTextOutput.textContent = "監聽輸入資料流中...";

    function type() {
      if (charIndex < promptText.length) {
        typingPrompt.textContent += promptText.charAt(charIndex);
        charIndex++;
        loopTimeout = setTimeout(type, 30);
      } else {
        // Typing done, invoke flow
        isTransitioning = true;
        createParticles();
        
        loopTimeout = setTimeout(() => {
          if (activeMode === 'spinner') {
            renderSpinnerState();
          } else {
            renderExpressiveState();
          }
        }, 800);
      }
    }
    
    // Start typing
    loopTimeout = setTimeout(type, 500);
  }

  // Kick off
  runSimulationLoop();
}

/* ==========================================================================
   3. CLIENT DIAGNOSTIC FORM TERMINAL
   ========================================================================== */
function initDiagnosticForm() {
  const form = document.getElementById('hci-diagnostic-form');
  const formState = document.getElementById('booking-form-state');
  const successState = document.getElementById('booking-success-state');
  const terminalOutput = document.getElementById('success-terminal-output');
  const successCard = document.getElementById('success-message-card');
  const userDisplayEmail = document.getElementById('user-display-email');
  const resetBtn = document.getElementById('reset-form-btn');
  
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Read input info
    const email = document.getElementById('contact-email').value;
    const name = document.getElementById('contact-name').value;
    const role = document.getElementById('contact-role').value;
    const funding = document.getElementById('startup-funding').value;
    const detail = document.getElementById('pain-detail').value;
    
    // Gather checkboxes
    const checkedBoxes = document.querySelectorAll('input[name="pain-points"]:checked');
    const painPoints = Array.from(checkedBoxes).map(cb => cb.value);
    
    userDisplayEmail.textContent = email;
    
    // Transition layouts
    formState.classList.add('hidden');
    successState.classList.remove('hidden');
    successCard.classList.add('hidden');
    terminalOutput.innerHTML = "";

    // Trigger Asynchronous Backend Post
    let backendSyncStatus = 'pending';
    let dbRecordId = null;

    fetch('https://hci-week10.onrender.com/api/diagnostic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, role, email, funding, painPoints, detail })
    })
    .then(res => {
      if (!res.ok) throw new Error('Server returned non-200 status');
      return res.json();
    })
    .then(data => {
      if (data.success) {
        backendSyncStatus = 'success';
        dbRecordId = data.record.id;
      } else {
        backendSyncStatus = 'error';
      }
    })
    .catch(err => {
      console.error('[DH_Engine] Sync failed:', err);
      backendSyncStatus = 'error';
    });
    
    // Terminal logging lines (Traditional Chinese translations)
    const logSequence = [
      { text: "[DH_Engine] 偵測到用戶主機節點的診斷意圖。", type: "system" },
      { text: `[DH_Engine] 正在綁定憑證：${name} (${email})`, type: "system" },
      { text: `[DH_Engine] 設定目標參數：融資階段 = ${funding}`, type: "system" },
      { text: "[DH_Engine] 正在與本地 Express 伺服器建立握手協定...", type: "system" },
      // Index 4: Dynamic DB write status (inserted on execution)
      { text: "PENDING_DB_SYNC", type: "system", isDynamic: true },
      { text: "[DH_Engine] 正在探測客戶端應用程式介面... ", type: "system" },
      { text: "[DH_Engine] [成功] 已解析延遲審計路徑：HTTP/2 TLS 握手：14ms", type: "success" },
      { text: "[DH_Engine] [警告] 檢測到嚴重的認知負載過載 (超出審計上限 18 點)。", type: "error" },
      { text: "[DH_Engine] [警告] 平均 Token 串流等待時間：8600ms (轉圈圈流失風險極高)。", type: "error" },
      { text: "[DH_Engine] 開始執行意圖導向的互動減脂邏輯...", type: "system" },
      { text: "[DH_Engine] 重構黃金路徑：將 6 個複雜的輸入框精簡為 1 個漸進式骨架屏。", type: "success" },
      { text: "[DH_Engine] 正在合成 HCI 診斷規格書封包... OK", type: "system" },
      { text: "[DH_Engine] 正在將預約邀請路由至客戶端 SMTP 伺服器。", type: "system" },
      { text: "[DH_Engine] 診斷通道初始化完成。控制台日誌結束。管線狀態：空閒。", type: "success" }
    ];

    let lineIndex = 0;
    
    function printTerminalLine() {
      if (lineIndex < logSequence.length) {
        const log = logSequence[lineIndex];

        // Handle database dynamic log lines
        if (log.isDynamic && log.text === "PENDING_DB_SYNC") {
          if (backendSyncStatus === 'pending') {
            // Check again in 100ms
            setTimeout(printTerminalLine, 100);
            return;
          } else if (backendSyncStatus === 'success') {
            log.text = `[DH_Engine] [成功] 寫入本地 submissions.json 成功。記錄 ID: ${dbRecordId || '100X'}`;
            log.type = 'success';
          } else {
            log.text = "[DH_Engine] [警告] 本地伺服器資料庫寫入失敗。已啟用暫存快取機制。";
            log.type = 'error';
          }
        }

        const line = document.createElement('div');
        line.className = 'term-log-line';
        
        if (log.type === 'success') {
          line.classList.add('log-success');
        } else if (log.type === 'error') {
          line.classList.add('log-error');
        }
        
        line.textContent = log.text;
        terminalOutput.appendChild(line);
        
        // Auto-scroll terminal
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
        
        lineIndex++;
        // Dynamic wait times to feel like active calculation
        const delay = Math.random() * 200 + 80;
        setTimeout(printTerminalLine, delay);
      } else {
        // Complete logging, reveal the final warm partner notification card
        setTimeout(() => {
          successCard.classList.remove('hidden');
        }, 400);
      }
    }

    // Start console calculator stream
    setTimeout(printTerminalLine, 300);
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    successState.classList.add('hidden');
    formState.classList.remove('hidden');
  });
}

/* ==========================================================================
   4. SYSTEM METRICS STREAM
   ========================================================================== */
function initSystemMetrics() {
  const netPing = document.getElementById('network-ping');
  const footerPing = document.getElementById('footer-ping');
  const footerTime = document.getElementById('footer-time');

  // Random fluctuations in simulated ping to make the site feel "live"
  setInterval(() => {
    const val = Math.floor(Math.random() * 12 + 15);
    if (netPing) netPing.textContent = `RTT: ${val}ms`;
    if (footerPing) footerPing.textContent = `${val}ms`;
  }, 3000);

  // Digital clock for footer
  function updateTime() {
    if (!footerTime) return;
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    footerTime.textContent = `${hrs}:${mins}:${secs}`;
  }
  
  updateTime();
  setInterval(updateTime, 1000);
}
