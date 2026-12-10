/* ============================================================================
   Baireni Land Pooling Project — Official Admin CMS Dashboard (admin.html)
   ============================================================================ */

(function () {
  const ADMIN_DICT = {
    ne: {
      brand_title: 'बैरेनी जग्गा एकीकरण',
      brand_sub: 'आधिकारिक प्रशासन प्यानल (CMS)',
      nav_overview: 'ड्यासबोर्ड सारांश',
      nav_notices: 'सूचना तथा समाचार',
      nav_documents: 'दस्तावेज तथा डाउनलोड',
      nav_gallery: 'फोटो ग्यालरी',
      nav_project: 'आयोजना तथ्याङ्क तथा विवरण',
      nav_grievances: 'गुनासो व्यवस्थापन',
      nav_users: 'प्रयोगकर्ता व्यवस्थापन',
      btn_live_site: 'वेबसाइट हेर्नुहोस्',
      btn_logout: 'लगआउट',
      kpi_notices: 'कुल सूचनाहरू',
      kpi_documents: 'दस्तावेजहरू',
      kpi_gallery: 'ग्यालरी फोटो',
      kpi_open_grievances: 'विचाराधीन गुनासो',
      kpi_users: 'कुल प्रयोगकर्ता',
      recent_grievances: 'पछिल्ला गुनासोहरू',
      btn_view_all: 'सबै हेर्नुहोस्',
      btn_add_notice: 'नयाँ सूचना थप्नुहोस्',
      btn_upload_doc: 'नयाँ दस्तावेज अपलोड',
      btn_upload_photo: 'नयाँ फोटो अपलोड',
      btn_add_user: 'नयाँ प्रयोगकर्ता थप्नुहोस्',
      btn_save: 'सुरक्षित गर्नुहोस्',
      btn_cancel: 'रद्द गर्नुहोस्',
      btn_edit: 'सम्पादन',
      btn_delete: 'मेटाउनुहोस्',
      btn_reply: 'जवाफ / अवस्था',
      col_title: 'शीर्षक',
      col_category: 'वर्ग',
      col_date: 'मिति',
      col_flags: 'विशेषता',
      col_actions: 'कार्य',
      col_file: 'फाइल',
      col_ticket: 'टिकट नं.',
      col_submitter: 'निवेदक',
      col_subject: 'विषय',
      col_status: 'अवस्था',
      col_name: 'नाम',
      col_designation: 'पहिचान / भूमिका',
      col_email: 'इमेल / फोन',
      col_ward_kitta: 'वडा / जग्गा विवरण',
      col_role: 'खाता भूमिका',
      cat_landowner: 'जग्गाधनी',
      cat_janapratinidhi: 'जनप्रतिनिधि',
      cat_sthaniya: 'स्थानीय बासिन्दा',
      cat_technical: 'प्राविधिक',
      cat_other: 'अन्य',
      proj_stats: 'प्रमुख तथ्याङ्क',
      proj_land_use: 'भू-उपयोग विवरण',
      proj_progress: 'निर्माण प्रगति',
      proj_workflow: '१४ चरण कार्यप्रवाह',
      proj_committees: 'समिति तथा सदस्यहरू',
      proj_settings: 'साइट सेटिङ',
      filter_all: 'सबै अवस्था (All)',
      status_pending: 'विचाराधीन',
      status_in_review: 'प्रक्रियामा',
      status_in_progress: 'प्रक्रियामा',
      status_resolved: 'समाधान भयो',
      status_closed: 'बन्द गरियो',
      status_rejected: 'अस्वीकृत',
      confirm_delete: 'के तपाईं यो विवरण मेटाउन निश्चित हुनुहुन्छ?',
      saved_ok: 'सफलतापूर्वक सुरक्षित गरियो।',
      deleted_ok: 'सफलतापूर्वक मेटाइयो।'
    },
    en: {
      brand_title: 'Baireni Land Pooling',
      brand_sub: 'Official Admin CMS Panel',
      nav_overview: 'Dashboard Overview',
      nav_notices: 'News & Official Notices',
      nav_documents: 'Downloadable Materials',
      nav_gallery: 'Photo Gallery',
      nav_project: 'Project Data Editor',
      nav_grievances: 'Grievances Inbox',
      nav_users: 'Users & Roles',
      btn_live_site: 'View Live Site',
      btn_logout: 'Logout',
      kpi_notices: 'Total Notices',
      kpi_documents: 'Documents',
      kpi_gallery: 'Gallery Photos',
      kpi_open_grievances: 'Open Grievances',
      kpi_users: 'Total Users',
      recent_grievances: 'Recent Grievances',
      btn_view_all: 'View All',
      btn_add_notice: 'Add Notice',
      btn_upload_doc: 'Upload Document',
      btn_upload_photo: 'Upload Photo',
      btn_add_user: 'Add User',
      btn_save: 'Save Changes',
      btn_cancel: 'Cancel',
      btn_edit: 'Edit',
      btn_delete: 'Delete',
      btn_reply: 'Reply / Status',
      col_title: 'Title',
      col_category: 'Category',
      col_date: 'Date',
      col_flags: 'Flags',
      col_actions: 'Actions',
      col_file: 'File',
      col_ticket: 'Ticket No.',
      col_submitter: 'Submitter',
      col_subject: 'Subject',
      col_status: 'Status',
      col_name: 'Name',
      col_designation: 'Designation',
      col_email: 'Email / Phone',
      col_ward_kitta: 'Ward / Land Details',
      col_role: 'Account Role',
      cat_landowner: 'Landowner',
      cat_janapratinidhi: 'Elected Representative',
      cat_sthaniya: 'Local Resident',
      cat_technical: 'Technical Personnel',
      cat_other: 'Other',
      proj_stats: 'Core Statistics',
      proj_land_use: 'Land Use Breakdown',
      proj_progress: 'Construction Progress',
      proj_workflow: '14-Step Workflow',
      proj_committees: 'Committees & Members',
      proj_settings: 'Site Settings',
      filter_all: 'All Statuses',
      status_pending: 'Pending',
      status_in_review: 'In Progress',
      status_in_progress: 'In Progress',
      status_resolved: 'Resolved',
      status_closed: 'Closed',
      status_rejected: 'Rejected',
      confirm_delete: 'Are you sure you want to delete this item?',
      saved_ok: 'Saved successfully.',
      deleted_ok: 'Deleted successfully.'
    }
  };

  let adminUser = null;
  let activeTab = 'overview';
  let activeProjTab = 'stats';
  let state = {
    overview: null,
    notices: [],
    documents: [],
    photos: [],
    stats: [],
    landUse: [],
    progress: [],
    workflow: [],
    committees: [],
    selectedCommitteeId: null,
    settings: {},
    settingsRows: [],
    grievances: [],
    users: []
  };

  function lang() {
    return window.I18N ? window.I18N.getLang() : 'ne';
  }
  function at(key) {
    const l = lang();
    return (ADMIN_DICT[l] && ADMIN_DICT[l][key]) || ADMIN_DICT.ne[key] || key;
  }
  function esc(str) {
    if (window.API && window.API.escapeHtml) return window.API.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function field(obj, base) {
    return window.I18N ? window.I18N.field(obj, base) : (obj[`${base}_ne`] || obj[`${base}_en`] || '');
  }
  function num(v) {
    return window.I18N ? window.I18N.num(v) : String(v);
  }
  function toast(msg, type = 'info') {
    if (window.API && window.API.toast) window.API.toast(msg, type);
  }

  let isRedirectingAdmin = false;
  function redirectNonAdmin(user) {
    if (isRedirectingAdmin) return;
    isRedirectingAdmin = true;
    document.body.classList.remove('admin-authorized');
    if (!user) {
      if (window.API && window.API.clearUserCache) window.API.clearUserCache();
      window.location.replace('/login.html?next=/admin.html');
      return;
    }
    if (window.API && window.API.setCachedUser) window.API.setCachedUser(user);
    if (window.API && window.API.setFlashToast) {
      window.API.setFlashToast(
        lang() === 'ne'
          ? 'प्रशासक पहुँच आवश्यक छ। नागरिक पोर्टलमा सारियो।'
          : 'Admin access required. Redirected to Citizen Portal.',
        'info'
      );
    }
    window.location.replace('/portal.html');
  }

  async function handleAdminError(err) {
    if (err && err.status === 401) {
      redirectNonAdmin(null);
      return;
    }
    if (err && err.status === 403) {
      const freshUser = window.API ? await window.API.getUser(true) : null;
      redirectNonAdmin(freshUser);
      return;
    }
    toast((err && err.message) || 'Request failed', 'error');
  }

  function applyAdminI18n() {
    document.querySelectorAll('[data-a-i18n]').forEach(el => {
      el.textContent = at(el.getAttribute('data-a-i18n'));
    });
    const langLbl = document.getElementById('admin-lang-label');
    if (langLbl) langLbl.textContent = lang() === 'ne' ? 'English' : 'नेपाली';
    const heading = document.getElementById('admin-page-heading');
    if (heading) heading.textContent = at(`nav_${activeTab}`);
  }

  function statusBadge(s) {
    const code = String(s || 'pending').toLowerCase();
    return `<span class="p-badge p-badge-${esc(code)}">${esc(at(`status_${code}`) || code)}</span>`;
  }

  function designationLabel(cat) {
    const code = cat || 'sthaniya';
    const key = `auth.cat.${code}`;
    if (window.I18N && window.I18N.t) {
      const val = window.I18N.t(key, '');
      if (val && val !== key) return val;
    }
    return at(`cat_${code}`) || code;
  }

  function formatUserLandSummary(u) {
    const parts = [];
    const kitta = u.land_kitta_no || u.kitta_no;
    if (u.ward_no) parts.push(`${lang() === 'ne' ? 'वडा' : 'Ward'}: ${esc(u.ward_no)}`);
    if (kitta) parts.push(`${lang() === 'ne' ? 'कित्ता' : 'Kitta'}: ${esc(kitta)}`);
    if (u.land_area) parts.push(`${lang() === 'ne' ? 'क्षेत्रफल' : 'Area'}: ${esc(u.land_area)}`);
    if (u.land_ward_tole) parts.push(esc(u.land_ward_tole));
    if (u.lalpurja_no) parts.push(`${lang() === 'ne' ? 'लालपुर्जा' : 'Lalpurja'}: ${esc(u.lalpurja_no)}`);
    if (!parts.length) return '<span class="p-text-muted">-</span>';
    const main = parts.slice(0, 2).join(' | ');
    const extra = parts.slice(2).join(' · ');
    const notes = u.land_notes ? `<div class="p-text-muted p-text-sm" title="${esc(u.land_notes)}">${esc(String(u.land_notes).slice(0, 60))}</div>` : '';
    return `<div>${main}</div>${extra ? `<div class="p-text-muted p-text-sm">${extra}</div>` : ''}${notes}`;
  }

  /* ==================== MODAL HELPER ==================== */
  function openModal(title, bodyHtml, footerHtml) {
    document.getElementById('admin-modal-title').textContent = title;
    document.getElementById('admin-modal-body').innerHTML = bodyHtml;
    document.getElementById('admin-modal-footer').innerHTML = footerHtml || '';
    document.getElementById('admin-modal-backdrop').classList.remove('p-hidden');
  }
  function closeModal() {
    document.getElementById('admin-modal-backdrop').classList.add('p-hidden');
  }

  /* ==================== 1. OVERVIEW ==================== */
  async function loadOverview() {
    const res = await window.API.request('/api/admin/overview');
    state.overview = res;
    const c = res.counts || {};
    const openCount = Number(c.grievances_pending || 0) + Number(c.grievances_in_review || 0);
    document.getElementById('kpi-notices').textContent = num(c.notices || 0);
    document.getElementById('kpi-documents').textContent = num(c.documents || 0);
    document.getElementById('kpi-gallery').textContent = num(c.gallery || 0);
    document.getElementById('kpi-grievances').textContent = num(openCount);
    document.getElementById('kpi-users').textContent = num(c.users || 0);

    const badge = document.getElementById('nav-open-grievances-badge');
    if (badge) {
      badge.textContent = num(openCount);
      badge.classList.toggle('p-hidden', openCount <= 0);
    }

    const list = document.getElementById('overview-grievances-list');
    const recents = res.recentGrievances || [];
    if (!recents.length) {
      list.innerHTML = `<div class="p-empty"><i class="far fa-inbox"></i><p>No grievances yet.</p></div>`;
      return;
    }
    list.innerHTML = `
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr>
            <th>${esc(at('col_ticket'))}</th>
            <th>${esc(at('col_submitter'))}</th>
            <th>${esc(at('col_subject'))}</th>
            <th>${esc(at('col_status'))}</th>
            <th>${esc(at('col_actions'))}</th>
          </tr></thead>
          <tbody>
            ${recents.map(g => `
              <tr>
                <td><span class="ticket-no">${esc(g.ticket_no)}</span></td>
                <td><strong>${esc(g.full_name)}</strong><br/><span class="p-text-muted p-text-sm">${esc(g.phone)}</span></td>
                <td>${esc(g.subject)}</td>
                <td>${statusBadge(g.status)}</td>
                <td><button type="button" class="p-btn p-btn-primary p-btn-sm" data-quick-reply="${g.id}"><i class="fas fa-reply"></i> ${esc(at('btn_reply'))}</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    list.querySelectorAll('[data-quick-reply]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = recents.find(x => x.id === Number(btn.dataset.quickReply));
        if (g) openGrievanceModal(g);
      });
    });
  }

  /* ==================== 2. NOTICES CRUD ==================== */
  async function loadNotices() {
    const res = await window.API.request('/api/admin/notices');
    state.notices = res.notices || [];
    renderNotices();
  }

  function renderNotices() {
    const tbody = document.getElementById('notices-tbody');
    if (!state.notices.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">No notices found.</td></tr>`;
      return;
    }
    tbody.innerHTML = state.notices.map(n => `
      <tr>
        <td>#${n.id}</td>
        <td>
          <strong>${esc(field(n, 'title'))}</strong>
          <div class="p-text-muted p-text-sm">${esc(field(n, 'summary')).slice(0, 90)}</div>
        </td>
        <td><span class="p-badge p-badge-user">${esc(n.category)}</span></td>
        <td>${esc(n.date_bs || n.date_ad || '')}</td>
        <td>
          ${n.is_ticker ? '<span class="p-badge p-badge-gold">Ticker</span> ' : ''}
          ${n.is_featured ? '<span class="p-badge p-badge-active">Featured</span>' : ''}
        </td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-notice="${n.id}"><i class="fas fa-edit"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-notice="${n.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-edit-notice]').forEach(b => {
      b.addEventListener('click', () => {
        const n = state.notices.find(x => x.id === Number(b.dataset.editNotice));
        if (n) openNoticeModal(n);
      });
    });
    tbody.querySelectorAll('[data-del-notice]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/notices/${b.dataset.delNotice}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadNotices();
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openNoticeModal(n = null) {
    const isEdit = !!n;
    const body = `
      <form id="modal-notice-form">
        <div class="p-form-grid">
          <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="n-title-ne" required value="${esc(n?.title_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="n-title-en" required value="${esc(n?.title_en || '')}" /></div>
          <div class="p-field"><label class="p-label">सारांश (नेपाली)</label><input class="p-input" id="n-summary-ne" value="${esc(n?.summary_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Summary (English)</label><input class="p-input" id="n-summary-en" value="${esc(n?.summary_en || '')}" /></div>
          <div class="p-field"><label class="p-label">Category</label>
            <select class="p-select" id="n-category">
              ${['notice', 'news', 'tender', 'meeting', 'event'].map(c => `<option value="${c}" ${n?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="p-field"><label class="p-label">Published Date (BS)</label><input class="p-input" id="n-date-bs" placeholder="२०८३ वैशाख १५" value="${esc(n?.date_bs || '')}" /></div>
          <div class="p-field p-field-full"><label class="p-label">विस्तृत विवरण (नेपाली) *</label><textarea class="p-textarea" id="n-content-ne" required>${esc(n?.content_ne || '')}</textarea></div>
          <div class="p-field p-field-full"><label class="p-label">Full Content (English) *</label><textarea class="p-textarea" id="n-content-en" required>${esc(n?.content_en || '')}</textarea></div>
          <div class="p-field p-field-full p-checkbox-row">
            <label class="p-checkbox"><input type="checkbox" id="n-ticker" ${n?.is_ticker ? 'checked' : ''} /> Official Notice Ticker</label>
            <label class="p-checkbox"><input type="checkbox" id="n-featured" ${n?.is_featured ? 'checked' : ''} /> Featured on Home</label>
          </div>
        </div>
      </form>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-notice"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? `Edit Notice #${n.id}` : at('btn_add_notice'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-notice').onclick = async () => {
      const payload = {
        title_ne: document.getElementById('n-title-ne').value.trim(),
        title_en: document.getElementById('n-title-en').value.trim(),
        summary_ne: document.getElementById('n-summary-ne').value.trim(),
        summary_en: document.getElementById('n-summary-en').value.trim(),
        content_ne: document.getElementById('n-content-ne').value.trim(),
        content_en: document.getElementById('n-content-en').value.trim(),
        category: document.getElementById('n-category').value,
        date_bs: document.getElementById('n-date-bs').value.trim(),
        is_ticker: document.getElementById('n-ticker').checked,
        is_featured: document.getElementById('n-featured').checked
      };
      try {
        if (isEdit) {
          await window.API.request(`/api/admin/notices/${n.id}`, { method: 'PUT', body: payload });
        } else {
          await window.API.request('/api/admin/notices', { method: 'POST', body: payload });
        }
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadNotices();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 3. DOCUMENTS UPLOAD & CRUD ==================== */
  async function loadDocuments() {
    const res = await window.API.request('/api/admin/documents');
    state.documents = res.documents || [];
    renderDocuments();
  }

  function renderDocuments() {
    const tbody = document.getElementById('documents-tbody');
    if (!state.documents.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">No documents found.</td></tr>`;
      return;
    }
    tbody.innerHTML = state.documents.map(d => `
      <tr>
        <td>#${d.id}</td>
        <td>
          <strong>${esc(field(d, 'title'))}</strong>
          <div class="p-text-muted p-text-sm">${esc(field(d, 'description')).slice(0, 80)}</div>
        </td>
        <td><span class="p-badge p-badge-user">${esc(d.category)}</span></td>
        <td>${d.file_url ? `<a href="${esc(d.file_url)}" target="_blank" rel="noopener noreferrer" class="p-btn p-btn-outline p-btn-sm"><i class="fas ${/^https?:\/\//i.test(d.file_url) ? 'fa-external-link-alt' : 'fa-download'}"></i> ${esc(d.file_size || (/^https?:\/\//i.test(d.file_url) ? 'Link' : 'Open'))}</a>` : '-'}</td>
        <td>${esc(d.published_date_bs || '')}</td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-doc="${d.id}"><i class="fas fa-edit"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-doc="${d.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-edit-doc]').forEach(b => {
      b.addEventListener('click', () => {
        const d = state.documents.find(x => x.id === Number(b.dataset.editDoc));
        if (d) openDocumentModal(d);
      });
    });
    tbody.querySelectorAll('[data-del-doc]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/documents/${b.dataset.delDoc}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadDocuments();
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openDocumentModal(d = null) {
    const isEdit = !!d;
    const isExternalUrl = !!(d?.file_url && /^https?:\/\//i.test(d.file_url));
    const initialSource = isExternalUrl ? 'link' : 'file';
    const body = `
      <form id="modal-doc-form">
        <div class="p-form-grid">
          <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="d-title-ne" required value="${esc(d?.title_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="d-title-en" required value="${esc(d?.title_en || '')}" /></div>
          <div class="p-field"><label class="p-label">Category</label>
            <select class="p-select" id="d-category">
              ${['publication', 'legal', 'form', 'report', 'map'].map(c => `<option value="${c}" ${d?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="p-field"><label class="p-label">Published Date (BS)</label><input class="p-input" id="d-date-bs" placeholder="२०८२ असोज" value="${esc(d?.published_date_bs || '')}" /></div>
          <div class="p-field p-field-full"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" id="d-desc-ne" style="min-height:70px;">${esc(d?.description_ne || '')}</textarea></div>
          <div class="p-field p-field-full"><label class="p-label">Description (English)</label><textarea class="p-textarea" id="d-desc-en" style="min-height:70px;">${esc(d?.description_en || '')}</textarea></div>
          <div class="p-field p-field-full">
            <label class="p-label">Document Source / दस्तावेज स्रोत</label>
            <div class="p-flex" style="gap:16px; margin-bottom:10px;">
              <label class="p-checkbox" style="margin:0;"><input type="radio" name="d-source-type" value="file" ${initialSource === 'file' ? 'checked' : ''} /> Upload File (फाइल अपलोड)</label>
              <label class="p-checkbox" style="margin:0;"><input type="radio" name="d-source-type" value="link" ${initialSource === 'link' ? 'checked' : ''} /> Download / Official Link (URL)</label>
            </div>
            <div id="d-source-file-wrap" class="${initialSource === 'file' ? '' : 'p-hidden'}">
              <label class="p-label">Upload File (PDF / DOC / Image) ${isEdit ? '(optional to replace)' : ''}</label>
              <input type="file" class="p-input" id="d-file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
              ${d?.file_url && !isExternalUrl ? `<div class="p-text-muted p-text-sm p-mt-1">Current: ${esc(d.file_name || d.file_url)}</div>` : ''}
            </div>
            <div id="d-source-link-wrap" class="${initialSource === 'link' ? '' : 'p-hidden'}">
              <label class="p-label">Download / Official Law Link (URL)</label>
              <input type="url" class="p-input" id="d-file-url" placeholder="https://lawcommission.gov.np/..." value="${esc(d?.file_url || '')}" />
              <div class="p-text-muted p-text-sm p-mt-1">Paste direct PDF URL or official government law page URL. Leave empty to remove link.</div>
            </div>
          </div>
          <div class="p-field p-field-full">
            <label class="p-checkbox"><input type="checkbox" id="d-featured" ${d?.is_featured ? 'checked' : ''} /> Featured Document</label>
          </div>
        </div>
      </form>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-doc"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? `Edit Document #${d.id}` : at('btn_upload_doc'), body, footer);

    const sourceRadios = document.querySelectorAll('input[name="d-source-type"]');
    const fileWrap = document.getElementById('d-source-file-wrap');
    const linkWrap = document.getElementById('d-source-link-wrap');
    sourceRadios.forEach(r => {
      r.addEventListener('change', () => {
        const isLink = r.value === 'link' && r.checked;
        fileWrap.classList.toggle('p-hidden', isLink);
        linkWrap.classList.toggle('p-hidden', !isLink);
      });
    });

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-doc').onclick = async () => {
      const sourceType = document.querySelector('input[name="d-source-type"]:checked')?.value || 'file';
      const fd = new FormData();
      fd.append('title_ne', document.getElementById('d-title-ne').value.trim());
      fd.append('title_en', document.getElementById('d-title-en').value.trim());
      fd.append('category', document.getElementById('d-category').value);
      fd.append('published_date_bs', document.getElementById('d-date-bs').value.trim());
      fd.append('description_ne', document.getElementById('d-desc-ne').value.trim());
      fd.append('description_en', document.getElementById('d-desc-en').value.trim());
      fd.append('is_featured', document.getElementById('d-featured').checked ? '1' : '0');
      if (sourceType === 'file') {
        const fileInput = document.getElementById('d-file');
        if (fileInput.files && fileInput.files[0]) {
          fd.append('file', fileInput.files[0]);
        }
      } else {
        const linkVal = document.getElementById('d-file-url').value.trim();
        fd.append('file_url', linkVal);
        if (linkVal) {
          const isPdf = /\.pdf(\?|$)/i.test(linkVal);
          fd.append('mime_type', isPdf ? 'application/pdf' : 'text/html');
        }
      }
      try {
        await window.API.request(isEdit ? `/api/admin/documents/${d.id}` : '/api/admin/documents', {
          method: isEdit ? 'PUT' : 'POST',
          body: fd
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadDocuments();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 4. PHOTO GALLERY UPLOAD & CRUD ==================== */
  async function loadGallery() {
    const res = await window.API.request('/api/admin/gallery');
    state.photos = res.photos || [];
    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById('admin-gallery-grid');
    if (!state.photos.length) {
      grid.innerHTML = `<div class="p-empty"><i class="far fa-images"></i><p>No photos found.</p></div>`;
      return;
    }
    grid.innerHTML = state.photos.map(p => `
      <div class="admin-gallery-card">
        <img src="${esc(p.image_url)}" alt="${esc(field(p, 'caption') || field(p, 'title'))}" class="admin-gallery-thumb" loading="lazy" />
        <div class="admin-gallery-info">
          <div>
            <span class="p-badge p-badge-user">${esc(p.category)}</span>
            <div class="admin-gallery-caption p-mt-1">${esc(field(p, 'caption') || field(p, 'title') || p.filename)}</div>
          </div>
          <div class="p-between">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-photo="${p.id}"><i class="fas fa-edit"></i> ${esc(at('btn_edit'))}</button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-photo="${p.id}"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-edit-photo]').forEach(b => {
      b.addEventListener('click', () => {
        const p = state.photos.find(x => x.id === Number(b.dataset.editPhoto));
        if (p) openPhotoModal(p);
      });
    });
    grid.querySelectorAll('[data-del-photo]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/gallery/${b.dataset.delPhoto}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadGallery();
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openPhotoModal(p = null) {
    const isEdit = !!p;
    const body = `
      <form id="modal-photo-form">
        <div class="p-form-grid">
          <div class="p-field"><label class="p-label">क्याप्सन (नेपाली)</label><input class="p-input" id="ph-cap-ne" value="${esc(p?.caption_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Caption (English)</label><input class="p-input" id="ph-cap-en" value="${esc(p?.caption_en || '')}" /></div>
          <div class="p-field"><label class="p-label">Category</label>
            <select class="p-select" id="ph-cat">
              ${['site', 'construction', 'roads', 'meetings', 'aerial', 'events'].map(c => `<option value="${c}" ${p?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="p-field"><label class="p-label">Featured</label>
            <label class="p-checkbox p-mt-1"><input type="checkbox" id="ph-featured" ${p?.is_featured ? 'checked' : ''} /> Featured Photo</label>
          </div>
          ${!isEdit ? `
            <div class="p-field p-field-full">
              <label class="p-label">Select Image File *</label>
              <input type="file" class="p-input" id="ph-file" accept="image/*" required />
            </div>
          ` : ''}
        </div>
      </form>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-photo"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? `Edit Photo #${p.id}` : at('btn_upload_photo'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-photo').onclick = async () => {
      try {
        if (isEdit) {
          await window.API.request(`/api/admin/gallery/${p.id}`, {
            method: 'PUT',
            body: {
              caption_ne: document.getElementById('ph-cap-ne').value.trim(),
              caption_en: document.getElementById('ph-cap-en').value.trim(),
              title_ne: document.getElementById('ph-cap-ne').value.trim(),
              title_en: document.getElementById('ph-cap-en').value.trim(),
              category: document.getElementById('ph-cat').value,
              is_featured: document.getElementById('ph-featured').checked
            }
          });
        } else {
          const fileInput = document.getElementById('ph-file');
          if (!fileInput.files || !fileInput.files[0]) {
            toast('Please select an image file.', 'error');
            return;
          }
          const fd = new FormData();
          fd.append('photo', fileInput.files[0]);
          fd.append('caption_ne', document.getElementById('ph-cap-ne').value.trim());
          fd.append('caption_en', document.getElementById('ph-cap-en').value.trim());
          fd.append('title_ne', document.getElementById('ph-cap-ne').value.trim());
          fd.append('title_en', document.getElementById('ph-cap-en').value.trim());
          fd.append('category', document.getElementById('ph-cat').value);
          fd.append('is_featured', document.getElementById('ph-featured').checked ? '1' : '0');
          await window.API.request('/api/admin/gallery', { method: 'POST', body: fd });
        }
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadGallery();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 5. PROJECT DATA EDITOR ==================== */
  async function loadProjectSubtab(subtab) {
    activeProjTab = subtab;
    document.querySelectorAll('[data-proj-tab]').forEach(b => b.classList.toggle('active', b.dataset.projTab === subtab));
    const box = document.getElementById('project-subtab-content');
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;

    try {
      if (subtab === 'stats') {
        const res = await window.API.request('/api/admin/stats');
        state.stats = res.stats || [];
        renderStatsEditor(box);
      } else if (subtab === 'land_use') {
        const res = await window.API.request('/api/admin/land-use');
        state.landUse = res.landUse || [];
        renderLandUseEditor(box);
      } else if (subtab === 'progress') {
        const res = await window.API.request('/api/admin/progress');
        state.progress = res.items || [];
        renderProgressEditor(box);
      } else if (subtab === 'workflow') {
        const res = await window.API.request('/api/admin/workflow');
        state.workflow = res.workflow || [];
        renderWorkflowEditor(box);
      } else if (subtab === 'committees') {
        const res = await window.API.request('/api/admin/committees');
        state.committees = res.committees || [];
        if (!state.selectedCommitteeId && state.committees.length) {
          state.selectedCommitteeId = state.committees[0].id;
        }
        renderCommitteesEditor(box);
      } else if (subtab === 'settings') {
        const res = await window.API.request('/api/admin/settings');
        state.settings = res.settings || {};
        state.settingsRows = res.rows || [];
        renderSettingsEditor(box);
      }
    } catch (err) {
      if (err && (err.status === 401 || err.status === 403)) {
        await handleAdminError(err);
        return;
      }
      box.innerHTML = `<div class="p-alert p-alert-error">${esc(err.message)}</div>`;
    }
  }

  function renderStatsEditor(box) {
    box.innerHTML = `
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr><th>Key</th><th>Value (Num)</th><th>Display (NE / EN)</th><th>Label (NE / EN)</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.stats.map(s => `
              <tr>
                <td><code>${esc(s.stat_key)}</code></td>
                <td><input type="number" step="any" class="p-input" style="width:100px;" data-s-num="${s.id}" value="${esc(s.value_num)}" /></td>
                <td>
                  <input class="p-input p-mb-1" data-s-dne="${s.id}" value="${esc(s.value_display_ne)}" placeholder="NE" />
                  <input class="p-input" data-s-den="${s.id}" value="${esc(s.value_display_en)}" placeholder="EN" />
                </td>
                <td>
                  <input class="p-input p-mb-1" data-s-lne="${s.id}" value="${esc(s.label_ne)}" placeholder="NE" />
                  <input class="p-input" data-s-len="${s.id}" value="${esc(s.label_en)}" placeholder="EN" />
                </td>
                <td><button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-stat="${s.id}"><i class="fas fa-save"></i></button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    box.querySelectorAll('[data-save-stat]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.saveStat;
        try {
          await window.API.request(`/api/admin/stats/${id}`, {
            method: 'PUT',
            body: {
              value_num: Number(box.querySelector(`[data-s-num="${id}"]`).value),
              value_display_ne: box.querySelector(`[data-s-dne="${id}"]`).value.trim(),
              value_display_en: box.querySelector(`[data-s-den="${id}"]`).value.trim(),
              label_ne: box.querySelector(`[data-s-lne="${id}"]`).value.trim(),
              label_en: box.querySelector(`[data-s-len="${id}"]`).value.trim()
            }
          });
          toast(at('saved_ok'), 'success');
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function renderLandUseEditor(box) {
    const totalPct = state.landUse.reduce((acc, l) => acc + (Number(l.percentage) || 0), 0);
    const totalSqm = state.landUse.reduce((acc, l) => {
      const v = parseFloat(String(l.area_sqm || '0').replace(/,/g, ''));
      return acc + (Number.isFinite(v) ? v : 0);
    }, 0);
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.landUse.length)} classifications &middot; Total: <strong>${esc(totalSqm.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))} sq.m.</strong> (${esc(totalPct.toFixed(2))}%)</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-land-use"><i class="fas fa-plus"></i> Add Classification</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr><th>Category (NE / EN)</th><th>%</th><th>Sq.m</th><th>Ropani (NE / EN)</th><th>Purpose (NE / EN)</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.landUse.map(l => `
              <tr>
                <td>
                  <input class="p-input p-mb-1" data-lu-cne="${l.id}" value="${esc(l.category_ne)}" placeholder="Category (NE)" />
                  <input class="p-input" data-lu-cen="${l.id}" value="${esc(l.category_en)}" placeholder="Category (EN)" />
                </td>
                <td><input type="number" step="0.01" class="p-input" style="width:90px;" data-lu-pct="${l.id}" value="${esc(l.percentage)}" /></td>
                <td><input class="p-input" style="width:120px;" data-lu-sqm="${l.id}" value="${esc(l.area_sqm)}" /></td>
                <td>
                  <input class="p-input p-mb-1" data-lu-rne="${l.id}" value="${esc(l.area_ropani_ne)}" placeholder="Ropani (NE)" />
                  <input class="p-input" data-lu-ren="${l.id}" value="${esc(l.area_ropani_en)}" placeholder="Ropani (EN)" />
                </td>
                <td>
                  <input class="p-input p-mb-1" data-lu-dne="${l.id}" value="${esc(l.description_ne || '')}" placeholder="Purpose (NE)" />
                  <input class="p-input" data-lu-den="${l.id}" value="${esc(l.description_en || '')}" placeholder="Purpose (EN)" />
                </td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-lu="${l.id}" title="Save"><i class="fas fa-save"></i></button>
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-lu="${l.id}" title="Edit Details"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-lu="${l.id}" title="Delete"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('btn-add-land-use').onclick = () => openLandUseModal(null);
    box.querySelectorAll('[data-save-lu]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.saveLu;
        try {
          await window.API.request(`/api/admin/land-use/${id}`, {
            method: 'PUT',
            body: {
              category_ne: box.querySelector(`[data-lu-cne="${id}"]`).value.trim(),
              category_en: box.querySelector(`[data-lu-cen="${id}"]`).value.trim(),
              percentage: Number(box.querySelector(`[data-lu-pct="${id}"]`).value),
              area_sqm: box.querySelector(`[data-lu-sqm="${id}"]`).value.trim(),
              area_ropani_ne: box.querySelector(`[data-lu-rne="${id}"]`).value.trim(),
              area_ropani_en: box.querySelector(`[data-lu-ren="${id}"]`).value.trim(),
              description_ne: box.querySelector(`[data-lu-dne="${id}"]`).value.trim(),
              description_en: box.querySelector(`[data-lu-den="${id}"]`).value.trim()
            }
          });
          toast(at('saved_ok'), 'success');
          await loadProjectSubtab('land_use');
        } catch (err) { await handleAdminError(err); }
      });
    });
    box.querySelectorAll('[data-edit-lu]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = state.landUse.find(x => x.id === Number(btn.dataset.editLu));
        if (item) openLandUseModal(item);
      });
    });
    box.querySelectorAll('[data-del-lu]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/land-use/${btn.dataset.delLu}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('land_use');
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openLandUseModal(item = null) {
    const isEdit = !!item;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">भू-उपयोग वर्ग (नेपाली) *</label><input class="p-input" id="lu-cne" value="${esc(item?.category_ne || '')}" placeholder="e.g. संस्थागत क्षेत्र" /></div>
        <div class="p-field"><label class="p-label">Category (English) *</label><input class="p-input" id="lu-cen" value="${esc(item?.category_en || '')}" placeholder="e.g. Institutional Area" /></div>
        <div class="p-field"><label class="p-label">प्रतिशत / Percentage (%)</label><input type="number" step="0.01" class="p-input" id="lu-pct" value="${esc(item?.percentage ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">क्षेत्रफल / Area (Sq.m.)</label><input class="p-input" id="lu-sqm" value="${esc(item?.area_sqm || '')}" placeholder="e.g. 1,250.00" /></div>
        <div class="p-field"><label class="p-label">रोपनी-आना-पैसा-दाम (नेपाली)</label><input class="p-input" id="lu-rne" value="${esc(item?.area_ropani_ne || '')}" placeholder="e.g. २-७-१-० रोपनी" /></div>
        <div class="p-field"><label class="p-label">Ropani-Aana-Paisa-Dam (English)</label><input class="p-input" id="lu-ren" value="${esc(item?.area_ropani_en || '')}" placeholder="e.g. 2-7-1-0 Ropani" /></div>
        <div class="p-field" style="grid-column:1/-1;"><label class="p-label">प्रयोजन / Purpose (नेपाली)</label><textarea class="p-textarea" rows="2" id="lu-dne">${esc(item?.description_ne || '')}</textarea></div>
        <div class="p-field" style="grid-column:1/-1;"><label class="p-label">Purpose (English)</label><textarea class="p-textarea" rows="2" id="lu-den">${esc(item?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Color</label><input type="color" class="p-input" style="height:40px; padding:4px;" id="lu-color" value="${esc(item?.color || '#1a5276')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="lu-sort" value="${esc(item?.sort_order ?? (state.landUse.length + 1))}" /></div>
      </div>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-lu"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? `Edit Land Use Classification #${item.id}` : 'Add Land Use Classification', body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-lu').onclick = async () => {
      const catNe = document.getElementById('lu-cne').value.trim();
      const catEn = document.getElementById('lu-cen').value.trim();
      if (!catNe && !catEn) {
        toast('Please enter a category name (Nepali or English).', 'error');
        return;
      }
      const payload = {
        category_ne: catNe || catEn,
        category_en: catEn || catNe,
        percentage: Number(document.getElementById('lu-pct').value || 0),
        area_sqm: document.getElementById('lu-sqm').value.trim(),
        area_ropani_ne: document.getElementById('lu-rne').value.trim(),
        area_ropani_en: document.getElementById('lu-ren').value.trim(),
        description_ne: document.getElementById('lu-dne').value.trim(),
        description_en: document.getElementById('lu-den').value.trim(),
        color: document.getElementById('lu-color').value || '#1a5276',
        sort_order: Number(document.getElementById('lu-sort').value || 0)
      };
      try {
        await window.API.request(isEdit ? `/api/admin/land-use/${item.id}` : '/api/admin/land-use', {
          method: isEdit ? 'PUT' : 'POST',
          body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('land_use');
      } catch (err) { await handleAdminError(err); }
    };
  }

  function renderProgressEditor(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.progress.length)} items</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-progress"><i class="fas fa-plus"></i> Add Progress Item</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr><th>Type</th><th>${esc(at('col_title'))}</th><th>%</th><th>${esc(at('col_status'))}</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.progress.map(item => `
              <tr>
                <td><span class="p-badge p-badge-user">${esc(item.item_type)}</span></td>
                <td><strong>${esc(field(item, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(item, 'contractor') || field(item, 'subtitle'))}</div></td>
                <td>
                  <span class="p-progress-bar"><span class="p-progress-fill" style="width:${Math.min(100, Math.max(0, Number(item.percentage || 0)))}%"></span></span>
                  ${num(item.percentage || 0)}%
                </td>
                <td>${esc(field(item, 'status') || item.status_code)}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-prog="${item.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-prog="${item.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('btn-add-progress').onclick = () => openProgressModal(null);
    box.querySelectorAll('[data-edit-prog]').forEach(b => {
      b.addEventListener('click', () => {
        const it = state.progress.find(x => x.id === Number(b.dataset.editProg));
        if (it) openProgressModal(it);
      });
    });
    box.querySelectorAll('[data-del-prog]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/progress/${b.dataset.delProg}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('progress');
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openProgressModal(it = null) {
    const isEdit = !!it;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Item Type</label>
          <select class="p-select" id="pr-type">
            ${['indicator', 'contract', 'summary', 'spec', 'milestone'].map(t => `<option value="${t}" ${it?.item_type === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">Progress % (0-100)</label><input type="number" min="0" max="100" class="p-input" id="pr-pct" value="${esc(it?.percentage ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="pr-tne" value="${esc(it?.title_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="pr-ten" value="${esc(it?.title_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Status (NE)</label><input class="p-input" id="pr-sne" value="${esc(it?.status_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Status (EN)</label><input class="p-input" id="pr-sen" value="${esc(it?.status_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Contractor (NE)</label><input class="p-input" id="pr-cne" value="${esc(it?.contractor_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Contractor (EN)</label><input class="p-input" id="pr-cen" value="${esc(it?.contractor_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Quantity (NE)</label><input class="p-input" id="pr-qne" value="${esc(it?.quantity_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Quantity (EN)</label><input class="p-input" id="pr-qen" value="${esc(it?.quantity_en || '')}" /></div>
      </div>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-prog"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? `Edit Progress #${it.id}` : 'Add Progress Item', body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-prog').onclick = async () => {
      const payload = {
        item_type: document.getElementById('pr-type').value,
        percentage: Number(document.getElementById('pr-pct').value || 0),
        title_ne: document.getElementById('pr-tne').value.trim(),
        title_en: document.getElementById('pr-ten').value.trim(),
        status_ne: document.getElementById('pr-sne').value.trim(),
        status_en: document.getElementById('pr-sen').value.trim(),
        contractor_ne: document.getElementById('pr-cne').value.trim(),
        contractor_en: document.getElementById('pr-cen').value.trim(),
        quantity_ne: document.getElementById('pr-qne').value.trim(),
        quantity_en: document.getElementById('pr-qen').value.trim()
      };
      try {
        await window.API.request(isEdit ? `/api/admin/progress/${it.id}` : '/api/admin/progress', {
          method: isEdit ? 'PUT' : 'POST',
          body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('progress');
      } catch (err) { await handleAdminError(err); }
    };
  }

  function renderWorkflowEditor(box) {
    box.innerHTML = `
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr><th>Step</th><th>${esc(at('col_title'))}</th><th>${esc(at('col_status'))}</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.workflow.map(w => `
              <tr>
                <td><strong>#${num(w.step_no)}</strong></td>
                <td><strong>${esc(field(w, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(w, 'description'))}</div></td>
                <td>
                  <select class="p-select" style="width:150px;" data-wf-status="${w.id}">
                    <option value="completed" ${w.status === 'completed' ? 'selected' : ''}>completed</option>
                    <option value="active" ${w.status === 'active' ? 'selected' : ''}>active</option>
                    <option value="upcoming" ${w.status === 'upcoming' ? 'selected' : ''}>upcoming</option>
                  </select>
                </td>
                <td><button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-wf="${w.id}"><i class="fas fa-save"></i></button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    box.querySelectorAll('[data-save-wf]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.saveWf;
        const status = box.querySelector(`[data-wf-status="${id}"]`).value;
        try {
          await window.API.request(`/api/admin/workflow/${id}`, { method: 'PUT', body: { status } });
          toast(at('saved_ok'), 'success');
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function renderCommitteesEditor(box) {
    const selected = state.committees.find(c => c.id === state.selectedCommitteeId) || state.committees[0];
    if (!selected) {
      box.innerHTML = `<div class="p-empty">No committees found.</div>`;
      return;
    }
    const members = selected.members || [];
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <select class="p-select" id="committee-selector" style="max-width:420px;">
          ${state.committees.map(c => `<option value="${c.id}" ${c.id === selected.id ? 'selected' : ''}>${esc(field(c, 'name'))} (${(c.members || []).length})</option>`).join('')}
        </select>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-member"><i class="fas fa-user-plus"></i> Add Member</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table">
          <thead><tr><th>#</th><th>${esc(at('col_name'))}</th><th>${esc(at('col_role'))}</th><th>Phone / Org</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${members.map((m, idx) => `
              <tr>
                <td>${num(idx + 1)}</td>
                <td><strong>${esc(field(m, 'name'))}</strong></td>
                <td>${esc(field(m, 'role'))}</td>
                <td>${esc(m.phone || field(m, 'organization') || '-')}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-mem="${m.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-mem="${m.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('committee-selector').onchange = (e) => {
      state.selectedCommitteeId = Number(e.target.value);
      renderCommitteesEditor(box);
    };
    document.getElementById('btn-add-member').onclick = () => openMemberModal(selected.id, null);
    box.querySelectorAll('[data-edit-mem]').forEach(b => {
      b.addEventListener('click', () => {
        const m = members.find(x => x.id === Number(b.dataset.editMem));
        if (m) openMemberModal(selected.id, m);
      });
    });
    box.querySelectorAll('[data-del-mem]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/committees/${selected.id}/members/${b.dataset.delMem}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('committees');
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openMemberModal(committeeId, m = null) {
    const isEdit = !!m;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">नाम (नेपाली) *</label><input class="p-input" id="m-nne" value="${esc(m?.name_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Name (English) *</label><input class="p-input" id="m-nen" value="${esc(m?.name_en || '')}" /></div>
        <div class="p-field"><label class="p-label">पद (नेपाली) *</label><input class="p-input" id="m-rne" value="${esc(m?.role_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Role (English) *</label><input class="p-input" id="m-ren" value="${esc(m?.role_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Phone</label><input class="p-input" id="m-phone" value="${esc(m?.phone || '')}" /></div>
        <div class="p-field"><label class="p-label">Email</label><input class="p-input" id="m-email" value="${esc(m?.email || '')}" /></div>
        <div class="p-field"><label class="p-label">Organization (NE)</label><input class="p-input" id="m-one" value="${esc(m?.organization_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Organization (EN)</label><input class="p-input" id="m-oen" value="${esc(m?.organization_en || '')}" /></div>
      </div>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-mem"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(isEdit ? 'Edit Committee Member' : 'Add Committee Member', body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-mem').onclick = async () => {
      const payload = {
        name_ne: document.getElementById('m-nne').value.trim(),
        name_en: document.getElementById('m-nen').value.trim(),
        role_ne: document.getElementById('m-rne').value.trim(),
        role_en: document.getElementById('m-ren').value.trim(),
        phone: document.getElementById('m-phone').value.trim(),
        email: document.getElementById('m-email').value.trim(),
        organization_ne: document.getElementById('m-one').value.trim(),
        organization_en: document.getElementById('m-oen').value.trim()
      };
      try {
        const url = isEdit
          ? `/api/admin/committees/${committeeId}/members/${m.id}`
          : `/api/admin/committees/${committeeId}/members`;
        await window.API.request(url, { method: isEdit ? 'PUT' : 'POST', body: payload });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('committees');
      } catch (err) { await handleAdminError(err); }
    };
  }

  function renderSettingsEditor(box) {
    const keys = [
      { key: 'contact_phone', label: 'Contact Phone' },
      { key: 'contact_email', label: 'Contact Email' },
      { key: 'contact_address', label: 'Office Address' },
      { key: 'notice_ticker', label: 'Official Notice Ticker' },
      { key: 'mit_highlight_enabled', label: 'MIT Research Highlight (true/false)' }
    ];
    // Include any extra existing settings keys
    const existingKeys = new Set(keys.map(k => k.key));
    state.settingsRows.slice(0, 12).forEach(r => {
      if (!existingKeys.has(r.key)) {
        keys.push({ key: r.key, label: r.key });
        existingKeys.add(r.key);
      }
    });

    box.innerHTML = `
      <form id="settings-editor-form">
        <div class="p-table-wrap">
          <table class="p-table">
            <thead><tr><th>Setting Key</th><th>Nepali Value (नेपाली)</th><th>English Value</th></tr></thead>
            <tbody>
              ${keys.map(k => {
                const cur = state.settings[k.key] || { ne: '', en: '' };
                return `
                  <tr>
                    <td><strong>${esc(k.label)}</strong><div class="p-text-muted p-text-sm"><code>${esc(k.key)}</code></div></td>
                    <td><input class="p-input" data-set-ne="${esc(k.key)}" value="${esc(cur.ne || '')}" /></td>
                    <td><input class="p-input" data-set-en="${esc(k.key)}" value="${esc(cur.en || '')}" /></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="p-mt-2">
          <button type="submit" class="p-btn p-btn-primary"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
        </div>
      </form>
    `;

    document.getElementById('settings-editor-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {};
      keys.forEach(k => {
        payload[k.key] = {
          ne: box.querySelector(`[data-set-ne="${k.key}"]`).value,
          en: box.querySelector(`[data-set-en="${k.key}"]`).value
        };
      });
      try {
        await window.API.request('/api/admin/settings', { method: 'PUT', body: { settings: payload } });
        toast(at('saved_ok'), 'success');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 6. GRIEVANCES INBOX ==================== */
  async function loadGrievances() {
    const status = document.getElementById('grievance-status-filter').value;
    const url = status ? `/api/admin/grievances?status=${encodeURIComponent(status)}` : '/api/admin/grievances';
    const res = await window.API.request(url);
    state.grievances = res.grievances || [];
    renderGrievances();
  }

  function renderGrievances() {
    const tbody = document.getElementById('grievances-tbody');
    if (!state.grievances.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">No grievances found.</td></tr>`;
      return;
    }
    tbody.innerHTML = state.grievances.map(g => `
      <tr>
        <td><span class="ticket-no">${esc(g.ticket_no)}</span></td>
        <td>
          <strong>${esc(g.full_name)}</strong>
          <div class="p-text-muted p-text-sm">${esc(g.phone)} ${g.email ? `| ${esc(g.email)}` : ''}</div>
          ${g.ward_no || g.kitta_no ? `<div class="p-text-muted p-text-sm">Ward: ${esc(g.ward_no || '-')} | Kitta: ${esc(g.kitta_no || '-')}</div>` : ''}
        </td>
        <td>
          <strong>${esc(g.subject)}</strong>
          <div class="p-text-muted p-text-sm">${esc(g.message).slice(0, 90)}</div>
        </td>
        <td>${statusBadge(g.status)}</td>
        <td>${esc((g.created_at || '').slice(0, 10))}</td>
        <td>
          <button type="button" class="p-btn p-btn-primary p-btn-sm" data-reply-g="${g.id}">
            <i class="fas fa-reply"></i> ${esc(at('btn_reply'))}
          </button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-reply-g]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = state.grievances.find(x => x.id === Number(btn.dataset.replyG));
        if (g) openGrievanceModal(g);
      });
    });
  }

  function openGrievanceModal(g) {
    const body = `
      <div class="p-alert p-alert-info">
        <div>
          <strong>${esc(g.ticket_no)}</strong> — ${esc(g.full_name)} (${esc(g.phone)}${g.email ? `, ${esc(g.email)}` : ''})<br/>
          <span class="p-text-sm">Category: ${esc(g.category)} | Ward: ${esc(g.ward_no || '-')} | Kitta: ${esc(g.kitta_no || '-')}</span>
        </div>
      </div>
      <div class="p-mb-2">
        <strong>${esc(g.subject)}</strong>
        <p class="p-mt-1" style="white-space:pre-wrap; background:#f8fbfe; padding:12px; border-radius:8px; border:1px solid #dce4ee;">${esc(g.message)}</p>
      </div>
      <div class="p-field">
        <label class="p-label">${esc(at('col_status'))}</label>
        <select class="p-select" id="gm-status">
          <option value="pending" ${g.status === 'pending' ? 'selected' : ''}>Pending / विचाराधीन</option>
          <option value="in_review" ${g.status === 'in_review' ? 'selected' : ''}>In Review / प्रक्रियामा</option>
          <option value="resolved" ${g.status === 'resolved' ? 'selected' : ''}>Resolved / समाधान भयो</option>
          <option value="closed" ${g.status === 'closed' ? 'selected' : ''}>Closed / बन्द गरियो</option>
        </select>
      </div>
      <div class="p-field">
        <label class="p-label">Official Admin Reply (आधिकारिक जवाफ)</label>
        <textarea class="p-textarea" id="gm-reply" placeholder="Write official reply to the citizen...">${esc(g.admin_reply || '')}</textarea>
      </div>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-success" id="modal-save-g"><i class="fas fa-paper-plane"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(`Grievance ${g.ticket_no}`, body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-g').onclick = async () => {
      try {
        await window.API.request(`/api/admin/grievances/${g.id}`, {
          method: 'PUT',
          body: {
            status: document.getElementById('gm-status').value,
            admin_reply: document.getElementById('gm-reply').value.trim()
          }
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadOverview();
        if (activeTab === 'grievances') await loadGrievances();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 7. USERS & ROLES ==================== */
  async function loadUsers() {
    const res = await window.API.request('/api/admin/users');
    state.users = res.users || [];
    renderUsers();
  }

  function renderUsers() {
    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = state.users.map(u => {
      const cat = u.user_category || 'sthaniya';
      const catBadgeClass = cat === 'landowner' ? 'p-badge-gold' : 'p-badge-neutral';
      return `
      <tr>
        <td>#${u.id}</td>
        <td><strong>${esc(u.name)}</strong></td>
        <td><span class="p-badge ${catBadgeClass}">${esc(designationLabel(cat))}</span></td>
        <td>${esc(u.email)}<div class="p-text-muted p-text-sm">${esc(u.phone || '')}</div></td>
        <td>${formatUserLandSummary(u)}</td>
        <td><span class="p-badge p-badge-${u.role === 'admin' ? 'admin' : 'user'}">${esc(u.role)}</span></td>
        <td><span class="p-badge p-badge-${u.is_active ? 'active' : 'inactive'}">${u.is_active ? 'Active' : 'Inactive'}</span></td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-toggle-role="${u.id}">
              ${u.role === 'admin' ? 'Make User' : 'Make Admin'}
            </button>
            <button type="button" class="p-btn ${u.is_active ? 'p-btn-danger' : 'p-btn-success'} p-btn-sm" data-toggle-active="${u.id}">
              ${u.is_active ? 'Disable' : 'Enable'}
            </button>
          </div>
        </td>
      </tr>
    `;
    }).join('');

    tbody.querySelectorAll('[data-toggle-role]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const u = state.users.find(x => x.id === Number(btn.dataset.toggleRole));
        if (!u) return;
        const newRole = u.role === 'admin' ? 'user' : 'admin';
        const activeAdmins = state.users.filter(x => x.role === 'admin' && x.is_active).length;

        if (u.role === 'admin' && newRole === 'user' && u.is_active && activeAdmins <= 1) {
          toast(
            lang() === 'ne'
              ? 'अन्तिम सक्रिय प्रशासक (Admin) लाई सामान्य प्रयोगकर्ता बनाउन मिल्दैन। पहिले अर्को प्रशासक थप्नुहोस्।'
              : 'Cannot demote the last active administrator. Create another admin first.',
            'error'
          );
          return;
        }

        if (adminUser && u.id === adminUser.id && newRole === 'user') {
          const msg = lang() === 'ne'
            ? 'तपाईं आफ्नै खातालाई सामान्य प्रयोगकर्ता (User) बनाउँदै हुनुहुन्छ। यसपछि प्रशासन प्यानलमा पहुँच रहने छैन र नागरिक पोर्टलमा सारिनेछ। के तपाईं निश्चित हुनुहुन्छ?'
            : 'You are changing your own account from Admin to Citizen User. You will lose Admin access and be redirected to the Citizen Portal. Continue?';
          if (!confirm(msg)) return;
        }

        btn.disabled = true;
        try {
          const res = await window.API.request(`/api/admin/users/${u.id}`, { method: 'PUT', body: { role: newRole } });
          const updated = res && res.user ? res.user : null;
          if (updated && adminUser && updated.id === adminUser.id && updated.role !== 'admin') {
            if (window.API && window.API.setCachedUser) window.API.setCachedUser(updated);
            if (window.API && window.API.setFlashToast) {
              window.API.setFlashToast(
                lang() === 'ne'
                  ? 'तपाईंको भूमिका सामान्य प्रयोगकर्तामा परिवर्तन भयो। नागरिक पोर्टलमा सारियो।'
                  : 'Your role was changed to Citizen User. Redirected to Citizen Portal.',
                'info'
              );
            }
            document.body.classList.remove('admin-authorized');
            window.location.replace('/portal.html');
            return;
          }
          toast(at('saved_ok'), 'success');
          await loadUsers();
        } catch (err) {
          await handleAdminError(err);
        } finally {
          btn.disabled = false;
        }
      });
    });
    tbody.querySelectorAll('[data-toggle-active]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const u = state.users.find(x => x.id === Number(btn.dataset.toggleActive));
        if (!u) return;
        const nextActive = !u.is_active;
        const activeAdmins = state.users.filter(x => x.role === 'admin' && x.is_active).length;

        if (u.role === 'admin' && !nextActive && activeAdmins <= 1) {
          toast(
            lang() === 'ne'
              ? 'अन्तिम सक्रिय प्रशासक (Admin) खाता निष्क्रिय गर्न मिल्दैन।'
              : 'Cannot disable the last active administrator account.',
            'error'
          );
          return;
        }

        if (adminUser && u.id === adminUser.id && !nextActive) {
          const msg = lang() === 'ne'
            ? 'तपाईं आफ्नै खाता निष्क्रिय गर्दै हुनुहुन्छ र लगआउट हुनुहुनेछ। के तपाईं निश्चित हुनुहुन्छ?'
            : 'You are disabling your own account and will be signed out. Continue?';
          if (!confirm(msg)) return;
        }

        btn.disabled = true;
        try {
          const res = await window.API.request(`/api/admin/users/${u.id}`, { method: 'PUT', body: { is_active: nextActive } });
          const updated = res && res.user ? res.user : null;
          if (updated && adminUser && updated.id === adminUser.id && !updated.is_active) {
            await window.API.logout();
            return;
          }
          toast(at('saved_ok'), 'success');
          await loadUsers();
        } catch (err) {
          await handleAdminError(err);
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  function openAddUserModal() {
    const namePh = lang() === 'ne' ? 'आफ्नो पूरा नाम लेख्नुहोस्' : 'Enter full name';
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Full Name *</label><input class="p-input" id="u-name" required placeholder="${esc(namePh)}" /></div>
        <div class="p-field"><label class="p-label">Email *</label><input type="email" class="p-input" id="u-email" required /></div>
        <div class="p-field"><label class="p-label">Password *</label><input type="password" class="p-input" id="u-pwd" minlength="6" required /></div>
        <div class="p-field"><label class="p-label">${esc(at('col_designation'))}</label>
          <select class="p-select" id="u-category">
            <option value="sthaniya">${esc(designationLabel('sthaniya'))}</option>
            <option value="landowner">${esc(designationLabel('landowner'))}</option>
            <option value="janapratinidhi">${esc(designationLabel('janapratinidhi'))}</option>
            <option value="technical">${esc(designationLabel('technical'))}</option>
            <option value="other">${esc(designationLabel('other'))}</option>
          </select>
        </div>
        <div class="p-field"><label class="p-label">Role</label>
          <select class="p-select" id="u-role">
            <option value="user">Citizen (user)</option>
            <option value="admin">Administrator (admin)</option>
          </select>
        </div>
        <div class="p-field"><label class="p-label">Phone</label><input class="p-input" id="u-phone" /></div>
        <div class="p-field"><label class="p-label">Ward No.</label><input class="p-input" id="u-ward" /></div>
      </div>
    `;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-user"><i class="fas fa-user-plus"></i> ${esc(at('btn_save'))}</button>
    `;
    openModal(at('btn_add_user'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    const saveUserBtn = document.getElementById('modal-save-user');
    saveUserBtn.onclick = async () => {
      saveUserBtn.disabled = true;
      try {
        await window.API.request('/api/admin/users', {
          method: 'POST',
          body: {
            name: document.getElementById('u-name').value.trim(),
            email: document.getElementById('u-email').value.trim(),
            password: document.getElementById('u-pwd').value,
            user_category: document.getElementById('u-category').value,
            role: document.getElementById('u-role').value,
            phone: document.getElementById('u-phone').value.trim(),
            ward_no: document.getElementById('u-ward').value.trim()
          }
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadUsers();
      } catch (err) { await handleAdminError(err); }
      finally { saveUserBtn.disabled = false; }
    };
  }

  /* ==================== TAB ROUTING & INIT ==================== */
  async function openAdminTab(tab) {
    activeTab = tab;
    document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.toggle('active', b.dataset.adminTab === tab));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('p-hidden', s.id !== `admin-sec-${tab}`));
    document.getElementById('admin-page-heading').textContent = at(`nav_${tab}`);

    // Close mobile sidebar drawer
    document.getElementById('admin-sidebar').classList.remove('open');
    document.getElementById('admin-overlay').classList.remove('open');

    try {
      if (tab === 'overview') await loadOverview();
      else if (tab === 'notices') await loadNotices();
      else if (tab === 'documents') await loadDocuments();
      else if (tab === 'gallery') await loadGallery();
      else if (tab === 'project') await loadProjectSubtab(activeProjTab);
      else if (tab === 'grievances') await loadGrievances();
      else if (tab === 'users') await loadUsers();
    } catch (err) {
      await handleAdminError(err);
    }
  }

  async function initAdmin() {
    adminUser = window.API ? await window.API.getUser(true) : null;
    if (!adminUser || adminUser.role !== 'admin') {
      redirectNonAdmin(adminUser);
      return;
    }

    document.body.classList.add('admin-authorized');
    document.getElementById('admin-user-name').textContent = adminUser.name || 'Admin';
    document.getElementById('admin-user-email').textContent = adminUser.email || '';
    applyAdminI18n();

    // Sidebar navigation
    document.querySelectorAll('[data-admin-tab]').forEach(b => {
      b.addEventListener('click', () => openAdminTab(b.dataset.adminTab));
    });
    document.querySelectorAll('[data-admin-jump]').forEach(b => {
      b.addEventListener('click', () => openAdminTab(b.dataset.adminJump));
    });

    // Mobile drawer
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('admin-overlay');
    document.getElementById('admin-menu-toggle').onclick = () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    };
    overlay.onclick = () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    };

    // Language toggle
    document.getElementById('admin-lang-toggle').onclick = () => {
      if (window.I18N) window.I18N.toggle();
    };
    if (window.I18N) {
      window.I18N.onChange(() => {
        applyAdminI18n();
        openAdminTab(activeTab);
      });
    }

    // Logout
    document.getElementById('admin-logout-btn').onclick = () => window.API.logout();

    // Modal close
    document.getElementById('admin-modal-close').onclick = closeModal;
    document.getElementById('admin-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'admin-modal-backdrop') closeModal();
    });

    // Action buttons
    document.getElementById('btn-add-notice').onclick = () => openNoticeModal(null);
    document.getElementById('btn-add-document').onclick = () => openDocumentModal(null);
    document.getElementById('btn-add-photo').onclick = () => openPhotoModal(null);
    document.getElementById('btn-add-user').onclick = openAddUserModal;
    document.getElementById('grievance-status-filter').onchange = loadGrievances;
    document.getElementById('btn-refresh-grievances').onclick = loadGrievances;

    // Project Data subtabs
    document.querySelectorAll('[data-proj-tab]').forEach(b => {
      b.addEventListener('click', () => loadProjectSubtab(b.dataset.projTab));
    });

    await openAdminTab('overview');
  }

  document.addEventListener('DOMContentLoaded', initAdmin);

  window.addEventListener('pageshow', async (e) => {
    if (!e.persisted || !window.API) return;
    document.body.classList.remove('admin-authorized');
    const fresh = await window.API.getUser(true);
    if (!fresh || fresh.role !== 'admin') {
      redirectNonAdmin(fresh);
      return;
    }
    adminUser = fresh;
    document.body.classList.add('admin-authorized');
  });
})();
