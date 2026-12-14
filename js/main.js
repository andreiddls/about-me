import { cvData } from './data.js';

const STRINGS = {
    en: {
        readMore: 'Read more',
        readLess: 'Show less',
        showDetails: 'Show details',
        hideDetails: 'Hide details',
        viewProject: 'View Project Details',
        openImage: 'Open full size',
        highlights: 'Key Highlights',
        metrics: { satisfactionBefore: 'Satisfaction before (%)', satisfactionNow: 'Satisfaction now (%)', mau: 'MAU', dau: 'DAU', feedbackMessages: 'Feedback Messages', pilotUsers: 'Pilot Users', timeline: 'Timeline' },
    },
    de: {
        readMore: 'Weiterlesen',
        readLess: 'Weniger anzeigen',
        showDetails: 'Details anzeigen',
        hideDetails: 'Details ausblenden',
        viewProject: 'Projektdetails ansehen',
        openImage: 'In voller Größe öffnen',
        highlights: 'Highlights',
        metrics: { satisfactionBefore: 'Zufriedenheit vorher (%)', satisfactionNow: 'Zufriedenheit jetzt (%)', mau: 'MAU', dau: 'DAU', feedbackMessages: 'Feedback-Nachrichten', pilotUsers: 'Pilotnutzer', timeline: 'Zeitraum' },
    },
};
const t = STRINGS[document.documentElement.lang] || STRINGS.en;

document.addEventListener('DOMContentLoaded', () => {
    initDynamicYears();
    initTileInteractions();
    initProjectSort();
    initProjectExpands();
    initExperienceExpands();
    initAboutExpand();
    initModal();
    initThemeToggle();
    initTopMenu();
    initCvMenu();
    initScrollAnimations();
    initTimelinePill();
});

// "By importance" keeps the authored order, "By date" puts the newest project first.
function initProjectSort() {
    const list = document.querySelector('.projects-list');
    const buttons = document.querySelectorAll('.seg-toggle button[data-sort]');
    if (!list || !buttons.length) return;
    const n = (card, key) => Number(card.dataset[key]) || 0;
    buttons.forEach(btn => btn.addEventListener('click', () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        const byDate = btn.dataset.sort === 'date';
        const cards = [...list.querySelectorAll('.project-card')].sort((a, b) => byDate
            ? n(b, 'end') - n(a, 'end') || n(b, 'start') - n(a, 'start') || n(a, 'order') - n(b, 'order')
            : n(a, 'order') - n(b, 'order'));
        cards.forEach(card => list.appendChild(card));
    }));
}

function initDynamicYears() {
    document.querySelectorAll('.exp-years-count').forEach(el => {
        const startYear = parseInt(el.dataset.startYear, 10) || 2017;
        const years = Math.max(1, new Date().getFullYear() - startYear);
        el.textContent = `${years}+`;
    });
}

function initTileInteractions() {
    document.querySelectorAll('[data-tile="sber"]').forEach(tile => {
        tile.addEventListener('click', () => {
            if (tile.dataset.href) {
                window.location.href = tile.dataset.href;
            }
        });
    });

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.project-expand-btn') || e.target.closest('.project-site-link')) {
                return;
            }

            const projectId = card.dataset.project;
            const link = card.dataset.link;

            if (link) {
                window.location.href = link;
                return;
            }

            const project = cvData.projects.find(p => p.id === projectId);
            if (project) {
                openProjectModal(project);
            }
        });
    });
    document.querySelectorAll('.bento-tile.tile-clickable').forEach(tile => {
        if (window.matchMedia('(pointer: coarse)').matches) return;

        tile.addEventListener('mousemove', (e) => {
            const rect = tile.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / centerY * -1;
            const rotateY = (x - centerX) / centerX * 1;

            tile.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
        });

        tile.addEventListener('mouseleave', () => {
            tile.style.transform = '';
        });
    });
}

function initProjectExpands() {
    document.querySelectorAll('.project-expand-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const wrap = btn.closest('.project-nda-expand-wrap');
            if (!wrap) return;
            const isExpanded = btn.getAttribute('aria-expanded') !== 'true';
            btn.setAttribute('aria-expanded', isExpanded);
            btn.classList.toggle('is-open', isExpanded);
            animateToggle(wrap.querySelector('.project-expand-collapsible'), isExpanded,
                (open) => wrap.classList.toggle('is-expanded', open));
            const textSpan = btn.querySelector('.expand-btn-text');
            if (textSpan) {
                textSpan.textContent = isExpanded ? t.hideDetails : t.showDetails;
            }
        });
    });
}

