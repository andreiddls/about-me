// Everything that is language-specific but does not live in data/*.json:
// strings emitted by the prerenderer, text hard-coded in the HTML templates,
// and the link rewriting for the German pages (index.de.html, cv.de.html, ...).
// English is the default language and keeps the unsuffixed file names.

const SITE = 'https://andreiddls.github.io/about-me/';
const LANGS = ['en', 'de'];
const PAGES = ['index', 'cv', 'sc_platform', 'noverdo', 'tatevi'];

const pageFile = (page, lang) => (lang === 'en' ? `${page}.html` : `${page}.${lang}.html`);
const pageUrl = (page, lang) => (page === 'index' && lang === 'en' ? SITE : `${SITE}${pageFile(page, lang)}`);

const UI = {
  en: {
    skillAi: 'Agentic & AI-Native UX',
    skillProduct: 'Product Management & UX Strategy',
    skillSystems: 'Design Systems & Engineering Fluency',
    availability: 'Availability',
    workAuthorization: 'Work authorization',
    basedIn: 'Based in',
    contactLinks: 'Contact links',
    cvOptions: 'CV options',
    downloadPdf: 'Download PDF',
    openAsPage: 'Open as web page',
    about: 'About',
    clients: 'Customers &amp; partners',
    projectTags: 'Project tags',
    toggleDetails: 'Toggle project details',
    languageName: 'English',
    settings: 'Language and theme',
    switchTheme: 'Switch theme',
    readMore: 'Read more',
    showDetails: 'Show details',
    at: 'at',
    certifications: 'Certifications',
    breadcrumb: 'Breadcrumb',
    downloadCv: 'Download CV as PDF',
    contact: 'Contact',
    profile: 'Profile',
    experience: 'Experience',
    projects: 'Selected Projects',
    skills: 'Skills &amp; Toolkit',
    education: 'Education',
    languages: 'Languages',
    language: 'Language',
    cases: 'Product Cases',
    caseProblem: 'Problem',
    caseDecision: 'Decision',
    caseResult: 'Result',
    caseSystems: 'Systems used',
    liveAt: 'Live:',
  },
  de: {
    skillAi: 'Agentic & AI-Native UX',
    skillProduct: 'Produktmanagement & UX-Strategie',
    skillSystems: 'Design-Systeme & technisches Verständnis',
    availability: 'Verfügbarkeit',
    workAuthorization: 'Arbeitserlaubnis',
    basedIn: 'Standort',
    contactLinks: 'Kontaktlinks',
    cvOptions: 'CV-Optionen',
    downloadPdf: 'PDF herunterladen',
    openAsPage: 'Als Webseite öffnen',
    about: 'Über mich',
    clients: 'Kunden &amp; Partner',
    projectTags: 'Projekt-Tags',
    toggleDetails: 'Projektdetails ein- oder ausblenden',
    languageName: 'Deutsch',
    settings: 'Sprache und Farbschema',
    switchTheme: 'Farbschema wechseln',
    readMore: 'Weiterlesen',
    showDetails: 'Details anzeigen',
    at: 'bei',
    certifications: 'Zertifikate',
    breadcrumb: 'Brotkrümelnavigation',
    downloadCv: 'Lebenslauf als PDF',
    contact: 'Kontakt',
    profile: 'Profil',
    experience: 'Berufserfahrung',
    projects: 'Ausgewählte Projekte',
    skills: 'Kenntnisse &amp; Tools',
    education: 'Ausbildung',
    languages: 'Sprachen',
    language: 'Sprache',
    cases: 'Produkt-Cases',
    caseProblem: 'Problem',
    caseDecision: 'Entscheidung',
    caseResult: 'Ergebnis',
    caseSystems: 'Eingesetzte Systeme',
    liveAt: 'Live:',
  },
};

// [English, German] pairs applied to the templates. Longer strings come first,
// so a short pair never eats part of a long one.
const TITLE = 'Senior Product Designer &amp; Product Management Specialist';

