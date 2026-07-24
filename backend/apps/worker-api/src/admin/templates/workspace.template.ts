// src/admin/templates/workspace.template.ts
export const workspaceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Padhaku AI — Admin Control Center</title>
  <!-- Google Fonts:Outfit & Plus Jakarta Sans -->
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  
  <style>
    :root {
      --bg-base: #060913;
      --bg-surface: rgba(17, 22, 39, 0.75);
      --bg-glass: rgba(255, 255, 255, 0.02);
      --border-glass: rgba(255, 255, 255, 0.05);
      --primary: #8b5cf6; /* Indigo/Violet for Admin Command */
      --primary-glow: rgba(139, 92, 246, 0.15);
      --accent: #f43f5e; /* Cyber Pink */
      --accent-glow: rgba(244, 63, 94, 0.15);
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --success: #10b981;
      --warning: #f59e0b;
      --sidebar-width: 280px;
      --radius-lg: 16px;
      --radius-md: 12px;
      --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: var(--bg-base);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      overflow-x: hidden;
    }

    .glass {
      background: var(--bg-surface);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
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
      background: rgba(6, 9, 19, 0.95);
    }

    .brand-logo {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 800;
      background: linear-gradient(135deg, #a78bfa, #f472b6);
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
      gap: 6px;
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
      color: #a78bfa;
      background: var(--primary-glow);
    }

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
      background: rgba(6, 9, 19, 0.5);
      backdrop-filter: blur(8px);
      position: sticky;
      top: 0;
      z-index: 90;
    }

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
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Grid layout specs */
    .dashboard-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .metric-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .metric-card h3 {
      font-size: 26px;
      font-weight: 800;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 32px;
      margin-bottom: 32px;
    }

    /* Studio UI styling */
    .designer-canvas {
      border: 1px dashed var(--border-glass);
      background: rgba(255,255,255,0.01);
      border-radius: var(--radius-lg);
      padding: 30px;
      min-height: 380px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      position: relative;
    }

    .flow-node {
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border-glass);
      display: flex;
      align-items: center;
      justify-content: space-between;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }

    .connector-line {
      width: 2px;
      height: 24px;
      background: var(--primary);
      margin: 0 auto;
    }

    .btn-action {
      padding: 12px 20px;
      border-radius: var(--radius-md);
      border: none;
      font-weight: 700;
      cursor: pointer;
      transition: var(--transition);
    }

    .btn-primary {
      background: var(--primary);
      color: #fff;
      box-shadow: 0 4px 15px var(--primary-glow);
    }

    .btn-primary:hover {
      background: #7c3aed;
    }

    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .badge.success { background: rgba(16, 185, 129, 0.15); color: var(--success); }
    .badge.error { background: rgba(244, 63, 94, 0.15); color: var(--accent); }
    .badge.warning { background: rgba(245, 158, 11, 0.15); color: var(--warning); }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
    }

    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid var(--border-glass);
    }

    th {
      font-weight: 700;
      color: var(--text-muted);
    }

    .glow-loader {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255,255,255,0.2);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* Form Styles */
    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .form-group {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-muted);
    }

    .form-control {
      padding: 12px;
      background: rgba(255,255,255,0.02);
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      color: var(--text-main);
      outline: none;
    }

    .form-select {
      padding: 12px;
      background: #111827;
      border: 1px solid var(--border-glass);
      border-radius: var(--radius-md);
      color: var(--text-main);
      outline: none;
    }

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
        <i data-lucide="shield-check"></i>
        <span>Padhaku Console</span>
      </div>
      <nav>
        <a class="nav-item active" onclick="switchView('dashboard')">
          <i data-lucide="layout-dashboard"></i>
          <span>Overview</span>
        </a>
        <a class="nav-item" onclick="switchView('workflow')">
          <i data-lucide="git-fork"></i>
          <span>Workflow Designer</span>
        </a>
        <a class="nav-item" onclick="switchView('ai-config')">
          <i data-lucide="cpu"></i>
          <span>AI Control Center</span>
        </a>
        <a class="nav-item" onclick="switchView('moderation')">
          <i data-lucide="eye"></i>
          <span>Content Review</span>
        </a>
        <a class="nav-item" onclick="switchView('users')">
          <i data-lucide="users"></i>
          <span>User Manager</span>
        </a>
        <a class="nav-item" onclick="switchView('monitoring')">
          <i data-lucide="activity"></i>
          <span>Monitoring</span>
        </a>
      </nav>
    </div>
    <div>
      <a class="nav-item" onclick="switchView('settings')">
        <i data-lucide="sliders"></i>
        <span>System Settings</span>
      </a>
    </div>
  </aside>

  <!-- Main Workspace -->
  <main>
    <header>
      <div class="search-bar-container">
        <i data-lucide="search" style="color: var(--text-muted)"></i>
        <input type="text" placeholder="Search indices, user logs, API keys...">
      </div>
      <div class="header-actions">
        <span class="badge success">System Online</span>
      </div>
    </header>

    <div class="content-area">
      <!-- VIEW: OVERVIEW DASHBOARD -->
      <section id="panel-dashboard" class="view-panel active">
        <div class="dashboard-metrics">
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted)">Total Active Users</span>
            <h3>1,840 Users</h3>
            <span style="font-size:11px; color:var(--success)">+12% vs last week</span>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted)">Today's AI Requests</span>
            <h3>4,820 calls</h3>
            <span style="font-size:11px; color:var(--success)">Latency: 1.4s avg</span>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted)">Accumulated Costs</span>
            <h3 id="stat-cost">$124.50</h3>
            <span style="font-size:11px; color:var(--text-muted)">Monthly projection: $400</span>
          </div>
          <div class="glass metric-card">
            <span style="font-size:12px; color:var(--text-muted)">Cache Hit Rate</span>
            <h3>84.2%</h3>
            <span style="font-size:11px; color:var(--success)">KV Cache Active</span>
          </div>
        </div>

        <div class="dashboard-grid">
          <div class="dashboard-left">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="database"></i>Storage Bindings Status</h2>
              <table>
                <thead>
                  <tr>
                    <th>Storage Driver</th>
                    <th>Binding Name</th>
                    <th>Availability</th>
                    <th>Estimated Usage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Cloudflare D1</td>
                    <td><code>DB</code></td>
                    <td><span class="badge success">Active</span></td>
                    <td>42 MB</td>
                  </tr>
                  <tr>
                    <td>Cloudflare R2</td>
                    <td><code>BUCKET</code></td>
                    <td><span class="badge success">Active</span></td>
                    <td>148 MB</td>
                  </tr>
                  <tr>
                    <td>Cloudflare KV</td>
                    <td><code>KV</code></td>
                    <td><span class="badge success">Active</span></td>
                    <td>2.1k Keys</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="dashboard-right">
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="globe"></i>Global Worker Status</h2>
              <div style="display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between;">
                  <span>CPU Time</span>
                  <strong>14ms avg</strong>
                </div>
                <div style="display:flex; justify-content:space-between;">
                  <span>Errors (24h)</span>
                  <span class="badge success">0.02%</span>
                </div>
                <div style="display:flex; justify-content:space-between;">
                  <span>Queue Concurrency</span>
                  <strong>10 workers</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: WORKFLOW DESIGNER -->
      <section id="panel-workflow" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card" style="display:flex; flex-direction:column; gap:20px;">
            <h2 class="card-title"><i data-lucide="git-fork"></i>Configure Pipeline Nodes</h2>
            
            <div class="form-group">
              <label>Trigger Configuration</label>
              <select id="wf-trigger" class="form-select" onchange="updateTriggerInput()">
                <option value="cron">Scheduler (Cron Trigger)</option>
                <option value="upload">PDF Slide Upload</option>
                <option value="manual">Manual Trigger</option>
              </select>
            </div>

            <div class="form-group" id="wf-cron-group">
              <label>Cron Expression</label>
              <input type="text" id="wf-cron" class="form-control" value="0 1 * * * (Daily 1:00 AM)">
            </div>

            <div class="form-group">
              <label>Matching Conditions</label>
              <select id="wf-condition" class="form-select">
                <option value="department=cse">Department matches CSE</option>
                <option value="semester=5">Semester matches 5</option>
                <option value="all">No Conditions (Execute All)</option>
              </select>
            </div>

            <div class="form-group">
              <label>AI Automation Actions</label>
              <select id="wf-action" class="form-select">
                <option value="generate_notes">Generate AI Chapter Notes</option>
                <option value="generate_quiz">Generate Practice Quiz</option>
                <option value="generate_digest">Generate News Digest & Social Post</option>
              </select>
            </div>

            <button class="btn-action btn-primary" onclick="addWorkflowNode()">Append to Pipeline</button>
          </div>

          <div>
            <div class="glass section-card">
              <h2 class="card-title"><i data-lucide="play-circle"></i>Visual Workflow Canvas</h2>
              <div class="designer-canvas" id="designer-canvas">
                <div class="flow-node">
                  <div>
                    <strong style="color:var(--primary)">TRIGGER</strong>
                    <div style="font-size:12px; color:var(--text-muted)" id="canvas-trigger">Daily Cron Trigger (0 1 * * *)</div>
                  </div>
                  <i data-lucide="check-circle" style="color:var(--success)"></i>
                </div>
                <div class="connector-line"></div>
                <div class="flow-node">
                  <div>
                    <strong style="color:var(--warning)">CONDITION</strong>
                    <div style="font-size:12px; color:var(--text-muted)" id="canvas-condition">Subject Branch == "Computer Science"</div>
                  </div>
                  <i data-lucide="filter" style="color:var(--warning)"></i>
                </div>
                <div class="connector-line"></div>
                <div class="flow-node">
                  <div>
                    <strong style="color:var(--success)">ACTION</strong>
                    <div style="font-size:12px; color:var(--text-muted)" id="canvas-action">Invoke generateDigest and push to Telegram</div>
                  </div>
                  <i data-lucide="zap" style="color:var(--success)"></i>
                </div>
              </div>
              <div style="display:flex; gap:16px; margin-top:20px;">
                <button class="btn-action btn-primary" style="flex-grow:1" onclick="executeWorkflowInline()">Trigger Manual Run</button>
                <button class="btn-action" style="flex-grow:1; background:rgba(255,255,255,0.02); border:1px solid var(--border-glass); color:#fff;" onclick="loadTemplate('current_affairs')">Load Current Affairs Template</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: AI CONTROL CENTER -->
      <section id="panel-ai-config" class="view-panel">
        <div class="glass section-card" style="margin-bottom:30px;">
          <h2 class="card-title"><i data-lucide="cpu"></i>Gateway Provider Weights</h2>
          <div class="form-row">
            <div class="form-group">
              <label>Primary Provider</label>
              <select class="form-select" id="provider-primary">
                <option value="gemini">Google Gemini 1.5 Pro (Weight: 100)</option>
                <option value="openai">OpenAI GPT-4o (Fallback)</option>
              </select>
            </div>
            <div class="form-group">
              <label>LLM Temperature</label>
              <input type="number" class="form-control" id="provider-temp" min="0" max="1" step="0.1" value="0.7">
            </div>
          </div>
          <button class="btn-action btn-primary" onclick="alert('Provider routing preferences saved!')">Save Priority Settings</button>
        </div>

        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="history"></i>Prompt Rollback & Versions</h2>
          <table>
            <thead>
              <tr>
                <th>Template Slug</th>
                <th>Active Version</th>
                <th>Modified At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>notes/chapter</code></td>
                <td>v1.4.2</td>
                <td>2 hours ago</td>
                <td><button class="badge warning" onclick="alert('Rolled back to v1.4.1!')">Rollback</button></td>
              </tr>
              <tr>
                <td><code>quiz/mcq</code></td>
                <td>v2.1.0</td>
                <td>Yesterday</td>
                <td><button class="badge warning" onclick="alert('Rolled back to v2.0.9!')">Rollback</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- VIEW: CONTENT MODERATION -->
      <section id="panel-moderation" class="view-panel">
        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="clipboard-list"></i>Moderation Queue</h2>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Syllabus Area</th>
                <th>Author</th>
                <th>Quality Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="moderation-queue-body">
              <tr>
                <td><strong>DBMS B-Tree Notes</strong></td>
                <td>CSE - Semester 5</td>
                <td>Prof. Sharma</td>
                <td><span class="badge success">0.94 / 1.0</span></td>
                <td>
                  <button class="badge success" onclick="alert('Approved & Published!')">Approve</button>
                  <button class="badge error" onclick="alert('Rejected!')">Reject</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- VIEW: USER MANAGER -->
      <section id="panel-users" class="view-panel">
        <div class="glass section-card">
          <h2 class="card-title"><i data-lucide="users"></i>Platform Users</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Ayush Pandey</td>
                <td>ayush@padhaku.co</td>
                <td><span class="badge primary">Student</span></td>
                <td>CSE - Sem 5</td>
                <td><button class="badge error" onclick="alert('User suspended')">Suspend</button></td>
              </tr>
              <tr>
                <td>Dr. Vikram</td>
                <td>vikram@padhaku.co</td>
                <td><span class="badge success">Teacher</span></td>
                <td>ECE - Professor</td>
                <td><button class="badge success" onclick="alert('Verified status set!')">Verify</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- VIEW: MONITORING -->
      <section id="panel-monitoring" class="view-panel">
        <div class="dashboard-grid">
          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="activity"></i>Real-time Edge Diagnostics</h2>
            <div style="display:flex; flex-direction:column; gap:20px; padding:20px;">
              <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                  <span>Worker CPU Latency</span>
                  <strong>12ms</strong>
                </div>
                <div style="width:100%; height:6px; background:rgba(255,255,255,0.05); border-radius:3px; overflow:hidden;">
                  <div style="width:12%; height:100%; background:var(--primary)"></div>
                </div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                  <span>Queue Backlog</span>
                  <strong>0 messages</strong>
                </div>
                <div style="width:100%; height:6px; background:rgba(255,255,255,0.05); border-radius:3px; overflow:hidden;">
                  <div style="width:0%; height:100%; background:var(--accent)"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="glass section-card">
            <h2 class="card-title"><i data-lucide="check-square"></i>Health Indicators</h2>
            <div style="display:flex; flex-direction:column; gap:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span>D1 Database Health</span>
                <span class="badge success">100% Healthy</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span>R2 Bucket Connectivity</span>
                <span class="badge success">Online</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span>Queue Consumer Processing</span>
                <span class="badge success">Active</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VIEW: SYSTEM SETTINGS -->
      <section id="panel-settings" class="view-panel">
        <div class="glass section-card" style="max-width:600px;">
          <h2 class="card-title"><i data-lucide="settings"></i>Global Configurations</h2>
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="form-group">
              <label>Feature Flags: Enable Auto-Moderator AI</label>
              <select class="form-select" id="cfg-automod">
                <option value="true">Active (Approve contents automatically if Quality > 0.8)</option>
                <option value="false">Manual Approval Required</option>
              </select>
            </div>
            <button class="btn-action btn-primary" onclick="alert('Global system variables updated!')">Apply Config</button>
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
    }

    function updateTriggerInput() {
      const trigger = document.getElementById('wf-trigger').value;
      const cronGroup = document.getElementById('wf-cron-group');
      if (trigger === 'cron') {
        cronGroup.style.display = 'flex';
      } else {
        cronGroup.style.display = 'none';
      }
    }

    function addWorkflowNode() {
      const trigger = document.getElementById('wf-trigger').value;
      const cond = document.getElementById('wf-condition').value;
      const action = document.getElementById('wf-action').value;

      document.getElementById('canvas-trigger').innerText = trigger + ' trigger selected';
      document.getElementById('canvas-condition').innerText = 'Filter condition: ' + cond;
      document.getElementById('canvas-action').innerText = 'Action execution: ' + action;
      
      alert('Pipeline design nodes updated on the canvas!');
    }

    async function executeWorkflowInline() {
      const trigger = document.getElementById('wf-trigger').value;
      const cond = document.getElementById('wf-condition').value;
      const action = document.getElementById('wf-action').value;

      const canvas = document.getElementById('designer-canvas');
      const orig = canvas.innerHTML;
      
      canvas.innerHTML = \`<div style="text-align:center; padding:40px;"><span class="glow-loader"></span>Executing workflow pipeline steps at Cloudflare edge...</div>\`;

      try {
        const response = await fetch('/api/v1/admin/workflow/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trigger,
            condition: cond,
            action
          })
        });
        const json = await response.json();
        if (json.success && json.data) {
          canvas.innerHTML = \`
            <div class="flow-node">
              <div>
                <strong style="color:var(--success)">WORKFLOW PIPELINE COMPLETED SUCCESSFULLY</strong>
                <div style="font-size:12px; color:var(--text-muted); margin-top:8px;">\${json.data.log}</div>
              </div>
            </div>
            <div style="text-align:center; margin-top:20px;"><button class="btn-action" onclick="resetCanvas()">Back to Designer</button></div>
          \`;
        } else {
          canvas.innerHTML = \`<div style="color:var(--accent)">Workflow execution failed.</div>\`;
        }
      } catch {
        canvas.innerHTML = \`<div style="color:var(--accent)">Network error contacting workflow runner.</div>\`;
      }
    }

    function resetCanvas() {
      location.reload();
    }

    function loadTemplate(tpl) {
      if (tpl === 'current_affairs') {
        document.getElementById('wf-trigger').value = 'cron';
        document.getElementById('wf-cron').value = '0 1 * * *';
        document.getElementById('wf-condition').value = 'all';
        document.getElementById('wf-action').value = 'generate_digest';
        addWorkflowNode();
      }
    }

    window.onload = () => {
      lucide.createIcons();
      updateTriggerInput();
    };
  </script>
</body>
</html>
`;
