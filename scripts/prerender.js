const fs = require('fs');
const path = require('path');

const { SWITCH_HEAD, SWITCH_BODY, SITE, LANGS, PAGES, UI, pageFile, pageUrl, localizeTemplate, localizeLinks, renderLangSwitch, renderMenuTrigger, renderAlternates } = require('./i18n');

const root = path.join(__dirname, '..');
// set per language by the build loop below
let lang = 'en';
let t = UI.en;
let data = null;
// English data lives in data/, translations in data/<lang>/ under the same file names.
const readData = (file) => fs.readFileSync(path.join(root, 'data', lang === 'en' ? '' : lang, file), 'utf8');
const template = fs.readFileSync(path.join(root, 'index.template.html'), 'utf8');
let scData = null;
const scTemplate = fs.readFileSync(path.join(root, 'sc_platform.template.html'), 'utf8');

const SKILL_CATEGORIES = [
  { key: 'ai', label: 'skillAi' },
  { key: 'product', label: 'skillProduct' },
  { key: 'systems', label: 'skillSystems' },
];

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function periodToDatetime(period) {
  const years = String(period).match(/\d{4}/g);
  if (!years) return '';
  const isPresent = /present|heute/i.test(period);
  if (isPresent) return years[0];
  if (years.length >= 2) return `${years[0]}/${years[1]}`;
  return years[0];
}

function formatAchievementText(text) {
  const escaped = escapeHtml(text);
  const leadingNumber = lang === 'de'
    ? /^(\d+(?:\.\d{3})*(?:\s?%|\s+Monate|[Kk]?\+?))(.*)$/
    : /^(\d+(?:[Kk]?\+?|%|(?:\s+(?:months|core)))?)(.*)$/;
  return escaped.replace(
    leadingNumber,
    '<strong>$1</strong>$2'
  );
}

function formatTypography(text) {
  return text
    // Non-breaking hyphens for compound adjectives
    .replace(/large-scale/g, 'large&#8209;scale')
    .replace(/SAP-based/g, 'SAP&#8209;based')
    .replace(/AI-powered/g, 'AI&#8209;powered')
    .replace(/high-fidelity/g, 'high&#8209;fidelity')
    // Non-breaking spaces for prepositions and tight brand/noun pairs
    .replace(/\bUI\/UX\s+Designer\b/g, 'UI/UX&nbsp;Designer')
    .replace(/\bwith\s+(\d+\+)/g, 'with&nbsp;$1')
    .replace(/(\d+\+)\s+years\s+of\s+experience\b/g, '$1&nbsp;years of&nbsp;experience')
    .replace(/\bacross\s+Big\s+Tech\b/g, 'across&nbsp;Big&nbsp;Tech')
    .replace(/\bat\s+an\s+AI\s+startup\b/g, 'at&nbsp;an&nbsp;AI&nbsp;startup')
    .replace(/\bwhere\s+I\s+design\b/g, 'where&nbsp;I&nbsp;design')
    .replace(/\ba\s+platform\b/g, 'a&nbsp;platform')
    .replace(/\bEastern\s+Europe's\b/g, 'Eastern&nbsp;Europe\'s')
    .replace(/\blargest\s+FinTech\b/g, 'largest&nbsp;FinTech')
    .replace(/\btwo\s+large/g, 'two&nbsp;large')
    .replace(/\bin\s+Storybook\b/g, 'in&nbsp;Storybook')
    .replace(/\bCLI\s+tools\b/g, 'CLI&nbsp;tools')
    .replace(/\bsuch\s+as\b/g, 'such&nbsp;as')
    .replace(/\bClaude\s+Code\b/g, 'Claude&nbsp;Code');
}

function renderAbout() {
  const about = data.about;
  const startYear = about.experienceStartYear || 2016;
  const currentYear = new Date().getFullYear();
  const yearsExp = Math.max(1, currentYear - startYear);
  const rawParagraphs = about.paragraphs || (about.text ? [about.text] : []);
  const email = about.links.email.split(':')[1] || about.links.email;

  const paragraphHtml = rawParagraphs
    .map((p) => {
      const replaced = p
        .replace(/\{yearsExp\}/g, yearsExp)
        .replace(/\b\d+\+\s+years of experience\b/gi, `${yearsExp}+ years of experience`);
      const escaped = escapeHtml(replaced);
      const withSpan = escaped.replace(
        new RegExp(`(${yearsExp}\\+)`, 'g'),
        `<span class="exp-years-count" data-start-year="${startYear}">$1</span>`
      );
      const withTypography = lang === 'en' ? formatTypography(withSpan) : withSpan;
      return `                            <p class="about-text">${withTypography}</p>`;
    })
    .join('\n');

  const availability = about.availability;
  const availabilityHtml = availability
    ? `                            <ul class="about-facts" aria-label="${t.availability}">
                                <li><svg class="fact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg><span><strong>${t.workAuthorization}:</strong> ${escapeHtml(availability.workAuthorization)}</span></li>
                                <li><svg class="fact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg><span><strong>${t.basedIn}:</strong> ${escapeHtml(availability.basedIn)}</span></li>
                            </ul>`
    : '';

  return `                <article class="bento-tile tile-about" data-tile="about">
                    <div class="tile-content about-body">
                        <header class="about-header">
                            <div class="about-avatar-wrap">
                                <img class="about-avatar" src="${escapeHtml(about.avatar.src)}" alt="${escapeHtml(about.name)}" loading="lazy"
                                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                <div class="avatar-placeholder" style="display:none;">${escapeHtml(about.avatar.initials)}</div>
                            </div>
                            <div class="about-meta">
                                <div class="about-title-block">
                                    <h1>${escapeHtml(about.name)}</h1>
                                    <p class="subtitle"><span class="subtitle-role">${escapeHtml(about.subtitle)}</span> <span class="subtitle-loc">${escapeHtml(about.locationEmoji || '📍')} ${escapeHtml(about.location)}</span></p>
                                </div>
                                <nav class="about-links" aria-label="${t.contactLinks}">
                                    <a href="${escapeHtml(about.links.linkedin)}" target="_blank" rel="noopener" class="link-chip">
                                        <svg class="icon" viewBox="-2 -2 28 28" fill="currentColor" aria-hidden="true">
                                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                        </svg>
                                        <span>LinkedIn</span>
                                    </a>
                                    <a href="mailto:${escapeHtml(email)}" class="link-chip">
                                        <svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                                        </svg>
                                        <span>Email</span>
                                    </a>
                                    <div class="cv-split" data-cv-menu>
                                        <a href="${escapeHtml(about.links.cvPdf)}" target="_blank" rel="noopener" class="link-chip link-cv cv-split-main">
                                            <svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                                            </svg>
                                            <span>CV</span>
                                        </a>
                                        <button type="button" class="link-chip link-cv cv-split-toggle" aria-haspopup="true" aria-expanded="false" aria-label="${t.cvOptions}">
                                            <svg class="icon cv-split-caret" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                                            </svg>
                                        </button>
                                        <div class="cv-menu" role="menu" hidden>
                                            <a role="menuitem" href="${escapeHtml(about.links.cvPdf)}" target="_blank" rel="noopener">${t.downloadPdf}</a>
                                            <a role="menuitem" href="${escapeHtml(about.links.cvPage || 'cv.html')}">${t.openAsPage}</a>
                                        </div>
                                    </div>
                                </nav>
                            </div>
                        </header>
                        <section aria-labelledby="about-title">
                            <h2 id="about-title">${t.about}</h2>
                            <div class="about-paragraphs" id="about-paragraphs">
${paragraphHtml}
                            </div>
                            <button type="button" class="about-toggle" aria-expanded="false" aria-controls="about-paragraphs">
                                <span class="about-toggle-text">${t.readMore}</span>
                                <svg class="about-toggle-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                                </svg>
                            </button>
${availabilityHtml}
                        </section>
                    </div>
                </article>`;
}

