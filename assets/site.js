/* Xinrui Song: site script v4 (quant branch): router, detail renderer, typing, ghost nav. No dependencies. */
(function () {
  'use strict';

  /* ---------- project order shown on the home page (quant branch: public market research first, private internship work third) ---------- */
  const PROJECTS = [
    { id: 'spy-ief-research-atlas', year: '2024–26', type: 'Course study, extended', role: 'Co-author of the 2024 study; research questions and review for the extension',
      summary: 'IEF rose on 78% of the worst SPY days overall, versus 40–49% in the two periods since 2022; I examined this weaker historical protection using return data, inflation context and time-series evaluation.',
      tools: 'Python, JavaScript, Plotly' },
    { id: 'bankroll-risk', year: '2025–26', type: 'Independent study', role: 'Numerical validation, uncertainty propagation, Python/web comparison',
      summary: 'A simulated ruin probability can be wrong for three reasons: simulation noise, an uncertain win rate, and the wrong model of how results arrive. I measure each one separately against an exact first-passage benchmark; only the first shrinks with more computing.',
      tools: 'Python, NumPy, SciPy, Node' },
    { id: 'quant-platform', year: '2026', type: 'Internship research', role: 'Factor definitions, backtest contract and validation checks; the NAV risk monitor end to end',
      summary: 'Two systems from a summer at Guangzhou Futures: a factor research platform for 54 commodity futures with look-ahead ruled out by construction, and a net-value risk monitor I designed around one measure, the slope of the equity curve, that turns an account’s daily net value into graded de-risking alerts.',
      tools: 'Python, pandas, NumPy, JavaScript',
      note: 'Internship work. No firm data appears here; the firm’s code, account series and core algorithms stay private. The demo workbench is a separate build on synthetic accounts.' },
    { id: 'olist-delivery-promises', year: '2026', type: 'Independent research', role: 'Research question, quantile derivation, pre-registered design, evaluation',
      summary: 'Under a 9:1 late-to-early cost ratio, promising the 90% quantile of delivery time instead of the mean cut expected loss by 34% and raised on-time coverage from 65.5% to 91.4% on 12,045 orders. A pre-registered comparison then tests whether a lower-loss model promises fewer days.',
      tools: 'Python, pandas, scikit-learn, DuckDB' },
    { id: 'health-dashboard', year: '2026', type: 'Course project, reanalysed', role: 'Team lead: research question, analysis, narrative and map; specifications and review in the reanalysis',
      summary: 'The same discipline on public-health data: adjusted regression, fixed-effects panels and held-out prediction across 63 countries and 159 DHS surveys, with intervals that include zero reported as such.',
      tools: 'Python, statsmodels, scikit-learn' },
  ];

  const CONTRIBUTION = {
    'bankroll-risk': 'I focused on how reliable the simulated risk estimates are. For the ruin events that 100-hand checkpoints miss, I added a Brownian-bridge correction and checked the results against the exact finite-horizon first-passage formula. When an engine update changed results for the same inputs and seed, I separated the effect of the new random numbers from that of the correction, and used 40 seeds of 2,000 paths to tell Monte Carlo variation apart from a systematic change in how ruin was detected. I also studied uncertain win rates and other ways results might arrive, compared the Python research engine with the web version, and recorded the settings, seeds, versions and limitations so each comparison can be rerun. AI tools helped me review code and tests and check calculations.',
    'olist-delivery-promises': 'I led the project: the research question, the derivation of the promise as a quantile, the pre-registration, the matched evaluation design and the write-up. Every reported number is recomputed by a check script from the saved per-order results (362 tests). AI tools helped refine selected parts of the code; the authorship statement in the repository records the scope.',
    'quant-platform': 'Both parts were my own work during the internship. For the factor platform I defined the factors, the backtest contract and the validation checks. The net-value risk monitor is my design end to end: the slope-based growth-rate measure, the two-threshold rule, the scoring, the calibration of each rule against the drawdowns that followed its signals, and the offline tool itself. The code and the account data stay with the firm.',
  };

  /* Each project's entry points. `dashboard` is a page served by this site; `second` is a
     companion page; `offline` is a downloadable file; `app` is an external live app and is
     rendered only once it holds a real URL. */
  const LINKS = {
    'bankroll-risk': { dashboard: 'projects/poker-risk-lab/', dashboardLabel: 'Research overview', second: 'projects/poker-risk-lab/case-study/', secondLabel: 'Case study',
      app: 'https://poker-analytics-suite.onrender.com/', appLabel: 'Interactive lab', hint: 'Runs on Render\'s free plan; after a quiet spell the first visit takes about a minute to start.' },
    'olist-delivery-promises': { dashboard: 'https://suzanneisgenius.github.io/olist-delivery-promises/', dashboardLabel: 'Project site' },
    'quant-platform': { dashboard: 'https://suzanneisgenius.github.io/nav-risk-workbench/', dashboardLabel: 'Demo workbench' },
    'health-dashboard': { dashboard: 'malaria_dashboard_v3_8_4.html', dashboardLabel: 'Dashboard' },
    'spy-ief-research-atlas': { dashboard: 'projects/spy-ief/', dashboardLabel: 'Interactive atlas', offline: 'projects/spy-ief/offline.html', offlineLabel: 'Offline atlas' },
  };

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = n => String(n).padStart(2, '0');

  /* ---------- theme ---------- */
  const toggle = $('#theme-toggle');
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('xs-theme', t); } catch (e) {}
    /* the accessible name contains the visible word, so voice control can target the button */
    if (toggle) { toggle.textContent = t === 'dark' ? 'Light' : 'Dark'; toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); }
  }
  if (toggle) toggle.addEventListener('click', e => { e.preventDefault(); setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });

  /* ---------- terminal tabs (reference 03) ----------
     Content lives in <template> elements. Clicking a tab types the plain text at 4 ms/char,
     then swaps in the HTML so links work. Switching tabs cancels the run in flight.
     Deep link: #t/about, #t/education, #t/contact. Static under reduced motion. */
  const term = $('#terminal');
  const tabs = $$('.tabs a[data-tab]');
  let token = 0, timer = null;

  function setTabsDisabled(on) {
    $$('.tabs a').forEach(a => { a.classList.toggle('disabled', on); if (on) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled'); });
  }
  function openTab(key, opts) {
    const tpl = document.getElementById('tab-' + key); if (!tpl || !term) return false;
    opts = opts || {};
    token++; const my = token;
    if (timer) { clearTimeout(timer); timer = null; }
    tabs.forEach(a => { if (a.dataset.tab === key) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const html = tpl.innerHTML.trim();
    term.hidden = false;
    if (reduced() || opts.instant) { term.removeAttribute('aria-busy'); term.innerHTML = html; setTabsDisabled(false); return true; }
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const text = tmp.textContent;
    term.textContent = '';
    const caret = document.createElement('span'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true'); term.appendChild(caret);
    setTabsDisabled(true);
    term.setAttribute('aria-busy', 'true'); /* screen readers hear the finished text once, not each typed character */
    let i = 0;
    const step = () => {
      if (my !== token) return;
      if (i < text.length) {
        caret.before(document.createTextNode(text[i++]));
        term.scrollTop = term.scrollHeight;
        timer = setTimeout(step, text[i - 1] === '\n' ? 24 : 4);
      } else {
        term.innerHTML = html;
        term.removeAttribute('aria-busy');
        setTabsDisabled(false);
      }
    };
    timer = setTimeout(step, 0);
    return true;
  }
  tabs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (a.classList.contains('disabled')) return; history.replaceState(null, '', '#t/' + a.dataset.tab); openTab(a.dataset.tab); }));
  $$('a[href^="#t/"]:not([data-tab])').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const key = a.getAttribute('href').slice(3);
    if (vHome.hidden) { location.hash = '#t/' + key; return; }
    history.replaceState(null, '', '#t/' + key); window.scrollTo({ top: 0 }); openTab(key);
  }));

  /* hero typed line is gone; the terminal is the typing locus. */

  /* ---------- home list ---------- */
  function renderHome() {
    const list = $('#project-list'); if (!list) return;
    list.innerHTML = PROJECTS.map((p, i) => {
      const d = DETAILS[p.id];
      return `<a class="project-row" href="#/${p.id}">
        <span class="idx">${pad2(i + 1)}<small>${esc(p.year)}</small></span>
        <div>
          <h3 class="t2">${esc(d.title)}</h3>
          <p class="summary">${esc(p.summary)}</p>
        </div>
        <div class="spec-row compact">
            <div class="spec-item"><span class="spec-l">Project</span><span class="spec-v">${esc(p.type)}</span></div>
            <div class="spec-item"><span class="spec-l">Tools</span><span class="spec-v">${esc(p.tools)}</span></div>
            ${p.note ? `<div class="spec-item"><span class="spec-l">Access</span><span class="spec-v">Private code and data</span></div>` : ''}
        </div>
      </a>`;
    }).join('');
    /* the SPY/IEF figure is 480 KB, so it loads on demand; pointing at its row starts the download early */
    const warm = e => { if (e.target.closest && e.target.closest('a[href="#/' + SPY_ID + '"]')) loadSpyFigure(); };
    ['pointerover', 'focusin', 'touchstart'].forEach(t => list.addEventListener(t, warm, { passive: true }));
  }

  /* ---------- SPY / IEF figure, loaded only when its page is opened ---------- */
  const SPY_ID = 'spy-ief-research-atlas';
  let spyLoading = false, sectionScrollY = null;
  function loadSpyFigure() {
    if (window.SPY_FIGURE || spyLoading) return;
    spyLoading = true;
    const s = document.createElement('script');
    s.src = 'assets/spy-figure.js';
    s.onload = () => {
      const slot = document.getElementById('spy-slot');
      if (!slot || !window.SPY_FIGURE || slot.firstChild) return;
      slot.innerHTML = window.SPY_FIGURE;
      /* a direct link to a section was scrolled before the figure arrived: land on it again unless the reader has moved */
      const m = location.hash.match(/^#\/[a-z0-9-]+\/([a-z0-9-]+)/);
      const sec = m && document.getElementById('sec-' + m[1]);
      if (sec && sectionScrollY !== null && Math.abs(window.scrollY - sectionScrollY) < 8) sec.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    s.onerror = () => { spyLoading = false; };
    document.head.appendChild(s);
  }

  /* ---------- detail ---------- */
  const stripNum = s => String(s).replace(/^\s*\d+\s*[·./-]\s*/, '');
  const sentence = s => stripNum(s).split(' ').map((w, i) => (i === 0 || /^[A-Z0-9&]+$/.test(w) || /\d/.test(w)) ? w : w.toLowerCase()).join(' ');

  /* spec sheet: facts + key numbers in one ruled strip; notes become footnotes */
  function specSheet(id, d, p) {
    const L = LINKS[id] || {};
    const items = [
      { l: 'Project', v: `${esc(p.type)}, ${esc(p.year)}` },
      { l: 'Tools', v: esc((d.chips || []).join(', ')) },
    ];
    const notes = [];
    if (L.dashboard) {
      const sep = ' <span class="sep">/</span> ';
      let v = `<a class="ext" href="${esc(L.dashboard)}" target="_blank" rel="noopener">${esc(L.dashboardLabel)}</a>`;
      if (L.second) v += sep + `<a class="ext" href="${esc(L.second)}" target="_blank" rel="noopener">${esc(L.secondLabel)}</a>`;
      if (L.offline) v += sep + `<a href="${esc(L.offline)}" download>${esc(L.offlineLabel)}</a>`;
      if (L.app && /^https?:\/\//.test(L.app)) {
        v += sep + `<a class="ext" href="${esc(L.app)}" target="_blank" rel="noopener">${esc(L.appLabel)}</a>`;
        if (L.hint) { notes.push(L.hint); v += `<sup>${notes.length}</sup>`; }
      }
      items.push({ l: 'Open', v });
    }
    const nums = (d.metrics && !d.actions) ? d.metrics.map(m => {
      let v = esc(m.value);
      if (m.note) { notes.push(m.note); v += `<sup>${notes.length}</sup>`; }
      return { l: esc(m.label), v, num: true };
    }) : [];
    const row = arr => `<div class="spec-row">${arr.map(i => `<div class="spec-item${i.num ? ' num' : ''}"><span class="spec-l">${i.l}</span><span class="spec-v">${i.v}</span></div>`).join('')}</div>`;
    return `<div class="spec">${row(items)}${nums.length ? row(nums) : ''}</div>
      ${notes.length ? `<ol class="spec-notes">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}`;
  }

  function validation(d) {
    if (!d.validation) return '';
    return `<p class="meta" style="margin-top:20px">${esc(d.validation.caption)}</p>
      <table class="plain"><thead><tr><th>Method</th><th>Ruin probability</th></tr></thead><tbody>
      ${d.validation.rows.map(r => `<tr><td>${esc(r.m)}</td><td class="num">${esc(r.v)}${r.ci ? `<em>${esc(r.ci)}</em>` : ''}</td></tr>`).join('')}
      </tbody></table>`;
  }
  function strands(d) {
    if (!d.strands) return '';
    return `<div class="strands"><p class="meta">Four sources of error, isolated</p>
      ${d.strands.map(s => `<div class="strand"><span class="mono">${esc(stripNum(s.tag.replace(/^STRAND\s*/i, '')).toLowerCase())}</span><h3>${s.title}</h3><p>${s.body}</p></div>`).join('')}
    </div>`;
  }
  /* exhibit: a screenshot is the project's front door, so the whole image links to the live
     thing it shows (the external app if there is one, else the hosted dashboard) and carries a
     visible "Open" label; the SPY/IEF data figure follows its screenshot. */
  function figure(id, d) {
    const L = LINKS[id] || {};
    let shot = '';
    if (d.screenshot) {
      const href = L.app && /^https?:\/\//.test(L.app) ? L.app : L.dashboard;
      const label = href ? 'Open the ' + String(L.app && /^https?:\/\//.test(L.app) ? L.appLabel : L.dashboardLabel).toLowerCase() : '';
      const size = d.screenshotSize ? ` width="${d.screenshotSize[0]}" height="${d.screenshotSize[1]}"` : '';
      /* one retry with a cache-busting query: a 404 cached during a Pages redeploy otherwise sticks for ten minutes */
      const retry = `onerror="if(!this.dataset.r){this.dataset.r=1;this.src=this.src.split('?')[0]+'?r='+Date.now()}"`;
      const img = `<img src="${esc(d.screenshot)}" alt="${esc(d.screenshotAlt || '')}"${size} loading="lazy" ${retry}>`;
      const inner = href
        ? `<a class="figure-link" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(label)} (opens in a new tab)">${img}<span class="open-label ext">${esc(label)}</span></a>`
        : img;
      shot = `<figure class="figure">${inner}<figcaption>${esc(d.screenshotAlt || '')}</figcaption></figure>`;
    }
    if (id === SPY_ID) {
      return shot + `<div class="spy-figure">
        <p class="t2">When stocks fell hardest, did bonds still help?</p>
        <p class="meta" style="margin-top:8px">SPY and IEF return indices, 2002-08-01 = 100, log scale. Data through 2026-10-02.</p>
        <div class="spy-slot" id="spy-slot">${window.SPY_FIGURE || ''}</div></div>`;
    }
    return shot;
  }
  const chev = dir => dir === 'prev'
    ? '<svg viewBox="0 0 22 44" aria-hidden="true"><path d="M16 4 L5 22 L16 40"/></svg>'
    : '<svg viewBox="0 0 22 44" aria-hidden="true"><path d="M6 4 L17 22 L6 40"/></svg>';

  function renderDetail(id) {
    const d = DETAILS[id]; if (!d) return false;
    const idx = PROJECTS.findIndex(p => p.id === id);
    const p = PROJECTS[idx];
    const pi = (idx - 1 + PROJECTS.length) % PROJECTS.length, ni = (idx + 1) % PROJECTS.length;
    const prev = PROJECTS[pi], next = PROJECTS[ni];
    const contribution = d.contribution || CONTRIBUTION[id];
    const sections = (d.sections || []).filter(s => !/my contribution/i.test(s[0]));
    const heads = sections.map(s => { const text = sentence(s[0]); return { text, slug: text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }; });

    $('#detail-root').innerHTML = `
      <article class="detail">
        <a class="side-arrow prev" href="#/${prev.id}" aria-label="Previous: ${esc(DETAILS[prev.id].title)}">${chev('prev')}<span>${pad2(pi + 1)}</span></a>
        <a class="side-arrow next" href="#/${next.id}" aria-label="Next: ${esc(DETAILS[next.id].title)}">${chev('next')}<span>${pad2(ni + 1)}</span></a>
        <div class="wrap">
          <header>
            <div class="crumbs"><span class="mono">${pad2(idx + 1)} / ${pad2(PROJECTS.length)}</span><a class="back" href="#projects">All projects</a></div>
            <h1 class="t1" tabindex="-1">${esc(d.title)}</h1>
            ${d.subtitle ? `<p class="subtitle">${esc(d.subtitle)}</p>` : ''}
          </header>
          <div class="exhibit">${figure(id, d)}</div>
          ${specSheet(id, d, p)}
          <div class="read">
            <div class="lead">
              <p class="t2 question">${esc(d.headline)}</p>
              <p class="tagline">${d.tagline}</p>
              ${p.note ? `<p class="private">${esc(p.note)}</p>` : ''}
            </div>
            <div class="text">
              ${contribution ? `<div class="mypart"><span class="meta">My part</span><p>${contribution}</p></div>` : ''}
              <div class="body">
                ${sections.map((s, i) => {
                  const h = heads[i]; let extra = '';
                  if (/method/i.test(h.text)) extra = strands(d);
                  if (/^validation/i.test(h.text)) extra = validation(d);
                  return `<h2 class="t2" id="sec-${h.slug}">${esc(h.text)}</h2><p>${s[1]}</p>${extra}`;
                }).join('')}
                ${(!heads.some(h => /^validation/i.test(h.text)) ? validation(d) : '')}
                ${(!heads.some(h => /method/i.test(h.text)) ? strands(d) : '')}
              </div>
              <nav class="pager" aria-label="Other projects">
                <a href="#/${prev.id}"><span class="mono">${pad2(pi + 1)}</span>${esc(DETAILS[prev.id].title)}</a>
                <a class="next" href="#/${next.id}"><span class="mono">${pad2(ni + 1)}</span>${esc(DETAILS[next.id].title)}</a>
              </nav>
            </div>
          </div>
        </div>
      </article>`;
    document.title = d.title + ' | Xinrui Song';
    if (id === SPY_ID) loadSpyFigure();
    return true;
  }

  /* ---------- scroll-spy for ghost nav + pill ---------- */
  const ghost = $('#ghost');
  const spyTargets = ['top', 'experience', 'projects', 'skills', 'about'];
  function spy() {
    if (vHome.hidden) return;
    const y = window.scrollY + window.innerHeight * 0.35;
    let cur = 'top';
    for (const id of spyTargets) { const el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; }
    if (window.scrollY < 80) cur = 'top';
    $$('a', ghost).forEach(a => { if (a.dataset.for === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $$('.pill a').forEach(a => { const on = a.getAttribute('href') === '#' + cur; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  let spyTick = false;
  window.addEventListener('scroll', () => { if (!spyTick) { spyTick = true; requestAnimationFrame(() => { spy(); spyTick = false; }); } }, { passive: true });

  /* ---------- router ---------- */
  const vHome = $('#view-home'), vDetail = $('#view-detail');
  let lastHomeScroll = 0, openId = null, navigated = false; /* true after the first in-page navigation: a direct load keeps focus where the browser put it */
  function route(byLink) {
    const m = location.hash.match(/^#\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?/);
    if (m && DETAILS[m[1]]) {
      const same = !vDetail.hidden && openId === m[1];
      if (!same) {
        if (!vHome.hidden) lastHomeScroll = window.scrollY;
        renderDetail(m[1]); openId = m[1];
        vHome.hidden = true; vDetail.hidden = false; ghost.hidden = true;
        document.body.classList.add('on-detail');
        $$('.pill a').forEach(a => a.removeAttribute('aria-current'));
        $('#nav-projects').setAttribute('aria-current', 'true');
      }
      const sec = m[2] && document.getElementById('sec-' + m[2]);
      /* a direct link to a section lands on it instantly, after the browser's own fragment scroll */
      sectionScrollY = null;
      if (sec) { const go = () => { sec.scrollIntoView({ block: 'start', behavior: same ? 'smooth' : 'instant' }); if (!same) sectionScrollY = window.scrollY; }; if (same) go(); else setTimeout(go, 0); }
      else if (!same) window.scrollTo({ top: 0, behavior: 'instant' });
      /* the element that was activated is hidden now, so move keyboard focus to the page title */
      if (!same && navigated) { const h = $('#detail-root h1'); if (h) h.focus({ preventScroll: true }); }
    } else {
      const wasDetail = !vDetail.hidden;
      vDetail.hidden = true; vHome.hidden = false; ghost.hidden = false; openId = null;
      document.body.classList.remove('on-detail');
      document.title = 'Xinrui Song';
      const tm = location.hash.match(/^#t\/([a-z]+)/);
      if (tm) { window.scrollTo({ top: 0, behavior: 'auto' }); openTab(tm[1]); }
      if (wasDetail && !tm) {
        /* leaving a project page: a clicked link lands on its section (the brand on the top);
           the browser's Back button returns to where the reader was on the home page */
        const id = location.hash.slice(1);
        const target = byLink && /^[a-z][a-z-]*$/.test(id) && id !== 'top' ? document.getElementById(id) : null;
        if (target && vHome.contains(target)) {
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
          const h = $('h2', target); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } /* keyboard focus follows to the section heading */
        } else window.scrollTo({ top: byLink && id === 'top' ? 0 : lastHomeScroll, behavior: 'instant' });
      }
      spy();
    }
  }
  /* a hash change within half a second of a click on an in-page link came from that link, not from Back or Forward */
  let clickAt = -1e9;
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href^="#"]')) clickAt = performance.now(); }, true);
  window.addEventListener('hashchange', () => { navigated = true; route(performance.now() - clickAt < 500); });

  /* footer "Back to top": on a project page it returns to that page's top instead of leaving for the home page */
  const toTop = $('.site-footer a[href="#top"]');
  if (toTop) toTop.addEventListener('click', e => {
    if (vHome.hidden) { e.preventDefault(); window.scrollTo({ top: 0 }); const h = $('#detail-root h1'); if (h) h.focus({ preventScroll: true }); }
  });

  /* ---------- boot ---------- */
  setTheme(document.documentElement.dataset.theme || 'light');
  renderHome();
  route();

  const tm = location.hash.match(/^#t\/([a-z]+)/);
  if (tm) openTab(tm[1], { instant: true });
})();
