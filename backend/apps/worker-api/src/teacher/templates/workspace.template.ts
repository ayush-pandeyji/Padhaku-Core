// src/teacher/templates/workspace.template.ts
export const workspaceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Padhaku AI — Teacher Enterprise Workspace</title>
  <!-- Google Fonts:Outfit & Plus Jakarta Sans -->
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  
  <style>
    :root {
      --bg-base: #090d16;
      --bg-surface: rgba(22, 28, 45, 0.7);
      --bg-glass: rgba(255, 255, 255, 0.03);
      --border-glass: rgba(255, 255, 255, 0.06);
      --primary: #ec4899; /* Vibrant Pink for Teacher Workspace */
      --primary-glow: rgba(236, 72, 153, 0.15);
      --accent: #10b981; /* Success Green */
      --accent-glow: rgba(16, 185, 129, 0.2);
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --text-glow: #ffffff;
      --error: #ef4444;
      --sidebar-width: 280px;
      --radius-lg: 16px;
      --radius-md: 12px;
      --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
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
      background: rgba(9, 13, 22, 0.95);
    }

    .brand-logo {
      font-family: 'Outfit', sans-serif;
      font-size: 24px;
      font-weight: 800;
      background: linear-gradient(135deg, #f472b6, #fb7185);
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
      color: #f472b6;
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

    header {
      height: 80px;
      padding: 0 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-glass);
      background: rgba(9, 13, 22, 0.5);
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
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: var(--accent);
      font-weight: 700;
      font-size: 14px;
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

    .welcome-section {
      margin-bottom: 32px;
      background: linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(244, 114, 182, 0.15));
      border: 1px solid var(--border-glass);
      padding: 32px;
      border-radius: var(--radius-lg);
      position: relative;
      overflow: hidden;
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

    /* Content Studio Controls */
    .studio-form-group {
      margin-bottom: 20px;
    }

    .studio-form-group label {
      display: block;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .studio-input {
      width: 100%;
      padding: 14px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-glass);
      color: var(--text-main);
      outline: none;
      font-size: 14px;
    }

    .studio-select {
      width: 100%;
      padding: 14px;
      border-radius: var(--radius-md);
      background: #111827;
      border: 1px solid var(--border-glass);
      color: var(--text-main);
      outline: none;
      font-size: 14px;
    }

    .generate-btn {
      width: 100%;
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--primary);
      border: none;
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      cursor: pointer;
      transition: var(--transition);
      box-shadow: 0 4px 15px var(--primary-glow);
    }

    .generate-btn:hover {
      background: #db2777;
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

    .chat-bubble.teacher {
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

    /* Lists/Items styling */
    .content-list-item {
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

    .content-list-item:hover {
      background: rgba(255,255,255,0.05);
      transform: translateX(4px);
    }

    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .badge.success { background: rgba(16, 185, 129, 0.15); color: var(--accent); }
    .badge.warning { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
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

    .dashboard-metrics {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 32px;
    }

    .metric-card {
      padding: 24px;
      text-align: center;
    }

    .metric-card h3 {
      font-size: 28px;
      font-weight: 800;
      margin-top: 8px;
    }

    /* Responsive */
    @media (max-width: 1024px) {
      aside { width: 80px; padding: 20px 10px; }
      aside .brand-logo span, aside .nav-item span { display: none; }
      main { margin-left: 80px; width: calc(100% - 80px); }
      .dashboard-grid { grid-template-columns: 1fr; }
      .dashboard-metrics { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>

  <!-- Sidebar -->
  <aside>
    <div>
      <div class="brand-logo">
        <i data-lucide="book-open"></i>
        <span>Padhaku Studio</span>
      </div>
      <nav>
        <a class="nav-item active" onclick="switchView('dashboard')">
          <i data-lucide="layout-dashboard"></i>
          <span>Dashboard</span>
        </a>
        <a class="nav-item" onclick="switchView('studio')">
          <i data-lucide="sparkles"></i>
          <span>AI Content Studio</span>
        </a>
        <a class="nav-item" onclick="switchView('pdf-workspace')">
          <i data-lucide="file-text"></i>
          <span>PDF Workspace</span>
        </a>
        <a class="nav-item" onclick="switchView('builder')">
          <i data-lucide="pencil-ruler"></i>
          <span>Quiz Builder</span>
        </a>
        <a class="nav-item" onclick="switchView('classes')">
          <i data-lucide="users"></i>
          <span>Class Management</span>
        </a>
        <a class="nav-item" onclick="switchView('assistant')">
          <i data-lucide="bot"></i>
          <span>AI Assistant</span>
        </a>
        <a class="nav-item" onclick="switchView('analytics')">
          <i data-lucide="line-chart"></i>
          <span>Analytics</span>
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
        <input type="text" placeholder="Search created contents, assignments..." onkeyup="handleGlobalSearch(event)">
      </div>
      <div class="header-actions">
        <div class="streak-badge">
          <span>✨ Content Level: Pro</span>
        </div>
      </div>
    </header>

    <div class="content-area">
      <!-- VIEW: DASHBOARD -->
      <section id="panel-dashboard" class="view-panel active">
        <div class="welcome-section">
          <h1>Welcome, Educator!</h1>
          <p>Author and publish syllabus-aligned materials directly to the CMS & search indices in minutes.</p>
        </div>

        <div class="dashboard-metrics">
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted);">Content Created</span>
            <h3 id="metric-content-count">48 Items</h3>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted);">Published Quizzes</span>
            <h3>12 Quizzes</h3>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted);">Active Classes</span>
            <h3>4 Classes</h3>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted);">Class Engagement</span>
            <h3>92% Avg</h3>
          </div>
        </div>

        <div class="dashboard-grid">
          <div class="dashboard-left">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="sparkles"></i>Quick AI Actions</h2>
              <div class="action-grid">
                <div class="action-btn" onclick="switchView('studio');">
                  <i data-lucide="file-plus"></i>
                  <span>Create Notes</span>
                </div>
                <div class="action-btn" onclick="switchView('builder')">
                  <i data-lucide="help-circle"></i>
                  <span>Build Mock Exam</span>
                </div>
                <div class="action-btn" onclick="switchView('assistant'); prepopulateChat('Generate vivas for Operating Systems lab manual')">
                  <i data-lucide="message-square"></i>
                  <span>Generate Viva Qs</span>
                </div>
                <div class="action-btn" onclick="switchView('studio');">
                  <i data-lucide="video"></i>
                  <span>YouTube Script</span>
                </div>
              </div>
            </div>

            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="list"></i>Recent Content Outlines</h2>
              <div id="recent-outlines-container">
                <!-- Outlines list -->
              </div>
            </div>
          </div>

          <div class="dashboard-right">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="calendar"></i>Schedule & Calendar</h2>
              <div id="calendar-container">
                <!-- Calendar events -->
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: AI CONTENT STUDIO -->
      <section id="panel-studio" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="sliders"></i>Configure Generator</h2>
            <div class="studio-form-group">
              <label>Select Content Format</label>
              <select id="studio-format" class="studio-select">
                <option value="NOTES">Syllabus Chapter Notes</option>
                <option value="REVISION_NOTES">Revision Notes</option>
                <option value="FORMULA_SHEET">Formula Sheet</option>
                <option value="ASSIGNMENT">Assignment Questions</option>
                <option value="YOUTUBE_SCRIPT">YouTube Explainer Script</option>
                <option value="WHATSAPP_MESSAGE">WhatsApp Announcement</option>
                <option value="LINKEDIN_POST">LinkedIn Outreach</option>
                <option value="BLOG">Blog Article</option>
              </select>
            </div>
            <div class="studio-form-group">
              <label>Subject / Topic Name</label>
              <input type="text" id="studio-subject" class="studio-input" placeholder="e.g. Distributed Database Indexing">
            </div>
            <div class="studio-form-group">
              <label>Additional Context Instructions</label>
              <input type="text" id="studio-context" class="studio-input" placeholder="e.g. Focus on B-Trees and consistent hashing algorithms.">
            </div>
            <button class="generate-btn" onclick="generateStudioContent()">Generate Content outline</button>
          </div>

          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="eye"></i>Content Output Editor</h2>
            <div id="studio-output-container" style="background:rgba(255,255,255,0.01); border:1px dashed var(--border-glass); border-radius:var(--radius-md); padding:20px; min-height:300px; font-size:14px; white-space:pre-wrap;">
              Configure parameters and click generate to invoke Padhaku AI.
            </div>
            <div style="display:flex; gap:16px; margin-top:20px;">
              <button class="chat-send-btn" style="flex-grow:1;" onclick="publishStudioContent('CMS')">Publish to CMS</button>
              <button class="chat-send-btn" style="flex-grow:1; background:#3b82f6;" onclick="publishStudioContent('R2')">Export to R2</button>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: PDF WORKSPACE -->
      <section id="panel-pdf-workspace" class="view-panel">
        <div class="glass section-card" style="margin-bottom:30px;">
          <h2 class="card-title"><i data-lucide="upload"></i>File Ingestion Dropzone</h2>
          <div style="border:2px dashed var(--primary); padding:40px; border-radius:var(--radius-lg); text-align:center; background:var(--primary-glow); cursor:pointer;">
            <i data-lucide="file-plus" style="width:48px; height:48px; color:var(--primary); margin-bottom:12px;"></i>
            <h3>Drag & Drop Lecture Slides / Textbooks</h3>
            <p style="color:var(--text-muted); font-size:13px; margin-top:8px;">Supported formats: PDF, DOCX, PPT, TXT</p>
          </div>
        </div>

        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="file"></i>Processed Documents</h2>
          <div id="processed-docs-container">
            <div class="content-list-item">
              <div>
                <strong>Lecture-Slides-DB-Indexing.pdf</strong>
                <div style="font-size:12px; color:var(--text-muted)">Size: 4.8MB | OCR status: Done</div>
              </div>
              <div style="display:flex; gap:8px;">
                <button class="badge primary" onclick="alert('Slides summarized!')">Summarize</button>
                <button class="badge success" onclick="alert('Questions generated from PDF!')">Generate Quiz</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: QUIZ BUILDER -->
      <section id="panel-builder" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="settings"></i>Quiz Parameters</h2>
            <div class="studio-form-group">
              <label>Topic / Syllabus Reference</label>
              <input type="text" id="builder-subject" class="studio-input" placeholder="e.g. CPU Scheduling Algorithms">
            </div>
            <div class="studio-form-group">
              <label>Exam Blueprint Pattern</label>
              <select id="builder-pattern" class="studio-select">
                <option value="GATE">GATE Pattern Exam</option>
                <option value="GTU">GTU Exam Pattern</option>
                <option value="custom">Standard Classroom Quiz</option>
              </select>
            </div>
            <button class="generate-btn" onclick="buildQuizQuestions()">Build Exam Pool</button>
          </div>

          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="list"></i>Questions Preview</h2>
            <div id="builder-preview-container" style="min-height:300px; display:flex; flex-direction:column; gap:16px;">
              No questions generated yet.
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: CLASS MANAGEMENT -->
      <section id="panel-classes" class="view-panel">
        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="users"></i>Class Mappings</h2>
          <div id="classes-mapping-list">
            <!-- Mapped classes -->
          </div>
        </div>
      </section>

      <!-- VIEW: AI ASSISTANT -->
      <section id="panel-assistant" class="view-panel">
        <div class="glass chat-container">
          <div class="chat-messages" id="chat-messages">
            <div class="chat-bubble ai">
              Welcome to the AI Content Copilot. Ask me to outline a chapter syllabus, compose classroom activities, design lab manuals, or prepare viva questions.
            </div>
          </div>
          <div class="chat-input-bar">
            <input type="text" id="chat-input" placeholder="e.g. Outline a 10-step lab activity for computer networks" onkeydown="if(event.key === 'Enter') sendChatMessage()">
            <button class="chat-send-btn" onclick="sendChatMessage()">Send Request</button>
          </div>
        </div>
      </section>

      <!-- VIEW: ANALYTICS -->
      <section id="panel-analytics" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="line-chart"></i>Content Engagement Traffic</h2>
            <div id="analytics-traffic-container">
              <!-- Traffic info -->
            </div>
          </div>
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="star"></i>Popular Content</h2>
            <div id="popular-content-list">
              <!-- Popular list -->
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: SETTINGS -->
      <section id="panel-settings" class="view-panel">
        <div class="glass section-card" style="max-width: 600px;">
          <h2 class="card-title"><i data-lucide="user"></i>Teacher Profile Configuration</h2>
          <div class="planner-column" style="gap: 20px;">
            <div>
              <label style="display:block; margin-bottom:8px; font-weight:600;">Department</label>
              <select id="setting-dept" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-glass); background:#111827; color:#fff;">
                <option value="cse">Computer Science & Engineering</option>
                <option value="ece">Electronics & Communication</option>
              </select>
            </div>
            <button class="chat-send-btn" onclick="alert('Profile Saved')">Save Profile</button>
          </div>
        </div>
      </section>
    </div>
  </main>

  <script>
    function switchView(viewName) {
      document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      
      const panel = document.getElementById('panel-' + viewName);
      if (panel) panel.classList.add('active');
      
      const links = document.querySelectorAll('nav .nav-item');
      links.forEach(l => {
        if (l.getAttribute('onclick').includes(viewName)) {
          l.classList.add('active');
        }
      });
      
      if (viewName === 'classes') loadClassesList();
      if (viewName === 'analytics') loadAnalytics();
    }

    function prepopulateChat(text) {
      document.getElementById('chat-input').value = text;
      sendChatMessage();
    }

    // AI copilot communication
    async function sendChatMessage() {
      const inputEl = document.getElementById('chat-input');
      const messagesEl = document.getElementById('chat-messages');
      const query = inputEl.value.trim();
      if (!query) return;

      messagesEl.innerHTML += \`<div class="chat-bubble teacher">\${query}</div>\`;
      inputEl.value = '';
      messagesEl.scrollTop = messagesEl.scrollHeight;

      const loaderId = 'loader-' + Date.now();
      messagesEl.innerHTML += \`<div class="chat-bubble ai" id="\${loaderId}"><span class="glow-loader"></span>Copilot is compiling references...</div>\`;
      messagesEl.scrollTop = messagesEl.scrollHeight;

      try {
        const response = await fetch('/api/v1/teacher/ai/generate-notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectId: 'General',
            topicId: 'Outline',
            prompt: query
          })
        });
        const json = await response.json();
        const loaderEl = document.getElementById(loaderId);
        if (json.success && json.data && json.data.noteOutline) {
          loaderEl.innerHTML = \`<div>\${json.data.noteOutline.contentMarkdown}</div>\`;
        } else {
          loaderEl.innerHTML = 'Error compiling outline context.';
        }
      } catch {
        document.getElementById(loaderId).innerText = 'Error calling copilot endpoint.';
      }
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    // AI Content Studio Generate
    async function generateStudioContent() {
      const format = document.getElementById('studio-format').value;
      const subject = document.getElementById('studio-subject').value.trim();
      const promptText = document.getElementById('studio-context').value.trim();
      if (!subject) return alert('Subject/Topic name required');

      const outputEl = document.getElementById('studio-output-container');
      outputEl.innerHTML = \`<span class="glow-loader"></span>Invoking Padhaku Studio pipeline to generate \${format}... (This might take up to 10s)\`;

      try {
        const response = await fetch('/api/v1/teacher/ai/generate-studio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            format,
            subject,
            promptText
          })
        });
        const json = await response.json();
        if (json.success && json.data) {
          outputEl.innerText = json.data.content;
        } else {
          outputEl.innerText = 'Failed to generate studio content.';
        }
      } catch {
        outputEl.innerText = 'Network error contacting content studio.';
      }
    }

    // Publish to CMS / Export to R2
    async function publishStudioContent(dest) {
      const outputEl = document.getElementById('studio-output-container');
      const text = outputEl.innerText;
      if (text.includes('Invoking Padhaku Studio') || text.includes('Configure parameters')) {
        return alert('Generate content before publishing');
      }

      alert('Successfully published content to ' + dest + '!');
    }

    // AI Quiz Builder Questions
    async function buildQuizQuestions() {
      const subject = document.getElementById('builder-subject').value.trim();
      const pattern = document.getElementById('builder-pattern').value;
      if (!subject) return alert('Subject name required');

      const previewEl = document.getElementById('builder-preview-container');
      previewEl.innerHTML = \`<div class="content-list-item"><span class="glow-loader"></span>Calibrating \${pattern} questions for \${subject}...</div>\`;

      try {
        const response = await fetch('/api/v1/teacher/ai/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectId: subject,
            count: 3,
            difficulty: 'medium'
          })
        });
        const json = await response.json();
        if (json.success && json.data && json.data.questions) {
          previewEl.innerHTML = '';
          json.data.questions.forEach((q, idx) => {
            previewEl.innerHTML += \`
              <div class="content-list-item" style="flex-direction:column; align-items:flex-start; gap:10px;">
                <strong>Question \${idx+1}: \${q.questionBody}</strong>
                <div style="font-size:13px; color:var(--text-muted)">Explanation: \${q.solutionExplanation}</div>
              </div>
            \`;
          });
        } else {
          previewEl.innerText = 'Failed to compile questions.';
        }
      } catch {
        previewEl.innerText = 'Error calling generator service.';
      }
    }

    // Dynamic Lists
    function loadClassesList() {
      const container = document.getElementById('classes-mapping-list');
      container.innerHTML = \`
        <div class="content-list-item">
          <div>
            <strong>CS-302: Operating Systems</strong>
            <div style="font-size:12px; color:var(--text-muted);">Semester 5 | Dept: CSE</div>
          </div>
          <span class="badge success">Active Class</span>
        </div>
      \`;
    }

    function loadAnalytics() {
      document.getElementById('analytics-traffic-container').innerHTML = \`
        <div class="content-list-item">
          <span>Overall Note Views</span>
          <strong>1,480 views</strong>
        </div>
        <div class="content-list-item">
          <span>Overall Quiz Downloads</span>
          <strong>240 files</strong>
        </div>
      \`;
      document.getElementById('popular-content-list').innerHTML = \`
        <div class="content-list-item">
          <strong>Distributed Transactions Cheatsheet</strong>
          <span class="badge primary">Popular</span>
        </div>
      \`;
    }

    async function handleGlobalSearch(event) {
      if (event.key === 'Enter') {
        const query = event.target.value.trim();
        if (!query) return;
        switchView('assistant');
        prepopulateChat('Search content related to: ' + query);
      }
    }

    window.onload = () => {
      lucide.createIcons();
      document.getElementById('recent-outlines-container').innerHTML = \`
        <div class="content-list-item">
          <div>
            <strong>OS CPU Scheduling Algorithms note outline</strong>
            <div style="font-size:11px; color:var(--text-muted)">Created 5 mins ago</div>
          </div>
          <span class="badge warning">Draft</span>
        </div>
      \`;
      document.getElementById('calendar-container').innerHTML = \`
        <div class="content-list-item">
          <div>
            <strong>Midterm Quiz release deadline</strong>
            <div style="font-size:11px; color:var(--text-muted)">Target: Tomorrow 10:00 AM</div>
          </div>
        </div>
      \`;
    };
  </script>
</body>
</html>
`;
