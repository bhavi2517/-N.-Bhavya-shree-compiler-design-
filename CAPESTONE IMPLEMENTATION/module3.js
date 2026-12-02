/* ── module3.js ─── Security Reporting & Charts ──────────── */

document.addEventListener('DOMContentLoaded', () => {
  animateScore();
  renderAllCharts();
});

function animateScore() {
  const arc = document.getElementById('scoreArc');
  const val = document.getElementById('scoreVal');
  if (!arc || !val) return;
  const target = 70;
  const circumference = 314;
  let current = 0;
  const timer = setInterval(() => {
    current = Math.min(current + 1.5, target);
    const offset = circumference - (circumference * current / 100);
    arc.style.strokeDashoffset = offset;
    val.textContent = Math.floor(current);
    if (current >= target) clearInterval(timer);
  }, 20);
}

function renderAllCharts() {
  renderSeverityBreakdown();
  renderScoreTimeline();
  renderOwaspRadar();
  renderAttackVector();
  renderRiskVsComplex();
  renderDetectionTimeline();
}

/* 1) Severity Breakdown — Doughnut with center label */
function renderSeverityBreakdown() {
  const ctx = document.getElementById('sevBreakChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Critical (2)','High (3)','Medium (5)','Low (4)'],
      datasets: [{
        data: [2,3,5,4],
        backgroundColor: ['#ff3366','#ff6b35','#ffcc00','#00ff88'],
        borderColor: '#0d0d1f', borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      cutout: '62%',
      plugins: {
        legend: { position:'right', labels:{ color:'#9ca3af', font:{size:12}, padding:12 } },
        tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw} issues` } }
      }
    },
    plugins: [{
      id:'center', afterDraw(chart) {
        const { ctx, chartArea:{left,right,top,bottom} } = chart;
        ctx.save();
        ctx.font = 'bold 32px JetBrains Mono, monospace';
        ctx.fillStyle = '#e0e0f0'; ctx.textAlign='center';
        ctx.fillText('14', (left+right)/2, (top+bottom)/2+6);
        ctx.font = '11px Inter, sans-serif';
        ctx.fillStyle = '#6b7280';
        ctx.fillText('Total Issues', (left+right)/2, (top+bottom)/2+26);
        ctx.restore();
      }
    }]
  });
}

/* 2) Security Score Over Time — Line with gradient fill */
function renderScoreTimeline() {
  const ctx = document.getElementById('scoreTimeChart');
  if (!ctx) return;
  const gradient = ctx.getContext('2d').createLinearGradient(0,0,0,220);
  gradient.addColorStop(0, 'rgba(0,212,255,0.3)');
  gradient.addColorStop(1, 'rgba(0,212,255,0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6','Week 7','Week 8'],
      datasets: [
        {
          label:'Security Score', data:[42,48,53,61,58,65,72,70],
          borderColor:'#00d4ff', backgroundColor: gradient,
          tension:0.4, fill:true, pointRadius:5,
          pointBackgroundColor:'#00d4ff', pointBorderColor:'#050510', pointBorderWidth:2
        },
        {
          label:'Target Score', data:[60,60,60,60,65,65,70,70],
          borderColor:'rgba(0,255,136,0.5)', borderDash:[6,4],
          pointRadius:0, fill:false, tension:0
        }
      ]
    },
    options: {
      plugins:{ legend:{ labels:{ color:'#9ca3af', font:{size:11} } } },
      scales:{
        x:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'} },
        y:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'}, min:0, max:100 }
      }
    }
  });
}

/* 3) OWASP Top 10 — Radar */
function renderOwaspRadar() {
  const ctx = document.getElementById('owaspRadarChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'radar',
    data: {
      labels:['A01 Access','A02 Crypto','A03 Inject','A04 Design','A05 Misconfig','A06 Outdated','A07 Auth','A08 Integrity','A09 Logging','A10 SSRF'],
      datasets: [
        {
          label:'Vulnerabilities Found', data:[3,1,4,0,1,2,2,0,1,0],
          borderColor:'#ff3366', backgroundColor:'rgba(255,51,102,0.15)',
          pointBackgroundColor:'#ff3366', pointRadius:4
        },
        {
          label:'Recommended Threshold', data:[1,1,1,1,1,1,1,1,1,1],
          borderColor:'rgba(0,212,255,0.4)', backgroundColor:'rgba(0,212,255,0.05)',
          borderDash:[4,4], pointRadius:0
        }
      ]
    },
    options: {
      plugins:{ legend:{ labels:{ color:'#9ca3af', font:{size:11} } } },
      scales:{
        r:{
          ticks:{ color:'#6b7280', backdropColor:'transparent', stepSize:1 },
          grid:{ color:'rgba(255,255,255,0.08)' },
          pointLabels:{ color:'#9ca3af', font:{size:9} },
          min:0
        }
      }
    }
  });
}

/* 4) Attack Vector Distribution — Horizontal Bar */
function renderAttackVector() {
  const ctx = document.getElementById('attackVectorChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels:['Network (Remote)','Local','Adjacent Network','Physical'],
      datasets:[{
        label:'Vulnerabilities', data:[8,3,2,1],
        backgroundColor:['rgba(255,51,102,0.7)','rgba(255,107,53,0.7)','rgba(255,204,0,0.7)','rgba(0,255,136,0.7)'],
        borderRadius:8, borderWidth:0
      }]
    },
    options:{
      indexAxis:'y',
      plugins:{ legend:{display:false} },
      scales:{
        x:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'} },
        y:{ ticks:{color:'#6b7280'}, grid:{color:'transparent'} }
      }
    }
  });
}

/* 5) Risk vs Code Complexity — Scatter */
function renderRiskVsComplex() {
  const ctx = document.getElementById('riskComplexChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets:[
        {
          label:'Functions', data:[
            {x:2,y:1},{x:4,y:3},{x:3,y:5},{x:6,y:7},{x:5,y:4},
            {x:8,y:9},{x:7,y:6},{x:9,y:8},{x:1,y:2},{x:10,y:10}
          ],
          backgroundColor:'rgba(0,212,255,0.6)', pointRadius:7,
          pointHoverRadius:10
        },
        {
          label:'Trend Line', data:[{x:0,y:0},{x:10,y:10}],
          type:'line', borderColor:'rgba(255,107,53,0.5)', borderDash:[5,5],
          pointRadius:0, fill:false
        }
      ]
    },
    options:{
      plugins:{ legend:{ labels:{ color:'#9ca3af', font:{size:11} } } },
      scales:{
        x:{ title:{display:true, text:'Complexity Score', color:'#6b7280'},
            ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'}, min:0, max:11 },
        y:{ title:{display:true, text:'Risk Score',  color:'#6b7280'},
            ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'}, min:0, max:11 }
      }
    }
  });
}

/* 6) Detection Timeline — Line multi-dataset */
function renderDetectionTimeline() {
  const ctx = document.getElementById('timelineChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'line',
    data: {
      labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'],
      datasets:[
        { label:'Critical', data:[3,2,4,1,2,3,2,1,2,2,2], borderColor:'#ff3366', backgroundColor:'rgba(255,51,102,0.08)', fill:true, tension:0.4, pointRadius:4 },
        { label:'High',     data:[4,5,3,6,4,3,4,3,3,3,3], borderColor:'#ff6b35', backgroundColor:'rgba(255,107,53,0.08)', fill:true, tension:0.4, pointRadius:4 },
        { label:'Medium',   data:[6,7,5,8,7,6,5,5,5,5,5], borderColor:'#ffcc00', backgroundColor:'rgba(255,204,0,0.05)',  fill:true, tension:0.4, pointRadius:4 },
        { label:'Low',      data:[8,6,9,7,8,6,7,4,4,4,4], borderColor:'#00ff88', backgroundColor:'rgba(0,255,136,0.05)', fill:true, tension:0.4, pointRadius:4 }
      ]
    },
    options:{
      plugins:{ legend:{ labels:{ color:'#9ca3af', font:{size:11} } } },
      scales:{
        x:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'} },
        y:{ ticks:{color:'#6b7280'}, grid:{color:'rgba(255,255,255,0.05)'}, min:0 }
      }
    }
  });
}
