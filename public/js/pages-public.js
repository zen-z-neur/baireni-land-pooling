/* ============================================================================
   Baireni Land Pooling Project - Public Pages Dynamic Controller
   Handles index, about, progress, map, news, documents, gallery, contact
   ============================================================================ */

(function () {
    const pageState = {
        bootstrap: null,
        committees: null,
        expandedCommittees: new Set(),
        activeCommitteeModal: null,
        progressData: null,
        notices: [],
        discussionSummary: {},
        activeNoticeModal: null,
        activeDiscussion: null,
        openReplyParentId: null,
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

    const CLIENT_ID_KEY = 'baireni_client_id';
    const GUEST_NAME_KEY = 'baireni_guest_name';
    const GUEST_CAT_KEY = 'baireni_guest_category';
    const ALLOWED_CATEGORIES = ['landowner', 'janapratinidhi', 'sthaniya', 'technical', 'other'];

    const esc = (s) => window.API.escapeHtml(s);
    const t = (k, fb) => window.I18N.t(k, fb);
    const field = (obj, base) => window.I18N.field(obj, base);
    const num = (v) => window.I18N.num(v);

    function getClientId() {
        try {
            let cid = localStorage.getItem(CLIENT_ID_KEY);
            if (!cid) {
                cid = (window.crypto && typeof window.crypto.randomUUID === 'function')
                    ? window.crypto.randomUUID()
                    : `cid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
                localStorage.setItem(CLIENT_ID_KEY, cid);
            }
            return cid;
        } catch (_) {
            return 'guest-ephemeral';
        }
    }

    function discussionRequest(url, options = {}) {
        const headers = {
            'x-client-id': getClientId(),
            ...(options.headers || {})
        };
        return window.API.request(url, { ...options, headers });
    }

    function getNoticeSummary(noticeId) {
        const s = pageState.discussionSummary[String(noticeId)];
        return s ? {
            likes: Number(s.likes) || 0,
            comments: Number(s.comments) || 0,
            shares: Number(s.shares) || 0,
            likedByMe: Boolean(s.likedByMe)
        } : { likes: 0, comments: 0, shares: 0, likedByMe: false };
    }

    function setNoticeSummary(noticeId, patch) {
        const key = String(noticeId);
        const cur = getNoticeSummary(key);
        pageState.discussionSummary[key] = { ...cur, ...patch };
    }

    function designationLabel(cat) {
        if (!cat) return '';
        const c = String(cat).toLowerCase();
        if (c === 'admin') return window.I18N.getLang() === 'en' ? 'Admin' : 'प्रशासक';
        if (ALLOWED_CATEGORIES.includes(c)) return t(`auth.cat.${c}`, c);
        return '';
    }

    function designationBadgeHtml(cat) {
        const label = designationLabel(cat);
        if (!label) return '';
        const cls = String(cat).toLowerCase().replace(/[^a-z0-9_-]/g, '');
        return `<span class="designation-badge cat-${esc(cls)}">${esc(label)}</span>`;
    }

    function categorySelectOptionsHtml(selectedVal = '') {
        return `<option value="">${esc(t('news.guestCategoryOptional'))}</option>` +
            ALLOWED_CATEGORIES.map(c =>
                `<option value="${c}" ${selectedVal === c ? 'selected' : ''}>${esc(t(`auth.cat.${c}`))}</option>`
            ).join('');
    }

    function formatCommentTime(raw) {
        if (!raw) return '';
        const normalized = String(raw).includes('T') ? String(raw) : String(raw).replace(' ', 'T') + 'Z';
        const dt = new Date(normalized);
        if (Number.isNaN(dt.getTime())) return num(raw);
        const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
        if (diffSec < 60) return t('news.justNow');
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${num(diffMin)} ${t('news.minutesAgo')}`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${num(diffHr)} ${t('news.hoursAgo')}`;
        const diffDay = Math.floor(diffHr / 24);
        if (diffDay < 14) return `${num(diffDay)} ${t('news.daysAgo')}`;
        const locale = window.I18N.getLang() === 'en' ? 'en-US' : 'ne-NP';
        try {
            return num(dt.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' }));
        } catch (_) {
            return num(dt.toISOString().slice(0, 10));
        }
    }

    function buildNoticeShareUrl(noticeId) {
        return `${window.location.origin}/news.html?notice=${encodeURIComponent(noticeId)}`;
    }

    function buildShareMenuHtml(noticeId, openDown = false) {
        const nativeItem = (typeof navigator !== 'undefined' && typeof navigator.share === 'function')
            ? `<button type="button" class="share-option-btn" data-share-platform="native" data-notice-id="${esc(noticeId)}">
                   <i class="fas fa-share-nodes"></i> <span>${esc(t('news.shareNative'))}</span>
               </button>`
            : '';
        return `
            <div class="share-dropdown-menu ${openDown ? 'open-down' : ''}" role="menu">
                <div class="share-dropdown-title">${esc(t('news.shareVia'))}</div>
                <button type="button" class="share-option-btn" data-share-platform="link" data-notice-id="${esc(noticeId)}">
                    <i class="fas fa-link"></i> <span>${esc(t('news.copyLink'))}</span>
                </button>
                <button type="button" class="share-option-btn" data-share-platform="whatsapp" data-notice-id="${esc(noticeId)}">
                    <i class="fab fa-whatsapp"></i> <span>${esc(t('news.shareWhatsapp'))}</span>
                </button>
                <button type="button" class="share-option-btn" data-share-platform="facebook" data-notice-id="${esc(noticeId)}">
                    <i class="fab fa-facebook"></i> <span>${esc(t('news.shareFacebook'))}</span>
                </button>
                <button type="button" class="share-option-btn" data-share-platform="twitter" data-notice-id="${esc(noticeId)}">
                    <i class="fab fa-x-twitter"></i> <span>${esc(t('news.shareTwitter'))}</span>
                </button>
                ${nativeItem}
            </div>
        `;
    }

    function closeAllShareMenus(exceptEl = null) {
        document.querySelectorAll('.share-dropdown-menu.open').forEach(menu => {
            if (menu !== exceptEl) menu.classList.remove('open');
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.share-dropdown-wrap')) {
            closeAllShareMenus();
        }
    });

    async function copyTextToClipboard(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (_) {}
        }
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) {}
        ta.remove();
        return ok;
    }

    function findNoticeById(noticeId) {
        const idStr = String(noticeId);
        const fromList = pageState.notices.find(x => String(x.id) === idStr);
        if (fromList) return fromList;
        if (pageState.activeNoticeModal && String(pageState.activeNoticeModal.id) === idStr) {
            return pageState.activeNoticeModal;
        }
        const featured = (pageState.bootstrap && (pageState.bootstrap.featuredNotices || pageState.bootstrap.notices)) || [];
        return featured.find(x => String(x.id) === idStr) || null;
    }

    function syncNoticeEngagementUi(noticeId) {
        const idStr = String(noticeId);
        const s = getNoticeSummary(idStr);

        document.querySelectorAll(`.news-like-btn[data-notice-id="${CSS.escape(idStr)}"]`).forEach(btn => {
            btn.classList.toggle('liked', s.likedByMe);
            btn.innerHTML = `<i class="${s.likedByMe ? 'fas' : 'far'} fa-heart"></i> <span>${esc(s.likedByMe ? t('news.liked') : t('news.like'))}</span> <span class="engage-count">${esc(num(s.likes))}</span>`;
        });
        document.querySelectorAll(`.news-comment-btn[data-notice-id="${CSS.escape(idStr)}"] .engage-count`).forEach(el => {
            el.textContent = num(s.comments);
        });
        document.querySelectorAll(`.news-share-toggle[data-notice-id="${CSS.escape(idStr)}"] .engage-count`).forEach(el => {
            el.textContent = num(s.shares);
        });
        const modalCount = document.getElementById('modalDiscussionCount');
        if (modalCount && pageState.activeNoticeModal && String(pageState.activeNoticeModal.id) === idStr) {
            modalCount.textContent = num(s.comments);
        }
    }

    async function handleToggleNoticeLike(noticeId) {
        try {
            const res = await discussionRequest(`/api/discussions/${encodeURIComponent(noticeId)}/like`, {
                method: 'POST'
            });
            if (res && res.ok) {
                setNoticeSummary(noticeId, { likes: res.likes, likedByMe: Boolean(res.liked) });
                if (pageState.activeDiscussion && String(pageState.activeDiscussion.noticeId) === String(noticeId)) {
                    pageState.activeDiscussion.likes = res.likes;
                    pageState.activeDiscussion.likedByMe = Boolean(res.liked);
                }
                syncNoticeEngagementUi(noticeId);
            }
        } catch (err) {
            window.API.toast(err.message || 'Failed to update like.', 'error');
        }
    }

    async function handleShareNotice(noticeId, platform) {
        closeAllShareMenus();
        const notice = findNoticeById(noticeId);
        const title = notice ? field(notice, 'title') : t('gov.siteTitle');
        const url = buildNoticeShareUrl(noticeId);

        if (platform === 'link') {
            await copyTextToClipboard(url);
            window.API.toast(t('news.copied'), 'success');
        } else if (platform === 'whatsapp') {
            window.open(`https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`, '_blank', 'noopener,noreferrer');
        } else if (platform === 'facebook') {
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
        } else if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
        } else if (platform === 'native' && typeof navigator.share === 'function') {
            try {
                await navigator.share({ title, url });
            } catch (_) {
                return;
            }
        }

        try {
            const res = await discussionRequest(`/api/discussions/${encodeURIComponent(noticeId)}/share`, {
                method: 'POST',
                body: { platform }
            });
            if (res && res.ok) {
                setNoticeSummary(noticeId, { shares: res.shares });
                if (pageState.activeDiscussion && String(pageState.activeDiscussion.noticeId) === String(noticeId)) {
                    pageState.activeDiscussion.shares = res.shares;
                }
                syncNoticeEngagementUi(noticeId);
            }
        } catch (err) {
            console.warn('Share tracking failed:', err.message);
        }
    }

    function wireShareAndEngageHandlers(container) {
        if (!container) return;
        container.querySelectorAll('.news-like-btn').forEach(btn => {
            btn.addEventListener('click', () => handleToggleNoticeLike(btn.dataset.noticeId));
        });
        container.querySelectorAll('.news-share-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const menu = btn.parentElement.querySelector('.share-dropdown-menu');
                if (!menu) return;
                const willOpen = !menu.classList.contains('open');
                closeAllShareMenus(willOpen ? menu : null);
                menu.classList.toggle('open', willOpen);
            });
        });
        container.querySelectorAll('.share-option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                handleShareNotice(btn.dataset.noticeId, btn.dataset.sharePlatform);
            });
        });
    }

    async function loadDiscussionSummary(notices) {
        if (!Array.isArray(notices) || !notices.length) return;
        const ids = notices.map(n => n.id).filter(id => id !== undefined && id !== null);
        if (!ids.length) return;
        try {
            const res = await discussionRequest(`/api/discussions/summary?ids=${encodeURIComponent(ids.join(','))}`);
            if (res && res.ok && res.summary) {
                Object.entries(res.summary).forEach(([id, info]) => {
                    setNoticeSummary(id, info);
                    syncNoticeEngagementUi(id);
                });
            }
        } catch (err) {
            console.warn('Failed to load discussion summary:', err.message);
        }
    }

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

    function closeNoticeModal() {
        const modal = document.getElementById('noticeReaderModal');
        if (modal) modal.classList.remove('open');
        closeAllShareMenus();
        pageState.activeNoticeModal = null;
        pageState.activeDiscussion = null;
        pageState.openReplyParentId = null;
        try {
            const urlObj = new URL(window.location.href);
            if (urlObj.searchParams.has('notice')) {
                urlObj.searchParams.delete('notice');
                const cleanUrl = urlObj.pathname + (urlObj.searchParams.toString() ? `?${urlObj.searchParams.toString()}` : '') + urlObj.hash;
                history.replaceState(history.state, '', cleanUrl);
                currentRenderedSearch = urlObj.search;
            }
        } catch (_) {}
    }

    function renderModalCommentsList() {
        const listEl = document.getElementById('modalCommentList');
        const countEl = document.getElementById('modalDiscussionCount');
        if (!listEl) return;

        const data = pageState.activeDiscussion;
        if (!data) {
            listEl.innerHTML = `<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> ${esc(t('news.loadingComments'))}</div>`;
            return;
        }

        const comments = Array.isArray(data.comments) ? data.comments : [];
        if (countEl) countEl.textContent = num(data.totalComments !== undefined ? data.totalComments : comments.length);

        if (!comments.length) {
            listEl.innerHTML = `
                <div class="discussion-empty">
                    <i class="far fa-comment-dots"></i>
                    <div>${esc(t('news.noComments'))}</div>
                </div>
            `;
            return;
        }

        const user = window.API.getCachedUser ? window.API.getCachedUser() : null;
        let savedGuestName = '';
        let savedGuestCat = '';
        try {
            savedGuestName = localStorage.getItem(GUEST_NAME_KEY) || '';
            savedGuestCat = localStorage.getItem(GUEST_CAT_KEY) || '';
        } catch (_) {}

        const renderReplyItem = (r) => {
            const initial = (r.author_name || '?').trim().charAt(0).toUpperCase() || '?';
            return `
                <div class="reply-item" data-comment-id="${esc(r.id)}">
                    <div class="comment-avatar">${esc(initial)}</div>
                    <div class="comment-main">
                        <div class="comment-meta">
                            <span class="comment-author">${esc(r.author_name)}</span>
                            ${designationBadgeHtml(r.author_category)}
                            <span class="comment-time">${esc(formatCommentTime(r.created_at))}</span>
                        </div>
                        <div class="comment-body">${esc(r.body)}</div>
                        <div class="comment-actions">
                            <button type="button" class="comment-action-btn comment-like-btn ${r.likedByMe ? 'liked' : ''}" data-comment-id="${esc(r.id)}">
                                <i class="${r.likedByMe ? 'fas' : 'far'} fa-heart"></i>
                                <span>${esc(r.likedByMe ? t('news.liked') : t('news.like'))}</span>
                                <span class="engage-count">${esc(num(r.likes || 0))}</span>
                            </button>
                            ${r.canDelete ? `
                                <button type="button" class="comment-action-btn delete-btn comment-delete-btn" data-comment-id="${esc(r.id)}">
                                    <i class="far fa-trash-alt"></i> <span>${esc(t('news.delete'))}</span>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        };

        listEl.innerHTML = comments.map(c => {
            const initial = (c.author_name || '?').trim().charAt(0).toUpperCase() || '?';
            const replies = Array.isArray(c.replies) ? c.replies : [];
            const isReplying = String(pageState.openReplyParentId) === String(c.id);
            return `
                <div class="comment-item" data-comment-id="${esc(c.id)}">
                    <div class="comment-avatar">${esc(initial)}</div>
                    <div class="comment-main">
                        <div class="comment-meta">
                            <span class="comment-author">${esc(c.author_name)}</span>
                            ${designationBadgeHtml(c.author_category)}
                            <span class="comment-time">${esc(formatCommentTime(c.created_at))}</span>
                        </div>
                        <div class="comment-body">${esc(c.body)}</div>
                        <div class="comment-actions">
                            <button type="button" class="comment-action-btn comment-like-btn ${c.likedByMe ? 'liked' : ''}" data-comment-id="${esc(c.id)}">
                                <i class="${c.likedByMe ? 'fas' : 'far'} fa-heart"></i>
                                <span>${esc(c.likedByMe ? t('news.liked') : t('news.like'))}</span>
                                <span class="engage-count">${esc(num(c.likes || 0))}</span>
                            </button>
                            <button type="button" class="comment-action-btn comment-reply-toggle" data-comment-id="${esc(c.id)}">
                                <i class="fas fa-reply"></i> <span>${esc(t('news.reply'))}</span>
                            </button>
                            ${c.canDelete ? `
                                <button type="button" class="comment-action-btn delete-btn comment-delete-btn" data-comment-id="${esc(c.id)}">
                                    <i class="far fa-trash-alt"></i> <span>${esc(t('news.delete'))}</span>
                                </button>
                            ` : ''}
                        </div>
                        ${isReplying ? `
                            <form class="inline-reply-form" data-parent-id="${esc(c.id)}">
                                ${user ? `
                                    <div class="composer-user-strip">
                                        <span>${esc(t('news.postingAs'))}</span>
                                        <strong>${esc(user.full_name || user.name || '')}</strong>
                                        ${designationBadgeHtml(user.user_category)}
                                    </div>
                                ` : `
                                    <div class="composer-guest-row">
                                        <input type="text" class="form-control reply-author-name" value="${esc(savedGuestName)}" placeholder="${esc(t('form.namePlaceholder'))}" required minlength="2" maxlength="80">
                                        <select class="form-control reply-author-category">
                                            ${categorySelectOptionsHtml(savedGuestCat)}
                                        </select>
                                    </div>
                                `}
                                <textarea class="form-control reply-body-input" placeholder="${esc(t('news.writeReply'))}" required maxlength="2000"></textarea>
                                <div class="composer-actions">
                                    <button type="button" class="btn btn-outline-primary btn-sm reply-cancel-btn">${esc(t('news.cancel'))}</button>
                                    <button type="submit" class="btn btn-primary btn-sm">
                                        <i class="fas fa-paper-plane"></i> ${esc(t('news.postReply'))}
                                    </button>
                                </div>
                            </form>
                        ` : ''}
                        ${replies.length ? `
                            <div class="comment-replies">
                                ${replies.map(renderReplyItem).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // Bind comment like buttons
        listEl.querySelectorAll('.comment-like-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const cid = btn.dataset.commentId;
                try {
                    const res = await discussionRequest(`/api/discussions/comments/${encodeURIComponent(cid)}/like`, {
                        method: 'POST'
                    });
                    if (res && res.ok) {
                        const patchItem = (item) => {
                            if (String(item.id) === String(cid)) {
                                item.likes = res.likes;
                                item.likedByMe = Boolean(res.liked);
                            }
                            if (Array.isArray(item.replies)) item.replies.forEach(patchItem);
                        };
                        (pageState.activeDiscussion.comments || []).forEach(patchItem);
                        renderModalCommentsList();
                    }
                } catch (err) {
                    window.API.toast(err.message || 'Failed to like comment.', 'error');
                }
            });
        });

        // Bind reply toggles
        listEl.querySelectorAll('.comment-reply-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const cid = btn.dataset.commentId;
                pageState.openReplyParentId = String(pageState.openReplyParentId) === String(cid) ? null : cid;
                renderModalCommentsList();
                const ta = listEl.querySelector(`.inline-reply-form[data-parent-id="${CSS.escape(cid)}"] textarea`);
                if (ta) ta.focus();
            });
        });

        // Bind cancel reply
        listEl.querySelectorAll('.reply-cancel-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                pageState.openReplyParentId = null;
                renderModalCommentsList();
            });
        });

        // Bind inline reply submission
        listEl.querySelectorAll('.inline-reply-form').forEach(form => {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const parentId = Number(form.dataset.parentId);
                const noticeId = pageState.activeNoticeModal && pageState.activeNoticeModal.id;
                if (!noticeId) return;
                const bodyInput = form.querySelector('.reply-body-input');
                const body = (bodyInput ? bodyInput.value : '').trim();
                if (!body) {
                    window.API.toast(t('news.commentRequired'), 'error');
                    return;
                }
                const payload = { body, parent_id: parentId };
                if (!user) {
                    const nameInput = form.querySelector('.reply-author-name');
                    const catInput = form.querySelector('.reply-author-category');
                    const authorName = (nameInput ? nameInput.value : '').trim();
                    if (authorName.length < 2) {
                        window.API.toast(t('news.nameRequired'), 'error');
                        return;
                    }
                    payload.author_name = authorName;
                    payload.author_category = catInput ? catInput.value : '';
                    try {
                        localStorage.setItem(GUEST_NAME_KEY, authorName);
                        localStorage.setItem(GUEST_CAT_KEY, payload.author_category);
                    } catch (_) {}
                }
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) submitBtn.disabled = true;
                try {
                    const res = await discussionRequest(`/api/discussions/${encodeURIComponent(noticeId)}/comments`, {
                        method: 'POST',
                        body: payload
                    });
                    if (res && res.ok) {
                        pageState.openReplyParentId = null;
                        window.API.toast(t('news.replyPosted'), 'success');
                        await fetchAndRenderModalDiscussion(noticeId);
                    }
                } catch (err) {
                    window.API.toast(err.message || 'Failed to post reply.', 'error');
                    if (submitBtn) submitBtn.disabled = false;
                }
            });
        });

        // Bind delete buttons
        listEl.querySelectorAll('.comment-delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!window.confirm(t('news.deleteConfirm'))) return;
                const cid = btn.dataset.commentId;
                const noticeId = pageState.activeNoticeModal && pageState.activeNoticeModal.id;
                try {
                    const res = await discussionRequest(`/api/discussions/comments/${encodeURIComponent(cid)}`, {
                        method: 'DELETE'
                    });
                    if (res && res.ok) {
                        window.API.toast(t('news.deleted'), 'info');
                        if (noticeId) await fetchAndRenderModalDiscussion(noticeId);
                    }
                } catch (err) {
                    window.API.toast(err.message || 'Failed to delete comment.', 'error');
                }
            });
        });
    }

    async function fetchAndRenderModalDiscussion(noticeId) {
        try {
            const res = await discussionRequest(`/api/discussions/${encodeURIComponent(noticeId)}`);
            if (!pageState.activeNoticeModal || String(pageState.activeNoticeModal.id) !== String(noticeId)) return;
            if (res && res.ok) {
                pageState.activeDiscussion = res;
                setNoticeSummary(noticeId, {
                    likes: res.likes,
                    comments: res.totalComments,
                    shares: res.shares,
                    likedByMe: Boolean(res.likedByMe)
                });
                syncNoticeEngagementUi(noticeId);
                renderModalCommentsList();
            }
        } catch (err) {
            const listEl = document.getElementById('modalCommentList');
            if (listEl) {
                listEl.innerHTML = `<div class="discussion-empty">${esc(err.message || t('common.noData'))}</div>`;
            }
        }
    }

    function renderNoticeModalContent(notice) {
        const dateStr = window.I18N.getLang() === 'en'
            ? (notice.date_ad || notice.date_bs || notice.published_date || '')
            : (notice.date_bs || notice.date_ad || notice.published_date || '');
        const catStr = field(notice, 'tag') || field(notice, 'category') || notice.category || '';
        document.getElementById('noticeModalMeta').innerHTML =
            `<span class="badge-ongoing" style="margin-right:8px;">${esc(catStr)}</span> <i class="far fa-calendar-alt"></i> ${esc(num(dateStr))}`;
        document.getElementById('noticeModalTitle').textContent = field(notice, 'title');

        const bodyText = field(notice, 'content') || field(notice, 'summary') || '';
        const s = getNoticeSummary(notice.id);
        const user = window.API.getCachedUser ? window.API.getCachedUser() : null;
        let savedGuestName = '';
        let savedGuestCat = '';
        try {
            savedGuestName = localStorage.getItem(GUEST_NAME_KEY) || '';
            savedGuestCat = localStorage.getItem(GUEST_CAT_KEY) || '';
        } catch (_) {}

        const modalBody = document.getElementById('noticeModalBody');
        modalBody.innerHTML = `
            <div class="notice-modal-article">${esc(bodyText)}</div>

            <div class="notice-modal-engage-bar" id="noticeModalEngageBar">
                <div class="notice-modal-engage-left">
                    <button type="button" class="engage-btn news-like-btn ${s.likedByMe ? 'liked' : ''}" data-notice-id="${esc(notice.id)}">
                        <i class="${s.likedByMe ? 'fas' : 'far'} fa-heart"></i>
                        <span>${esc(s.likedByMe ? t('news.liked') : t('news.like'))}</span>
                        <span class="engage-count">${esc(num(s.likes))}</span>
                    </button>
                    <button type="button" class="engage-btn news-comment-btn" id="modalScrollCommentsBtn" data-notice-id="${esc(notice.id)}">
                        <i class="far fa-comment-dots"></i>
                        <span>${esc(t('news.comments'))}</span>
                        <span class="engage-count">${esc(num(s.comments))}</span>
                    </button>
                </div>
                <div class="share-dropdown-wrap">
                    <button type="button" class="engage-btn news-share-toggle" data-notice-id="${esc(notice.id)}">
                        <i class="fas fa-share-nodes"></i>
                        <span>${esc(t('news.share'))}</span>
                        <span class="engage-count">${esc(num(s.shares))}</span>
                    </button>
                    ${buildShareMenuHtml(notice.id, true)}
                </div>
            </div>

            <section class="discussion-section" id="noticeDiscussionSection">
                <div class="discussion-header">
                    <h4>
                        <i class="far fa-comments"></i>
                        <span>${esc(t('news.discussionTitle'))}</span>
                        <span class="discussion-count-pill" id="modalDiscussionCount">${esc(num(s.comments))}</span>
                    </h4>
                </div>

                <form class="discussion-composer" id="modalCommentForm">
                    ${user ? `
                        <div class="composer-user-strip">
                            <span>${esc(t('news.postingAs'))}</span>
                            <strong>${esc(user.full_name || user.name || '')}</strong>
                            ${designationBadgeHtml(user.user_category)}
                        </div>
                    ` : `
                        <div class="composer-guest-row">
                            <input type="text" id="commentGuestName" class="form-control" value="${esc(savedGuestName)}" placeholder="${esc(t('form.namePlaceholder'))}" required minlength="2" maxlength="80">
                            <select id="commentGuestCategory" class="form-control">
                                ${categorySelectOptionsHtml(savedGuestCat)}
                            </select>
                        </div>
                    `}
                    <textarea id="commentBodyInput" class="form-control" placeholder="${esc(t('news.writeComment'))}" required maxlength="2000"></textarea>
                    <div class="composer-actions">
                        <button type="submit" class="btn btn-primary btn-sm" id="commentSubmitBtn">
                            <i class="fas fa-paper-plane"></i> ${esc(t('news.postComment'))}
                        </button>
                    </div>
                </form>

                <div class="comment-list" id="modalCommentList">
                    <div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> ${esc(t('news.loadingComments'))}</div>
                </div>
            </section>
        `;

        wireShareAndEngageHandlers(document.getElementById('noticeModalEngageBar'));

        document.getElementById('modalScrollCommentsBtn')?.addEventListener('click', () => {
            document.getElementById('noticeDiscussionSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        const commentForm = document.getElementById('modalCommentForm');
        if (commentForm) {
            commentForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const bodyEl = document.getElementById('commentBodyInput');
                const body = (bodyEl ? bodyEl.value : '').trim();
                if (!body) {
                    window.API.toast(t('news.commentRequired'), 'error');
                    return;
                }
                const payload = { body };
                if (!user) {
                    const nameEl = document.getElementById('commentGuestName');
                    const catEl = document.getElementById('commentGuestCategory');
                    const authorName = (nameEl ? nameEl.value : '').trim();
                    if (authorName.length < 2) {
                        window.API.toast(t('news.nameRequired'), 'error');
                        return;
                    }
                    payload.author_name = authorName;
                    payload.author_category = catEl ? catEl.value : '';
                    try {
                        localStorage.setItem(GUEST_NAME_KEY, authorName);
                        localStorage.setItem(GUEST_CAT_KEY, payload.author_category);
                    } catch (_) {}
                }
                const btn = document.getElementById('commentSubmitBtn');
                if (btn) btn.disabled = true;
                try {
                    const res = await discussionRequest(`/api/discussions/${encodeURIComponent(notice.id)}/comments`, {
                        method: 'POST',
                        body: payload
                    });
                    if (res && res.ok) {
                        if (bodyEl) bodyEl.value = '';
                        window.API.toast(t('news.commentPosted'), 'success');
                        await fetchAndRenderModalDiscussion(notice.id);
                    }
                } catch (err) {
                    window.API.toast(err.message || 'Failed to post comment.', 'error');
                } finally {
                    if (btn) btn.disabled = false;
                }
            });
        }
    }

    function openNoticeModal(notice, options = {}) {
        if (!notice) return;
        let modal = document.getElementById('noticeReaderModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'noticeReaderModal';
            modal.className = 'modal-backdrop';
            modal.innerHTML = `
                <div class="modal-card notice-modal-card" role="dialog" aria-modal="true" aria-labelledby="noticeModalTitle">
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
                if (e.target === modal) closeNoticeModal();
            });
            document.getElementById('noticeModalClose').addEventListener('click', closeNoticeModal);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('open')) {
                    closeNoticeModal();
                }
            });
        }

        pageState.activeNoticeModal = notice;
        pageState.activeDiscussion = null;
        pageState.openReplyParentId = null;

        renderNoticeModalContent(notice);
        modal.classList.add('open');

        fetchAndRenderModalDiscussion(notice.id).then(() => {
            if (options.scrollToDiscussion) {
                setTimeout(() => {
                    document.getElementById('noticeDiscussionSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
            }
        });
    }

    function refreshOpenNoticeModalLang() {
        const modal = document.getElementById('noticeReaderModal');
        if (!modal || !modal.classList.contains('open') || !pageState.activeNoticeModal) return;
        const savedDiscussion = pageState.activeDiscussion;
        renderNoticeModalContent(pageState.activeNoticeModal);
        pageState.activeDiscussion = savedDiscussion;
        renderModalCommentsList();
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
        const rawLandUse = b.land_use || b.landUse || [];
        const landUse = rawLandUse.filter(item => item.is_visible !== 0 && item.is_visible !== false);
        const luColors = ['#1a5276', '#2980b9', '#0f766e', '#d97706', '#64748b'];
        const luIcons = ['fa-home', 'fa-road', 'fa-tree', 'fa-hand-holding-usd', 'fa-building'];
        if (luEl && landUse.length) {
            const dc = getDisplayConfig();
            const isEn = window.I18N.getLang() === 'en';
            const showPct = dc.lu_show_percentage !== false;
            const showSqm = dc.lu_show_sqm !== false;
            const showRapd = dc.lu_show_rapd !== false;
            const showBkd = dc.lu_show_bkd === true;
            const showDesc = dc.lu_show_description !== false;
            const showPlots = dc.lu_show_plot_count === true;

            luEl.innerHTML = landUse.map((item, idx) => {
                const color = item.color || luColors[idx % luColors.length];
                const icon = item.icon || luIcons[idx % luIcons.length];
                const pct = item.percentage !== undefined ? item.percentage : (item.percent || 0);
                const name = field(item, 'name') || field(item, 'category') || field(item, 'title');
                const sqmNum = parseAreaSqm(item.area_sqm || item.sqm || 0);
                const rapdStr = getRowRapd(item, sqmNum);
                const bkdStr = getRowBkd(item, sqmNum);
                const desc = field(item, 'description') || field(item, 'purpose') || '';

                const rightParts = [];
                if (showPct) rightParts.push(`${num(pct)}%`);
                const areaParts = [];
                if (showRapd && rapdStr) areaParts.push(num(rapdStr));
                if (showBkd && bkdStr) areaParts.push(`${num(bkdStr)} ${isEn ? 'B-K-D' : 'बि-क-धु'}`);
                const rightLabel = rightParts.join(' ') + (areaParts.length ? ` (${areaParts.join(' / ')})` : '');

                const subParts = [];
                if (showDesc && desc) subParts.push(desc);
                if (showSqm && sqmNum > 0) {
                    subParts.push(`${num(sqmNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))} ${t('common.sqm')}`);
                }
                if (showPlots && item.plot_count) {
                    subParts.push(`${num(item.plot_count)} ${t('common.plots')}`);
                }

                return `
                    <div class="landuse-bar-item">
                        <div class="landuse-header">
                            <span><i class="fas ${esc(icon)}" style="color:${esc(color)}; margin-right:8px;"></i><strong>${esc(name)}</strong></span>
                            <span style="color:${esc(color)}; font-weight:700;">${esc(rightLabel)}</span>
                        </div>
                        ${showPct ? `
                        <div class="landuse-track">
                            <div class="landuse-fill" style="width:${Math.min(100, Number(pct) || 0)}%; background:${esc(color)};"></div>
                        </div>` : ''}
                        ${subParts.length ? `<small style="color:var(--text-light); font-size:13px;">${esc(subParts.join(' • '))}</small>` : ''}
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

        const mitSec = document.getElementById('homeMitSection');
        if (mitSec) {
            const dc = getDisplayConfig();
            const hideMit = (dc.show_mit_highlight === false) ||
                ((!b.displayConfig || b.displayConfig.show_mit_highlight === undefined) && b.settings && b.settings.show_mit_highlight === 'false');
            mitSec.style.display = hideMit ? 'none' : '';
        }

        const cmpSec = document.getElementById('homeComparisonSection');
        if (cmpSec) cmpSec.style.display = isShown('show_before_after') ? '' : 'none';

        const wfSec = document.getElementById('homeWayForwardSection');
        if (wfSec) wfSec.style.display = isShown('show_way_forward') ? '' : 'none';

        // Dynamic project profile badges & land use subtitle
        const prof = b.projectProfile;
        if (prof) {
            const gazEl = document.getElementById('homeGazetteDate');
            const gazStr = window.I18N.getLang() === 'en' ? (prof.gazette_date_ad || prof.gazette_date_bs) : (prof.gazette_date_bs || prof.gazette_date_ad);
            if (gazEl && gazStr) gazEl.textContent = num(gazStr);

            const costEl = document.getElementById('homeCostValue');
            if (costEl && prof.total_cost_npr) {
                costEl.textContent = formatNpr(prof.total_cost_npr);
            }

            const luSubEl = document.getElementById('homeLandUseSub');
            if (luSubEl && prof.total_area_sqm) {
                const areaStr = formatProjectTotalArea(prof);
                if (areaStr) {
                    luSubEl.textContent = window.I18N.getLang() === 'en'
                        ? `Scientific land use distribution across the government-approved ${areaStr} project area`
                        : `नेपाल सरकारबाट स्वीकृत आयोजनाको कुल ${areaStr} क्षेत्रफलको वैज्ञानिक भू-उपयोग वर्गीकरण`;
                }
            }
        }

        renderHomeHighlights();
        renderCustomSectionsForPage('index');
    }

    function renderHomeHighlights() {
        const isEn = window.I18N.getLang() === 'en';

        // 1. Key Standout Highlights (Borderless Strip)
        const hlEl = document.getElementById('homeHighlightsContainer');
        if (hlEl) {
            const munis = isEn
                ? ['Bhanu (Tanahun)', 'Shuklagandaki', 'Sundarbazar (Lamjung)', 'Narpa Bhumi (Manang)', 'Kawasoti (Nawalpur)', 'Roshi (Kavre)', 'Khumbu Pasang Lhamu', 'Birendranagar (Surkhet)']
                : ['भानु (तनहुँ)', 'शुक्लागण्डकी', 'सुन्दरबजार (लमजुङ)', 'नार्पा भूमि (मनाङ)', 'कावासोती (नवलपुर)', 'रोशी', 'खुम्बु पासाङल्हामु', 'वीरेन्द्रनगर (सुर्खेत)'];
            hlEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-star"></i> ${isEn ? 'Key Project Highlights' : 'आयोजनाका प्रमुख आकर्षणहरू'}</span>
                    <h2>${isEn ? 'Why Baireni Is a National Benchmark Model' : 'बैरेनी आयोजना किन अनुकरणीय नमुना बनेको छ?'}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="highlights-strip">
                    <div class="highlight-item">
                        <div class="highlight-kicker"><i class="fas fa-landmark"></i> ${isEn ? 'Historic First' : 'ऐतिहासिक पहल'}</div>
                        <h3>${isEn ? '1st Local-Gov-Led Model Outside Valley' : 'उपत्यका बाहिर पहिलो स्थानीय सरकार नेतृत्व'}</h3>
                        <p>${isEn
                            ? 'First land pooling project outside Kathmandu Valley and in Gandaki Province planned & executed directly by a municipality.'
                            : 'काठमाडौँ उपत्यका बाहिर र गण्डकी प्रदेशमै स्थानीय तहद्वारा आफ्नै एकल नेतृत्व र स्थायी PIU मार्फत सञ्चालित पहिलो आयोजना।'}</p>
                    </div>
                    <div class="highlight-item accent-teal">
                        <div class="highlight-kicker"><i class="fas fa-people-arrows"></i> ${isEn ? 'Zero Displacement' : 'शून्य विस्थापन'}</div>
                        <h3>${isEn ? 'Inclusive Darai, Bote & Women Governance' : 'दरै, बोटे तथा महिला समावेशी सहभागिता'}</h3>
                        <p>${isEn
                            ? 'Autonomous Users’ Committee led by local residents—returning serviced plots at original locations without displacing indigenous families.'
                            : 'आदिवासी दरै, बोटे र महिलाको निर्णायक प्रतिनिधित्वसहित कसैलाई नहटाई साबिक स्थानमै विकसित घडेरी फिर्ता।'}</p>
                    </div>
                    <div class="highlight-item accent-amber">
                        <div class="highlight-kicker"><i class="fas fa-coins"></i> ${isEn ? 'Self-Financing & Co-Investment' : 'स्व-वित्तीय र सह-लगानी'}</div>
                        <h3>${isEn ? '30% Vyas + 70% TDF + NPR 3 Cr DUDBC Park' : '३०% पालिका + ७०% TDF + रु. ३ करोड पार्क'}</h3>
                        <p>${isEn
                            ? 'Zero acquisition compensation burden: 4.65% sales plots repay TDF loan, plus approx. NPR 3 Crore Federal DUDBC park tender.'
                            : 'मुआब्जा भारबिना ४.६५% जग्गा बिक्रीबाट ऋण चुक्ता र संघीय DUDBC कास्कीबाट करिब रु. ३ करोडको पार्क निर्माण प्रक्रिया।'}</p>
                    </div>
                    <div class="highlight-item accent-light">
                        <div class="highlight-kicker"><i class="fas fa-graduation-cap"></i> ${isEn ? 'Learning Hub' : 'अध्ययन केन्द्र'}</div>
                        <h3>${isEn ? '8+ Visiting Municipalities & MIT Study' : '८+ पालिका र MIT अमेरिकाको अध्ययन केन्द्र'}</h3>
                        <p>${isEn
                            ? 'Studied by urban planners from MIT (USA) and delegations from 8+ local governments across Nepal:'
                            : 'MIT (अमेरिका) को प्राज्ञिक शोध र नेपालका ८ भन्दा बढी पालिकाहरूको स्थलगत अवलोकन केन्द्र:'}</p>
                        <div class="municipality-chips">
                            ${munis.map(m => `<span class="muni-chip">${esc(m)}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
        }

        // 2. Before vs After Transformation Matrix (PPT Slide 10)
        const cmpEl = document.getElementById('homeComparisonContainer');
        if (cmpEl) {
            const rows = isEn ? [
                ['fa-layer-group', 'Parcels & Plots', '347 fragmented, irregular parcels', '231 serviced residential plots (67.86%)'],
                ['fa-road', 'Roads & Drainage', 'Unpaved dirt trails & missing drains', '4,191m blacktopped roads & RCC tick-drains'],
                ['fa-faucet-drip', 'Drinking Water', 'Inadequate supply', '7,428m Closed-Loop HDPE pipeline network'],
                ['fa-tree', 'Public Open Space', 'Only 2% public land', '8.05% green park & open space (21-2-0-4 Ropani)'],
                ['fa-bolt', 'Power & Office', 'Limited wooden poles', 'PSC electric poles + 1,270 sq.ft Pre-Fab PIU'],
                ['fa-map-marked-alt', 'Maps & Land Records', 'Unclear, disputed parcel boundaries', 'Clear grid sheet cadastral map & verified records']
            ] : [
                ['fa-layer-group', 'कित्ता र घडेरी', '३४७ विखण्डित कित्ता', '२३१ जग्गाधनीको विकसित घडेरी (६७.८६%)'],
                ['fa-road', 'सडक र ढल', 'कच्ची गोरेटो बाटो', '४,१९१ मि. कालोपत्रे र उचित ढल निकास'],
                ['fa-faucet-drip', 'खानेपानी प्रसारण लाइन', 'अपर्याप्त वितरण', '७,४२८ मि. Closed-Loop HDPE पाइप'],
                ['fa-tree', 'खुला क्षेत्र', '२% सार्वजनिक जग्गा', '८.०५% सार्वजनिक खुला क्षेत्र (२१-२-०-४ रोपनी)'],
                ['fa-bolt', 'विद्युत् र भवन', 'सीमित काठको पोल, प्रसारण लाइन', 'PSC विद्युत् पोल, प्रसारण लाइन र १,२७० व.फिट Pre-Fab भवन'],
                ['fa-map-marked-alt', 'नक्सा र स्रेस्ता', 'अव्यवस्थित, अस्पष्ट साँध-सीमाना', 'स्पष्ट ग्रिड शीट नक्सा तथा स्रेस्ता विवरण']
            ];
            cmpEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-exchange-alt"></i> ${isEn ? 'Outcome Indicators' : 'प्रतिफल सूचक'}</span>
                    <h2>${isEn ? 'Before vs. After Transformation' : 'साविक अवस्था र विकसित उपलब्धि तुलना'}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="impact-comparison">
                    <div class="impact-row impact-head">
                        <div>${isEn ? 'Indicator' : 'सूचकहरू'}</div>
                        <div>${isEn ? 'Baseline (Before)' : 'साविक अवस्था'}</div>
                        <div>${isEn ? 'Developed Outcome (After)' : 'हाल / विकसित उपलब्धि'}</div>
                    </div>
                    ${rows.map(([ic, name, before, after]) => `
                        <div class="impact-row">
                            <div class="impact-metric-name"><i class="fas ${ic}"></i> ${esc(name)}</div>
                            <div class="impact-before">${esc(before)}</div>
                            <div class="impact-after"><i class="fas fa-check-circle"></i> ${esc(after)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // 3. Way Forward Mega-Projects Band (PPT Slide 14)
        const wfBandEl = document.getElementById('homeWayForwardContainer');
        if (wfBandEl) {
            wfBandEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-compass"></i> ${isEn ? 'Way Forward' : 'भावी योजना (Way Forward)'}</span>
                    <h2>${isEn ? 'Scaling Baireni’s Success Across Vyas Municipality' : 'आगामी बृहत् जग्गा एकीकरण आयोजनाहरू'}</h2>
                    <p>${isEn
                        ? 'Institutionalizing the PIU into Vyas Municipality’s permanent urban planning system for upcoming large-scale projects.'
                        : 'पहिलो चरणको सफलता र जनविश्वासलाई आधार मान्दै PIU लाई नगरपालिकाको नियमित प्रणालीमा रूपान्तरण गरी आगामी बृहत् आयोजनाहरू अघि बढाइएको छ।'}</p>
                    <div class="section-divider"></div>
                </div>
                <div class="wayforward-grid">
                    <div class="wayforward-card">
                        <span class="wayforward-stat">${isEn ? '1,536 Ropani • Ward 10' : '१,५३६ रोपनी • वडा नं. १०'}</span>
                        <h3>${isEn ? 'Greater Baireni Land Pooling Project (Phase II)' : 'बृहत् बैरेनी जग्गा एकीकरण आयोजना (दोस्रो चरण)'}</h3>
                        <p>${isEn
                            ? 'Expanding planned urban infrastructure across ~1,536 Ropani of fragmented parcels in Vyas Ward-10, with Detailed Project Report (DPR) preparation progressing via DUDBC.'
                            : 'पहिलो चरणको सकारात्मक सहभागितालाई आधार मानी वडा नं. १० को करिब १,५३६ रोपनी क्षेत्रफल समेट्ने गरी दोस्रो चरण अघि बढाइएको र शहरी विकास तथा भवन निर्माण विभाग (DUDBC) मार्फत DPR तयारी प्रक्रियामा रहेको।'}</p>
                    </div>
                    <div class="wayforward-card">
                        <span class="wayforward-stat">${isEn ? '700 Ropani • Ward 5' : '७०० रोपनी • वडा नं. ५'}</span>
                        <h3>${isEn ? 'Manhungkot Tourist Village Land Pooling' : 'मानहुँकोट पर्यटकीय ग्राम — जग्गा एकीकरण आयोजना'}</h3>
                        <p>${isEn
                            ? 'Developing approx. 700 Ropani at scenic Manhungkot near Damauli into a sustainable, infrastructure-equipped Tourist Village managed directly through the municipal PIU.'
                            : 'दमौली बजार नजिकको आकर्षक पर्यटकीय गन्तव्य मानहुँकोट (व्यास-५) मा करिब ७०० रोपनी क्षेत्रफलमा योजनाबद्ध पूर्वाधारसहितको पर्यटकीय ग्राम विकास गर्न संस्थागत तयारी जारी।'}</p>
                    </div>
                </div>
            `;
        }
    }

    /* ========================================================================
       2. ABOUT PAGE (about.html) — Interactive Org Chart + Dynamic Committees
       ======================================================================== */
    function getCommitteeSlug(c, idx) {
        return c.slug || c.code || `committee-${c.id || idx + 1}`;
    }

    function getMemberCountLabel(count) {
        const isEn = window.I18N.getLang() === 'en';
        if (isEn) {
            return `${num(count)} ${count === 1 ? 'Member' : 'Members'}`;
        }
        return `${num(count)} सदस्य`;
    }

    function buildCommitteeTableHtml(c) {
        const members = c.members || [];
        if (!members.length) {
            return `<p class="text-center" style="color:var(--text-light); padding:16px 0; margin:0;">${esc(t('common.noData'))}</p>`;
        }
        const hasContact = members.some(m => m.phone || m.email);
        return `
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
        `;
    }

    function closeCommitteeModal() {
        const modal = document.getElementById('committeeDetailModal');
        if (modal) modal.classList.remove('open');
        pageState.activeCommitteeModal = null;
    }

    function openCommitteeModal(committee) {
        if (!committee) return;
        pageState.activeCommitteeModal = committee;

        let modal = document.getElementById('committeeDetailModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'committeeDetailModal';
            modal.className = 'modal-backdrop';
            modal.innerHTML = `
                <div class="modal-card committee-modal-card" role="dialog" aria-modal="true" aria-labelledby="committeeModalTitle">
                    <div class="modal-header committee-modal-header">
                        <div class="committee-modal-title-wrap">
                            <div class="committee-modal-icon" id="committeeModalIcon"></div>
                            <div>
                                <div class="committee-modal-meta" id="committeeModalMeta"></div>
                                <h3 id="committeeModalTitle"></h3>
                                <p class="committee-modal-desc" id="committeeModalDesc"></p>
                            </div>
                        </div>
                        <button type="button" class="modal-close" id="committeeModalClose" aria-label="Close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body committee-modal-body" id="committeeModalBody"></div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeCommitteeModal();
            });
            document.getElementById('committeeModalClose').addEventListener('click', closeCommitteeModal);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('open')) {
                    closeCommitteeModal();
                }
            });
        }

        const icon = committee.icon || 'fa-users-cog';
        const title = field(committee, 'name') || field(committee, 'title');
        const desc = field(committee, 'description') || field(committee, 'subtitle');
        const members = committee.members || [];

        document.getElementById('committeeModalIcon').innerHTML = `<i class="fas ${esc(icon)}"></i>`;
        document.getElementById('committeeModalMeta').innerHTML =
            `<span class="committee-member-count">${esc(getMemberCountLabel(members.length))}</span>`;
        document.getElementById('committeeModalTitle').textContent = title;
        const descEl = document.getElementById('committeeModalDesc');
        if (desc) {
            descEl.textContent = desc;
            descEl.style.display = '';
        } else {
            descEl.textContent = '';
            descEl.style.display = 'none';
        }
        document.getElementById('committeeModalBody').innerHTML = buildCommitteeTableHtml(committee);
        modal.classList.add('open');
    }

    function updateExpandAllButton(list) {
        const btn = document.getElementById('committeesExpandAllBtn');
        if (!btn) return;
        const isEn = window.I18N.getLang() === 'en';
        const allExpanded = list.length > 0 && list.every((c, idx) => pageState.expandedCommittees.has(getCommitteeSlug(c, idx)));
        btn.setAttribute('aria-pressed', allExpanded ? 'true' : 'false');
        btn.innerHTML = allExpanded
            ? `<i class="fas fa-angle-double-up"></i> <span>${esc(isEn ? 'Collapse All' : 'सबै बन्द गर्नुहोस्')}</span>`
            : `<i class="fas fa-angle-double-down"></i> <span>${esc(isEn ? 'Expand All' : 'सबै खोल्नुहोस्')}</span>`;
    }

    function renderCommittees() {
        const container = document.getElementById('committeesContainer');
        if (!container) return;
        const list = pageState.committees || [];
        if (!list.length) {
            container.innerHTML = `<p class="text-center" style="color:var(--text-light);">${esc(t('common.noData'))}</p>`;
            return;
        }

        const isEn = window.I18N.getLang() === 'en';
        const headingLabel = isEn
            ? 'Committees & Sub-Committees Roster'
            : 'समिति तथा उपसमितिहरूको विस्तृत विवरण';

        const cardsHtml = list.map((c, idx) => {
            const slug = getCommitteeSlug(c, idx);
            const members = c.members || [];
            const title = field(c, 'name') || field(c, 'title');
            const desc = field(c, 'description') || field(c, 'subtitle');
            const icon = c.icon || 'fa-users-cog';
            const isOpen = pageState.expandedCommittees.has(slug);

            return `
                <div class="card committee-roster-card committee-accordion${isOpen ? ' open' : ''}" id="committee-${esc(slug)}" data-committee-slug="${esc(slug)}" data-committee-id="${esc(c.id || '')}">
                    <button type="button" class="committee-accordion-header" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="committee-panel-${esc(slug)}">
                        <div class="committee-accordion-title-group">
                            <div class="committee-accordion-icon">
                                <i class="fas ${esc(icon)}"></i>
                            </div>
                            <div class="committee-accordion-text">
                                <h3>${esc(num(idx + 1))}. ${esc(title)}</h3>
                                ${desc ? `<small>${esc(desc)}</small>` : ''}
                            </div>
                        </div>
                        <div class="committee-accordion-actions">
                            <span class="committee-member-count">${esc(getMemberCountLabel(members.length))}</span>
                            <span class="committee-accordion-chevron" aria-hidden="true">
                                <i class="fas fa-chevron-down"></i>
                            </span>
                        </div>
                    </button>
                    <div class="committee-accordion-panel" id="committee-panel-${esc(slug)}">
                        <div class="committee-accordion-panel-inner">
                            ${buildCommitteeTableHtml(c)}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="committees-toolbar">
                <div class="committees-toolbar-title">
                    <i class="fas fa-layer-group"></i>
                    <span>${esc(headingLabel)}</span>
                </div>
                <button type="button" class="committee-expand-all-btn" id="committeesExpandAllBtn"></button>
            </div>
            <div class="committees-accordion-list">
                ${cardsHtml}
            </div>
        `;

        updateExpandAllButton(list);

        container.querySelectorAll('.committee-accordion-header').forEach(btn => {
            btn.addEventListener('click', () => {
                const card = btn.closest('.committee-accordion');
                if (!card) return;
                const slug = card.dataset.committeeSlug;
                const willOpen = !pageState.expandedCommittees.has(slug);
                if (willOpen) {
                    pageState.expandedCommittees.add(slug);
                } else {
                    pageState.expandedCommittees.delete(slug);
                }
                card.classList.toggle('open', willOpen);
                btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
                updateExpandAllButton(list);
            });
        });

        const expandAllBtn = document.getElementById('committeesExpandAllBtn');
        if (expandAllBtn) {
            expandAllBtn.addEventListener('click', () => {
                const allExpanded = list.every((c, idx) => pageState.expandedCommittees.has(getCommitteeSlug(c, idx)));
                if (allExpanded) {
                    pageState.expandedCommittees.clear();
                } else {
                    list.forEach((c, idx) => pageState.expandedCommittees.add(getCommitteeSlug(c, idx)));
                }
                container.querySelectorAll('.committee-accordion').forEach(card => {
                    const isOpen = pageState.expandedCommittees.has(card.dataset.committeeSlug);
                    card.classList.toggle('open', isOpen);
                    const hdr = card.querySelector('.committee-accordion-header');
                    if (hdr) hdr.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                });
                updateExpandAllButton(list);
            });
        }
    }

    function wireOrgChartClicks() {
        const slugMap = {
            tdc: 'vyas-tdc',
            pmsc: 'project-management',
            users: 'users-committee',
            monitoring: 'monitoring-subcommittee',
            dispute: 'dispute-subcommittee',
            piu: 'piu-team'
        };

        const handleOrgActivate = (node) => {
            const list = pageState.committees || [];
            if (!list.length) return;
            const key = (node.getAttribute('data-org-target') || '').toLowerCase();
            const wantedSlug = slugMap[key] || key;
            const target = list.find((c, idx) => getCommitteeSlug(c, idx).toLowerCase() === wantedSlug)
                || list.find((c, idx) => getCommitteeSlug(c, idx).toLowerCase().includes(key))
                || list[0];
            if (target) {
                openCommitteeModal(target);
            }
        };

        document.querySelectorAll('[data-org-target]').forEach(node => {
            if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
            if (!node.hasAttribute('role')) node.setAttribute('role', 'button');
            node.addEventListener('click', () => handleOrgActivate(node));
            node.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOrgActivate(node);
                }
            });
        });
    }

    /* ========================================================================
       SHARED DYNAMIC CONFIG, NEPAL AREA, FINANCIALS, CONTRIBUTION & CUSTOM DATASETS
       ======================================================================== */
    const DEFAULT_DISPLAY_CONFIG = {
        show_area_sqm: true,
        show_area_rapd: true,
        show_area_bkd: false,
        lu_show_percentage: true,
        lu_show_sqm: true,
        lu_show_rapd: true,
        lu_show_bkd: false,
        lu_show_description: true,
        lu_show_plot_count: false,
        show_project_profile: true,
        show_financial_summary: true,
        show_contribution_rules: true,
        show_parcel_lookup: true,
        parcel_show_owner_name: true,
        parcel_show_sabik_kitta: true,
        parcel_show_new_plot: true,
        parcel_show_deduction_pct: true,
        parcel_show_lalpurja_status: true,
        parcel_show_area_sqm: true,
        parcel_show_area_rapd: true,
        parcel_show_area_bkd: false,
        show_mit_highlight: true,
        show_before_after: true,
        show_way_forward: true,
        show_legal_framework: true
    };

    function getDisplayConfig() {
        const b = pageState.bootstrap;
        const raw = (b && b.displayConfig && typeof b.displayConfig === 'object') ? b.displayConfig : {};
        return { ...DEFAULT_DISPLAY_CONFIG, ...raw };
    }

    function isShown(key) {
        return getDisplayConfig()[key] !== false;
    }

    function parseAreaSqm(val) {
        if (window.NepalArea && typeof window.NepalArea.parseSqm === 'function') {
            return window.NepalArea.parseSqm(val);
        }
        const cleaned = String(val == null ? '' : val).replace(/,/g, '').replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
        const n = parseFloat(cleaned);
        return Number.isFinite(n) ? n : 0;
    }

    function getRowRapd(item, sqmNum) {
        const lang = window.I18N.getLang();
        const raw = (lang === 'en' ? (item.area_ropani_en || item.area_ropani) : (item.area_ropani_ne || item.area_ropani)) || item.ropani || '';
        if (raw) return String(raw);
        if (sqmNum > 0 && window.NepalArea && typeof window.NepalArea.sqmToRapd === 'function') {
            const conv = window.NepalArea.sqmToRapd(sqmNum);
            return conv ? (lang === 'en' ? conv.en : conv.ne) : '';
        }
        return '';
    }

    function getRowBkd(item, sqmNum) {
        const lang = window.I18N.getLang();
        const raw = (lang === 'en' ? item.area_bkd_en : item.area_bkd_ne) || item.area_bkd || '';
        if (raw) return String(raw);
        if (sqmNum > 0 && window.NepalArea && typeof window.NepalArea.sqmToBkd === 'function') {
            const conv = window.NepalArea.sqmToBkd(sqmNum);
            return conv ? (lang === 'en' ? conv.en : conv.ne) : '';
        }
        return '';
    }

    function formatProjectTotalArea(prof) {
        if (!prof) return '';
        const dc = getDisplayConfig();
        const lang = window.I18N.getLang();
        const isEn = lang === 'en';
        const sqm = parseAreaSqm(prof.total_area_sqm);
        if (window.NepalArea && typeof window.NepalArea.formatArea === 'function' && sqm > 0) {
            const formatted = window.NepalArea.formatArea(sqm, {
                rapd_ne: prof.total_area_rapd_ne,
                rapd_en: prof.total_area_rapd_en,
                bkd_ne: prof.total_area_bkd_ne,
                bkd_en: prof.total_area_bkd_en
            }, dc, lang);
            if (formatted) return formatted;
        }
        const parts = [];
        if (dc.show_area_rapd !== false) {
            const r = isEn ? (prof.total_area_rapd_en || prof.total_area_rapd_ne) : (prof.total_area_rapd_ne || prof.total_area_rapd_en);
            if (r) parts.push(`${num(r)} ${isEn ? 'Ropani' : 'रोपनी'}`);
        }
        if (dc.show_area_bkd === true) {
            const bk = isEn ? (prof.total_area_bkd_en || prof.total_area_bkd_ne) : (prof.total_area_bkd_ne || prof.total_area_bkd_en);
            if (bk) parts.push(`${num(bk)} ${isEn ? 'Bigha' : 'बिघा'}`);
        }
        if (dc.show_area_sqm !== false && sqm > 0) {
            parts.push(`${num(sqm.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))} ${t('common.sqm')}`);
        }
        return parts.join(' / ');
    }

    function formatNpr(val) {
        const n = Number(val);
        if (!Number.isFinite(n) || n === 0) return '';
        const isEn = window.I18N.getLang() === 'en';
        const formatted = n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
        return `${isEn ? 'NPR' : 'रु.'} ${num(formatted)}`;
    }

    function sanitizeHref(url) {
        const raw = String(url || '').trim();
        if (!raw) return '';
        if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return raw;
        return '';
    }

    function resolveCustomValue(entryData, col) {
        if (!entryData || !col) return '';
        const key = col.key;
        const lang = window.I18N.getLang();
        let val = entryData[key];
        if (val === undefined || val === null || val === '') {
            const alt = entryData[`${key}_${lang}`] ?? entryData[`${key}_${lang === 'ne' ? 'en' : 'ne'}`];
            val = alt;
        }
        if (val && typeof val === 'object' && !Array.isArray(val)) {
            return val[lang] || val.ne || val.en || '';
        }
        return val === undefined || val === null ? '' : val;
    }

    function renderCustomCellHtml(entryData, col) {
        const raw = resolveCustomValue(entryData, col);
        const type = String(col.type || 'text').toLowerCase();
        if (raw === '' || raw === null || raw === undefined) return '-';
        if (type === 'boolean') {
            const truthy = raw === true || raw === 1 || String(raw).toLowerCase() === 'true' || String(raw) === '1';
            const isEn = window.I18N.getLang() === 'en';
            return `<span class="${truthy ? 'badge-done' : 'badge-pending'}">${truthy ? (isEn ? 'Yes' : 'हो') : (isEn ? 'No' : 'होइन')}</span>`;
        }
        if (type === 'url') {
            const href = sanitizeHref(raw);
            if (!href) return esc(raw);
            return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary); font-weight:600;"><i class="fas fa-external-link-alt" style="font-size:11px;"></i> ${esc(t('common.view'))}</a>`;
        }
        if (type === 'badge') {
            return `<span class="badge-ongoing">${esc(num(raw))}</span>`;
        }
        if (type === 'number') {
            const n = Number(String(raw).replace(/,/g, ''));
            return esc(num(Number.isFinite(n) ? n.toLocaleString('en-IN') : raw));
        }
        return esc(num(raw));
    }

    function renderCustomSectionsForPage(pageName) {
        const mount = document.getElementById('customSectionsMount');
        if (!mount) return;
        const b = pageState.bootstrap;
        const all = (b && Array.isArray(b.customSections)) ? b.customSections : [];
        const sections = all.filter(s =>
            s && String(s.target_page || '').toLowerCase() === String(pageName).toLowerCase() &&
            s.is_visible !== 0 && s.is_visible !== false
        );
        if (!sections.length) {
            mount.innerHTML = '';
            return;
        }

        mount.innerHTML = sections.map((sec, sIdx) => {
            let cols = sec.columns;
            if (typeof cols === 'string') {
                try { cols = JSON.parse(cols); } catch (_) { cols = []; }
            }
            if (!Array.isArray(cols)) cols = [];
            const visibleCols = cols.filter(c => c && c.visible !== false);

            const entries = (Array.isArray(sec.entries) ? sec.entries : [])
                .filter(e => e && e.is_visible !== 0 && e.is_visible !== false)
                .map(e => {
                    let d = e.data;
                    if (typeof d === 'string') {
                        try { d = JSON.parse(d); } catch (_) { d = {}; }
                    }
                    if (!d && typeof e.data_json === 'string') {
                        try { d = JSON.parse(e.data_json); } catch (_) { d = {}; }
                    }
                    return d && typeof d === 'object' ? d : {};
                });

            if (!entries.length || !visibleCols.length) return '';

            const title = field(sec, 'title');
            const desc = field(sec, 'description');
            const style = String(sec.display_style || 'table').toLowerCase();
            const altClass = sIdx % 2 === 1 ? 'alt-bg' : '';

            let bodyHtml = '';
            if (style === 'cards') {
                bodyHtml = `
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:18px;">
                        ${entries.map(row => {
                            const headCol = visibleCols[0];
                            const restCols = visibleCols.slice(1);
                            return `
                                <div class="card" style="padding:20px; border-top:4px solid var(--primary);">
                                    <h4 style="color:var(--primary-dark); font-size:16.5px; margin:0 0 10px;">${renderCustomCellHtml(row, headCol)}</h4>
                                    <div style="display:flex; flex-direction:column; gap:6px; font-size:13.5px;">
                                        ${restCols.map(c => `
                                            <div style="display:flex; justify-content:space-between; gap:10px; border-bottom:1px dashed #e2e8f0; padding-bottom:4px;">
                                                <span style="color:var(--text-light);">${esc(field(c, 'label') || c.key)}</span>
                                                <span style="font-weight:600; text-align:right;">${renderCustomCellHtml(row, c)}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `;
            } else if (style === 'key_value') {
                bodyHtml = `
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">
                        ${entries.flatMap(row => visibleCols.map(c => `
                            <div class="card" style="padding:16px 18px; border-left:4px solid var(--secondary);">
                                <div style="font-size:12.5px; color:var(--text-light); margin-bottom:4px;">${esc(field(c, 'label') || c.key)}</div>
                                <div style="font-size:18px; font-weight:700; color:var(--primary-dark);">${renderCustomCellHtml(row, c)}</div>
                            </div>
                        `)).join('')}
                    </div>
                `;
            } else {
                bodyHtml = `
                    <div class="card" style="padding:24px;">
                        <div class="table-responsive">
                            <table class="gov-table">
                                <thead>
                                    <tr>
                                        <th style="width:60px;">${esc(t('lu.sn'))}</th>
                                        ${visibleCols.map(c => `<th>${esc(field(c, 'label') || c.key)}</th>`).join('')}
                                    </tr>
                                </thead>
                                <tbody>
                                    ${entries.map((row, idx) => `
                                        <tr>
                                            <td>${esc(num(idx + 1))}</td>
                                            ${visibleCols.map(c => `<td>${renderCustomCellHtml(row, c)}</td>`).join('')}
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
            }

            return `
                <section class="section ${altClass}">
                    <div class="container">
                        <div class="section-header text-left" style="margin-bottom:20px;">
                            <span class="section-tag"><i class="fas fa-layer-group"></i> ${esc(title)}</span>
                            <h2>${esc(title)}</h2>
                            ${desc ? `<p>${esc(desc)}</p>` : ''}
                            <div class="section-divider"></div>
                        </div>
                        ${bodyHtml}
                    </div>
                </section>
            `;
        }).join('');
    }

    function renderFinancialsInto(containerEl, wrapperEl, isCardStyle) {
        if (!containerEl || !wrapperEl) return;
        const b = pageState.bootstrap;
        const rows = ((b && b.financials) || []).filter(r => r && r.is_visible !== 0 && r.is_visible !== false);
        if (!isShown('show_financial_summary') || !rows.length) {
            wrapperEl.style.display = 'none';
            containerEl.innerHTML = '';
            return;
        }
        wrapperEl.style.display = '';
        const isEn = window.I18N.getLang() === 'en';
        const prof = b && b.projectProfile;
        const summaryCards = [];
        if (prof && prof.total_cost_npr) {
            summaryCards.push([isEn ? 'Total Project Cost' : 'कुल आयोजना लागत', formatNpr(prof.total_cost_npr), 'fa-coins', 'var(--primary)']);
        }
        if (prof && prof.municipal_seed_pct) {
            summaryCards.push([isEn ? 'Municipal Seed Share' : 'नगरपालिका बिँज पूँजी', `${num(prof.municipal_seed_pct)}%`, 'fa-landmark', '#0f766e']);
        }
        if (prof && prof.tdf_loan_pct) {
            summaryCards.push([isEn ? 'TDF Loan Share' : 'TDF ऋण हिस्सा', `${num(prof.tdf_loan_pct)}%`, 'fa-hand-holding-usd', '#d97706']);
        }
        if (prof && prof.federal_grant_npr) {
            summaryCards.push([isEn ? 'Federal Grant / Park' : 'संघीय अनुदान / पार्क', formatNpr(prof.federal_grant_npr), 'fa-tree', '#059669']);
        }

        const kpiHtml = summaryCards.length ? `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:14px; margin-bottom:20px;">
                ${summaryCards.map(([lbl, val, ic, col]) => `
                    <div class="card" style="padding:16px 18px; border-top:4px solid ${col};">
                        <div style="font-size:12.5px; color:var(--text-light); display:flex; align-items:center; gap:6px;">
                            <i class="fas ${ic}" style="color:${col};"></i> ${esc(lbl)}
                        </div>
                        <div style="font-size:19px; font-weight:800; color:var(--primary-dark); margin-top:4px;">${esc(val)}</div>
                    </div>
                `).join('')}
            </div>
        ` : '';

        const tableHtml = `
            <div class="table-responsive">
                <table class="gov-table">
                    <thead>
                        <tr>
                            <th>${esc(t('lu.sn'))}</th>
                            <th>${esc(t('fin.title'))}</th>
                            <th>${esc(t('fin.type'))}</th>
                            <th>${esc(t('fin.fiscalYear'))}</th>
                            <th>${esc(t('fin.planned'))}</th>
                            <th>${esc(t('fin.actual'))}</th>
                            <th>${esc(t('fin.share'))}</th>
                            <th>${esc(t('fin.status'))}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map((r, i) => {
                            const typeKey = `fin.type.${String(r.record_type || '').toLowerCase()}`;
                            const typeLabel = t(typeKey, r.record_type || '-');
                            return `
                                <tr>
                                    <td>${esc(num(i + 1))}</td>
                                    <td>
                                        <strong>${esc(field(r, 'title'))}</strong>
                                        ${field(r, 'category') ? `<div style="font-size:12px; color:var(--text-light);">${esc(field(r, 'category'))}</div>` : ''}
                                    </td>
                                    <td><span class="badge-ongoing">${esc(typeLabel)}</span></td>
                                    <td>${esc(num(r.fiscal_year_bs || '-'))}</td>
                                    <td>${esc(r.planned_amount_npr ? formatNpr(r.planned_amount_npr) : '-')}</td>
                                    <td>${esc(r.actual_amount_npr ? formatNpr(r.actual_amount_npr) : '-')}</td>
                                    <td>${esc(r.percentage ? `${num(r.percentage)}%` : '-')}</td>
                                    <td>${esc(field(r, 'status') || '-')}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        if (isCardStyle) {
            containerEl.innerHTML = `
                <div class="card" style="padding:28px;">
                    <h3 style="color:var(--primary-dark); font-size:20px; margin-bottom:16px; border-bottom:2px solid var(--border); padding-bottom:10px;">
                        <i class="fas fa-coins" style="color:var(--secondary); margin-right:8px;"></i>
                        ${esc(t('about.financialsHeading'))}
                    </h3>
                    ${kpiHtml}
                    ${tableHtml}
                </div>
            `;
        } else {
            containerEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-coins"></i> ${esc(t('about.financialsTag'))}</span>
                    <h2>${esc(t('about.financialsHeading'))}</h2>
                    <div class="section-divider"></div>
                </div>
                ${kpiHtml}
                <div class="card" style="padding:24px;">${tableHtml}</div>
            `;
        }
    }

    function renderAboutProjectProfile() {
        const card = document.getElementById('aboutProfileCard');
        if (!card) return;
        if (!isShown('show_project_profile')) {
            card.style.display = 'none';
            return;
        }
        card.style.display = '';
        const prof = pageState.bootstrap && pageState.bootstrap.projectProfile;
        if (!prof) return;
        const isEn = window.I18N.getLang() === 'en';
        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el && val) el.textContent = val;
        };
        const name = field(prof, 'project_name');
        const phase = field(prof, 'phase');
        setTxt('aboutProfName', name ? (phase ? `${name} (${phase})` : name) : '');
        setTxt('aboutProfLoc', field(prof, 'location') || [field(prof, 'municipality'), prof.ward_no].filter(Boolean).join('-'));
        setTxt('aboutProfArea', formatProjectTotalArea(prof));

        const benParts = [];
        if (prof.original_parcels) benParts.push(`${num(prof.original_parcels)} ${isEn ? 'Original Parcels' : 'साबिक कित्ता'}`);
        if (prof.beneficiary_families) benParts.push(`${num(prof.beneficiary_families)} ${isEn ? 'Beneficiary Families' : 'प्रत्यक्ष लाभग्राही परिवार'}`);
        setTxt('aboutProfBen', benParts.join(' / '));

        if (prof.total_cost_npr) {
            const crore = (Number(prof.total_cost_npr) / 10000000).toFixed(2);
            setTxt('aboutProfCost', `${formatNpr(prof.total_cost_npr)} (${isEn ? `NPR ${crore} Cr` : `रु. ${num(crore)} करोड`})`);
        }
        const gazDate = isEn ? (prof.gazette_date_ad || prof.gazette_date_bs) : (prof.gazette_date_bs || prof.gazette_date_ad);
        if (gazDate) setTxt('aboutProfGaz', `${num(gazDate)} (${isEn ? 'Nepal Gazette' : 'नेपाल राजपत्र'})`);

        const finParts = [];
        if (prof.municipal_seed_pct) finParts.push(`${isEn ? 'Vyas Mun.' : 'व्यास न.पा.'} (${num(prof.municipal_seed_pct)}%)`);
        if (prof.tdf_loan_pct) finParts.push(`${isEn ? 'TDF Loan' : 'TDF ऋण'} (${num(prof.tdf_loan_pct)}%)`);
        setTxt('aboutProfFin', finParts.join(', '));

        const statusRow = document.getElementById('aboutProfStatusRow');
        const statusText = field(prof, 'project_status');
        if (statusRow && statusText) {
            statusRow.style.display = '';
            setTxt('aboutProfStatus', statusText);
        }
    }

    function renderAboutContributionRules() {
        const sec = document.getElementById('aboutContributionSection');
        const cont = document.getElementById('aboutContributionContainer');
        if (!sec || !cont) return;
        const b = pageState.bootstrap;
        const rules = ((b && b.contributionRules) || []).filter(r => r && r.is_visible !== 0 && r.is_visible !== false);
        if (!isShown('show_contribution_rules') || !rules.length) {
            sec.style.display = 'none';
            cont.innerHTML = '';
            return;
        }
        sec.style.display = '';
        const isEn = window.I18N.getLang() === 'en';
        cont.innerHTML = `
            <div class="section-header">
                <span class="section-tag"><i class="fas fa-ruler-combined"></i> ${esc(t('about.contributionTag'))}</span>
                <h2>${esc(t('about.contributionHeading'))}</h2>
                <div class="section-divider"></div>
            </div>
            <div class="card" style="padding:24px;">
                <div class="table-responsive">
                    <table class="gov-table">
                        <thead>
                            <tr>
                                <th>${esc(t('lu.sn'))}</th>
                                <th>${esc(t('contrib.rule'))}</th>
                                <th>${esc(t('contrib.roadWidth'))}</th>
                                <th>${esc(t('contrib.plotRange'))}</th>
                                <th>${esc(t('contrib.deduction'))}</th>
                                <th>${esc(t('contrib.description'))}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rules.map((r, i) => `
                                <tr>
                                    <td>${esc(num(i + 1))}</td>
                                    <td><strong>${esc(field(r, 'rule_name'))}</strong></td>
                                    <td>${esc(r.road_width_m ? `${num(r.road_width_m)} ${isEn ? 'm' : 'मि.'}` : '-')}</td>
                                    <td>${esc(field(r, 'plot_size_range') || '-')}</td>
                                    <td><span class="badge-ongoing">${esc(r.deduction_pct !== undefined && r.deduction_pct !== null ? `${num(r.deduction_pct)}%` : '-')}</span></td>
                                    <td>${esc(field(r, 'description') || '-')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderAboutHighlights() {
        renderAboutProjectProfile();
        renderFinancialsInto(
            document.getElementById('aboutFinancialsContainer'),
            document.getElementById('aboutFinancialsSection'),
            false
        );
        renderAboutContributionRules();
        renderCustomSectionsForPage('about');
        const isEn = window.I18N.getLang() === 'en';
        const pillarsEl = document.getElementById('aboutPillarsContainer');
        if (pillarsEl) {
            const pillars = isEn ? [
                ['१', '1', 'Autonomous & Inclusive Governance', 'Local residents lead an independent Users’ Committee with Ward Chair as facilitator and a stable municipal PIU from start to finish.'],
                ['२', '2', 'Social Feasibility & Trust Building', 'Visual learning exposure visits to successful projects (e.g., Bhaktapur) paired with all-party & indigenous community consensus.'],
                ['३', '3', 'Legal & Technical Readiness', 'Pre-verifying Land Revenue & Survey records before planning and resolving Guthi land provisions early at DPR stage.'],
                ['४', '4', 'Construction Accountability', 'Prioritizing local contractors where feasible, enforcing strict timelines, and active monitoring to prevent loan interest burden.'],
                ['५', '5', 'Social Sensitivity & Flexible Policy', 'Flexible land-freeze waivers for urgent sales or banking collateral during emergencies to maintain community goodwill.'],
                ['६', '6', 'Municipal Procedures & Ownership', 'Clear municipal bylaws and institutional responsibility frameworks turning one-off projects into permanent city capability.']
            ] : [
                ['१', '१', 'स्वायत्त र समावेशी संस्थागत संरचना', 'जनप्रतिनिधिभन्दा स्थानीय बासिन्दाले नेतृत्व गर्ने स्वतन्त्र उपभोक्ता समिति, वडा अध्यक्ष सहजकर्ता र सुरुदेखि अन्त्यसम्म स्थिर PIU।'],
                ['२', '२', 'सामाजिक सम्भाव्यता र विश्वासको वातावरण', 'सफल आयोजना (भक्तपुर) को प्रत्यक्ष अवलोकन भ्रमण तथा सर्वदलीय एवं आदिवासी (दरै, बोटे) र महिलाको अर्थपूर्ण सहमति।'],
                ['३', '३', 'पूर्व-तयारी: कानुनी र प्राविधिक गांठो फुकाउने', 'योजना निर्माण अघि नै मालपोत–नापी अभिलेख र फिल्ड जग्गा जुधाएर प्रमाणिकरण तथा गुठी जग्गाको DPR चरणमै समाधान।'],
                ['४', '४', 'निर्माण व्यवस्थापन र ठेकेदार उत्तरदायित्व', 'स्थानीय निर्माण व्यवसायीलाई प्राथमिकता, समय सीमा पालना र ऋणको ब्याज भार बढ्न नदिन कडा अनुगमन प्रणाली।'],
                ['५', '५', 'सामाजिक संवेदनशीलता र लचिलो नीति', 'जग्गा रोक्का अवधिमा पनि आपतकालीन बिक्री, हक हस्तान्तरण वा धितो प्रयोजनमा लचिलो नीति र राहत व्यवस्था।'],
                ['६', '६', 'कार्यविधि निर्माण र संस्थागत स्वामित्व', 'पालिका स्तरमा स्पष्ट कार्यविधि र जिम्मेवारी निर्धारण गरी अस्थायी आयोजनाबाट स्थायी नगर प्रणालीको विकास।']
            ];
            pillarsEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-columns"></i> ${isEn ? 'Replication Blueprint' : 'अनुकरणयोग्य नमुना'}</span>
                    <h2>${isEn ? '6-Pillar Replication Model for Nepalese Municipalities' : 'अन्य स्थानीय तहका लागि अनुकरणयोग्य ६ आधारस्तम्भ'}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="pillar-grid">
                    ${pillars.map(([, n, title, desc]) => `
                        <div class="pillar-item">
                            <span class="pillar-num">${esc(n)}</span>
                            <h4>${esc(title)}</h4>
                            <p>${esc(desc)}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        const chEl = document.getElementById('aboutChallengesContainer');
        if (chEl) {
            const rows = isEn ? [
                ['Construction Delays & Land Freeze', '1.5-year construction delay impacted farming and transactions', 'Strict Monitoring & Flexible Policy', 'Permanent PIU supervision + emergency sale/banking waivers'],
                ['Survey–Land Revenue Record Mismatch', 'Discrepancies across paper Lalpurja, Shresta, and field areas', 'Continuous Record Verification', 'Proactive cadastral matching & Shresta reconciliation'],
                ['Staff Transfers & Coordination Friction', 'Frequent official transfers slowed multi-agency alignment', 'Institutional Coordination & Permanent PIU', 'Active Project Management Sub-Committee + stable local PIU'],
                ['Guthi Land Legal Ambiguity', 'Legal complexity around compensation and plot return', 'Addressed via Ordinance', 'Resolved through updated legal ordinance provisions'],
                ['Limited Budget vs. Contribution Load', 'Keeping landowner contribution low constrained broader upgrades', '30% Municipal Seed + Pilot Scale', '30% Vyas co-investment across manageable 262-Ropani pilot'],
                ['Past Failures & Initial Distrust', 'Skepticism stemming from earlier stalled Ranigaun attempt', 'Autonomous Committee & Transparency', 'Inclusive committee, exposure visits & continuous public hearings']
            ] : [
                ['निर्माण ढिलाइ र जग्गा रोक्का', '१.५ वर्ष ढिलाइले खेतीपाती र बेचबिखन प्रभावित', 'अनुगमन र लचिलो नीति', 'स्थायी PIU सुपरिवेक्षण; संकटमा बिक्री/बैंकिङ प्रयोजन छुट'],
                ['नापी–मालपोत अभिलेख असङ्गति', 'पुर्जा, स्रेस्ता र क्षेत्रफलमा कागजी तथा फिल्ड फरकपन', 'निरन्तर अभिलेख जाँच र स्रेस्ता मिलान', 'तथ्याङ्क जुधाएर समयमै स्रेस्ता मिलान कार्य'],
                ['सरुवा र समन्वय जटिलता', 'अधिकारीहरूको बारम्बार सरुवाले काममा सुस्तता', 'संस्थागत समन्वय र स्थायी PIU', 'सक्रिय आयोजना व्यवस्थापन समिति र स्थिर प्राविधिक इकाई'],
                ['गुठी जग्गाको कानुनी अन्योल', 'मुआब्जा र घडेरी फिर्ता प्रक्रियामा कानुनी कठिनाइ', 'अध्यादेशबाट सम्बोधन', 'हाल कानुनी अध्यादेशमार्फत सम्बोधन गरिएको'],
                ['पूर्वाधार र योगदान सीमितता', 'योगदान घटाउन पूर्वाधार साँघुरिनुपरेको अवस्था', '३०% लगानी र पाइलट चरण', 'पालिकाको ३०% बीज पूँजी; २६१–२६२ रोपनी पाइलट कार्यान्वयन'],
                ['विगतका असफलता र अविश्वास', 'पुराना असफलताले दोस्रो चरणमा शङ्का र विरोध', 'स्वायत्त समिति र पारदर्शिता', 'समावेशी समिति, अवलोकन भ्रमण र निरन्तर सार्वजनिक सुनुवाइ']
            ];
            chEl.innerHTML = `
                <div class="section-header">
                    <span class="section-tag"><i class="fas fa-tools"></i> ${isEn ? 'Challenges & Solutions' : 'चुनौती र समाधान'}</span>
                    <h2>${isEn ? 'Turning Field Challenges into Practical Solutions' : 'सामना गरिएका चुनौतीलाई व्यावहारिक समाधानमा बदल्दै'}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="challenge-grid">
                    ${rows.map(([cT, cD, sT, sD]) => `
                        <div class="challenge-row">
                            <div class="challenge-side">
                                <strong>${esc(cT)}</strong>
                                <span>${esc(cD)}</span>
                            </div>
                            <div class="challenge-arrow"><i class="fas fa-arrow-right"></i></div>
                            <div class="solution-side">
                                <strong>${esc(sT)}</strong>
                                <span>${esc(sD)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    }

    /* ========================================================================
       3. PROGRESS PAGE (progress.html) — Outputs, Road Bars, Specs, Contracts & Milestones
       (Legacy summary banner & 4 percentage KPI cards intentionally removed)
       ======================================================================== */
    function renderProgress() {
        const data = pageState.progressData;
        const isEn = window.I18N.getLang() === 'en';

        // 1. Direct Outputs Strip (PPT Slide 9)
        const outEl = document.getElementById('progressOutputsSection');
        if (outEl) {
            const tiles = isEn ? [
                ['347 → 231', 'Original Parcels to Beneficiaries', 'Serviced residential plots returned to 231 families', ''],
                ['67.86%', 'Developed Residential Plots', '178-2-3-3 Ropani (90,647.49 sq.m.)', 'accent-teal'],
                ['8.05%', 'Public Open Space & Park', '21-2-0-4 Ropani (10,754.28 sq.m.)', 'accent-teal'],
                ['4,191 m', 'Blacktopped Road Network', '8m, 7m, 6m & 4m widths with RCC tick-drains', ''],
                ['7,428 m', 'Closed-Loop Water Network', 'HDPE 75mm (610m) & 63mm (6,818m)', 'accent-amber'],
                ['NPR 3 Cr', 'Federal DUDBC Park Tender', 'Open space park & amenities via DUDBC Kaski', 'accent-amber']
            ] : [
                ['३४७ → २३१', 'साबिक कित्ता र लाभग्राही संख्या', '२३१ प्रत्यक्ष लाभग्राही परिवारलाई विकसित घडेरी फिर्ता', ''],
                ['६७.८६%', 'विकसित निजी घडेरी क्षेत्रफल', '१७८-२-३-३ रोपनी (९०,६४७.४९ व.मि.)', 'accent-teal'],
                ['८.०५%', 'खुल्ला सार्वजनिक क्षेत्र', '२१-२-०-४ रोपनी (१०,७५४.२८ व.मि.)', 'accent-teal'],
                ['४,१९१ मि.', 'सडक तथा ढल सञ्जाल', '८, ७, ६ र ४ मि. चौडाइका कालोपत्रे सडक', ''],
                ['७,४२८ मि.', 'खानेपानी पाइप सञ्जाल', 'HDPE 75mm (६१० मि.) र 63mm (६,८१८ मि.)', 'accent-amber'],
                ['रु. ३ करोड', 'DUDBC खुल्ला क्षेत्र पार्क टेन्डर', 'संघीय शहरी विकास कार्यालय कास्कीमार्फत', 'accent-amber']
            ];
            outEl.innerHTML = `
                <div class="section-header text-left" style="margin-bottom:22px;">
                    <span class="section-tag"><i class="fas fa-cubes"></i> ${isEn ? 'Direct Project Outputs' : 'प्रत्यक्ष प्रतिफल (Outputs)'}</span>
                    <h2>${isEn ? 'Key Physical Outputs & Infrastructure Footprint' : 'आयोजनाका प्रत्यक्ष प्रतिफल तथा भौतिक उपलब्धि'}</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="outputs-strip">
                    ${tiles.map(([val, label, sub, cls]) => `
                        <div class="output-tile ${cls}">
                            <div class="output-value">${esc(val)}</div>
                            <div class="output-label">${esc(label)}</div>
                            <div class="output-sub">${esc(sub)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // 2. Road Network Width Breakdown (PPT Slide 9)
        const roadEl = document.getElementById('progressRoadSection');
        if (roadEl) {
            const roads = [
                { label: isEn ? '6m Internal Road' : '६ मिटर आन्तरिक सडक', meters: 2220, pct: 100 },
                { label: isEn ? '7m Collector Road' : '७ मिटर सडक', meters: 1215, pct: 54.7 },
                { label: isEn ? '8m Main Road' : '८ मिटर मुख्य सडक', meters: 422, pct: 19.0 },
                { label: isEn ? '4m Branch Road' : '४ मिटर शाखा सडक', meters: 334, pct: 15.0 }
            ];
            roadEl.innerHTML = `
                <div class="road-bars">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                        <h3 style="color:var(--primary-dark); font-size:18.5px; margin:0;">
                            <i class="fas fa-road" style="color:var(--secondary); margin-right:8px;"></i>
                            ${isEn ? 'Road Network Breakdown (Total: 4,191 m)' : 'सडक सञ्जाल वर्गीकरण (कुल ४,१९१ मि.)'}
                        </h3>
                        <span class="badge-ongoing">${isEn ? '1,270 sq.ft Pre-Fab PIU Office Operational' : '१,२७० व.फिट Pre-Fab कार्यालय सञ्चालनमा'}</span>
                    </div>
                    ${roads.map(r => `
                        <div class="road-bar-row">
                            <div class="road-bar-label">${esc(r.label)}</div>
                            <div class="road-bar-track"><div class="road-bar-fill" style="width:${r.pct}%;"></div></div>
                            <div class="road-bar-val">${esc(num(r.meters))} ${isEn ? 'm' : 'मि.'}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        if (!data) return;

        // 3. Dynamic Specs Table
        const specsBody = document.getElementById('progressSpecsBody');
        const specs = data.specs || [];
        if (specsBody) {
            specsBody.innerHTML = specs.length ? specs.map((sp, i) => `
                <tr>
                    <td>${esc(num(i + 1))}</td>
                    <td><strong>${esc(field(sp, 'title'))}</strong></td>
                    <td>${esc(field(sp, 'description'))}</td>
                    <td><strong>${esc(num(field(sp, 'quantity') || '-'))}</strong></td>
                    <td>${statusBadgeHtml(sp.status_code || 'ongoing')} <small style="color:var(--text-light); display:block;">${esc(num(field(sp, 'status')))}</small></td>
                </tr>
            `).join('') : `<tr><td colspan="5" class="text-center">${esc(t('common.noData'))}</td></tr>`;
        }

        // 4. Dynamic Contracts Table
        const contractsBody = document.getElementById('progressContractsBody');
        const contracts = data.contracts || [];
        if (contractsBody) {
            contractsBody.innerHTML = contracts.length ? contracts.map(c => `
                <tr>
                    <td><strong>${esc(field(c, 'title'))}</strong></td>
                    <td><strong>${esc(field(c, 'contractor'))}</strong></td>
                    <td>${esc(field(c, 'address'))}</td>
                    <td>${esc(num(c.tender_date_bs || '-'))}</td>
                    <td>${esc(num(c.contract_date_bs || '-'))}</td>
                    <td>${esc(field(c, 'description'))} ${c.quantity_ne || c.quantity_en ? `<span class="badge-ongoing" style="margin-left:6px;">${esc(num(field(c, 'quantity')))}</span>` : ''}</td>
                </tr>
            `).join('') : `<tr><td colspan="6" class="text-center">${esc(t('common.noData'))}</td></tr>`;
        }

        // 5. Dynamic Milestones Timeline
        const msEl = document.getElementById('progressMilestonesList');
        const milestones = data.milestones || [];
        if (msEl) {
            msEl.innerHTML = milestones.length ? milestones.map(m => {
                const cls = String(m.status_code || 'completed').toLowerCase() === 'active' ? 'active' : 'completed';
                const dStr = isEn ? (m.date_ad || m.date_bs) : (m.date_bs || m.date_ad);
                return `
                    <div class="timeline-item ${cls}">
                        <div class="timeline-dot"></div>
                        <span class="timeline-date">${esc(num(dStr || ''))}</span>
                        <h4 class="timeline-title">${esc(field(m, 'title'))}</h4>
                        <p style="font-size:14px; color:var(--text-medium);">${esc(field(m, 'description'))}</p>
                    </div>
                `;
            }).join('') : `<p>${esc(t('common.noData'))}</p>`;
        }

        // 6. Way Forward Roadmap Card
        const wfEl = document.getElementById('progressWayForward');
        if (wfEl) {
            if (!isShown('show_way_forward')) {
                wfEl.style.display = 'none';
                wfEl.innerHTML = '';
            } else {
                wfEl.style.display = '';
                wfEl.innerHTML = `
                    <div class="wayforward-band" style="border-radius:var(--radius); padding:34px 28px;">
                        <div class="section-header text-left" style="margin-bottom:22px;">
                            <span class="section-tag"><i class="fas fa-forward"></i> ${isEn ? 'Next Horizon' : 'आगामी विस्तार योजना'}</span>
                            <h2>${isEn ? 'Institutional Strengthening & Phase II Expansion' : 'संस्थागत सुदृढीकरण तथा भावी बृहत् आयोजना'}</h2>
                        </div>
                        <div class="wayforward-grid">
                            <div class="wayforward-card">
                                <span class="wayforward-stat">${isEn ? '1,536 Ropani • Ward 10' : '१,५३६ रोपनी • वडा नं. १०'}</span>
                                <h3>${isEn ? 'Greater Baireni Phase II' : 'बृहत् बैरेनी जग्गा एकीकरण (दोस्रो चरण)'}</h3>
                                <p>${isEn ? 'Detailed Project Report (DPR) advancing via DUDBC across ~1,536 Ropani.' : 'DUDBC मार्फत DPR तयारी प्रक्रिया अघि बढेको करिब १,५३६ रोपनी क्षेत्रफल।'}</p>
                            </div>
                            <div class="wayforward-card">
                                <span class="wayforward-stat">${isEn ? '700 Ropani • Ward 5' : '७०० रोपनी • वडा नं. ५'}</span>
                                <h3>${isEn ? 'Manhungkot Tourist Village' : 'मानहुँकोट पर्यटकीय ग्राम (वडा ५)'}</h3>
                                <p>${isEn ? 'Planned ~700 Ropani eco-tourism settlement led by Vyas Municipality PIU.' : 'व्यास नगरपालिकाको आफ्नै PIU मार्फत करिब ७०० रोपनीमा पर्यटकीय ग्राम विकास तयारी।'}</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        // 7. Financial Overview & Custom Datasets
        renderFinancialsInto(
            document.getElementById('progressFinancialsSection'),
            document.getElementById('progressFinancialsSection'),
            true
        );
        renderCustomSectionsForPage('progress');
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

    function renderMapBoundariesAndGps() {
        const b = pageState.bootstrap;
        const prof = b && b.projectProfile;
        if (!prof) return;

        const gpsEl = document.getElementById('mapGpsCoords');
        if (gpsEl && prof.gps_lat && prof.gps_lng) {
            gpsEl.textContent = `27°59'50.2"N, 84°15'14.2"E (${prof.gps_lat}, ${prof.gps_lng})`;
        }
        const gmapLink = document.getElementById('mapGmapLink');
        if (gmapLink && sanitizeHref(prof.google_maps_url)) {
            gmapLink.href = sanitizeHref(prof.google_maps_url);
        }

        const listEl = document.getElementById('mapBoundariesList');
        if (listEl) {
            const items = [
                { key: 'bound.east', val: field(prof, 'boundary_east'), color: '#2980b9', labelColor: 'var(--primary)' },
                { key: 'bound.west', val: field(prof, 'boundary_west'), color: '#e74c3c', labelColor: 'var(--accent-dark)' },
                { key: 'bound.north', val: field(prof, 'boundary_north'), color: '#27ae60', labelColor: 'var(--success-dark)' },
                { key: 'bound.south', val: field(prof, 'boundary_south'), color: '#d4ac0d', labelColor: '#92400e' }
            ].filter(x => x.val);
            if (items.length) {
                listEl.innerHTML = items.map(it => `
                    <div style="padding:9px 12px; background:#f8fafc; border-radius:6px; border-left:3px solid ${it.color};">
                        <strong style="color:${it.labelColor};">${esc(t(it.key))}:</strong><br>${esc(it.val)}
                    </div>
                `).join('');
            }
        }
    }

    function renderMapLandUseTable() {
        renderMapBoundariesAndGps();
        renderCustomSectionsForPage('map');

        const thead = document.getElementById('mapLandUseHead');
        const tbody = document.getElementById('mapLandUseBody');
        const b = pageState.bootstrap;
        if (!tbody || !b) return;

        const dc = getDisplayConfig();
        const showSqm = dc.lu_show_sqm !== false;
        const showRapd = dc.lu_show_rapd !== false;
        const showBkd = dc.lu_show_bkd === true;
        const showPct = dc.lu_show_percentage !== false;
        const showPlots = dc.lu_show_plot_count === true;
        const showDesc = dc.lu_show_description !== false;

        const cols = [
            { key: 'sn', label: t('lu.sn') },
            { key: 'name', label: t('lu.category') }
        ];
        if (showSqm) cols.push({ key: 'sqm', label: t('lu.sqm') });
        if (showRapd) cols.push({ key: 'rapd', label: t('lu.rapd') });
        if (showBkd) cols.push({ key: 'bkd', label: t('lu.bkd') });
        if (showPct) cols.push({ key: 'pct', label: t('lu.pct') });
        if (showPlots) cols.push({ key: 'plots', label: t('lu.plots') });
        if (showDesc) cols.push({ key: 'desc', label: t('lu.purpose') });

        if (thead) {
            thead.innerHTML = `<tr>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr>`;
        }

        const rawRows = b.land_use || b.landUse || [];
        const rows = rawRows.filter(item => item && item.is_visible !== 0 && item.is_visible !== false);
        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="${cols.length}" class="text-center text-muted">${esc(t('common.noData'))}</td></tr>`;
            return;
        }

        const colors = ['#27ae60', '#2980b9', '#16a085', '#e67e22', '#64748b'];
        const isEn = window.I18N.getLang() === 'en';
        let totalSqm = 0;
        let totalPct = 0;
        let totalPlots = 0;

        const bodyHtml = rows.map((item, idx) => {
            const sqmNum = parseAreaSqm(item.area_sqm || item.sqm || 0);
            const pctNum = Number(item.percentage !== undefined ? item.percentage : (item.percent || 0));
            const plotNum = Number(item.plot_count || 0);
            totalSqm += sqmNum;
            totalPct += Number.isFinite(pctNum) ? pctNum : 0;
            totalPlots += Number.isFinite(plotNum) ? plotNum : 0;

            const sqmStr = sqmNum > 0
                ? num(sqmNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
                : '-';
            const rapdStr = getRowRapd(item, sqmNum) || '-';
            const bkdStr = getRowBkd(item, sqmNum) || '-';

            const cells = [
                `<td>${esc(num(idx + 1))}</td>`,
                `<td><strong>${esc(field(item, 'name') || field(item, 'category') || field(item, 'title'))}</strong></td>`
            ];
            if (showSqm) cells.push(`<td>${esc(sqmStr)}</td>`);
            if (showRapd) cells.push(`<td><strong>${esc(num(rapdStr))}</strong></td>`);
            if (showBkd) cells.push(`<td><strong>${esc(num(bkdStr))}</strong></td>`);
            if (showPct) cells.push(`<td><span style="color:${esc(item.color || colors[idx % colors.length])}; font-weight:700;">${esc(num(pctNum))}%</span></td>`);
            if (showPlots) cells.push(`<td>${esc(plotNum > 0 ? num(plotNum) : '-')}</td>`);
            if (showDesc) cells.push(`<td>${esc(field(item, 'description') || field(item, 'purpose') || '')}</td>`);
            return `<tr>${cells.join('')}</tr>`;
        }).join('');

        // Compute totals dynamically via window.NepalArea
        const totalSqmFormatted = num(totalSqm.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        let totalRapd = '-';
        let totalBkd = '-';
        if (totalSqm > 0 && window.NepalArea) {
            if (typeof window.NepalArea.sqmToRapd === 'function') {
                const convR = window.NepalArea.sqmToRapd(totalSqm);
                totalRapd = convR ? (isEn ? convR.en : convR.ne) : '-';
            }
            if (typeof window.NepalArea.sqmToBkd === 'function') {
                const convB = window.NepalArea.sqmToBkd(totalSqm);
                totalBkd = convB ? (isEn ? convB.en : convB.ne) : '-';
            }
        }

        const totalCells = [
            `<td colspan="2" style="text-align:right;"><strong>${esc(t('lu.total'))}</strong></td>`
        ];
        if (showSqm) totalCells.push(`<td><strong>${esc(totalSqmFormatted)}</strong></td>`);
        if (showRapd) totalCells.push(`<td><strong>${esc(num(totalRapd))}</strong></td>`);
        if (showBkd) totalCells.push(`<td><strong>${esc(num(totalBkd))}</strong></td>`);
        if (showPct) totalCells.push(`<td><strong>${esc(num(`${totalPct.toFixed(2)}%`))}</strong></td>`);
        if (showPlots) totalCells.push(`<td><strong>${esc(totalPlots > 0 ? num(totalPlots) : '-')}</strong></td>`);
        if (showDesc) totalCells.push(`<td>${esc(t('lu.totalDesc'))}</td>`);

        tbody.innerHTML = bodyHtml + `
            <tr style="background:#f4f7fb; font-weight:700; border-top:2px solid var(--primary);">
                ${totalCells.join('')}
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
            const s = getNoticeSummary(n.id);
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
                        <div class="news-engagement-bar">
                            <button type="button" class="engage-btn news-like-btn ${s.likedByMe ? 'liked' : ''}" data-notice-id="${esc(n.id)}">
                                <i class="${s.likedByMe ? 'fas' : 'far'} fa-heart"></i>
                                <span>${esc(s.likedByMe ? t('news.liked') : t('news.like'))}</span>
                                <span class="engage-count">${esc(num(s.likes))}</span>
                            </button>
                            <button type="button" class="engage-btn news-comment-btn" data-notice-id="${esc(n.id)}">
                                <i class="far fa-comment-dots"></i>
                                <span>${esc(t('news.comments'))}</span>
                                <span class="engage-count">${esc(num(s.comments))}</span>
                            </button>
                            <div class="share-dropdown-wrap">
                                <button type="button" class="engage-btn news-share-toggle" data-notice-id="${esc(n.id)}">
                                    <i class="fas fa-share-nodes"></i>
                                    <span>${esc(t('news.share'))}</span>
                                    <span class="engage-count">${esc(num(s.shares))}</span>
                                </button>
                                ${buildShareMenuHtml(n.id, false)}
                            </div>
                        </div>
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

        grid.querySelectorAll('.news-comment-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = pageState.notices.find(x => String(x.id) === btn.dataset.noticeId);
                if (item) openNoticeModal(item, { scrollToDiscussion: true });
            });
        });

        wireShareAndEngageHandlers(grid);

        grid.querySelectorAll('[data-bm-type="notice"]').forEach(btn => {
            btn.addEventListener('click', () => window.API.toggleBookmark('notice', btn.dataset.bmId, btn));
        });
    }

    /* ========================================================================
       6. DOCUMENTS PAGE (documents.html)
       ======================================================================== */
    function formatDocCategoryLabel(cat) {
        const key = String(cat || '').toLowerCase();
        const isEn = window.I18N.getLang() === 'en';
        const known = {
            gazette: isEn ? 'Gazette' : 'राजपत्र / Gazette',
            directive: isEn ? 'Directives' : 'निर्देशिका / Directive',
            notice: isEn ? 'Notices' : 'सूचना / Notice',
            policy: isEn ? 'Policy' : 'नीति / Policy',
            tender: isEn ? 'Tender' : 'बोलपत्र / Tender'
        };
        if (known[key]) return known[key];
        return key.replace(/[-_]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
    }

    function syncDocumentFilterPills() {
        const container = document.getElementById('docFilterPills');
        if (!container) return;
        const existing = new Set(Array.from(container.querySelectorAll('.filter-pill')).map(b => String(b.dataset.cat || '').toLowerCase()));
        const customCats = [];
        pageState.documents.forEach(d => {
            const c = String(d.category || '').trim().toLowerCase();
            if (c && !existing.has(c) && !customCats.includes(c)) customCats.push(c);
        });
        customCats.forEach(c => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'filter-pill';
            btn.dataset.cat = c;
            btn.dataset.customCat = '1';
            btn.textContent = formatDocCategoryLabel(c);
            btn.addEventListener('click', () => {
                container.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                pageState.docFilter = btn.dataset.cat || 'all';
                renderDocuments();
            });
            container.appendChild(btn);
        });
        container.querySelectorAll('.filter-pill[data-custom-cat="1"]').forEach(b => {
            b.textContent = formatDocCategoryLabel(b.dataset.cat);
        });
    }

    function applyLegalFrameworkVisibility() {
        const legalCard = document.getElementById('legalFrameworkCard');
        if (legalCard) {
            legalCard.style.display = isShown('show_legal_framework') ? '' : 'none';
        }
    }

    function renderDocuments() {
        applyLegalFrameworkVisibility();
        syncDocumentFilterPills();
        renderCustomSectionsForPage('documents');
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
            const isExternal = hasFile && /^https?:\/\//i.test(url);
            const isPdf = hasFile && (/\.pdf(\?|$)/i.test(url) || String(d.mime_type || '').toLowerCase() === 'application/pdf');
            const isMit = String(d.title_en || d.title_ne || '').toLowerCase().includes('mit');
            const sizeLabel = d.file_size ? ` (${num(d.file_size)})` : '';
            const iconClass = d.icon || (isMit ? 'fas fa-university' : 'fas fa-file-pdf');
            return `
                <div class="doc-card ${isMit ? 'featured-doc' : ''}">
                    <div class="doc-card-left">
                        <div class="doc-icon" style="${isMit ? 'background:#fef3c7; color:#d97706;' : ''}">
                            <i class="${esc(iconClass)}"></i>
                        </div>
                        <div class="doc-info">
                            <h4>${esc(field(d, 'title'))}</h4>
                            <p>${esc(field(d, 'description'))}${esc(sizeLabel)}</p>
                            ${(d.published_date_bs || d.published_date) ? `<small style="color:var(--text-light);"><i class="far fa-calendar-alt"></i> ${esc(num(d.published_date_bs || d.published_date))}</small>` : ''}
                        </div>
                    </div>
                    <div class="doc-actions">
                        ${hasFile ? `
                            ${(!isExternal || isPdf) ? `
                                <a href="${esc(url)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : 'download'} class="btn btn-primary btn-sm">
                                    <i class="fas fa-download"></i> ${esc(t('common.download'))}
                                </a>
                            ` : ''}
                            <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="btn ${(!isExternal || isPdf) ? 'btn-outline-primary' : 'btn-primary'} btn-sm">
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

    let lightboxKeyBound = false;

    function initLightboxControls() {
        const lb = document.getElementById('galleryLightbox');
        if (!lb) return;
        document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
        document.getElementById('lightboxPrev')?.addEventListener('click', () => openLightbox(pageState.lightboxIndex - 1));
        document.getElementById('lightboxNext')?.addEventListener('click', () => openLightbox(pageState.lightboxIndex + 1));
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
        if (!lightboxKeyBound) {
            lightboxKeyBound = true;
            document.addEventListener('keydown', (e) => {
                const activeLb = document.getElementById('galleryLightbox');
                if (!activeLb || !activeLb.classList.contains('open')) return;
                if (e.key === 'Escape') closeLightbox();
                if (e.key === 'ArrowLeft') openLightbox(pageState.lightboxIndex - 1);
                if (e.key === 'ArrowRight') openLightbox(pageState.lightboxIndex + 1);
            });
        }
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

        if (form && !form.dataset.bound) {
            form.dataset.bound = '1';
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

        if (trackForm && !trackForm.dataset.bound) {
            trackForm.dataset.bound = '1';
            trackForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (trackInput && trackInput.value.trim()) {
                    trackTicket(trackInput.value.trim());
                }
            });
        }
    }

    /* ========================================================================
       PERSISTENT-HEADER SOFT ROUTER (PJAX) + API CACHE + PAGE LIFECYCLE
       Keeps #site-header & #site-footer 100% mounted across all public pages
       ======================================================================== */
    const PUBLIC_ROUTES = {
        '/': 'index',
        '/index': 'index',
        '/index.html': 'index',
        '/about': 'about',
        '/about.html': 'about',
        '/progress': 'progress',
        '/progress.html': 'progress',
        '/map': 'map',
        '/map.html': 'map',
        '/news': 'news',
        '/news.html': 'news',
        '/documents': 'documents',
        '/documents.html': 'documents',
        '/gallery': 'gallery',
        '/gallery.html': 'gallery',
        '/contact': 'contact',
        '/contact.html': 'contact'
    };

    const PREFETCH_URLS = [
        '/index.html',
        '/about.html',
        '/progress.html',
        '/map.html',
        '/news.html',
        '/documents.html',
        '/gallery.html',
        '/contact.html'
    ];

    const htmlCache = new Map();
    const inflightHtml = new Map();
    const apiCache = new Map();
    const API_CACHE_TTL_MS = 60 * 1000;

    let activePageLangHandler = null;
    let currentUserRef = null;
    let navToken = 0;
    let progressTimer = null;
    let currentRenderedCanon = '';
    let currentRenderedSearch = '';

    if (window.I18N) {
        window.I18N.onChange(() => {
            if (activePageLangHandler) activePageLangHandler();
            refreshOpenNoticeModalLang();
        });
    }

    function normalizePublicPath(pathname) {
        if (!pathname) return '/';
        const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
        return clean;
    }

    function getPublicPageFromUrl(urlObj) {
        if (!urlObj || urlObj.origin !== window.location.origin) return null;
        return PUBLIC_ROUTES[normalizePublicPath(urlObj.pathname)] || null;
    }

    function canonicalUrlForCache(urlObj) {
        const clean = normalizePublicPath(urlObj.pathname);
        return clean === '/' ? '/index.html' : (clean.endsWith('.html') ? clean : `${clean}.html`);
    }

    function ensurePageContentWrapper() {
        let wrapper = document.getElementById('page-content');
        if (wrapper) return wrapper;
        const header = document.getElementById('site-header');
        const footer = document.getElementById('site-footer');
        if (!header || !footer) return null;

        wrapper = document.createElement('main');
        wrapper.id = 'page-content';

        let node = header.nextSibling;
        header.parentNode.insertBefore(wrapper, node);
        while (node && node !== footer) {
            const next = node.nextSibling;
            if (node.nodeType === 1 && node.tagName === 'SCRIPT') {
                node = next;
                continue;
            }
            wrapper.appendChild(node);
            node = next;
        }
        return wrapper;
    }

    function ensureProgressBar() {
        let bar = document.getElementById('navProgressBar');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'navProgressBar';
            bar.className = 'nav-progress-bar';
            document.body.appendChild(bar);
        }
        return bar;
    }

    function startNavProgress() {
        clearTimeout(progressTimer);
        progressTimer = setTimeout(() => {
            const bar = ensureProgressBar();
            bar.classList.remove('done');
            bar.classList.add('active');
        }, 140);
    }

    function finishNavProgress() {
        clearTimeout(progressTimer);
        const bar = document.getElementById('navProgressBar');
        if (!bar || !bar.classList.contains('active')) return;
        bar.classList.remove('active');
        bar.classList.add('done');
        setTimeout(() => bar.classList.remove('done'), 220);
    }

    function fetchHtml(urlPath) {
        if (htmlCache.has(urlPath)) return Promise.resolve(htmlCache.get(urlPath));
        if (inflightHtml.has(urlPath)) return inflightHtml.get(urlPath);
        const p = fetch(urlPath, { credentials: 'same-origin' })
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            })
            .then(text => {
                htmlCache.set(urlPath, text);
                inflightHtml.delete(urlPath);
                return text;
            })
            .catch(err => {
                inflightHtml.delete(urlPath);
                throw err;
            });
        inflightHtml.set(urlPath, p);
        return p;
    }

    function prefetchUrl(href) {
        try {
            const urlObj = new URL(href, window.location.origin);
            if (!getPublicPageFromUrl(urlObj)) return;
            const key = canonicalUrlForCache(urlObj);
            if (!htmlCache.has(key) && !inflightHtml.has(key)) {
                fetchHtml(key).catch(() => {});
            }
        } catch (_) {}
    }

    function ensureStylesheets(parsedDoc) {
        const promises = [];
        const existingHrefs = new Set(
            Array.from(document.head.querySelectorAll('link[rel="stylesheet"]'))
                .map(el => new URL(el.getAttribute('href'), window.location.origin).pathname)
        );
        parsedDoc.head.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
            const href = link.getAttribute('href');
            if (!href) return;
            const abs = new URL(href, window.location.origin);
            if (abs.origin !== window.location.origin) return;
            if (existingHrefs.has(abs.pathname)) return;
            const newLink = document.createElement('link');
            newLink.rel = 'stylesheet';
            newLink.href = href;
            promises.push(new Promise(resolve => {
                newLink.onload = resolve;
                newLink.onerror = resolve;
                setTimeout(resolve, 1500);
            }));
            document.head.appendChild(newLink);
        });
        return promises.length ? Promise.all(promises) : Promise.resolve();
    }

    function extractPageContentFragment(parsedDoc) {
        const frag = document.createDocumentFragment();
        const srcWrapper = parsedDoc.getElementById('page-content');
        if (srcWrapper) {
            Array.from(srcWrapper.childNodes).forEach(n => frag.appendChild(document.importNode(n, true)));
            return frag;
        }
        const srcHeader = parsedDoc.getElementById('site-header');
        const srcFooter = parsedDoc.getElementById('site-footer');
        if (!srcHeader || !srcFooter) return null;

        let node = srcHeader.nextSibling;
        while (node && node !== srcFooter) {
            if (!(node.nodeType === 1 && node.tagName === 'SCRIPT')) {
                frag.appendChild(document.importNode(node, true));
            }
            node = node.nextSibling;
        }
        return frag;
    }

    async function fetchCachedApi(url, onFreshData) {
        const entry = apiCache.get(url);
        const now = Date.now();
        if (entry) {
            if (now - entry.ts > API_CACHE_TTL_MS) {
                window.API.request(url).then(fresh => {
                    apiCache.set(url, { data: fresh, ts: Date.now() });
                    if (onFreshData) onFreshData(fresh);
                }).catch(() => {});
            }
            return entry.data;
        }
        const data = await window.API.request(url);
        apiCache.set(url, { data, ts: Date.now() });
        return data;
    }

    function closeAllOpenModals() {
        document.getElementById('noticeReaderModal')?.classList.remove('open');
        document.getElementById('committeeDetailModal')?.classList.remove('open');
        closeLightbox();
    }

    async function initPage(page, user, token) {
        activePageLangHandler = null;
        pageState.noticeFilter = 'all';
        pageState.noticeQuery = '';
        pageState.docFilter = 'all';
        pageState.docQuery = '';
        pageState.galleryFilter = 'all';

        if (page === 'index') {
            renderHome();
            activePageLangHandler = renderHome;
            return;
        }

        if (page === 'about') {
            wireOrgChartClicks();
            renderAboutHighlights();
            if (!pageState.committees && pageState.bootstrap && Array.isArray(pageState.bootstrap.committees) && pageState.bootstrap.committees.length) {
                pageState.committees = pageState.bootstrap.committees;
                renderCommittees();
            }
            activePageLangHandler = () => {
                renderAboutHighlights();
                renderCommittees();
                const modal = document.getElementById('committeeDetailModal');
                if (modal && modal.classList.contains('open') && pageState.activeCommitteeModal) {
                    openCommitteeModal(pageState.activeCommitteeModal);
                }
            };
            try {
                const res = await fetchCachedApi('/api/public/committees', (fresh) => {
                    if (token !== navToken || document.body.dataset.page !== 'about') return;
                    pageState.committees = Array.isArray(fresh) ? fresh : (fresh.committees || []);
                    renderCommittees();
                });
                if (token !== navToken) return;
                pageState.committees = Array.isArray(res) ? res : (res.committees || []);
                renderCommittees();
            } catch (err) {
                console.error(err);
            }
            return;
        }

        if (page === 'progress') {
            activePageLangHandler = renderProgress;
            try {
                const res = await fetchCachedApi('/api/public/progress', (fresh) => {
                    if (token !== navToken || document.body.dataset.page !== 'progress') return;
                    pageState.progressData = fresh;
                    renderProgress();
                });
                if (token !== navToken) return;
                pageState.progressData = res;
                renderProgress();
            } catch (err) {
                console.error(err);
            }
            return;
        }

        if (page === 'map') {
            initMapTabs();
            renderMapLandUseTable();
            activePageLangHandler = renderMapLandUseTable;
            return;
        }

        if (page === 'news') {
            activePageLangHandler = renderNotices;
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
            try {
                const [, res] = await Promise.all([
                    window.API.loadBookmarks(),
                    fetchCachedApi('/api/public/notices', (fresh) => {
                        if (token !== navToken || document.body.dataset.page !== 'news') return;
                        pageState.notices = Array.isArray(fresh) ? fresh : (fresh.notices || []);
                        renderNotices();
                    })
                ]);
                if (token !== navToken) return;
                pageState.notices = Array.isArray(res) ? res : (res.notices || []);
                renderNotices();
                loadDiscussionSummary(pageState.notices);

                // Support direct deep-linking via ?notice=<id>
                const deepNoticeId = new URLSearchParams(window.location.search).get('notice');
                if (deepNoticeId) {
                    const targetNotice = pageState.notices.find(x => String(x.id) === String(deepNoticeId));
                    if (targetNotice) {
                        openNoticeModal(targetNotice);
                    }
                }
            } catch (err) {
                console.error(err);
            }
            return;
        }

        if (page === 'documents') {
            applyLegalFrameworkVisibility();
            renderCustomSectionsForPage('documents');
            activePageLangHandler = renderDocuments;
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
            try {
                const [, res] = await Promise.all([
                    window.API.loadBookmarks(),
                    fetchCachedApi('/api/public/documents', (fresh) => {
                        if (token !== navToken || document.body.dataset.page !== 'documents') return;
                        pageState.documents = Array.isArray(fresh) ? fresh : (fresh.documents || []);
                        renderDocuments();
                    })
                ]);
                if (token !== navToken) return;
                pageState.documents = Array.isArray(res) ? res : (res.documents || []);
                renderDocuments();
            } catch (err) {
                console.error(err);
            }
            return;
        }

        if (page === 'gallery') {
            initLightboxControls();
            activePageLangHandler = renderGallery;
            document.querySelectorAll('#galleryFilterPills .filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#galleryFilterPills .filter-pill').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    pageState.galleryFilter = btn.dataset.cat || 'all';
                    renderGallery();
                });
            });
            try {
                const res = await fetchCachedApi('/api/public/gallery', (fresh) => {
                    if (token !== navToken || document.body.dataset.page !== 'gallery') return;
                    pageState.gallery = Array.isArray(fresh) ? fresh : (fresh.gallery || fresh.photos || []);
                    renderGallery();
                });
                if (token !== navToken) return;
                pageState.gallery = Array.isArray(res) ? res : (res.gallery || res.photos || []);
                renderGallery();
            } catch (err) {
                console.error(err);
            }
            return;
        }

        if (page === 'contact') {
            initContactPage(user);
        }
    }

    async function navigateTo(rawHref, options = {}) {
        const { pushState = true, restoreScrollY = null } = options;
        const urlObj = new URL(rawHref, window.location.origin);
        const targetPage = getPublicPageFromUrl(urlObj);
        if (!targetPage) {
            window.location.href = rawHref;
            return;
        }

        const targetCanon = canonicalUrlForCache(urlObj);

        // Same page navigation (hash jump or scroll to top)
        if (currentRenderedCanon === targetCanon && urlObj.search === currentRenderedSearch) {
            if (window.API && window.API.setActiveNav) {
                window.API.setActiveNav(targetPage);
            }
            if (urlObj.hash) {
                const targetEl = document.querySelector(urlObj.hash);
                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                if (pushState && window.location.hash !== urlObj.hash) {
                    history.pushState({ scrollY: window.scrollY }, '', urlObj.pathname + urlObj.search + urlObj.hash);
                }
            } else {
                if (pushState && window.location.hash) {
                    history.pushState({ scrollY: 0 }, '', urlObj.pathname + urlObj.search);
                }
                if (pushState) window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }

        const wrapper = ensurePageContentWrapper();
        if (!wrapper) {
            window.location.href = rawHref;
            return;
        }

        const myToken = ++navToken;

        // Instant visual feedback on nav bar (header stays completely stationary!)
        if (window.API && window.API.setActiveNav) {
            window.API.setActiveNav(targetPage);
        }
        startNavProgress();

        try {
            const html = await fetchHtml(targetCanon);
            if (myToken !== navToken) return;

            const parser = new DOMParser();
            const parsedDoc = parser.parseFromString(html, 'text/html');
            await ensureStylesheets(parsedDoc);
            if (myToken !== navToken) return;

            const fragment = extractPageContentFragment(parsedDoc);
            if (!fragment) {
                window.location.href = rawHref;
                return;
            }

            // Translate fragment BEFORE inserting into visible DOM (zero language flash!)
            if (window.I18N) {
                window.I18N.applyDom(fragment);
            }

            closeAllOpenModals();

            // Save scroll position on outgoing history entry before pushing
            if (pushState) {
                try {
                    history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, '', window.location.href);
                } catch (_) {}
            }

            // Atomic swap of ONLY #page-content (header & footer untouched!)
            wrapper.classList.remove('page-entering');
            wrapper.replaceChildren(fragment);
            void wrapper.offsetWidth; // trigger smooth fade-in
            wrapper.classList.add('page-entering');

            document.title = parsedDoc.title || document.title;
            document.body.dataset.page = targetPage;
            currentRenderedCanon = targetCanon;
            currentRenderedSearch = urlObj.search;

            if (pushState) {
                const newUrl = urlObj.pathname + urlObj.search + urlObj.hash;
                history.pushState({ scrollY: 0 }, '', newUrl);
            }

            // Scroll positioning (instant so scroll-behavior: smooth doesn't drag)
            if (restoreScrollY !== null && typeof restoreScrollY === 'number') {
                window.scrollTo({ top: restoreScrollY, behavior: 'instant' });
            } else if (urlObj.hash) {
                const hashTarget = document.querySelector(urlObj.hash);
                if (hashTarget) {
                    hashTarget.scrollIntoView({ behavior: 'instant' });
                } else {
                    window.scrollTo({ top: 0, behavior: 'instant' });
                }
            } else {
                window.scrollTo({ top: 0, behavior: 'instant' });
            }

            finishNavProgress();

            // Ensure bootstrap is available
            if (!pageState.bootstrap && window.API) {
                pageState.bootstrap = window.API.getCachedBootstrap() || await window.API.getBootstrap();
            }

            await initPage(targetPage, currentUserRef, myToken);
        } catch (err) {
            finishNavProgress();
            console.warn('Soft navigation fallback:', err);
            window.location.href = rawHref;
        }
    }

    function wireSoftNavigation() {
        // Intercept internal public page clicks
        document.addEventListener('click', (e) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!anchor) return;
            if (anchor.hasAttribute('download')) return;
            const targetAttr = anchor.getAttribute('target');
            if (targetAttr && targetAttr !== '_self') return;

            const rawHref = anchor.getAttribute('href');
            if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return;

            let urlObj;
            try {
                urlObj = new URL(rawHref, window.location.origin);
            } catch (_) {
                return;
            }
            if (!getPublicPageFromUrl(urlObj)) return;

            e.preventDefault();
            navigateTo(urlObj.href, { pushState: true });
        });

        // Prefetch on hover / keyboard focus / touch intent
        const handleIntent = (e) => {
            const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (anchor) prefetchUrl(anchor.getAttribute('href'));
        };
        document.addEventListener('pointerenter', handleIntent, true);
        document.addEventListener('focusin', handleIntent, true);
        document.addEventListener('touchstart', handleIntent, { passive: true, capture: true });

        // Browser Back / Forward support
        window.addEventListener('popstate', (e) => {
            const urlObj = new URL(window.location.href);
            if (!getPublicPageFromUrl(urlObj)) {
                window.location.reload();
                return;
            }
            const savedY = e.state && typeof e.state.scrollY === 'number' ? e.state.scrollY : 0;
            navigateTo(window.location.href, { pushState: false, restoreScrollY: savedY });
        });

        // Quietly prefetch all public pages when idle so even Back/Home is 0ms
        const idlePrefetch = () => {
            PREFETCH_URLS.forEach(u => prefetchUrl(u));
            // Also warm org-chart.css into browser cache if not yet loaded
            if (!document.head.querySelector('link[href*="org-chart.css"]')) {
                const preload = document.createElement('link');
                preload.rel = 'prefetch';
                preload.as = 'style';
                preload.href = '/css/org-chart.css?v=3';
                document.head.appendChild(preload);
            }
        };
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(idlePrefetch, { timeout: 1500 });
        } else {
            setTimeout(idlePrefetch, 600);
        }
    }

    document.addEventListener('DOMContentLoaded', async () => {
        const page = document.body.dataset.page || 'index';
        const initialUrl = new URL(window.location.href);
        currentRenderedCanon = canonicalUrlForCache(initialUrl);
        currentRenderedSearch = initialUrl.search;
        ensurePageContentWrapper();
        wireSoftNavigation();

        // Render synchronously from cached bootstrap immediately if present
        const cachedB = window.API.getCachedBootstrap ? window.API.getCachedBootstrap() : null;
        if (cachedB) {
            pageState.bootstrap = cachedB;
        }

        const myToken = ++navToken;
        const layoutPromise = window.API.renderLayout(page);

        // If we already have cached bootstrap on home/map/about, render content immediately before network!
        if (cachedB && (page === 'index' || page === 'map' || page === 'about')) {
            initPage(page, window.API.getCachedUser ? window.API.getCachedUser() : null, myToken);
        }

        const { user, bootstrap } = await layoutPromise;
        currentUserRef = user;
        const bootstrapChanged = !cachedB && Boolean(bootstrap);
        pageState.bootstrap = bootstrap;

        if (myToken !== navToken) return;
        if (!cachedB || !(page === 'index' || page === 'map' || page === 'about') || bootstrapChanged) {
            await initPage(page, user, myToken);
        } else if (page === 'contact') {
            initContactPage(user);
        }
    });
})();
