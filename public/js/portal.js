/* ============================================================================
   Baireni Land Pooling Project — Auth (login.html) & Citizen Portal (portal.html)
   ============================================================================ */

(function () {
  const PORTAL_DICT = {
    ne: {
      auth_brand_title: 'बैरेनी जग्गा एकीकरण आयोजना\nडिजिटल सेवा पोर्टल',
      auth_brand_desc: 'व्यास नगरपालिका वडा नं. १०, तनहुँ अन्तर्गत सञ्चालित बैरेनी जग्गा एकीकरण आयोजनाको आधिकारिक नागरिक सेवा पोर्टलमा स्वागत छ।',
      auth_feat_1: 'अनलाइन गुनासो तथा सुझाव दर्ता र टिकट नं. बाट अवस्था ट्र्याक',
      auth_feat_2: 'आयोजनाका महत्वपूर्ण सूचना तथा दस्तावेजहरू सुरक्षित (Bookmark) गर्नुहोस्',
      auth_feat_3: 'आफ्नो नागरिक प्रोफाइल तथा सम्पर्क विवरण अद्यावधिक गर्नुहोस्',
      auth_brand_footer: 'आयोजना कार्यान्वयन इकाई (PIU), बैरेनी, व्यास-१०, तनहुँ',
      tab_login: 'लगइन',
      tab_register: 'नागरिक दर्ता',
      label_email: 'इमेल ठेगाना',
      label_password: 'पासवर्ड',
      label_full_name: 'पूरा नाम',
      label_phone: 'मोबाइल / फोन नं.',
      label_ward: 'वडा नं.',
      label_kitta: 'साविक कित्ता नं.',
      label_category: 'वर्ग / विषय क्षेत्र',
      label_subject: 'विषय',
      label_message: 'विस्तृत विवरण',
      label_current_pwd: 'हालको पासवर्ड',
      label_new_pwd: 'नयाँ पासवर्ड',
      label_confirm_pwd: 'नयाँ पासवर्ड पुष्टि गर्नुहोस्',
      btn_login: 'पोर्टलमा प्रवेश गर्नुहोस्',
      btn_register: 'नागरिक खाता दर्ता गर्नुहोस्',
      ptab_overview: 'सारांश तथा सूचना',
      ptab_plot: 'कित्ता तथा लालपुर्जा विवरण',
      ptab_grievances: 'गुनासो तथा सुझाव',
      ptab_bookmarks: 'सुरक्षित सूचना तथा प्रोफाइल',
      nav_admin_cms: 'प्रशासन प्यानल (Admin CMS)',
      btn_logout: 'लगआउट',
      welcome_greeting: 'नमस्कार,',
      welcome_sub: 'बैरेनी जग्गा एकीकरण आयोजनाको आधिकारिक जग्गाधनी तथा नागरिक सेवा पोर्टल',
      btn_new_grievance: 'नयाँ गुनासो दर्ता',
      kpi_my_grievances: 'मेरा कुल गुनासोहरू',
      kpi_replied_grievances: 'जवाफ प्राप्त गुनासो',
      kpi_saved_items: 'सुरक्षित सूचना/दस्तावेज',
      recent_activity_title: 'पछिल्ला आधिकारिक जवाफ तथा गतिविधि',
      plot_cs_title: 'शीघ्र आउँदैछ (Coming Soon) — डिजिटल कित्ता तथा लालपुर्जा विवरण सेवा',
      plot_cs_desc: 'नापी तथा मालपोत डिजिटल एकीकरण पश्चात उपलब्ध हुनेछ। हाल यो सेवाको पूर्वावलोकन (Preview) मात्र देखाइएको छ। विस्तृत जानकारीको लागि आयोजना कार्यान्वयन इकाई (PIU), बैरेनीमा सम्पर्क गर्नुहोस्।',
      plot_lookup_heading: 'साविक कित्ता तथा नयाँ घडेरी खोजी (पूर्वावलोकन)',
      badge_coming_soon: 'शीघ्र आउँदैछ / Coming Soon',
      preview_only: 'पूर्वावलोकन मात्र',
      plot_sabik_kitta: 'साविक कित्ता नं. (Sabik Kitta No.)',
      plot_map_sheet: 'नक्सा सिट नं. (Map Sheet No.)',
      plot_owner_name: 'जग्गाधनीको नाम (Landowner Name)',
      plot_search_btn: 'कित्ता विवरण खोज्नुहोस् (शीघ्र उपलब्ध)',
      stage_1: 'जग्गा योगदान',
      stage_2: 'नयाँ घडेरी बाँडफाँड',
      stage_3: 'नापी प्रमाणीकरण',
      stage_4: 'लालपुर्जा वितरण',
      stage_pending_sync: 'एकीकरण बाँकी',
      track_title: 'टिकट नं. बाट गुनासो अवस्था खोज्नुहोस्',
      btn_track: 'खोज्नुहोस्',
      grievance_form_title: 'नयाँ गुनासो वा सुझाव दर्ता गर्नुहोस्',
      cat_land_pooling: 'जग्गा एकीकरण तथा घडेरी',
      cat_infrastructure: 'सडक, नाली तथा पूर्वाधार',
      cat_survey: 'नापी तथा सिमाना',
      cat_suggestion: 'सुझाव तथा परामर्श',
      cat_general: 'अन्य / सामान्य गुनासो',
      btn_submit_grievance: 'गुनासो दर्ता गर्नुहोस्',
      my_grievances_title: 'मेरा दर्ता गरिएका गुनासो तथा जवाफहरू',
      btn_refresh: 'ताजा गर्नुहोस्',
      bookmarks_title: 'सुरक्षित सूचना तथा दस्तावेजहरू (Bookmarks)',
      profile_update_title: 'प्रोफाइल अद्यावधिक',
      btn_save_profile: 'प्रोफाइल सुरक्षित गर्नुहोस्',
      password_change_title: 'पासवर्ड परिवर्तन',
      btn_change_pwd: 'पासवर्ड परिवर्तन गर्नुहोस्',
      official_reply: 'आधिकारिक कार्यालय जवाफ (PIU / प्रशासन)',
      no_grievances: 'तपाईंले अहिलेसम्म कुनै गुनासो दर्ता गर्नुभएको छैन।',
      no_activity: 'हाल कुनै नयाँ आधिकारिक जवाफ वा गतिविधि छैन।',
      no_bookmarks: 'तपाईंले अहिलेसम्म कुनै सूचना वा दस्तावेज सुरक्षित (Bookmark) गर्नुभएको छैन।',
      btn_remove: 'हटाउनुहोस्',
      btn_open: 'हेर्नुहोस् / डाउनलोड',
      type_notice: 'सूचना',
      type_document: 'दस्तावेज',
      type_gallery: 'फोटो',
      status_pending: 'विचाराधीन',
      status_in_review: 'प्रक्रियामा',
      status_in_progress: 'प्रक्रियामा',
      status_resolved: 'समाधान भयो',
      status_closed: 'बन्द गरियो',
      status_rejected: 'अस्वीकृत',
      desig_landowner: 'जग्गाधनी',
      desig_janapratinidhi: 'जनप्रतिनिधि',
      desig_sthaniya: 'स्थानीय बासिन्दा',
      desig_technical: 'प्राविधिक',
      desig_other: 'अन्य',
      land_empty_hint: 'जग्गा स्वामित्व विवरण हाल खाली छ (ऐच्छिक)। प्रोफाइल अद्यावधिकबाट विवरण थप्न सक्नुहुन्छ।'
    },
    en: {
      auth_brand_title: 'Baireni Land Pooling Project\nDigital Service Portal',
      auth_brand_desc: 'Welcome to the official Citizen Service Portal of Baireni Land Pooling Project, Vyas Municipality Ward-10, Tanahun.',
      auth_feat_1: 'Submit online grievances/suggestions and track status by Ticket No.',
      auth_feat_2: 'Bookmark important project notices and downloadable documents',
      auth_feat_3: 'Manage your citizen profile and contact details',
      auth_brand_footer: 'Project Implementation Unit (PIU), Baireni, Vyas-10, Tanahun',
      tab_login: 'Login',
      tab_register: 'Citizen Register',
      label_email: 'Email Address',
      label_password: 'Password',
      label_full_name: 'Full Name',
      label_phone: 'Mobile / Phone No.',
      label_ward: 'Ward No.',
      label_kitta: 'Sabik Kitta No.',
      label_category: 'Category',
      label_subject: 'Subject',
      label_message: 'Detailed Message',
      label_current_pwd: 'Current Password',
      label_new_pwd: 'New Password',
      label_confirm_pwd: 'Confirm New Password',
      btn_login: 'Sign In to Portal',
      btn_register: 'Create Citizen Account',
      ptab_overview: 'Overview & Notifications',
      ptab_plot: 'Plot & Lalpurja Lookup',
      ptab_grievances: 'Grievances & Suggestions',
      ptab_bookmarks: 'Saved Items & Profile',
      nav_admin_cms: 'Admin CMS Dashboard',
      btn_logout: 'Logout',
      welcome_greeting: 'Welcome,',
      welcome_sub: 'Official Landowner & Citizen Service Portal — Baireni Land Pooling Project',
      btn_new_grievance: 'Submit Grievance',
      kpi_my_grievances: 'My Total Grievances',
      kpi_replied_grievances: 'Official Replies Received',
      kpi_saved_items: 'Saved Notices & Docs',
      recent_activity_title: 'Recent Official Replies & Activity',
      plot_cs_title: 'Coming Soon — Digital Plot & Lalpurja Status Lookup',
      plot_cs_desc: 'Will be available after Survey (Napi) and Land Revenue (Malpot) digital integration. Currently displaying a preview skeleton only. For immediate queries, please contact the PIU Office at Baireni.',
      plot_lookup_heading: 'Sabik Kitta & New Plot Search (Preview)',
      badge_coming_soon: 'Coming Soon / शीघ्र आउँदैछ',
      preview_only: 'PREVIEW ONLY',
      plot_sabik_kitta: 'Sabik Kitta No.',
      plot_map_sheet: 'Map Sheet No.',
      plot_owner_name: 'Landowner Full Name',
      plot_search_btn: 'Lookup Plot Status (Coming Soon)',
      stage_1: 'Land Contribution',
      stage_2: 'New Plot Allocation',
      stage_3: 'Napi Verification',
      stage_4: 'Lalpurja Issuance',
      stage_pending_sync: 'Pending Integration',
      track_title: 'Track Grievance Status by Ticket No.',
      btn_track: 'Track Ticket',
      grievance_form_title: 'Submit a New Grievance or Suggestion',
      cat_land_pooling: 'Land Pooling & Plot Allocation',
      cat_infrastructure: 'Roads, Drainage & Infrastructure',
      cat_survey: 'Survey & Boundary (Napi)',
      cat_suggestion: 'Suggestion & Feedback',
      cat_general: 'General Inquiry',
      btn_submit_grievance: 'Submit Grievance',
      my_grievances_title: 'My Submitted Grievances & Official Replies',
      btn_refresh: 'Refresh',
      bookmarks_title: 'Saved Notices & Documents (Bookmarks)',
      profile_update_title: 'Update Profile',
      btn_save_profile: 'Save Profile',
      password_change_title: 'Change Password',
      btn_change_pwd: 'Update Password',
      official_reply: 'Official Office Reply (PIU / Admin)',
      no_grievances: 'You have not submitted any grievances yet.',
      no_activity: 'No recent official replies or activity yet.',
      no_bookmarks: 'You have not bookmarked any notices or documents yet.',
      btn_remove: 'Remove',
      btn_open: 'View / Download',
      type_notice: 'Notice',
      type_document: 'Document',
      type_gallery: 'Photo',
      status_pending: 'Pending',
      status_in_review: 'In Progress',
      status_in_progress: 'In Progress',
      status_resolved: 'Resolved',
      status_closed: 'Closed',
      status_rejected: 'Rejected',
      desig_landowner: 'Landowner',
      desig_janapratinidhi: 'Elected Representative',
      desig_sthaniya: 'Local Resident',
      desig_technical: 'Technical Personnel',
      desig_other: 'Other',
      land_empty_hint: 'No land ownership details added yet (optional). You can add them anytime from Update Profile.'
    }
  };

  function lang() {
    return window.I18N ? window.I18N.getLang() : 'ne';
  }

  function pt(key) {
    const l = lang();
    return (PORTAL_DICT[l] && PORTAL_DICT[l][key]) || PORTAL_DICT.ne[key] || key;
  }

  function esc(str) {
    if (window.API && window.API.escapeHtml) return window.API.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function notify(msg, type = 'info') {
    if (window.API && window.API.toast) {
      window.API.toast(msg, type);
      return;
    }
    const c = document.getElementById('p-toast-container');
    if (!c) return;
    const div = document.createElement('div');
    div.className = `p-toast ${type}`;
    div.textContent = msg;
    c.appendChild(div);
    setTimeout(() => div.remove(), 3500);
  }

  function applyPortalI18n() {
    document.querySelectorAll('[data-p-i18n]').forEach(el => {
      const key = el.getAttribute('data-p-i18n');
      const val = pt(key);
      if (key === 'auth_brand_title') {
        el.innerHTML = esc(val).replace(/\n/g, '<br/>');
      } else {
        el.textContent = val;
      }
    });
    if (window.I18N && window.I18N.applyDom) {
      window.I18N.applyDom(document);
    }
  }

  function designationLabel(cat) {
    const code = cat || 'sthaniya';
    const key = `auth.cat.${code}`;
    if (window.I18N && window.I18N.t) {
      const val = window.I18N.t(key, '');
      if (val && val !== key) return val;
    }
    return pt(`desig_${code}`) || code;
  }

  function designationIcon(cat) {
    const map = {
      landowner: 'fa-map-marked-alt',
      janapratinidhi: 'fa-landmark',
      sthaniya: 'fa-house-user',
      technical: 'fa-hard-hat',
      other: 'fa-user-tag'
    };
    return map[cat] || 'fa-user-tag';
  }

  function i18nLabel(key, fallbackNe, fallbackEn) {
    if (window.I18N && window.I18N.t) {
      const val = window.I18N.t(key, '');
      if (val && val !== key) return val;
    }
    return lang() === 'en' ? fallbackEn : fallbackNe;
  }

  function hasLandDetails(u) {
    if (!u) return false;
    return Boolean(
      (u.land_kitta_no && String(u.land_kitta_no).trim()) ||
      (u.land_area && String(u.land_area).trim()) ||
      (u.land_ward_tole && String(u.land_ward_tole).trim()) ||
      (u.lalpurja_no && String(u.lalpurja_no).trim()) ||
      (u.land_notes && String(u.land_notes).trim())
    );
  }

  function toggleLandownerSection(sectionEl, isOpen) {
    if (!sectionEl) return;
    sectionEl.classList.toggle('is-open', !!isOpen);
    sectionEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  function statusBadge(status) {
    const s = String(status || 'pending').toLowerCase();
    const label = pt(`status_${s}`) || s;
    return `<span class="p-badge p-badge-${esc(s)}">${esc(label)}</span>`;
  }

  function categoryLabel(cat) {
    return pt(`cat_${cat}`) || cat || '-';
  }

  function renderTicketCard(g) {
    const replyHtml = g.admin_reply
      ? `<div class="admin-reply-box">
           <div class="admin-reply-header">
             <span><i class="fas fa-check-circle"></i> ${esc(pt('official_reply'))}</span>
             <span>${esc(g.replied_at || '')}</span>
           </div>
           <div class="admin-reply-text">${esc(g.admin_reply)}</div>
         </div>`
      : '';

    return `
      <div class="ticket-card">
        <div class="ticket-header">
          <div class="p-flex">
            <span class="ticket-no">${esc(g.ticket_no)}</span>
            <span class="p-badge p-badge-neutral">${esc(categoryLabel(g.category))}</span>
          </div>
          ${statusBadge(g.status)}
        </div>
        <div class="ticket-subject">${esc(g.subject)}</div>
        <div class="ticket-message">${esc(g.message)}</div>
        <div class="ticket-meta">
          <span><i class="far fa-calendar"></i> ${esc((g.created_at || '').slice(0, 16))}</span>
          ${g.ward_no ? `<span><i class="fas fa-map-pin"></i> ${esc(pt('label_ward'))}: ${esc(g.ward_no)}</span>` : ''}
          ${g.kitta_no ? `<span><i class="fas fa-border-all"></i> ${esc(pt('label_kitta'))}: ${esc(g.kitta_no)}</span>` : ''}
        </div>
        ${replyHtml}
      </div>
    `;
  }

  /* ==================== LOGIN & REGISTER PAGE ==================== */
  function resolvePostLoginUrl(user, nextUrl) {
    const isAdmin = Boolean(user && user.role === 'admin');
    let candidate = '';
    if (nextUrl && typeof nextUrl === 'string' && nextUrl.startsWith('/') && !nextUrl.startsWith('//')) {
      candidate = nextUrl;
    }
    if (candidate) {
      const lower = candidate.toLowerCase();
      if (lower.includes('/login')) candidate = '';
      if (!isAdmin && lower.includes('/admin')) candidate = '';
    }
    if (candidate) return candidate;
    return isAdmin ? '/admin.html' : '/portal.html';
  }

  async function initLoginPage() {
    const params = new URLSearchParams(window.location.search);
    const nextUrl = params.get('next');

    // Redirect immediately if already authenticated (never send citizens back to /admin.html)
    const existing = window.API ? await window.API.getUser(true) : null;
    if (existing) {
      window.location.replace(resolvePostLoginUrl(existing, nextUrl));
      return;
    }

    if (window.API) await window.API.renderLayout('login');
    applyPortalI18n();

    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const alertBox = document.getElementById('auth-alert');
    const tabBtns = document.querySelectorAll('[data-auth-tab]');

    function showAlert(msg, type = 'error') {
      alertBox.className = `p-alert p-alert-${type}`;
      alertBox.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i><span>${esc(msg)}</span>`;
      alertBox.classList.remove('p-hidden');
    }

    function switchTab(tab) {
      alertBox.classList.add('p-hidden');
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.authTab === tab));
      loginForm.classList.toggle('p-hidden', tab !== 'login');
      regForm.classList.toggle('p-hidden', tab !== 'register');
    }

    tabBtns.forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.authTab)));
    if (params.get('tab') === 'register') switchTab('register');

    // Login Submit
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.classList.add('p-hidden');
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      if (!email || !password) {
        showAlert(lang() === 'ne' ? 'कृपया इमेल र पासवर्ड दुवै भर्नुहोस्।' : 'Please enter both email and password.');
        return;
      }
      const btn = document.getElementById('login-submit-btn');
      btn.disabled = true;
      try {
        const res = await window.API.request('/api/auth/login', {
          method: 'POST',
          body: { email, password }
        });
        const user = res.user;
        if (window.API && window.API.setCachedUser) window.API.setCachedUser(user);
        notify(lang() === 'ne' ? 'सफलतापूर्वक लगइन भयो!' : 'Signed in successfully!', 'success');
        window.location.replace(resolvePostLoginUrl(user, nextUrl));
      } catch (err) {
        showAlert(err.message || (lang() === 'ne' ? 'लगइन असफल भयो।' : 'Login failed.'));
        btn.disabled = false;
      }
    });

    // Toggle optional Land Ownership Details when 'landowner' is selected
    const regCatEl = document.getElementById('reg-category');
    const regLandSection = document.getElementById('reg-landowner-section');
    if (regCatEl && regLandSection) {
      const syncRegLand = () => toggleLandownerSection(regLandSection, regCatEl.value === 'landowner');
      regCatEl.addEventListener('change', syncRegLand);
      syncRegLand();
    }

    // Register Submit
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.classList.add('p-hidden');
      const userCategory = (document.getElementById('reg-category')?.value || 'sthaniya').trim();
      const landKittaNo = (document.getElementById('reg-land-kitta')?.value || '').trim();
      const landArea = (document.getElementById('reg-land-area')?.value || '').trim();
      const landWardTole = (document.getElementById('reg-land-ward-tole')?.value || '').trim();
      const lalpurjaNo = (document.getElementById('reg-lalpurja-no')?.value || '').trim();
      const landNotes = (document.getElementById('reg-land-notes')?.value || '').trim();

      const payload = {
        name: document.getElementById('reg-name').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        phone: document.getElementById('reg-phone').value.trim(),
        password: document.getElementById('reg-password').value,
        ward_no: (document.getElementById('reg-ward')?.value || '').trim(),
        kitta_no: landKittaNo,
        user_category: userCategory,
        land_kitta_no: landKittaNo,
        land_area: landArea,
        land_ward_tole: landWardTole,
        lalpurja_no: lalpurjaNo,
        land_notes: landNotes
      };
      if (!payload.name || !payload.email || !payload.phone || payload.password.length < 6) {
        showAlert(lang() === 'ne' ? 'कृपया आवश्यक विवरण र कम्तिमा ६ अक्षरको पासवर्ड भर्नुहोस्।' : 'Please fill all required fields and a password of at least 6 characters.');
        return;
      }
      const btn = document.getElementById('register-submit-btn');
      btn.disabled = true;
      try {
        const regRes = await window.API.request('/api/auth/register', {
          method: 'POST',
          body: payload
        });
        if (window.API && window.API.setCachedUser && regRes && regRes.user) {
          window.API.setCachedUser(regRes.user);
        }
        notify(lang() === 'ne' ? 'खाता सफलतापूर्वक दर्ता भयो!' : 'Citizen account created successfully!', 'success');
        window.location.replace(resolvePostLoginUrl(regRes ? regRes.user : null, nextUrl));
      } catch (err) {
        showAlert(err.message || (lang() === 'ne' ? 'दर्ता असफल भयो।' : 'Registration failed.'));
        btn.disabled = false;
      }
    });

    if (window.I18N) {
      window.I18N.onChange(() => applyPortalI18n());
    }
  }

  /* ==================== CITIZEN PORTAL PAGE ==================== */
  let currentUser = null;
  let myGrievances = [];
  let myBookmarks = [];

  function populateUserUI() {
    if (!currentUser) return;
    const initials = (currentUser.name || 'U').trim().slice(0, 2).toUpperCase();
    document.getElementById('portal-avatar').textContent = initials;
    document.getElementById('portal-user-name').textContent = currentUser.name || '';
    document.getElementById('portal-user-email').textContent = currentUser.email || '';
    document.getElementById('welcome-name').textContent = currentUser.name || '';

    const cat = currentUser.user_category || 'sthaniya';
    const desigEl = document.getElementById('portal-user-designation');
    if (desigEl) {
      desigEl.innerHTML = `<span class="portal-designation-badge"><i class="fas ${esc(designationIcon(cat))}"></i> ${esc(designationLabel(cat))}</span>`;
    }

    const displayKitta = currentUser.land_kitta_no || currentUser.kitta_no || '';
    const metaParts = [];
    if (currentUser.ward_no) metaParts.push(`${pt('label_ward')}: ${currentUser.ward_no}`);
    if (displayKitta) metaParts.push(`${pt('label_kitta')}: ${displayKitta}`);
    document.getElementById('portal-user-ward-kitta').textContent = metaParts.join(' | ');

    // Overview Land Ownership Summary Card (shown if landowner or any land field filled)
    const landCard = document.getElementById('overview-landowner-card');
    const landBody = document.getElementById('overview-landowner-body');
    if (landCard && landBody) {
      const showLandCard = cat === 'landowner' || hasLandDetails(currentUser);
      landCard.classList.toggle('p-hidden', !showLandCard);
      if (showLandCard) {
        const items = [
          { label: i18nLabel('auth.landKitta', 'कित्ता नं.', 'Parcel (Kitta) No.'), val: currentUser.land_kitta_no },
          { label: i18nLabel('auth.landArea', 'जग्गाको क्षेत्रफल', 'Land Area'), val: currentUser.land_area },
          { label: i18nLabel('auth.landWardTole', 'वडा / टोल', 'Ward / Tole'), val: currentUser.land_ward_tole },
          { label: i18nLabel('auth.lalpurjaNo', 'लालपुर्जा नं.', 'Lalpurja No.'), val: currentUser.lalpurja_no },
          { label: i18nLabel('auth.landNotes', 'थप जग्गा विवरण', 'Additional Land Details'), val: currentUser.land_notes }
        ].filter(x => x.val && String(x.val).trim());

        if (items.length) {
          landBody.innerHTML = `<div class="landowner-summary-grid">${items.map(it => `
            <div class="landowner-summary-item">
              <div class="ls-label">${esc(it.label)}</div>
              <div class="ls-val">${esc(it.val)}</div>
            </div>
          `).join('')}</div>`;
        } else {
          landBody.innerHTML = `<div class="p-text-muted p-text-sm">${esc(pt('land_empty_hint'))}</div>`;
        }
      }
    }

    // Show admin link if admin
    const adminLink = document.getElementById('portal-admin-link');
    if (adminLink) adminLink.classList.toggle('p-hidden', currentUser.role !== 'admin');

    // Pre-fill Grievance Form
    document.getElementById('g-full-name').value = currentUser.name || '';
    document.getElementById('g-phone').value = currentUser.phone || '';
    document.getElementById('g-email').value = currentUser.email || '';
    document.getElementById('g-ward').value = currentUser.ward_no || '';
    document.getElementById('g-kitta').value = displayKitta;

    // Pre-fill Profile Form
    document.getElementById('prof-name').value = currentUser.name || '';
    const profCat = document.getElementById('prof-category');
    if (profCat) profCat.value = cat;
    document.getElementById('prof-phone').value = currentUser.phone || '';
    document.getElementById('prof-ward').value = currentUser.ward_no || '';
    document.getElementById('prof-kitta').value = currentUser.kitta_no || '';
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    setVal('prof-land-kitta', currentUser.land_kitta_no);
    setVal('prof-land-area', currentUser.land_area);
    setVal('prof-land-ward-tole', currentUser.land_ward_tole);
    setVal('prof-lalpurja-no', currentUser.lalpurja_no);
    setVal('prof-land-notes', currentUser.land_notes);

    const profLandSection = document.getElementById('prof-landowner-section');
    toggleLandownerSection(profLandSection, cat === 'landowner' || hasLandDetails(currentUser));
  }

  function renderOverview() {
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const replied = myGrievances.filter(g => g.admin_reply && g.admin_reply.trim());
    document.getElementById('kpi-my-grievances').textContent = numFn(myGrievances.length);
    document.getElementById('kpi-replied-grievances').textContent = numFn(replied.length);
    document.getElementById('kpi-saved-items').textContent = numFn(myBookmarks.length);

    const feed = document.getElementById('overview-activity-feed');
    const items = replied.length ? replied.slice(0, 4) : myGrievances.slice(0, 3);
    if (!items.length) {
      feed.innerHTML = `<div class="p-empty"><i class="far fa-bell-slash"></i><p>${esc(pt('no_activity'))}</p></div>`;
      return;
    }
    feed.innerHTML = `<div class="ticket-list">${items.map(renderTicketCard).join('')}</div>`;
  }

  function renderMyGrievances() {
    const box = document.getElementById('my-grievances-list');
    if (!myGrievances.length) {
      box.innerHTML = `<div class="p-empty"><i class="far fa-comment-dots"></i><p>${esc(pt('no_grievances'))}</p></div>`;
      return;
    }
    box.innerHTML = `<div class="ticket-list">${myGrievances.map(renderTicketCard).join('')}</div>`;
  }

  function renderBookmarks() {
    const box = document.getElementById('bookmarks-list');
    if (!myBookmarks.length) {
      box.innerHTML = `<div class="p-empty"><i class="far fa-bookmark"></i><p>${esc(pt('no_bookmarks'))}</p></div>`;
      return;
    }
    const fieldFn = window.I18N ? window.I18N.field : (o, k) => (o && (o[`${k}_ne`] || o[`${k}_en`] || o[k])) || '';
    box.innerHTML = `<div class="bookmark-grid">${myBookmarks.map(b => {
      const item = b.item || {};
      const title = fieldFn(item, 'title') || `#${b.item_id}`;
      const typeLabel = pt(`type_${b.item_type}`) || b.item_type;
      let href = b.item_id ? `/news.html?notice=${encodeURIComponent(b.item_id)}` : '/news.html';
      if (b.item_type === 'document') href = item.file_url || '/documents.html';
      if (b.item_type === 'gallery') href = '/gallery.html';
      const targetAttr = b.item_type === 'document' && item.file_url ? 'target="_blank" rel="noopener"' : '';
      return `
        <div class="bookmark-card">
          <div>
            <span class="p-badge p-badge-user">${esc(typeLabel)}</span>
            <h4>${esc(title)}</h4>
            <div class="p-text-muted p-text-sm">${esc((b.created_at || '').slice(0, 10))}</div>
          </div>
          <div class="p-between">
            <a href="${esc(href)}" ${targetAttr} class="p-btn p-btn-outline p-btn-sm">
              <i class="fas fa-external-link-alt"></i> ${esc(pt('btn_open'))}
            </a>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-remove-bm="${esc(b.item_type)}:${esc(b.item_id)}">
              <i class="fas fa-trash"></i> ${esc(pt('btn_remove'))}
            </button>
          </div>
        </div>
      `;
    }).join('')}</div>`;

    box.querySelectorAll('[data-remove-bm]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const [itemType, itemId] = btn.dataset.removeBm.split(':');
        try {
          await window.API.request(`/api/bookmarks/${encodeURIComponent(itemType)}/${encodeURIComponent(itemId)}`, { method: 'DELETE' });
          notify(lang() === 'ne' ? 'सुरक्षित सूचीबाट हटाइयो।' : 'Removed from bookmarks.', 'info');
          await loadPortalData();
        } catch (err) {
          notify(err.message, 'error');
        }
      });
    });
  }

  async function loadPortalData() {
    try {
      const [gRes, bRes] = await Promise.all([
        window.API.request('/api/grievances/mine'),
        window.API.request('/api/bookmarks')
      ]);
      myGrievances = gRes.grievances || [];
      myBookmarks = bRes.bookmarks || [];
    } catch (err) {
      notify(err.message, 'error');
    }
    renderOverview();
    renderMyGrievances();
    renderBookmarks();
  }

  async function initPortalPage() {
    currentUser = window.API ? await window.API.getUser(true) : null;
    if (!currentUser) {
      window.location.replace('/login.html?next=/portal.html');
      return;
    }

    if (window.API) await window.API.renderLayout('portal');
    applyPortalI18n();

    populateUserUI();
    await loadPortalData();

    // Tab switching
    const navBtns = document.querySelectorAll('[data-portal-tab]');
    const sections = document.querySelectorAll('.portal-section');
    function openTab(tab) {
      navBtns.forEach(b => b.classList.toggle('active', b.dataset.portalTab === tab));
      sections.forEach(s => s.classList.toggle('p-hidden', s.id !== `section-${tab}`));
    }
    navBtns.forEach(b => b.addEventListener('click', () => openTab(b.dataset.portalTab)));
    document.querySelectorAll('[data-portal-jump]').forEach(b => {
      b.addEventListener('click', () => openTab(b.dataset.portalJump));
    });

    // Logout
    document.getElementById('portal-logout-btn').addEventListener('click', () => window.API.logout());

    // Refresh grievances
    document.getElementById('refresh-grievances-btn').addEventListener('click', loadPortalData);

    // Track Ticket Form
    document.getElementById('portal-track-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ticket = document.getElementById('portal-track-input').value.trim();
      const resultBox = document.getElementById('portal-track-result');
      if (!ticket) return;
      resultBox.classList.remove('p-hidden');
      resultBox.innerHTML = `<div class="p-text-muted"><i class="fas fa-spinner fa-spin"></i></div>`;
      try {
        const res = await window.API.request(`/api/grievances/track/${encodeURIComponent(ticket)}`);
        resultBox.innerHTML = renderTicketCard(res.grievance);
      } catch (err) {
        resultBox.innerHTML = `<div class="p-alert p-alert-error"><i class="fas fa-exclamation-triangle"></i><span>${esc(err.message)}</span></div>`;
      }
    });

    // Submit New Grievance Form
    document.getElementById('portal-grievance-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('grievance-form-alert');
      alertEl.classList.add('p-hidden');
      const payload = {
        full_name: document.getElementById('g-full-name').value.trim(),
        phone: document.getElementById('g-phone').value.trim(),
        email: document.getElementById('g-email').value.trim(),
        category: document.getElementById('g-category').value,
        ward_no: document.getElementById('g-ward').value.trim(),
        kitta_no: document.getElementById('g-kitta').value.trim(),
        subject: document.getElementById('g-subject').value.trim(),
        message: document.getElementById('g-message').value.trim()
      };
      if (!payload.full_name || !payload.phone || !payload.subject || !payload.message) {
        alertEl.className = 'p-alert p-alert-error';
        alertEl.textContent = lang() === 'ne' ? 'कृपया सबै आवश्यक (*) विवरण भर्नुहोस्।' : 'Please fill in all required (*) fields.';
        alertEl.classList.remove('p-hidden');
        return;
      }
      const btn = document.getElementById('g-submit-btn');
      btn.disabled = true;
      try {
        const res = await window.API.request('/api/grievances', {
          method: 'POST',
          body: payload
        });
        const tNo = res.grievance && res.grievance.ticket_no ? res.grievance.ticket_no : '';
        alertEl.className = 'p-alert p-alert-success';
        alertEl.innerHTML = `<i class="fas fa-check-circle"></i><span>${
          lang() === 'ne'
            ? `तपाईंको गुनासो सफलतापूर्वक दर्ता भयो! टिकट नं.: <strong>${esc(tNo)}</strong>`
            : `Your grievance has been submitted successfully! Ticket No.: <strong>${esc(tNo)}</strong>`
        }</span>`;
        alertEl.classList.remove('p-hidden');
        document.getElementById('g-subject').value = '';
        document.getElementById('g-message').value = '';
        notify(lang() === 'ne' ? 'गुनासो दर्ता भयो।' : 'Grievance submitted.', 'success');
        await loadPortalData();
      } catch (err) {
        alertEl.className = 'p-alert p-alert-error';
        alertEl.textContent = err.message;
        alertEl.classList.remove('p-hidden');
      } finally {
        btn.disabled = false;
      }
    });

    // Toggle optional land details in Profile form when designation changes
    const profCatEl = document.getElementById('prof-category');
    const profLandSec = document.getElementById('prof-landowner-section');
    if (profCatEl && profLandSec) {
      profCatEl.addEventListener('change', () => {
        const shouldOpen = profCatEl.value === 'landowner' || hasLandDetails({
          land_kitta_no: document.getElementById('prof-land-kitta')?.value,
          land_area: document.getElementById('prof-land-area')?.value,
          land_ward_tole: document.getElementById('prof-land-ward-tole')?.value,
          lalpurja_no: document.getElementById('prof-lalpurja-no')?.value,
          land_notes: document.getElementById('prof-land-notes')?.value
        });
        toggleLandownerSection(profLandSec, shouldOpen);
      });
    }

    // Update Profile Form
    document.getElementById('profile-update-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = e.target.querySelector('button[type="submit"]');
      if (saveBtn) saveBtn.disabled = true;
      try {
        const landKitta = (document.getElementById('prof-land-kitta')?.value || '').trim();
        const kittaVal = (document.getElementById('prof-kitta')?.value || '').trim() || landKitta;
        const res = await window.API.request('/api/auth/profile', {
          method: 'PUT',
          body: {
            name: document.getElementById('prof-name').value.trim(),
            phone: document.getElementById('prof-phone').value.trim(),
            ward_no: document.getElementById('prof-ward').value.trim(),
            kitta_no: kittaVal,
            user_category: (document.getElementById('prof-category')?.value || 'sthaniya').trim(),
            land_kitta_no: landKitta,
            land_area: (document.getElementById('prof-land-area')?.value || '').trim(),
            land_ward_tole: (document.getElementById('prof-land-ward-tole')?.value || '').trim(),
            lalpurja_no: (document.getElementById('prof-lalpurja-no')?.value || '').trim(),
            land_notes: (document.getElementById('prof-land-notes')?.value || '').trim()
          }
        });
        currentUser = res.user;
        if (window.API && window.API.setCachedUser) window.API.setCachedUser(currentUser);
        populateUserUI();
        notify(lang() === 'ne' ? 'प्रोफाइल अद्यावधिक भयो।' : 'Profile updated successfully.', 'success');
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });

    // Change Password Form
    document.getElementById('password-change-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const current_password = document.getElementById('pwd-current').value;
      const new_password = document.getElementById('pwd-new').value;
      const confirm = document.getElementById('pwd-confirm').value;
      if (new_password !== confirm) {
        notify(lang() === 'ne' ? 'नयाँ पासवर्ड र पुष्टि पासवर्ड मिलेन।' : 'New password and confirmation do not match.', 'error');
        return;
      }
      const pwdBtn = e.target.querySelector('button[type="submit"]');
      if (pwdBtn) pwdBtn.disabled = true;
      try {
        await window.API.request('/api/auth/password', {
          method: 'PUT',
          body: { current_password, new_password }
        });
        e.target.reset();
        notify(lang() === 'ne' ? 'पासवर्ड सफलतापूर्वक परिवर्तन भयो।' : 'Password changed successfully.', 'success');
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        if (pwdBtn) pwdBtn.disabled = false;
      }
    });

    if (window.I18N) {
      window.I18N.onChange(() => {
        applyPortalI18n();
        populateUserUI();
        renderOverview();
        renderMyGrievances();
        renderBookmarks();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'login') initLoginPage();
    if (page === 'portal') initPortalPage();
  });

  window.addEventListener('pageshow', async (e) => {
    if (!e.persisted || !window.API) return;
    const page = document.body.dataset.page;
    const u = await window.API.getUser(true);
    if (page === 'login') {
      if (u) {
        const nextUrl = new URLSearchParams(window.location.search).get('next');
        window.location.replace(resolvePostLoginUrl(u, nextUrl));
      }
    } else if (page === 'portal') {
      if (!u) {
        window.location.replace('/login.html?next=/portal.html');
        return;
      }
      currentUser = u;
      populateUserUI();
    }
  });
})();
