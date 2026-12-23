/**
 * render.js – Dynamic section rendering from portfolio.json data
 */

import { getLang, onLangChange } from './i18n.js';

/* Helper: get localised field (supports string shorthand) */
function t(field, lang) {
  if (!field) return '';
  const k = lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'pt';
  return typeof field === 'object' ? (field[k] || field.pt || '') : field;
}

function reObserveFadeIn(container) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        requestAnimationFrame(() => e.target.classList.add('visible'));
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
  container.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
}

/* ══════════════════════════════════════════
   TIMELINE
══════════════════════════════════════════ */
function renderTimeline(data, lang) {
  const container = document.querySelector('.timeline');
  if (!container || !data?.timeline?.length) return;

  container.innerHTML = data.timeline.map((item, i) => `
    <div class="timeline__item" style="--delay:${i * 100}ms">
      <span class="timeline__dot"></span>
      <div class="timeline__card fade-in">
        <p class="timeline__period">${t(item.period, lang)}</p>
        <h3 class="timeline__role">${t(item.role, lang)}</h3>
        <p class="timeline__company">${item.company}</p>
        ${t(item.description, lang) ? `<p class="timeline__description">${t(item.description, lang)}</p>` : ''}
        <div class="timeline__tags">
          ${item.tags.map(tag => `<span class="tech-tag">${tag}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');

  reObserveFadeIn(container);

  // Staggered slide-in
  requestAnimationFrame(() => {
    container.querySelectorAll('.timeline__item').forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), i * 100 + 50);
    });
  });
}

/* ══════════════════════════════════════════
   PROJECTS GRID
══════════════════════════════════════════ */
function renderProjects(data, lang) {
  const container = document.querySelector('.work__container');
  if (!container || !data?.projects?.length) return;
  const i18n = data.i18n[lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'pt'];

  container.innerHTML = data.projects.map(p => `
    <article class="work__card ${p.category.join(' ')}">
      ${p.img ? `<img src="${p.img}" alt="${t(p.alt, lang)}" class="work__img" width="1024" height="500" decoding="async">` : ''}
      <div class="work__content">
        <h3 class="work__title">${t(p.title, lang)}</h3>
        <p class="work__tech">${p.tech}</p>
        <p class="work__description">${t(p.description, lang)}</p>
        ${p.link ? `<a href="${p.link}" target="_blank" rel="noopener" class="work__button">
          ${i18n.work.view_production} <i class="bx bx-right-arrow-alt"></i>
        </a>` : ''}
      </div>
    </article>
  `).join('');

}

/* ══════════════════════════════════════════
   DOCUMENTS & CERTIFICATIONS
══════════════════════════════════════════ */
function renderDocuments(data, lang) {
  const container = document.querySelector('.documents__grid');
  if (!container || !data?.documents) return;
  const d     = data.documents;
  const certs = data.certifications || [];
  const lk    = lang === 'en' ? 'en' : lang === 'es' ? 'es' : 'pt';
  const i18n  = data.i18n[lk].documents;
  const docCards = d.cv.files.length ? `
    <div class="doc-card fade-in">
      <div class="doc-card__header">
        <div class="doc-card__icon"><i class="bx bxs-file-doc"></i></div>
        <h3 class="doc-card__title">${i18n.cv_title}</h3>
      </div>
      <p class="doc-card__description">${i18n.cv_desc}</p>
      <div class="doc-card__languages">
        ${d.cv.files.map(file => `<a href="${file.href}" download class="doc-lang-badge">
          <i class="bx bxs-download"></i> ${file.lang_label}</a>`).join('')}
      </div>
    </div>` : '';

  const certCards = certs.map(cert => `
    <div class="doc-card fade-in">
      <div class="doc-card__header">
        <div class="doc-card__icon"><i class="bx bxs-certification"></i></div>
        <h3 class="doc-card__title">${cert.title}
          <small style="display:block;font-weight:500;font-size:0.78rem;color:var(--text-tertiary);margin-top:2px">
            ${cert.issuer}
          </small>
        </h3>
      </div>
      <div class="doc-card__languages">
        <a class="doc-lang-badge" href="${cert.credential_url}" target="_blank" rel="noopener">
          <i class="bx bx-link-external"></i> ${i18n.credential}
        </a>
      </div>
    </div>
  `).join('');

  container.innerHTML = docCards + certCards;
  reObserveFadeIn(container);
}

/* ══════════════════════════════════════════
   PUBLIC INIT
══════════════════════════════════════════ */
export function initRender(data) {
  const lang = getLang();

  renderTimeline(data, lang);
  renderProjects(data, lang);
  renderDocuments(data, lang);

  // Re-render translatable dynamic sections on language change
  onLangChange(newLang => {
    renderTimeline(data, newLang);
    renderProjects(data, newLang);
    document.querySelector(".work__item.active-work")?.click();
    renderDocuments(data, newLang);
  });
}
