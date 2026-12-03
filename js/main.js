import { cvData } from './data.js';

const STRINGS = {
    en: {
        showDetails: 'Show details',
        hideDetails: 'Hide details',
        viewProject: 'View Project Details',
        highlights: 'Key Highlights',
        metrics: { beforeNPS: 'NPS Before', targetNPS: 'NPS Target', mau: 'MAU', dau: 'DAU', feedbackMessages: 'Feedback Messages', pilotUsers: 'Pilot Users', timeline: 'Timeline' },
    },
    de: {
        showDetails: 'Details anzeigen',
        hideDetails: 'Details ausblenden',
        viewProject: 'Projektdetails ansehen',
        highlights: 'Highlights',
        metrics: { beforeNPS: 'NPS vorher', targetNPS: 'NPS-Ziel', mau: 'MAU', dau: 'DAU', feedbackMessages: 'Feedback-Nachrichten', pilotUsers: 'Pilotnutzer', timeline: 'Zeitraum' },
    },
};
const t = STRINGS[document.documentElement.lang] || STRINGS.en;

document.addEventListener('DOMContentLoaded', () => {
    initDynamicYears();
    initTileInteractions();
    initProjectExpands();
    initModal();
    initThemeToggle();
    initCvMenu();
    initScrollAnimations();
    initTimelinePill();
});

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
            const isExpanded = wrap.classList.toggle('is-expanded');
            btn.setAttribute('aria-expanded', isExpanded);
            const textSpan = btn.querySelector('.expand-btn-text');
            if (textSpan) {
                textSpan.textContent = isExpanded ? t.hideDetails : t.showDetails;
            }
        });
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

    body.innerHTML = `
        <h2>${escapeHtml(project.name)}</h2>
        <div style="display: flex; gap: var(--space-3); align-items: center; margin-bottom: var(--space-4);">
            <span class="project-badge">${escapeHtml(project.company)}</span>
            <span class="project-period">${escapeHtml(project.period)}</span>
            <span class="project-status">${escapeHtml(project.status)}</span>
        </div>
        <p>${escapeHtml(project.description)}</p>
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
    if (document.fonts?.ready) {
        document.fonts.ready.then(update);
    }
}
