const state = { lang: localStorage.getItem('portfolio_lang') || 'pt', data: null };
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/';
const SIMPLE = 'https://cdn.simpleicons.org/';
const TECH_ICONS = {
    'Java': 'java', 'Java 21': 'java', 'Go': 'go', 'Python': 'python', 'SQL': 'azuresqldatabase',
    'JavaScript': 'javascript', 'TypeScript': 'typescript', 'Typescript': 'typescript', 'C/C++': 'cplusplus',
    'C++': 'cplusplus', 'C#': 'csharp', 'Spring Boot': 'spring', 'SpringBoot': 'spring', 'Reactor': 'spring',
    'Docker': 'docker', 'Kubernetes': 'kubernetes', 'PostgreSQL': 'postgresql', 'MySQL': 'mysql',
    'Google Cloud': 'googlecloud', 'Google Cloud Platform (GCP)': 'googlecloud', 'Firebase': 'firebase',
    'Redis': 'redis', 'Angular': 'angular', 'RxJS': 'rxjs', 'Vue': 'vuejs', 'Storybook': 'storybook',
    'SCSS': 'sass', 'Flutter': 'flutter', 'OpenGL': 'opengl', 'GLSL': 'opengl', 'Kotlin Coroutines': 'kotlin',
    'OpenTelemetry': 'opentelemetry', 'ROS': 'ros', 'CI/CD': 'githubactions', 'Unity VR': 'unity',
    'TimescaleDB': SIMPLE + 'timescale', 'Gin': SIMPLE + 'gin', 'Stripe': SIMPLE + 'stripe',
    'JWT': SIMPLE + 'jsonwebtokens', 'JWT Authentication': SIMPLE + 'jsonwebtokens'
};

function renderTech(list) {
    return (list || []).map(raw => {
        const name = raw.trim(), icon = TECH_ICONS[name];
        const src = icon ? (icon.startsWith('http') ? icon : `${DEVICON}${icon}/${icon}-original.svg`) : '';
        return `<span class="tech-tag">${src ? `<img src="${src}" alt="" loading="lazy" onerror="this.remove()">` : ''}${name}</span>`;
    }).join('');
}

async function loadData() {
    if (state.data) return state.data;
    const url = location.pathname.includes('/blog') ? '../data.json' : 'data.json';
    return state.data = await fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
}

const t = k => state.data?.translations?.[state.lang]?.[k] || state.data?.translations?.pt?.[k] || k;
const getText = o => !o ? '' : (typeof o === 'string' ? o : (o[state.lang] || o.en || o.pt || ''));

function toggleLanguage() {
    state.lang = state.lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem('portfolio_lang', state.lang);
    document.documentElement.lang = state.lang;
    applyLanguage();
}

async function applyLanguage() {
    document.querySelectorAll('[data-tech]').forEach(el => el.innerHTML = renderTech(el.dataset.tech.split(',')));
    const data = await loadData();
    if (!data) return;
    document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    const btn = document.getElementById('lang-toggle');
    if (btn) btn.textContent = t('lang_btn');
    renderExperience(data.experience || []);
    renderProjects(data.projects || []);
    renderResearch(data.research || []);
    renderDocsList(data.docs || []);
    renderSingleDoc(data.docs || []);
    renderBlogPosts();
}

function renderExperience(list) {
    const el = document.getElementById('experience-list');
    if (!el) return;
    el.innerHTML = !list.length ? `<article><p>${t('error')}</p></article>` : list.map(item => {
        const achievements = (item.achievements || []).map(a => `<li>${getText(a)}</li>`).join('');
        const tech = renderTech(item.tech);
        return `<article>
            <h3>${getText(item.role)} - ${getText(item.company)}</h3>
            <img src="${item.logo || 'https://placehold.co/60'}" width="60" height="60" align="left" hspace="10" vspace="4" alt="${getText(item.company)}">
            <p><strong>${t('period_label')}</strong> ${getText(item.period)}</p>
            <p>${getText(item.description)}</p><br clear="all">
            ${achievements ? `<h4>${t('achievements_label')}</h4><ul>${achievements}</ul>` : ''}
            ${tech ? `<p><strong>${t('tech_label')}</strong> ${tech}</p>` : ''}
        </article>`;
    }).join('');
}