const TEMPLATE_DE = {
  index: [
    ['Senior Product Designer &amp; Product Management Specialist with 10+ years of experience in digital product delivery across enterprise platforms and AI startups. Specialized in agentic AI UX, enterprise planning workflows, design systems and rapid prototyping.',
      `${TITLE} mit 10+ Jahren Erfahrung in der Entwicklung digitaler Produkte für Enterprise-Plattformen und KI-Start-ups. Spezialisiert auf Agentic AI UX, Planungsworkflows in Unternehmen, Design-Systeme und Rapid Prototyping.`],
    ['Senior Product Designer &amp; Product Management Specialist specializing in agentic AI UX, enterprise planning workflows, design systems and rapid prototyping.',
      `${TITLE} mit Schwerpunkt auf Agentic AI UX, Planungsworkflows in Unternehmen, Design-Systemen und Rapid Prototyping.`],
    ['Always happy to connect with people working on complex B2B products, design systems, and AI-powered product development.',
      'Ich freue mich immer über den Austausch mit Menschen, die an komplexen B2B-Produkten, Design-Systemen und KI-gestützter Produktentwicklung arbeiten.'],
    ['>Selected Projects<', '>Ausgewählte Projekte<'],
    ['>By importance<', '>Nach Relevanz<'],
    ['>By date<', '>Nach Datum<'],
    ['aria-label="Sort projects"', 'aria-label="Projekte sortieren"'],
    ['>Experience<', '>Berufserfahrung<'],
    ['>Education & Certifications<', '>Ausbildung & Zertifikate<'],
    ['>Languages<', '>Sprachen<'],
    ['>Skills & Tools<', '>Kenntnisse & Tools<'],
    [">Let's connect<", '>Kontakt aufnehmen<'],
    ['Send Email', 'E-Mail senden'],
    ['aria-label="Close"', 'aria-label="Schließen"'],
    ['aria-label="Toggle Theme"', 'aria-label="Farbschema wechseln"'],
  ],
  cv: [
    ['Full CV of Andrei Tolstykh, Senior Product Designer &amp; Product Management Specialist in Saarbrücken, Germany. Work history at QuantPi and Sberbank, skills, education, languages and EU work authorization.',
      `Vollständiger Lebenslauf von Andrei Tolstykh, ${TITLE} in Saarbrücken. Stationen bei QuantPi und Sberbank, Kenntnisse, Ausbildung, Sprachen und EU-Arbeitserlaubnis.`],
    ['Full CV: work history at QuantPi and Sberbank, design systems and AI governance work, skills, education and EU work authorization.',
      'Vollständiger Lebenslauf: Stationen bei QuantPi und Sberbank, Design-Systeme und KI-Governance, Kenntnisse, Ausbildung und EU-Arbeitserlaubnis.'],
    ['CV · Andrei Tolstykh', 'Lebenslauf · Andrei Tolstykh'],
    ['aria-label="Toggle Theme"', 'aria-label="Farbschema wechseln"'],
  ],
  caseStudy: [
    ['Back to Portfolio', 'Zurück zum Portfolio'],
    ['aria-label="Case study steps"', 'aria-label="Schritte der Fallstudie"'],
    ['>Project Info<', '>Projektinfo<'],
    ['>Key Achievements<', '>Wichtigste Erfolge<'],
    ['aria-label="Toggle theme"', 'aria-label="Farbschema wechseln"'],
  ],
};

function localizeTemplate(html, name, lang) {
  if (lang === 'en') return html;
  return TEMPLATE_DE[name].reduce((out, [from, to]) => {
    // Fail loudly: a silently skipped pair would ship English text on a German page.
    if (!out.includes(from)) throw new Error(`i18n: "${from}" not found in the ${name} template`);
    return out.split(from).join(to);
  }, html);
}

function renderLangSwitch(page, lang) {
  const links = LANGS.map((l) => `<a href="${pageFile(page, l)}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}><span class="lang-code">${l.toUpperCase()}</span><span class="lang-full">${UI[l].languageName}</span></a>`).join('');
  return `            <nav class="lang-switch" aria-label="${UI[lang].language}">${links}</nav>`;
}

