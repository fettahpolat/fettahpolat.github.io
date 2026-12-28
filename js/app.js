/**
 * fettahpolat.dev — Core Portfolio & Modular Hub Application
 */

import { Models } from './models.js';
import { resolveModuleUrl, syncGitHubPages, formatRelativeDate } from './github-pages.js';

const ICONS = {
  arrowUpRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  github: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
  layers: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
  sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
};

const state = {
  data: null,
  activeModuleFilter: 'all',
  activeExpFilter: 'all',
  extraPages: [],
  allModules: [],
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ================= THEME ================= */
function initTheme() {
  const saved = localStorage.getItem('fp_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('fp_theme', next);
      applyTheme(next);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç');
  }
}

/* ================= TOAST ================= */
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ================= QUICK MODULE LAUNCHER (HERO) ================= */
function renderQuickLauncher() {
  const container = document.getElementById('quick-launch-list');
  const countEl = document.getElementById('quick-launch-count');
  if (!container) return;

  const liveModules = state.allModules.filter((m) => m.is_github_pages);
  if (countEl) {
    countEl.textContent = `${liveModules.length} canlı uygulama`;
  }

  container.innerHTML = liveModules
    .map((mod) => {
      const href = resolveModuleUrl(mod);
      return `
        <a class="quick-module-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" id="quick-launch-${escapeHtml(mod.slug)}">
          <div class="quick-module-main">
            <div class="quick-module-name">
              <span class="status-dot" aria-hidden="true"></span>
              <span>${escapeHtml(mod.title)}</span>
            </div>
            <div class="quick-module-path">${escapeHtml(mod.url ? new URL(mod.url).host : `fettahpolat.dev${mod.path || `/${mod.repo}/`}`)}</div>
          </div>
          <span class="quick-arrow">${ICONS.arrowUpRight}</span>
        </a>
      `;
    })
    .join('');
}

/* ================= MODULES SECTION ================= */
function renderModuleFilters() {
  const bar = document.getElementById('module-filter-tabs');
  if (!bar) return;

  bar.innerHTML = state.data.modules.categories
    .map(
      (cat) => `
      <button
        type="button"
        class="filter-tab ${state.activeModuleFilter === cat.id ? 'active' : ''}"
        data-filter="${escapeHtml(cat.id)}"
        id="filter-mod-${escapeHtml(cat.id)}"
      >${escapeHtml(cat.label)}</button>
    `
    )
    .join('');

  bar.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeModuleFilter = btn.dataset.filter;
      renderModuleFilters();
      renderModulesGrid();
    });
  });
}

function renderModulesGrid() {
  const grid = document.getElementById('modules-grid');
  if (!grid) return;

  const featured = state.data.modules.items.filter((mod) => {
    if (state.activeModuleFilter === 'all') return true;
    if (state.activeModuleFilter === 'pages') return mod.is_github_pages;
    return mod.category === state.activeModuleFilter;
  });

  grid.innerHTML = featured
    .map((mod, idx) => {
      const liveUrl = resolveModuleUrl(mod);
      const isWide = featured.length === 3 && idx === 2;
      const updated = formatRelativeDate(mod.pushed_at);
      const slugLabel = (mod.url && new URL(mod.url).host) || mod.path || `/${mod.slug}`;
      return `
        <article class="module-card ${isWide ? 'wide' : ''}" id="module-card-${escapeHtml(mod.slug)}">
          <div class="module-media">
            <img src="${escapeHtml(mod.cover)}" alt="${escapeHtml(mod.title)} — ${escapeHtml(mod.subtitle)}" width="1280" height="720" loading="lazy" decoding="async" />
          </div>
          <div class="module-body">
            <div class="module-meta-top">
              <span class="module-slug">${escapeHtml(slugLabel)}</span>
              <span class="module-status ${mod.is_github_pages ? '' : 'completed'}">
                ${mod.is_github_pages ? '<span class="status-dot" aria-hidden="true"></span>' : ''}
                ${escapeHtml(mod.status)} · ${escapeHtml(mod.year)}
              </span>
            </div>
            <h3 class="module-title">${escapeHtml(mod.title)}</h3>
            <div class="module-subtitle">${escapeHtml(mod.subtitle)}</div>
            <p class="module-desc">${escapeHtml(mod.summary)}</p>
            <div class="stack-list">
              ${mod.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="module-footer">
              <div class="module-actions">
                ${
                  liveUrl
                    ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" id="launch-${escapeHtml(mod.slug)}">Uygulamayı Aç ${ICONS.arrowUpRight}</a>`
                    : ''
                }
                <button type="button" class="btn btn-secondary btn-sm" data-drawer-slug="${escapeHtml(mod.slug)}" id="details-${escapeHtml(mod.slug)}">
                  ${ICONS.layers} Detaylar
                </button>
              </div>
              ${
                mod.github_url
                  ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(mod.github_url)}" target="_blank" rel="noopener noreferrer" title="${updated ? `Son güncelleme: ${updated}` : 'GitHub Deposu'}">${ICONS.github} Kaynak</a>`
                  : ''
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-drawer-slug]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.drawerSlug));
  });

  renderExtraDiscoveredPages();
}