/* Smoothly grows or shrinks `el` around a state change. `apply(open)` switches the
   state; when closing, the content stays in place until the animation has finished. */
function animateToggle(el, open, apply) {
    el.finishToggle?.();
    const from = el.offsetHeight;
    apply(open);
    if (!el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const measure = () => ({ height: el.offsetHeight, margin: getComputedStyle(el).marginTop });
    const after = measure();
    if (!open) apply(true);
    const start = { height: `${from}px`, opacity: 1 };
    const end = { height: `${after.height}px`, opacity: 1 };
    // content that disappears or appears entirely also fades, and takes its top margin along
    if (!open && after.height === 0) Object.assign(end, { opacity: 0, marginTop: '0px' });
    if (open && from === 0) Object.assign(start, { opacity: 0, marginTop: '0px' });

    el.style.overflow = 'hidden';
    const animation = el.animate([start, end], { duration: 320, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
    el.finishToggle = () => {
        el.finishToggle = null;
        if (!open) apply(false);
        animation.cancel();
        el.style.overflow = '';
    };
    animation.onfinish = () => el.finishToggle?.();
}

/* The toggle is only visible on phones; on wider screens highlights are always shown. */
function initExperienceExpands() {
    document.querySelectorAll('.exp-toggle').forEach(btn => {
        const item = btn.closest('.exp-item');
        btn.addEventListener('click', () => {
            const isExpanded = btn.getAttribute('aria-expanded') !== 'true';
            btn.setAttribute('aria-expanded', isExpanded);
            btn.querySelector('.exp-toggle-text').textContent = isExpanded ? t.hideDetails : t.showDetails;
            btn.classList.toggle('is-open', isExpanded);
            animateToggle(item.querySelector('.exp-highlights'), isExpanded,
                (open) => item.classList.toggle('is-expanded', open));
        });
    });
}

/* Phones only, like the experience toggles: the full text is always shown on wider screens. */
function initAboutExpand() {
    const btn = document.querySelector('.about-toggle');
    btn?.addEventListener('click', () => {
        const section = btn.closest('section');
        const isExpanded = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', isExpanded);
        btn.querySelector('.about-toggle-text').textContent = isExpanded ? t.readLess : t.readMore;
        btn.classList.toggle('is-open', isExpanded);
        animateToggle(section.querySelector('.about-paragraphs'), isExpanded,
            (open) => section.classList.toggle('is-expanded', open));
    });
}

function initTopMenu() {
    const trigger = document.querySelector('.top-menu-trigger');
    const bar = trigger?.closest('.top-bar');
    if (!bar) return;

    const setOpen = (open) => {
        bar.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
    };

    trigger.addEventListener('click', () => setOpen(!bar.classList.contains('is-open')));
    document.addEventListener('click', (e) => {
        if (!bar.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && bar.classList.contains('is-open')) {
            setOpen(false);
            trigger.focus();
        }
    });
}

function initCvMenu() {
    const split = document.querySelector('[data-cv-menu]');
    if (!split) return;
    const toggle = split.querySelector('.cv-split-toggle');
    const menu = split.querySelector('.cv-menu');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(menu.hidden);
    });

    document.addEventListener('click', (e) => {
        if (!menu.hidden && !split.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden) {
            setOpen(false);
            toggle.focus();
        }
    });
}

function initModal() {
    const overlay = document.getElementById('modal-overlay');
    const closeBtn = overlay?.querySelector('.modal-close');

    if (!overlay) return;

    const closeModal = () => {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeModal();
        }
    });
}

