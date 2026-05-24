/**
 * github.js — Carga repos de GitHub vía API pública
 *
 * CONFIGURACIÓN:
 *   1. Cambia GITHUB_USERNAME por tu usuario real de GitHub
 *   2. (Opcional) Añade repos a PINNED_REPOS para controlar el orden de destacados
 *   3. (Opcional) Añade repos a EXCLUDED_REPOS para ocultarlos (ej: el repo del portfolio)
 *   4. (Opcional) Añade repos a AI_REPOS / QA_REPOS para clasificación personalizada
 *
 * RATE LIMIT: La API pública permite 60 requests/hora por IP (sin token).
 *   Si necesitas más, añade un token en GITHUB_TOKEN (solo lectura pública).
 */

const GITHUB_USERNAME = 'YOUR_GITHUB_USERNAME'; // ← CAMBIA ESTO

// Control manual de categorías (opcional — si está vacío, se autoclasifica por nombre/descripción)
const AI_REPOS   = []; // ej: ['qa-agent-mcp', 'llm-test-reporter']
const QA_REPOS   = []; // ej: ['playwright-framework', 'appium-helper']
const TOOL_REPOS = []; // ej: ['ci-scripts', 'docker-test-env']

// Repos a excluir (ej: el repo del portfolio, forks sin relevancia)
const EXCLUDED_REPOS = [
  `${GITHUB_USERNAME}.github.io`,
  'YOUR_GITHUB_USERNAME' // el propio repo del portfolio si lo llamas así
];

// Repos a destacar primero (por nombre exacto)
const PINNED_REPOS = [];

// Máximo de repos a mostrar
const MAX_REPOS = 12;

// ── Clasificación automática por keywords ──────────────────────
function classifyRepo(name, description = '') {
  const text = `${name} ${description}`.toLowerCase();

  if (AI_REPOS.includes(name))   return 'ai';
  if (QA_REPOS.includes(name))   return 'qa';
  if (TOOL_REPOS.includes(name)) return 'tools';

  const aiKeywords   = ['ai', 'agent', 'llm', 'gpt', 'claude', 'mcp', 'langchain', 'openai', 'model', 'rag', 'neural', 'ml', 'machine-learning'];
  const qaKeywords   = ['test', 'qa', 'selenium', 'appium', 'playwright', 'webdriver', 'automation', 'cypress', 'jest', 'pytest', 'framework', 'e2e', 'regression', 'bdd'];
  const toolKeywords = ['tool', 'cli', 'script', 'util', 'helper', 'docker', 'ci', 'pipeline', 'devops', 'config'];

  if (aiKeywords.some(k   => text.includes(k))) return 'ai';
  if (qaKeywords.some(k   => text.includes(k))) return 'qa';
  if (toolKeywords.some(k => text.includes(k))) return 'tools';
  return 'other';
}

// ── Render de una tarjeta de proyecto ─────────────────────────
function renderProjectCard(repo) {
  const type      = classifyRepo(repo.name, repo.description || '');
  const desc      = repo.description || 'Sin descripción disponible.';
  const stars     = repo.stargazers_count;
  const lang      = repo.language || '—';
  const url       = repo.html_url;

  const typeLabel = { qa: 'QA / Testing', ai: 'AI / Agents', tools: 'Tools', other: 'Proyecto' };

  const card = document.createElement('a');
  card.href            = url;
  card.target          = '_blank';
  card.rel             = 'noopener noreferrer';
  card.className       = `project-card type-${type}`;
  card.dataset.type    = type;

  card.innerHTML = `
    <span class="proj-type-badge ${type}">${typeLabel[type] || 'Proyecto'}</span>
    <div class="proj-name">${escapeHtml(repo.name)}</div>
    <div class="proj-desc">${escapeHtml(desc)}</div>
    <div class="proj-footer">
      <span class="proj-stars">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        ${stars}
      </span>
      <span class="proj-lang">${escapeHtml(lang)}</span>
    </div>
  `;

  return card;
}

// ── Render de estado vacío ─────────────────────────────────────
function renderEmpty() {
  const el = document.createElement('div');
  el.className = 'loading-state';
  el.style.background = 'var(--bg)';
  el.innerHTML = `<span>No se encontraron repos públicos para <strong>${GITHUB_USERNAME}</strong>.</span>`;
  return el;
}

// ── Render de error ────────────────────────────────────────────
function renderError(msg) {
  const el = document.createElement('div');
  el.className = 'loading-state';
  el.style.background = 'var(--bg)';
  el.innerHTML = `<span style="color: rgba(232,80,80,0.8)">⚠ ${escapeHtml(msg)}</span>`;
  return el;
}

// ── Escape HTML básico ─────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Fetch principal ────────────────────────────────────────────
async function loadGitHubRepos() {
  const grid        = document.getElementById('projects-grid');
  const repoCountEl = document.getElementById('repo-count');
  const qaCountEl   = document.getElementById('qa-count');

  if (!grid) return;

  // Si el username no está configurado, muestra un aviso
  if (GITHUB_USERNAME === 'YOUR_GITHUB_USERNAME') {
    grid.innerHTML = '';
    grid.appendChild(renderError('Configura GITHUB_USERNAME en js/github.js'));
    return;
  }

  try {
    // Paginamos para obtener hasta 100 repos
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
      { headers: { 'Accept': 'application/vnd.github.v3+json' } }
    );

    if (!res.ok) {
      const msg = res.status === 404
        ? `Usuario "${GITHUB_USERNAME}" no encontrado en GitHub.`
        : `Error de GitHub API: ${res.status} ${res.statusText}`;
      throw new Error(msg);
    }

    let repos = await res.json();

    // Filtrar forks y excluidos
    repos = repos.filter(r =>
      !r.fork &&
      !EXCLUDED_REPOS.includes(r.name) &&
      r.name !== GITHUB_USERNAME
    );

    // Actualizar contador del hero
    if (repoCountEl) {
      repoCountEl.innerHTML = `${repos.length}<span>+</span>`;
    }

    // Ordenar: primero los pinned, luego por stars desc
    repos.sort((a, b) => {
      const pa = PINNED_REPOS.indexOf(a.name);
      const pb = PINNED_REPOS.indexOf(b.name);
      if (pa !== -1 && pb !== -1) return pa - pb;
      if (pa !== -1) return -1;
      if (pb !== -1) return 1;
      return b.stargazers_count - a.stargazers_count;
    });

    // Limitar cantidad
    const displayed = repos.slice(0, MAX_REPOS);

    // Contar por tipo para el pillar QA
    const qaCount = repos.filter(r => classifyRepo(r.name, r.description || '') === 'qa').length;
    if (qaCountEl) qaCountEl.textContent = `${qaCount} repos de automatización`;

    // Renderizar
    grid.innerHTML = '';
    if (displayed.length === 0) {
      grid.appendChild(renderEmpty());
    } else {
      displayed.forEach(repo => grid.appendChild(renderProjectCard(repo)));
    }

    // Activar filtros
    setupFilters();

  } catch (err) {
    console.error('[GitHub] Error:', err);
    grid.innerHTML = '';
    grid.appendChild(renderError(err.message));
  }
}

// ── Filtros ────────────────────────────────────────────────────
function setupFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const grid = document.getElementById('projects-grid');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cards = grid.querySelectorAll('.project-card');
      cards.forEach(card => {
        if (filter === 'all' || card.dataset.type === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// ── Init ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', loadGitHubRepos);
