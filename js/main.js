const state = {
    lang: localStorage.getItem('portfolio_lang') || 'pt',
    data: null
};

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/';
const TECH_ICONS = {
    'Java': 'java/java-original.svg',
    'Java 21': 'java/java-original.svg',
    'Go': 'go/go-original.svg',
    'Python': 'python/python-original.svg',
    'SQL': 'azuresqldatabase/azuresqldatabase-original.svg',
    'JavaScript': 'javascript/javascript-original.svg',
    'TypeScript': 'typescript/typescript-original.svg',
    'Typescript': 'typescript/typescript-original.svg',
    'C/C++': 'cplusplus/cplusplus-original.svg',
    'C++': 'cplusplus/cplusplus-original.svg',
    'C#': 'csharp/csharp-original.svg',
    'Spring Boot': 'spring/spring-original.svg',
    'SpringBoot': 'spring/spring-original.svg',
    'Docker': 'docker/docker-original.svg',
    'Kubernetes': 'kubernetes/kubernetes-original.svg',
    'PostgreSQL': 'postgresql/postgresql-original.svg',
    'TimescaleDB': 'https://cdn.simpleicons.org/timescale',
    'MySQL': 'mysql/mysql-original.svg',
    'Google Cloud': 'googlecloud/googlecloud-original.svg',
    'Google Cloud Platform (GCP)': 'googlecloud/googlecloud-original.svg',
    'Firebase': 'firebase/firebase-original.svg',
    'Redis': 'redis/redis-original.svg',
    'Gin': 'https://cdn.simpleicons.org/gin',
    'JWT': 'https://cdn.simpleicons.org/jsonwebtokens',
    'JWT Authentication': 'https://cdn.simpleicons.org/jsonwebtokens',
    'Stripe': 'https://cdn.simpleicons.org/stripe',
    'Angular': 'angular/angular-original.svg',
    'RxJS': 'rxjs/rxjs-original.svg',
    'Vue': 'vuejs/vuejs-original.svg',
    'Storybook': 'storybook/storybook-original.svg',
    'SCSS': 'sass/sass-original.svg',
    'Flutter': 'flutter/flutter-original.svg',
    'OpenGL': 'opengl/opengl-original.svg',
    'GLSL': 'opengl/opengl-original.svg',
    'Kotlin Coroutines': 'kotlin/kotlin-original.svg',
    'Reactor': 'spring/spring-original.svg',
    'OpenTelemetry': 'opentelemetry/opentelemetry-original.svg',
    'ROS': 'ros/ros-original.svg',
    'CI/CD': 'githubactions/githubactions-original.svg',
    'Unity VR': 'unity/unity-original.svg'
};

function renderTech(list) {
    return (list || []).map(raw => {
        const name = raw.trim();
        const icon = TECH_ICONS[name];
        const src = icon ? (icon.startsWith('http') ? icon : `${DEVICON}${icon}`) : '';
        return `<span class="tech-tag">${src ? `<img src="${src}" alt="" loading="lazy" onerror="this.remove()">` : ''}${name}</span>`;
    }).join('');
}

async function loadData() {
    if (state.data) return state.data;
    const isSubFolder = window.location.pathname.includes('/blog/') || window.location.pathname.endsWith('/blog');
    const dataUrl = isSubFolder ? '../data.json' : 'data.json';
    try {
        const res = await fetch(dataUrl);
        if (!res.ok) throw new Error('Failed to load data.json');
        state.data = await res.json();
        return state.data;
    } catch (err) {
        console.error(err);
        return null;
    }
}

function t(key) {
    const trans = state.data?.translations;
    return trans?.[state.lang]?.[key] || trans?.['pt']?.[key] || key;
}

function getText(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj['en'] || obj['pt'] || '';
}

function setLanguage(newLang) {
    state.lang = newLang;
    localStorage.setItem('portfolio_lang', newLang);
    document.documentElement.lang = newLang;
    applyLanguage();
}

function toggleLanguage() {
    setLanguage(state.lang === 'pt' ? 'en' : 'pt');
}

async function applyLanguage() {
    document.querySelectorAll('[data-tech]').forEach(el => {
        el.innerHTML = renderTech(el.dataset.tech.split(','));
    });

    const data = await loadData();
    if (!data) return;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.textContent = t(key);
    });

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.textContent = t('lang_btn');
    }

    renderCurrentPage();
}