function renderExtraDiscoveredPages() {
  const wrap = document.getElementById('discovered-wrap');
  const list = document.getElementById('discovered-list');
  if (!wrap || !list) return;

  if (!state.extraPages.length) {
    wrap.hidden = true;
    return;
  }

  wrap.hidden = false;
  list.innerHTML = state.extraPages
    .map((mod) => {
      const liveUrl = resolveModuleUrl(mod);
      return `
        <a class="discovered-item" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">
          <div>
            <div class="quick-module-name">
              <span class="status-dot" aria-hidden="true"></span>
              <span>${escapeHtml(mod.title)}</span>
            </div>
            <div class="quick-module-path">/${escapeHtml(mod.repo)}/</div>
          </div>
          <span class="quick-arrow">${ICONS.arrowUpRight}</span>
        </a>
      `;
    })
    .join('');
}

/* ================= DRAWER ================= */
function openDrawer(slug) {
  const mod = state.allModules.find((m) => m.slug === slug);
  if (!mod) return;

  const drawer = document.getElementById('module-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const titleEl = document.getElementById('drawer-title');
  const bodyEl = document.getElementById('drawer-body');
  const footerEl = document.getElementById('drawer-footer');

  const liveUrl = resolveModuleUrl(mod);
  const updated = formatRelativeDate(mod.pushed_at);

  titleEl.textContent = mod.title;
  bodyEl.innerHTML = `
    ${mod.cover ? `<div class="drawer-cover"><img src="${escapeHtml(mod.cover)}" alt="${escapeHtml(mod.title)}" decoding="async" /></div>` : ''}
    <div class="module-meta-top">
      <span class="module-slug">${escapeHtml((mod.url && new URL(mod.url).host) || mod.path || `/${mod.slug}`)}</span>
      <span class="module-status ${mod.is_github_pages ? '' : 'completed'}">
        ${mod.is_github_pages ? '<span class="status-dot" aria-hidden="true"></span>' : ''}
        ${escapeHtml(mod.status)} · ${escapeHtml(mod.year)}
      </span>
    </div>
    <p class="module-desc" style="margin-top: 10px;">${escapeHtml(mod.summary)}</p>
    <h4 style="font-family: var(--font-ui); font-size: 0.84rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-muted); margin-top: 16px;">Öne Çıkan Özellikler</h4>
    <ul class="drawer-list">
      ${mod.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
    </ul>
    <h4 style="font-family: var(--font-ui); font-size: 0.84rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-muted); margin-bottom: 10px;">Teknoloji Yığını</h4>
    <div class="stack-list">
      ${mod.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join('')}
    </div>
    ${
      updated
        ? `<p style="font-family: var(--font-mono); font-size: 0.76rem; color: var(--ink-muted); margin-top: 8px;">GitHub son güncelleme: ${escapeHtml(updated)}</p>`
        : ''
    }
  `;

  footerEl.innerHTML = `
    ${
      liveUrl
        ? `<a class="btn btn-primary" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">Uygulamayı Aç ${ICONS.arrowUpRight}</a>`
        : ''
    }
    ${
      mod.github_url
        ? `<a class="btn btn-secondary" href="${escapeHtml(mod.github_url)}" target="_blank" rel="noopener noreferrer">${ICONS.github} GitHub Deposu</a>`
        : ''
    }
  `;

  backdrop.classList.add('open');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  const drawer = document.getElementById('module-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.remove('open');
  backdrop.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ================= EXPERIENCE ================= */
function renderExperienceFilters() {
  const container = document.getElementById('exp-filter-tabs');
  if (!container) return;

  const filters = [
    { id: 'all', label: 'Tümü' },
    { id: 'education', label: 'Eğitim & Robotik' },
    { id: 'engineering', label: 'Yazılım & Operasyon' },
  ];

  container.innerHTML = filters
    .map(
      (f) => `
      <button type="button" class="filter-tab ${state.activeExpFilter === f.id ? 'active' : ''}" data-exp-filter="${f.id}" id="filter-exp-${f.id}">
        ${f.label}
      </button>
    `
    )
    .join('');

  container.querySelectorAll('[data-exp-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeExpFilter = btn.dataset.expFilter;
      renderExperienceFilters();
      renderTimeline();
    });
  });
}

function renderTimeline() {
  const container = document.getElementById('experience-timeline');
  if (!container) return;

  const items = state.data.experiences.items.filter(
    (item) => state.activeExpFilter === 'all' || item.track === state.activeExpFilter
  );

  container.innerHTML = items
    .map(
      (item) => `
      <article class="timeline-item">
        <div>
          <div class="timeline-period">${escapeHtml(item.period)}</div>
          ${
            item.badge
              ? `<span class="timeline-badge ${item.badge === 'Aktif' ? 'active' : ''}">${escapeHtml(item.badge)}</span>`
              : ''
          }
        </div>
        <div>
          <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
          <div class="timeline-org">${escapeHtml(item.organization)}</div>
          <ul class="timeline-bullets">
            ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
      </article>
    `
    )
    .join('');
}

/* ================= SKILLS & CREDENTIALS ================= */
function renderSkillsAndCredentials() {
  const skillsEl = document.getElementById('skills-spec');
  if (skillsEl) {
    skillsEl.innerHTML = state.data.skills.groups
      .map(
        (g) => `
        <article class="skill-block">
          <div class="skill-block-head">
            <h3>${escapeHtml(g.title)}</h3>
            <span class="skill-code">${escapeHtml(g.code)}</span>
          </div>
          <div class="skill-items">
            ${g.items.map((i) => `<span class="skill-chip">${escapeHtml(i)}</span>`).join('')}
          </div>
        </article>
      `
      )
      .join('');
  }

  const credEl = document.getElementById('credentials-grid');
  if (credEl) {
    const edu = state.data.credentials.education[0];
    const certs = state.data.credentials.certificates;
    const langs = state.data.credentials.languages;

    credEl.innerHTML = `
      <article class="cred-card">
        <div class="cred-label">Eğitim</div>
        <h3 class="cred-title">${escapeHtml(edu.degree)}</h3>
        <div class="cred-meta">${escapeHtml(edu.institution)} · ${escapeHtml(edu.period)}</div>
        <div class="cred-pill">GNO: ${escapeHtml(edu.gpa)}</div>
        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px dashed var(--border-hairline); font-size: 0.85rem; color: var(--ink-secondary);">
          <strong style="color: var(--ink-primary);">Diller:</strong>
          ${langs.map((l) => `${escapeHtml(l.name)} (${escapeHtml(l.level)})`).join(' · ')}
        </div>
      </article>

      <article class="cred-card">
        <div class="cred-label">Sertifikalar ve Belgeler</div>
        <div class="cert-rows">
          ${certs
            .map(
              (c) => `
              <div class="cert-row">
                <div>
                  <strong>${escapeHtml(c.title)}</strong>
                  <span>${escapeHtml(c.issuer)}</span>
                </div>
                <span class="cert-year">${escapeHtml(c.year)}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </article>
    `;
  }
}

/* ================= SCROLL REVEAL & NAV ================= */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  els.forEach((el) => io.observe(el));
}

