# 🛡️ Secure Software Development Platform

## Project Structure

```
SecurePlatform/
│
├── index.html          ← 🏠 Main Landing Page  (localhost:3000)
├── module1.html        ← ⚙️  Module 1: Code Analysis & Compilation
├── module2.html        ← 🔍 Module 2: Security Risk Detection
├── module3.html        ← 📊 Module 3: Security Reporting & Recommendation
│
├── css/
│   └── style.css       ← All styles (dark cyber theme)
│
├── js/
│   ├── main.js         ← Shared utilities & export helpers
│   ├── home-charts.js  ← Landing page animated counters & charts
│   ├── module1.js      ← Compiler pipeline, AST, tokenizer, charts
│   ├── module2.js      ← OWASP vulnerability scanner engine
│   └── module3.js      ← 6 analytics charts (radar, scatter, line...)
│
├── server.py           ← 🐍 Python HTTP server  →  python server.py
│
└── .vscode/
    ├── launch.json     ← Run with F5 in VS Code
    └── settings.json   ← Editor preferences
```

## How to Run

```bash
# Navigate to the folder
cd SecurePlatform

# Start the server (Python built-in, no install needed)
python server.py

# Opens automatically at:
# http://localhost:3000
```

## Module Features

| Module | Page | Key Features |
|--------|------|--------------|
| Landing | index.html | Animated stats, 3 module cards, pipeline flow, 3 overview charts |
| Module 1 | module1.html | Code editor (5 languages), 6-stage animated pipeline, AST, tokens, metric charts |
| Module 2 | module2.html | OWASP scanner, radar animation, real-time results, severity & risk charts |
| Module 3 | module3.html | Score circle, 6 analytics charts, recommendations, audit table, export |
