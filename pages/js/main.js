/* ==========================================================================
   model lab — renders the post grid entirely from config.json.
   To publish a new post: add an entry to config.json's "posts" array
   and drop the matching HTML file in /posts. No other code changes needed.
   ========================================================================== */

const state = {
  posts: [],
  categories: [],
  activeCategory: 'all',
  query: '',
};

async function loadConfig() {
  const res = await fetch('config.json');
  if (!res.ok) throw new Error('could not load config.json');
  return res.json();
}

function buildSparkline(trend, colorVar) {
  const w = 96, h = 28, pad = 3;
  const min = Math.min(...trend), max = Math.max(...trend);
  const span = max - min || 1;
  const step = (w - pad * 2) / (trend.length - 1);
  const points = trend
    .map((v, i) => {
      const x = pad + i * step;
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const lastX = pad + (trend.length - 1) * step;
  const lastY = h - pad - ((trend[trend.length - 1] - min) / span) * (h - pad * 2);

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <polyline points="${points}" fill="none" stroke="${colorVar}" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="2.4" fill="${colorVar}" />
    </svg>
  `;
}

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
}

function checkpointId(index) {
  return `ckpt_${String(index + 1).padStart(4, '0')}`;
}

function statusColorVar(status) {
  if (status === 'converged') return 'var(--accent-val)';
  if (status === 'live-demo') return 'var(--accent-loss)';
  return 'var(--text-muted)';
}

function renderCard(post, index) {
  const sparkColor = statusColorVar(post.status);
  return `
    <a class="card" href="${post.path}">
      <div class="card-top">
        <span class="card-id">${checkpointId(index)}</span>
        <span class="status ${post.status}">${post.status.replace('-', ' ')}</span>
      </div>
      <h3>${post.title}</h3>
      <p>${post.description}</p>
      <div class="card-tags">
        ${post.tags.map(t => `<span class="tag">#${t}</span>`).join('')}
      </div>
      <div class="card-metric">
        ${buildSparkline(post.metric_trend, sparkColor)}
        <div class="metric-meta">
          <span class="label">${post.metric_label}</span>
          <span class="date">${formatDate(post.date)}</span>
        </div>
      </div>
      <div class="card-cta">open notebook <span class="arrow">→</span></div>
    </a>
  `;
}

function applyFilters() {
  return state.posts.filter(p => {
    const inCategory = state.activeCategory === 'all' || p.category === state.activeCategory;
    const q = state.query.trim().toLowerCase();
    const inQuery = !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q));
    return inCategory && inQuery;
  });
}

function render() {
  const grid = document.getElementById('grid');
  const filtered = applyFilters();

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <span class="big">no runs match that query</span>
        try a different term, or clear the active filter
      </div>
    `;
    return;
  }

  // preserve original index so checkpoint numbering stays stable
  grid.innerHTML = filtered
    .map(p => renderCard(p, state.posts.indexOf(p)))
    .join('');
}

function renderPills() {
  const wrap = document.getElementById('filter-pills');
  const all = [{ id: 'all', label: 'all' }, ...state.categories];
  wrap.innerHTML = all
    .map(c => `<button class="pill ${state.activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`)
    .join('');

  wrap.querySelectorAll('.pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.cat;
      renderPills();
      render();
    });
  });
}

function renderStats(site) {
  document.getElementById('stat-posts').innerHTML = `<span class="accent">${state.posts.length}</span>`;
  const cats = new Set(state.posts.map(p => p.category)).size;
  document.getElementById('stat-cats').textContent = cats;
  const latest = [...state.posts].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  document.getElementById('stat-latest').textContent = latest ? formatDate(latest.date) : '—';
}

async function init() {
  try {
    const config = await loadConfig();
    state.posts = [...config.posts].sort((a, b) => new Date(b.date) - new Date(a.date));
    state.categories = config.categories.map(c => ({ id: c.id, label: c.label }));

    document.getElementById('site-name').textContent = config.site.name;
    document.getElementById('site-owner').textContent = config.site.owner;
    document.getElementById('site-tagline').textContent = config.site.tagline;
    const ghLink = document.getElementById('gh-link');
    if (ghLink && config.site.github) ghLink.href = config.site.github;

    renderStats(config.site);
    renderPills();
    render();

    document.getElementById('search').addEventListener('input', (e) => {
      state.query = e.target.value;
      render();
    });
  } catch (err) {
    document.getElementById('grid').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <span class="big">could not load config.json</span>
        ${err.message}
      </div>
    `;
  }
}

init();
