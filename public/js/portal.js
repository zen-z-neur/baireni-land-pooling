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
      plot_lookup_heading: 'साविक कित्ता तथा नयाँ घडेरी खोजी',
      plot_live_badge: 'प्रत्यक्ष खोज / Live Search',
      plot_lookup_hint: 'आफ्नो साविक कित्ता नं., नक्सा सिट नं., नयाँ घडेरी नं. वा जग्गाधनीको नाम मध्ये कम्तिमा एक विवरण हालेर खोज्नुहोस्।',
      plot_new_plot_no: 'नयाँ घडेरी / प्लट नं. (New Plot No.)',
      plot_disabled_title: 'कित्ता तथा लालपुर्जा खोज सेवा हाल अस्थायी रूपमा बन्द छ',
      plot_disabled_desc: 'प्रशासनबाट हाल यो सेवा निष्क्रिय गरिएको छ। विस्तृत जानकारीका लागि कृपया आयोजना कार्यान्वयन इकाई (PIU), बैरेनीमा सम्पर्क गर्नुहोस्।',
      plot_sabik_kitta: 'साविक कित्ता नं. (Sabik Kitta No.)',
      plot_map_sheet: 'नक्सा सिट नं. (Map Sheet No.)',
      plot_owner_name: 'जग्गाधनीको नाम (Landowner Name)',
      plot_search_btn: 'कित्ता विवरण खोज्नुहोस्',
      plot_clear_btn: 'सफा गर्नुहोस्',
      plot_no_query: 'खोज्नको लागि कृपया कम्तिमा एक विवरण (कित्ता नं., सिट नं., नयाँ प्लट नं. वा नाम) लेख्नुहोस्।',
      dossier_print_btn: 'प्रिन्ट / सेभ गर्नुहोस्',
      dossier_finalized: 'अन्तिम स्वीकृत',
      dossier_in_progress: 'प्रक्रियामा',
      dossier_malpot: 'मालपोत स्रेस्ता',
      dossier_moth: 'मोठ नं.',
      dossier_paana: 'पाना नं.',
      dossier_co_owners: 'सह-जग्गाधनीहरू',
      dossier_area_summary: 'क्षेत्रफल तथा योगदान सारांश',
      dossier_orig_area: 'साविक क्षेत्रफल',
      dossier_eff_area: 'फिल्ड / कायम क्षेत्रफल',
      dossier_total_contrib: 'कुल जग्गा योगदान',
      dossier_net_return: 'फिर्ता पाउने खुद क्षेत्रफल',
      dossier_assigned_area: 'बाँडफाँड गरिएको घडेरी क्षेत्रफल',
      dossier_area_diff: 'क्षेत्रफल फरक',
      dossier_cash_comp: 'नगद क्षतिपूर्ति / समायोजन',
      dossier_contrib_table: 'विस्तृत योगदान तथा कटौती विवरण',
      dossier_col_cat: 'शीर्षक',
      dossier_col_type: 'प्रकार',
      dossier_col_rate: 'दर (%)',
      dossier_col_app_area: 'लागू क्षेत्रफल',
      dossier_col_contrib_area: 'योगदान क्षेत्रफल',
      dossier_col_note: 'कैफियत',
      dossier_manual_override: 'म्यानुअल समायोजन',
      dossier_replot_heading: 'बाँडफाँड गरिएको नयाँ घडेरी तथा सडक पहुँच',
      dossier_frontages: 'सडक पहुँच (Frontage)',
      dossier_buildings: 'संरचना / भवन विवरण',
      dossier_bldg_code: 'कोड',
      dossier_bldg_name: 'नाम / विवरण',
      dossier_bldg_use: 'प्रयोजन',
      dossier_bldg_type: 'संरचना प्रकार',
      dossier_bldg_storey: 'तल्ला',
      dossier_bldg_plinth: 'प्लिन्थ क्षेत्रफल',
      plot_no_results: 'तपाईंको खोज अनुसार कुनै कित्ता विवरण फेला परेन। कृपया विवरण जाँच गरी पुनः प्रयास गर्नुहोस् वा PIU बैरेनीमा सम्पर्क गर्नुहोस्।',
      plot_api_fallback: 'डिजिटल कित्ता खोज सेवा हाल अस्थायी रूपमा उपलब्ध छैन (शीघ्र आउँदैछ)। विस्तृत जानकारीको लागि PIU बैरेनीमा सम्पर्क गर्नुहोस्।',
      stage_1: 'दर्ता / विचाराधीन',
      stage_2: 'नापी प्रमाणीकरण',
      stage_3: 'स्रेस्ता मिलान',
      stage_4: 'लालपुर्जा वितरण',
      stage_done: 'सम्पन्न',
      stage_active: 'हालको चरण',
      stage_pending: 'बाँकी',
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
      plot_lookup_heading: 'Sabik Kitta & New Plot Search',
      plot_live_badge: 'Live Search / प्रत्यक्ष खोज',
      plot_lookup_hint: 'Enter at least one field — Sabik Kitta No., Map Sheet No., New Plot No., or Landowner Name — to view your transparent record.',
      plot_new_plot_no: 'New Plot No.',
      plot_disabled_title: 'Plot & Lalpurja Lookup is currently paused',
      plot_disabled_desc: 'This lookup service has been temporarily disabled by the project administrator. Please contact the PIU Office at Baireni for inquiries.',
      plot_sabik_kitta: 'Sabik Kitta No.',
      plot_map_sheet: 'Map Sheet No.',
      plot_owner_name: 'Landowner Full Name',
      plot_search_btn: 'Lookup Plot Status',
      plot_clear_btn: 'Clear',
      plot_no_query: 'Please enter at least one search filter (Sabik Kitta, Map Sheet, New Plot No., or Owner Name).',
      dossier_print_btn: 'Print / Save Sheet',
      dossier_finalized: 'Finalized',
      dossier_in_progress: 'In Progress',
      dossier_malpot: 'Malpot Reference',
      dossier_moth: 'Moth No.',
      dossier_paana: 'Paana No.',
      dossier_co_owners: 'Co-Owners',
      dossier_area_summary: 'Area & Contribution Summary',
      dossier_orig_area: 'Original Area',
      dossier_eff_area: 'Field / Effective Area',
      dossier_total_contrib: 'Total Contribution',
      dossier_net_return: 'Net Returnable Area',
      dossier_assigned_area: 'Assigned Replotted Area',
      dossier_area_diff: 'Area Difference',
      dossier_cash_comp: 'Cash Compensation',
      dossier_contrib_table: 'Itemized Contributions & Deductions',
      dossier_col_cat: 'Category',
      dossier_col_type: 'Type',
      dossier_col_rate: 'Rate (%)',
      dossier_col_app_area: 'Applicable Area',
      dossier_col_contrib_area: 'Contributed Area',
      dossier_col_note: 'Note',
      dossier_manual_override: 'Manual Override',
      dossier_replot_heading: 'Assigned Replotted Plot(s) & Road Frontages',
      dossier_frontages: 'Road Frontages',
      dossier_buildings: 'Building Inventory',
      dossier_bldg_code: 'Code',
      dossier_bldg_name: 'Name / Description',
      dossier_bldg_use: 'Use',
      dossier_bldg_type: 'Structure Type',
      dossier_bldg_storey: 'Storeys',
      dossier_bldg_plinth: 'Plinth Area',
      plot_no_results: 'No matching parcel records were found. Please check your details and try again, or contact the PIU Office at Baireni.',
      plot_api_fallback: 'The digital parcel lookup service is temporarily unavailable (Coming Soon). Please contact the PIU Office at Baireni.',
      stage_1: 'Pending Review',
      stage_2: 'Survey Verified',
      stage_3: 'Shresta Matched',
      stage_4: 'Lalpurja Issued',
      stage_done: 'Completed',
      stage_active: 'Current Stage',
      stage_pending: 'Upcoming',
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
    const isStaff = Boolean(user && (user.role === 'admin' || user.role === 'officer'));
    let candidate = '';
    if (nextUrl && typeof nextUrl === 'string' && nextUrl.startsWith('/') && !nextUrl.startsWith('//')) {
      candidate = nextUrl;
    }
    if (candidate) {
      const lower = candidate.toLowerCase();
      if (lower.includes('/login')) candidate = '';
      if (!isStaff && lower.includes('/admin')) candidate = '';
    }
    if (candidate) return candidate;
    return isStaff ? '/admin.html' : '/portal.html';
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
      const isLandowner = userCategory === 'landowner';
      const wardNo = isLandowner ? (document.getElementById('reg-ward')?.value || '').trim() : '';
      const landKittaNo = isLandowner ? (document.getElementById('reg-land-kitta')?.value || '').trim() : '';

      const payload = {
        name: document.getElementById('reg-name').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        phone: document.getElementById('reg-phone').value.trim(),
        password: document.getElementById('reg-password').value,
        ward_no: wardNo,
        kitta_no: landKittaNo,
        user_category: userCategory,
        land_kitta_no: landKittaNo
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

    // Show admin CMS link if admin or officer
    const adminLink = document.getElementById('portal-admin-link');
    const isStaff = currentUser.role === 'admin' || currentUser.role === 'officer';
    if (adminLink) adminLink.classList.toggle('p-hidden', !isStaff);

    // Pre-fill Live Parcel Lookup kitta input once if saved and empty
    const lookupKittaEl = document.getElementById('lookup-kitta');
    if (lookupKittaEl && !lookupKittaEl.value && displayKitta) {
      lookupKittaEl.value = displayKitta;
    }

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

  /* ==================== LIVE PARCEL & TRANSPARENCY DOSSIER LOOKUP ==================== */
  let lastParcelLookup = null;

  const PARCEL_STAGES = ['pending', 'survey_verified', 'shresta_matched', 'lalpurja_issued'];

  function formatAreaByDisplayConfig(sqmVal, dc) {
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const isEn = lang() === 'en';
    const n = Number(sqmVal);
    if (!Number.isFinite(n)) return '-';
    const cfg = dc && typeof dc === 'object' ? dc : {};
    const showSqm = cfg.show_area_sqm !== false;
    const showRapd = cfg.show_area_rapd !== false;
    const showBkd = cfg.show_area_bkd === true;
    const parts = [];
    if (window.NepalArea) {
      if (showRapd && typeof window.NepalArea.sqmToRapd === 'function') {
        const r = window.NepalArea.sqmToRapd(n);
        if (r) parts.push(`${isEn ? r.en : r.ne} ${isEn ? 'RAPD' : 'रो.'}`);
      }
      if (showBkd && typeof window.NepalArea.sqmToBkd === 'function') {
        const bk = window.NepalArea.sqmToBkd(n);
        if (bk) parts.push(`${isEn ? bk.en : bk.ne} ${isEn ? 'BKD' : 'बि.'}`);
      }
    }
    if (showSqm || !parts.length) {
      const formatted = n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      parts.push(`${numFn(formatted)} ${isEn ? 'sq.m.' : 'व.मि.'}`);
    }
    return parts.join(' / ');
  }

  function formatNprAmount(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '';
    const isEn = lang() === 'en';
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const formatted = n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
    return `${isEn ? 'NPR' : 'रु.'} ${numFn(formatted)}`;
  }

  function renderDossierCards(dossiers, displayConfig) {
    const isEn = lang() === 'en';
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const dc = displayConfig || {};

    return `<div class="parcel-results-list">${dossiers.map((d) => {
      const owner = d.owner || {};
      const bp = d.baselineParcel || {};
      const sum = d.summary || null;
      const malpot = Array.isArray(d.malpotReferences) ? d.malpotReferences : [];
      const coOwners = Array.isArray(d.coOwners) ? d.coOwners : [];
      const frontages = Array.isArray(d.frontages) ? d.frontages : [];
      const contributions = Array.isArray(d.contributions) ? d.contributions : [];
      const replottedPlots = Array.isArray(d.replottedPlots) ? d.replottedPlots : [];
      const buildings = Array.isArray(d.buildings) ? d.buildings : [];

      const ownerName = isEn
        ? (owner.FullName || owner.FullNameNe || '-')
        : (owner.FullNameNe || owner.FullName || '-');
      const kittaNo = bp.ParcelNo || '-';
      const finalized = sum ? Boolean(sum.IsFinalized) : false;

      const metaBits = [];
      if (owner.CitizenshipNumberMasked) {
        metaBits.push(`<span><i class="far fa-id-card"></i> ${esc(isEn ? 'Citizenship' : 'नागरिकता')}: <strong>${esc(numFn(owner.CitizenshipNumberMasked))}</strong></span>`);
      }
      if (bp.MapSheetNo) {
        metaBits.push(`<span><i class="fas fa-map"></i> ${esc(isEn ? 'Sheet' : 'सिट')}: <strong>${esc(numFn(bp.MapSheetNo))}</strong></span>`);
      }
      if (bp.WardNo) {
        metaBits.push(`<span><i class="fas fa-map-pin"></i> ${esc(pt('label_ward'))}: <strong>${esc(numFn(bp.WardNo))}</strong></span>`);
      }
      if (bp.LandOwnershipType) {
        metaBits.push(`<span><i class="fas fa-file-contract"></i> <strong>${esc(bp.LandOwnershipType)}</strong></span>`);
      } else if (bp.LandUse) {
        metaBits.push(`<span><i class="fas fa-layer-group"></i> <strong>${esc(bp.LandUse)}</strong></span>`);
      }

      // Malpot & Co-owners strip
      const stripItems = [];
      if (malpot.length) {
        const refText = malpot.map(m => `${pt('dossier_moth')}: ${numFn(m.MothNo || '-')}, ${pt('dossier_paana')}: ${numFn(m.PaanaNo || '-')}`).join(' | ');
        stripItems.push(`<div class="dossier-strip-item"><i class="fas fa-book" style="color:#d97706;"></i> <strong>${esc(pt('dossier_malpot'))}:</strong> ${esc(refText)}</div>`);
      }
      if (coOwners.length) {
        const coText = coOwners.map(co => `${co.FullName || '-'}${co.OwnershipSharePercent !== undefined && co.OwnershipSharePercent !== null ? ` (${numFn(co.OwnershipSharePercent)}%)` : ''}`).join(', ');
        stripItems.push(`<div class="dossier-strip-item"><i class="fas fa-users" style="color:#d97706;"></i> <strong>${esc(pt('dossier_co_owners'))}:</strong> ${esc(coText)}</div>`);
      }
      if (bp.HasTenant && bp.TenantName) {
        stripItems.push(`<div class="dossier-strip-item"><i class="fas fa-user-friends" style="color:#d97706;"></i> <strong>${esc(isEn ? 'Tenant' : 'मोही')}:</strong> ${esc(bp.TenantName)}</div>`);
      }

      // Area & Calculation Summary KPIs
      const kpis = [];
      const origSqm = sum && sum.OriginalAreaSqm !== undefined ? sum.OriginalAreaSqm : bp.OriginalAreaSqm;
      const effSqm = sum && sum.EffectiveAreaSqm !== undefined ? sum.EffectiveAreaSqm : (bp.EffectiveAreaSqm ?? bp.FieldMeasuredAreaSqm);
      if (origSqm !== undefined && origSqm !== null) {
        kpis.push({ label: pt('dossier_orig_area'), val: formatAreaByDisplayConfig(origSqm, dc), cls: '' });
      }
      if (effSqm !== undefined && effSqm !== null) {
        kpis.push({ label: pt('dossier_eff_area'), val: formatAreaByDisplayConfig(effSqm, dc), cls: '' });
      }
      if (sum) {
        if (sum.TotalContributionSqm !== undefined && sum.TotalContributionSqm !== null) {
          const pct = sum.TotalContributionPercent !== undefined && sum.TotalContributionPercent !== null
            ? `${numFn(Number(sum.TotalContributionPercent).toFixed(2))}% • `
            : '';
          kpis.push({ label: pt('dossier_total_contrib'), val: `${pct}${formatAreaByDisplayConfig(sum.TotalContributionSqm, dc)}`, cls: 'highlight-amber' });
        }
        if (sum.NetReturnableAreaSqm !== undefined && sum.NetReturnableAreaSqm !== null) {
          kpis.push({ label: pt('dossier_net_return'), val: formatAreaByDisplayConfig(sum.NetReturnableAreaSqm, dc), cls: 'highlight' });
        }
        if (sum.ReplottedAreaAssignedSqm !== undefined && sum.ReplottedAreaAssignedSqm !== null) {
          kpis.push({ label: pt('dossier_assigned_area'), val: formatAreaByDisplayConfig(sum.ReplottedAreaAssignedSqm, dc), cls: 'highlight-green' });
        }
        if (sum.AreaDifferenceSqm !== undefined && sum.AreaDifferenceSqm !== null) {
          const diffSign = Number(sum.AreaDifferenceSqm) > 0 ? '+' : '';
          kpis.push({ label: pt('dossier_area_diff'), val: `${diffSign}${formatAreaByDisplayConfig(sum.AreaDifferenceSqm, dc)}`, cls: '' });
        }
        if (sum.CashCompensationAmount !== undefined && sum.CashCompensationAmount !== null && dc.transparency_show_cash_comp !== false) {
          kpis.push({ label: pt('dossier_cash_comp'), val: formatNprAmount(sum.CashCompensationAmount), cls: 'highlight-amber' });
        }
      }

      // Itemized Contributions table
      const contribHtml = contributions.length ? `
        <h5 class="dossier-subhead"><i class="fas fa-calculator"></i> ${esc(pt('dossier_contrib_table'))}</h5>
        <div class="dossier-table-wrap">
          <table class="dossier-table">
            <thead>
              <tr>
                <th>${esc(pt('dossier_col_cat'))}</th>
                <th>${esc(pt('dossier_col_type'))}</th>
                <th>${esc(pt('dossier_col_rate'))}</th>
                <th>${esc(pt('dossier_col_app_area'))}</th>
                <th>${esc(pt('dossier_col_contrib_area'))}</th>
                <th>${esc(pt('dossier_col_note'))}</th>
              </tr>
            </thead>
            <tbody>
              ${contributions.map(c => {
                const cName = isEn ? (c.CategoryName || c.CategoryNameNe || '-') : (c.CategoryNameNe || c.CategoryName || '-');
                const cType = c.ContributionType || (c.IsDeduction ? (isEn ? 'Deduction' : 'कटौती') : (isEn ? 'General' : 'सामान्य'));
                return `
                  <tr>
                    <td><strong>${esc(cName)}</strong></td>
                    <td><span class="p-badge ${c.IsDeduction ? 'p-badge-gold' : 'p-badge-user'}">${esc(cType)}</span></td>
                    <td>${c.RateApplied !== undefined && c.RateApplied !== null ? esc(`${numFn(c.RateApplied)}%`) : '-'}</td>
                    <td>${c.ApplicableAreaSqm !== undefined && c.ApplicableAreaSqm !== null ? esc(formatAreaByDisplayConfig(c.ApplicableAreaSqm, dc)) : '-'}</td>
                    <td><strong>${c.ContributionAmountSqm !== undefined && c.ContributionAmountSqm !== null ? esc(formatAreaByDisplayConfig(c.ContributionAmountSqm, dc)) : '-'}</strong></td>
                    <td>${c.IsManualOverride ? `<span class="p-badge p-badge-neutral">${esc(pt('dossier_manual_override'))}</span>` : '-'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : '';

      // Assigned Replotted Plots & Frontages
      const frontageChipsHtml = frontages.length ? `
        <div class="frontage-chips">
          ${frontages.map(f => {
            const bits = [f.RoadName || (isEn ? 'Road' : 'सडक')];
            if (f.RoadWidth) bits.push(`${numFn(f.RoadWidth)}m`);
            if (f.FacingDirection) bits.push(f.FacingDirection);
            if (f.FrontageLength) bits.push(`(${numFn(f.FrontageLength)}m)`);
            return `<span class="frontage-chip"><i class="fas fa-road"></i> ${esc(bits.join(' • '))}</span>`;
          }).join('')}
        </div>
      ` : '';

      const replottedHtml = (replottedPlots.length || frontages.length) ? `
        <h5 class="dossier-subhead"><i class="fas fa-th-large"></i> ${esc(pt('dossier_replot_heading'))}</h5>
        ${replottedPlots.map(rp => {
          const plotLabel = rp.DerivedNumber || rp.SystemGeneratedNumber || '-';
          const blockText = [rp.BlockName, rp.BlockCode ? `(${rp.BlockCode})` : ''].filter(Boolean).join(' ');
          const statusKey = String(rp.LalpurjaStatus || 'pending').toLowerCase();
          return `
            <div class="replot-card">
              <div class="replot-card-head">
                <div>
                  <strong style="color:#154360; font-size:0.98rem;"><i class="fas fa-draw-polygon" style="color:#059669;"></i> ${esc(isEn ? 'Plot' : 'घडेरी')} #${esc(numFn(plotLabel))}</strong>
                  ${blockText ? `<span style="color:#516274; font-size:0.84rem; margin-left:8px;">${esc(blockText)}</span>` : ''}
                  ${rp.PlotTypeName ? `<span class="p-badge p-badge-user" style="margin-left:8px;">${esc(rp.PlotTypeName)}</span>` : ''}
                </div>
                <div style="font-size:0.86rem; font-weight:700; color:#065f46;">
                  ${rp.PlotAreaSqm !== undefined && rp.PlotAreaSqm !== null ? esc(formatAreaByDisplayConfig(rp.PlotAreaSqm, dc)) : ''}
                  ${rp.LalpurjaNo ? `<span class="p-badge p-badge-resolved" style="margin-left:8px;">${esc(isEn ? 'Lalpurja' : 'लालपुर्जा')}: ${esc(numFn(rp.LalpurjaNo))}</span>` : ''}
                </div>
              </div>
              ${renderParcelStageTracker(statusKey)}
            </div>
          `;
        }).join('')}
        ${frontages.length ? `<div style="margin-top:6px;"><small style="color:#64748b; font-weight:600;">${esc(pt('dossier_frontages'))}:</small>${frontageChipsHtml}</div>` : ''}
      ` : '';

      // Buildings Inventory
      const buildingsHtml = buildings.length ? `
        <h5 class="dossier-subhead"><i class="fas fa-building"></i> ${esc(pt('dossier_buildings'))}</h5>
        <div class="dossier-table-wrap">
          <table class="dossier-table">
            <thead>
              <tr>
                <th>${esc(pt('dossier_bldg_code'))}</th>
                <th>${esc(pt('dossier_bldg_name'))}</th>
                <th>${esc(pt('dossier_bldg_use'))}</th>
                <th>${esc(pt('dossier_bldg_type'))}</th>
                <th>${esc(pt('dossier_bldg_storey'))}</th>
                <th>${esc(pt('dossier_bldg_plinth'))}</th>
              </tr>
            </thead>
            <tbody>
              ${buildings.map(b => `
                <tr>
                  <td><strong>${esc(numFn(b.BuildingCode || '-'))}</strong></td>
                  <td>${esc(b.BuildingName || '-')}</td>
                  <td>${esc(b.BuildingUse || '-')}</td>
                  <td>${esc(b.ConstructionType || '-')}</td>
                  <td>${esc(b.StoreyCount !== undefined && b.StoreyCount !== null ? numFn(b.StoreyCount) : '-')}</td>
                  <td>${b.PlinthAreaSqm !== undefined && b.PlinthAreaSqm !== null ? esc(formatAreaByDisplayConfig(b.PlinthAreaSqm, dc)) : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '';

      return `
        <div class="dossier-card">
          <div class="dossier-header">
            <div>
              <h4 class="dossier-title">
                <i class="fas fa-user-check" style="color:#d97706;"></i>
                <span>${esc(ownerName)}</span>
                <span class="p-badge p-badge-neutral" style="font-size:0.78rem;">${esc(isEn ? 'Kitta' : 'कित्ता')} #${esc(numFn(kittaNo))}</span>
              </h4>
              ${metaBits.length ? `<div class="dossier-meta-line">${metaBits.join('')}</div>` : ''}
            </div>
            <div class="dossier-header-actions">
              ${sum ? `<span class="p-badge ${finalized ? 'p-badge-resolved' : 'p-badge-gold'}">${esc(finalized ? pt('dossier_finalized') : pt('dossier_in_progress'))}</span>` : ''}
              <button type="button" class="p-btn p-btn-outline p-btn-sm no-print dossier-print-btn">
                <i class="fas fa-print"></i> ${esc(pt('dossier_print_btn'))}
              </button>
            </div>
          </div>

          ${stripItems.length ? `<div class="dossier-strip">${stripItems.join('')}</div>` : ''}

          ${kpis.length ? `
            <h5 class="dossier-subhead" style="margin-top:0;"><i class="fas fa-chart-area"></i> ${esc(pt('dossier_area_summary'))}</h5>
            <div class="dossier-kpi-grid">
              ${kpis.map(k => `
                <div class="dossier-kpi ${k.cls}">
                  <div class="dk-label">${esc(k.label)}</div>
                  <div class="dk-val">${esc(k.val)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${contribHtml}
          ${replottedHtml}
          ${buildingsHtml}
          ${bp.Remarks ? `<div class="parcel-remarks-box"><strong>${esc(isEn ? 'Remarks:' : 'कैफियत:')}</strong> ${esc(bp.Remarks)}</div>` : ''}
        </div>
      `;
    }).join('')}</div>`;
  }

  function parcelFieldPresent(obj, key) {
    return obj && Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== null && obj[key] !== undefined && String(obj[key]).trim() !== '';
  }

  function formatParcelArea(parcel, prefix) {
    const sqmKey = `${prefix}_area_sqm`;
    const rapdNeKey = `${prefix}_area_rapd_ne`;
    const rapdEnKey = `${prefix}_area_rapd_en`;
    const bkdNeKey = `${prefix}_area_bkd_ne`;
    const bkdEnKey = `${prefix}_area_bkd_en`;
    const isEn = lang() === 'en';
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const parts = [];

    const hasSqm = parcelFieldPresent(parcel, sqmKey);
    const hasRapd = parcelFieldPresent(parcel, rapdNeKey) || parcelFieldPresent(parcel, rapdEnKey);
    const hasBkd = parcelFieldPresent(parcel, bkdNeKey) || parcelFieldPresent(parcel, bkdEnKey);

    if (hasRapd) {
      const v = isEn ? (parcel[rapdEnKey] || parcel[rapdNeKey]) : (parcel[rapdNeKey] || parcel[rapdEnKey]);
      if (v) parts.push(`${numFn(v)} ${isEn ? 'RAPD' : 'रोपनी'}`);
    }
    if (hasBkd) {
      const v = isEn ? (parcel[bkdEnKey] || parcel[bkdNeKey]) : (parcel[bkdNeKey] || parcel[bkdEnKey]);
      if (v) parts.push(`${numFn(v)} ${isEn ? 'BKD' : 'बिघा'}`);
    }
    if (hasSqm) {
      const n = Number(parcel[sqmKey]);
      const formatted = Number.isFinite(n)
        ? n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : String(parcel[sqmKey]);
      parts.push(`${numFn(formatted)} ${isEn ? 'sq.m.' : 'व.मि.'}`);
    }
    return parts.join(' / ');
  }

  function renderParcelStageTracker(statusRaw) {
    const s = String(statusRaw || 'pending').toLowerCase();
    const activeIdx = Math.max(0, PARCEL_STAGES.indexOf(s));
    const labels = [pt('stage_1'), pt('stage_2'), pt('stage_3'), pt('stage_4')];
    const numFn = window.I18N ? window.I18N.num : (x => String(x));

    return `
      <div class="parcel-stage-tracker">
        ${PARCEL_STAGES.map((st, idx) => {
          const isAllDone = s === 'lalpurja_issued';
          const cls = isAllDone || idx < activeIdx ? 'done' : (idx === activeIdx ? 'active' : '');
          const stateLabel = cls === 'done' ? pt('stage_done') : (cls === 'active' ? pt('stage_active') : pt('stage_pending'));
          const iconHtml = cls === 'done' ? '<i class="fas fa-check"></i>' : esc(numFn(idx + 1));
          return `
            <div class="parcel-stage ${cls}">
              <div class="ps-dot">${iconHtml}</div>
              <div class="ps-title">${esc(labels[idx])}</div>
              <div class="ps-state">${esc(stateLabel)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderParcelLookupResults() {
    const resultsEl = document.getElementById('parcel-lookup-results');
    const disabledBanner = document.getElementById('parcel-lookup-disabled');
    const activeWrap = document.getElementById('parcel-lookup-active-wrap');
    if (!resultsEl) return;

    if (!lastParcelLookup) {
      resultsEl.innerHTML = '';
      return;
    }

    if (lastParcelLookup.enabled === false) {
      if (disabledBanner) disabledBanner.classList.remove('p-hidden');
      if (activeWrap) activeWrap.classList.add('p-hidden');
      return;
    } else {
      if (disabledBanner) disabledBanner.classList.add('p-hidden');
      if (activeWrap) activeWrap.classList.remove('p-hidden');
    }

    if (lastParcelLookup.error) {
      resultsEl.innerHTML = `<div class="p-alert p-alert-info p-mt-2"><i class="fas fa-info-circle"></i><span>${esc(lastParcelLookup.error)}</span></div>`;
      return;
    }

    if (lastParcelLookup.mode === 'transparency') {
      const dossiers = lastParcelLookup.dossiers || [];
      if (!dossiers.length) {
        resultsEl.innerHTML = `<div class="p-empty p-mt-2"><i class="fas fa-search"></i><p>${esc(pt('plot_no_results'))}</p></div>`;
        return;
      }
      resultsEl.innerHTML = renderDossierCards(dossiers, lastParcelLookup.displayConfig);
      resultsEl.querySelectorAll('.dossier-print-btn').forEach(btn => {
        btn.addEventListener('click', () => window.print());
      });
      return;
    }

    const parcels = lastParcelLookup.parcels || [];
    if (!parcels.length) {
      resultsEl.innerHTML = `<div class="p-empty p-mt-2"><i class="fas fa-search"></i><p>${esc(pt('plot_no_results'))}</p></div>`;
      return;
    }

    const isEn = lang() === 'en';
    const numFn = window.I18N ? window.I18N.num : (x => String(x));
    const landTypeLabel = (lt) => {
      const map = {
        residential: isEn ? 'Residential' : 'आवासीय',
        agricultural: isEn ? 'Agricultural' : 'कृषि',
        commercial: isEn ? 'Commercial' : 'व्यावसायिक',
        guthi: isEn ? 'Guthi' : 'गुठी',
        public: isEn ? 'Public / Gov.' : 'सार्वजनिक / सरकारी',
        mixed: isEn ? 'Mixed' : 'मिश्रित'
      };
      return map[String(lt || '').toLowerCase()] || lt || '';
    };

    resultsEl.innerHTML = `<div class="parcel-results-list">${parcels.map(p => {
      const ownerName = isEn ? (p.owner_name_en || p.owner_name_ne || p.owner_name) : (p.owner_name_ne || p.owner_name_en || p.owner_name);
      const sabik = p.sabik_kitta || '';
      const sheet = p.map_sheet_no || '';
      const origArea = formatParcelArea(p, 'original');
      const retArea = formatParcelArea(p, 'returned');
      const remarks = isEn ? (p.remarks_en || p.remarks_ne || p.remarks) : (p.remarks_ne || p.remarks_en || p.remarks);

      const newPlotParts = [];
      if (parcelFieldPresent(p, 'new_block')) newPlotParts.push(`${isEn ? 'Block' : 'ब्लक'} ${p.new_block}`);
      if (parcelFieldPresent(p, 'new_plot_no')) newPlotParts.push(`${isEn ? 'Plot' : 'घडेरी'} ${p.new_plot_no}`);
      if (parcelFieldPresent(p, 'new_kitta_no')) newPlotParts.push(`${isEn ? 'New Kitta' : 'नयाँ कित्ता'} ${p.new_kitta_no}`);

      const infoItems = [];
      if (ownerName) infoItems.push([isEn ? 'Owner Name' : 'जग्गाधनीको नाम', ownerName]);
      if (sabik) infoItems.push([isEn ? 'Sabik Kitta No.' : 'साविक कित्ता नं.', numFn(sabik)]);
      if (sheet) infoItems.push([isEn ? 'Map Sheet No.' : 'नक्सा सिट नं.', numFn(sheet)]);
      if (parcelFieldPresent(p, 'ward_no')) infoItems.push([isEn ? 'Ward No.' : 'वडा नं.', numFn(p.ward_no)]);
      if (parcelFieldPresent(p, 'land_type')) infoItems.push([isEn ? 'Land Type' : 'जग्गाको प्रकार', landTypeLabel(p.land_type)]);
      if (origArea) infoItems.push([isEn ? 'Original Area' : 'साविक क्षेत्रफल', origArea]);
      if (parcelFieldPresent(p, 'deduction_pct')) infoItems.push([isEn ? 'Deduction (%)' : 'योगदान कटौती (%)', `${numFn(p.deduction_pct)}%`]);
      if (retArea) infoItems.push([isEn ? 'Returned Area' : 'फिर्ता क्षेत्रफल', retArea]);
      if (newPlotParts.length) infoItems.push([isEn ? 'New Plot Allocation' : 'नयाँ घडेरी / कित्ता', numFn(newPlotParts.join(' • '))]);
      if (parcelFieldPresent(p, 'road_width_m')) infoItems.push([isEn ? 'Road Width' : 'सडक चौडाइ', `${numFn(p.road_width_m)} ${isEn ? 'm' : 'मि.'}`]);
      if (parcelFieldPresent(p, 'lalpurja_no')) infoItems.push([isEn ? 'Lalpurja No.' : 'लालपुर्जा नं.', numFn(p.lalpurja_no)]);

      const headerTitle = sabik
        ? `${isEn ? 'Sabik Kitta' : 'साविक कित्ता'} #${numFn(sabik)}`
        : (ownerName || (isEn ? 'Parcel Record' : 'कित्ता विवरण'));

      const statusBadgeHtml = parcelFieldPresent(p, 'lalpurja_status')
        ? `<span class="p-badge ${p.lalpurja_status === 'lalpurja_issued' ? 'p-badge-resolved' : 'p-badge-gold'}">${esc(
            pt(`stage_${Math.max(1, PARCEL_STAGES.indexOf(String(p.lalpurja_status).toLowerCase()) + 1)}`)
          )}</span>`
        : '';

      return `
        <div class="parcel-card">
          <div class="parcel-card-header">
            <div>
              <h4 class="parcel-card-title"><i class="fas fa-map-pin" style="color:#d97706;"></i> ${esc(headerTitle)}</h4>
              ${(ownerName && sabik) ? `<div class="parcel-card-sub">${esc(ownerName)}${sheet ? ` • ${esc(isEn ? 'Sheet' : 'सिट')}: ${esc(numFn(sheet))}` : ''}</div>` : ''}
            </div>
            ${statusBadgeHtml}
          </div>
          ${infoItems.length ? `
            <div class="parcel-info-grid">
              ${infoItems.map(([lbl, val]) => `
                <div class="parcel-info-item">
                  <div class="pi-label">${esc(lbl)}</div>
                  <div class="pi-value">${esc(val)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${parcelFieldPresent(p, 'lalpurja_status') ? renderParcelStageTracker(p.lalpurja_status) : ''}
          ${remarks ? `<div class="parcel-remarks-box"><strong>${esc(isEn ? 'Remarks:' : 'कैफियत:')}</strong> ${esc(remarks)}</div>` : ''}
        </div>
      `;
    }).join('')}</div>`;
  }

  async function runParcelLookup() {
    const kitta = (document.getElementById('lookup-kitta')?.value || '').trim();
    const sheet = (document.getElementById('lookup-sheet')?.value || '').trim();
    const plot = (document.getElementById('lookup-plot')?.value || '').trim();
    const owner = (document.getElementById('lookup-owner')?.value || '').trim();
    const resultsEl = document.getElementById('parcel-lookup-results');
    const btn = document.getElementById('lookup-search-btn');

    if (!kitta && !sheet && !plot && !owner) {
      lastParcelLookup = { enabled: true, error: pt('plot_no_query') };
      renderParcelLookupResults();
      return;
    }

    if (btn) btn.disabled = true;
    if (resultsEl) {
      resultsEl.innerHTML = `<div class="p-empty p-mt-2"><i class="fas fa-spinner fa-spin"></i></div>`;
    }

    const qs = new URLSearchParams();
    if (kitta) qs.set('kitta', kitta);
    if (sheet) qs.set('sheet', sheet);
    if (plot) qs.set('plot', plot);
    if (owner) qs.set('owner', owner);

    try {
      // 1. Primary: Relational .lpp Landowner Transparency Dossier API
      try {
        const lppRes = await window.API.request(`/api/lpp/parcels/transparency?${qs.toString()}`);
        if (lppRes && lppRes.enabled === false) {
          lastParcelLookup = { enabled: false, parcels: [] };
          renderParcelLookupResults();
          return;
        }
        if (lppRes && Array.isArray(lppRes.dossiers) && lppRes.dossiers.length > 0) {
          lastParcelLookup = {
            mode: 'transparency',
            enabled: true,
            displayConfig: lppRes.displayConfig || {},
            dossiers: lppRes.dossiers
          };
          renderParcelLookupResults();
          return;
        }
      } catch (lppErr) {
        // Gracefully fall back to legacy /api/public/parcels/lookup on 404 or unavailability
        console.warn('LPP transparency lookup fallback:', lppErr && lppErr.message);
      }

      // 2. Fallback: Legacy public parcel lookup
      const res = await window.API.request(`/api/public/parcels/lookup?${qs.toString()}`);
      lastParcelLookup = {
        mode: 'legacy',
        enabled: res.enabled !== false,
        parcels: Array.isArray(res.parcels) ? res.parcels : []
      };
    } catch (err) {
      if (err && err.status === 404) {
        lastParcelLookup = { enabled: true, error: pt('plot_api_fallback') };
      } else {
        lastParcelLookup = { enabled: true, error: err.message || pt('plot_api_fallback') };
      }
    } finally {
      if (btn) btn.disabled = false;
    }
    renderParcelLookupResults();
  }

  async function checkParcelLookupEnabled() {
    try {
      const b = await window.API.getBootstrap();
      if (b && b.displayConfig && b.displayConfig.show_parcel_lookup === false) {
        lastParcelLookup = { enabled: false, parcels: [] };
        renderParcelLookupResults();
      }
    } catch (_) {}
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
      if (tab === 'plot') {
        checkParcelLookupEnabled();
      }
    }
    navBtns.forEach(b => b.addEventListener('click', () => openTab(b.dataset.portalTab)));
    document.querySelectorAll('[data-portal-jump]').forEach(b => {
      b.addEventListener('click', () => openTab(b.dataset.portalJump));
    });

    // Live Parcel Lookup form bindings
    const lookupForm = document.getElementById('parcel-lookup-form');
    if (lookupForm) {
      lookupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runParcelLookup();
      });
    }
    document.getElementById('lookup-clear-btn')?.addEventListener('click', () => {
      ['lookup-kitta', 'lookup-sheet', 'lookup-plot', 'lookup-owner'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      lastParcelLookup = null;
      renderParcelLookupResults();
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
        renderParcelLookupResults();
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
