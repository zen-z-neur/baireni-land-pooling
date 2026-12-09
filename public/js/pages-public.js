/* ============================================================================
   Baireni Land Pooling Project - Public Pages Dynamic Controller
   Handles index, about, progress, map, news, documents, gallery, contact
   ============================================================================ */

(function () {
    const pageState = {
        bootstrap: null,
        committees: null,
        progressData: null,
        notices: [],
        documents: [],
        gallery: [],
        noticeFilter: 'all',
        noticeQuery: '',
        docFilter: 'all',
        docQuery: '',
        galleryFilter: 'all',
        lightboxIndex: 0,
        filteredGallery: []
    };

    const esc = (s) => window.API.escapeHtml(s);
    const t = (k, fb) => window.I18N.t(k, fb);
    const field = (obj, base) => window.I18N.field(obj, base);
    const num = (v) => window.I18N.num(v);

    function statusBadgeHtml(status) {
        const s = String(status || 'pending').toLowerCase();
        const map = {
            completed: { cls: 'badge-done', key: 'step.completed' },
            done: { cls: 'badge-done', key: 'step.completed' },
            resolved: { cls: 'badge-done', key: 'status.resolved' },
            active: { cls: 'badge-ongoing', key: 'step.active' },
            ongoing: { cls: 'badge-ongoing', key: 'status.in_progress' },
            in_progress: { cls: 'badge-ongoing', key: 'status.in_progress' },
            pending: { cls: 'badge-pending', key: 'status.pending' },
            upcoming: { cls: 'badge-pending', key: 'step.upcoming' },
            rejected: { cls: 'badge-rejected', key: 'status.rejected' }
        };
        const cfg = map[s] || { cls: 'badge-pending', key: 'status.pending' };
        return `<span class="${cfg.cls}">${esc(t(cfg.key, status))}</span>`;
    }

    function openNoticeModal(notice) {
        let modal = document.getElementById('noticeReaderModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'noticeReaderModal';
            modal.className = 'modal-backdrop';
            modal.innerHTML = `
                <div class="modal-card" role="dialog" aria-modal="true">
                    <div class="modal-header">
                        <div>
                            <div id="noticeModalMeta" style="font-size:12.5px; color:var(--text-light); margin-bottom:4px;"></div>
                            <h3 id="noticeModalTitle"></h3>
                        </div>
                        <button type="button" class="modal-close" id="noticeModalClose" aria-label="Close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" id="noticeModalBody"></div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('open');
            });
            document.getElementById('noticeModalClose').addEventListener('click', () => {
                modal.classList.remove('open');
            });
        }
        const dateStr = window.I18N.getLang() === 'en'
            ? (notice.date_ad || notice.date_bs || notice.published_date || '')
            : (notice.date_bs || notice.date_ad || notice.published_date || '');
        const catStr = field(notice, 'tag') || field(notice, 'category') || notice.category || '';
        document.getElementById('noticeModalMeta').innerHTML =
            `<span class="badge-ongoing" style="margin-right:8px;">${esc(catStr)}</span> <i class="far fa-calendar-alt"></i> ${esc(num(dateStr))}`;
        document.getElementById('noticeModalTitle').textContent = field(notice, 'title');
        const bodyText = field(notice, 'content') || field(notice, 'summary') || '';
        document.getElementById('noticeModalBody').innerHTML =
            `<p style="white-space:pre-line;">${esc(bodyText)}</p>`;
        modal.classList.add('open');
    }

    /* ========================================================================
       1. HOME PAGE (index.html)
       ======================================================================== */
    function renderHome() {
        const b = pageState.bootstrap;
        if (!b) return;

        // Stats
        const statsEl = document.getElementById('homeStatsGrid');
        const stats = b.stats || [];
        if (statsEl && stats.length) {
            statsEl.innerHTML = stats.map(st => {
                const displayVal = field(st, 'value_display');
                const val = displayVal || (st.value_num !== undefined ? num(st.value_num) : num(st.value || ''));
                const icon = st.icon || 'fa-chart-bar';
                const label = field(st, 'label') || field(st, 'title');
                const sub = field(st, 'sublabel') || field(st, 'subtitle') || field(st, 'unit') || '';
                return `
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fas ${esc(icon)}"></i></div>
                        <div class="stat-number">${esc(val)}</div>
                        <div class="stat-label">
                            ${esc(label)}
                            ${sub ? `<span class="stat-sublabel">${esc(num(sub))}</span>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Land Use Bars
        const luEl = document.getElementById('homeLandUseBars');
        const landUse = b.land_use || b.landUse || [];
        const luColors = ['#27ae60', '#2980b9', '#16a085', '#e67e22'];
        const luIcons = ['fa-home', 'fa-road', 'fa-tree', 'fa-hand-holding-usd'];
        if (luEl && landUse.length) {
            luEl.innerHTML = landUse.map((item, idx) => {
                const color = item.color || luColors[idx % luColors.length];
                const icon = item.icon || luIcons[idx % luIcons.length];
                const pct = item.percentage !== undefined ? item.percentage : (item.percent || 0);
                const name = field(item, 'name') || field(item, 'category') || field(item, 'title');
                const ropani = field(item, 'area_ropani') || item.area_ropani || item.ropani || '';
                const sqm = item.area_sqm || item.sqm || '';
                const desc = field(item, 'description') || field(item, 'purpose') || '';
                return `
                    <div class="landuse-bar-item">
                        <div class="landuse-header">
                            <span><i class="fas ${esc(icon)}" style="color:${esc(color)}; margin-right:8px;"></i><strong>${esc(name)}</strong></span>
                            <span style="color:${esc(color)}; font-weight:700;">${esc(num(pct))}% ${ropani ? `(${esc(num(ropani))})` : ''}</span>
                        </div>
                        <div class="landuse-track">
                            <div class="landuse-fill" style="width:${Math.min(100, Number(pct) || 0)}%; background:${esc(color)};"></div>
                        </div>
                        <small style="color:var(--text-light); font-size:13px;">
                            ${esc(desc)} ${sqm ? `(${esc(num(sqm))} ${window.I18N.getLang() === 'ne' ? 'व.मि.' : 'sq.m.'})` : ''}
                        </small>
                    </div>
                `;
            }).join('');
        }

        // Infrastructure Cards
        const infraEl = document.getElementById('homeInfraGrid');
        const infra = b.infrastructure || [];
        const accents = [
            { accent: '#2563eb', bg: '#eff6ff' },
            { accent: '#0284c7', bg: '#f0f9ff' },
            { accent: '#0891b2', bg: '#ecfeff' },
            { accent: '#d97706', bg: '#fffbeb' },
            { accent: '#7c3aed', bg: '#f5f3ff' },
            { accent: '#059669', bg: '#ecfdf5' }
        ];
        if (infraEl && infra.length) {
            infraEl.innerHTML = infra.map((item, idx) => {
                const pal = accents[idx % accents.length];
                const title = field(item, 'title') || field(item, 'name');
                const desc = field(item, 'description');
                const badge = field(item, 'badge') || field(item, 'metric') || field(item, 'quantity');
                const footer = field(item, 'footer') || field(item, 'status_text') || '';
                const icon = item.icon || 'fa-cubes';
                return `
                    <div class="benefit-card" style="--card-accent:${pal.accent}; --icon-bg:${pal.bg}; --icon-color:${pal.accent}; --badge-bg:${pal.bg}; --badge-color:${pal.accent};">
                        <div class="benefit-card-top">
                            <div class="benefit-icon"><i class="fas ${esc(icon)}"></i></div>
                            ${badge ? `<span class="benefit-badge">${esc(num(badge))}</span>` : ''}
                        </div>
                        <h3>${esc(title)}</h3>
                        <p>${esc(desc)}</p>
                        ${footer ? `<div class="benefit-footer"><i class="fas fa-check-circle"></i> <span>${esc(footer)}</span></div>` : ''}
                    </div>
                `;
            }).join('');
        }

        // 14-Step Workflow
        const wfEl = document.getElementById('homeWorkflowGrid');
        const steps = b.workflow_steps || b.workflow || [];
        if (wfEl && steps.length) {
            wfEl.innerHTML = steps.map((st, idx) => {
                const stepNo = st.step_number || st.step_no || (idx + 1);
                const status = String(st.status || 'completed').toLowerCase();
                const statusClass = status === 'completed' ? 'status-completed'
                    : (status === 'active' || status === 'in_progress') ? 'status-active'
                        : 'status-upcoming';
                const pillCls = status === 'completed' ? 'completed'
                    : (status === 'active' || status === 'in_progress') ? 'active' : 'upcoming';
                const pillKey = pillCls === 'completed' ? 'step.completed'
                    : pillCls === 'active' ? 'step.active' : 'step.upcoming';
                return `
                    <div class="step-card ${statusClass}">
                        <span class="step-status-pill ${pillCls}">${esc(t(pillKey))}</span>
                        <div class="step-number">${esc(num(stepNo))}</div>
                        <h4 class="step-title">${esc(field(st, 'title'))}</h4>
                        <p class="step-desc">${esc(field(st, 'description'))}</p>
                    </div>
                `;
            }).join('');
        }

        // Latest Notices
        const newsEl = document.getElementById('homeLatestNews');
        const notices = (b.featuredNotices || b.notices || b.latest_notices || []).slice(0, 3);
        if (newsEl && notices.length) {
            newsEl.innerHTML = notices.map((n, idx) => {
                const dStr = window.I18N.getLang() === 'en'
                    ? (n.date_ad || n.date_bs || n.published_date || '')
                    : (n.date_bs || n.date_ad || n.published_date || '');
                return `
                <article class="news-card">
                    <div class="news-card-header">
                        <span class="news-cat">${esc(field(n, 'tag') || field(n, 'category') || n.category || t('gov.tickerBadge'))}</span>
                        <span class="news-date-pill"><i class="far fa-calendar-alt"></i> ${esc(num(dStr))}</span>
                    </div>
                    <div class="news-content">
                        <h3>${esc(field(n, 'title'))}</h3>
                        <p>${esc(field(n, 'summary') || (field(n, 'content') || '').slice(0, 150))}</p>
                        <div class="news-card-footer">
                            <button type="button" class="btn btn-outline-primary btn-sm home-read-notice" data-idx="${idx}">
                                <i class="fas fa-book-open"></i> ${esc(t('common.readMore'))}
                            </button>
                        </div>
                    </div>
                </article>
            `;
            }).join('');

            newsEl.querySelectorAll('.home-read-notice').forEach(btn => {
                btn.addEventListener('click', () => {
                    const n = notices[Number(btn.dataset.idx)];
                    if (n) openNoticeModal(n);
                });
            });
        }

        // MIT Section toggle from settings
        const mitSec = document.getElementById('homeMitSection');
        if (mitSec && b.settings && b.settings.show_mit_highlight === 'false') {
            mitSec.style.display = 'none';
        }
    }

    /* ========================================================================
       2. ABOUT PAGE (about.html) — Interactive Org Chart + Dynamic Committees
       ======================================================================== */
    function renderCommittees() {
        const container = document.getElementById('committeesContainer');
        if (!container) return;
        const list = pageState.committees || [];
        if (!list.length) {
            container.innerHTML = `<p class="text-center" style="color:var(--text-light);">${esc(t('common.noData'))}</p>`;
            return;
        }

        container.innerHTML = list.map((c, idx) => {
            const slug = c.slug || c.code || `committee-${c.id || idx + 1}`;
            const members = c.members || [];
            const title = field(c, 'name') || field(c, 'title');
            const desc = field(c, 'description') || field(c, 'subtitle');
            const icon = c.icon || 'fa-users-cog';

            const hasContact = members.some(m => m.phone || m.email);
            return `
                <div class="card mb-4 committee-roster-card" id="committee-${esc(slug)}" data-committee-slug="${esc(slug)}" data-committee-id="${esc(c.id || '')}" style="padding:26px;">
                    <div style="display:flex; align-items:center; gap:13px; margin-bottom:16px; border-bottom:2px solid var(--primary-light); padding-bottom:12px;">
                        <div style="width:44px; height:44px; border-radius:10px; background:rgba(26,82,118,0.1); color:var(--primary); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">
                            <i class="fas ${esc(icon)}"></i>
                        </div>
                        <div>
                            <h3 style="margin:0; font-size:19px; color:var(--primary-dark);">${esc(num(idx + 1))}. ${esc(title)}</h3>
                            ${desc ? `<small style="color:var(--text-light); font-size:13px;">${esc(desc)}</small>` : ''}
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="gov-table">
                            <thead>
                                <tr>
                                    <th style="width:65px;">${esc(t('common.sn'))}</th>
                                    <th>${esc(t('common.role'))}</th>
                                    <th>${esc(t('common.nameOrg'))}</th>
                                    ${hasContact ? `<th>${esc(t('common.contact'))}</th>` : ''}
                                    <th>${esc(t('common.responsibility'))}</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${members.map((m, mIdx) => {
                                    const role = field(m, 'role') || field(m, 'position') || field(m, 'designation');
                                    const name = field(m, 'name') || field(m, 'full_name') || field(m, 'office');
                                    const org = field(m, 'organization') || field(m, 'office_name') || '';
                                    const resp = field(m, 'responsibility') || field(m, 'remarks') || '-';
                                    const contactBits = [];
                                    if (m.phone) contactBits.push(`<a href="tel:${esc(m.phone)}" style="color:var(--primary); font-weight:600; display:block;"><i class="fas fa-phone-alt" style="font-size:11px;"></i> ${esc(num(m.phone))}</a>`);
                                    if (m.email) contactBits.push(`<a href="mailto:${esc(m.email)}" style="color:var(--text-light); font-size:12.5px; display:block;"><i class="fas fa-envelope" style="font-size:11px;"></i> ${esc(m.email)}</a>`);
                                    return `
                                        <tr>
                                            <td>${esc(num(mIdx + 1))}</td>
                                            <td><strong>${esc(role)}</strong></td>
                                            <td>
                                                <strong>${esc(name)}</strong>
                                                ${org && org !== name ? `<div style="font-size:12.5px; color:var(--text-light);">${esc(org)}</div>` : ''}
                                            </td>
                                            ${hasContact ? `<td>${contactBits.length ? contactBits.join('') : '-'}</td>` : ''}
                                            <td>${esc(resp)}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }).join('');
    }

    function wireOrgChartClicks() {
        document.querySelectorAll('[data-org-target]').forEach(node => {
            node.addEventListener('click', () => {
                const key = (node.getAttribute('data-org-target') || '').toLowerCase();
                const cards = Array.from(document.querySelectorAll('.committee-roster-card'));
                if (!cards.length) return;

                // Match exact backend slugs ('vyas-tdc', 'project-management', 'users-committee', 'piu-team')
                const slugMap = {
                    tdc: 'vyas-tdc',
                    pmsc: 'project-management',
                    users: 'users-committee',
                    monitoring: 'users-committee',
                    dispute: 'users-committee',
                    piu: 'piu-team'
                };
                const wantedSlug = slugMap[key] || key;
                let target = cards.find(c => (c.dataset.committeeSlug || '').toLowerCase() === wantedSlug)
                    || cards.find(c => (c.dataset.committeeSlug || '').toLowerCase().includes(key));
                if (!target) target = cards[0];
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    target.classList.remove('committee-card-highlight');
                    void target.offsetWidth;
                    target.classList.add('committee-card-highlight');
                }
            });
        });
    }

    /* ========================================================================
       3. PROGRESS PAGE (progress.html)
       ======================================================================== */
    function renderProgress() {
        const data = pageState.progressData;
        if (!data) return;

        const items = data.indicators && data.indicators.length
            ? data.indicators
            : (Array.isArray(data) ? data : (data.items || []));
        const barsEl = document.getElementById('progressBarsGrid');
        if (barsEl && items.length) {
            barsEl.innerHTML = items.map(item => {
                const pct = Number(item.percentage !== undefined ? item.percentage : 0);
                const color = item.color || (pct >= 95 ? '#2ecc71' : pct >= 75 ? '#2980b9' : pct >= 50 ? '#f39c12' : '#8e44ad');
                const title = field(item, 'title');
                const subtitle = field(item, 'subtitle') || field(item, 'contractor') || '';
                const statusText = field(item, 'status') || `${num(pct)}%`;
                return `
                    <div class="progress-item">
                        <div class="progress-label">
                            <span><strong>${esc(title)}</strong> ${subtitle ? `<small style="color:var(--text-light);">(${esc(subtitle)})</small>` : ''}</span>
                            <span style="color:${esc(color)}; font-weight:700; white-space:nowrap;">${esc(num(statusText))}</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width:${Math.min(100, pct)}%; background:${esc(color)};"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    /* ========================================================================
       4. MAP PAGE (map.html)
       ======================================================================== */
    function initMapTabs() {
        const tabs = document.querySelectorAll('.map-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-map-tab');
                tabs.forEach(b => b.classList.remove('active-tab'));
                tab.classList.add('active-tab');
                document.querySelectorAll('.map-view').forEach(v => {
                    v.style.display = v.id === `map-${target}` ? 'block' : 'none';
                });
            });
        });
    }

    function renderMapLandUseTable() {
        const tbody = document.getElementById('mapLandUseBody');
        const b = pageState.bootstrap;
        if (!tbody || !b) return;
        const rows = b.land_use || b.landUse || [];
        if (!rows.length) return;
        const colors = ['#27ae60', '#2980b9', '#16a085', '#e67e22'];
        tbody.innerHTML = rows.map((item, idx) => `
            <tr>
                <td>${esc(num(idx + 1))}</td>
                <td><strong>${esc(field(item, 'name') || field(item, 'category') || field(item, 'title'))}</strong></td>
                <td>${esc(num(item.area_sqm || item.sqm || ''))}</td>
                <td><strong>${esc(num(field(item, 'area_ropani') || item.area_ropani || item.ropani || ''))}</strong></td>
                <td><span style="color:${colors[idx % colors.length]}; font-weight:700;">${esc(num(item.percentage !== undefined ? item.percentage : item.percent))}%</span></td>
                <td>${esc(field(item, 'description') || field(item, 'purpose') || '')}</td>
            </tr>
        `).join('') + `
            <tr style="background:#f4f7fb; font-weight:700; border-top:2px solid var(--primary);">
                <td colspan="2" style="text-align:right;"><strong>${window.I18N.getLang() === 'ne' ? 'कुल जम्मा:' : 'Total:'}</strong></td>
                <td><strong>${esc(num('1,33,582.21'))}</strong></td>
                <td><strong>${esc(num('262-9-0-4'))}</strong></td>
                <td><strong>${esc(num('100.00%'))}</strong></td>
                <td>${window.I18N.getLang() === 'ne' ? 'आयोजनाको कुल स्वीकृत क्षेत्रफल' : 'Total Approved Project Area'}</td>
            </tr>
        `;
    }

    /* ========================================================================
       5. NEWS PAGE (news.html)
       ======================================================================== */
    function renderNotices() {
        const grid = document.getElementById('newsGrid');
        if (!grid) return;

        const q = pageState.noticeQuery.trim().toLowerCase();
        const cat = pageState.noticeFilter;
        const filtered = pageState.notices.filter(n => {
            const nCat = String(n.category || '').toLowerCase();
            if (cat !== 'all' && nCat !== cat.toLowerCase()) return false;
            if (!q) return true;
            const hay = `${n.title_ne || ''} ${n.title_en || ''} ${n.summary_ne || ''} ${n.summary_en || ''} ${n.content_ne || ''} ${n.content_en || ''}`.toLowerCase();
            return hay.includes(q);
        });

        if (!filtered.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-light);">${esc(t('common.noData'))}</div>`;
            return;
        }

        grid.innerHTML = filtered.map(n => {
            const saved = window.API.isBookmarked('notice', n.id);
            const dStr = window.I18N.getLang() === 'en'
                ? (n.date_ad || n.date_bs || n.published_date || '')
                : (n.date_bs || n.date_ad || n.published_date || '');
            return `
                <article class="news-card">
                    <div class="news-card-header">
                        <span class="news-cat">${esc(field(n, 'tag') || field(n, 'category') || n.category || t('gov.tickerBadge'))}</span>
                        <span class="news-date-pill"><i class="far fa-calendar-alt"></i> ${esc(num(dStr))}</span>
                    </div>
                    <div class="news-content">
                        <h3>${esc(field(n, 'title'))}</h3>
                        <p>${esc(field(n, 'summary') || (field(n, 'content') || '').slice(0, 170))}</p>
                        <div class="news-card-footer">
                            <button type="button" class="btn btn-outline-primary btn-sm notice-read-btn" data-id="${esc(n.id)}">
                                <i class="fas fa-book-open"></i> ${esc(t('common.readMore'))}
                            </button>
                            <button type="button" class="btn-bookmark ${saved ? 'saved' : ''}" data-bm-type="notice" data-bm-id="${esc(n.id)}">
                                <i class="${saved ? 'fas' : 'far'} fa-bookmark"></i> ${esc(saved ? t('common.bookmarked') : t('common.bookmark'))}
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        grid.querySelectorAll('.notice-read-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = pageState.notices.find(x => String(x.id) === btn.dataset.id);
                if (item) openNoticeModal(item);
            });
        });

        grid.querySelectorAll('[data-bm-type="notice"]').forEach(btn => {
            btn.addEventListener('click', () => window.API.toggleBookmark('notice', btn.dataset.bmId, btn));
        });
    }

    /* ========================================================================
       6. DOCUMENTS PAGE (documents.html)
       ======================================================================== */
    function renderDocuments() {
        const grid = document.getElementById('documentsGrid');
        if (!grid) return;

        const q = pageState.docQuery.trim().toLowerCase();
        const cat = pageState.docFilter;
        const filtered = pageState.documents.filter(d => {
            const dCat = String(d.category || '').toLowerCase();
            if (cat !== 'all' && dCat !== cat.toLowerCase()) return false;
            if (!q) return true;
            const hay = `${d.title_ne || ''} ${d.title_en || ''} ${d.description_ne || ''} ${d.description_en || ''}`.toLowerCase();
            return hay.includes(q);
        });

        if (!filtered.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-light);">${esc(t('common.noData'))}</div>`;
            return;
        }

        grid.innerHTML = filtered.map(d => {
            const saved = window.API.isBookmarked('document', d.id);
            const url = d.file_url || d.file_path || d.url || '#';
            const hasFile = url && url !== '#';
            const isMit = String(d.title_en || d.title_ne || '').toLowerCase().includes('mit');
            const sizeLabel = d.file_size ? ` (${num(d.file_size)})` : '';
            return `
                <div class="doc-card ${isMit ? 'featured-doc' : ''}">
                    <div class="doc-card-left">
                        <div class="doc-icon" style="${isMit ? 'background:#fef3c7; color:#d97706;' : ''}">
                            <i class="fas ${isMit ? 'fa-university' : 'fa-file-pdf'}"></i>
                        </div>
                        <div class="doc-info">
                            <h4>${esc(field(d, 'title'))}</h4>
                            <p>${esc(field(d, 'description'))}${esc(sizeLabel)}</p>
                            ${(d.published_date_bs || d.published_date) ? `<small style="color:var(--text-light);"><i class="far fa-calendar-alt"></i> ${esc(num(d.published_date_bs || d.published_date))}</small>` : ''}
                        </div>
                    </div>
                    <div class="doc-actions">
                        ${hasFile ? `
                            <a href="${esc(url)}" download class="btn btn-primary btn-sm">
                                <i class="fas fa-download"></i> ${esc(t('common.download'))}
                            </a>
                            <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-primary btn-sm">
                                <i class="fas fa-external-link-alt"></i> ${esc(t('common.view'))}
                            </a>
                        ` : ''}
                        <button type="button" class="btn-bookmark ${saved ? 'saved' : ''}" data-bm-type="document" data-bm-id="${esc(d.id)}">
                            <i class="${saved ? 'fas' : 'far'} fa-bookmark"></i> ${esc(saved ? t('common.bookmarked') : t('common.bookmark'))}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('[data-bm-type="document"]').forEach(btn => {
            btn.addEventListener('click', () => window.API.toggleBookmark('document', btn.dataset.bmId, btn));
        });
    }

    /* ========================================================================
       7. GALLERY PAGE (gallery.html)
       ======================================================================== */
    function renderGallery() {
        const grid = document.getElementById('galleryGrid');
        const countEl = document.getElementById('galleryCount');
        if (!grid) return;

        const cat = pageState.galleryFilter;
        const filtered = pageState.gallery.filter(g => {
            if (cat === 'all') return true;
            return String(g.category || '').toLowerCase() === cat.toLowerCase();
        });
        pageState.filteredGallery = filtered;

        if (countEl) {
            countEl.textContent = `${num(filtered.length)} ${window.I18N.getLang() === 'ne' ? 'तस्बिरहरू' : 'Photos'}`;
        }

        if (!filtered.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-light);">${esc(t('common.noData'))}</div>`;
            return;
        }

        grid.innerHTML = filtered.map((item, idx) => {
            const imgUrl = item.image_url || item.file_path || item.url || '';
            const caption = field(item, 'caption') || field(item, 'title') || '';
            return `
                <div class="photo-tile" data-lb-idx="${idx}">
                    <img src="${esc(imgUrl)}" alt="${esc(caption)}" loading="lazy">
                    <div class="photo-overlay">
                        <span class="photo-overlay-caption">${esc(caption)}</span>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.photo-tile').forEach(tile => {
            tile.addEventListener('click', () => openLightbox(Number(tile.dataset.lbIdx)));
        });
    }

    function openLightbox(index) {
        const lb = document.getElementById('galleryLightbox');
        if (!lb || !pageState.filteredGallery.length) return;
        pageState.lightboxIndex = (index + pageState.filteredGallery.length) % pageState.filteredGallery.length;
        const item = pageState.filteredGallery[pageState.lightboxIndex];
        const imgUrl = item.image_url || item.file_path || item.url || '';
        const caption = field(item, 'caption') || field(item, 'title') || '';
        document.getElementById('lightboxImg').src = imgUrl;
        document.getElementById('lightboxCaption').textContent = caption;
        document.getElementById('lightboxCounter').textContent =
            `${num(pageState.lightboxIndex + 1)} / ${num(pageState.filteredGallery.length)}`;
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        const lb = document.getElementById('galleryLightbox');
        if (lb) lb.classList.remove('open');
        document.body.style.overflow = '';
    }

    function initLightboxControls() {
        const lb = document.getElementById('galleryLightbox');
        if (!lb) return;
        document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
        document.getElementById('lightboxPrev')?.addEventListener('click', () => openLightbox(pageState.lightboxIndex - 1));
        document.getElementById('lightboxNext')?.addEventListener('click', () => openLightbox(pageState.lightboxIndex + 1));
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
        document.addEventListener('keydown', (e) => {
            if (!lb.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') openLightbox(pageState.lightboxIndex - 1);
            if (e.key === 'ArrowRight') openLightbox(pageState.lightboxIndex + 1);
        });
    }

    /* ========================================================================
       8. CONTACT & GRIEVANCE PAGE (contact.html)
       ======================================================================== */
    function initContactPage(user) {
        const form = document.getElementById('grievanceForm');
        const successBox = document.getElementById('grievanceSuccessBox');
        const trackForm = document.getElementById('ticketTrackForm');
        const trackInput = document.getElementById('ticketTrackInput');
        const trackResult = document.getElementById('ticketTrackResult');

        // Pre-fill if logged in
        if (user && form) {
            if (user.full_name || user.name) form.full_name.value = user.full_name || user.name;
            if (user.phone) form.phone.value = user.phone;
            if (user.email) form.email.value = user.email;
            if (user.ward_no) form.ward_no.value = user.ward_no;
            if (user.kitta_no) form.kitta_no.value = user.kitta_no;
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const btn = form.querySelector('button[type="submit"]');
                const origHtml = btn.innerHTML;
                btn.disabled = true;
                btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${esc(t('common.loading'))}`;

                try {
                    const payload = {
                        full_name: form.full_name.value.trim(),
                        phone: form.phone.value.trim(),
                        email: form.email.value.trim(),
                        ward_no: form.ward_no.value.trim(),
                        kitta_no: form.kitta_no.value.trim(),
                        category: form.category.value,
                        subject: form.subject.value.trim(),
                        message: form.message.value.trim()
                    };
                    const res = await window.API.request('/api/grievances', {
                        method: 'POST',
                        body: payload
                    });
                    const g = res.grievance || res;
                    const ticketNo = g.ticket_no || res.ticket_no || '';
                    window.API.toast(
                        window.I18N.getLang() === 'ne'
                            ? `गुनासो सफलतापूर्वक दर्ता भयो! टिकट नं.: ${ticketNo}`
                            : `Grievance submitted! Ticket No: ${ticketNo}`,
                        'success'
                    );

                    if (successBox) {
                        successBox.classList.remove('hidden');
                        successBox.innerHTML = `
                            <i class="fas fa-check-circle" style="font-size:24px; color:var(--success-dark);"></i>
                            <div>
                                <strong>${window.I18N.getLang() === 'ne' ? 'तपाईंको गुनासो / सुझाव सफलतापूर्वक दर्ता भयो!' : 'Your grievance / suggestion has been registered!'}</strong>
                                <p style="margin:6px 0;">
                                    ${window.I18N.getLang() === 'ne' ? 'तपाईंको ट्र्याकिङ टिकट नं.:' : 'Your Tracking Ticket No:'}
                                    <span style="display:inline-block; background:var(--primary); color:#fff; padding:2px 10px; border-radius:6px; font-weight:700; letter-spacing:0.5px;">${esc(ticketNo)}</span>
                                </p>
                                <button type="button" class="btn btn-navy btn-sm" id="quickTrackBtn">
                                    <i class="fas fa-search"></i> ${esc(t('contact.trackerBtn'))}
                                </button>
                            </div>
                        `;
                        document.getElementById('quickTrackBtn')?.addEventListener('click', () => {
                            if (trackInput) {
                                trackInput.value = ticketNo;
                                trackTicket(ticketNo);
                                trackInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }
                        });
                    }
                    form.reset();
                } catch (err) {
                    window.API.toast(err.message, 'error');
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = origHtml;
                }
            });
        }

        async function trackTicket(ticketNo) {
            if (!trackResult || !ticketNo) return;
            trackResult.classList.remove('hidden');
            trackResult.innerHTML = `<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> ${esc(t('common.loading'))}</div>`;
            try {
                const res = await window.API.request(`/api/grievances/track/${encodeURIComponent(ticketNo.trim())}`);
                const g = res.grievance || res;
                const reply = g.admin_reply || g.reply || '';
                trackResult.innerHTML = `
                    <div class="ticket-result-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                            <strong style="font-size:16px; color:var(--primary-dark);">
                                <i class="fas fa-ticket-alt" style="color:var(--secondary-dark);"></i> ${esc(g.ticket_no)}
                            </strong>
                            ${statusBadgeHtml(g.status)}
                        </div>
                        <div style="font-size:14px; color:var(--text-medium); line-height:1.7;">
                            <div><strong>${esc(t('contact.subject').replace(' *', ''))}:</strong> ${esc(g.subject)}</div>
                            <div><strong>${esc(t('contact.category').replace(' *', ''))}:</strong> ${esc(g.category)}</div>
                            ${g.kitta_no ? `<div><strong>${esc(t('contact.kitta'))}:</strong> ${esc(g.kitta_no)}</div>` : ''}
                            <div style="margin-top:6px; padding:10px 12px; background:#fff; border-radius:6px; border:1px solid var(--border);">
                                ${esc(g.message)}
                            </div>
                        </div>
                        <div class="admin-reply-box">
                            <strong style="display:block; color:var(--primary-dark); margin-bottom:4px;">
                                <i class="fas fa-reply"></i> ${esc(t('contact.adminReply'))}
                            </strong>
                            <p style="margin:0; font-size:14px;">
                                ${reply ? esc(reply) : `<em style="color:var(--text-light);">${esc(t('contact.noReplyYet'))}</em>`}
                            </p>
                        </div>
                    </div>
                `;
            } catch (err) {
                trackResult.innerHTML = `
                    <div class="alert alert-danger" style="margin-top:14px;">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span>${esc(err.message)}</span>
                    </div>
                `;
            }
        }

        if (trackForm) {
            trackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (trackInput && trackInput.value.trim()) {
                    trackTicket(trackInput.value.trim());
                }
            });
        }
    }

    /* ========================================================================
       BOOTSTRAP PAGE ROUTER
       ======================================================================== */
    document.addEventListener('DOMContentLoaded', async () => {
        const page = document.body.dataset.page || 'index';
        const { user, bootstrap } = await window.API.renderLayout(page);
        pageState.bootstrap = bootstrap;

        if (page === 'index') {
            renderHome();
            window.I18N.onChange(renderHome);
        }

        if (page === 'about') {
            wireOrgChartClicks();
            try {
                const res = await window.API.request('/api/public/committees');
                pageState.committees = Array.isArray(res) ? res : (res.committees || []);
                renderCommittees();
            } catch (err) {
                console.error(err);
            }
            window.I18N.onChange(renderCommittees);
        }

        if (page === 'progress') {
            try {
                pageState.progressData = await window.API.request('/api/public/progress');
                renderProgress();
            } catch (err) {
                console.error(err);
            }
            window.I18N.onChange(renderProgress);
        }

        if (page === 'map') {
            initMapTabs();
            renderMapLandUseTable();
            window.I18N.onChange(renderMapLandUseTable);
        }

        if (page === 'news') {
            await window.API.loadBookmarks();
            try {
                const res = await window.API.request('/api/public/notices');
                pageState.notices = Array.isArray(res) ? res : (res.notices || []);
                renderNotices();
            } catch (err) {
                console.error(err);
            }
            document.querySelectorAll('#newsFilterPills .filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#newsFilterPills .filter-pill').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    pageState.noticeFilter = btn.dataset.cat || 'all';
                    renderNotices();
                });
            });
            document.getElementById('newsSearchInput')?.addEventListener('input', (e) => {
                pageState.noticeQuery = e.target.value;
                renderNotices();
            });
            window.I18N.onChange(renderNotices);
        }

        if (page === 'documents') {
            await window.API.loadBookmarks();
            try {
                const res = await window.API.request('/api/public/documents');
                pageState.documents = Array.isArray(res) ? res : (res.documents || []);
                renderDocuments();
            } catch (err) {
                console.error(err);
            }
            document.querySelectorAll('#docFilterPills .filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#docFilterPills .filter-pill').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    pageState.docFilter = btn.dataset.cat || 'all';
                    renderDocuments();
                });
            });
            document.getElementById('docSearchInput')?.addEventListener('input', (e) => {
                pageState.docQuery = e.target.value;
                renderDocuments();
            });
            window.I18N.onChange(renderDocuments);
        }

        if (page === 'gallery') {
            initLightboxControls();
            try {
                const res = await window.API.request('/api/public/gallery');
                pageState.gallery = Array.isArray(res) ? res : (res.gallery || res.photos || []);
                renderGallery();
            } catch (err) {
                console.error(err);
            }
            document.querySelectorAll('#galleryFilterPills .filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#galleryFilterPills .filter-pill').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    pageState.galleryFilter = btn.dataset.cat || 'all';
                    renderGallery();
                });
            });
            window.I18N.onChange(renderGallery);
        }

        if (page === 'contact') {
            initContactPage(user);
        }
    });
})();
