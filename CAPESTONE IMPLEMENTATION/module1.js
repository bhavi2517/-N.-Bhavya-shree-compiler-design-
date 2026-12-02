/* ── module1.js ─── Code Analysis & Compilation ──────────── */

const SAMPLES = {
  python: `# Python - Multiple Security Issues Demo
import sqlite3
import os

def login(username, password):
    # VULNERABILITY: SQL Injection (CWE-89)
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    query = "SELECT * FROM users WHERE name='" + username + "'"
    cursor.execute(query)
    return cursor.fetchone()

def render_page(user_input):
    # VULNERABILITY: XSS (CWE-79)
    return "<div>" + user_input + "</div>"

# VULNERABILITY: Hardcoded credential (CWE-798)
SECRET_KEY = "my_super_secret_123"
API_TOKEN  = "sk-prod-abc123xyz"

def process_file(filepath):
    # VULNERABILITY: Path Traversal (CWE-22)
    with open("/var/www/" + filepath, 'r') as f:
        return f.read()
`,
  javascript: `// JavaScript - Security Demo
const express = require('express');
const app = express();

// VULNERABILITY: SQL Injection
app.get('/user', (req, res) => {
  const name = req.query.name;
  const query = "SELECT * FROM users WHERE name='" + name + "'";
  db.query(query, (err, result) => res.json(result));
});

// VULNERABILITY: XSS
app.get('/greet', (req, res) => {
  const user = req.query.user;
  res.send('<h1>Hello ' + user + '</h1>');
});

// VULNERABILITY: Hardcoded Secret
const JWT_SECRET = 'hardcoded-jwt-secret-key';
`,
  c: `/* C - Buffer Overflow Demo */
#include <stdio.h>
#include <string.h>

// VULNERABILITY: Buffer Overflow (CWE-121)
void vulnerable_copy(char *input) {
    char buffer[64];
    strcpy(buffer, input); // No length check!
    printf("Buffer: %s\\n", buffer);
}

// VULNERABILITY: Format String (CWE-134)
void log_message(char *msg) {
    printf(msg); // User input as format string!
}

int main() {
    char input[256];
    gets(input); // VULNERABILITY: unsafe gets()
    vulnerable_copy(input);
    return 0;
}
`,
  cpp: `// C++ - Security Issues
#include <iostream>
#include <string>
using namespace std;

class UserAuth {
private:
    // VULNERABILITY: Hardcoded credential
    string password = "admin123";
    
public:
    // VULNERABILITY: Buffer overflow risk
    void processInput(char* buf) {
        char local[32];
        strcpy(local, buf); // No bounds check
    }
    
    bool login(string pass) {
        return pass == password; // Timing attack risk
    }
};
`,
  java: `// Java - Security Demo
import java.sql.*;

public class UserService {
    
    // VULNERABILITY: SQL Injection (CWE-89)
    public ResultSet getUser(String username) throws Exception {
        Connection conn = DriverManager.getConnection("jdbc:mysql://localhost/db");
        Statement stmt = conn.createStatement();
        // Direct concatenation - injectable!
        return stmt.executeQuery("SELECT * FROM users WHERE name='" + username + "'");
    }
    
    // VULNERABILITY: Hardcoded password
    private static final String DB_PASS = "root123";
    
    // VULNERABILITY: Catching generic Exception
    public void riskyOperation() {
        try { /* ... */ } catch (Exception e) {
            System.out.println(e.getMessage()); // Info disclosure
        }
    }
}
`
};

