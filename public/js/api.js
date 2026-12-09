/* ============================================================================
   Baireni Land Pooling Project - Shared API Client & Official Layout Renderer
   Exposes window.API for all public pages, login.html, portal.html, admin.html
   ============================================================================ */

(function () {
    let cachedUser = undefined;
    let cachedBootstrap = null;
    let bookmarkKeys = new Set();
    let currentActivePage = '';

    function escapeHtml(str) {
        if (str === undefined || str === null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    async function request(url, options = {}) {
        const opts = {
            credentials: 'same-origin',
            ...options
        };
        const headers = { ...(opts.headers || {}) };
        if (opts.body && !(opts.body instanceof FormData) && typeof opts.body === 'object') {
            headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(opts.body);
        }
        opts.headers = headers;

        const res = await fetch(url, opts);
        const contentType = res.headers.get('content-type') || '';
        let data = null;
        if (contentType.includes('application/json')) {
            data = await res.json().catch(() => null);
        } else {
            data = await res.text().catch(() => null);
        }

        if (!res.ok) {
            const msg = (data && (data.error || data.message)) || `Request failed (${res.status})`;
            const err = new Error(msg);
            err.status = res.status;
            err.data = data;
            throw err;
        }
        return data;
    }

    async function getUser(force = false) {
        if (!force && cachedUser !== undefined) return cachedUser;
        try {
            const data = await request('/api/auth/me');
            cachedUser = data ? (data.user !== undefined ? data.user : data) : null;
        } catch (err) {
            cachedUser = null;
        }
        return cachedUser;
    }

    async function logout() {
        try {
            await request('/api/auth/logout', { method: 'POST' });
        } catch (_) {}
        cachedUser = null;
        bookmarkKeys.clear();
        toast(window.I18N.getLang() === 'ne' ? 'सफलतापूर्वक लगआउट भयो।' : 'Signed out successfully.', 'info');
        const path = window.location.pathname;
        if (path.includes('portal.html') || path.includes('admin.html')) {
            window.location.href = '/index.html';
        } else {
            renderHeader(currentActivePage);
        }
    }

    async function getBootstrap(force = false) {
        if (!force && cachedBootstrap) return cachedBootstrap;
        try {
            cachedBootstrap = await request('/api/public/bootstrap');
        } catch (err) {
            console.warn('Bootstrap fetch failed:', err.message);
            cachedBootstrap = null;
        }
        return cachedBootstrap;
    }

    async function loadBookmarks() {
        const user = await getUser();
        bookmarkKeys.clear();
        if (!user) return bookmarkKeys;
        try {
            const data = await request('/api/bookmarks');
            const list = Array.isArray(data) ? data : (data.bookmarks || []);
            list.forEach(b => {
                const type = b.item_type || b.type;
                const id = b.item_id || b.id;
                if (type && id !== undefined) bookmarkKeys.add(`${type}:${id}`);
            });
        } catch (_) {}
        return bookmarkKeys;
    }

    function isBookmarked(itemType, itemId) {
        return bookmarkKeys.has(`${itemType}:${itemId}`);
    }

    async function toggleBookmark(itemType, itemId, btnEl) {
        const user = await getUser();
        if (!user) {
            toast(window.I18N.t('auth.loginRequired'), 'info');
            setTimeout(() => {
                window.location.href = `/login.html?next=${encodeURIComponent(window.location.pathname)}`;
            }, 900);
            return false;
        }

        const key = `${itemType}:${itemId}`;
        const already = bookmarkKeys.has(key);
        try {
            if (already) {
                await request(`/api/bookmarks/${encodeURIComponent(itemType)}/${encodeURIComponent(itemId)}`, {
                    method: 'DELETE'
                });
                bookmarkKeys.delete(key);
                toast(window.I18N.getLang() === 'ne' ? 'बुकमार्क हटाइयो।' : 'Removed from bookmarks.', 'info');
            } else {
                await request('/api/bookmarks', {
                    method: 'POST',
                    body: { item_type: itemType, item_id: Number(itemId) }
                });
                bookmarkKeys.add(key);
                toast(window.I18N.getLang() === 'ne' ? 'तपाईंको पोर्टलमा सुरक्षित गरियो।' : 'Saved to your portal bookmarks.', 'success');
            }
            if (btnEl) updateBookmarkButton(btnEl, !already);
            return !already;
        } catch (err) {
            toast(err.message, 'error');
            return already;
        }
    }

    function updateBookmarkButton(btnEl, saved) {
        if (!btnEl) return;
        btnEl.classList.toggle('saved', saved);
        btnEl.innerHTML = saved
            ? `<i class="fas fa-bookmark"></i> ${window.I18N.t('common.bookmarked')}`
            : `<i class="far fa-bookmark"></i> ${window.I18N.t('common.bookmark')}`;
    }

    function toast(message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const icon = type === 'success' ? 'fa-check-circle'
            : type === 'error' ? 'fa-exclamation-circle'
                : 'fa-info-circle';
        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.innerHTML = `<i class="fas ${icon}"></i><span>${escapeHtml(message)}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateX(20px)';
            el.style.transition = 'all 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 3600);
    }

    function getSetting(settings, key, fallback) {
        if (!settings || !settings[key]) return fallback || '';
        const val = settings[key];
        const lang = window.I18N.getLang();
        if (typeof val === 'object') {
            return val[lang] || val.ne || val.en || fallback || '';
        }
        return String(val || fallback || '');
    }

    function buildTickerText(bootstrap) {
        const I18N = window.I18N;
        if (!bootstrap) return I18N.t('gov.defaultTicker');

        const settings = bootstrap.settings || {};
        const notices = bootstrap.tickerNotices || bootstrap.ticker_notices || (bootstrap.featuredNotices || []).filter(n => n.is_ticker);
        if (notices && notices.length > 0) {
            return notices.map(n => `★ ${escapeHtml(I18N.field(n, 'title'))}`).join(' &nbsp;&nbsp;&nbsp;&nbsp; ');
        }
        const tickerSetting = getSetting(settings, 'notice_ticker', '') || getSetting(settings, 'ticker', '');
        if (tickerSetting) return escapeHtml(tickerSetting);
        return I18N.t('gov.defaultTicker');
    }

    function renderHeader(activePage) {
        const headerEl = document.getElementById('site-header');
        if (!headerEl) return;

        const I18N = window.I18N;
        const lang = I18N.getLang();
        const user = cachedUser;
        const settings = (cachedBootstrap && cachedBootstrap.settings) || {};

        const addressText = getSetting(settings, 'address', '') || getSetting(settings, 'office_address', '') || I18N.t('gov.addressShort');
        const phoneText = I18N.num(getSetting(settings, 'phone', '') || getSetting(settings, 'contact_phone', '') || I18N.t('gov.phoneShort'));
        const emailText = getSetting(settings, 'email', '') || getSetting(settings, 'contact_email', '') || I18N.t('gov.emailShort');

        let authHtml = '';
        if (user) {
            const isAdmin = user.role === 'admin';
            const dest = isAdmin ? '/admin.html' : '/portal.html';
            const label = isAdmin ? I18N.t('auth.admin') : I18N.t('auth.portal');
            const icon = isAdmin ? 'fa-shield-halved' : 'fa-user-circle';
            authHtml = `
                <a href="${dest}" class="top-auth-btn ${isAdmin ? 'admin-pill' : ''}">
                    <i class="fas ${icon}"></i> ${escapeHtml(label)}
                </a>
                <button type="button" class="top-logout-btn" id="globalLogoutBtn">
                    <i class="fas fa-sign-out-alt"></i> ${escapeHtml(I18N.t('auth.logout'))}
                </button>
            `;
        } else {
            authHtml = `
                <a href="/login.html" class="top-auth-btn">
                    <i class="fas fa-sign-in-alt"></i> ${escapeHtml(I18N.t('auth.login'))}
                </a>
            `;
        }

        const navItems = [
            { id: 'index', href: '/index.html', icon: 'fa-home', key: 'nav.home' },
            { id: 'about', href: '/about.html', icon: 'fa-info-circle', key: 'nav.about' },
            { id: 'progress', href: '/progress.html', icon: 'fa-tasks', key: 'nav.progress' },
            { id: 'map', href: '/map.html', icon: 'fa-map-marked-alt', key: 'nav.map' },
            { id: 'news', href: '/news.html', icon: 'fa-newspaper', key: 'nav.news' },
            { id: 'documents', href: '/documents.html', icon: 'fa-file-alt', key: 'nav.documents' },
            { id: 'gallery', href: '/gallery.html', icon: 'fa-images', key: 'nav.gallery' },
            { id: 'contact', href: '/contact.html', icon: 'fa-phone-alt', key: 'nav.contact' }
        ];

        const tickerHtml = buildTickerText(cachedBootstrap);

        headerEl.innerHTML = `
            <div class="gov-national-strip"></div>
            <div class="top-bar">
                <div class="container">
                    <div class="top-bar-left">
                        <span><i class="fas fa-map-marker-alt"></i> ${escapeHtml(addressText)}</span>
                        <a href="tel:+97765560166"><i class="fas fa-phone-alt"></i> ${escapeHtml(phoneText)}</a>
                        <a href="mailto:${escapeHtml(emailText)}"><i class="fas fa-envelope"></i> ${escapeHtml(emailText)}</a>
                    </div>
                    <div class="top-bar-right">
                        <button type="button" class="lang-toggle-btn" id="globalLangToggle" aria-label="Switch Language">
                            <i class="fas fa-globe"></i>
                            <span class="${lang === 'ne' ? 'lang-pill-active' : ''}">नेपाली</span>
                            <span>|</span>
                            <span class="${lang === 'en' ? 'lang-pill-active' : ''}">EN</span>
                        </button>
                        ${authHtml}
                    </div>
                </div>
            </div>

            <header class="main-header">
                <div class="container">
                    <div class="header-content">
                        <a href="/index.html" class="logo-section">
                            <div class="gov-logo-wrap">
                                <img src="/images/nepal-emblem.svg" alt="Government of Nepal Emblem" class="gov-logo">
                            </div>
                            <div class="title-section">
                                <p class="gov-title">${escapeHtml(I18N.t('gov.line1'))}</p>
                                <h1 class="site-title">${escapeHtml(I18N.t('gov.siteTitle'))}</h1>
                                <p class="site-subtitle">${escapeHtml(I18N.t('gov.siteSubtitle'))}</p>
                            </div>
                        </a>
                        <div class="header-emblem">
                            <a href="https://vyasmun.gov.np" target="_blank" rel="noopener noreferrer" class="vyas-logo-badge" title="${escapeHtml(I18N.t('footer.vyasMun'))}">
                                <img src="/images/vyas-municipality-logo.jpg" alt="Vyas Municipality Official Logo" class="vyas-logo-img">
                            </a>
                        </div>
                    </div>
                </div>
            </header>

            <nav class="main-nav" id="mainNav">
                <div class="container">
                    <button class="nav-toggle" id="navToggle" aria-label="Toggle Navigation">
                        <i class="fas fa-bars"></i> <span>${escapeHtml(I18N.t('nav.menu'))}</span>
                    </button>
                    <ul class="nav-menu" id="navMenu">
                        ${navItems.map(item => `
                            <li class="${activePage === item.id ? 'active' : ''}">
                                <a href="${item.href}">
                                    <i class="fas ${item.icon}"></i>
                                    <span>${escapeHtml(I18N.t(item.key))}</span>
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            </nav>

            <div class="notice-ticker">
                <div class="container">
                    <div class="ticker-badge">
                        <i class="fas fa-bullhorn"></i> ${escapeHtml(I18N.t('gov.tickerBadge'))}
                    </div>
                    <div class="ticker-content">
                        <span class="ticker-text">${tickerHtml}</span>
                    </div>
                </div>
            </div>
        `;

        // Bind header events
        const langBtn = document.getElementById('globalLangToggle');
        if (langBtn) langBtn.addEventListener('click', () => I18N.toggle());

        const logoutBtn = document.getElementById('globalLogoutBtn');
        if (logoutBtn) logoutBtn.addEventListener('click', logout);

        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('open');
                const icon = navToggle.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-bars');
                    icon.classList.toggle('fa-times');
                }
            });
        }
    }

    function renderFooter() {
        const footerEl = document.getElementById('site-footer');
        if (!footerEl) return;
        const I18N = window.I18N;
        const settings = (cachedBootstrap && cachedBootstrap.settings) || {};
        const piuphone = I18N.num(getSetting(settings, 'piu_phone', '') || '+977 9856043491, +977 9840245225');
        const piuemail = getSetting(settings, 'piu_email', '') || 'bairenilandpoolingproject@gmail.com';

        footerEl.innerHTML = `
            <footer class="main-footer">
                <div class="container">
                    <div class="footer-grid">
                        <div class="footer-about">
                            <div class="footer-brand">
                                <img src="/images/nepal-emblem.svg" alt="Nepal Emblem">
                                <img src="/images/vyas-municipality-logo.jpg" alt="Vyas Municipality Logo" class="footer-vyas">
                                <h3>${escapeHtml(I18N.t('gov.siteTitle'))}</h3>
                            </div>
                            <p>${escapeHtml(I18N.t('footer.aboutDesc'))}</p>
                        </div>

                        <div class="footer-links">
                            <h4>${escapeHtml(I18N.t('footer.quickLinks'))}</h4>
                            <ul>
                                <li><a href="/about.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.about'))}</a></li>
                                <li><a href="/progress.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.progress'))}</a></li>
                                <li><a href="/map.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.map'))}</a></li>
                                <li><a href="/news.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.news'))}</a></li>
                                <li><a href="/documents.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.documents'))}</a></li>
                                <li><a href="/gallery.html"><i class="fas fa-chevron-right"></i> ${escapeHtml(I18N.t('nav.gallery'))}</a></li>
                            </ul>
                        </div>

                        <div class="footer-links">
                            <h4>${escapeHtml(I18N.t('footer.agencies'))}</h4>
                            <ul>
                                <li><a href="https://vyasmun.gov.np" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> ${escapeHtml(I18N.t('footer.vyasMun'))}</a></li>
                                <li><a href="https://moud.gov.np" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> ${escapeHtml(I18N.t('footer.moud'))}</a></li>
                                <li><a href="https://tdf.org.np" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> ${escapeHtml(I18N.t('footer.tdf'))}</a></li>
                                <li><a href="https://nset.org.np" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> ${escapeHtml(I18N.t('footer.nset'))}</a></li>
                            </ul>
                        </div>

                        <div class="footer-contact">
                            <h4>${escapeHtml(I18N.t('footer.contactTitle'))}</h4>
                            <div class="contact-item"><i class="fas fa-map-marker-alt"></i><span>${escapeHtml(I18N.t('gov.addressShort'))}</span></div>
                            <div class="contact-item"><i class="fas fa-building"></i><span>${escapeHtml(I18N.t('footer.piuOffice'))}</span></div>
                            <div class="contact-item"><i class="fas fa-phone-alt"></i><span>${escapeHtml(piuphone)}</span></div>
                            <div class="contact-item"><i class="fas fa-envelope"></i><span>${escapeHtml(piuemail)}</span></div>
                        </div>
                    </div>

                    <div class="footer-bottom">
                        <p>${escapeHtml(I18N.t('footer.copyright'))}</p>
                        <p>${escapeHtml(I18N.t('footer.credit'))}</p>
                    </div>
                </div>
            </footer>
        `;
    }

    function ensureBackToTop() {
        if (document.getElementById('globalBackToTop')) return;
        const btn = document.createElement('button');
        btn.id = 'globalBackToTop';
        btn.className = 'back-to-top';
        btn.innerHTML = '<i class="fas fa-chevron-up"></i>';
        btn.setAttribute('aria-label', 'Back to Top');
        document.body.appendChild(btn);

        window.addEventListener('scroll', () => {
            btn.classList.toggle('visible', window.scrollY > 360);
            const nav = document.getElementById('mainNav');
            if (nav) nav.classList.toggle('scrolled', window.scrollY > 120);
        });

        btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    async function renderLayout(activePage) {
        currentActivePage = activePage || '';
        // Render immediate shell before network completes
        renderHeader(currentActivePage);
        renderFooter();
        ensureBackToTop();

        // Fetch auth state + bootstrap in parallel
        await Promise.all([getUser(true), getBootstrap()]);
        renderHeader(currentActivePage);
        renderFooter();
        if (window.I18N) window.I18N.applyDom(document);
        return { user: cachedUser, bootstrap: cachedBootstrap };
    }

    // Re-render header & footer whenever language toggles
    if (window.I18N) {
        window.I18N.onChange(() => {
            renderHeader(currentActivePage);
            renderFooter();
        });
    }

    window.API = {
        request,
        getUser,
        logout,
        getBootstrap,
        loadBookmarks,
        isBookmarked,
        toggleBookmark,
        updateBookmarkButton,
        renderLayout,
        toast,
        escapeHtml
    };
})();