async function renderCurrentPage() {
    const data = await loadData();
    if (!data) return;

    if (document.getElementById('experience-list')) {
        renderExperience(data.experience || []);
    }

    if (document.getElementById('projects-list')) {
        renderProjects(data.projects || []);
    }

    if (document.getElementById('research-list')) {
        renderResearch(data.research || []);
    }

    if (document.getElementById('docs-list')) {
        renderDocsList(data.docs || []);
    }

    if (document.getElementById('single-doc-content')) {
        renderSingleDoc(data.docs || []);
    }

    if (document.getElementById('blog-posts')) {
        renderBlogPosts();
    }
}

function renderExperience(list) {
    const container = document.getElementById('experience-list');
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = '<p>' + t('error') + '</p>';
        return;
    }

    container.innerHTML = list.map(item => {
        const role = getText(item.role);
        const company = getText(item.company);
        const period = getText(item.period);
        const desc = getText(item.description);
        const achievements = (item.achievements || []).map(a => `<li>${getText(a)}</li>`).join('');
        const tech = renderTech(item.tech);

        return `
            <article>
                <img src="${item.logo || 'https://placehold.co/60'}" width="60" height="60" border="2" align="left" hspace="10" alt="${company}">
                <h3>${role} - ${company}</h3>
                <p><strong>${t('period_label')}</strong> ${period}</p>
                <p>${desc}</p>
                ${achievements ? `<h4>${t('achievements_label')}</h4><ul>${achievements}</ul>` : ''}
                ${tech ? `<p><strong>${t('tech_label')}</strong> ${tech}</p>` : ''}
                <br clear="all">
                
            </article>
        `;
    }).join('');
}

function renderProjects(list) {
    const container = document.getElementById('projects-list');
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = '<p>' + t('error') + '</p>';
        return;
    }

    container.innerHTML = list.map(item => {
        const title = getText(item.title);
        const status = item.status?.text || '';
        const shortDesc = getText(item.shortDescription);
        const fullDesc = getText(item.fullDescription);
        const features = (item.features?.[state.lang] || item.features?.['en'] || item.features?.['pt'] || [])
            .map(f => `<li>${f}</li>`).join('');
        const tech = renderTech(item.tech);

        const links = [];
        if (item.githubUrl) links.push(`<a href="${item.githubUrl}" target="_blank">${t('code_link')}</a>`);
        if (item.siteUrl) links.push(`<a href="${item.siteUrl}" target="_blank">${t('site_link')}</a>`);
        if (item.videoUrl) links.push(`<a href="${item.videoUrl}" target="_blank">${t('video_link')}</a>`);

        const yt = item.videoUrl?.match(/(?:youtu\.be\/|v=)([\w-]+)/);
        const video = yt
            ? `<p><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${title}" loading="lazy" frameborder="2" allowfullscreen></iframe></p>`
            : (item.videoUrl ? `<p><video src="${item.videoUrl}" controls preload="metadata" border="2"></video></p>` : '');

        return `
            <article>
                <h3>${title}</h3>
                ${status ? `<p><strong>${t('status_label')}</strong> <span class="status-ok">${status}</span></p>` : ''}
                ${item.image ? `<p><img src="${item.image}" alt="${title}" loading="lazy" decoding="async" border="2"></p>` : ''}
                <p>${fullDesc || shortDesc}</p>
                ${features ? `<h4>${t('features_label')}</h4><ul>${features}</ul>` : ''}
                ${tech ? `<p><strong>${t('tech_label')}</strong> ${tech}</p>` : ''}
                ${video}
                ${links.length > 0 ? `<p>${links.join(' | ')}</p>` : ''}
                
            </article>
        `;
    }).join('');
}

function renderResearch(list) {
    const container = document.getElementById('research-list');
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = `<p>${t('research_empty')}</p>`;
        return;
    }
    container.innerHTML = list.map(item => `
        <article>
            <h3>${getText(item.title)}</h3>
            <p>${getText(item.description)}</p>
            ${item.url ? `<p><a href="${item.url}" target="_blank">${t('read_more')}</a></p>` : ''}
            
        </article>
    `).join('');
}