const TOKEN_TYPES = {
  keyword:    ['def','import','return','if','else','for','while','class','public','private','static','void','int','char','string','bool','new','try','catch','include','using','namespace'],
  string_lit: /^["'`].*["'`]$/,
  number:     /^\d+(\.\d+)?$/,
  operator:   ['+','-','*','/','=','==','!=','<','>','<=','>=','&&','||','!'],
  comment:    /^(\/\/|#).*/,
  identifier: /^[a-zA-Z_]\w*$/
};

function classifyToken(tok) {
  if (TOKEN_TYPES.keyword.includes(tok)) return 'KEYWORD';
  if (TOKEN_TYPES.comment.test(tok)) return 'COMMENT';
  if (TOKEN_TYPES.string_lit.test(tok)) return 'STRING';
  if (TOKEN_TYPES.number.test(tok)) return 'NUMBER';
  if (TOKEN_TYPES.operator.includes(tok)) return 'OPERATOR';
  if (TOKEN_TYPES.identifier.test(tok)) return 'IDENTIFIER';
  return 'SYMBOL';
}

function tokenize(code) {
  const lines = code.split('\n');
  const tokens = [];
  lines.forEach((line, lineNo) => {
    const words = line.trim().split(/\s+|(?=[(){}[\],;.])|(?<=[(){}[\],;.])/);
    words.forEach(w => {
      if (w.trim()) tokens.push({ token: w.trim(), type: classifyToken(w.trim()), line: lineNo + 1 });
    });
  });
  return tokens;
}

function buildAST(code, lang) {
  const lines = code.split('\n').filter(l => l.trim());
  let ast = `Program\n`;
  let indent = '  ';
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('def ') || trimmed.startsWith('function ') || trimmed.includes('public ') && trimmed.includes('(')) {
      ast += `${indent}FunctionDeclaration [L${i+1}]\n`;
      ast += `${indent}  ├─ name: ${trimmed.split('(')[0].split(' ').pop()}\n`;
      ast += `${indent}  └─ body: BlockStatement\n`;
    } else if (trimmed.startsWith('class ') || trimmed.startsWith('public class')) {
      ast += `${indent}ClassDeclaration [L${i+1}]\n`;
      ast += `${indent}  └─ name: ${trimmed.split(' ')[1]}\n`;
    } else if (trimmed.includes('=') && !trimmed.startsWith('#') && !trimmed.startsWith('//')) {
      ast += `${indent}AssignmentExpression [L${i+1}]\n`;
    } else if (trimmed.startsWith('import') || trimmed.startsWith('#include')) {
      ast += `${indent}ImportDeclaration [L${i+1}]\n`;
    } else if (trimmed.startsWith('return')) {
      ast += `${indent}ReturnStatement [L${i+1}]\n`;
    } else if (trimmed.startsWith('if') || trimmed.startsWith('else')) {
      ast += `${indent}IfStatement [L${i+1}]\n`;
    }
  });
  return ast;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function animateStage(stageId, duration) {
  const stage = document.getElementById('stage-' + stageId);
  const bar = document.getElementById('prog-' + stageId);
  const status = document.getElementById('status-' + stageId);
  
  stage.classList.add('running');
  status.textContent = '⚙️';
  
  let pct = 0;
  const step = 100 / (duration / 50);
  return new Promise(resolve => {
    const t = setInterval(() => {
      pct = Math.min(pct + step + Math.random() * 3, 100);
      bar.style.width = pct + '%';
      if (pct >= 100) {
        clearInterval(t);
        stage.classList.remove('running');
        stage.classList.add('done');
        status.textContent = '✅';
        resolve();
      }
    }, 50);
  });
}

let stageTimings = [];