const ARROW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.636 18.364l12.728-12.728M18.364 5.636H8.464M18.364 5.636v9.9"/></svg>';

// Live links of a project: `links` (an app link is shown as a button) or a single `site`.
function renderLinks(item, indent = '                            ') {
  const links = item.links || (item.site ? [item.site] : []);
  if (!links.length) return '';
  const html = links.map((l) => {
    const isApp = l.kind === 'app';
    const note = l.note ? `<span class="project-link-note">${escapeHtml(l.note)}</span>` : '';
    return `<a class="project-site-link${isApp ? ' is-app' : ''}" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}${ARROW_SVG}</a>${note}`;
  }).join('');
  return `
${indent}<div class="project-links">${html}</div>`;
}

function renderCases() {
  const cases = data.cases;
  if (!cases?.items?.length) return '';
  const part = (cls, label, text) => `                                <div class="case-part case-${cls}">
                                    <h4>${label}</h4>
                                    <p>${escapeHtml(text)}</p>
                                </div>`;
  const items = cases.items.map((c) => `                        <article class="case-card" id="case-${escapeHtml(c.id)}">
                            <p class="case-eyebrow">${escapeHtml(c.eyebrow)}</p>
                            <h3>${escapeHtml(c.title)}</h3>
                            <ul class="case-metrics">
${c.metrics.map((m) => `                                <li><strong>${escapeHtml(m.value)}</strong><span>${escapeHtml(m.label)}</span></li>`).join('\n')}
                            </ul>
                            <div class="case-parts">
${part('problem', t.caseProblem, c.problem)}
${part('decision', t.caseDecision, c.decision)}
${part('result', t.caseResult, c.result)}
                            </div>
                            <footer class="case-footer">
                                <ul class="project-tags case-systems" aria-label="${t.caseSystems}">
${c.systems.map((s) => `                                    <li>${renderStackTag(s).trim()}</li>`).join('\n')}
                                </ul>${c.link ? `
                                <a class="project-site-link case-link" href="${escapeHtml(c.link.url)}">${escapeHtml(c.link.label)}${ARROW_SVG}</a>` : ''}
                            </footer>
                        </article>`).join('\n');
  return `                <section class="bento-tile tile-cases" data-tile="cases" aria-labelledby="cases-title">
                    <div class="tile-content">
                        <h2 id="cases-title">${escapeHtml(cases.title)}</h2>
                        <p class="cases-intro">${escapeHtml(cases.intro)}</p>
                        <div class="cases-list">
${items}
                        </div>
                    </div>
                </section>`;
}

function renderProjects() {
  return data.projects.map((project, order) => {
    // sort keys for the "By date" toggle: newest end year first, then newest start
    const years = (String(project.period).match(/\d{4}/g) || []).map(Number);
    const start = years[0] || 0;
    const end = /present|heute/i.test(project.period) ? 9999 : (years[1] || start);
    const isNda = /NDA/.test(project.status);
    const hasLink = !!project.link;
    const statusClass = isNda ? 'project-status status-nda' : 'project-status';
    const lockIcon = isNda
      ? '<svg class="nda-lock" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/></svg>'
      : '';
    // every card is clickable: it opens its case study or, without one, a modal
    const arrowIcon = '<svg class="project-card-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.636 18.364l12.728-12.728M18.364 5.636H8.464M18.364 5.636v9.9"/></svg>';
    const cardClasses = `project-card ${hasLink ? 'has-link' : 'has-modal'}`;
    const linkAttr = hasLink ? ` data-link="${escapeHtml(project.link)}"` : '';

    const iconHtml = project.icon
      ? `
                            <img class="project-icon" src="${escapeHtml(project.icon)}" alt="" width="48" height="48" loading="lazy">`
      : '';

    const achievementsHtml = project.achievements?.length
      ? `
                            <ul class="project-achievements">
${project.achievements.map((ach) => `                                <li class="achievement-item">
                                    <svg class="achievement-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                                    </svg>
                                    <span>${formatAchievementText(ach)}</span>
                                </li>`).join('\n')}
                            </ul>`
      : '';

    const clientsHtml = project.clients?.length
      ? `
                            <p class="project-clients"><span class="project-clients-label">${t.clients}</span> ${project.clients.map((c) => escapeHtml(c)).join(' · ')}</p>`
      : '';

    const tagsHtml = project.tags?.length
      ? `
                            <ul class="project-tags" aria-label="${t.projectTags}">
${project.tags.map((tag) => `                                <li><span class="project-tag">${escapeHtml(tag)}</span></li>`).join('\n')}
                            </ul>`
      : '';

    let contentHtml = '';
    if (isNda) {
      contentHtml = `
                            <div class="project-nda-expand-wrap">
                                <button type="button" class="project-expand-btn" aria-expanded="false" aria-label="${t.toggleDetails}">
                                    <span class="expand-btn-text">${t.showDetails}</span>
                                    <svg class="expand-btn-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                                    </svg>
                                </button>
                                <div class="project-expand-collapsible">
${achievementsHtml}${clientsHtml}${tagsHtml}
                                </div>
                            </div>`;
    } else {
      contentHtml = `${achievementsHtml}${clientsHtml}${tagsHtml}`;
    }

    const productHtml = project.product?.length
      ? `
                            <dl class="project-product">
${project.product.map((x) => `                                <dt>${escapeHtml(x.label)}</dt><dd>${escapeHtml(x.text)}</dd>`).join('\n')}
                            </dl>`
      : '';
    const siteHtml = renderLinks(project);

    return `                        <article class="${cardClasses}" data-project="${escapeHtml(project.id)}" data-order="${order}" data-start="${start}" data-end="${end}"${linkAttr}>
                            ${arrowIcon}${iconHtml}
                            <header class="project-card-header">
                                <span class="${statusClass}">${lockIcon}${escapeHtml(project.status)}</span>
                                <time class="project-period" datetime="${escapeHtml(periodToDatetime(project.period))}">${escapeHtml(project.period)}</time>
                            </header>
                            <h3>${hasLink ? `<a href="${escapeHtml(project.link)}">${escapeHtml(project.name)}</a>` : `<button type="button" class="project-title-btn" aria-haspopup="dialog">${escapeHtml(project.name)}</button>`}</h3>
                            <p>${escapeHtml(project.description)}</p>${productHtml}${contentHtml}${siteHtml}
                        </article>`;
  }).join('\n');
}

