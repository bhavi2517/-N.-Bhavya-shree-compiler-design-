/* ── main.js  ────────────────────────────────────────── */
// Shared utilities across all pages

// Save compiled code to sessionStorage for Module 2 to pick up
function saveCodeForScan(code, lang) {
  sessionStorage.setItem('compiledCode', code);
  sessionStorage.setItem('compiledLang', lang);
}

// Load code from Module 1 into Module 2
function loadCodeFromModule1() {
  const code = sessionStorage.getItem('compiledCode');
  const el = document.getElementById('scanCode');
  if (code && el) el.value = code;
}

// Tab switch
function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  document.querySelectorAll('.tab').forEach(t => {
    if (t.getAttribute('onclick') && t.getAttribute('onclick').includes(name)) t.classList.add('active');
  });
}

// Export helpers
function exportJSON() {
  const data = {
    report: 'Security Audit Report',
    timestamp: new Date().toISOString(),
    score: 70,
    vulnerabilities: [
      { id:1, name:'SQL Injection', severity:'CRITICAL', cwe:'CWE-89', owasp:'A03' },
      { id:2, name:'XSS', severity:'CRITICAL', cwe:'CWE-79', owasp:'A03' },
      { id:3, name:'Hardcoded Secret', severity:'HIGH', cwe:'CWE-798', owasp:'A07' },
      { id:4, name:'IDOR', severity:'HIGH', cwe:'CWE-639', owasp:'A01' },
      { id:5, name:'Missing Validation', severity:'MEDIUM', cwe:'CWE-20', owasp:'A03' },
      { id:6, name:'Verbose Errors', severity:'LOW', cwe:'CWE-209', owasp:'A09' }
    ]
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'security-report.json';
  a.click();
}

function exportHTML() {
  const html = `<!DOCTYPE html><html><head><title>Security Report</title>
  <style>body{font-family:Arial;padding:2rem;background:#0d0d1f;color:#e0e0f0}
  h1{color:#00d4ff}table{width:100%;border-collapse:collapse}
  th{background:#1a1a2e;padding:.5rem 1rem;text-align:left}
  td{padding:.5rem 1rem;border-bottom:1px solid #1e1e3a}</style></head>
  <body><h1>🛡️ Security Audit Report</h1><p>Generated: ${new Date().toLocaleString()}</p>
  <h2>Overall Score: 70/100</h2>
  <table><thead><tr><th>#</th><th>Vulnerability</th><th>CWE</th><th>Severity</th></tr></thead>
  <tbody>
  <tr><td>1</td><td>SQL Injection</td><td>CWE-89</td><td style="color:#ff3366">CRITICAL</td></tr>
  <tr><td>2</td><td>Cross-Site Scripting</td><td>CWE-79</td><td style="color:#ff3366">CRITICAL</td></tr>
  <tr><td>3</td><td>Hardcoded Secret</td><td>CWE-798</td><td style="color:#ff6b35">HIGH</td></tr>
  </tbody></table></body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'security-report.html';
  a.click();
}

function printReport() { window.print(); }