/* Phones only: one settings button that opens the theme and language dropdown. */
function renderMenuTrigger(lang) {
  return `<button type="button" class="top-menu-trigger" aria-expanded="false" aria-controls="top-menu" aria-label="${UI[lang].settings}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/></svg></button>`;
}

function renderAlternates(page) {
  return [...LANGS.map((l) => [l, l]), ['x-default', 'en']]
    .map(([hreflang, l]) => `    <link rel="alternate" hreflang="${hreflang}" href="${pageUrl(page, l)}">`)
    .join('\n');
}

// Switching language is a normal page load. These two inline scripts make it feel
// continuous: a cross-fade, no replay of the entrance animations, and the reader
// stays at the same block (matched by position, because German text runs longer).

// Runs in <head>, before first paint.
const SWITCH_HEAD = `    <style>
        /* inline, so the opt-in is known as soon as the next page starts to parse */
        @media (prefers-reduced-motion: no-preference) {
            @view-transition { navigation: auto; }
        }
    </style>
    <script>
        (function () {
            var state = null;
            try {
                state = JSON.parse(sessionStorage.getItem('langSwitch'));
                sessionStorage.removeItem('langSwitch');
            } catch (e) {}
            if (state && state.path !== location.pathname) state = null;
            window.langSwitchState = state;
            if (state) document.documentElement.classList.add('lang-switched');
            // Browsers without cross-document view transitions get a plain fade-in.
            if (state && !('onpagereveal' in window)) document.documentElement.classList.add('lang-fade');
            // Only language switches cross-fade; every other navigation stays instant.
            window.addEventListener('pagereveal', function (e) {
                if (!state && e.viewTransition) e.viewTransition.skipTransition();
            });
        })();
    </script>`;

// Runs at the end of <body>, once the content exists.
const SWITCH_BODY = `    <script>
        (function () {
            var blocks = document.querySelectorAll('[data-tile], .project-card, .exp-item, .step-tile, .cv-header, .cv-job, .cv-layout section');
            document.querySelectorAll('.lang-switch a').forEach(function (link) {
                link.addEventListener('click', function (e) {
                    if (link.getAttribute('aria-current')) return e.preventDefault();
                    var state = { path: link.pathname, index: -1, top: 0 };
                    if (window.scrollY > 0) {
                        for (var i = 0; i < blocks.length; i++) {
                            var rect = blocks[i].getBoundingClientRect();
                            if (rect.bottom > 80) { state.index = i; state.top = rect.top; break; }
                        }
                    }
                    try { sessionStorage.setItem('langSwitch', JSON.stringify(state)); } catch (err) {}
                });
            });

            var saved = window.langSwitchState;
            if (!saved || !blocks[saved.index]) return;
            var touched = false;
            ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
                window.addEventListener(type, function () { touched = true; }, { once: true, passive: true });
            });
            function restore() {
                if (touched) return;
                window.scrollBy({ top: blocks[saved.index].getBoundingClientRect().top - saved.top, behavior: 'instant' });
            }
            restore();
            // images above the block may still change its offset
            window.addEventListener('load', restore);
        })();
    </script>`;

// Points a German page's internal links and own URLs at the German files.
// Must run before the language switch and hreflang tags are filled in.
function localizeLinks(html, lang) {
  if (lang === 'en') return html;
  let out = html
    .replace('<html lang="en"', `<html lang="${lang}"`)
    .replace(/(href|data-link)="(index|cv|sc_platform|noverdo|tatevi)\.html(#[^"]*)?"/g, `$1="$2.${lang}.html$3"`)
    .replace(/Andrei_Tolstykh_CV\.pdf/g, `Andrei_Tolstykh_CV_${lang}.pdf`);
  for (const page of PAGES.filter((p) => p !== 'index')) out = out.split(pageUrl(page, 'en')).join(pageUrl(page, lang));
  // the bare site root is the English home page; image and asset URLs below it stay as they are
  return out.split(`${SITE}"`).join(`${pageUrl('index', lang)}"`);
}

module.exports = { SWITCH_HEAD, SWITCH_BODY, SITE, LANGS, PAGES, UI, pageFile, pageUrl, localizeTemplate, localizeLinks, renderLangSwitch, renderMenuTrigger, renderAlternates };