function renderExperience() {
  return data.experience.map((exp, i) => {
    const highlightsHtml = exp.highlights?.length
      ? `
                                <button type="button" class="exp-toggle" aria-expanded="false" aria-controls="exp-highlights-${i}">
                                    <span class="exp-toggle-text">${t.showDetails}</span>
                                    <svg class="exp-toggle-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                                    </svg>
                                </button>
                                <ul class="exp-highlights" id="exp-highlights-${i}">
${exp.highlights.map((h) => `                                    <li>${escapeHtml(h)}</li>`).join('\n')}
                                </ul>`
      : '';

    const descriptionHtml = exp.description
      ? `                                <p class="exp-desc">${escapeHtml(exp.description)}</p>`
      : '';

    const locationHtml = exp.location
      ? `                                <p class="exp-location">${escapeHtml(exp.location)}</p>`
      : '';

    return `                            <article class="exp-item">
                                <header class="exp-header">
                                    <h3 class="exp-heading">${escapeHtml(exp.role)} ${t.at} ${escapeHtml(exp.company)}</h3>
                                    <time class="exp-period" datetime="${escapeHtml(periodToDatetime(exp.period))}">${escapeHtml(exp.period)}</time>
                                </header>${locationHtml}
${descriptionHtml}${highlightsHtml}
                            </article>`;
  }).join('\n');
}

function renderSkills() {
  const categoriesHtml = SKILL_CATEGORIES.map((cat) => {
    const items = data.skills[cat.key];
    if (!items?.length) return '';

    return `                            <div class="skill-category">
                                <h3 class="skill-category-title">${escapeHtml(t[cat.label])}</h3>
                                <ul class="skill-tags">
${items.map((skill) => `                                    <li><span class="skill-tag${stackIconsHtml(skill) ? ' has-icon' : ''}">${stackIconsHtml(skill)}${escapeHtml(skill)}</span></li>`).join('\n')}
                                </ul>
                            </div>`;
  }).join('\n');

  return `                    <div class="inner-card skills-card">
${categoriesHtml}
                    </div>`;
}

function renderEducation() {
  let html = '<div class="inner-card" style="display: flex; flex-direction: column; gap: var(--space-3);">';

  if (data.education?.length) {
    html += data.education.map((edu) => `
                            <article class="edu-item">
                                <h3 class="edu-degree">${escapeHtml(edu.degree)}</h3>
                                <p class="edu-meta">${escapeHtml(edu.school)} · <time datetime="${escapeHtml(periodToDatetime(edu.period))}">${escapeHtml(edu.period)}</time>${edu.note ? `<br>${escapeHtml(edu.note)}` : ''}</p>
                            </article>`).join('');
  }

  if (data.certifications?.length) {
    if (data.education?.length) {
      html += '<div class="section-divider" aria-hidden="true"></div>';
    }
    html += `<h3 class="cert-heading">${t.certifications}</h3>`;
    html += '<ul class="cert-list">';
    html += data.certifications.map((cert) => `
                            <li class="cert-item">
                                <span class="cert-name">${escapeHtml(cert.name)}</span>
                                <time class="cert-year" datetime="${escapeHtml(cert.year)}">${escapeHtml(cert.year)}</time>
                            </li>`).join('');
    html += '</ul>';
  }

  html += '</div>';
  return html;
}

function renderLanguages() {
  return `<div class="inner-card" style="display: flex; flex-direction: column; gap: var(--space-2);">
${data.languages.map((lang) => `                            <article class="lang-item">
                                <span class="lang-name">${escapeHtml(lang.name)}</span>
                                <span class="lang-level"${lang.detail ? ` title="${escapeHtml(lang.detail)}"` : ''}>${escapeHtml(lang.level)}</span>
                            </article>`).join('\n')}
                        </div>`;
}

const STACK_ICONS = {
  react: 'react', reactjs: 'react', typescript: 'typescript', tailwind: 'tailwindcss', firebase: 'firebase',
  'cloud functions': 'googlecloud', 'gemini api': 'googlegemini', vitest: 'vitest', 'github actions': 'githubactions',
  storybook: 'storybook', capacitor: 'capacitor', figma: 'figma', 'material design': 'materialdesign',
  git: 'git', 'git / ci/cd workflows': 'git', 'jira/confluence': ['jira', 'confluence'], jira: 'jira', confluence: 'confluence',
  amplitude: 'amplitude', 'product analytics (amplitude)': 'amplitude', 'produktanalyse (amplitude)': 'amplitude',
  sentry: 'sentry', revenuecat: 'revenuecat', paddle: 'paddle', cloudflare: 'cloudflare', xcode: 'xcode',
  'app store connect': 'appstore', testflight: 'appstore', 'google play console': 'googleplay', 'google play': 'googleplay',
  'testflight / google play': ['appstore', 'googleplay'], 'safari web inspector': 'safari',
};

function stackIconsHtml(name) {
  const icons = [].concat(STACK_ICONS[String(name).toLowerCase()] || []);
  return icons.map((icon) => `<img class="stack-icon" src="icons/stack/${icon}.svg" alt="" width="14" height="14" loading="lazy">`).join('');
}

function renderStackTag(name) {
  const icons = stackIconsHtml(name);
  if (!icons) return `                            <span class="project-tag">${escapeHtml(name)}</span>`;
  return `                            <span class="project-tag has-icon">${icons}${escapeHtml(name)}</span>`;
}

function replaceBlock(source, name, content) {
  const regex = new RegExp(`<!-- PRERENDER_${name} -->[\\s\\S]*?<!-- /PRERENDER_${name} -->`);
  return source.replace(regex, `<!-- PRERENDER_${name} -->\n${content}\n                <!-- /PRERENDER_${name} -->`);
}