function initInteractions() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
  document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = state.data?.profile?.contacts?.email || 'fettah820@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`E-posta kopyalandı: ${email}`);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const phoneWrap = document.getElementById('contact-phone-wrap');
  const phoneTrigger = document.getElementById('phone-menu-trigger');
  const phoneMenu = document.getElementById('phone-actions-menu');
  if (phoneWrap && phoneTrigger && phoneMenu) {
    const setPhoneMenuOpen = (open) => {
      phoneWrap.classList.toggle('open', open);
      phoneTrigger.setAttribute('aria-expanded', String(open));
      phoneMenu.hidden = !open;
    };

    phoneTrigger.addEventListener('click', () => {
      setPhoneMenuOpen(phoneMenu.hidden);
    });

    document.addEventListener('click', (e) => {
      if (!phoneMenu.hidden && !phoneWrap.contains(e.target)) {
        setPhoneMenuOpen(false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !phoneMenu.hidden) {
        setPhoneMenuOpen(false);
        phoneTrigger.focus();
      }
    });
  }

  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const syncBackToTop = () => {
      const show = window.scrollY > 360;
      backToTopBtn.classList.toggle('visible', show);
      backToTopBtn.setAttribute('aria-hidden', String(!show));
      backToTopBtn.tabIndex = show ? 0 : -1;
    };

    syncBackToTop();
    window.addEventListener('scroll', syncBackToTop, { passive: true });
    backToTopBtn.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
}

/* ================= BOOTSTRAP ================= */
async function boot() {
  initTheme();
  initInteractions();
  initReveal();

  try {
    state.data = await Models.loadAll();
    state.allModules = [...state.data.modules.items];

    renderQuickLauncher();
    renderModuleFilters();
    renderModulesGrid();
    renderExperienceFilters();
    renderTimeline();
    renderSkillsAndCredentials();

    const syncResult = await syncGitHubPages(state.data.modules.items);
    state.extraPages = syncResult.extraPages;
    state.allModules = [...state.data.modules.items, ...syncResult.extraPages];

    const syncEl = document.getElementById('github-sync-status');
    if (syncEl) {
      syncEl.innerHTML = syncResult.synced
        ? `<span class="status-dot" aria-hidden="true"></span> GitHub ile güncel (${syncResult.totalPages} canlı uygulama)`
        : `Kayıtlı proje listesi (${syncResult.totalPages} uygulama)`;
    }

    renderQuickLauncher();
    renderModulesGrid();
  } catch (err) {
    console.error('Uygulama başlatma hatası:', err);
  }
}

document.addEventListener('DOMContentLoaded', boot);
