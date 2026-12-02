/* ── home-charts.js ─────────────────────────────────── */
// Animated counter
function animateCounter(id, target, suffix='') {
  const el = document.getElementById(id);
  if (!el) return;
  let count = 0;
  const step = target / 60;
  const timer = setInterval(() => {
    count = Math.min(count + step, target);
    el.innerHTML = Math.floor(count).toLocaleString() + suffix;
    if (count >= target) clearInterval(timer);
  }, 20);
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => animateCounter('stat1', 1247), 300);
  setTimeout(() => animateCounter('stat2', 3892), 500);
  setTimeout(() => animateCounter('stat3', 2641), 700);
  setTimeout(() => { animateCounter('stat4', 87); document.getElementById('stat4').innerHTML = '87<span>%</span>'; }, 900);

  const chartDefaults = {
    color: '#e0e0f0',
    plugins: { legend: { labels: { color: '#6b7280', font: { size: 11 } } } },
    scales: {
      x: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  // Vuln Distribution — Doughnut
  const c1 = document.getElementById('vulnDistChart');
  if (c1) new Chart(c1, {
    type: 'doughnut',
    data: {
      labels: ['Critical','High','Medium','Low'],
      datasets: [{ data: [2,3,5,4], backgroundColor: ['#ff3366','#ff6b35','#ffcc00','#00ff88'], borderWidth: 0 }]
    },
    options: { plugins: { legend: { labels: { color: '#6b7280', font: { size: 11 } } } }, cutout: '65%' }
  });

  // Score Trend — Line
  const c2 = document.getElementById('scoreTrendChart');
  if (c2) new Chart(c2, {
    type: 'line',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun'],
      datasets: [{
        label: 'Security Score', data: [52,58,65,61,70,87],
        borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.08)',
        tension: 0.4, fill: true, pointBackgroundColor: '#00d4ff'
      }]
    },
    options: { ...chartDefaults, plugins: { legend: { labels: { color: '#6b7280' } } } }
  });

  // Language Risk — Bar
  const c3 = document.getElementById('langRiskChart');
  if (c3) new Chart(c3, {
    type: 'bar',
    data: {
      labels: ['C/C++','Python','Java','JavaScript'],
      datasets: [{ label: 'Risk Score', data: [85,62,55,70], backgroundColor: ['#ff3366','#ff6b35','#ffcc00','#9b59f5'], borderRadius: 6 }]
    },
    options: { ...chartDefaults, plugins: { legend: { labels: { color: '#6b7280' } } } }
  });
});