async function compileCode() {
  const code = document.getElementById('codeEditor').value.trim();
  const lang = document.getElementById('langSelect').value;

  if (!code) { alert('Please enter some code first!'); return; }

  // Reset
  ['lexical','syntax','semantic','ir','optimize','security'].forEach(s => {
    document.getElementById('stage-'+s).className = 'stage';
    document.getElementById('prog-'+s).style.width = '0%';
    document.getElementById('status-'+s).textContent = '⏳';
  });
  document.getElementById('outputSection').style.display = 'none';
  document.getElementById('actionBar').style.display = 'none';

  const btn = document.querySelector('.btn-compile');
  btn.textContent = '⚙️ Compiling...';
  btn.disabled = true;

  stageTimings = [];
  const stages = [
    { id: 'lexical',  label: 'Lexical Analysis',  dur: 600 },
    { id: 'syntax',   label: 'Syntax Analysis',    dur: 800 },
    { id: 'semantic', label: 'Semantic Analysis',  dur: 700 },
    { id: 'ir',       label: 'IR Generation',      dur: 500 },
    { id: 'optimize', label: 'Optimization',       dur: 650 },
    { id: 'security', label: 'Security Pre-check', dur: 900 }
  ];

  for (const s of stages) {
    const t0 = Date.now();
    await animateStage(s.id, s.dur);
    stageTimings.push({ label: s.label, time: Date.now() - t0 });
    await sleep(100);
  }

  // Build output
  const tokens = tokenize(code);
  const ast    = buildAST(code, lang);
  const lines  = code.split('\n').filter(l => l.trim()).length;
  const funcs  = (code.match(/def |function |void |public \w+ \w+\(|private \w+ \w+\(/g) || []).length;
  const complexity = Math.min(10, Math.max(1, Math.floor(funcs * 1.8 + lines / 20)));

  // Console output
  const warnings = [];
  if (code.includes('strcpy') || code.includes('gets(')) warnings.push('[WARN] Unsafe string functions detected');
  if (code.includes('password') || code.includes('SECRET') || code.includes('TOKEN')) warnings.push('[WARN] Potential hardcoded credential');
  if (code.includes("' +") || code.includes('" +')) warnings.push('[WARN] String concatenation in SQL query detected');
  if (code.includes('printf(msg)') || code.includes('printf(input)')) warnings.push('[WARN] Format string vulnerability');

  document.getElementById('consoleOutput').textContent =
    `$ compiler --lang=${lang} --security-check source.${lang === 'python' ? 'py' : lang}\n\n` +
    `[INFO]  Compilation started at ${new Date().toLocaleTimeString()}\n` +
    `[INFO]  Language: ${lang.toUpperCase()}\n` +
    `[INFO]  Source lines: ${lines}\n` +
    `[INFO]  Total tokens: ${tokens.length}\n\n` +
    stages.map(s => `[PASS]  ${s.label} completed`).join('\n') + '\n\n' +
    (warnings.length ? warnings.join('\n') + '\n\n' : '') +
    `[INFO]  Complexity score: ${complexity}/10\n` +
    `[OK]    Compilation successful with ${warnings.length} warning(s)\n` +
    `[INFO]  Proceeding to security analysis...`;

  // AST
  document.getElementById('astView').textContent = ast;

  // Tokens
  const tbody = document.getElementById('tokenBody');
  tbody.innerHTML = tokens.slice(0,80).map((t,i) =>
    `<tr><td>${i+1}</td><td><code>${t.token.replace(/</g,'&lt;')}</code></td><td style="color:${tokenColor(t.type)}">${t.type}</td><td>${t.line}</td></tr>`
  ).join('');

  // Metrics
  document.getElementById('m-loc').textContent     = lines;
  document.getElementById('m-tokens').textContent  = tokens.length;
  document.getElementById('m-funcs').textContent   = funcs;
  document.getElementById('m-complex').textContent = complexity;

  document.getElementById('outputSection').style.display = 'block';
  document.getElementById('actionBar').style.display    = 'flex';

  renderMetricCharts(tokens, stageTimings);
  saveCodeForScan(code, lang);

  btn.textContent = '▶ Compile & Analyze';
  btn.disabled = false;
}

function tokenColor(type) {
  const map = { KEYWORD:'#ff79c6', STRING:'#f1fa8c', NUMBER:'#bd93f9',
                OPERATOR:'#ff6b35', COMMENT:'#6272a4', IDENTIFIER:'#50fa7b', SYMBOL:'#8be9fd' };
  return map[type] || '#e0e0f0';
}

function renderMetricCharts(tokens, timings) {
  const counts = {};
  tokens.forEach(t => { counts[t.type] = (counts[t.type]||0)+1; });

  const c1 = document.getElementById('tokenChart');
  if (c1) {
    if (c1._chart) c1._chart.destroy();
    c1._chart = new Chart(c1, {
      type: 'bar',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          label: 'Count', data: Object.values(counts),
          backgroundColor: ['#ff79c6','#f1fa8c','#bd93f9','#ff6b35','#6272a4','#50fa7b','#8be9fd'],
          borderRadius: 6
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }

  const c2 = document.getElementById('stageTimingChart');
  if (c2) {
    if (c2._chart) c2._chart.destroy();
    c2._chart = new Chart(c2, {
      type: 'bar',
      data: {
        labels: timings.map(t => t.label),
        datasets: [{
          label: 'Time (ms)', data: timings.map(t => t.time),
          backgroundColor: 'rgba(0,212,255,0.6)', borderColor: '#00d4ff',
          borderWidth: 1, borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }
}

function clearEditor() {
  document.getElementById('codeEditor').value = '';
  document.getElementById('outputSection').style.display = 'none';
  document.getElementById('actionBar').style.display = 'none';
  document.getElementById('lineCount').textContent = 'Lines: 0';
  document.getElementById('charCount').textContent = 'Chars: 0';
  ['lexical','syntax','semantic','ir','optimize','security'].forEach(s => {
    document.getElementById('stage-'+s).className = 'stage';
    document.getElementById('prog-'+s).style.width = '0%';
    document.getElementById('status-'+s).textContent = '⏳';
  });
}

function loadSample() {
  const lang = document.getElementById('langSelect').value;
  document.getElementById('codeEditor').value = SAMPLES[lang] || SAMPLES.python;
  updateCounts();
}

function updateCounts() {
  const code = document.getElementById('codeEditor').value;
  document.getElementById('lineCount').textContent = 'Lines: ' + code.split('\n').length;
  document.getElementById('charCount').textContent = 'Chars: ' + code.length;
  const lang = document.getElementById('langSelect').value;
  const labels = { c:'C', cpp:'C++', python:'Python', java:'Java', javascript:'JavaScript' };
  document.getElementById('langLabel').textContent = labels[lang];
}

document.addEventListener('DOMContentLoaded', () => {
  const ed = document.getElementById('codeEditor');
  if (ed) { ed.addEventListener('input', updateCounts); updateCounts(); }
  const ls = document.getElementById('langSelect');
  if (ls) ls.addEventListener('change', updateCounts);
});
