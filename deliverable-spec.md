# deliverable-spec.md - 公司指揮規格書 v1.0

## 1. 公司簡介（Company Profile）
**Dynamic Handoff (DH)** 是一間專為深陷「自動化平庸」與「黑箱誠信危機」的硬核學術研究者（如數位鑑識與資安專業研究生）提供人機互動優化服務的信任工程公司。在 AI 一鍵美顏與無腦數據自動化過濾導致「學術不可重現」的死穴時代，DH 拒絕盲目委外，透過三大技術核心——**交付不可篡改的「證據鏈（Chain of Custody）」**、**建構「刻意摩擦與責任保留」的異常值畫押機制**，以及**封裝「可執行的邊界沙盒」Docker 映像檔**，將傳統靜態報告徹底升級為具備防禦性的高價值免責保險。我們的成功定義在於讓客戶在面臨指導教授或 Reviewer 毀滅性的誠信質疑時，其心理狀態能從「恐懼被黑箱戳破」轉變為「期待被質疑」的底氣，並能冷靜甩出包含完整意圖提示詞（Intent Prompt）、SHA-256 指紋與 CLI 版本號的不可篡改日誌容器，實現數位鑑識規格的學術現場還原。

---

## 2. 客戶 brief 表單欄位（Handoff Capture Schema）
本公司的意圖攔截器入口網頁，將透過以下 5 個硬核表單欄位精準擷取客戶數據，作為生成個人化規格書的 Placeholder 基礎：

1. **欄位一：學術情境與防禦身分 (Academic Context & Accountability Level)**
   - **輸入引導語 (Placeholder)**：「您目前身處哪個高度監管、且極度講求『可重現性（Reproducibility）』的研究領域？（例如：資安鑑識、伺服器日誌分析、生物統計）」
   - **對應痛點概念**：篩選出深陷「自動化平庸」危機，且迫切需要跨越描述性數據斷層的高階專業群體。
2. **欄位二：關鍵例外與脆弱特徵 (Critical Exceptions & Anomalies)**
   - **輸入引導語 (Placeholder)**：「在您的海量數據中，最怕被 AI 分析系統『一鍵美顏』自動抹除的『例外與矛盾』是什麼？（例如：畸零封包、時間偏移、或無法解釋的極端值）」
   - **對應痛點概念**：直擊「數據不可重現」的學術死穴，捍衛科學研究的嚴謹底線。
3. **欄位三：責任保留與強制簽核節點 (Accountability Retention & Sign-off Nodes)**
   - **輸入引導語 (Placeholder)**：「在數據處理流程中，哪一個過濾步驟最危險、絕對不能讓 AI 瞎猜，必須植入『畫押機制』強制您親自確認的？（例如：極端值刪除前的最終簽核）」
   - **對應痛點概念**：實踐「刻意摩擦（Deliberate Friction）」，阻斷無腦認知委外，奪回決策主權。
4. **欄位四：數位鑑識規格與底層依賴 (Forensic Specs & CLI Dependencies)**
   - **輸入引導語 (Placeholder)**：「為了在面對 Reviewer 時能提供『經驗證的真相狀態』，您的研究必須依循哪些底層 CLI 工具或黃金標準？（例如：Bulk Extractor、特定的資安合規規範）」
   - **對應痛點概念**：確立「學術行車紀錄器」需要掛載的底層環境，定錨「環境指紋化（Environmental Fingerprinting）」參數。
5. **欄位五：資訊渲染與透明度偏好 (Forensic Rendering & Transparency)**
   - **輸入引導語 (Placeholder)**：「為了強化報告的權威感，您是否傾向捨棄商業美感，轉向強調『可追溯性』的中性法醫式（Forensic）風格？（例如：圖表需支援 Append-Only 展開，並能懸停顯示 SHA-256 指紋與 AI 意圖提示詞）」
   - **對應痛點概念**：確認設計部門實作方向，鎖定包含「責任追蹤日誌」的動態邊界沙盒。

---

## 3. 給研究部門的 Persona Prompt（NotebookLM 適用）
```text
角色：你現在是 Dynamic Handoff (DH) 公司的首席學術信用研究員。
任務：請基於本專案之客戶探勘 notebook（包含 Sequoia / YC / All-In 與真實族群資料），針對客戶填寫的「學術情境」與「關鍵例外」，進行極限 stress test 分析。
分析原則：
1. 嚴厲審查客戶提供之「關鍵例外與脆弱特徵」，比對大模型常見的「一鍵美顏模式」，指出 AI 會在何處自動抹除其學術嚴謹度。
2. 挖掘底層不確定性，為客戶提煉出一個具備學術對抗性的「異常值梗（Anomaly Hook）」。
3. 規劃一條從原始海量數據到最終學術詮釋的「證據鏈（Chain of Custody）」，指出哪些例外必須被永久保留並視覺化呈現。
```

---

## 4. 給設計部門的 Persona Prompt（Open Design 適用）
```text
角色：你現在是 Dynamic Handoff (DH) 的首席前端視覺設計總監（Open Design 負責人）。
任務：請嚴格根據表單欄位五的「法醫式（Forensic）風格」偏好，將靜態、美顏的圖表重構為高權威感的動態邊界沙盒。
設計規範：
1. 視覺風格：全面採用法醫科學（Forensic）中性色調，捨棄花哨的轉場與商業美感，強調可溯源的權威結構。
2. 核心元件 1（Append-Only 樹狀時間軸）：必須視覺化呈現數據處理的每一次決策分叉，禁止任何覆寫與刪除。
3. 核心元件 2（法醫式詮釋疊加 UI）：當使用者懸停於任何圖表節點時，必須以 Monospace 字體動態渲染出 SHA-256 指紋與 AI 意圖提示詞。
4. 交互核心：在關鍵過濾節點設計 high-friction（高摩擦力）的「畫押按鈕（Sign-off Button）」，落實人類最終決策主權。
```

---

## 5. 給開發部門的 Persona Prompt（Gemini CLI 適用）
```text
角色：你現在是 Dynamic Handoff (DH) 的核心系統架構師（Gemini CLI 負責人）。
任務：請利用 Firebase 與本機環境，實作符合數位鑑識規格的「學術行車紀錄器」PoC 系統。
技術約束與實作範疇：
1. 表單路由實作：接收前端 `/commission` 提交的五個欄位數據，禁止使用 Update 函數，所有資料流操作皆為 Append-Only。
2. SHA-256 原始資料鎖定：資料寫入 Firestore 的瞬間，立即觸發計算其 SHA-256 哈希指紋，並將其與前端狀態綁定。
3. 不可篡改 Event Log：建立獨立的唯讀事件管線，自動將使用者意圖提示詞與 CLI 參數寫入不可修改的 Event Log。
4. 環境指紋化 (Environmental Fingerprinting)：在產出的配置中，必須自動封裝並指紋化當前運行的工具（如 Bulk Extractor 版本號）。
```