function renderDocsList(list) {
    const container = document.getElementById('docs-list');
    if (!container) return;

    container.innerHTML = list.map(item => {
        const title = getText(item.title);
        const link = item.url || (item.slug ? `doc.html?slug=${item.slug}` : '#');
        const targetAttr = item.url ? 'target="_blank" rel="noopener noreferrer"' : '';

        return `
            <article>
                <h3>${title}</h3>
                <p><a href="${link}" ${targetAttr}>${t('read_more')}</a></p>
                
            </article>
        `;
    }).join('');
}

function renderSingleDoc(list) {
    const container = document.getElementById('single-doc-content');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    let slug = params.get('slug');
    if (!slug && list.length > 0) {
        slug = list[0].slug;
    }
    const doc = list.find(d => d.slug === slug);

    if (!doc) {
        container.innerHTML = `<p>${t('doc_not_found')}</p><p><a href="docs.html">${t('back_docs')}</a></p>`;
        return;
    }

    const title = getText(doc.title);
    const content = getText(doc.content);

    let htmlContent = '';
    if (typeof marked !== 'undefined' && marked.parse) {
        htmlContent = marked.parse(content);
    } else {
        htmlContent = `<pre style="white-space: pre-wrap; font-family: inherit;">${content}</pre>`;
    }

    container.innerHTML = `
        <article>
            <p><a href="docs.html">${t('back_docs')}</a></p>
            <h2>${title}</h2>
            
            <div>${htmlContent}</div>
        </article>
    `;
}

function formatMarkdown(text) {
    if (!text) return '';
    let html = text.replace(/\r\n/g, '\n');

    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
    html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, txt, url) => {
        const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
    });

    const blocks = html.split(/\n{2,}/);
    return blocks.map(block => {
        block = block.trim();
        if (!block) return '';
        const lines = block.split('\n');

        if (lines.length > 0 && lines.every(l => /^\d+\.\s+/.test(l))) {
            return `<ol>${lines.map(l => `<li>${l.replace(/^\d+\.\s+/, '')}</li>`).join('')}</ol>`;
        }
        if (lines.length > 0 && lines.every(l => /^[-*]\s+/.test(l))) {
            return `<ul>${lines.map(l => `<li>${l.replace(/^[-*]\s+/, '')}</li>`).join('')}</ul>`;
        }

        return `<p>${block.replace(/\n/g, '<br>')}</p>`;
    }).join('');
}

const translationCache = new Map();

async function translateText(text, targetLang) {
    if (!text || targetLang === 'en') return text;
    const cacheKey = `${targetLang}:${text}`;
    if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);

    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
        const res = await fetch(url);
        if (!res.ok) return text;
        const data = await res.json();
        const translated = (data[0] || []).map(item => item[0]).join('') || text;
        translationCache.set(cacheKey, translated);
        return translated;
    } catch {
        return text;
    }
}

async function renderBlogPosts() {
    const container = document.getElementById('blog-posts');
    if (!container) return;

    try {
        const res = await fetch('https://api.github.com/repos/AfonsoPaiva/Portfolio/events', { cache: 'no-store' });
        if (!res.ok) throw new Error('API error');
        const events = await res.json();

        const seen = new Set();
        const posts = [];

        for (const ev of events) {
            if (ev.type === 'DiscussionEvent' && ev.payload?.discussion) {
                const disc = ev.payload.discussion;
                if (!seen.has(disc.id)) {
                    seen.add(disc.id);
                    posts.push(disc);
                }
            }
        }

        if (posts.length === 0) {
            container.innerHTML = `<p>${t('blog_empty')}</p>`;
            return;
        }

        const lang = state.lang;
        const rendered = await Promise.all(posts.map(async post => {
            const title = (lang === 'pt') ? await translateText(post.title, 'pt') : post.title;
            const body = (lang === 'pt') ? await translateText(post.body, 'pt') : post.body;
            const date = new Date(post.created_at).toLocaleDateString(lang === 'pt' ? 'pt-PT' : 'en-GB');

            return `
                <article>
                    <h2>${title}</h2>
                    <p><em>${date}</em></p>
                    <div>${formatMarkdown(body)}</div>
                    
                </article>
            `;
        }));

        container.innerHTML = rendered.join('');

    } catch (err) {
        console.error(err);
        container.innerHTML = `<p>${t('error')}</p>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applyLanguage();
});