// Localizes links, then adds the language switch and hreflang tags.
function writePage(page, html) {
  let out = localizeLinks(html, lang);
  out = replaceBlock(out, 'LANG_SWITCH', renderLangSwitch(page, lang));
  out = out.replace('<!-- PRERENDER_MENU_TRIGGER -->', renderMenuTrigger(lang)).replace('<!-- PRERENDER_THEME_LABEL -->', UI[lang].switchTheme);
  out = replaceBlock(out, 'ALTERNATES', `${renderAlternates(page)}\n${SWITCH_HEAD}`);
  out = replaceBlock(out, 'LANG_SWITCH_SCRIPT', SWITCH_BODY);
  fs.writeFileSync(path.join(root, pageFile(page, lang)), out);
}


// Structured data for the home page: the person, their products and case studies.
// Built from the same JSON as the visible page, so crawlers and agents see exactly what readers see.
function renderIndexJsonLd() {
  const years = Math.max(1, new Date().getFullYear() - (data.about.experienceStartYear || 2016));
  const full = JSON.parse(readData('cv-full.json').replace(/\{yearsExp\}/g, String(years)));
  const m = full.meta;
  const personId = `${SITE}#person`;
  const byId = (id) => data.projects.find((p) => p.id === id);
  const live = (id) => (byId(id)?.links || []).find((l) => l.kind === 'app')?.url;
  const graph = [
    {
      '@type': 'ProfilePage',
      '@id': `${SITE}#profile`,
      url: pageUrl('index', lang),
      inLanguage: lang,
      dateModified: new Date().toISOString().slice(0, 10),
      mainEntity: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: m.name,
      jobTitle: m.title,
      description: full.summary,
      disambiguatingDescription: full.keyFacts.join('. ') + '.',
      url: SITE,
      image: `${SITE}avatar-2026.png`,
      email: `mailto:${m.email}`,
      telephone: m.phone.replace(/\s/g, ''),
      address: { '@type': 'PostalAddress', addressLocality: 'Saarbrücken', addressRegion: 'Saarland', addressCountry: 'DE' },
      sameAs: [m.linkedin, m.github],
      worksFor: { '@type': 'Organization', name: 'QuantPi', url: 'https://quantpi.com', location: 'Saarbrücken, Germany' },
      alumniOf: full.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.school })),
      award: [
        'Employee of the Quarter, QuantPi',
        'Employee of the Quarter and Employee of the Month, Sberbank',
      ],
      knowsLanguage: full.languages.map((l) => ({ '@type': 'Language', name: l.name, alternateName: l.level })),
      knowsAbout: [
        'Product Design', 'Product Management', 'UX Strategy', 'Enterprise UX', 'B2B SaaS', 'Agentic AI UX',
        'Human-in-the-Loop AI', 'Explainable AI', 'AI Governance', 'Design Systems', 'Design Tokens', 'Storybook',
        'Accessibility (WCAG)', 'Information Architecture', 'Product Analytics', 'Amplitude', 'Funnel Design',
        'Product Discovery', 'Customer Research', 'React', 'TypeScript', 'Figma', 'Frontend Development', 'Claude Code', 'Codex',
      ],
      hasOccupation: {
        '@type': 'Occupation',
        name: m.title,
        occupationLocation: { '@type': 'Country', name: 'Germany' },
        skills: full.skills.map((x) => x.items).join(', '),
      },
      hasCredential: full.certifications.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.name, dateCreated: c.year })),
      workExample: [
        { '@id': `${SITE}#noverdo` },
        { '@id': `${SITE}#tatevi` },
        { '@id': `${SITE}#costplatform` },
      ],
      mainEntityOfPage: pageUrl('cv', lang),
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}#noverdo`,
      name: 'Noverdo',
      description: byId('noverdo').description,
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Web, iOS, Android',
      url: live('noverdo') || 'https://noverdo.com/',
      sameAs: pageUrl('noverdo', lang),
      creator: { '@id': personId },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}#tatevi`,
      name: 'Tatevi',
      description: byId('tatevi').description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      url: live('tatevi') || 'https://tatevi.com/',
      sameAs: pageUrl('tatevi', lang),
      creator: { '@id': personId },
    },
    {
      '@type': 'CreativeWork',
      '@id': `${SITE}#costplatform`,
      name: 'CostPlatform',
      description: byId('costplatform').description,
      url: pageUrl('sc_platform', lang),
      creator: { '@id': personId },
      dateCreated: '2019',
    },
  ];
  return `    <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).split('\n').map((l) => `    ${l}`).join('\n')}
    </script>`;
}

