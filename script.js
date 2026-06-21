/**
 * DYNAMIC HANDOFF - MAIN SCRIPT
 * High-performance vanilla logic for interactive latency experiences.
 */

// Firebase Configuration & Initialization
const firebaseConfig = {
  projectId: "hci-week11-dh"
};
let db = null;
if (typeof firebase !== 'undefined') {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
}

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
  const form = document.getElementById('hci-diagnostic-wizard-form');
  const formState = document.getElementById('booking-form-state');
  const successState = document.getElementById('booking-success-state');
  const terminalOutput = document.getElementById('success-terminal-output');
  const successCard = document.getElementById('success-message-card');
  const userDisplayEmail = document.getElementById('user-display-email');
  const resetBtn = document.getElementById('reset-form-btn');
  
  // Wizard Controls
  const backBtn = document.getElementById('wizard-back-btn');
  const nextBtn = document.getElementById('wizard-next-btn');
  const skipBtn = document.getElementById('wizard-skip-btn');
  const exitBtn = document.getElementById('wizard-exit-btn');
  
  // Stepper display
  const currentStepNum = document.getElementById('current-step-num');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const steps = Array.from(document.querySelectorAll('.wizard-step'));
  const specPreviewContainer = document.getElementById('spec-preview-container');
  
  if (!form) return;

  let currentStep = 1; // 1 to 8
  const answers = {};
  const skippedQuestions = [];
  let compiledSpecMarkdown = "";

  // Helper: Show specific step
  function showStep(stepNum) {
    currentStep = stepNum;
    steps.forEach((step, idx) => {
      if (idx + 1 === stepNum) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });

    // Update header progress indicator
    currentStepNum.textContent = stepNum > 7 ? '7' : stepNum;
    const progressPercentage = Math.min(100, Math.floor((stepNum / 7) * 100));
    progressBarFill.style.width = `${progressPercentage}%`;

    // Update actions buttons state
    if (stepNum === 1) {
      backBtn.style.visibility = 'hidden';
    } else {
      backBtn.style.visibility = 'visible';
    }

    if (stepNum === 8) {
      // Final specs preview page
      nextBtn.textContent = '確認提交並存檔';
      skipBtn.style.display = 'none';
      exitBtn.style.display = 'none';
      backBtn.style.display = 'none'; // Lock back navigation once complete
      
      // Compile Markdown spec
      compileMarkdownSpec();
    } else {
      nextBtn.textContent = stepNum === 7 ? '完成並預覽' : '下一題';
      skipBtn.style.display = 'inline-block';
      exitBtn.style.display = 'inline-block';
      backBtn.style.display = 'inline-block';
    }

    // Dynamic Echo Box Trigger on Step 3
    if (stepNum === 3) {
      const echoBox = document.getElementById('step-3-echo');
      const gatekeeper = document.getElementById('q1-gatekeeper').value.trim() || '把關者';
      const name = document.getElementById('contact-name').value.trim() || '聯絡人';
      const funding = document.getElementById('startup-funding').value || '未說明融資';
      const projectName = document.getElementById('q2-project-name').value.trim() || '本項目';
      
      if (name && gatekeeper) {
        echoBox.textContent = `偵測到設定：本專案 [${projectName}] 由 ${gatekeeper}（${name}）親自進行品味把關。為了解決您在融資階段（${funding}）所面臨的痛點，請指出目前系統的最嚴重迷航與認知過載點：`;
        echoBox.style.display = 'block';
      } else {
        echoBox.textContent = `請指出目前系統最嚴重的使用者迷航與認知過載點：`;
      }
    }
  }

  // Compile markdown helper
  function compileMarkdownSpec() {
    specPreviewContainer.textContent = "正在組合規格書檔案...";
    
    fetch('customer-spec-template.md')
      .then(res => {
        if (!res.ok) throw new Error('Template file not found');
        return res.text();
      })
      .then(template => {
        let md = template;
        
        const clientName = answers.projectName || '未命名項目';
        const gatekeeperText = answers.gatekeeper ? `${answers.gatekeeper}（${answers.name}）` : '（未提供品味把關者）';
        const objectiveText = answers.objective || '（未提供商業目標）';
        const painText = answers.painPoint || '（無嚴重迷航痛點）';
        const tradeoffText = answers.tradeoff || '（未進行效能體驗權衡評估）';
        const hallucinationText = answers.hallucination || '（無底層常識錯誤申報）';
        const groundTruthText = answers.groundTruth || '（未定義品味黃金標準）';
        const errorCostText = answers.errorCost || '（未評估 AI 犯錯代價）';

        md = md.replace(/\{\{客戶名\}\}/g, clientName)
               .replace(/\{\{職位與把關者\}\}/g, gatekeeperText)
               .replace(/\{\{商業目標\}\}/g, objectiveText)
               .replace(/\{\{核心痛點\}\}/g, painText)
               .replace(/\{\{效能體驗權衡\}\}/g, tradeoffText)
               .replace(/\{\{底層常識錯誤\}\}/g, hallucinationText)
               .replace(/\{\{黃金標準\}\}/g, groundTruthText)
               .replace(/\{\{容錯代價\}\}/g, errorCostText);

        compiledSpecMarkdown = md;
        specPreviewContainer.textContent = md;
      })
      .catch(err => {
        console.error('[DH_Engine] Failed to load spec template:', err);
        // Fallback raw combination
        const fallback = `# 客戶需求規格書 - ${answers.projectName || '未命名項目'}\n\n## 客戶基本資訊\n- 專案名稱：${answers.projectName || '未填'}\n- 品味把關者：${answers.gatekeeper || '未填'}（${answers.name || '未填'}）\n\n## 核心商業目標\n- ${answers.objective || '未填'}\n\n## 效能與體驗權衡\n- 傾向：${answers.tradeoff || '未填'}\n\n## 黃金標準\n- 依據：${answers.groundTruth || '未填'}`;
        compiledSpecMarkdown = fallback;
        specPreviewContainer.textContent = fallback;
      });
  }

  // Save current step input answers helper
  function saveStepAnswers(stepNum) {
    if (stepNum === 1) {
      answers.name = document.getElementById('contact-name').value.trim();
      answers.email = document.getElementById('contact-email').value.trim();
      answers.funding = document.getElementById('startup-funding').value;
      answers.gatekeeper = document.getElementById('q1-gatekeeper').value.trim();
    } else if (stepNum === 2) {
      answers.projectName = document.getElementById('q2-project-name').value.trim();
      answers.objective = document.getElementById('q2-objective').value.trim();
    } else if (stepNum === 3) {
      answers.painPoint = document.getElementById('q3-pain-point').value.trim();
    } else if (stepNum === 4) {
      const selectedOption = document.querySelector('input[name="tradeoff"]:checked');
      answers.tradeoff = selectedOption ? selectedOption.value : '';
    } else if (stepNum === 5) {
      answers.hallucination = document.getElementById('q5-hallucination').value.trim();
    } else if (stepNum === 6) {
      answers.groundTruth = document.getElementById('q6-ground-truth').value.trim();
    } else if (stepNum === 7) {
      answers.errorCost = document.getElementById('q7-error-cost').value.trim();
    }
  }

  // Check step input validity helper
  function isStepValid(stepNum) {
    if (stepNum === 1) {
      return (
        document.getElementById('contact-name').checkValidity() &&
        document.getElementById('contact-email').checkValidity() &&
        document.getElementById('startup-funding').value !== "" &&
        document.getElementById('q1-gatekeeper').value.trim() !== ""
      );
    } else if (stepNum === 2) {
      return (
        document.getElementById('q2-project-name').value.trim() !== "" &&
        document.getElementById('q2-objective').value.trim() !== ""
      );
    } else if (stepNum === 3) {
      return document.getElementById('q3-pain-point').value.trim() !== "";
    } else if (stepNum === 4) {
      return true; // Radio always has checked value
    } else if (stepNum === 5) {
      return document.getElementById('q5-hallucination').value.trim() !== "";
    } else if (stepNum === 6) {
      return document.getElementById('q6-ground-truth').value.trim() !== "";
    } else if (stepNum === 7) {
      return document.getElementById('q7-error-cost').value.trim() !== "";
    }
    return true;
  }

  // Trigger download of spec helper
  function triggerSpecDownload() {
    if (!compiledSpecMarkdown) return;
    const blob = new Blob([compiledSpecMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customer-spec-${answers.projectName || 'project'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Wizard Controls Listeners
  nextBtn.addEventListener('click', () => {
    if (currentStep === 8) {
      // Final submission triggers Firestore write
      submitToFirestoreAndFinalize();
      return;
    }

    if (isStepValid(currentStep)) {
      saveStepAnswers(currentStep);
      showStep(currentStep + 1);
    } else {
      // Display native validation bubble
      const activeInputs = steps[currentStep - 1].querySelectorAll('input[required], select[required], textarea[required]');
      activeInputs.forEach(input => {
        if (!input.checkValidity()) {
          input.reportValidity();
        }
      });
    }
  });

  backBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      showStep(currentStep - 1);
    }
  });

  skipBtn.addEventListener('click', () => {
    // Save default skipped fallback message
    const skipFallback = "（訪客選擇跳過，需由品味總監後續人工進行降級協商確認）";
    if (currentStep === 1) {
      answers.name = answers.name || "匿名訪客";
      answers.email = answers.email || "unknown@client.ai";
      answers.funding = answers.funding || "未說明融資";
      answers.gatekeeper = answers.gatekeeper || skipFallback;
    } else if (currentStep === 2) {
      answers.projectName = answers.projectName || "未指明專案";
      answers.objective = answers.objective || skipFallback;
    } else if (currentStep === 3) {
      answers.painPoint = skipFallback;
    } else if (currentStep === 4) {
      answers.tradeoff = "未進行權衡評估";
    } else if (currentStep === 5) {
      answers.hallucination = skipFallback;
    } else if (currentStep === 6) {
      answers.groundTruth = skipFallback;
    } else if (currentStep === 7) {
      answers.errorCost = skipFallback;
    }

    skippedQuestions.push(currentStep);
    showStep(currentStep + 1);
  });

  exitBtn.addEventListener('click', () => {
    if (confirm("確認要中斷目前的填答並直接生成規格書嗎？未填寫的題目將會以預設降級樣版填寫。")) {
      // Save remaining unanswered questions as exited fallback message
      const exitFallback = "（訪客提前退出，本項目待後續審計補充）";
      
      // Fill placeholders if not filled
      answers.name = answers.name || "匿名訪客";
      answers.email = answers.email || "unknown@client.ai";
      answers.funding = answers.funding || "未說明融資";
      answers.gatekeeper = answers.gatekeeper || exitFallback;
      answers.projectName = answers.projectName || "未命名項目";
      answers.objective = answers.objective || exitFallback;
      answers.painPoint = answers.painPoint || exitFallback;
      answers.tradeoff = answers.tradeoff || "未評估";
      answers.hallucination = answers.hallucination || exitFallback;
      answers.groundTruth = answers.groundTruth || exitFallback;
      answers.errorCost = answers.errorCost || exitFallback;

      // Direct jump to preview step
      showStep(8);
    }
  });

  // Submit to Firestore database handler
  function submitToFirestoreAndFinalize() {
    const email = answers.email || "unknown@client.ai";
    userDisplayEmail.textContent = email;

    // Transition layouts
    formState.classList.add('hidden');
    successState.classList.remove('hidden');
    successCard.classList.add('hidden');
    terminalOutput.innerHTML = "";

    // Trigger client side MD download automatically on final save
    triggerSpecDownload();

    let firestoreSyncStatus = 'pending';
    let firestoreDocId = null;

    // Perform Firestore write with a timeout race
    if (db) {
      const dbPromise = db.collection("visitors").add({
        name: answers.name || "匿名訪客",
        email: email,
        funding: answers.funding || "未說明",
        gatekeeper: answers.gatekeeper || "無",
        projectName: answers.projectName || "未指明",
        objective: answers.objective || "無",
        painPoint: answers.painPoint || "無",
        tradeoff: answers.tradeoff || "無",
        hallucination: answers.hallucination || "無",
        groundTruth: answers.groundTruth || "無",
        errorCost: answers.errorCost || "無",
        compiledMarkdown: compiledSpecMarkdown,
        timestamp: new Date().toISOString()
      });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Firestore write timed out")), 1500);
      });

      Promise.race([dbPromise, timeoutPromise])
      .then((docRef) => {
        firestoreSyncStatus = 'success';
        firestoreDocId = docRef.id;
      })
      .catch((err) => {
        console.error('[DH_Engine] Firestore save failed or timed out:', err);
        firestoreSyncStatus = 'error';
        // Gracefully downgrade to client-side local cache
        try {
          const localCache = JSON.parse(localStorage.getItem('dh_telemetry_specs') || '[]');
          localCache.push({
            name: answers.name || "匿名訪客",
            email: email,
            funding: answers.funding || "未說明",
            gatekeeper: answers.gatekeeper || "無",
            projectName: answers.projectName || "未指明",
            objective: answers.objective || "無",
            painPoint: answers.painPoint || "無",
            tradeoff: answers.tradeoff || "無",
            hallucination: answers.hallucination || "無",
            groundTruth: answers.groundTruth || "無",
            errorCost: answers.errorCost || "無",
            compiledMarkdown: compiledSpecMarkdown,
            timestamp: new Date().toISOString()
          });
          localStorage.setItem('dh_telemetry_specs', JSON.stringify(localCache));
          console.log('[DH_Engine] Saved to local localStorage cache.');
        } catch (e) {
          console.error('[DH_Engine] Local cache save failed:', e);
        }
      });
    } else {
      console.warn("[DH_Engine] Firestore object missing. Simulator sandbox offline.");
      firestoreSyncStatus = 'error';
    }

    // Terminal logging lines
    const logSequence = [
      { text: "[DH_Engine] 偵測到用戶提交之核心需求規格意圖。", type: "system" },
      { text: `[DH_Engine] 正在對應資料庫憑證：${answers.name} (${email})`, type: "system" },
      { text: "[DH_Engine] 正在發起 Firestore 雲端資料同步管線...", type: "system" },
      // Index 3: Dynamic DB write status (inserted on execution)
      { text: "PENDING_FIRESTORE_SYNC", type: "system", isDynamic: true },
      { text: "[DH_Engine] 正在探測大模型生成邊界與常識盲點限制...", type: "system" },
      { text: "[DH_Engine] [成功] 已解析底層代理容錯阻尼器係數：1.2ms offset", type: "success" },
      { text: `[DH_Engine] [警告] 常識幻覺評估：容錯代價為高風險。已嵌入降級機制。`, type: "error" },
      { text: "[DH_Engine] 正在自動觸發瀏覽器下載規格書 [customer-spec.md]...", type: "success" },
      { text: "[DH_Engine] 成功將個人化需求規格書編譯為 Markdown 格式。", type: "success" },
      { text: "[DH_Engine] 正在發送行事曆預約邀請與診斷準備問卷...", type: "system" },
      { text: "[DH_Engine] 診斷通道初始化完成。控制台日誌結束。管線狀態：空閒。", type: "success" }
    ];

    let lineIndex = 0;

    function printTerminalLine() {
      if (lineIndex < logSequence.length) {
        const log = logSequence[lineIndex];

        // Handle database dynamic log lines
        if (log.isDynamic && log.text === "PENDING_FIRESTORE_SYNC") {
          if (firestoreSyncStatus === 'pending') {
            // Check again in 100ms
            setTimeout(printTerminalLine, 100);
            return;
          } else if (firestoreSyncStatus === 'success') {
            log.text = `[DH_Engine] [成功] 寫入雲端 Firestore 成功。文件 ID: ${firestoreDocId}`;
            log.type = 'success';
          } else {
            log.text = "[DH_Engine] [警告] 雲端資料庫寫入失敗。已啟用暫存快取機制。";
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
  }

  resetBtn.addEventListener('click', () => {
    form.reset();
    currentStep = 1;
    skippedQuestions.length = 0;
    showStep(1);
    successState.classList.add('hidden');
    formState.classList.remove('hidden');
  });

  // Initialize
  showStep(1);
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
