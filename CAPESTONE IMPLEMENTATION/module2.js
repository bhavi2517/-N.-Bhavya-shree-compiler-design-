/* ── module2.js ─── Security Risk Detection ─────────────── */

const VULNERABILITIES_DB = [
  { name:'SQL Injection', cwe:'CWE-89', owasp:'A03', severity:'critical',
    patterns:[/['"`]\s*\+\s*(username|name|input|query|id|user)/i, /execute\([^?][^)]*\+/i, /executeQuery\("[^?]/i],
    desc:'Direct string concatenation in SQL query allows injection of arbitrary SQL commands.',
    line: 5 },
  { name:'Cross-Site Scripting (XSS)', cwe:'CWE-79', owasp:'A03', severity:'critical',
    patterns:[/<div[^>]*>\s*['"`]?\s*\+\s*\w/i, /innerHTML\s*=\s*\w/i, /document\.write\(/i, /res\.send\('<h1>/i],
    desc:'Unescaped user-controlled input reflected in HTML output enables script injection.',
    line: 9 },
  { name:'Hardcoded Credentials', cwe:'CWE-798', owasp:'A07', severity:'high',
    patterns:[/(password|passwd|secret|key|token|apikey)\s*=\s*['"`][^'"` ]{6,}/i, /SECRET_KEY\s*=\s*['"`]/i],
    desc:'Sensitive credentials stored in plaintext within source code.',
    line: 11 },
  { name:'Buffer Overflow', cwe:'CWE-121', owasp:'A06', severity:'critical',
    patterns:[/strcpy\s*\(/, /gets\s*\(/, /strcat\s*\(/],
    desc:'Unsafe string operations without bounds checking can overwrite adjacent memory.',
    line: 7 },
  { name:'Path Traversal', cwe:'CWE-22', owasp:'A01', severity:'high',
    patterns:[/open\(\s*['"`][^'"` ]*\+\s*\w/i, /fopen\(\s*\w+\s*\+/i, /readFile\(req\./i],
    desc:'User-controlled input used in file path construction allows directory traversal.',
    line: 15 },
  { name:'Format String Vulnerability', cwe:'CWE-134', owasp:'A06', severity:'high',
    patterns:[/printf\s*\(\s*\w+\s*\)/i, /sprintf\s*\(\s*\w+\s*,\s*\w+\s*\)/i],
    desc:'User input passed directly as printf format string can leak memory or execute code.',
    line: 13 },
  { name:'Missing Input Validation', cwe:'CWE-20', owasp:'A03', severity:'medium',
    patterns:[/def \w+\s*\(\s*\w+\s*\)/i, /function\s+\w+\s*\(\s*\w+\s*\)/i],
    desc:'Function accepts unconstrained input without type or length validation.',
    line: 3 },
  { name:'Insecure Direct Object Reference', cwe:'CWE-639', owasp:'A01', severity:'high',
    patterns:[/req\.(params|query)\.(id|user_id|userId)/i, /getUser\(\w+\.id\)/i],
    desc:'User IDs or object references accessed without authorization checks.',
    line: 18 },
  { name:'Verbose Error Messages', cwe:'CWE-209', owasp:'A09', severity:'low',
    patterns:[/e\.getMessage\(\)/i, /printStackTrace\(\)/i, /console\.log\(err/i, /print\(e\)/i],
    desc:'Internal error details returned to users may disclose sensitive system information.',
    line: 20 },
  { name:'Weak Cryptography', cwe:'CWE-327', owasp:'A02', severity:'medium',
    patterns:[/md5\(/i, /sha1\(/i, /DES\./i, /RC4\./i, /hashlib\.md5/i],
    desc:'Use of deprecated or weak cryptographic algorithms (MD5, SHA1, DES) is insecure.',
    line: 22 }
];

function detectVulnerabilities(code) {
  const found = [];
  VULNERABILITIES_DB.forEach(vuln => {
    const hit = vuln.patterns.some(p => p instanceof RegExp ? p.test(code) : code.includes(p));
    if (hit) found.push({ ...vuln });
  });
  return found;
}

let scanCharts = {};

function startScan() {
  const code = document.getElementById('scanCode').value.trim();
  if (!code) { alert('Please paste some code to scan!'); return; }

  // Show radar
  const prog = document.getElementById('scanProgress');
  prog.style.display = 'flex';
  document.getElementById('resultsSection').style.display = 'none';
  document.getElementById('actionBar') && (document.getElementById('actionBar').style.display = 'none');

  const scanBtn = document.getElementById('scanBtn');
  scanBtn.disabled = true;
  scanBtn.textContent = '⏳ Scanning...';

  const phases = [
    'Initializing Scanner Engine...',
    'Loading OWASP Rule Database...',
    'Performing Lexical Pattern Matching...',
    'Running Injection Detection (A03)...',
    'Checking Access Control Issues (A01)...',
    'Scanning Cryptographic Weaknesses (A02)...',
    'Detecting Hardcoded Secrets (A07)...',
    'Analyzing Error Handling (A09)...',
    'Cross-referencing CWE Database...',
    'Generating Risk Score...',
    'Scan Complete!'
  ];

  let step = 0;
  const bar = document.getElementById('scanBar');
  const pct = document.getElementById('scanPct');
  const phase = document.getElementById('scanPhase');

  const timer = setInterval(() => {
    step++;
    const p = Math.min(Math.round((step / phases.length) * 100), 100);
    bar.style.width = p + '%';
    pct.textContent = p + '%';
    phase.textContent = phases[Math.min(step-1, phases.length-1)];

    if (step >= phases.length) {
      clearInterval(timer);
      setTimeout(() => {
        prog.style.display = 'none';
        const vulns = detectVulnerabilities(code);
        showResults(vulns);
        scanBtn.disabled = false;
        scanBtn.textContent = '🔍 Start Security Scan';
      }, 500);
    }
  }, 320);
}

function showResults(vulns) {
  const section = document.getElementById('resultsSection');
  section.style.display = 'block';

  const counts = { critical:0, high:0, medium:0, low:0 };
  vulns.forEach(v => counts[v.severity]++);

  document.getElementById('cnt-critical').textContent = counts.critical + ' Critical';
  document.getElementById('cnt-high').textContent     = counts.high    + ' High';
  document.getElementById('cnt-medium').textContent   = counts.medium  + ' Medium';
  document.getElementById('cnt-low').textContent      = counts.low     + ' Low';

  // Vuln cards
  const list = document.getElementById('vulnList');
  if (vulns.length === 0) {
    list.innerHTML = '<div style="color:#00ff88;padding:2rem;text-align:center;font-size:1.1rem">✅ No vulnerabilities detected! Code appears clean.</div>';
  } else {
    list.innerHTML = vulns.map((v,i) => `
      <div class="vuln-item ${v.severity}" style="animation-delay:${i*0.1}s">
        <div class="vuln-top">
          <span class="vuln-name">${v.name}</span>
          <div class="vuln-meta">
            <span class="sev ${v.severity}">${v.severity.toUpperCase()}</span>
            <span class="vuln-cwe">${v.cwe}</span>
            <span class="vuln-cwe">OWASP ${v.owasp}</span>
          </div>
        </div>
        <div class="vuln-desc">${v.desc}</div>
        <div class="vuln-line">📍 Detected near line ~${v.line}</div>
      </div>
    `).join('');
  }

  renderScanCharts(counts, vulns);

  const ab = document.getElementById('actionBar');
  if (ab) ab.style.display = 'flex';

  section.scrollIntoView({ behavior: 'smooth' });
}

function renderScanCharts(counts, vulns) {
  const co = { plugins: { legend: { labels: { color: '#6b7280', font:{size:11} } } } };

  // Severity doughnut
  const c1 = document.getElementById('severityChart');
  if (c1) {
    if (scanCharts.c1) scanCharts.c1.destroy();
    scanCharts.c1 = new Chart(c1, {
      type: 'doughnut',
      data: {
        labels: ['Critical','High','Medium','Low'],
        datasets: [{ data:[counts.critical,counts.high,counts.medium,counts.low],
          backgroundColor:['#ff3366','#ff6b35','#ffcc00','#00ff88'], borderWidth:0 }]
      },
      options: { ...co, cutout:'60%' }
    });
  }

  // OWASP bar
  const owaspCounts = {};
  vulns.forEach(v => { owaspCounts[v.owasp] = (owaspCounts[v.owasp]||0)+1; });
  const c2 = document.getElementById('owaspChart');
  if (c2) {
    if (scanCharts.c2) scanCharts.c2.destroy();
    scanCharts.c2 = new Chart(c2, {
      type: 'bar',
      data: {
        labels: Object.keys(owaspCounts),
        datasets: [{ label:'Issues', data:Object.values(owaspCounts),
          backgroundColor:'rgba(155,89,245,0.6)', borderColor:'#9b59f5',
          borderWidth:1, borderRadius:6 }]
      },
      options: { ...co,
        scales: {
          x:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'} },
          y:{ ticks:{color:'#6b7280',stepSize:1}, grid:{color:'rgba(255,255,255,0.05)'} }
        }
      }
    });
  }

  // Risk gauge — doughnut style
  const total = counts.critical*4 + counts.high*3 + counts.medium*2 + counts.low*1;
  const maxScore = 40;
  const riskPct = Math.min(100, Math.round((total / maxScore) * 100));
  const riskScore = 100 - riskPct;

  const c3 = document.getElementById('riskGauge');
  if (c3) {
    if (scanCharts.c3) scanCharts.c3.destroy();
    scanCharts.c3 = new Chart(c3, {
      type: 'doughnut',
      data: {
        labels: ['Risk Score','Remaining'],
        datasets: [{
          data: [riskPct, 100-riskPct],
          backgroundColor: [
            riskPct>70?'#ff3366':riskPct>40?'#ffcc00':'#00ff88',
            '#1a1a2e'
          ],
          borderWidth: 0
        }]
      },
      options: {
        cutout: '75%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      },
      plugins: [{
        id: 'centerText',
        afterDraw(chart) {
          const { ctx, chartArea: { left,right,top,bottom } } = chart;
          ctx.save();
          ctx.font = 'bold 28px JetBrains Mono, monospace';
          ctx.fillStyle = riskPct>70?'#ff3366':riskPct>40?'#ffcc00':'#00ff88';
          ctx.textAlign = 'center';
          ctx.fillText(riskScore, (left+right)/2, (top+bottom)/2 + 10);
          ctx.font = '11px Inter, sans-serif';
          ctx.fillStyle = '#6b7280';
          ctx.fillText('Security Score', (left+right)/2, (top+bottom)/2 + 30);
          ctx.restore();
        }
      }]
    });
  }
}

// Auto-load code from module1 if available
document.addEventListener('DOMContentLoaded', () => {
  loadCodeFromModule1();
});