for (lang of LANGS) {
t = UI[lang];
data = JSON.parse(readData('cv-data.json'));

let output = localizeTemplate(template, 'index', lang);
const expStartYear = data.about.experienceStartYear || 2016;
const currentYearsExp = Math.max(1, new Date().getFullYear() - expStartYear);
output = output.replace(/\b\d+\+\s+years of (digital product )?experience\b/gi, (_, kind) => `${currentYearsExp}+ years of ${kind || ''}experience`);
output = output.replace(/\b\d+\+\s+Jahren\b/g, `${currentYearsExp}+ Jahren`);
output = replaceBlock(output, 'ABOUT', renderAbout());
output = replaceBlock(output, 'INDEX_JSONLD', renderIndexJsonLd());
output = replaceBlock(output, 'CASES', renderCases());
output = replaceBlock(output, 'PROJECTS', renderProjects());
output = replaceBlock(output, 'EXPERIENCE', renderExperience());
output = replaceBlock(output, 'SKILLS', renderSkills());
output = replaceBlock(output, 'EDUCATION', renderEducation());
output = replaceBlock(output, 'LANGUAGES', renderLanguages());

writePage('index', output);
console.log(`Prerendered ${pageFile('index', lang)}`);

// ── Cost Platform case study ──────────────────────────────────────────

function renderScHero() {
  const hero = scData.hero;
  if (hero.variant === 'landing') {
    return `                <div class="case-study-hero hero-landing${hero.theme ? ` hero-${escapeHtml(hero.theme)}` : ''}">
                    <p class="hl-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${escapeHtml(hero.badgeIcon)}"/></svg><span>${escapeHtml(hero.eyebrow)}</span></p>
                    <h1 class="hl-title">${escapeHtml(hero.title)} <em>${escapeHtml(hero.titleEm)}</em></h1>
                    <p class="hl-sub">${escapeHtml(hero.description)}</p>${hero.heroImage ? `
                    <img class="hl-shot" src="${escapeHtml(hero.heroImage.src)}" alt="${escapeHtml(hero.heroImage.alt)}" width="${hero.heroImage.width}" height="${hero.heroImage.height}">` : ''}
                </div>`;
  }
  return `                <div class="case-study-hero">
                    <span class="hero-eyebrow">${escapeHtml(hero.eyebrow)}</span>
                    <h1>${escapeHtml(hero.title)}</h1>
                    <p>${escapeHtml(hero.description)}</p>
                </div>`;
}

function renderStepHeaderHtml(step) {
  const metaHtml = [
    step.dateRange ? `<span class="step-date">${escapeHtml(step.dateRange)}</span>` : '',
    step.role ? `<span class="step-role">${escapeHtml(step.role)}</span>` : '',
  ].join('');

  return `                <div class="step-header">
                    <span class="step-number" aria-hidden="true">${escapeHtml(step.number)}</span>
                    <div class="step-heading">
                        ${metaHtml ? `<div class="step-meta">${metaHtml}</div>` : ''}
                        <h2 class="cs-section-title" id="step-${escapeHtml(step.id)}-title">${escapeHtml(step.title)}</h2>
                    </div>
                </div>`;
}

function renderParagraphs(paragraphs) {
  return (paragraphs || []).map((p) => `                <p class="cs-text">${p}</p>`).join('\n');
}

function renderBullets(bullets) {
  if (!bullets?.length) return '';
  return `                <ul class="cs-bullets">
${bullets.map((b) => `                    <li>${b}</li>`).join('\n')}
                </ul>`;
}

function renderScImage(img) {
  if (!img) return '';
  const style = [];
  if (img.maxHeight) style.push(`max-height: ${escapeHtml(img.maxHeight)}`);
  if (img.marginAuto) style.push('margin: 0 auto');
  const bg = img.background ? `background: ${escapeHtml(img.background)};` : '';
  const padding = img.padding ? 'padding: var(--space-4);' : '';

  const themeClass = img.theme ? ` cs-theme-${escapeHtml(img.theme)}` : '';
  return `                <div class="cs-image-container${themeClass}" style="${bg}${padding}">
                    <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy"${style.length ? ` style="${style.join('; ')}"` : ''}>
                </div>`;
}

function renderStepShell(step, innerHtml) {
  return `                <li>
                <article class="bento-tile step-tile animate-on-scroll" id="step-${escapeHtml(step.id)}" aria-labelledby="step-${escapeHtml(step.id)}-title" style="margin-bottom: var(--space-4);">
                    <div class="tile-content">
${renderStepHeaderHtml(step)}
${innerHtml}
                    </div>
                </article>
                </li>`;
}

function renderProblemStep(step) {
  const ba = step.beforeAfter;
  const inner = `${renderParagraphs(step.paragraphs)}
                <div class="cs-grid-2">
                    <div>
                        <h3 style="font-size: 0.85rem; color: var(--text-tertiary); text-transform: uppercase;">${escapeHtml(ba.beforeLabel)}</h3>
                        <div class="cs-image-container">
                            <img src="${escapeHtml(ba.beforeImage)}" alt="${escapeHtml(ba.beforeLabel)}" loading="lazy">
                        </div>
                    </div>
                    <div>
                        <h3 style="font-size: 0.85rem; color: var(--text-tertiary); text-transform: uppercase;">${escapeHtml(ba.afterLabel)}</h3>
                        <div class="cs-image-container" style="background: var(--accent-blue);">
                            <img src="${escapeHtml(ba.afterImage)}" alt="${escapeHtml(ba.afterLabel)}" loading="lazy">
                        </div>
                    </div>
                </div>`;
  return renderStepShell(step, inner);
}

function renderShotRow(step) {
  const phones = (step.phones || []).length
    ? `                <div class="cs-phones">
${step.phones.map((img) => `                    <img class="cs-phone cs-phone--screen" src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">`).join('\n')}
                </div>`
    : '';
  const pair = (step.imagePair || []).length
    ? `                <div class="cs-grid-2" style="margin-top: var(--space-4);">
${step.imagePair.map((img) => `                    <div class="cs-image-container" style="margin-top: 0;">
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">
                    </div>`).join('\n')}
                </div>`
    : '';
  return { phones, pair };
}

// Systems a step relies on, as icon chips
function renderSystems(step) {
  if (!step.systems?.length) return '';
  return `                <ul class="project-tags cs-systems" aria-label="${t.caseSystems}">
${step.systems.map((s) => `                    <li>${renderStackTag(s).trim()}</li>`).join('\n')}
                </ul>`;
}

// Captioned screenshots in a two-column grid; tall ones (phone captures) stay narrow
function renderGallery(step) {
  if (!step.gallery?.length) return '';
  return `                <div class="cs-gallery">
${step.gallery.map((img) => `                    <figure class="cs-gallery-item${img.tall ? ' is-tall' : ''}">
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">
                        <figcaption>${escapeHtml(img.caption)}</figcaption>
                    </figure>`).join('\n')}
                </div>`;
}

function renderDefaultStep(step) {
  const { phones, pair } = renderShotRow(step);
  const inner = `${renderParagraphs(step.paragraphs)}
${renderBullets(step.bullets)}
${renderSystems(step)}
${phones}
${(step.images || []).map(renderScImage).join('\n')}
${renderGallery(step)}
${pair}`;
  return renderStepShell(step, inner);
}

function renderUxResearchStep(step) {
  const inner = `${renderParagraphs(step.paragraphs)}
${renderBullets(step.bullets)}
${renderParagraphs(step.paragraphsAfter)}
${(step.images || []).map(renderScImage).join('\n')}`;
  return renderStepShell(step, inner);
}

function renderWireframingStep(step) {
  const gridImages = step.images.filter((i) => i.gridPosition);
  const otherImages = step.images.filter((i) => !i.gridPosition);

  const inner = `${renderParagraphs(step.paragraphs)}
                <div class="cs-grid-2" style="margin-bottom: var(--space-4);">
${gridImages.map((img) => `                    <div class="cs-image-container" style="margin-top: 0;">
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">
                    </div>`).join('\n')}
                </div>
${otherImages.map(renderScImage).join('\n')}`;
  return renderStepShell(step, inner);
}

function renderDesignSystemStep(step) {
  const inner = `${renderParagraphs(step.paragraphs)}
                <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: var(--space-2); color: var(--text-primary);">${escapeHtml(step.gridTitle)}</h3>
                <div class="cs-image-container" style="margin-bottom: var(--space-4);">
                    <img src="${escapeHtml(step.gridMain.src)}" alt="${escapeHtml(step.gridMain.alt)}" loading="lazy">
                </div>
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2);">
${step.gridItems.map((img) => `                    <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" style="width: 100%; border-radius: var(--radius-sm); border: 1px solid var(--glass-border);" loading="lazy">`).join('\n')}
                </div>`;
  return renderStepShell(step, inner);
}

function renderResponsiveStep(step) {
  const inner = `${renderParagraphs(step.paragraphs)}
                <div class="cs-grid-2">
${step.images.map((img) => `                    <div class="cs-image-container cs-mobile-shot"${img.background ? ` style="background: ${escapeHtml(img.background)};"` : ''}>
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">
                    </div>`).join('\n')}
                </div>`;
  return renderStepShell(step, inner);
}

function renderPhonesStep(step) {
  const inner = `${renderParagraphs(step.paragraphs)}
                <div class="cs-phones">
${step.images.map((img) => `                    <img class="cs-phone cs-phone-${escapeHtml(img.theme)}" src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy">`).join('\n')}
                </div>`;
  return renderStepShell(step, inner);
}

function renderFinalResultStep(step) {
  const inner = `${renderParagraphs(step.paragraphs)}
                <div class="cs-grid-2 cs-kpis">
${step.metrics.map((m) => `                    <div class="cs-kpi cs-kpi--${escapeHtml(m.color)}">
                        <div class="cs-kpi-label">${escapeHtml(m.label)}</div>
                        <div class="cs-kpi-question">${escapeHtml(m.question)}</div>
                        <div class="cs-kpi-main"><span class="cs-kpi-value">${escapeHtml(m.value)}</span><span class="cs-kpi-delta">${escapeHtml(m.delta)}</span></div>
                        ${m.chartId ? `<div id="${escapeHtml(m.chartId)}" class="cs-kpi-chart"></div>` : ''}
                        <p class="cs-kpi-measure">${escapeHtml(m.measure)}</p>
                    </div>`).join('\n')}
                </div>
                <h3 class="cs-support-title">${escapeHtml(step.supportTitle)}</h3>
                <ul class="cs-support">
${step.support.map((x) => `                    <li><strong>${escapeHtml(x.value)}</strong><span>${escapeHtml(x.label)}</span></li>`).join('\n')}
                </ul>
                <img class="cs-bare-image" src="${escapeHtml(step.mockupImage.src)}" alt="${escapeHtml(step.mockupImage.alt)}" loading="lazy">`;
  return renderStepShell(step, inner).replace(
    '<div class="tile-content">',
    '<div class="tile-content" style="background: linear-gradient(135deg, var(--bg-tile) 0%, var(--bg-inset) 100%);">'
  );
}

const SC_STEP_RENDERERS = {
  problem: renderProblemStep,
  'ux-research': renderUxResearchStep,
  wireframing: renderWireframingStep,
  'design-system': renderDesignSystemStep,
  responsive: renderResponsiveStep,
  phones: renderPhonesStep,
  'final-result': renderFinalResultStep,
};

function renderScSteps() {
  return scData.steps
    .map((step) => (SC_STEP_RENDERERS[step.id] || renderDefaultStep)(step))
    .join('\n');
}

function renderScProjectInfoField(field) {
  if (!field) return '';
  return `                <div>
                    <div style="font-size: 0.7rem; color: var(--text-tertiary); text-transform: uppercase; margin-bottom: 2px;">${escapeHtml(field.label)}</div>
                    <div style="font-size: 0.85rem; font-weight: 600;">${escapeHtml(field.value)}</div>
                </div>`;
}

function renderScProjectInfo() {
  const info = scData.projectInfo;
  const brandHtml = info.icon
    ? `                    <div class="pi-brand">
                        <img class="pi-icon" src="${escapeHtml(info.icon)}" alt="" width="48" height="48">
                        <span class="pi-name">${escapeHtml(info.name || '')}</span>
                    </div>
`
    : '';
  const siteHtml = renderLinks(info, '                    ');
  return `                <div class="inner-card" style="display: flex; flex-direction: column; gap: var(--space-3);">
${brandHtml}${renderScProjectInfoField(info.role)}
${renderScProjectInfoField(info.timeline)}
${renderScProjectInfoField(info.team)}
                    <div>
                        <div style="font-size: 0.7rem; color: var(--text-tertiary); text-transform: uppercase; margin-bottom: var(--space-2);">${escapeHtml(info.stack.label)}</div>
                        <div style="display: flex; flex-wrap: wrap; gap: var(--space-1);">
${info.stack.items.map(renderStackTag).join('\n')}
                        </div>
                    </div>${siteHtml}
                </div>`;
}

function renderScKeyAchievements() {
  return `                <div class="inner-card" style="display: flex; flex-direction: column; gap: var(--space-3);">
${scData.keyAchievements.map((ach) => `                    <div style="display: flex; align-items: flex-start; gap: var(--space-2);">
                        <svg class="achievement-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                        </svg>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4;">${escapeHtml(ach)}</div>
                    </div>`).join('\n')}
                </div>`;
}

const CASE_STUDIES = [
  { data: 'data/sc-platform-data.json', out: 'sc_platform.html', charts: true },
  { data: 'data/noverdo-data.json', out: 'noverdo.html' },
  { data: 'data/tatevi-data.json', out: 'tatevi.html' },
];
const SC_BASE = {
  title: 'Cost Platform Case Study | Andrei Tolstykh',
  description: 'How I replaced SAP Fiori with a custom ReactJS platform for 20,000+ bank employees: data-driven UX research, information architecture, design system and mobile rollout.',
  ogDescription: 'Replacing SAP Fiori with a custom ReactJS platform for 20,000+ bank employees, told step by step from problem to outcome.',
  ldDescription: 'How I replaced SAP Fiori with a custom ReactJS platform for 20,000+ bank employees.',
  headline: 'Cost Platform Case Study',
  url: 'https://tolstykh.uk/sc_platform.html',
  about: '["Enterprise UX", "SAP Fiori replacement", "Design Systems", "B2B SaaS"]',
};

for (const cs of CASE_STUDIES) {
  scData = JSON.parse(readData(path.basename(cs.data)));
  const page = cs.out.replace('.html', '');
  let out = scTemplate;
  if (!cs.charts || lang !== 'en') {
    const m = scData.meta;
    const swap = (from, to) => { out = out.split(from).join(to); };
    swap(SC_BASE.ldDescription, escapeHtml(m.ogDescription || m.description));
    swap(SC_BASE.ogDescription, escapeHtml(m.ogDescription || m.description));
    swap(SC_BASE.description, escapeHtml(m.description));
    swap(SC_BASE.title, escapeHtml(m.title));
    swap(SC_BASE.headline, escapeHtml(m.headline));
    swap(SC_BASE.url, pageUrl(page, 'en'));
    swap(SC_BASE.about, JSON.stringify(m.about));
  }
  if (!cs.charts) out = out.replace(/\n    <script type="module">\s*import scPlatformData[\s\S]*?<\/script>/, '');
  out = localizeTemplate(out, 'caseStudy', lang);
  out = replaceBlock(out, 'HERO', renderScHero());
  out = replaceBlock(out, 'STEPS', renderScSteps());
  out = replaceBlock(out, 'PROJECT_INFO', renderScProjectInfo());
  out = replaceBlock(out, 'KEY_ACHIEVEMENTS', renderScKeyAchievements());
  writePage(page, out);
  console.log(`Prerendered ${pageFile(page, lang)}`);
}

// ── Full CV page + llms.txt (both generated from data/cv-full.json) ───
// One source of truth, so the visible page, the agent-facing text file and
// the structured data can never drift apart on facts like headcount or dates.

const cv = JSON.parse(readData('cv-full.json').replace(/\{yearsExp\}/g, String(currentYearsExp)));
const cvTemplate = fs.readFileSync(path.join(root, 'cv.template.html'), 'utf8');

function renderCvJsonLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    dateModified: new Date().toISOString().slice(0, 10),
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Portfolio', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'CV', item: `${SITE}cv.html` },
      ],
    },
    mainEntity: {
      '@type': 'Person',
      name: cv.meta.name,
      jobTitle: cv.meta.title,
      description: cv.summary,
      url: `${SITE}cv.html`,
      image: `${SITE}avatar-2026.png`,
      email: `mailto:${cv.meta.email}`,
      telephone: cv.meta.phone.replace(/\s/g, ''),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Saarbrücken',
        addressRegion: 'Saarland',
        addressCountry: 'DE',
      },
      sameAs: [cv.meta.linkedin, cv.meta.github],
      knowsLanguage: cv.languages.map((l) => ({
        '@type': 'Language',
        name: l.name,
        alternateName: l.level,
      })),
      hasOccupation: {
        '@type': 'Occupation',
        name: cv.meta.title,
        occupationLocation: { '@type': 'Country', name: 'Germany' },
        skills: cv.skills.map((s) => s.items).join(', '),
      },
      hasCredential: cv.certifications.map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        name: c.name,
        dateCreated: c.year,
      })),
      alumniOf: cv.education.map((e) => ({
        '@type': 'EducationalOrganization',
        name: e.school,
      })),
      worksFor: {
        '@type': 'Organization',
        name: cv.experience[0].company,
        location: cv.experience[0].location,
      },
    },
  };

  return `    <script type="application/ld+json">
${JSON.stringify(ld, null, 2).split('\n').map((l) => `    ${l}`).join('\n')}
    </script>`;
}

function renderCvBody() {
  const m = cv.meta;

  const experienceHtml = cv.experience.map((job) => `                        <article class="cv-job">
                            <header class="cv-job-header">
                                <h3>${escapeHtml(job.role)}</h3>
                                <time class="cv-job-period" datetime="${escapeHtml(periodToDatetime(job.period))}">${escapeHtml(job.period)}</time>
                            </header>
                            <p class="cv-job-company">${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p>
                            <ul class="cv-bullets">
${job.bullets.map((b) => `                                <li>${escapeHtml(b)}</li>`).join('\n')}
                            </ul>
                        </article>`).join('\n');

  const projectsHtml = cv.projects.map((p) => `                            <li class="cv-project">
                                <strong>${p.url ? `<a href="${escapeHtml(p.url)}">${escapeHtml(p.name)}</a>` : escapeHtml(p.name)}</strong>
                                <span>${escapeHtml(p.summary)}</span>${p.links?.length ? `
                                <span class="cv-project-links">${t.liveAt} ${p.links.map((l) => `<a href="${escapeHtml(l.url)}" rel="noopener">${escapeHtml(l.label)}</a>`).join(' · ')}</span>` : ''}
                            </li>`).join('\n');

  const casesHtml = (cv.cases || []).map((c) => `                            <li class="cv-project">
                                <strong>${escapeHtml(c.title)}</strong> <span class="cv-case-context">${escapeHtml(c.context)}</span>
                                <span>${escapeHtml(c.summary)}</span>
                                <span class="cv-case-metrics">${escapeHtml(c.metrics)}</span>
                            </li>`).join('\n');

  const skillsHtml = cv.skills.map((s) => `                            <div class="cv-skill-group">
                                <h3>${escapeHtml(s.group)}</h3>
                                <p>${escapeHtml(s.items)}</p>
                            </div>`).join('\n');

  const educationHtml = cv.education.map((e) => `                            <li class="cv-edu-item">
                                <span class="cv-edu-degree">${escapeHtml(e.degree)}</span>
                                <span class="cv-edu-meta">${escapeHtml(e.school)} · ${escapeHtml(e.year)}</span>
                            </li>`).join('\n');

  const certsHtml = cv.certifications.map((c) => `                            <li class="cv-edu-item">
                                <span class="cv-edu-degree">${escapeHtml(c.name)}</span>
                                <span class="cv-edu-meta">${escapeHtml(c.year)}</span>
                            </li>`).join('\n');

  const languagesHtml = cv.languages.map((l) => `                            <li class="lang-item">
                                <span class="lang-name">${escapeHtml(l.name)}</span>
                                <span class="lang-level">${escapeHtml(l.level)}</span>
                            </li>`).join('\n');

  return `            <article class="bento-tile">
                <div class="tile-content">
                    <div class="cv-topbar">
                        <nav class="cv-breadcrumb" aria-label="${t.breadcrumb}">
                            <a href="index.html">← Portfolio</a>
                        </nav>
                        <a class="link-chip link-cv" href="${escapeHtml(m.cvPdf)}" target="_blank" rel="noopener">${t.downloadCv}</a>
                    </div>
                    <header class="cv-header">
                        <h1>${escapeHtml(m.name)}</h1>
                        <p class="subtitle">${escapeHtml(m.title)} · ${escapeHtml(m.location)}</p>
                        <ul class="cv-facts">
                            <li><strong>${t.workAuthorization}:</strong> ${escapeHtml(cv.availability.workAuthorization)}</li>
                            <li><strong>${t.basedIn}:</strong> ${escapeHtml(cv.availability.basedIn)}</li>
                            <li><strong>${t.contact}:</strong> <a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a> · <a href="${escapeHtml(m.linkedin)}" rel="noopener">LinkedIn</a> · <a href="${escapeHtml(m.github)}" rel="noopener">GitHub</a></li>
                        </ul>
                    </header>

                    <section aria-labelledby="cv-summary-title">
                        <h2 id="cv-summary-title">${t.profile}</h2>
                        <p class="cv-text">${escapeHtml(cv.summary)}</p>
                    </section>

${casesHtml ? `                    <section aria-labelledby="cv-cases-title">
                        <h2 id="cv-cases-title">${t.cases}</h2>
                        <ul class="cv-projects">
${casesHtml}
                        </ul>
                    </section>

` : ''}                    <section aria-labelledby="cv-experience-title">
                        <h2 id="cv-experience-title">${t.experience}</h2>
${experienceHtml}
                    </section>

                    <section aria-labelledby="cv-projects-title">
                        <h2 id="cv-projects-title">${t.projects}</h2>
                        <ul class="cv-projects">
${projectsHtml}
                        </ul>
                    </section>

                    <section aria-labelledby="cv-skills-title">
                        <h2 id="cv-skills-title">${t.skills}</h2>
                        <div class="cv-skills">
${skillsHtml}
                        </div>
                    </section>

                    <section aria-labelledby="cv-education-title">
                        <h2 id="cv-education-title">${t.education}</h2>
                        <ul class="cv-edu-list">
${educationHtml}
                        </ul>
                        <h2 id="cv-certifications-title">${t.certifications}</h2>
                        <ul class="cv-edu-list">
${certsHtml}
                        </ul>
                    </section>

                    <section aria-labelledby="cv-languages-title">
                        <h2 id="cv-languages-title">${t.languages}</h2>
                        <ul class="cv-languages">
${languagesHtml}
                        </ul>
                    </section>
                </div>
            </article>`;
}

let cvOutput = localizeTemplate(cvTemplate, 'cv', lang);
cvOutput = replaceBlock(cvOutput, 'CV_JSONLD', renderCvJsonLd());
cvOutput = replaceBlock(cvOutput, 'CV', renderCvBody());
writePage('cv', cvOutput);
console.log(`Prerendered ${pageFile('cv', lang)}`);

function renderLlmsTxt() {
  const m = cv.meta;
  const lines = [];
  lines.push(`# ${m.name} · ${m.title}`);
  lines.push('');
  lines.push(`> Portfolio: ${m.site}`);
  lines.push(`> Full CV (HTML): ${m.site}cv.html`);
  lines.push(`> Full CV (PDF): ${m.site}${m.cvPdf}`);
  lines.push(`> Case study · CostPlatform: ${m.site}sc_platform.html`);
  lines.push(`> Case study · Noverdo: ${m.site}noverdo.html`);
  lines.push(`> Case study · Tatevi: ${m.site}tatevi.html`);
  lines.push(`> Location: ${m.location}`);
  lines.push(`> Work authorization: ${cv.availability.workAuthorization}`);
  lines.push(`> Email: ${m.email}`);
  lines.push(`> Phone: ${m.phone}`);
  lines.push(`> LinkedIn: ${m.linkedin}`);
  lines.push(`> GitHub: ${m.github}`);
  lines.push('');
  lines.push('## Key facts');
  cv.keyFacts.forEach((f) => lines.push(`- ${f}`));
  lines.push('');
  lines.push('## Live products');
  cv.projects.filter((p) => p.links?.length).forEach((p) => lines.push(`- ${p.name}: ${p.links.map((l) => l.url).join(' , ')}`));
  lines.push('');
  lines.push(`> Full text of all case studies for agents: ${m.site}llms-full.txt`);
  lines.push('');
  lines.push('## Professional Summary');
  lines.push(cv.summary);
  lines.push('');
  if (cv.cases?.length) {
    lines.push('## Product Cases');
    cv.cases.forEach((c) => {
      lines.push(`- **${c.title}** (${c.context}). ${c.summary} Metrics: ${c.metrics}.`);
    });
    lines.push('');
  }
  lines.push('## Core Competencies & Skills');
  cv.skills.forEach((s) => lines.push(`- **${s.group}:** ${s.items}.`));
  lines.push('');
  lines.push('## Work Experience');
  cv.experience.forEach((job) => {
    lines.push('');
    lines.push(`### ${job.role} · ${job.company}`);
    lines.push(`*Location: ${job.location} | Period: ${job.period}*`);
    job.bullets.forEach((b) => lines.push(`- ${b}`));
  });
  lines.push('');
  lines.push('## Key Projects & Impact');
  cv.projects.forEach((p, i) => {
    lines.push(`${i + 1}. **${p.name}:** ${p.summary}${p.url ? ` Case study: ${p.url}` : ''}${p.links?.length ? ` Live: ${p.links.map((l) => l.url).join(', ')}` : ''}`);
  });
  lines.push('');
  lines.push('## Education');
  cv.education.forEach((e) => lines.push(`- **${e.degree}**, ${e.school} (${e.year})`));
  lines.push('');
  lines.push('## Certifications');
  cv.certifications.forEach((c) => lines.push(`- **${c.name}** (${c.year})`));
  lines.push('');
  lines.push('## Languages');
  cv.languages.forEach((l) => lines.push(`- ${l.name}: ${l.level}`));
  lines.push('');
  return lines.join('\n');
}

// The case studies as plain markdown, so an agent gets the whole story from one file
function renderLlmsFullTxt() {
  const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  const lines = [renderLlmsTxt().trimEnd(), '', '---', '', '# Case studies (full text)', ''];
  for (const cs of CASE_STUDIES) {
    const d = JSON.parse(readData(path.basename(cs.data)));
    lines.push(`## ${d.hero.title}${d.hero.titleEm ? ` ${d.hero.titleEm}` : ''}`, `URL: ${SITE}${cs.out}`, '', strip(d.hero.description), '');
    d.steps.forEach((st) => {
      lines.push(`### ${st.number}. ${st.title}${st.role ? ` (${st.role})` : ''}`);
      (st.paragraphs || []).forEach((x) => lines.push(strip(x), ''));
      (st.bullets || []).forEach((x) => lines.push(`- ${strip(x)}`));
      if (st.bullets?.length) lines.push('');
      (st.metrics || []).forEach((x) => lines.push(`- ${x.label}: ${x.value}${x.delta ? ` (${x.delta})` : ''}. ${x.measure || ''}`));
      if (st.metrics?.length) lines.push('');
    });
    lines.push('**Key achievements**', ...d.keyAchievements.map((x) => `- ${strip(x)}`), '');
  }
  return lines.join('\n');
}

// llms.txt is for agents and stays English only
if (lang === 'en') {
  fs.writeFileSync(path.join(root, 'public/llms-full.txt'), renderLlmsFullTxt());
  fs.writeFileSync(path.join(root, 'public/llms.txt'), renderLlmsTxt());
  console.log('Generated public/llms.txt from cv-full.json');
}
} // end of the per-language loop

const SITEMAP_PRIORITY = { index: '1.0', cv: '0.9' };
const SITEMAP_URLS = LANGS.flatMap((l) => PAGES.map((page) => ({ loc: pageUrl(page, l), priority: SITEMAP_PRIORITY[page] || '0.8' })));

fs.writeFileSync(
  path.join(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SITEMAP_URLS.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`
);
console.log('Generated public/sitemap.xml');