function renderProjects(list) {
    const el = document.getElementById('projects-list');
    if (!el) return;
    el.innerHTML = !list.length ? `<article><p>${t('error')}</p></article>` : list.map(item => {
        const title = getText(item.title), status = item.status?.text || '';
        const features = (item.features?.[state.lang] || item.features?.en || item.features?.pt || []).map(f => `<li>${f}</li>`).join('');
        const tech = renderTech(item.tech), links = [];
        if (item.githubUrl) links.push(`<a href="${item.githubUrl}" target="_blank">[${t('code_link')}]</a>`);
        if (item.siteUrl) links.push(`<a href="${item.siteUrl}" target="_blank">[${t('site_link')}]</a>`);
        if (item.videoUrl) links.push(`<a href="${item.videoUrl}" target="_blank">[${t('video_link')}]</a>`);
        const yt = item.videoUrl?.match(/(?:youtu\.be\/|v=)([\w-]+)/);
        const video = yt ? `<p><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${title}" loading="lazy" allowfullscreen></iframe></p>`
            : (item.videoUrl ? `<p><video src="${item.videoUrl}" controls preload="metadata"></video></p>` : '');
        return `<article>
            <h3>${title}</h3>
            ${status ? `<p><strong>${t('status_label')}</strong> <span class="status-ok">[${status}]</span></p>` : ''}
            ${item.image ? `<p><img src="${item.image}" alt="${title}" loading="lazy" decoding="async"></p>` : ''}
            <p>${getText(item.fullDescription) || getText(item.shortDescription)}</p>
            ${features ? `<h4>${t('features_label')}</h4><ul>${features}</ul>` : ''}
            ${tech ? `<p><strong>${t('tech_label')}</strong> ${tech}</p>` : ''}
            ${video}${links.length ? `<hr><p>${links.join(' ')}</p>` : ''}
        </article>`;
    }).join('');
}

function renderResearch(list) {
    const el = document.getElementById('research-list');
    if (!el) return;
    el.innerHTML = !list.length ? `<article><p>${t('research_empty')}</p></article>` : list.map(item => `<article>
        <h3>${getText(item.title)}</h3><p>${getText(item.description)}</p>
        ${item.url ? `<p><a href="${item.url}" target="_blank">[${t('read_more')}]</a></p>` : ''}
    </article>`).join('');
}

function renderDocsList(list) {
    const el = document.getElementById('docs-list');
    if (!el) return;
    el.innerHTML = list.map(item => `<article>
        <h3>${getText(item.title)}</h3>
        <p><a href="${item.url || (item.slug ? `doc.html?slug=${item.slug}` : '#')}" ${item.url ? 'target="_blank" rel="noopener noreferrer"' : ''}>[${t('read_more')}]</a></p>
    </article>`).join('');
}

function renderSingleDoc(list) {
    const el = document.getElementById('single-doc-content');
    if (!el) return;
    const slug = new URLSearchParams(location.search).get('slug') || list[0]?.slug;
    const doc = list.find(d => d.slug === slug);
    if (!doc) {
        el.innerHTML = `<article><p>${t('doc_not_found')}</p><p><a href="docs.html">[${t('back_docs')}]</a></p></article>`;
        return;
    }
    const content = getText(doc.content);
    const html = (typeof marked !== 'undefined' && marked.parse) ? marked.parse(content) : `<pre>${content}</pre>`;
    el.innerHTML = `<article><p><a href="docs.html">[${t('back_docs')}]</a></p><h2>${getText(doc.title)}</h2><hr><div>${html}</div></article>`;
}

function formatMarkdown(text) {
    if (!text) return '';
    return text.replace(/\r\n/g, '\n')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
        .replace(/_([^_]+)_/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, txt, url) => `<a href="${/^https?:\/\//i.test(url) ? url : 'https://' + url}" target="_blank" rel="noopener noreferrer">${txt}</a>`)
        .split(/\n{2,}/).map(b => {
            b = b.trim();
            if (!b) return '';
            const lines = b.split('\n');
            if (lines.every(l => /^\d+\.\s+/.test(l))) return `<ol>${lines.map(l => `<li>${l.replace(/^\d+\.\s+/, '')}</li>`).join('')}</ol>`;
            if (lines.every(l => /^[-*]\s+/.test(l))) return `<ul>${lines.map(l => `<li>${l.replace(/^[-*]\s+/, '')}</li>`).join('')}</ul>`;
            return `<p>${b.replace(/\n/g, '<br>')}</p>`;
        }).join('');
}

