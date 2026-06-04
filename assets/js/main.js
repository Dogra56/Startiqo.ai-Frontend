/* ================================================
   STARTIQOS.AI — Main JavaScript
================================================ */
(function () {
  'use strict';

  /* PAGE LOADER */
  function initLoader() {
    const loader = document.getElementById('page-loader');
    if (!loader) return;
    window.addEventListener('load', () => setTimeout(() => loader.classList.add('hidden'), 800));
  }

  /* CURSOR */
  function initCursor() {
    if (window.matchMedia('(hover:none) and (pointer:coarse)').matches) return;
    const outer = document.getElementById('cursor-outer');
    const inner = document.getElementById('cursor-inner');
    if (!outer || !inner) return;
    let mx=0, my=0, ox=0, oy=0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      inner.style.left = mx+'px'; inner.style.top = my+'px';
    });
    (function loop() {
      ox += (mx-ox)*.1; oy += (my-oy)*.1;
      outer.style.left = ox+'px'; outer.style.top = oy+'px';
      requestAnimationFrame(loop);
    })();
    const sel = 'a,button,.feat-card,.insight-card,.stat-box,.how-step,.impact-cell,.btn-rose,.btn-ghost,.nav-cta,.demo-card,.val-btn,.tab-btn';
    document.querySelectorAll(sel).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
  }

  /* NAVBAR */
  function initNavbar() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('sticky', window.scrollY > 60);
      updateActiveLink();
    }, { passive:true });
    function updateActiveLink() {
      const secs  = document.querySelectorAll('section[id]');
      const links = document.querySelectorAll('.nav-links a');
      let current = '';
      secs.forEach(s => { if (window.scrollY >= s.offsetTop - 110) current = s.id; });
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#'+current));
    }
    const ham    = document.getElementById('nav-ham');
    const mobile = document.getElementById('nav-mobile');
    if (ham && mobile) {
      ham.addEventListener('click', () => { ham.classList.toggle('open'); mobile.classList.toggle('open'); });
      mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { ham.classList.remove('open'); mobile.classList.remove('open'); }));
    }
  }

  /* SCROLL REVEAL */
  function initReveal() {
    const els = document.querySelectorAll('.rv');
    if (!els.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold:0.08 });
    els.forEach(el => io.observe(el));
  }

  /* COUNTER ANIMATION */
  function initCounters() {
    const els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, target = +el.dataset.count, sfx = el.dataset.sfx||'';
        let cur=0; const inc = target/60;
        const timer = setInterval(() => {
          cur = Math.min(cur+inc, target);
          el.textContent = Math.floor(cur)+sfx;
          if (cur >= target) { clearInterval(timer); el.textContent = target+sfx; }
        }, 16);
        io.unobserve(el);
      });
    }, { threshold:.5 });
    els.forEach(c => io.observe(c));
  }

  /* SMOOTH SCROLL */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const t = document.querySelector(a.getAttribute('href'));
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior:'smooth', block:'start' });
      });
    });
  }

  /* VALIDATION DEMO */
  function initValidationDemo() {
    const form     = document.getElementById('val-form');
    const result   = document.getElementById('val-result');
    const btn      = document.getElementById('val-btn');
    const resetBtn = document.getElementById('val-reset');
    if (!form || !result || !btn) return;

    btn.addEventListener('click', () => {
      const idea       = document.getElementById('val-idea')?.value?.trim();
      const market     = document.getElementById('val-market')?.value;
      const stage      = document.getElementById('val-stage')?.value;

      if (!idea || idea.length < 10) {
        showNotif('Please describe your idea in at least 10 characters.', 'error');
        return;
      }

      btn.textContent = 'Analysing...';
      btn.style.opacity = '0.6';
      btn.disabled = true;

      setTimeout(() => {
        const scores = generateScores(idea, market, stage);
        renderResult(scores, idea);
        form.style.display = 'none';
        result.style.display = 'block';
        btn.textContent = 'Analyse My Idea';
        btn.style.opacity = '1';
        btn.disabled = false;

        // Animate meters after render
        setTimeout(() => {
          document.querySelectorAll('.val-meter-fill').forEach(fill => fill.classList.add('animate'));
          animateScoreCircle(scores.overall);
        }, 100);
      }, 1800);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        result.style.display = 'none';
        form.style.display = 'block';
        document.querySelectorAll('.val-meter-fill').forEach(f => f.classList.remove('animate'));
      });
    }
  }

  function generateScores(idea, market, stage) {
    // Deterministic-ish scoring based on inputs
    const seed = idea.length + (market ? market.length : 5) + (stage ? stage.length : 4);
    const rand = (min, max, offset) => Math.min(max, Math.max(min, Math.floor(((seed * (offset+1)) % (max-min+1)) + min)));
    const problemStrength   = rand(55, 92, 1);
    const marketSize        = rand(48, 88, 2);
    const competitor        = rand(40, 85, 3);
    const feasibility       = rand(52, 90, 4);
    const opportunityScore  = rand(50, 95, 5);
    const overall = Math.floor((problemStrength + marketSize + competitor + feasibility + opportunityScore) / 5);
    return { problemStrength, marketSize, competitor, feasibility, opportunityScore, overall };
  }

  function renderResult(scores, idea) {
    const result = document.getElementById('val-result');
    const rating = scores.overall >= 75 ? { label:'Strong Opportunity', cls:'tag-green' }
                 : scores.overall >= 55 ? { label:'Moderate Potential', cls:'tag-yellow' }
                 : { label:'Needs Refinement', cls:'tag-red' };

    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (scores.overall / 100) * circumference;

    result.innerHTML = `
      <div class="demo-card-header">
        <span class="demo-card-title">Validation Report</span>
        <span class="tag ${rating.cls}">${rating.label}</span>
      </div>

      <div style="display:flex;gap:32px;align-items:flex-start;margin-bottom:32px;flex-wrap:wrap;">
        <div class="score-circle">
          <svg class="score-svg" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" stroke="rgba(255,45,107,.1)" stroke-width="3" fill="none"/>
            <circle id="score-arc" cx="60" cy="60" r="52"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${circumference}"
              stroke-width="3"/>
          </svg>
          <span class="score-circle-val" id="score-num">0</span>
          <span class="score-circle-label">Overall</span>
        </div>
        <div style="flex:1;min-width:200px;">
          <div style="font-family:var(--font-mono);font-size:0.6rem;color:var(--dim);letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px;">Your Idea</div>
          <div style="font-family:var(--font-display);font-size:1.05rem;font-weight:800;color:var(--white);line-height:1.4;margin-bottom:12px;">"${idea.slice(0,120)}${idea.length > 120 ? '…' : ''}"</div>
          <div style="font-size:0.82rem;color:var(--silver);line-height:1.7;">${getRecommendation(scores.overall)}</div>
        </div>
      </div>

      <div style="margin-bottom:24px;">
        ${renderMeter('Problem Strength',  scores.problemStrength)}
        ${renderMeter('Market Size',       scores.marketSize)}
        ${renderMeter('Competitive Edge',  scores.competitor)}
        ${renderMeter('Feasibility',       scores.feasibility)}
        ${renderMeter('Opportunity Score', scores.opportunityScore)}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;">
        ${getInsightTags(scores)}
      </div>

      <button id="val-reset" class="btn-ghost" style="width:100%;font-size:.78rem;padding:12px;">← Analyse Another Idea</button>
    `;

    // Re-bind reset
    document.getElementById('val-reset')?.addEventListener('click', () => {
      document.getElementById('val-result').style.display = 'none';
      document.getElementById('val-form').style.display = 'block';
      document.querySelectorAll('.val-meter-fill').forEach(f => f.classList.remove('animate'));
    });

    // Animate score number
    setTimeout(() => {
      animateScoreCircle(scores.overall);
      document.querySelectorAll('.val-meter-fill').forEach(f => f.classList.add('animate'));
    }, 100);
  }

  function renderMeter(label, score) {
    return `
      <div class="val-meter-wrap">
        <div class="val-meter-label">
          <span class="val-meter-name">${label}</span>
          <span class="val-meter-score">${score}/100</span>
        </div>
        <div class="val-meter-bar">
          <div class="val-meter-fill" style="transform:scaleX(0);width:${score}%;"></div>
        </div>
      </div>
    `;
  }

  function animateScoreCircle(target) {
    const arc    = document.getElementById('score-arc');
    const numEl  = document.getElementById('score-num');
    if (!arc || !numEl) return;
    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (target / 100) * circumference;
    arc.style.transition   = 'stroke-dashoffset 1.5s cubic-bezier(.16,1,.3,1)';
    arc.style.strokeDashoffset = offset;
    let cur = 0;
    const timer = setInterval(() => {
      cur = Math.min(cur + target/60, target);
      numEl.textContent = Math.floor(cur);
      if (cur >= target) { clearInterval(timer); numEl.textContent = target; }
    }, 25);
  }

  function getRecommendation(score) {
    if (score >= 75) return 'Strong foundation detected. Your idea shows clear problem-solution fit with identifiable market demand. Recommended next step: lean experiment design.';
    if (score >= 55) return 'Moderate potential identified. Some dimensions need strengthening before full execution. Recommended next step: customer discovery interviews.';
    return 'Concept needs refinement. Core assumptions require validation before resource commitment. Recommended next step: problem re-framing workshop.';
  }

  function getInsightTags(scores) {
    const insights = [];
    if (scores.problemStrength >= 70) insights.push({ text:'Clear Problem Signal', cls:'tag-green' });
    else insights.push({ text:'Problem Needs Clarity', cls:'tag-yellow' });
    if (scores.marketSize >= 65)      insights.push({ text:'Sizeable Market', cls:'tag-green' });
    else insights.push({ text:'Niche Market', cls:'tag-yellow' });
    if (scores.competitor >= 60)      insights.push({ text:'Competitive Moat Possible', cls:'tag-green' });
    else insights.push({ text:'High Competition', cls:'tag-red' });
    if (scores.feasibility >= 65)     insights.push({ text:'Feasible to Build', cls:'tag-green' });
    else insights.push({ text:'Technical Risk Present', cls:'tag-yellow' });
    return insights.map(i => `<span class="tag ${i.cls}" style="width:100%;justify-content:center;">${i.text}</span>`).join('');
  }

  /* ROADMAP DEMO */
  function initRoadmapDemo() {
    const container = document.getElementById('roadmap-demo');
    if (!container) return;

    const phases = [
      {
        label:'Phase 1', title:'Validate',
        weeks:'Weeks 1–4', color:var_rose(),
        tasks:['Customer discovery (20 interviews)','Problem hypothesis documentation','Competitor analysis report','Solution sketch & wireframes']
      },
      {
        label:'Phase 2', title:'Build MVP',
        weeks:'Weeks 5–12', color:'#ec4899',
        tasks:['Core feature set defined','MVP development sprint','Alpha user testing (5 users)','Feedback synthesis & iteration']
      },
      {
        label:'Phase 3', title:'Launch',
        weeks:'Weeks 13–20', color:'#a78bfa',
        tasks:['Beta launch to 100 users','Metrics baseline established','Growth loop identified','Investor deck prepared']
      },
    ];

    container.innerHTML = phases.map((p, i) => `
      <div class="rv d${i+1}" style="background:var(--card);border:1px solid var(--mist-line);padding:28px;position:relative;overflow:hidden;transition:border-color var(--trans-base);" onmouseenter="this.style.borderColor='rgba(255,45,107,.18)'" onmouseleave="this.style.borderColor='var(--mist-line)'">
        <div style="position:absolute;top:0;left:0;right:0;height:2px;background:${p.color};"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
          <span style="font-family:var(--font-mono);font-size:0.56rem;font-weight:700;letter-spacing:.18em;color:${p.color};text-transform:uppercase;">${p.label}</span>
          <span style="font-family:var(--font-mono);font-size:0.52rem;color:var(--dim);letter-spacing:.12em;">${p.weeks}</span>
        </div>
        <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;color:var(--white);margin-bottom:16px;">${p.title}</div>
        <ul style="list-style:none;">
          ${p.tasks.map(t => `
            <li style="display:flex;align-items:flex-start;gap:10px;font-size:0.82rem;color:var(--silver);margin-bottom:10px;line-height:1.55;">
              <span style="color:${p.color};margin-top:2px;flex-shrink:0;">→</span>${t}
            </li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  function var_rose() { return '#ff2d6b'; }

  /* NOTIFICATION */
  function showNotif(msg, type='info') {
    const n = document.createElement('div');
    n.style.cssText = `position:fixed;bottom:32px;right:32px;z-index:99999;background:var(--card);border:1px solid ${type==='error'?'#f87171':'var(--rose)'};padding:16px 24px;font-family:var(--font-body);font-size:0.85rem;color:var(--white);max-width:320px;animation:fadeUp .4s ease both;`;
    n.textContent = msg;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 3500);
  }

  /* INIT */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initCursor();
    initNavbar();
    initReveal();
    initCounters();
    initSmoothScroll();
    initValidationDemo();
    initRoadmapDemo();
  });

  window.StartIQOS = { showNotif };
})();
