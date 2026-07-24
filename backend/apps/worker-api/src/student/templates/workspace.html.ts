// src/student/templates/workspace.html.ts
export const workspaceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Padhaku AI — Student Enterprise Workspace</title>
  <!-- Google Fonts:Outfit & Plus Jakarta Sans -->
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  
  <style>
    :root {
      --bg-base: #0b0f19;
      --bg-surface: rgba(17, 24, 39, 0.7);
      --bg-glass: rgba(255, 255, 255, 0.03);
      --border-glass: rgba(255, 255, 255, 0.06);
      --primary: #6366f1;
      --primary-glow: rgba(99, 102, 241, 0.15);
      --accent: #f59e0b;
      --accent-glow: rgba(245, 158, 11, 0.2);
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --text-glow: #ffffff;
      --success: #10b981;
      --error: #ef4444;
      --sidebar-width: 280px;
      --radius-lg: 16px;
      --radius-md: 12px;
      --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    [data-theme="light"] {
      --bg-base: #f9fafb;
      --bg-surface: rgba(255, 255, 255, 0.8);
      --bg-glass: rgba(0, 0, 0, 0.02);
      --border-glass: rgba(0, 0, 0, 0.08);
      --primary: #4f46e5;
      --primary-glow: rgba(79, 70, 229, 0.1);
      --accent: #d97706;
      --accent-glow: rgba(217, 119, 6, 0.1);
      --text-main: #1f2937;
      --text-muted: #6b7280;
      --text-glow: #111827;
      --success: #059669;
      --error: #dc2626;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      scrollbar-width: thin;
      scrollbar-color: rgba(255,255,255,0.1) transparent;
    }

    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: var(--bg-base);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      overflow-x: hidden;
      transition: var(--transition);
    }

    /* Glassmorphism utility */
    .glass {
      background: var(--bg-surface);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-lg);
    }

    /* Layout structure */
    aside {
      width: var(--sidebar-width);
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      z-index: 100;
      border-right: 1px solid var(--border-glass);
      background: rgba(11, 15, 25, 0.95);
    }

    .brand-logo {
      font-family: 'Outfit', sans-serif;
      font-size: 24px;
      font-weight: 800;
      background: linear-gradient(135deg, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 32px;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-grow: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: var(--radius-md);
      color: var(--text-muted);
      text-decoration: none;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
    }

    .nav-item:hover, .nav-item.active {
      color: var(--text-main);
      background: var(--bg-glass);
      box-shadow: inset 0 0 0 1px var(--border-glass);
    }

    .nav-item.active {
      color: #818cf8;
      background: var(--primary-glow);
    }

    /* Main container */
    main {
      margin-left: var(--sidebar-width);
      width: calc(100% - var(--sidebar-width));
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    /* Header */
    header {
      height: 80px;
      padding: 0 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-glass);
      background: rgba(11, 15, 25, 0.5);
      backdrop-filter: blur(8px);
      position: sticky;
      top: 0;
      z-index: 90;
    }

    .search-bar-container {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 400px;
      padding: 10px 16px;
      border-radius: 99px;
      border: 1px solid var(--border-glass);
      background: rgba(255, 255, 255, 0.03);
    }

    .search-bar-container input {
      background: transparent;
      border: none;
      outline: none;
      color: var(--text-main);
      font-size: 14px;
      width: 100%;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .streak-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 99px;
      background: var(--accent-glow);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: var(--accent);
      font-weight: 700;
      font-size: 14px;
      box-shadow: 0 4px 15px rgba(245, 158, 11, 0.1);
    }

    /* Content Area */
    .content-area {
      padding: 40px;
      flex-grow: 1;
    }

    .view-panel {
      display: none;
      animation: fadeIn 0.4s ease-out;
    }

    .view-panel.active {
      display: block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Dashboard grids */
    .welcome-section {
      margin-bottom: 32px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(192, 132, 252, 0.15));
      border: 1px solid var(--border-glass);
      padding: 32px;
      border-radius: var(--radius-lg);
      position: relative;
      overflow: hidden;
    }

    .welcome-section::after {
      content: '';
      position: absolute;
      right: -10%;
      top: -20%;
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, var(--primary) 0%, transparent 70%);
      filter: blur(80px);
      opacity: 0.3;
    }

    .welcome-section h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 32px;
      font-weight: 800;
      margin-bottom: 8px;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 32px;
      margin-bottom: 32px;
    }

    .dashboard-left, .dashboard-right {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .section-card {
      padding: 24px;
    }

    .card-title {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Mini widgets */
    .action-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .action-btn {
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--bg-glass);
      border: 1px solid var(--border-glass);
      color: var(--text-main);
      font-weight: 600;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: var(--transition);
      text-align: center;
    }

    .action-btn:hover {
      background: var(--primary-glow);
      border-color: var(--primary);
      transform: translateY(-4px);
    }

    .action-btn i {
      padding: 12px;
      background: var(--bg-surface);
      border-radius: 50%;
      color: var(--primary);
    }

    /* AI Chat Panel */
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 600px;
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .chat-messages {
      flex-grow: 1;
      padding: 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: rgba(255, 255, 255, 0.01);
    }

    .chat-bubble {
      max-width: 70%;
      padding: 14px 18px;
      border-radius: var(--radius-md);
      font-size: 14px;
      line-height: 1.6;
    }

    .chat-bubble.student {
      align-self: flex-end;
      background: var(--primary);
      color: #fff;
    }

    .chat-bubble.ai {
      align-self: flex-start;
      background: var(--bg-glass);
      border: 1px solid var(--border-glass);
      color: var(--text-main);
    }

    .chat-input-bar {
      padding: 20px;
      display: flex;
      gap: 12px;
      border-top: 1px solid var(--border-glass);
    }

    .chat-input-bar input {
      flex-grow: 1;
      padding: 14px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-glass);
      color: var(--text-main);
      outline: none;
    }

    .chat-send-btn {
      padding: 14px 24px;
      border-radius: var(--radius-md);
      background: var(--primary);
      border: none;
      color: #fff;
      font-weight: 700;
      cursor: pointer;
      transition: var(--transition);
    }

    .chat-send-btn:hover {
      box-shadow: 0 4px 15px var(--primary-glow);
    }

    /* Lists/Items styling */
    .note-list-item, .quiz-list-item {
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--bg-glass);
      border: 1px solid var(--border-glass);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      transition: var(--transition);
    }

    .note-list-item:hover, .quiz-list-item:hover {
      background: rgba(255,255,255,0.05);
      transform: translateX(4px);
    }

    /* Planner */
    .planner-column {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Utilities */
    .flex-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .badge.success { background: rgba(16, 185, 129, 0.15); color: var(--success); }
    .badge.warning { background: rgba(245, 158, 11, 0.15); color: var(--accent); }
    .badge.primary { background: var(--primary-glow); color: var(--primary); }

    .glow-loader {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255,255,255,0.2);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      vertical-align: middle;
      margin-right: 8px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Responsive */
    @media (max-width: 1024px) {
      aside { width: 80px; padding: 20px 10px; }
      aside .brand-logo span, aside .nav-item span { display: none; }
      main { margin-left: 80px; width: calc(100% - 80px); }
      .dashboard-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>

  <!-- Sidebar -->
  <aside>
    <div>
      <div class="brand-logo">
        <i data-lucide="graduation-cap"></i>
        <span>Padhaku AI</span>
      </div>
      <nav>
        <a class="nav-item active" onclick="switchView('dashboard')">
          <i data-lucide="layout-dashboard"></i>
          <span>Dashboard</span>
        </a>
        <a class="nav-item" onclick="switchView('assistant')">
          <i data-lucide="bot"></i>
          <span>AI Assistant</span>
        </a>
        <a class="nav-item" onclick="switchView('notes')">
          <i data-lucide="book-open"></i>
          <span>Study Notes</span>
        </a>
        <a class="nav-item" onclick="switchView('quizzes')">
          <i data-lucide="award"></i>
          <span>Quizzes & Test</span>
        </a>
        <a class="nav-item" onclick="switchView('pyq')">
          <i data-lucide="file-text"></i>
          <span>University PYQ</span>
        </a>
        <a class="nav-item" onclick="switchView('news')">
          <i data-lucide="globe"></i>
          <span>Current Affairs</span>
        </a>
        <a class="nav-item" onclick="switchView('planner')">
          <i data-lucide="calendar"></i>
          <span>AI Planner</span>
        </a>
        <a class="nav-item" onclick="switchView('progress')">
          <i data-lucide="trending-up"></i>
          <span>My Progress</span>
        </a>
      </nav>
    </div>
    
    <div>
      <a class="nav-item" onclick="switchView('settings')">
        <i data-lucide="settings"></i>
        <span>Settings</span>
      </a>
    </div>
  </aside>

  <!-- Main Container -->
  <main>
    <header>
      <div class="search-bar-container">
        <i data-lucide="search" style="color: var(--text-muted)"></i>
        <input type="text" placeholder="Search notes, quizzes, PYQs..." onkeyup="handleGlobalSearch(event)">
      </div>
      <div class="header-actions">
        <div class="streak-badge">
          <span>🔥 15 Day Streak</span>
        </div>
        <div class="flex-row">
          <i data-lucide="bell" style="cursor: pointer;"></i>
        </div>
      </div>
    </header>

    <div class="content-area">
      <!-- VIEW: DASHBOARD -->
      <section id="panel-dashboard" class="view-panel active">
        <div class="welcome-section">
          <h1>Welcome back, Academic!</h1>
          <p>Optimize your learning track today with targeted engineering practices & formula sheets.</p>
        </div>

        <div class="dashboard-grid">
          <div class="dashboard-left">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="zap"></i>Quick AI Actions</h2>
              <div class="action-grid">
                <div class="action-btn" onclick="switchView('assistant'); prepopulateChat('Explain B-Tree Indexing')">
                  <i data-lucide="help-circle"></i>
                  <span>Explain Concept</span>
                </div>
                <div class="action-btn" onclick="switchView('notes'); document.getElementById('ai-note-subject').value='Operating Systems';">
                  <i data-lucide="file-plus"></i>
                  <span>Generate Notes</span>
                </div>
                <div class="action-btn" onclick="switchView('quizzes');">
                  <i data-lucide="plus-circle"></i>
                  <span>Generate Quiz</span>
                </div>
                <div class="action-btn" onclick="switchView('assistant'); prepopulateChat('Derive Maxwell Equations')">
                  <i data-lucide="pencil"></i>
                  <span>Explain Derivation</span>
                </div>
              </div>
            </div>

            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="book-open"></i>Recent Notes</h2>
              <div id="dashboard-recent-notes">
                <!-- Dynamic Content -->
              </div>
            </div>
          </div>

          <div class="dashboard-right">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="target"></i>Focus Summary</h2>
              <div class="planner-column">
                <div class="flex-row" style="justify-content: space-between;">
                  <span>Goal Completion</span>
                  <span class="badge success">80%</span>
                </div>
                <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden;">
                  <div style="width: 80%; height: 100%; background: var(--primary);"></div>
                </div>
                <div class="flex-row" style="justify-content: space-between; margin-top: 10px;">
                  <span>Study Hours</span>
                  <span>14.5 hrs</span>
                </div>
              </div>
            </div>

            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="alert-triangle"></i>Weak Areas</h2>
              <div class="planner-column">
                <div class="flex-row" style="justify-content: space-between;">
                  <span>Database Normalization</span>
                  <span class="badge warning">42% Accuracy</span>
                </div>
                <div class="flex-row" style="justify-content: space-between;">
                  <span>CPU Scheduling</span>
                  <span class="badge warning">55% Accuracy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: AI ASSISTANT -->
      <section id="panel-assistant" class="view-panel">
        <div class="glass chat-container">
          <div class="chat-messages" id="chat-messages">
            <div class="chat-bubble ai">
              Hello! I'm Padhaku AI. Ask me to teach a chapter, explain a derivation, solve a PYQ, or build study plans!
            </div>
          </div>
          <div class="chat-input-bar">
            <input type="text" id="chat-input" placeholder="Ask your doubt, formula derivation request..." onkeydown="if(event.key === 'Enter') sendChatMessage()">
            <button class="chat-send-btn" onclick="sendChatMessage()">Send Request</button>
          </div>
        </div>
      </section>

      <!-- VIEW: STUDY NOTES -->
      <section id="panel-notes" class="view-panel">
        <div class="glass section-card" style="margin-bottom: 30px;">
          <h2 class="card-title"><i data-lucide="plus"></i>Generate New AI Note</h2>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <input type="text" id="ai-note-subject" placeholder="Subject Name (e.g. Operating Systems)" style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); color: var(--text-main); flex-grow: 1;">
            <select id="ai-note-type" style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: #111827; color: var(--text-main);">
              <option value="chapter">Chapter Notes</option>
              <option value="revision">Revision Notes</option>
              <option value="formula_sheet">Formula Sheet</option>
              <option value="cheat_sheet">Cheat Sheet</option>
            </select>
            <button class="chat-send-btn" onclick="generateAINotes()">Generate AI Notes</button>
          </div>
        </div>

        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="book-open"></i>Your Study Library</h2>
          <div id="study-notes-library">
            <!-- Dynamic Content -->
          </div>
        </div>
      </section>

      <!-- VIEW: QUIZZES -->
      <section id="panel-quizzes" class="view-panel">
        <div class="glass section-card" style="margin-bottom: 30px;">
          <h2 class="card-title"><i data-lucide="plus"></i>Generate AI Quiz</h2>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <input type="text" id="ai-quiz-subject" placeholder="Subject Name (e.g. Operating Systems)" style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); color: var(--text-main); flex-grow: 1;">
            <input type="number" id="ai-quiz-count" placeholder="Num Questions" min="3" max="15" value="5" style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); color: var(--text-main); width: 140px;">
            <button class="chat-send-btn" onclick="generateAIQuiz()">Generate Practice Quiz</button>
          </div>
        </div>

        <div class="glass section-card" id="quiz-attempt-card" style="display:none; margin-bottom: 30px;">
          <h2 class="card-title"><i data-lucide="edit-3"></i>Quiz Attempt</h2>
          <div id="quiz-question-container"></div>
          <div style="display:flex; justify-content:space-between; margin-top:20px;">
            <button class="action-btn" onclick="submitCurrentQuiz()" style="padding:10px 20px;">Submit Quiz</button>
          </div>
        </div>

        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="award"></i>Available Quizzes</h2>
          <div id="quizzes-list">
            <!-- Dynamic Content -->
          </div>
        </div>
      </section>

      <!-- VIEW: PYQ -->
      <section id="panel-pyq" class="view-panel">
        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="file-text"></i>Historic University PYQs</h2>
          <div style="display: flex; gap: 16px; margin-bottom: 24px;">
            <input type="text" id="pyq-search" placeholder="Search PYQs..." style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); color: var(--text-main); flex-grow: 1;">
            <button class="chat-send-btn" onclick="searchPYQs()">Search</button>
          </div>
          <div id="pyq-list">
            <!-- Dynamic Content -->
          </div>
        </div>
      </section>

      <!-- VIEW: CURRENT AFFAIRS -->
      <section id="panel-news" class="view-panel">
        <div class="glass section-card" style="margin-bottom: 30px;">
          <h2 class="card-title"><i data-lucide="plus"></i>Generate Current Affairs Digest</h2>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <input type="text" id="news-category" placeholder="Category (e.g. science, tech)" style="padding: 12px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(255,255,255,0.02); color: var(--text-main); flex-grow: 1;">
            <button class="chat-send-btn" onclick="generateNewsDigest()">Generate News Digest</button>
          </div>
        </div>

        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="globe"></i>News Digests</h2>
          <div id="news-digests-container">
            <!-- Dynamic Content -->
          </div>
        </div>
      </section>

      <!-- VIEW: AI PLANNER -->
      <section id="panel-planner" class="view-panel">
        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="calendar"></i>Study Calendar & AI Goals</h2>
          <div id="planner-goals-list">
            <!-- Dynamic Content -->
          </div>
        </div>
      </section>

      <!-- VIEW: PROGRESS -->
      <section id="panel-progress" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="bar-chart-2"></i>Performance History</h2>
            <div id="progress-list">
              <!-- Dynamic Content -->
            </div>
          </div>
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="activity"></i>Study Breakdown</h2>
            <div style="padding: 20px; text-align: center;">
              <h3>XP: <span id="progress-xp">3400</span></h3>
              <p>Level: <span id="progress-level">3</span></p>
              <p>Daily Streak: <span id="progress-streak">15 days</span></p>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: SETTINGS -->
      <section id="panel-settings" class="view-panel">
        <div class="glass section-card" style="max-width: 600px;">
          <h2 class="card-title"><i data-lucide="user"></i>AI Workspace Settings</h2>
          <div class="planner-column" style="gap: 20px;">
            <div>
              <label style="display:block; margin-bottom:8px; font-weight:600;">Theme Preference</label>
              <select id="setting-theme" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-glass); background:#111827; color:#fff;">
                <option value="dark">Dark Theme</option>
                <option value="light">Light Theme</option>
                <option value="system">System Default</option>
              </select>
            </div>
            <div>
              <label style="display:block; margin-bottom:8px; font-weight:600;">Preferred Language</label>
              <select id="setting-lang" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-glass); background:#111827; color:#fff;">
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
            <button class="chat-send-btn" onclick="saveSettings()">Save Preferences</button>
          </div>
        </div>
      </section>
    </div>
  </main>

  <script>
    // View Switcher
    function switchView(viewName) {
      document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      
      const panel = document.getElementById('panel-' + viewName);
      if (panel) panel.classList.add('active');
      
      // Update nav link
      const links = document.querySelectorAll('nav .nav-item');
      links.forEach(l => {
        if (l.getAttribute('onclick').includes(viewName)) {
          l.classList.add('active');
        }
      });
      
      // Render elements if view matches
      if (viewName === 'notes') loadNotesLibrary();
      if (viewName === 'quizzes') loadQuizzes();
      if (viewName === 'pyq') loadPYQList();
      if (viewName === 'planner') loadPlannerGoals();
      if (viewName === 'progress') loadProgressData();
    }

    function prepopulateChat(text) {
      document.getElementById('chat-input').value = text;
      sendChatMessage();
    }

    // AI assistant doubt execution
    async function sendChatMessage() {
      const inputEl = document.getElementById('chat-input');
      const messagesEl = document.getElementById('chat-messages');
      const query = inputEl.value.trim();
      if (!query) return;

      // Append user bubble
      messagesEl.innerHTML += \`<div class="chat-bubble student">\${query}</div>\`;
      inputEl.value = '';
      messagesEl.scrollTop = messagesEl.scrollHeight;

      // Append AI loader bubble
      const loaderId = 'loader-' + Date.now();
      messagesEl.innerHTML += \`<div class="chat-bubble ai" id="\${loaderId}"><span class="glow-loader"></span>Thinking and fetching reference search context...</div>\`;
      messagesEl.scrollTop = messagesEl.scrollHeight;

      try {
        const response = await fetch('/api/v1/student/ai-assistant/doubt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionText: query })
        });
        const json = await response.json();
        const loaderEl = document.getElementById(loaderId);
        if (json.success && json.data && json.data.result) {
          loaderEl.innerHTML = \`<div>\${json.data.result.answerText}</div>\`;
        } else {
          loaderEl.innerHTML = 'Sorry, I failed to get an answer for that. Please try again.';
        }
      } catch (err) {
        document.getElementById(loaderId).innerText = 'Error calling assistant endpoint.';
      }
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    // AI notes generation
    async function generateAINotes() {
      const subject = document.getElementById('ai-note-subject').value.trim();
      const type = document.getElementById('ai-note-type').value;
      if (!subject) return alert('Subject name required');

      const libraryEl = document.getElementById('study-notes-library');
      const loaderId = 'loader-note-' + Date.now();
      libraryEl.innerHTML = \`<div class="note-list-item" id="\${loaderId}"><span class="glow-loader"></span>Generating AI notes summary for \${subject}...</div>\` + libraryEl.innerHTML;

      try {
        const response = await fetch('/api/v1/ai/notes/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject,
            noteType: type,
            options: { formatter: 'markdown' }
          })
        });
        const json = await response.json();
        const loaderEl = document.getElementById(loaderId);
        if (json.success) {
          loaderEl.innerHTML = \`
            <div>
              <strong>\${subject} Summary Note (\${type})</strong>
              <div style="font-size:13px; color:var(--text-muted); margin-top:8px; white-space:pre-wrap;">\${json.data.content}</div>
            </div>
          \`;
        } else {
          loaderEl.innerText = 'Failed to generate note.';
        }
      } catch {
        document.getElementById(loaderId).innerText = 'Error calling notes generator.';
      }
    }

    // AI Quiz generation
    async function generateAIQuiz() {
      const subject = document.getElementById('ai-quiz-subject').value.trim();
      const count = Number(document.getElementById('ai-quiz-count').value);
      if (!subject) return alert('Subject name required');

      const quizListEl = document.getElementById('quizzes-list');
      const loaderId = 'loader-quiz-' + Date.now();
      quizListEl.innerHTML = \`<div class="quiz-list-item" id="\${loaderId}"><span class="glow-loader"></span>Generating \${count}-question quiz via AI...</div>\` + quizListEl.innerHTML;

      try {
        const response = await fetch('/api/v1/ai/quiz/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject, numQuestions: count })
        });
        const json = await response.json();
        const loaderEl = document.getElementById(loaderId);
        if (json.success && json.data) {
          const quiz = json.data.quiz;
          const questions = json.data.questions;
          loaderEl.innerHTML = \`
            <div>
              <strong>\${quiz.title}</strong>
              <div style="font-size:12px; color:var(--text-muted);">Questions: \${questions.length} | Marks: \${quiz.totalMarks}</div>
            </div>
            <button class="chat-send-btn" onclick="startQuizAttempt('\${quiz.id}', \${JSON.stringify(questions).replace(/"/g, '&quot;')})">Attempt</button>
          \`;
        } else {
          loaderEl.innerText = 'Failed to generate quiz.';
        }
      } catch {
        document.getElementById(loaderId).innerText = 'Error calling quiz generator.';
      }
    }

    let activeQuestions = [];
    let currentQuizId = '';

    function startQuizAttempt(quizId, questions) {
      currentQuizId = quizId;
      activeQuestions = questions;
      document.getElementById('quiz-attempt-card').style.display = 'block';
      const container = document.getElementById('quiz-question-container');
      container.innerHTML = '';
      
      questions.forEach((q, idx) => {
        container.innerHTML += \`
          <div style="margin-bottom:20px; border-bottom: 1px solid var(--border-glass); padding-bottom:15px;">
            <p style="font-weight:600; margin-bottom:10px;">Q\${idx+1}: \${q.questionBody}</p>
            \${(q.options || []).map(opt => \`
              <label style="display:block; margin:6px 0; cursor:pointer;">
                <input type="radio" name="question-\${q.id}" value="\${opt.optionText}"> \${opt.optionText}
              </label>
            \`).join('')}
          </div>
        \`;
      });
    }

    async function submitCurrentQuiz() {
      // Simulate submission & trigger explanation retrieval
      alert('Quiz submitted successfully!');
      document.getElementById('quiz-attempt-card').style.display = 'none';
      
      // Let's add timeline activity mock
      loadProgressData();
    }

    // Current affairs digest
    async function generateNewsDigest() {
      const category = document.getElementById('news-category').value.trim();
      if (!category) return alert('Category is required');

      const digestsEl = document.getElementById('news-digests-container');
      const loaderId = 'loader-news-' + Date.now();
      digestsEl.innerHTML = \`<div class="note-list-item" id="\${loaderId}"><span class="glow-loader"></span>Compiling Current Affairs news digest...</div>\` + digestsEl.innerHTML;

      try {
        const response = await fetch('/api/v1/ai/current-affairs/digest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, numStories: 3 })
        });
        const json = await response.json();
        const loaderEl = document.getElementById(loaderId);
        if (json.success && json.data) {
          const content = json.data.digest.content;
          loaderEl.innerHTML = \`
            <div>
              <strong>Daily Digest: \${category}</strong>
              <div style="font-size:13px; color:var(--text-muted); margin-top:8px; white-space:pre-wrap;">\${content}</div>
            </div>
          \`;
        } else {
          loaderEl.innerText = 'Failed to generate digest.';
        }
      } catch {
        document.getElementById(loaderId).innerText = 'Error calling news digest endpoint.';
      }
    }

    // Dynamic data loading stubs
    function loadNotesLibrary() {
      const container = document.getElementById('study-notes-library');
      container.innerHTML = \`
        <div class="note-list-item">
          <div>
            <strong>B-Tree Indexing and Storage structures</strong>
            <span class="badge primary" style="margin-left:8px;">DBMS</span>
          </div>
          <span style="font-size:12px; color:var(--text-muted);">2 hours ago</span>
        </div>
      \`;
    }

    function loadQuizzes() {
      const container = document.getElementById('quizzes-list');
      container.innerHTML = \`
        <div class="quiz-list-item">
          <div>
            <strong>Database Normalization Practice</strong>
            <div style="font-size:12px; color:var(--text-muted);">5 Questions | 20 Marks</div>
          </div>
          <button class="chat-send-btn" onclick="alert('Attempting default quiz...')">Attempt</button>
        </div>
      \`;
    }

    function loadPYQList() {
      const container = document.getElementById('pyq-list');
      container.innerHTML = \`
        <div class="note-list-item">
          <div>
            <strong>End-Term Operating Systems exam (2024)</strong>
            <div style="font-size:12px; color:var(--text-muted);">Visvesvaraya Technological University</div>
          </div>
          <button class="chat-send-btn" onclick="alert('Model answers will load...')">View Solution</button>
        </div>
      \`;
    }

    function loadPlannerGoals() {
      const container = document.getElementById('planner-goals-list');
      container.innerHTML = \`
        <div class="note-list-item">
          <div>
            <strong>Complete Database Normalization practice</strong>
            <div style="font-size:12px; color:var(--text-muted);">Daily Study Plan | Target: Today</div>
          </div>
          <span class="badge success">Active</span>
        </div>
      \`;
    }

    function loadProgressData() {
      const container = document.getElementById('progress-list');
      container.innerHTML = \`
        <div class="note-list-item">
          <div>
            <strong>OS CPU Scheduling</strong>
            <div style="font-size:12px; color:var(--text-muted);">Mastery score updated</div>
          </div>
          <span class="badge success">85% Mastery</span>
        </div>
      \`;
    }

    async function handleGlobalSearch(event) {
      if (event.key === 'Enter') {
        const query = event.target.value.trim();
        if (!query) return;
        switchView('assistant');
        prepopulateChat('Search results for: ' + query);
      }
    }

    // Initialization
    window.onload = () => {
      lucide.createIcons();
      loadNotesLibrary();
      // Load recent notes to dashboard feed list
      document.getElementById('dashboard-recent-notes').innerHTML = \`
        <div class="note-list-item">
          <div>
            <strong>DBMS B-Tree Indexing Notes</strong>
            <div style="font-size:11px; color:var(--text-muted);">Active study session</div>
          </div>
        </div>
      \`;
    };
  </script>
</body>
</html>
`;