const translationCache = new Map();
async function translateText(text, targetLang) {
    if (!text || targetLang === 'en') return text;
    const key = `${targetLang}:${text}`;
    if (translationCache.has(key)) return translationCache.get(key);
    try {
        const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`);
        const data = res.ok ? await res.json() : null;
        const out = (data?.[0] || []).map(i => i[0]).join('') || text;
        translationCache.set(key, out);
        return out;
    } catch { return text; }
}

async function renderBlogPosts() {
    const el = document.getElementById('blog-posts');
    if (!el) return;
    try {
        const res = await fetch('https://api.github.com/repos/AfonsoPaiva/Portfolio/events', { cache: 'no-store' });
        if (!res.ok) throw new Error();
        const seen = new Set(), posts = [];
        for (const ev of await res.json()) {
            const d = ev.type === 'DiscussionEvent' && ev.payload?.discussion;
            if (d && !seen.has(d.id)) { seen.add(d.id); posts.push(d); }
        }
        if (!posts.length) { el.innerHTML = `<article><p>${t('blog_empty')}</p></article>`; return; }
        const rendered = await Promise.all(posts.map(async p => {
            const title = state.lang === 'pt' ? await translateText(p.title, 'pt') : p.title;
            const body = state.lang === 'pt' ? await translateText(p.body, 'pt') : p.body;
            const date = new Date(p.created_at).toLocaleDateString(state.lang === 'pt' ? 'pt-PT' : 'en-GB');
            return `<article><h2>${title}</h2><p><em>${date}</em></p><hr><div>${formatMarkdown(body)}</div></article>`;
        }));
        el.innerHTML = rendered.join('');
    } catch { el.innerHTML = `<article><p>${t('error')}</p></article>`; }
}

function initHeaderLogo() {
    const header = document.querySelector('header');
    if (!header || header.querySelector('.header-logo')) return;
    const cv = document.createElement('canvas');
    cv.className = 'header-logo';
    cv.width = cv.height = 68;
    header.prepend(cv);
    const ctx = cv.getContext('2d'), N = 17, S = 68 / N;
    const imgs = [
        'https://thumb.wikimedia.org/wikipedia/en/thumb/3/30/Java_programming_language_logo.svg/960px-Java_programming_language_logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Tux.svg/1280px-Tux.svg.png?utm_source=pt.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
        `${DEVICON}azuresqldatabase/azuresqldatabase-original.svg`,
        `${DEVICON}go/go-original.svg`,
        `${DEVICON}spring/spring-original.svg`,
        `${DEVICON}docker/docker-original.svg`
    ].map(src => {
        const c = document.createElement('canvas'), i = new Image();
        c.width = c.height = 68;
        i.onload = () => {
            const w = i.naturalWidth || 68, h = i.naturalHeight || 68, sc = Math.min(60 / w, 60 / h);
            c.getContext('2d').drawImage(i, (68 - w * sc) / 2, (68 - h * sc) / 2, w * sc, h * sc);
            c.ready = true;
        };
        i.src = src;
        return c;
    });
    const cells = Array.from({ length: N * N }, (_, i) => ({
        c: i % N, r: (i / N) | 0, d: ((i / N | 0) / N) * 0.45 + Math.random() * 0.35,
        vx: (Math.random() - 0.3) * 30, vy: (Math.random() - 0.6) * 30
    }));
    const draw = (c, k, lp, out) => {
        if (!c.ready) return;
        ctx.globalAlpha = out ? 1 - lp : lp;
        if (!k) ctx.drawImage(c, 0, 0);
        else ctx.drawImage(c, k.c * S, k.r * S, S, S, k.c * S + (out ? k.vx * lp : 0), k.r * S + (out ? k.vy * lp : 0), S, S);
    };
    const t0 = performance.now();
    (function loop(now) {
        const step = ((now - t0) / 3500) % imgs.length, idx = step | 0, nxt = (idx + 1) % imgs.length;
        const p = Math.max(0, ((step % 1) * 3.5 - 1.9) / 1.4);
        ctx.clearRect(0, 0, 68, 68);
        if (!p) draw(imgs[idx], null, 0, true);
        else for (const k of cells) {
            const lp = Math.min(1, Math.max(0, (p - k.d) / 0.35));
            if (lp > 0) draw(imgs[nxt], k, lp, false);
            if (lp < 1) draw(imgs[idx], k, lp, true);
        }
        requestAnimationFrame(loop);
    })(t0);
}

document.addEventListener('DOMContentLoaded', () => { initHeaderLogo(); applyLanguage(); });