function openProjectModal(project) {
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!overlay || !body) return;

    const metrics = project.metrics ? `
        <div class="modal-metrics">
            ${Object.entries(project.metrics).map(([key, value]) => `
                <div class="modal-metric">
                    <span class="modal-metric-value">${escapeHtml(String(value))}</span>
                    <span class="modal-metric-label">${formatMetricLabel(key)}</span>
                </div>
            `).join('')}
        </div>
    ` : '';

    const linkHtml = project.link ? `
        <div style="margin-top: var(--space-6); text-align: center;">
            <a href="${escapeHtml(project.link)}" target="_blank" rel="noopener" class="btn-primary" style="display: inline-flex;">
                ${t.viewProject}
                <svg style="margin-left: var(--space-2); width: 1rem; height: 1rem;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M7 17L17 7M17 7H7M17 7V17"/>
                </svg>
            </a>
        </div>
    ` : '';

    // diagrams are too detailed for a phone-sized modal, so they open full size on tap
    const imageHtml = project.image ? `
        <figure class="modal-figure">
            <a href="${escapeHtml(project.image.src)}" target="_blank" rel="noopener">
                <img src="${escapeHtml(project.image.src)}" alt="${escapeHtml(project.image.alt)}" width="${Number(project.image.width)}" height="${Number(project.image.height)}">
            </a>
            <figcaption><a href="${escapeHtml(project.image.src)}" target="_blank" rel="noopener">${t.openImage}</a></figcaption>
        </figure>
    ` : '';
    overlay.querySelector('.modal-content')?.classList.toggle('has-image', Boolean(project.image));

    body.innerHTML = `
        <h2>${escapeHtml(project.name)}</h2>
        <div style="display: flex; gap: var(--space-3); align-items: center; margin-bottom: var(--space-4);">
            <span class="project-badge">${escapeHtml(project.company)}</span>
            <span class="project-period">${escapeHtml(project.period)}</span>
            <span class="project-status">${escapeHtml(project.status)}</span>
        </div>
        <p>${escapeHtml(project.description)}</p>
        ${imageHtml}
        ${project.highlights ? `
            <h3>${t.highlights}</h3>
            <ul style="color: var(--text-secondary); line-height: 1.8; padding-left: var(--space-5);">
                ${project.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
        ` : ''}
        ${metrics}
        ${project.site ? `<p><a href="${escapeHtml(project.site.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.site.label)}</a></p>` : ''}
        ${linkHtml}
    `;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function formatMetricLabel(key) {
    return t.metrics[key] || key.replace(/([A-Z])/g, ' $1').trim();
}

function initThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    const sunIcon = btn?.querySelector('.sun-icon');
    const moonIcon = btn?.querySelector('.moon-icon');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    // The inline script in <head> sets theme-dark (the default) or a stored theme-light
    // before paint. Without a class (script blocked) the stylesheet follows the system.
    const effectiveTheme = () => {
        const root = document.documentElement;
        if (root.classList.contains('theme-dark')) return 'theme-dark';
        if (root.classList.contains('theme-light')) return 'theme-light';
        return prefersDark.matches ? 'theme-dark' : 'theme-light';
    };

    const updateIcons = (theme) => {
        if (sunIcon && moonIcon) {
            sunIcon.style.display = theme === 'theme-dark' ? 'block' : 'none';
            moonIcon.style.display = theme === 'theme-dark' ? 'none' : 'block';
        }
    };

    const toggleTheme = () => {
        const next = effectiveTheme() === 'theme-dark' ? 'theme-light' : 'theme-dark';
        document.documentElement.classList.remove('theme-light', 'theme-dark');
        document.documentElement.classList.add(next);
        try {
            localStorage.setItem('theme', next);
        } catch (e) {}
        updateIcons(next);
    };

    // While no explicit choice is stored, follow the OS switching live.
    prefersDark.addEventListener('change', () => {
        let stored = null;
        try {
            stored = localStorage.getItem('theme');
        } catch (e) {}
        if (!stored) updateIcons(effectiveTheme());
    });

    if (btn) {
        btn.addEventListener('click', toggleTheme);
        updateIcons(effectiveTheme());
    }
}

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    });

    document.querySelectorAll('.bento-tile, .project-card, .exp-item, .glass-panel').forEach(el => {
        if (!el.classList.contains('animate-on-scroll')) {
            el.classList.add('animate-on-scroll');
        }
        observer.observe(el);
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function initTimelinePill() {
    const update = () => {
        const timeline = document.querySelector('.exp-timeline');
        if (!timeline) return;
        const pill = timeline.querySelector('.exp-pill');
        // .exp-pill itself is the timeline's first child, so :first-child never
        // matches an item - take the items as a list instead.
        const items = timeline.querySelectorAll('.exp-item');
        const firstItem = items[0];
        const lastItem = items[items.length - 1];
        if (!pill || !firstItem || !lastItem) return;

        // Node circle: 12px, offset 0.22rem (~3.5px) from the item top; the last
        // one is lifted 5px (--exp-node-lift) so it sits inside the capsule.
        // The capsule is 18px wide, so its rounded tail needs ~half that below
        // the last node's centre for the circle to sit fully inside the gradient.
        const nodeCenter = lastItem.offsetTop + 3.5 - 5 + 6;
        const startY = Math.max(0, firstItem.offsetTop - 4);
        const endY = nodeCenter + 9 + 3;

        pill.style.top = `${startY}px`;
        pill.style.height = `${endY - startY}px`;
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    // Expanding an item on mobile changes the timeline height without a resize.
    const timelineEl = document.querySelector('.exp-timeline');
    if (timelineEl) new ResizeObserver(update).observe(timelineEl);
    if (document.fonts?.ready) {
        document.fonts.ready.then(update);
    }
}
