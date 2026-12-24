/* ============================================================================
   Baireni Land Pooling Project — Official Admin CMS Dashboard (admin.html)
   Supports: Admin & Officer RBAC, Project Profile, Long Sheet Parcels + CSV,
   Financials & Contribution Rules, Land Use (Sq.m./RAPD/BKD), Custom Datasets,
   Display Visibility Settings, Notices, Documents, Gallery, Grievances, Users.
   ============================================================================ */

(function () {
  const ADMIN_DICT = {
    ne: {
      brand_title: 'बैरेनी जग्गा एकीकरण',
      brand_sub: 'आधिकारिक प्रशासन प्यानल (CMS)',
      grp_core: 'मुख्य व्यवस्थापन',
      grp_content: 'सूचना तथा सामग्री',
      grp_system: 'प्रणाली तथा पहुँच',
      nav_overview: 'ड्यासबोर्ड सारांश',
      nav_lpp: 'रिलेसनल हब (.lpp)',
      lpp_tab_hub: 'सिङ्क र आर्किटेक्चर',
      lpp_tab_owners: 'जग्गाधनी र मालपोत',
      lpp_tab_baseline: 'साविक कित्ताहरू',
      lpp_tab_replotted: 'पुनःप्लटिङ र नक्सा',
      lpp_tab_spatial: 'ब्लक, सडक र फ्रन्टेज',
      lpp_tab_contributions: 'योगदान र लङ सिट',
      lpp_tab_policies: 'भवन र नीति नियम',
      lpp_tab_schema: 'डाइनामिक स्किमा ब्राउजर',
      btn_refresh: 'रिफ्रेस',
      btn_dossier: 'पारदर्शी विवरण',
      nav_profile: 'आयोजना प्रोफाइल',
      nav_parcels: 'कित्ता दर्ता (Long Sheet)',
      nav_financials: 'वित्तीय तथा योगदान नियम',
      nav_project: 'आयोजना तथ्याङ्क',
      nav_custom: 'कस्टम डेटासेट',
      nav_notices: 'सूचना तथा समाचार',
      nav_documents: 'दस्तावेज तथा डाउनलोड',
      nav_gallery: 'फोटो ग्यालरी',
      nav_grievances: 'गुनासो व्यवस्थापन',
      nav_users: 'प्रयोगकर्ता व्यवस्थापन',
      nav_display: 'डिस्प्ले तथा साइट सेटिङ',
      btn_live_site: 'वेबसाइट हेर्नुहोस्',
      btn_logout: 'लगआउट',
      kpi_notices: 'कुल सूचनाहरू',
      kpi_documents: 'दस्तावेजहरू',
      kpi_gallery: 'ग्यालरी फोटो',
      kpi_open_grievances: 'विचाराधीन गुनासो',
      kpi_users: 'कुल प्रयोगकर्ता',
      kpi_parcels: 'दर्ता कित्ताहरू',
      kpi_land_use: 'भू-उपयोग वर्ग',
      kpi_total_cost: 'कुल लागत (रु.)',
      recent_grievances: 'पछिल्ला गुनासोहरू',
      recent_notices: 'पछिल्ला सूचनाहरू',
      btn_view_all: 'सबै हेर्नुहोस्',
      btn_add_notice: 'नयाँ सूचना थप्नुहोस्',
      btn_upload_doc: 'नयाँ दस्तावेज अपलोड',
      btn_upload_photo: 'नयाँ फोटो अपलोड',
      btn_add_user: 'नयाँ प्रयोगकर्ता थप्नुहोस्',
      btn_add_parcel: 'नयाँ कित्ता थप्नुहोस्',
      btn_export_csv: 'CSV निर्यात',
      btn_import_csv: 'CSV आयात',
      btn_add_section: 'नयाँ सेक्सन बनाउनुहोस्',
      btn_add_entry: 'नयाँ प्रविष्टि थप्नुहोस्',
      btn_save: 'सुरक्षित गर्नुहोस्',
      btn_cancel: 'रद्द गर्नुहोस्',
      btn_edit: 'सम्पादन',
      btn_delete: 'मेटाउनुहोस्',
      btn_reply: 'जवाफ / अवस्था',
      btn_auto_convert: 'स्वचालित रूपान्तरण',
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
      col_sabik: 'साविक वडा / कित्ता / सिट',
      col_owner: 'जग्गाधनी',
      col_land_type: 'किसिम',
      col_orig_area: 'साविक क्षेत्रफल',
      col_deduction: 'योगदान %',
      col_ret_area: 'फिर्ता क्षेत्रफल',
      col_new_plot: 'नयाँ ब्लक / प्लट',
      col_lalpurja: 'लालपुर्जा अवस्था',
      col_visible: 'सार्वजनिक',
      cat_landowner: 'जग्गाधनी',
      cat_janapratinidhi: 'जनप्रतिनिधि',
      cat_sthaniya: 'स्थानीय बासिन्दा',
      cat_technical: 'प्राविधिक',
      cat_other: 'अन्य',
      fin_tab_records: 'वित्तीय विवरणहरू',
      fin_tab_rules: 'योगदान / कटौती नियम',
      proj_stats: 'प्रमुख तथ्याङ्क',
      proj_land_use: 'भू-उपयोग विवरण',
      proj_infrastructure: 'पूर्वाधार विवरण',
      proj_progress: 'निर्माण प्रगति',
      proj_workflow: '१४ चरण कार्यप्रवाह',
      proj_committees: 'समिति तथा सदस्यहरू',
      proj_settings: 'साइट सेटिङ',
      disp_tab_visibility: 'सार्वजनिक डिस्प्ले तथा क्षेत्रफल इकाई',
      filter_all: 'सबै अवस्था (All)',
      status_pending: 'विचाराधीन',
      status_in_review: 'समीक्षामा',
      status_in_progress: 'प्रक्रियामा',
      status_resolved: 'समाधान भयो',
      status_closed: 'बन्द गरियो',
      status_rejected: 'अस्वीकृत',
      status_survey_verified: 'नापी प्रमाणित',
      status_shresta_matched: 'श्रेस्ता भिडान',
      status_lalpurja_issued: 'लालपुर्जा वितरित',
      lt_raikar: 'रैकर',
      lt_guthi: 'गुठी',
      lt_ailani: 'ऐलानी',
      lt_sarkari: 'सरकारी',
      lt_other: 'अन्य',
      fin_funding_source: 'स्रोत / बजेट',
      fin_expenditure: 'खर्च',
      fin_sales_plot: 'बिक्री प्लट',
      fin_loan_repayment: 'ऋण भुक्तानी',
      fin_grant: 'अनुदान',
      confirm_delete: 'के तपाईं यो विवरण मेटाउन निश्चित हुनुहुन्छ?',
      saved_ok: 'सफलतापूर्वक सुरक्षित गरियो।',
      deleted_ok: 'सफलतापूर्वक मेटाइयो।'
    },
    en: {
      brand_title: 'Baireni Land Pooling',
      brand_sub: 'Official Admin CMS Panel',
      grp_core: 'Core Management',
      grp_content: 'Content & Inbox',
      grp_system: 'System & Access',
      nav_overview: 'Dashboard Overview',
      nav_lpp: 'Relational Hub (.lpp)',
      lpp_tab_hub: 'Sync & Architecture',
      lpp_tab_owners: 'Landowners & Malpot',
      lpp_tab_baseline: 'Baseline Parcels',
      lpp_tab_replotted: 'Replotted Plots & Maps',
      lpp_tab_spatial: 'Blocks, Roads & Frontages',
      lpp_tab_contributions: 'Contributions & Long Sheet',
      lpp_tab_policies: 'Buildings & Policies',
      lpp_tab_schema: 'Dynamic Schema Browser',
      btn_refresh: 'Refresh',
      btn_dossier: 'Transparency Dossier',
      nav_profile: 'Project Profile',
      nav_parcels: 'Parcels (Long Sheet)',
      nav_financials: 'Financials & Rules',
      nav_project: 'Project Data Editor',
      nav_custom: 'Custom Datasets',
      nav_notices: 'News & Notices',
      nav_documents: 'Documents & Downloads',
      nav_gallery: 'Photo Gallery',
      nav_grievances: 'Grievances Inbox',
      nav_users: 'Users & Roles',
      nav_display: 'Display & Site Settings',
      btn_live_site: 'View Live Site',
      btn_logout: 'Logout',
      kpi_notices: 'Total Notices',
      kpi_documents: 'Documents',
      kpi_gallery: 'Gallery Photos',
      kpi_open_grievances: 'Open Grievances',
      kpi_users: 'Total Users',
      kpi_parcels: 'Registered Parcels',
      kpi_land_use: 'Land Use Classes',
      kpi_total_cost: 'Total Cost (NPR)',
      recent_grievances: 'Recent Grievances',
      recent_notices: 'Recent Notices',
      btn_view_all: 'View All',
      btn_add_notice: 'Add Notice',
      btn_upload_doc: 'Upload Document',
      btn_upload_photo: 'Upload Photo',
      btn_add_user: 'Add User',
      btn_add_parcel: 'Add Parcel',
      btn_export_csv: 'Export CSV',
      btn_import_csv: 'Import CSV',
      btn_add_section: 'New Section',
      btn_add_entry: 'Add Entry',
      btn_save: 'Save Changes',
      btn_cancel: 'Cancel',
      btn_edit: 'Edit',
      btn_delete: 'Delete',
      btn_reply: 'Reply / Status',
      btn_auto_convert: 'Auto-Convert',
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
      col_sabik: 'Sabik Ward / Kitta / Sheet',
      col_owner: 'Owner',
      col_land_type: 'Type',
      col_orig_area: 'Original Area',
      col_deduction: 'Deduction %',
      col_ret_area: 'Returned Area',
      col_new_plot: 'New Block / Plot',
      col_lalpurja: 'Lalpurja Status',
      col_visible: 'Public',
      cat_landowner: 'Landowner',
      cat_janapratinidhi: 'Elected Representative',
      cat_sthaniya: 'Local Resident',
      cat_technical: 'Technical Personnel',
      cat_other: 'Other',
      fin_tab_records: 'Financial Records',
      fin_tab_rules: 'Contribution Rules',
      proj_stats: 'Core Statistics',
      proj_land_use: 'Land Use Breakdown',
      proj_infrastructure: 'Infrastructure',
      proj_progress: 'Construction Progress',
      proj_workflow: '14-Step Workflow',
      proj_committees: 'Committees & Members',
      proj_settings: 'Site Settings',
      disp_tab_visibility: 'Display & Area Units',
      filter_all: 'All Statuses',
      status_pending: 'Pending',
      status_in_review: 'In Review',
      status_in_progress: 'In Progress',
      status_resolved: 'Resolved',
      status_closed: 'Closed',
      status_rejected: 'Rejected',
      status_survey_verified: 'Survey Verified',
      status_shresta_matched: 'Shresta Matched',
      status_lalpurja_issued: 'Lalpurja Issued',
      lt_raikar: 'Raikar',
      lt_guthi: 'Guthi',
      lt_ailani: 'Ailani',
      lt_sarkari: 'Sarkari',
      lt_other: 'Other',
      fin_funding_source: 'Funding Source',
      fin_expenditure: 'Expenditure',
      fin_sales_plot: 'Sales Plot',
      fin_loan_repayment: 'Loan Repayment',
      fin_grant: 'Grant',
      confirm_delete: 'Are you sure you want to delete this item?',
      saved_ok: 'Saved successfully.',
      deleted_ok: 'Deleted successfully.'
    }
  };

  const DOC_PRESET_CATEGORIES = ['publication', 'legal', 'form', 'report', 'map'];
  const GALLERY_PRESET_CATEGORIES = ['site', 'construction', 'roads', 'meetings', 'aerial', 'events'];
  const ADMIN_ONLY_TABS = new Set(['users', 'display']);
  const FIN_TYPES = ['funding_source', 'expenditure', 'sales_plot', 'loan_repayment', 'grant'];
  const GRIEVANCE_STATUSES = ['pending', 'in_review', 'in_progress', 'resolved', 'closed', 'rejected'];
  const PARCEL_STATUSES = ['pending', 'survey_verified', 'shresta_matched', 'lalpurja_issued'];
  const LAND_TYPES = ['raikar', 'guthi', 'ailani', 'sarkari', 'other'];

  const DISPLAY_GROUPS = [
    {
      id: 'units', icon: 'fas fa-ruler-combined', title_ne: 'क्षेत्रफल इकाईहरू (Area Units)', title_en: 'Area Units',
      items: [
        { key: 'show_area_sqm', ne: 'वर्ग मिटर (Sq.m.) देखाउने', en: 'Show Sq.m. (Square Meters)' },
        { key: 'show_area_rapd', ne: 'रोपनी-आना-पैसा-दाम (RAPD) देखाउने', en: 'Show Ropani-Aana-Paisa-Dam (RAPD)' },
        { key: 'show_area_bkd', ne: 'बिघा-कट्ठा-धुर (BKD) देखाउने', en: 'Show Bigha-Kattha-Dhur (BKD)' }
      ]
    },
    {
      id: 'lu', icon: 'fas fa-layer-group', title_ne: 'भू-उपयोग तालिका स्तम्भहरू', title_en: 'Land Use Table Columns',
      items: [
        { key: 'lu_show_percentage', ne: 'प्रतिशत (%)', en: 'Percentage (%)' },
        { key: 'lu_show_sqm', ne: 'क्षेत्रफल (Sq.m.)', en: 'Area (Sq.m.)' },
        { key: 'lu_show_rapd', ne: 'क्षेत्रफल (रोपनी / RAPD)', en: 'Area (RAPD)' },
        { key: 'lu_show_bkd', ne: 'क्षेत्रफल (बिघा / BKD)', en: 'Area (BKD)' },
        { key: 'lu_show_description', ne: 'विवरण / प्रयोजन', en: 'Description / Purpose' },
        { key: 'lu_show_plot_count', ne: 'कित्ता / प्लट संख्या', en: 'Plot Count' }
      ]
    },
    {
      id: 'sections', icon: 'fas fa-globe', title_ne: 'सार्वजनिक वेबसाइट सेक्सनहरू', title_en: 'Public Website Sections',
      items: [
        { key: 'show_project_profile', ne: 'आयोजना प्रोफाइल सारांश', en: 'Project Profile Summary' },
        { key: 'show_financial_summary', ne: 'वित्तीय सारांश', en: 'Financial Summary' },
        { key: 'show_contribution_rules', ne: 'योगदान / कटौती नियम तालिका', en: 'Contribution / Deduction Rules' },
        { key: 'show_parcel_lookup', ne: 'सार्वजनिक कित्ता र लालपुर्जा खोजी', en: 'Public Parcel & Lalpurja Lookup' },
        { key: 'show_mit_highlight', ne: 'MIT अनुसन्धान हाइलाइट', en: 'MIT Research Highlight' },
        { key: 'show_before_after', ne: 'पहिले र पछि तुलना (Before/After)', en: 'Before / After Comparison Matrix' },
        { key: 'show_way_forward', ne: 'आगामी कार्यदिशा (Way Forward)', en: 'Way Forward Section' },
        { key: 'show_legal_framework', ne: 'कानुनी तथा नीतिगत ढाँचा', en: 'Legal & Policy Framework' }
      ]
    },
    {
      id: 'parcel_fields', icon: 'fas fa-shield-halved', title_ne: 'कित्ता खोजी सार्वजनिक विवरण (Privacy)', title_en: 'Parcel Lookup Public Fields',
      items: [
        { key: 'parcel_show_owner_name', ne: 'जग्गाधनीको नाम', en: 'Owner Name' },
        { key: 'parcel_show_sabik_kitta', ne: 'साविक कित्ता नं.', en: 'Sabik Kitta No.' },
        { key: 'parcel_show_new_plot', ne: 'नयाँ ब्लक / प्लट नं.', en: 'New Block / Plot No.' },
        { key: 'parcel_show_deduction_pct', ne: 'योगदान / कटौती %', en: 'Deduction %' },
        { key: 'parcel_show_lalpurja_status', ne: 'लालपुर्जा अवस्था', en: 'Lalpurja Status' },
        { key: 'parcel_show_area_sqm', ne: 'क्षेत्रफल (Sq.m.)', en: 'Area (Sq.m.)' },
        { key: 'parcel_show_area_rapd', ne: 'क्षेत्रफल (RAPD)', en: 'Area (RAPD)' },
        { key: 'parcel_show_area_bkd', ne: 'क्षेत्रफल (BKD)', en: 'Area (BKD)' }
      ]
    },
    {
      id: 'transparency', icon: 'fas fa-file-shield', title_ne: 'जग्गाधनी पारदर्शी विवरण नियन्त्रण (Dossier)', title_en: 'Landowner Transparency Dossier Controls',
      items: [
        { key: 'transparency_show_contributions', ne: 'योगदान र कटौती विवरण देखाउने', en: 'Show Itemized Contributions & Deductions' },
        { key: 'transparency_show_cash_comp', ne: 'नगद क्षतिपूर्ति रकम देखाउने', en: 'Show Cash Compensation Amount' },
        { key: 'transparency_show_malpot', ne: 'मालपोत मोठ / पाना सन्दर्भ देखाउने', en: 'Show Malpot Moth / Paana References' },
        { key: 'transparency_show_frontages', ne: 'सडक पहुँच र फ्रन्टेज देखाउने', en: 'Show Road Access & Frontages' },
        { key: 'transparency_show_replotted', ne: 'नयाँ पुनःप्लटिङ प्लट विवरण देखाउने', en: 'Show Replotted Plot Assignments' },
        { key: 'transparency_show_buildings', ne: 'भवन तथा संरचना विवरण देखाउने', en: 'Show Building Inventory Details' },
        { key: 'transparency_mask_citizenship', ne: 'नागरिकता नं. गोप्य/मास्क गर्ने (Privacy)', en: 'Mask Citizenship Number for Privacy' }
      ]
    }
  ];

  let adminUser = null;
  let activeTab = 'overview';
  let activeProjTab = 'stats';
  let activeFinTab = 'records';
  let activeDispTab = 'visibility';
  let activeLppTab = 'hub';
  let isRedirectingAdmin = false;

  const state = {
    overview: null,
    lppOverview: null,
    lppSchema: [],
    lppSelectedTable: '',
    lppSubTable: {
      replotted: 'tblReplottedParcels',
      spatial: 'tblBlocks',
      contributions: 'tblParcelContributionSummaries',
      policies: 'tblBuildingInventories'
    },
    lppSearchQ: {},
    lppTableState: {},
    lppTableCache: {},
    profile: {},
    parcels: [],
    financials: [],
    finTypeFilter: '',
    contributionRules: [],
    stats: [],
    landUse: [],
    infrastructure: [],
    progress: [],
    workflow: [],
    committees: [],
    selectedCommitteeId: null,
    customSections: [],
    selectedSectionId: null,
    notices: [],
    documents: [],
    photos: [],
    grievances: [],
    users: [],
    displayConfig: {},
    settings: {},
    settingsRows: []
  };

  /* ==================== HELPERS ==================== */
  function lang() { return window.I18N ? window.I18N.getLang() : 'ne'; }
  function at(key) { const l = lang(); return (ADMIN_DICT[l] && ADMIN_DICT[l][key]) || ADMIN_DICT.ne[key] || key; }
  function esc(str) {
    if (window.API && window.API.escapeHtml) return window.API.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function field(obj, base) {
    if (!obj) return '';
    return window.I18N ? window.I18N.field(obj, base) : (obj[`${base}_ne`] || obj[`${base}_en`] || '');
  }
  function num(v) { return window.I18N ? window.I18N.num(v) : String(v); }
  function toast(msg, type = 'info') { if (window.API && window.API.toast) window.API.toast(msg, type); }
  function isAdminOnly() { return !!(adminUser && adminUser.role === 'admin'); }
  function isAuthorizedRole(role) { return role === 'admin' || role === 'officer'; }
  function bi(ne, en) { return lang() === 'ne' ? ne : en; }
  function fmtNpr(val) {
    const n = Number(val || 0);
    if (!Number.isFinite(n)) return '-';
    return 'NPR ' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
  function fmtSqm(val) {
    const n = parseSqmSafe(val);
    if (!Number.isFinite(n) || n === 0) return '0.00';
    return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function debounce(fn, ms = 260) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /* ==================== SAFE NEPAL AREA HELPERS ==================== */
  function na() { return window.NepalArea || null; }
  function parseSqmSafe(v) {
    const helper = na();
    if (helper && helper.parseSqm) {
      const p = helper.parseSqm(v);
      return Number.isFinite(p) ? p : 0;
    }
    const clean = String(v == null ? '' : v).replace(/,/g, '').trim();
    const n = parseFloat(clean);
    return Number.isFinite(n) ? n : 0;
  }
  function sqmToRapdSafe(sqm) {
    const helper = na();
    if (helper && helper.sqmToRapd) return helper.sqmToRapd(sqm);
    return { r: 0, a: 0, p: 0, d: 0, en: '', ne: '' };
  }
  function sqmToBkdSafe(sqm) {
    const helper = na();
    if (helper && helper.sqmToBkd) return helper.sqmToBkd(sqm);
    return { b: 0, k: 0, d: 0, en: '', ne: '' };
  }
  function rapdToSqmSafe(str) {
    const helper = na();
    if (helper && helper.rapdToSqm) return helper.rapdToSqm(str);
    return 0;
  }
  function bkdToSqmSafe(str) {
    const helper = na();
    if (helper && helper.bkdToSqm) return helper.bkdToSqm(str);
    return 0;
  }
  function stripUnitSuffix(s) {
    return String(s || '').replace(/\s*(Ropani|Bigha|रोपनी|बिघा)\s*$/i, '').trim();
  }

  /* ==================== AUTH & ERROR HANDLING ==================== */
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
        bi('प्रशासक वा अधिकृत पहुँच आवश्यक छ। नागरिक पोर्टलमा सारियो।', 'Admin or Officer access required. Redirected to Citizen Portal.'),
        'info'
      );
    }
    window.location.replace('/portal.html');
  }

  async function handleAdminError(err) {
    if (err && err.status === 401) { redirectNonAdmin(null); return; }
    if (err && err.status === 403) {
      const freshUser = window.API ? await window.API.getUser(true) : null;
      if (!freshUser || !isAuthorizedRole(freshUser.role)) {
        redirectNonAdmin(freshUser);
        return;
      }
      toast(err.message || bi('यो कार्यका लागि प्रशासक अनुमति आवश्यक छ।', 'Admin permission required for this action.'), 'error');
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

  function applyRbacUi() {
    const admin = isAdminOnly();
    document.querySelectorAll('[data-admin-only="true"]').forEach(el => {
      el.classList.toggle('p-hidden', !admin);
    });
    const roleBadge = document.getElementById('admin-user-role-badge');
    if (roleBadge && adminUser) {
      roleBadge.textContent = String(adminUser.role || 'officer').toUpperCase();
    }
  }

  function statusBadge(s) {
    const code = String(s || 'pending').toLowerCase();
    return `<span class="p-badge p-badge-${esc(code)}">${esc(at(`status_${code}`) || code)}</span>`;
  }

  function roleBadge(role) {
    const r = String(role || 'user').toLowerCase();
    const cls = r === 'admin' ? 'p-badge-admin' : (r === 'officer' ? 'p-badge-officer' : 'p-badge-user');
    return `<span class="p-badge ${cls}">${esc(r)}</span>`;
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
    if (u.ward_no) parts.push(`${bi('वडा', 'Ward')}: ${esc(u.ward_no)}`);
    if (kitta) parts.push(`${bi('कित्ता', 'Kitta')}: ${esc(kitta)}`);
    if (u.land_area) parts.push(`${bi('क्षेत्रफल', 'Area')}: ${esc(u.land_area)}`);
    if (u.land_ward_tole) parts.push(esc(u.land_ward_tole));
    if (u.lalpurja_no) parts.push(`${bi('लालपुर्जा', 'Lalpurja')}: ${esc(u.lalpurja_no)}`);
    if (!parts.length) return '<span class="p-text-muted">-</span>';
    const main = parts.slice(0, 2).join(' | ');
    const extra = parts.slice(2).join(' · ');
    const notes = u.land_notes ? `<div class="p-text-muted p-text-sm" title="${esc(u.land_notes)}">${esc(String(u.land_notes).slice(0, 60))}</div>` : '';
    return `<div>${main}</div>${extra ? `<div class="p-text-muted p-text-sm">${extra}</div>` : ''}${notes}`;
  }

  function buildCategorySelectOptions(presets, existingItems, currentVal) {
    const all = new Set(presets);
    (existingItems || []).forEach(x => { if (x && x.category) all.add(x.category); });
    if (currentVal) all.add(currentVal);
    return Array.from(all).map(c => `<option value="${esc(c)}" ${currentVal === c ? 'selected' : ''}>${esc(c)}</option>`).join('')
      + `<option value="__custom__">+ ${bi('नयाँ वर्ग (Custom...)', 'Custom category...')}</option>`;
  }

  /* ==================== MODAL HELPER ==================== */
  function openModal(title, bodyHtml, footerHtml, sizeClass = '') {
    const dialog = document.getElementById('admin-modal-dialog');
    if (dialog) {
      dialog.className = 'p-modal' + (sizeClass ? ` ${sizeClass}` : '');
    }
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
    document.getElementById('kpi-parcels').textContent = num(c.parcels || 0);
    document.getElementById('kpi-land-use').textContent = num(c.land_use || 0);
    const totalCost = Number(c.total_cost_npr || 0);
    const costEl = document.getElementById('kpi-total-cost');
    if (costEl) {
      costEl.textContent = totalCost > 0
        ? (totalCost >= 1e7 ? `${(totalCost / 1e7).toFixed(2)} ${bi('करोड', 'Cr')}` : totalCost.toLocaleString('en-IN'))
        : '-';
      costEl.title = totalCost > 0 ? fmtNpr(totalCost) : '';
    }

    const badge = document.getElementById('nav-open-grievances-badge');
    if (badge) {
      badge.textContent = num(openCount);
      badge.classList.toggle('p-hidden', openCount <= 0);
    }

    const strip = document.getElementById('overview-mini-strip');
    if (strip) {
      const pills = [
        [bi('समितिहरू', 'Committees'), c.committees || 0, 'fa-people-group'],
        [bi('समिति सदस्य', 'Members'), c.committee_members || 0, 'fa-user-tie'],
        [bi('पूर्वाधार', 'Infrastructure'), c.infrastructure || 0, 'fa-road'],
        [bi('प्रगति विवरण', 'Progress'), c.progress_items || 0, 'fa-tasks'],
        [bi('वित्तीय प्रविष्टि', 'Financials'), c.financials || 0, 'fa-coins'],
        [bi('कस्टम सेक्सन', 'Custom Sections'), c.custom_sections || 0, 'fa-table-columns'],
        [bi('समाधान गुनासो', 'Resolved'), c.grievances_resolved || 0, 'fa-circle-check']
      ];
      strip.innerHTML = pills.map(([lbl, val, ico]) =>
        `<span class="admin-summary-pill"><i class="fas ${ico}" style="color:var(--p-primary-light)"></i>${esc(lbl)}: <strong>${esc(num(val))}</strong></span>`
      ).join('');
    }

    const gList = document.getElementById('overview-grievances-list');
    const recents = res.recentGrievances || [];
    if (!recents.length) {
      gList.innerHTML = `<div class="p-empty"><i class="far fa-inbox"></i><p>${bi('कुनै गुनासो छैन।', 'No grievances yet.')}</p></div>`;
    } else {
      gList.innerHTML = `
        <div class="p-table-wrap">
          <table class="p-table p-table-compact">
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
                  <td><button type="button" class="p-btn p-btn-primary p-btn-sm" data-quick-reply="${g.id}"><i class="fas fa-reply"></i></button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
      gList.querySelectorAll('[data-quick-reply]').forEach(btn => {
        btn.addEventListener('click', () => {
          const g = recents.find(x => x.id === Number(btn.dataset.quickReply));
          if (g) openGrievanceModal(g);
        });
      });
    }

    const nList = document.getElementById('overview-notices-list');
    const rNotices = res.recentNotices || [];
    if (nList) {
      if (!rNotices.length) {
        nList.innerHTML = `<div class="p-empty"><i class="far fa-newspaper"></i><p>${bi('कुनै सूचना छैन।', 'No notices yet.')}</p></div>`;
      } else {
        nList.innerHTML = rNotices.map(n => `
          <div style="padding:10px 0; border-bottom:1px solid #edf2f7; display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
            <div>
              <strong style="font-size:0.9rem;">${esc(field(n, 'title'))}</strong>
              <div class="p-text-muted p-text-sm">${esc(n.date_bs || n.date_ad || '')} · <span class="p-badge p-badge-neutral">${esc(n.category || 'notice')}</span></div>
            </div>
            ${n.is_published === 0 ? `<span class="p-badge p-badge-inactive">${bi('ड्राफ्ट', 'Draft')}</span>` : ''}
          </div>
        `).join('');
      }
    }
  }

  /* ==================== 1b. RELATIONAL LAND POOLING HUB (.lpp) ==================== */
  async function ensureLppSchema(force = false) {
    if (!force && state.lppSchema && state.lppSchema.length) return state.lppSchema;
    const res = await window.API.request('/api/lpp/schema');
    state.lppSchema = Array.isArray(res.tables) ? res.tables : [];
    return state.lppSchema;
  }

  function getLppTableMeta(tableName) {
    return (state.lppSchema || []).find(t => t.name === tableName) || null;
  }

  function fmtAreaTriple(sqm) {
    const n = parseSqmSafe(sqm);
    if (!n) return '-';
    const r = sqmToRapdSafe(n).en || '-';
    const b = sqmToBkdSafe(n).en || '-';
    return `${fmtSqm(n)} m² | ${r} | ${b}`;
  }

  function fmtBytes(bytes) {
    const b = Number(bytes || 0);
    if (!b) return '0 B';
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getPkColumn(meta) {
    if (meta && Array.isArray(meta.columns)) {
      const pk = meta.columns.find(c => Number(c.pk) > 0);
      if (pk) return pk.name;
    }
    return 'Id';
  }

  async function loadLppSubtab(subtab) {
    activeLppTab = subtab || 'hub';
    document.querySelectorAll('[data-lpp-tab]').forEach(b => b.classList.toggle('active', b.dataset.lppTab === activeLppTab));
    const box = document.getElementById('lpp-subtab-content');
    if (!box) return;
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;

    try {
      if (activeLppTab === 'hub') {
        const res = await window.API.request('/api/lpp/overview');
        state.lppOverview = res;
        if (window.FirebaseBridge && res.architectureStatus) window.FirebaseBridge.setStatus(res.architectureStatus);
        renderLppHub(box, res);
      } else if (activeLppTab === 'owners') {
        await ensureLppSchema();
        await renderLppTablePanel(box, 'tblLandOwners', {
          title: bi('जग्गाधनी तथा मालपोत विवरण (tblLandOwners)', 'Landowners & Malpot (tblLandOwners)'),
          withDossierBtn: true,
          columnsOverride: ['Id', 'FullName', 'FullNameNe', 'FatherOrSpouseName', 'CitizenshipNumber', 'ContactNumber', 'PermanentAddress']
        });
      } else if (activeLppTab === 'baseline') {
        await ensureLppSchema();
        await renderLppTablePanel(box, 'tblBaselineParcels', {
          title: bi('साविक कित्ताहरू (tblBaselineParcels)', 'Baseline Parcels (tblBaselineParcels)'),
          areaColumns: ['OriginalAreaSqm', 'FieldMeasuredAreaSqm', 'EffectiveAreaSqm'],
          columnsOverride: ['Id', 'MapSheetNo', 'ParcelNo', 'WardNo', 'LandOwnerId', 'OriginalAreaSqm', 'EffectiveAreaSqm', 'LandUse', 'LandOwnershipType']
        });
      } else if (activeLppTab === 'replotted') {
        await ensureLppSchema();
        renderLppGroupedTables(box, 'replotted', [
          { name: 'tblReplottedParcels', label: bi('पुनःप्लटिङ कित्ता (Plots)', 'Replotted Parcels') },
          { name: 'tblOriginalToReplottedMaps', label: bi('साविक→नयाँ लिङ्क (Mappings)', 'Parcel Mappings') },
          { name: 'tblPlotTypes', label: bi('प्लट प्रकार (Plot Types)', 'Plot Types') },
          { name: 'tblReplottedParcelOwners', label: bi('नयाँ प्लट धनी', 'Plot Owners') }
        ]);
      } else if (activeLppTab === 'spatial') {
        await ensureLppSchema();
        renderLppGroupedTables(box, 'spatial', [
          { name: 'tblBlocks', label: bi('ब्लकहरू (Blocks)', 'Blocks') },
          { name: 'tblRoads', label: bi('सडकहरू (Roads)', 'Roads') },
          { name: 'tblParcelFrontages', label: bi('सडक फ्रन्टेज (Frontages)', 'Parcel Frontages') }
        ]);
      } else if (activeLppTab === 'contributions') {
        await ensureLppSchema();
        renderLppGroupedTables(box, 'contributions', [
          { name: 'tblParcelContributionSummaries', label: bi('लङ सिट सारांश (Summaries)', 'Long Sheet Summaries') },
          { name: 'tblParcelContributions', label: bi('कित्ता योगदान विवरण', 'Parcel Contributions') },
          { name: 'tblContributionCategories', label: bi('योगदान वर्गहरू', 'Contribution Categories') }
        ]);
      } else if (activeLppTab === 'policies') {
        await ensureLppSchema();
        renderLppGroupedTables(box, 'policies', [
          { name: 'tblBuildingInventories', label: bi('भवन विवरण (Buildings)', 'Building Inventories') },
          { name: 'tblPolicySets', label: bi('नीति सेट (Policy Sets)', 'Policy Sets') },
          { name: 'tblPolicyClauses', label: bi('नीति दफा (Clauses)', 'Policy Clauses') },
          { name: 'tblPolicyParameters', label: bi('नीति मापदण्ड (Params)', 'Policy Parameters') }
        ]);
      } else if (activeLppTab === 'schema') {
        await ensureLppSchema(true);
        await renderLppSchemaBrowser(box);
      }
    } catch (err) {
      if (err && (err.status === 401 || err.status === 403)) { await handleAdminError(err); return; }
      box.innerHTML = `<div class="p-alert p-alert-error"><i class="fas fa-triangle-exclamation"></i><div>${esc(err.message || 'Failed to load .lpp database')}</div></div>`;
    }
  }

  function renderLppHub(box, res) {
    const c = res.counts || {};
    const t = res.totals || {};
    const f = res.file || {};
    const arch = res.architectureStatus || {};
    const canAdmin = isAdminOnly();
    const origSqm = parseSqmSafe(t.originalAreaSqm);
    const retSqm = parseSqmSafe(t.netReturnableAreaSqm);

    const ownersNamed = c.namedOwners != null ? Number(c.namedOwners) : null;
    const ownersTotal = Number(c.owners || 0);
    const ownersSub = ownersNamed != null
      ? `${num(ownersNamed)} ${bi('नामधारी', 'Named')} / ${num(ownersTotal)} ${bi('कुल', 'Total')}`
      : bi('जग्गाधनी (Owners)', 'Landowners');

    box.innerHTML = `
      <div class="lpp-kpi-grid">
        <div class="kpi-card"><div class="kpi-icon blue"><i class="fas fa-users"></i></div><div><div class="kpi-value">${esc(num(ownersNamed != null ? ownersNamed : ownersTotal))}</div><div class="kpi-label">${esc(ownersSub)}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon purple"><i class="fas fa-book-bookmark"></i></div><div><div class="kpi-value">${esc(num(c.malpotReferences || 0))}</div><div class="kpi-label">${bi('मालपोत सन्दर्भ', 'Malpot Refs')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon gold"><i class="fas fa-draw-polygon"></i></div><div><div class="kpi-value">${esc(num(c.baselineParcels || 0))}</div><div class="kpi-label">${bi('साविक कित्ता', 'Baseline Parcels')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon green"><i class="fas fa-border-all"></i></div><div><div class="kpi-value">${esc(num(c.replottedParcels || 0))}</div><div class="kpi-label">${bi('पुनःप्लटिङ प्लट', 'Replotted Plots')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon purple"><i class="fas fa-cubes"></i></div><div><div class="kpi-value">${esc(num(c.blocks || 0))} / ${esc(num(c.roads || 0))}</div><div class="kpi-label">${bi('ब्लक / सडक', 'Blocks / Roads')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon blue"><i class="fas fa-ruler-combined"></i></div><div><div class="kpi-value" style="font-size:1.1rem;">${esc(fmtSqm(origSqm))} m²</div><div class="kpi-label">${esc(sqmToRapdSafe(origSqm).en || '-')} · ${esc(sqmToBkdSafe(origSqm).en || '-')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon green"><i class="fas fa-maximize"></i></div><div><div class="kpi-value" style="font-size:1.1rem;">${esc(fmtSqm(retSqm))} m²</div><div class="kpi-label">${bi('खुद फिर्ता क्षेत्रफल', 'Net Returnable')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon gold"><i class="fas fa-money-bill-wave"></i></div><div><div class="kpi-value" style="font-size:1.05rem;">${esc(fmtNpr(t.totalCashCompensation || 0))}</div><div class="kpi-label">${bi('कुल नगद क्षतिपूर्ति', 'Cash Compensation')}</div></div></div>
        <div class="kpi-card"><div class="kpi-icon red"><i class="fas fa-triangle-exclamation"></i></div><div><div class="kpi-value">${esc(num((c.conflicts || 0) + (c.validationErrors || 0)))}</div><div class="kpi-label">${bi('द्वन्द्व / त्रुटि', 'Conflicts / Errors')}</div></div></div>
      </div>

      <div class="admin-summary-strip">
        <span class="admin-summary-pill"><i class="fas fa-file-code" style="color:var(--p-primary)"></i> <strong>${esc(f.name || 'baireni-project.lpp')}</strong> (${esc(fmtBytes(f.sizeBytes))})</span>
        <span class="admin-summary-pill">${bi('प्रभावी क्षेत्रफल', 'Effective')}: <strong>${esc(fmtSqm(t.effectiveAreaSqm || 0))} m²</strong></span>
        <span class="admin-summary-pill">${bi('कुल योगदान', 'Total Contribution')}: <strong>${esc(fmtSqm(t.totalContributionSqm || 0))} m²</strong></span>
        <span class="admin-summary-pill">${bi('भवन', 'Buildings')}: <strong>${esc(num(c.buildings || 0))}</strong></span>
        <span class="admin-summary-pill">${bi('नीति नियम', 'Policies')}: <strong>${esc(num(c.policies || 0))}</strong></span>
      </div>

      <div class="admin-form-section">
        <h4 class="admin-form-section-title"><i class="fas fa-rotate"></i> ${bi('.lpp डेटाबेस सिङ्क तथा ब्याकअप', '.lpp Database Sync & Backup')}</h4>
        <p class="p-text-muted p-text-sm" style="margin:0;">${bi(
          'Re-Plot Land Readjustment सफ्टवेयरबाट .lpp / .db / .sqlite फाइल आयात गर्नुहोस्, वा Cloudflare D1 सँग सिङ्क गर्न JSON निर्यात/आयात गर्नुहोस्।',
          'Import .lpp / .db / .sqlite directly from Re-Plot Land Readjustment Software, or export/import portable JSON for Cloudflare D1 sync.'
        )}</p>
        <div class="lpp-sync-grid">
          <div class="lpp-sync-box">
            <strong><i class="fas fa-upload"></i> ${bi('.lpp फाइल अपलोड (Re-Plot)', 'Upload .lpp File (Re-Plot)')}</strong>
            ${canAdmin ? `
              <input type="file" id="lpp-import-file" class="p-input" accept=".lpp,.db,.sqlite,.sqlite3" />
              <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-lpp-import"><i class="fas fa-file-import"></i> ${bi('आयात सुरु गर्नुहोस्', 'Import .lpp')}</button>
            ` : `<span class="p-text-muted p-text-sm">${bi('प्रशासक (Admin) मात्र अनुमति प्राप्त', 'Admin role required')}</span>`}
          </div>

          <div class="lpp-sync-box">
            <strong><i class="fas fa-download"></i> ${bi('.lpp डाउनलोड / ब्याकअप', 'Download .lpp Database')}</strong>
            <p class="p-text-muted p-text-sm" style="margin:0;">${bi('हालको baireni-project.lpp SQLite फाइल डाउनलोड गर्नुहोस्।', 'Download the live SQLite .lpp file.')}</p>
            ${canAdmin ? `
              <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-lpp-export-file"><i class="fas fa-file-arrow-down"></i> ${bi('.lpp डाउनलोड', 'Export .lpp')}</button>
            ` : `<span class="p-text-muted p-text-sm">${bi('प्रशासक (Admin) मात्र अनुमति प्राप्त', 'Admin role required')}</span>`}
          </div>

          <div class="lpp-sync-box">
            <strong><i class="fas fa-code"></i> ${bi('JSON निर्यात (Cloudflare D1)', 'Export JSON Bundle')}</strong>
            <p class="p-text-muted p-text-sm" style="margin:0;">${bi('सबै tbl* तालिकाहरूको पोर्टेबल JSON बन्डल।', 'Portable JSON dump of all tbl* tables.')}</p>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-lpp-export-json"><i class="fas fa-download"></i> ${bi('JSON निर्यात', 'Export JSON')}</button>
          </div>

          <div class="lpp-sync-box">
            <strong><i class="fas fa-cloud-arrow-up"></i> ${bi('JSON आयात / सिङ्क', 'Import JSON Bundle')}</strong>
            ${canAdmin ? `
              <input type="file" id="lpp-import-json-file" class="p-input" accept=".json,application/json" />
              <button type="button" class="p-btn p-btn-secondary p-btn-sm" id="btn-lpp-import-json"><i class="fas fa-sync"></i> ${bi('JSON सिङ्क गर्नुहोस्', 'Import JSON')}</button>
            ` : `<span class="p-text-muted p-text-sm">${bi('प्रशासक (Admin) मात्र अनुमति प्राप्त', 'Admin role required')}</span>`}
          </div>
        </div>
        <div class="lpp-sync-progress p-hidden" id="lpp-sync-progress" role="status" aria-live="polite">
          <div class="lpp-sync-progress-head">
            <span id="lpp-sync-progress-msg"></span>
            <span id="lpp-sync-progress-pct">0%</span>
          </div>
          <div class="lpp-sync-progress-track"><div class="lpp-sync-progress-fill" id="lpp-sync-progress-fill"></div></div>
        </div>
      </div>

      <div class="admin-form-section">
        <h4 class="admin-form-section-title"><i class="fas fa-layer-group"></i> ${bi('हाइब्रिड डेटा आर्किटेक्चर स्थिति', 'Hybrid Data Architecture Status')}</h4>
        <div id="lpp-arch-cards">${window.FirebaseBridge ? window.FirebaseBridge.renderArchitectureCards(arch, lang()) : ''}</div>
      </div>`;

    let lastSyncTable = '';
    const setSyncProgress = (p) => {
      const wrap = document.getElementById('lpp-sync-progress');
      const msgEl = document.getElementById('lpp-sync-progress-msg');
      const pctEl = document.getElementById('lpp-sync-progress-pct');
      const fillEl = document.getElementById('lpp-sync-progress-fill');
      if (!wrap) return;
      if (!p) { wrap.classList.add('p-hidden'); wrap.classList.remove('is-error'); return; }
      wrap.classList.remove('p-hidden');
      wrap.classList.toggle('is-error', !!p.error);
      if (p.table) lastSyncTable = p.table;
      const pct = Math.min(100, Math.max(0, Number(p.percent || 0)));
      if (msgEl) msgEl.textContent = p.message || '';
      if (pctEl) pctEl.textContent = p.error ? bi('त्रुटि', 'ERROR') : `${pct}%`;
      if (fillEl) fillEl.style.width = `${p.error ? 100 : pct}%`;
    };

    const importBtn = document.getElementById('btn-lpp-import');
    if (importBtn) {
      importBtn.onclick = async () => {
        const inp = document.getElementById('lpp-import-file');
        const file = inp && inp.files && inp.files[0];
        if (!file) { toast(bi('कृपया .lpp / .db फाइल छान्नुहोस्।', 'Select a .lpp / .db file first.'), 'error'); return; }
        if (!confirm(bi('यसले हालको .lpp डेटा अद्यावधिक/आयात गर्नेछ। जारी राख्ने?', 'Import this .lpp database into the live project?'))) return;
        lastSyncTable = '';
        importBtn.disabled = true;
        try {
          let r;
          if (window.LppClient && window.LppClient.importLppFileInBrowser) {
            r = await window.LppClient.importLppFileInBrowser(file, setSyncProgress);
          } else {
            const fd = new FormData();
            fd.append('lppFile', file);
            r = await window.API.request('/api/lpp/import-lpp', { method: 'POST', body: fd });
          }
          toast(bi(`${num(r.tablesImported || 0)} तालिका र ${num(r.totalRows || 0)} पङ्क्ति आयात भयो।`, `Imported ${r.tablesImported || 0} tables (${r.totalRows || 0} rows).`), 'success');
          state.lppSchema = [];
          state.lppTableState = {};
          await loadLppSubtab('hub');
        } catch (err) {
          const tableNote = lastSyncTable ? `[${lastSyncTable}] ` : '';
          setSyncProgress({
            error: true,
            percent: 100,
            message: `${tableNote}${err && err.message ? err.message : 'Import failed.'}`
          });
          await handleAdminError(err);
        } finally {
          importBtn.disabled = false;
        }
      };
    }

    const expFileBtn = document.getElementById('btn-lpp-export-file');
    if (expFileBtn) {
      expFileBtn.onclick = async () => {
        expFileBtn.disabled = true;
        try {
          if (window.LppClient && window.LppClient.downloadLppBinary) {
            await window.LppClient.downloadLppBinary(setSyncProgress);
            toast(bi('baireni-project.lpp डाउनलोड भयो।', 'Downloaded baireni-project.lpp.'), 'success');
          } else {
            window.location.href = '/api/lpp/export-lpp';
          }
        } catch (err) {
          setSyncProgress(null);
          await handleAdminError(err);
        } finally {
          expFileBtn.disabled = false;
        }
      };
    }

    const expJsonBtn = document.getElementById('btn-lpp-export-json');
    if (expJsonBtn) {
      expJsonBtn.onclick = async () => {
        expJsonBtn.disabled = true;
        try {
          const data = await window.API.request('/api/lpp/export-json');
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `baireni-lpp-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          toast(bi('JSON निर्यात भयो।', 'JSON bundle downloaded.'), 'success');
        } catch (err) { await handleAdminError(err); }
        finally { expJsonBtn.disabled = false; }
      };
    }

    const impJsonBtn = document.getElementById('btn-lpp-import-json');
    if (impJsonBtn) {
      impJsonBtn.onclick = async () => {
        const inp = document.getElementById('lpp-import-json-file');
        const file = inp && inp.files && inp.files[0];
        if (!file) { toast(bi('कृपया JSON फाइल छान्नुहोस्।', 'Select a JSON file first.'), 'error'); return; }
        if (!confirm(bi('JSON बन्डल आयात गर्ने?', 'Import this JSON bundle into the .lpp store?'))) return;
        impJsonBtn.disabled = true;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          await window.API.request('/api/lpp/import-json', { method: 'POST', body: parsed });
          toast(bi('JSON सफलतापूर्वक सिङ्क गरियो।', 'JSON bundle imported successfully.'), 'success');
          await loadLppSubtab('hub');
        } catch (err) { await handleAdminError(err); }
        finally { impJsonBtn.disabled = false; }
      };
    }
  }

  function renderLppGroupedTables(box, groupKey, items) {
    const active = state.lppSubTable[groupKey] || items[0].name;
    state.lppSubTable[groupKey] = active;
    box.innerHTML = `
      <div class="lpp-sub-pills">
        ${items.map(it => {
          const meta = getLppTableMeta(it.name);
          return `<button type="button" class="lpp-sub-pill ${it.name === active ? 'active' : ''}" data-lpp-sub="${esc(it.name)}">${esc(it.label)} ${meta ? `(${esc(num(meta.rowCount || 0))})` : ''}</button>`;
        }).join('')}
      </div>
      <div id="lpp-grouped-table-panel"><div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div></div>`;

    box.querySelectorAll('[data-lpp-sub]').forEach(btn => {
      btn.onclick = () => {
        state.lppSubTable[groupKey] = btn.dataset.lppSub;
        renderLppGroupedTables(box, groupKey, items);
      };
    });

    const panel = document.getElementById('lpp-grouped-table-panel');
    const summaryAreaCols = active === 'tblParcelContributionSummaries'
      ? ['OriginalAreaSqm', 'EffectiveAreaSqm', 'NetReturnableAreaSqm', 'ReplottedAreaAssignedSqm']
      : (active === 'tblReplottedParcels' ? ['PlotAreaSqm'] : (active === 'tblBuildingInventories' ? ['PlinthAreaSqm'] : []));
    renderLppTablePanel(panel, active, { areaColumns: summaryAreaCols });
  }

  function getLppTableUiState(tableName) {
    if (!state.lppTableState[tableName]) {
      const isOwners = tableName === 'tblLandOwners';
      state.lppTableState[tableName] = {
        q: state.lppSearchQ[tableName] || '',
        limit: 50,
        offset: 0,
        sortBy: 'Id',
        sortDir: 'asc',
        filters: isOwners ? { IdentificationMethod: '__not_anonymous' } : {},
        ownersPreset: isOwners ? 'named' : ''
      };
    }
    return state.lppTableState[tableName];
  }

  async function renderLppTablePanel(container, tableName, opts = {}) {
    if (!container) return;
    const ui = getLppTableUiState(tableName);
    const meta = getLppTableMeta(tableName);
    const pkCol = getPkColumn(meta);
    if (!ui.sortBy) ui.sortBy = pkCol;

    const params = new URLSearchParams({
      limit: String(ui.limit),
      offset: String(ui.offset),
      sortBy: ui.sortBy,
      sortDir: ui.sortDir
    });
    if (ui.q) params.set('q', ui.q);
    const activeFilters = {};
    Object.entries(ui.filters || {}).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) activeFilters[k] = v;
    });
    if (Object.keys(activeFilters).length) {
      params.set('filters', JSON.stringify(activeFilters));
    }

    const res = await window.API.request(`/api/lpp/table/${encodeURIComponent(tableName)}?${params.toString()}`);
    const rows = Array.isArray(res.rows) ? res.rows : [];
    const total = Number(res.total != null ? res.total : rows.length);
    const limit = Number(res.limit || ui.limit || 50);
    const offset = Number(res.offset != null ? res.offset : ui.offset || 0);
    const filterOptions = res.filterOptions && typeof res.filterOptions === 'object' ? res.filterOptions : {};

    const allCols = Array.isArray(res.columns) && res.columns.length
      ? res.columns.map(c => (typeof c === 'string' ? c : c.name))
      : (meta ? meta.columns.map(c => c.name) : (rows[0] ? Object.keys(rows[0]) : []));
    const displayCols = Array.isArray(opts.columnsOverride) && opts.columnsOverride.length
      ? opts.columnsOverride.filter(c => allCols.includes(c))
      : allCols.slice(0, 9);
    const areaCols = new Set(opts.areaColumns || []);
    const canDel = isAdminOnly();
    state.lppTableCache[tableName] = rows;

    const startRec = total > 0 ? offset + 1 : 0;
    const endRec = Math.min(total, offset + rows.length);
    const currentPage = Math.floor(offset / limit) + 1;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const hasPrev = offset > 0;
    const hasNext = offset + limit < total;

    const paginationHtml = (pos) => `
      <div class="lpp-pagination-bar" data-pag-pos="${pos}">
        <span>${bi(
          `<strong>${esc(num(startRec))}–${esc(num(endRec))}</strong> / कुल <strong>${esc(num(total))}</strong> रेकर्ड`,
          `Showing <strong>${startRec.toLocaleString('en-IN')}–${endRec.toLocaleString('en-IN')}</strong> of <strong>${total.toLocaleString('en-IN')}</strong> records`
        )}</span>
        <div class="lpp-pagination-controls">
          <button type="button" class="p-btn p-btn-outline p-btn-sm" data-lpp-prev ${hasPrev ? '' : 'disabled'}><i class="fas fa-chevron-left"></i> ${bi('अघिल्लो', 'Prev')}</button>
          <span style="padding:0 6px; font-weight:600;">${bi(`पृष्ठ ${num(currentPage)} / ${num(totalPages)}`, `Page ${currentPage} of ${totalPages}`)}</span>
          <button type="button" class="p-btn p-btn-outline p-btn-sm" data-lpp-next ${hasNext ? '' : 'disabled'}>${bi('अर्को', 'Next')} <i class="fas fa-chevron-right"></i></button>
        </div>
      </div>`;

    const isOwners = tableName === 'tblLandOwners';
    const filterKeys = Object.keys(filterOptions).filter(col => Array.isArray(filterOptions[col]) && filterOptions[col].length > 0);
    const hasAnyFilter = !!(ui.q || Object.keys(activeFilters).length);

    container.innerHTML = `
      ${isOwners ? `
        <div class="lpp-sub-pills" style="margin-bottom:10px;">
          <button type="button" class="lpp-sub-pill ${ui.ownersPreset === 'named' ? 'active' : ''}" data-owner-preset="named"><i class="fas fa-user-check"></i> ${bi('नामधारी जग्गाधनी', 'Named Owners')}</button>
          <button type="button" class="lpp-sub-pill ${ui.ownersPreset === 'all' ? 'active' : ''}" data-owner-preset="all"><i class="fas fa-users"></i> ${bi('सबै (All)', 'All Owners')}</button>
          <button type="button" class="lpp-sub-pill ${ui.ownersPreset === 'anon' ? 'active' : ''}" data-owner-preset="anon"><i class="fas fa-user-secret"></i> ${bi('अज्ञात (Anonymous)', 'Anonymous')}</button>
        </div>` : ''}

      <div class="admin-toolbar" style="margin-bottom:10px;">
        <strong style="color:var(--p-primary-dark); font-size:0.88rem;"><code>${esc(tableName)}</code> <span class="p-text-muted">(${esc(num(total))})</span></strong>
        <div class="admin-search-wrap">
          <i class="fas fa-search"></i>
          <input type="text" class="p-input" id="lpp-q-${esc(tableName)}" value="${esc(ui.q)}" placeholder="${bi('खोज्नुहोस् (नाम, कित्ता, सिट, नेपाली/English अंक)...', 'Search (name, kitta, sheet, Nepali/ASCII digits)...')}" />
        </div>
        <button type="button" class="p-btn p-btn-outline p-btn-sm" id="lpp-search-go-${esc(tableName)}"><i class="fas fa-search"></i> ${bi('खोज', 'Search')}</button>
        ${hasAnyFilter ? `<button type="button" class="p-btn p-btn-outline p-btn-sm" id="lpp-clear-${esc(tableName)}"><i class="fas fa-filter-circle-xmark"></i> ${bi('फिल्टर हटाउनुहोस्', 'Clear')}</button>` : ''}
        <button type="button" class="p-btn p-btn-outline p-btn-sm" id="lpp-rf-${esc(tableName)}" title="${esc(at('btn_refresh'))}"><i class="fas fa-rotate"></i></button>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="lpp-add-${esc(tableName)}"><i class="fas fa-plus"></i> ${bi('नयाँ थप्नुहोस्', 'Add Row')}</button>
      </div>

      <div class="lpp-filter-bar">
        ${filterKeys.map(col => {
          const curVal = activeFilters[col] !== undefined ? String(activeFilters[col]) : '';
          const vals = filterOptions[col];
          return `
            <select class="p-select" data-lpp-filter-col="${esc(col)}" aria-label="${esc(col)}">
              <option value="">${esc(col)}: ${bi('सबै', 'All')}</option>
              <option value="__non_empty" ${curVal === '__non_empty' ? 'selected' : ''}>${bi('मान भएको', 'Has Value')}</option>
              <option value="__empty" ${curVal === '__empty' ? 'selected' : ''}>${bi('खाली', 'Empty')}</option>
              ${vals.map(v => `<option value="${esc(v)}" ${curVal === String(v) ? 'selected' : ''}>${esc(v)}</option>`).join('')}
            </select>`;
        }).join('')}
        <span class="lpp-filter-label" style="margin-left:auto;">${bi('क्रम:', 'Sort:')}</span>
        <select class="p-select" id="lpp-sort-${esc(tableName)}" style="min-width:125px;">
          ${allCols.map(c => `<option value="${esc(c)}" ${ui.sortBy === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <button type="button" class="p-btn p-btn-outline p-btn-sm lpp-sort-btn" id="lpp-sortdir-${esc(tableName)}" title="Toggle Asc/Desc">
          <i class="fas fa-arrow-${ui.sortDir === 'desc' ? 'down-wide-short' : 'up-short-wide'}"></i> ${ui.sortDir.toUpperCase()}
        </button>
        <select class="p-select" id="lpp-limit-${esc(tableName)}" style="min-width:92px;" aria-label="Rows per page">
          ${[25, 50, 100, 250].map(n => `<option value="${n}" ${limit === n ? 'selected' : ''}>${n} / ${bi('पृष्ठ', 'page')}</option>`).join('')}
        </select>
      </div>

      ${paginationHtml('top')}

      <div class="p-table-wrap p-mt-1 p-mb-1">
        <table class="p-table p-table-compact">
          <thead>
            <tr>
              ${displayCols.map(col => `<th>${esc(col)}</th>`).join('')}
              <th>${esc(at('col_actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(row => {
              const idVal = row[pkCol] ?? row.Id ?? row.id;
              return `
                <tr>
                  ${displayCols.map(col => {
                    const val = row[col];
                    if (val == null || val === '') return `<td><span class="p-text-muted">-</span></td>`;
                    if (areaCols.has(col)) {
                      const sqm = parseSqmSafe(val);
                      return `<td><strong>${esc(fmtSqm(sqm))} m²</strong><div class="p-text-muted p-text-sm">${esc(sqmToRapdSafe(sqm).en || '')}</div></td>`;
                    }
                    if (/CashCompensation/i.test(col)) return `<td><strong>${esc(fmtNpr(val))}</strong></td>`;
                    if (/Status$/i.test(col)) return `<td>${statusBadge(String(val).toLowerCase())}</td>`;
                    const str = String(val);
                    return `<td title="${esc(str)}">${esc(str.length > 48 ? str.slice(0, 48) + '…' : str)}</td>`;
                  }).join('')}
                  <td>
                    <div class="p-actions">
                      ${opts.withDossierBtn ? `<button type="button" class="p-btn p-btn-secondary p-btn-sm" data-lpp-dossier="${esc(idVal)}" title="${esc(at('btn_dossier'))}"><i class="fas fa-file-shield"></i></button>` : ''}
                      <button type="button" class="p-btn p-btn-outline p-btn-sm" data-lpp-edit="${esc(idVal)}" title="${esc(at('btn_edit'))}"><i class="fas fa-edit"></i></button>
                      ${canDel ? `<button type="button" class="p-btn p-btn-danger p-btn-sm" data-lpp-del="${esc(idVal)}" title="${esc(at('btn_delete'))}"><i class="fas fa-trash"></i></button>` : ''}
                    </div>
                  </td>
                </tr>`;
            }).join('') : `<tr><td colspan="${displayCols.length + 1}" class="p-empty">${bi('कुनै डेटा फेला परेन।', 'No matching rows found.')}${isOwners && ui.ownersPreset === 'named' ? ` <button type="button" class="p-btn p-btn-outline p-btn-sm p-mt-1" id="lpp-show-all-owners-fallback">${bi('सबै जग्गाधनी देखाउनुहोस्', 'Show All Owners')}</button>` : ''}</td></tr>`}
          </tbody>
        </table>
      </div>

      ${paginationHtml('bottom')}
      ${allCols.length > displayCols.length ? `<div class="p-text-muted p-text-sm p-mt-1">${bi('सबै स्तम्भहरू हेर्न वा सम्पादन गर्न "सम्पादन" बटन थिच्नुहोस्।', `Showing ${displayCols.length} of ${allCols.length} columns. Click Edit to view/update all columns.`)}</div>` : ''}`;

    const reload = () => renderLppTablePanel(container, tableName, opts);

    container.querySelectorAll('[data-owner-preset]').forEach(btn => {
      btn.onclick = () => {
        const preset = btn.dataset.ownerPreset;
        ui.ownersPreset = preset;
        ui.offset = 0;
        if (preset === 'named') ui.filters.IdentificationMethod = '__not_anonymous';
        else if (preset === 'anon') ui.filters.IdentificationMethod = '__anonymous';
        else delete ui.filters.IdentificationMethod;
        reload();
      };
    });
    const fbOwners = document.getElementById('lpp-show-all-owners-fallback');
    if (fbOwners) {
      fbOwners.onclick = () => {
        ui.ownersPreset = 'all';
        delete ui.filters.IdentificationMethod;
        ui.offset = 0;
        reload();
      };
    }

    const qInput = document.getElementById(`lpp-q-${tableName}`);
    const runSearch = () => {
      const nextQ = qInput ? qInput.value.trim() : '';
      ui.q = nextQ;
      state.lppSearchQ[tableName] = nextQ;
      ui.offset = 0;
      reload();
    };
    if (qInput) {
      qInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
    }
    const goBtn = document.getElementById(`lpp-search-go-${tableName}`);
    if (goBtn) goBtn.onclick = runSearch;

    const clearBtn = document.getElementById(`lpp-clear-${tableName}`);
    if (clearBtn) {
      clearBtn.onclick = () => {
        ui.q = '';
        state.lppSearchQ[tableName] = '';
        ui.filters = {};
        ui.ownersPreset = isOwners ? 'all' : '';
        ui.offset = 0;
        reload();
      };
    }

    container.querySelectorAll('[data-lpp-filter-col]').forEach(sel => {
      sel.onchange = () => {
        const col = sel.dataset.lppFilterCol;
        if (sel.value) ui.filters[col] = sel.value;
        else delete ui.filters[col];
        if (isOwners && col === 'IdentificationMethod') {
          ui.ownersPreset = sel.value === '__not_anonymous' ? 'named' : (sel.value === '__anonymous' ? 'anon' : 'all');
        }
        ui.offset = 0;
        reload();
      };
    });

    const sortSel = document.getElementById(`lpp-sort-${tableName}`);
    if (sortSel) sortSel.onchange = () => { ui.sortBy = sortSel.value; ui.offset = 0; reload(); };
    const sortDirBtn = document.getElementById(`lpp-sortdir-${tableName}`);
    if (sortDirBtn) sortDirBtn.onclick = () => { ui.sortDir = ui.sortDir === 'desc' ? 'asc' : 'desc'; ui.offset = 0; reload(); };
    const limitSel = document.getElementById(`lpp-limit-${tableName}`);
    if (limitSel) limitSel.onchange = () => { ui.limit = Number(limitSel.value) || 50; ui.offset = 0; reload(); };

    container.querySelectorAll('[data-lpp-prev]').forEach(btn => {
      btn.onclick = () => { ui.offset = Math.max(0, offset - limit); reload(); };
    });
    container.querySelectorAll('[data-lpp-next]').forEach(btn => {
      btn.onclick = () => { ui.offset = offset + limit; reload(); };
    });

    const rfBtn = document.getElementById(`lpp-rf-${tableName}`);
    if (rfBtn) rfBtn.onclick = reload;

    const addBtn = document.getElementById(`lpp-add-${tableName}`);
    if (addBtn) addBtn.onclick = () => openLppRowModal(tableName, null, reload);

    container.querySelectorAll('[data-lpp-edit]').forEach(btn => {
      btn.onclick = () => {
        const idVal = btn.dataset.lppEdit;
        const row = rows.find(r => String(r[pkCol] ?? r.Id ?? r.id) === String(idVal));
        if (row) openLppRowModal(tableName, row, reload);
      };
    });
    container.querySelectorAll('[data-lpp-del]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/lpp/table/${encodeURIComponent(tableName)}/${encodeURIComponent(btn.dataset.lppDel)}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await reload();
        } catch (err) { await handleAdminError(err); }
      };
    });
    container.querySelectorAll('[data-lpp-dossier]').forEach(btn => {
      btn.onclick = () => openOwnerDossierModal(btn.dataset.lppDossier);
    });
  }

  async function openLppRowModal(tableName, row = null, onSaved = null) {
    await ensureLppSchema();
    const meta = getLppTableMeta(tableName);
    const cols = meta ? meta.columns : [];
    const pkCol = getPkColumn(meta);
    const isEdit = !!row;
    const editableCols = cols.filter(c => {
      if (Number(c.pk) > 0 && !isEdit && /INT/i.test(c.type || '')) return false;
      if (/^(CreatedDate|LastModifiedDate|LastCalculatedDate|CalculatedDate)$/.test(c.name) && !isEdit) return false;
      return true;
    });

    const fkMap = {};
    (meta?.foreignKeys || []).forEach(fk => { fkMap[fk.from] = `${fk.table}.${fk.to}`; });

    const body = `
      <div class="p-form-grid">
        ${editableCols.map(c => {
          const val = isEdit ? (row[c.name] ?? '') : (c.dflt_value != null ? String(c.dflt_value).replace(/^'|'$/g, '') : '');
          const isPk = Number(c.pk) > 0;
          const isLong = /Notes|Description|Remarks|GeoJson|Address|Text|Clause/i.test(c.name);
          const isNum = /INT|REAL|NUM|DOUBLE|FLOAT/i.test(c.type || '');
          const isArea = /Sqm|Area/i.test(c.name) && isNum;
          const hint = fkMap[c.name] ? `FK → ${fkMap[c.name]}` : (c.type || '');
          if (isLong) {
            return `
              <div class="p-field p-field-full">
                <label class="p-label">${esc(c.name)} <span class="p-text-muted p-text-sm">(${esc(hint)})</span></label>
                <textarea class="p-textarea" style="min-height:64px;" data-lpp-field="${esc(c.name)}" data-lpp-type="${esc(c.type || 'TEXT')}">${esc(val)}</textarea>
              </div>`;
          }
          return `
            <div class="p-field">
              <label class="p-label">${esc(c.name)} ${c.notnull && !isPk ? '<span class="req">*</span>' : ''} <span class="p-text-muted p-text-sm">(${esc(hint)})</span></label>
              <input ${isNum ? 'type="number" step="any"' : 'type="text"'} class="p-input" data-lpp-field="${esc(c.name)}" data-lpp-type="${esc(c.type || 'TEXT')}" ${isPk ? 'readonly' : ''} value="${esc(val)}" />
              ${isArea ? `<div class="p-text-muted p-text-sm" data-lpp-area-hint="${esc(c.name)}"></div>` : ''}
            </div>`;
        }).join('')}
      </div>`;

    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-lpp-row"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(`${isEdit ? bi('सम्पादन', 'Edit') : bi('नयाँ', 'Add')} · ${tableName}${isEdit ? ` #${row[pkCol]}` : ''}`, body, footer, 'p-modal-lg');

    document.querySelectorAll('[data-lpp-area-hint]').forEach(hint => {
      const colName = hint.dataset.lppAreaHint;
      const inp = document.querySelector(`[data-lpp-field="${colName}"]`);
      if (!inp) return;
      const upd = () => {
        const sqm = parseSqmSafe(inp.value);
        hint.textContent = sqm > 0 ? `RAPD: ${sqmToRapdSafe(sqm).en || '-'} | BKD: ${sqmToBkdSafe(sqm).en || '-'}` : '';
      };
      upd();
      inp.addEventListener('input', upd);
    });

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-lpp-row').onclick = async () => {
      const payload = {};
      document.querySelectorAll('[data-lpp-field]').forEach(el => {
        if (el.readOnly) return;
        const name = el.dataset.lppField;
        const type = el.dataset.lppType || '';
        const raw = el.value;
        if (raw === '' && !isEdit) return;
        if (/INT|REAL|NUM|DOUBLE|FLOAT/i.test(type)) {
          payload[name] = raw === '' ? null : Number(raw);
        } else {
          payload[name] = raw;
        }
      });
      const btn = document.getElementById('modal-save-lpp-row');
      btn.disabled = true;
      try {
        const url = isEdit
          ? `/api/lpp/table/${encodeURIComponent(tableName)}/${encodeURIComponent(row[pkCol] ?? row.Id ?? row.id)}`
          : `/api/lpp/table/${encodeURIComponent(tableName)}`;
        await window.API.request(url, { method: isEdit ? 'PUT' : 'POST', body: payload });
        closeModal();
        toast(at('saved_ok'), 'success');
        if (typeof onSaved === 'function') await onSaved();
      } catch (err) { await handleAdminError(err); }
      finally { btn.disabled = false; }
    };
  }

  async function renderLppSchemaBrowser(box) {
    const tables = state.lppSchema || [];
    if (!tables.length) {
      box.innerHTML = `<div class="p-empty">${bi('कुनै tbl* तालिका फेला परेन।', 'No tbl* tables found in .lpp schema.')}</div>`;
      return;
    }
    if (!state.lppSelectedTable || !tables.some(t => t.name === state.lppSelectedTable)) {
      state.lppSelectedTable = tables[0].name;
    }
    const selMeta = getLppTableMeta(state.lppSelectedTable) || tables[0];

    box.innerHTML = `
      <div class="lpp-schema-layout">
        <div class="lpp-table-list">
          ${tables.map(t => `
            <button type="button" class="lpp-table-item ${t.name === selMeta.name ? 'active' : ''}" data-schema-tbl="${esc(t.name)}">
              <code>${esc(t.name)}</code>
              <span class="p-badge p-badge-neutral">${esc(num(t.rowCount || 0))}</span>
            </button>`).join('')}
        </div>
        <div>
          <div class="lpp-schema-meta">
            <div class="p-between p-mb-1">
              <strong><i class="fas fa-table"></i> <code>${esc(selMeta.name)}</code></strong>
              <span class="p-text-muted p-text-sm">${esc(num((selMeta.columns || []).length))} columns · ${esc(num(selMeta.rowCount || 0))} rows</span>
            </div>
            <div class="lpp-col-chips" style="margin-bottom:8px;">
              ${(selMeta.columns || []).map(c => `<span class="lpp-fk-pill">${c.pk ? '<i class="fas fa-key"></i>' : ''} ${esc(c.name)} <span style="opacity:0.7;">${esc(c.type || '')}</span></span>`).join('')}
            </div>
            ${(selMeta.foreignKeys || []).length ? `
              <div class="p-text-sm"><strong>${bi('Foreign Keys:', 'Foreign Keys:')}</strong>
                ${selMeta.foreignKeys.map(fk => `<span class="lpp-fk-pill" style="background:#fffbeb; border-color:#f6dc8d;">${esc(fk.from)} → ${esc(fk.table)}.${esc(fk.to)}</span>`).join(' ')}
              </div>` : ''}
          </div>
          <div id="lpp-schema-data-panel"><div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div></div>
        </div>
      </div>`;

    box.querySelectorAll('[data-schema-tbl]').forEach(btn => {
      btn.onclick = () => {
        state.lppSelectedTable = btn.dataset.schemaTbl;
        renderLppSchemaBrowser(box);
      };
    });
    await renderLppTablePanel(document.getElementById('lpp-schema-data-panel'), selMeta.name);
  }

  async function openOwnerDossierModal(ownerId) {
    openModal(bi('जग्गाधनी पारदर्शी विवरण लोड हुँदैछ...', 'Loading Owner Transparency Dossier...'), `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`, '', 'p-modal-xl');
    try {
      const res = await window.API.request(`/api/lpp/owners/${encodeURIComponent(ownerId)}/dossier`);
      const o = res.owner || {};
      const malpot = res.malpotReferences || [];
      const bParcels = res.baselineParcels || [];
      const rParcels = res.replottedParcels || [];
      const buildings = res.buildings || [];

      const body = `
        <div class="lpp-dossier-hero">
          <h4><i class="fas fa-user-check"></i> ${esc(o.FullNameNe || '')} ${o.FullName ? `(${esc(o.FullName)})` : ''}</h4>
          <div class="meta">
            ${o.FatherOrSpouseName ? `<span><i class="fas fa-users"></i> ${esc(o.FatherOrSpouseName)}</span>` : ''}
            ${o.CitizenshipNumber ? `<span><i class="fas fa-id-card"></i> ${esc(o.CitizenshipNumber)} ${o.CitizenshipIssueDistrict ? `(${esc(o.CitizenshipIssueDistrict)})` : ''}</span>` : ''}
            ${o.ContactNumber ? `<span><i class="fas fa-phone"></i> ${esc(o.ContactNumber)}</span>` : ''}
            ${o.PermanentAddress ? `<span><i class="fas fa-location-dot"></i> ${esc(o.PermanentAddress)}</span>` : ''}
          </div>
        </div>

        <div class="lpp-dossier-section">
          <h5><i class="fas fa-book-bookmark"></i> ${bi('मालपोत मोठ / पाना सन्दर्भ', 'Malpot Moth / Paana References')} (${malpot.length})</h5>
          ${malpot.length ? malpot.map(m => `<span class="lpp-fk-pill" style="margin-right:6px;">Moth: <strong>${esc(m.MothNo || '-')}</strong> · Paana: <strong>${esc(m.PaanaNo || '-')}</strong></span>`).join('') : `<span class="p-text-muted p-text-sm">-</span>`}
        </div>

        ${bParcels.map(bp => {
          const sum = bp.summary || {};
          const contribs = bp.contributions || [];
          const fronts = bp.frontages || [];
          const maps = bp.replottedMappings || [];
          const coOwners = bp.coOwners || [];
          return `
            <div class="lpp-dossier-section">
              <h5><i class="fas fa-draw-polygon"></i> ${bi('साविक कित्ता नं.', 'Baseline Kitta')} #${esc(bp.ParcelNo || bp.Id)} · ${bi('सिट', 'Sheet')}: ${esc(bp.MapSheetNo || '-')} · ${bi('वडा', 'Ward')}: ${esc(bp.WardNo || '-')} <span class="p-badge p-badge-neutral">${esc(bp.LandOwnershipType || '')}</span></h5>
              <div class="lpp-dossier-metrics">
                <div class="lpp-metric-tile"><div class="m-lbl">${bi('साविक क्षेत्रफल', 'Original Area')}</div><div class="m-val">${esc(fmtSqm(sum.OriginalAreaSqm ?? bp.OriginalAreaSqm))} m²</div><div class="p-text-muted p-text-sm">${esc(sqmToRapdSafe(sum.OriginalAreaSqm ?? bp.OriginalAreaSqm).en || '-')}</div></div>
                <div class="lpp-metric-tile"><div class="m-lbl">${bi('प्रभावी क्षेत्रफल', 'Effective Area')}</div><div class="m-val">${esc(fmtSqm(sum.EffectiveAreaSqm ?? bp.EffectiveAreaSqm))} m²</div></div>
                <div class="lpp-metric-tile is-gold"><div class="m-lbl">${bi('कुल योगदान', 'Total Contribution')}</div><div class="m-val">${esc(fmtSqm(sum.TotalContributionSqm || 0))} m² (${esc(Number(sum.TotalContributionPercent || 0).toFixed(2))}%)</div></div>
                <div class="lpp-metric-tile is-green"><div class="m-lbl">${bi('खुद फिर्ता क्षेत्रफल', 'Net Returnable')}</div><div class="m-val">${esc(fmtSqm(sum.NetReturnableAreaSqm || 0))} m²</div></div>
                <div class="lpp-metric-tile"><div class="m-lbl">${bi('नयाँ प्राप्त क्षेत्रफल', 'Assigned Replotted')}</div><div class="m-val">${esc(fmtSqm(sum.ReplottedAreaAssignedSqm || 0))} m²</div></div>
                <div class="lpp-metric-tile is-gold"><div class="m-lbl">${bi('नगद क्षतिपूर्ति', 'Cash Compensation')}</div><div class="m-val">${esc(fmtNpr(sum.CashCompensationAmount || 0))}</div></div>
              </div>
              ${coOwners.length ? `<div class="p-text-sm p-mb-1"><strong>${bi('सह-धनीहरू:', 'Co-Owners:')}</strong> ${coOwners.map(co => `${esc(co.FullName || co.LandOwnerId)} (${esc(co.OwnershipSharePercent)}%)`).join(', ')}</div>` : ''}
              ${fronts.length ? `<div class="p-text-sm p-mb-1"><strong>${bi('सडक फ्रन्टेज:', 'Road Frontages:')}</strong> ${fronts.map(fr => `${esc(fr.RoadName || 'Road')} ${esc(fr.RoadWidth || '')}m (${esc(fr.FacingDirection || '-')}, ${esc(fr.FrontageLength || '-')}m)`).join(' · ')}</div>` : ''}
              ${contribs.length ? `
                <div class="p-table-wrap p-mt-1">
                  <table class="p-table p-table-compact">
                    <thead><tr><th>${bi('योगदान वर्ग', 'Category')}</th><th>${bi('प्रकार', 'Type')}</th><th>Rate</th><th>Applicable m²</th><th>Amount m²</th></tr></thead>
                    <tbody>${contribs.map(ct => `
                      <tr>
                        <td>${esc(lang() === 'ne' ? (ct.CategoryNameNe || ct.CategoryName) : (ct.CategoryName || ct.CategoryNameNe))}</td>
                        <td>${esc(ct.ContributionType || '-')} ${ct.IsDeduction ? '<span class="p-badge p-badge-gold">Deduct</span>' : ''}</td>
                        <td>${esc(ct.RateApplied ?? '-')}</td>
                        <td>${esc(fmtSqm(ct.ApplicableAreaSqm))}</td>
                        <td><strong>${esc(fmtSqm(ct.ContributionAmountSqm))}</strong></td>
                      </tr>`).join('')}
                    </tbody>
                  </table>
                </div>` : ''}
              ${maps.length ? `<div class="p-text-sm p-mt-1"><strong>${bi('लिङ्क गरिएका नयाँ प्लट:', 'Mapped Replotted Plots:')}</strong> ${maps.map(mp => `<span class="lpp-fk-pill">${esc(mp.SystemGeneratedNumber || mp.DerivedNumber || mp.ReplottedParcelId)} · ${esc(fmtSqm(mp.ContributedAreaSqm))} m²</span>`).join(' ')}</div>` : ''}
            </div>`;
        }).join('') || `<div class="lpp-dossier-section"><span class="p-text-muted">${bi('कुनै साविक कित्ता लिङ्क छैन।', 'No baseline parcels linked.')}</span></div>`}

        <div class="lpp-dossier-section">
          <h5><i class="fas fa-border-all"></i> ${bi('प्राप्त पुनःप्लटिङ प्लटहरू', 'Assigned Replotted Parcels')} (${rParcels.length})</h5>
          ${rParcels.length ? `
            <div class="p-table-wrap">
              <table class="p-table p-table-compact">
                <thead><tr><th>Plot No.</th><th>Block</th><th>Type</th><th>Area (Sq.m. / RAPD)</th><th>Lalpurja</th></tr></thead>
                <tbody>${rParcels.map(rp => `
                  <tr>
                    <td><strong>${esc(rp.SystemGeneratedNumber || rp.DerivedNumber || rp.Id)}</strong></td>
                    <td>${esc(rp.BlockName || rp.BlockCode || rp.BlockId || '-')}</td>
                    <td>${esc(rp.PlotTypeName || rp.TypeCode || rp.PlotTypeId || '-')}</td>
                    <td>${esc(fmtSqm(rp.PlotAreaSqm))} m² (${esc(sqmToRapdSafe(rp.PlotAreaSqm).en || '-')})</td>
                    <td>${statusBadge(String(rp.LalpurjaStatus || 'pending').toLowerCase())} ${rp.LalpurjaNo ? `#${esc(rp.LalpurjaNo)}` : ''}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>` : `<span class="p-text-muted p-text-sm">${bi('कुनै नयाँ प्लट छैन।', 'No replotted parcels linked.')}</span>`}
        </div>

        ${buildings.length ? `
          <div class="lpp-dossier-section">
            <h5><i class="fas fa-building"></i> ${bi('भवन तथा संरचना विवरण', 'Building Inventory')} (${buildings.length})</h5>
            ${buildings.map(b => `<div class="p-text-sm" style="padding:4px 0;"><strong>${esc(b.BuildingName || b.BuildingCode)}</strong> · ${esc(b.BuildingUse || '-')} · ${esc(b.ConstructionType || '-')} · ${esc(b.StoreyCount || '-')} storey · ${esc(fmtSqm(b.PlinthAreaSqm))} m²</div>`).join('')}
          </div>` : ''}`;

      const footer = `
        <button type="button" class="p-btn p-btn-outline" onclick="window.print()"><i class="fas fa-print"></i> ${bi('प्रिन्ट', 'Print')}</button>
        <button type="button" class="p-btn p-btn-primary" id="modal-cancel-btn">${bi('बन्द गर्नुहोस्', 'Close')}</button>`;
      openModal(`${bi('जग्गाधनी पारदर्शी विवरण', 'Owner Transparency Dossier')} #${ownerId}`, body, footer, 'p-modal-xl');
      document.getElementById('modal-cancel-btn').onclick = closeModal;
    } catch (err) {
      closeModal();
      await handleAdminError(err);
    }
  }

  /* ==================== 2. PROJECT PROFILE ==================== */
  async function loadProfile() {
    const box = document.getElementById('profile-form-container');
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;
    const res = await window.API.request('/api/admin/project-profile');
    state.profile = res.profile || {};
    renderProfileForm(box);
  }

  function renderProfileForm(box) {
    const p = state.profile || {};
    const inp = (id, label, val, opts = {}) => `
      <div class="p-field ${opts.full ? 'p-field-full' : ''}">
        <label class="p-label" for="pf-${id}">${esc(label)}</label>
        <input type="${opts.type || 'text'}" ${opts.step ? `step="${opts.step}"` : ''} class="p-input" id="pf-${id}" value="${esc(val ?? '')}" placeholder="${esc(opts.placeholder || '')}" />
      </div>`;

    box.innerHTML = `
      <form id="project-profile-form">
        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-id-card"></i> ${bi('आयोजना पहिचान तथा स्थान', 'Project Identity & Location')}</h4>
          <div class="p-form-grid">
            ${inp('project_name_ne', 'आयोजनाको नाम (नेपाली)', p.project_name_ne)}
            ${inp('project_name_en', 'Project Name (English)', p.project_name_en)}
            ${inp('phase_ne', 'चरण (नेपाली)', p.phase_ne)}
            ${inp('phase_en', 'Phase (English)', p.phase_en)}
            ${inp('province_ne', 'प्रदेश (नेपाली)', p.province_ne)}
            ${inp('province_en', 'Province (English)', p.province_en)}
            ${inp('district_ne', 'जिल्ला (नेपाली)', p.district_ne)}
            ${inp('district_en', 'District (English)', p.district_en)}
            ${inp('municipality_ne', 'नगरपालिका (नेपाली)', p.municipality_ne)}
            ${inp('municipality_en', 'Municipality (English)', p.municipality_en)}
            ${inp('ward_no', 'वडा नं. / Ward No.', p.ward_no)}
            <div></div>
            ${inp('location_ne', 'स्थान (नेपाली)', p.location_ne)}
            ${inp('location_en', 'Location (English)', p.location_en)}
            ${inp('project_status_ne', 'आयोजना अवस्था (नेपाली)', p.project_status_ne)}
            ${inp('project_status_en', 'Project Status (English)', p.project_status_en)}
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-scale-balanced"></i> ${bi('कानुनी आधार तथा राजपत्र विवरण', 'Legal Basis & Gazette Details')}</h4>
          <div class="p-form-grid">
            ${inp('legal_basis_ne', 'कानुनी आधार (नेपाली)', p.legal_basis_ne)}
            ${inp('legal_basis_en', 'Legal Basis (English)', p.legal_basis_en)}
            ${inp('gazette_ref', 'राजपत्र सन्दर्भ / Gazette Ref', p.gazette_ref)}
            ${inp('gazette_date_bs', 'राजपत्र मिति (BS)', p.gazette_date_bs, { placeholder: '२०७८/०५/१४' })}
            ${inp('gazette_date_ad', 'Gazette Date (AD)', p.gazette_date_ad, { type: 'date' })}
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-ruler-combined"></i> ${bi('कुल क्षेत्रफल तथा इकाई रूपान्तरण', 'Total Area & Live Unit Converters')}</h4>
          <div class="p-form-grid-3">
            ${inp('total_area_sqm', 'कुल क्षेत्रफल (Sq.m.)', p.total_area_sqm, { type: 'number', step: 'any' })}
            ${inp('total_area_rapd_ne', 'रोपनी-आना-पैसा-दाम (NE)', p.total_area_rapd_ne, { placeholder: '२६२-९-०-४' })}
            ${inp('total_area_rapd_en', 'RAPD (EN)', p.total_area_rapd_en, { placeholder: '262-9-0-4' })}
            ${inp('total_area_bkd_ne', 'बिघा-कट्ठा-धुर (NE)', p.total_area_bkd_ne)}
            ${inp('total_area_bkd_en', 'BKD (EN)', p.total_area_bkd_en)}
          </div>
          <div class="admin-converter-bar">
            <i class="fas fa-calculator"></i>
            <strong>${bi('तत्काल रूपान्तरण:', 'Quick Convert:')}</strong>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" id="pf-conv-sqm">Sq.m. → RAPD / BKD</button>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" id="pf-conv-rapd">RAPD → Sq.m. / BKD</button>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" id="pf-conv-bkd">BKD → Sq.m. / RAPD</button>
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-chart-pie"></i> ${bi('प्रमुख संख्या तथा योगदान औसत', 'Parcels, Families & Average Deduction')}</h4>
          <div class="p-form-grid-3">
            ${inp('original_parcels', 'साविक कित्ता संख्या', p.original_parcels, { type: 'number' })}
            ${inp('developed_plots', 'विकसित प्लट संख्या', p.developed_plots, { type: 'number' })}
            ${inp('beneficiary_families', 'लाभान्वित परिवार', p.beneficiary_families, { type: 'number' })}
            ${inp('sales_plots_count', 'बिक्री प्लट संख्या', p.sales_plots_count, { type: 'number' })}
            ${inp('avg_deduction_pct', 'औसत योगदान / कटौती (%)', p.avg_deduction_pct, { type: 'number', step: '0.01' })}
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-coins"></i> ${bi('कुल लागत तथा लगानी अनुपात', 'Cost & Funding Ratios')}</h4>
          <div class="p-form-grid-3">
            ${inp('total_cost_npr', 'कुल लागत (NPR)', p.total_cost_npr, { type: 'number', step: 'any' })}
            ${inp('municipal_seed_pct', 'नगरपालिका बीउ पूँजी (%)', p.municipal_seed_pct, { type: 'number', step: '0.01' })}
            ${inp('tdf_loan_pct', 'TDF ऋण (%)', p.tdf_loan_pct, { type: 'number', step: '0.01' })}
            ${inp('federal_grant_npr', 'संघीय अनुदान (NPR)', p.federal_grant_npr, { type: 'number', step: 'any' })}
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-compass"></i> ${bi('चार किल्ला (Four Boundaries)', 'Four Boundaries')}</h4>
          <div class="p-form-grid">
            ${inp('boundary_east_ne', 'पूर्व (नेपाली)', p.boundary_east_ne)}
            ${inp('boundary_east_en', 'East (English)', p.boundary_east_en)}
            ${inp('boundary_west_ne', 'पश्चिम (नेपाली)', p.boundary_west_ne)}
            ${inp('boundary_west_en', 'West (English)', p.boundary_west_en)}
            ${inp('boundary_north_ne', 'उत्तर (नेपाली)', p.boundary_north_ne)}
            ${inp('boundary_north_en', 'North (English)', p.boundary_north_en)}
            ${inp('boundary_south_ne', 'दक्षिण (नेपाली)', p.boundary_south_ne)}
            ${inp('boundary_south_en', 'South (English)', p.boundary_south_en)}
          </div>
        </div>

        <div class="admin-form-section">
          <h4 class="admin-form-section-title"><i class="fas fa-location-dot"></i> ${bi('GPS तथा गुगल म्याप', 'GPS Coordinates & Google Maps')}</h4>
          <div class="p-form-grid-3">
            ${inp('gps_lat', 'Latitude', p.gps_lat, { placeholder: '27.997278' })}
            ${inp('gps_lng', 'Longitude', p.gps_lng, { placeholder: '84.253944' })}
            ${inp('google_maps_url', 'Google Maps URL', p.google_maps_url, { type: 'url' })}
          </div>
          ${p.google_maps_url ? `<a href="${esc(p.google_maps_url)}" target="_blank" rel="noopener" class="p-btn p-btn-outline p-btn-sm p-mt-1"><i class="fas fa-external-link-alt"></i> ${bi('म्याप खोल्नुहोस्', 'Open Maps Link')}</a>` : ''}
        </div>

        <div class="p-flex" style="justify-content:flex-end;">
          <button type="submit" class="p-btn p-btn-primary" id="btn-save-profile-bottom">
            <i class="fas fa-save"></i> ${esc(at('btn_save'))}
          </button>
        </div>
      </form>`;

    const gv = id => document.getElementById(`pf-${id}`)?.value.trim() || '';
    const sv = (id, v) => { const el = document.getElementById(`pf-${id}`); if (el) el.value = v; };

    document.getElementById('pf-conv-sqm').onclick = () => {
      const sqm = parseSqmSafe(gv('total_area_sqm'));
      if (!sqm) { toast(bi('वैध Sq.m. मान राख्नुहोस्।', 'Enter a valid Sq.m. value.'), 'error'); return; }
      const r = sqmToRapdSafe(sqm);
      const b = sqmToBkdSafe(sqm);
      sv('total_area_rapd_ne', r.ne || '');
      sv('total_area_rapd_en', r.en || '');
      sv('total_area_bkd_ne', b.ne || '');
      sv('total_area_bkd_en', b.en || '');
      toast(bi('क्षेत्रफल रूपान्तरण भयो।', 'Area converted.'), 'success');
    };
    document.getElementById('pf-conv-rapd').onclick = () => {
      const raw = gv('total_area_rapd_en') || gv('total_area_rapd_ne');
      const sqm = rapdToSqmSafe(raw);
      if (!sqm) { toast(bi('वैध RAPD मान (जस्तै 262-9-0-4) राख्नुहोस्।', 'Enter a valid RAPD string (e.g. 262-9-0-4).'), 'error'); return; }
      const r = sqmToRapdSafe(sqm);
      const b = sqmToBkdSafe(sqm);
      sv('total_area_sqm', sqm.toFixed(2));
      sv('total_area_rapd_ne', r.ne || '');
      sv('total_area_rapd_en', r.en || '');
      sv('total_area_bkd_ne', b.ne || '');
      sv('total_area_bkd_en', b.en || '');
      toast(bi('क्षेत्रफल रूपान्तरण भयो।', 'Area converted.'), 'success');
    };
    document.getElementById('pf-conv-bkd').onclick = () => {
      const raw = gv('total_area_bkd_en') || gv('total_area_bkd_ne');
      const sqm = bkdToSqmSafe(raw);
      if (!sqm) { toast(bi('वैध BKD मान (जस्तै 19-14-12.5) राख्नुहोस्।', 'Enter a valid BKD string (e.g. 19-14-12.5).'), 'error'); return; }
      const r = sqmToRapdSafe(sqm);
      const b = sqmToBkdSafe(sqm);
      sv('total_area_sqm', sqm.toFixed(2));
      sv('total_area_rapd_ne', r.ne || '');
      sv('total_area_rapd_en', r.en || '');
      sv('total_area_bkd_ne', b.ne || '');
      sv('total_area_bkd_en', b.en || '');
      toast(bi('क्षेत्रफल रूपान्तरण भयो।', 'Area converted.'), 'success');
    };

    const saveProfile = async () => {
      const payload = {
        project_name_ne: gv('project_name_ne'), project_name_en: gv('project_name_en'),
        phase_ne: gv('phase_ne'), phase_en: gv('phase_en'),
        province_ne: gv('province_ne'), province_en: gv('province_en'),
        district_ne: gv('district_ne'), district_en: gv('district_en'),
        municipality_ne: gv('municipality_ne'), municipality_en: gv('municipality_en'),
        ward_no: gv('ward_no'),
        location_ne: gv('location_ne'), location_en: gv('location_en'),
        project_status_ne: gv('project_status_ne'), project_status_en: gv('project_status_en'),
        legal_basis_ne: gv('legal_basis_ne'), legal_basis_en: gv('legal_basis_en'),
        gazette_ref: gv('gazette_ref'), gazette_date_bs: gv('gazette_date_bs'), gazette_date_ad: gv('gazette_date_ad'),
        total_area_sqm: Number(gv('total_area_sqm') || 0),
        total_area_rapd_ne: gv('total_area_rapd_ne'), total_area_rapd_en: gv('total_area_rapd_en'),
        total_area_bkd_ne: gv('total_area_bkd_ne'), total_area_bkd_en: gv('total_area_bkd_en'),
        original_parcels: Number(gv('original_parcels') || 0),
        developed_plots: Number(gv('developed_plots') || 0),
        beneficiary_families: Number(gv('beneficiary_families') || 0),
        sales_plots_count: Number(gv('sales_plots_count') || 0),
        avg_deduction_pct: Number(gv('avg_deduction_pct') || 0),
        total_cost_npr: Number(gv('total_cost_npr') || 0),
        municipal_seed_pct: Number(gv('municipal_seed_pct') || 0),
        tdf_loan_pct: Number(gv('tdf_loan_pct') || 0),
        federal_grant_npr: Number(gv('federal_grant_npr') || 0),
        boundary_east_ne: gv('boundary_east_ne'), boundary_east_en: gv('boundary_east_en'),
        boundary_west_ne: gv('boundary_west_ne'), boundary_west_en: gv('boundary_west_en'),
        boundary_north_ne: gv('boundary_north_ne'), boundary_north_en: gv('boundary_north_en'),
        boundary_south_ne: gv('boundary_south_ne'), boundary_south_en: gv('boundary_south_en'),
        gps_lat: gv('gps_lat'), gps_lng: gv('gps_lng'), google_maps_url: gv('google_maps_url')
      };
      try {
        const res = await window.API.request('/api/admin/project-profile', { method: 'PUT', body: payload });
        state.profile = res.profile || payload;
        toast(at('saved_ok'), 'success');
      } catch (err) { await handleAdminError(err); }
    };

    document.getElementById('project-profile-form').onsubmit = (e) => { e.preventDefault(); saveProfile(); };
    const topBtn = document.getElementById('btn-save-profile-top');
    if (topBtn) topBtn.onclick = saveProfile;
  }

  /* ==================== 3. PARCELS / LONG SHEET ==================== */
  async function loadParcels() {
    const params = new URLSearchParams();
    const q = document.getElementById('parcel-filter-q')?.value.trim();
    const ward = document.getElementById('parcel-filter-ward')?.value.trim();
    const status = document.getElementById('parcel-filter-status')?.value;
    const landType = document.getElementById('parcel-filter-type')?.value;
    if (q) params.set('q', q);
    if (ward) params.set('ward', ward);
    if (status) params.set('status', status);
    if (landType) params.set('land_type', landType);
    const qs = params.toString();
    const res = await window.API.request(`/api/admin/parcels${qs ? `?${qs}` : ''}`);
    state.parcels = res.parcels || [];
    renderParcels();
  }

  function renderParcels() {
    const strip = document.getElementById('parcels-summary-strip');
    const tbody = document.getElementById('parcels-tbody');
    const totOrig = state.parcels.reduce((a, p) => a + parseSqmSafe(p.original_area_sqm), 0);
    const totRet = state.parcels.reduce((a, p) => a + parseSqmSafe(p.returned_area_sqm), 0);
    const issued = state.parcels.filter(p => p.lalpurja_status === 'lalpurja_issued').length;
    if (strip) {
      strip.innerHTML = `
        <span class="admin-summary-pill">${bi('जम्मा कित्ता', 'Parcels')}: <strong>${esc(num(state.parcels.length))}</strong></span>
        <span class="admin-summary-pill">${bi('साविक कुल', 'Total Original')}: <strong>${esc(fmtSqm(totOrig))} m²</strong> (${esc(sqmToRapdSafe(totOrig).en || '-')})</span>
        <span class="admin-summary-pill">${bi('फिर्ता कुल', 'Total Returned')}: <strong>${esc(fmtSqm(totRet))} m²</strong></span>
        <span class="admin-summary-pill">${bi('लालपुर्जा वितरित', 'Lalpurja Issued')}: <strong>${esc(num(issued))}</strong></span>
      `;
    }
    if (!state.parcels.length) {
      tbody.innerHTML = `<tr><td colspan="10" class="p-empty"><i class="far fa-map"></i><p>${bi('कुनै कित्ता फेला परेन।', 'No parcels found.')}</p></td></tr>`;
      return;
    }
    tbody.innerHTML = state.parcels.map(p => `
      <tr>
        <td>
          <strong>${esc(p.sabik_kitta_no || '-')}</strong>
          <div class="p-text-muted p-text-sm">${bi('वडा', 'W')}: ${esc(p.sabik_ward || '-')} | ${bi('सिट', 'Sheet')}: ${esc(p.map_sheet_no || '-')}</div>
        </td>
        <td>
          <strong>${esc(field(p, 'owner_name') || p.owner_name_ne || p.owner_name_en || '-')}</strong>
          <div class="p-text-muted p-text-sm">${esc(p.phone || '')}</div>
        </td>
        <td><span class="p-badge p-badge-neutral">${esc(at(`lt_${p.land_type || 'raikar'}`) || p.land_type)}</span></td>
        <td>
          <strong>${esc(fmtSqm(p.original_area_sqm))} m²</strong>
          <div class="p-text-muted p-text-sm">${esc(p.original_area_rapd || '')} ${p.original_area_bkd ? `· ${esc(p.original_area_bkd)}` : ''}</div>
        </td>
        <td><strong>${esc(p.deduction_pct ?? 0)}%</strong></td>
        <td>
          <strong>${esc(fmtSqm(p.returned_area_sqm))} m²</strong>
          <div class="p-text-muted p-text-sm">${esc(p.returned_area_rapd || '')} ${p.returned_area_bkd ? `· ${esc(p.returned_area_bkd)}` : ''}</div>
        </td>
        <td>
          ${esc(p.new_block_no ? `B-${p.new_block_no} / ` : '')}<strong>${esc(p.new_plot_no || '-')}</strong>
          <div class="p-text-muted p-text-sm">${p.new_kitta_no ? `${bi('कित्ता', 'Kitta')}: ${esc(p.new_kitta_no)}` : ''}${p.road_width_m ? ` · ${esc(p.road_width_m)}m` : ''}</div>
        </td>
        <td>
          ${statusBadge(p.lalpurja_status || 'pending')}
          ${p.lalpurja_no ? `<div class="p-text-muted p-text-sm">#${esc(p.lalpurja_no)}</div>` : ''}
        </td>
        <td>
          <label class="p-switch p-switch-sm" title="${bi('सार्वजनिक देखाउने/लुकाउने', 'Toggle public visibility')}">
            <input type="checkbox" data-parcel-vis="${p.id}" ${p.is_public_visible ? 'checked' : ''} />
            <span class="p-switch-track"></span>
          </label>
        </td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-parcel="${p.id}"><i class="fas fa-edit"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-parcel="${p.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-parcel-vis]').forEach(cb => {
      cb.addEventListener('change', async () => {
        try {
          await window.API.request(`/api/admin/parcels/${cb.dataset.parcelVis}`, {
            method: 'PUT',
            body: { is_public_visible: cb.checked }
          });
          const item = state.parcels.find(x => x.id === Number(cb.dataset.parcelVis));
          if (item) item.is_public_visible = cb.checked ? 1 : 0;
          toast(at('saved_ok'), 'success');
        } catch (err) {
          cb.checked = !cb.checked;
          await handleAdminError(err);
        }
      });
    });
    tbody.querySelectorAll('[data-edit-parcel]').forEach(b => {
      b.addEventListener('click', () => {
        const p = state.parcels.find(x => x.id === Number(b.dataset.editParcel));
        if (p) openParcelModal(p);
      });
    });
    tbody.querySelectorAll('[data-del-parcel]').forEach(b => {
      b.addEventListener('click', async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/parcels/${b.dataset.delParcel}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadParcels();
        } catch (err) { await handleAdminError(err); }
      });
    });
  }

  function openParcelModal(p = null) {
    const isEdit = !!p;
    const body = `
      <form id="modal-parcel-form">
        <div class="p-form-grid-3">
          <div class="p-field"><label class="p-label">साविक वडा / Sabik Ward</label><input class="p-input" id="pr-ward" value="${esc(p?.sabik_ward || '')}" /></div>
          <div class="p-field"><label class="p-label">साविक कित्ता नं. / Kitta No. *</label><input class="p-input" id="pr-kitta" required value="${esc(p?.sabik_kitta_no || '')}" /></div>
          <div class="p-field"><label class="p-label">नक्सा सिट नं. / Map Sheet</label><input class="p-input" id="pr-sheet" value="${esc(p?.map_sheet_no || '')}" /></div>
          <div class="p-field"><label class="p-label">जग्गाधनी नाम (नेपाली)</label><input class="p-input" id="pr-one" value="${esc(p?.owner_name_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Owner Name (English)</label><input class="p-input" id="pr-oen" value="${esc(p?.owner_name_en || '')}" /></div>
          <div class="p-field"><label class="p-label">फोन / Phone</label><input class="p-input" id="pr-phone" value="${esc(p?.phone || '')}" /></div>
          <div class="p-field"><label class="p-label">जग्गाको किसिम / Land Type</label>
            <select class="p-select" id="pr-type">
              ${LAND_TYPES.map(t => `<option value="${t}" ${(p?.land_type || 'raikar') === t ? 'selected' : ''}>${esc(at(`lt_${t}`))}</option>`).join('')}
            </select>
          </div>
          <div class="p-field"><label class="p-label">योगदान प्रतिशत / Deduction %</label><input type="number" step="0.01" min="0" max="100" class="p-input" id="pr-ded" value="${esc(p?.deduction_pct ?? state.profile?.avg_deduction_pct ?? 30)}" /></div>
          <div class="p-field"><label class="p-label">सडक चौडाइ / Road Width (m)</label><input type="number" step="0.1" class="p-input" id="pr-road" value="${esc(p?.road_width_m ?? '')}" /></div>
        </div>

        <div class="admin-converter-bar" style="margin-bottom:12px;">
          <strong><i class="fas fa-calculator"></i> ${bi('क्षेत्रफल (Sq.m. बाट स्वतः RAPD/BKD र फिर्ता क्षेत्रफल):', 'Area (auto-computes RAPD/BKD & Returned Area from Sq.m.):')}</strong>
          <button type="button" class="p-btn p-btn-outline p-btn-sm" id="pr-auto-calc"><i class="fas fa-wand-magic-sparkles"></i> ${esc(at('btn_auto_convert'))}</button>
        </div>
        <div class="p-form-grid-3">
          <div class="p-field"><label class="p-label">Original Sq.m.</label><input type="number" step="any" class="p-input" id="pr-osqm" value="${esc(p?.original_area_sqm ?? '')}" /></div>
          <div class="p-field"><label class="p-label">Original RAPD</label><input class="p-input" id="pr-orapd" value="${esc(p?.original_area_rapd || '')}" /></div>
          <div class="p-field"><label class="p-label">Original BKD</label><input class="p-input" id="pr-obkd" value="${esc(p?.original_area_bkd || '')}" /></div>
          <div class="p-field"><label class="p-label">Returned Sq.m.</label><input type="number" step="any" class="p-input" id="pr-rsqm" value="${esc(p?.returned_area_sqm ?? '')}" /></div>
          <div class="p-field"><label class="p-label">Returned RAPD</label><input class="p-input" id="pr-rrapd" value="${esc(p?.returned_area_rapd || '')}" /></div>
          <div class="p-field"><label class="p-label">Returned BKD</label><input class="p-input" id="pr-rbkd" value="${esc(p?.returned_area_bkd || '')}" /></div>
        </div>

        <div class="p-form-grid-3 p-mt-2">
          <div class="p-field"><label class="p-label">नयाँ ब्लक नं. / New Block</label><input class="p-input" id="pr-block" value="${esc(p?.new_block_no || '')}" /></div>
          <div class="p-field"><label class="p-label">नयाँ प्लट नं. / New Plot</label><input class="p-input" id="pr-plot" value="${esc(p?.new_plot_no || '')}" /></div>
          <div class="p-field"><label class="p-label">नयाँ कित्ता नं. / New Kitta</label><input class="p-input" id="pr-nkitta" value="${esc(p?.new_kitta_no || '')}" /></div>
          <div class="p-field"><label class="p-label">लालपुर्जा अवस्था / Status</label>
            <select class="p-select" id="pr-lstatus">
              ${PARCEL_STATUSES.map(s => `<option value="${s}" ${(p?.lalpurja_status || 'pending') === s ? 'selected' : ''}>${esc(at(`status_${s}`))}</option>`).join('')}
            </select>
          </div>
          <div class="p-field"><label class="p-label">लालपुर्जा नं. / Lalpurja No.</label><input class="p-input" id="pr-lno" value="${esc(p?.lalpurja_no || '')}" /></div>
          <div class="p-field" style="justify-content:flex-end;">
            <label class="p-switch" style="margin-top:24px;">
              <input type="checkbox" id="pr-vis" ${!isEdit || p.is_public_visible ? 'checked' : ''} />
              <span class="p-switch-track"></span>
              <span>${bi('सार्वजनिक खोजीमा देखाउने', 'Visible in Public Lookup')}</span>
            </label>
          </div>
        </div>

        <div class="p-form-grid p-mt-2">
          <div class="p-field"><label class="p-label">कैफियत (नेपाली)</label><textarea class="p-textarea" style="min-height:60px;" id="pr-remne">${esc(p?.remarks_ne || '')}</textarea></div>
          <div class="p-field"><label class="p-label">Remarks (English)</label><textarea class="p-textarea" style="min-height:60px;" id="pr-remen">${esc(p?.remarks_en || '')}</textarea></div>
        </div>
      </form>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-parcel"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `${bi('कित्ता सम्पादन', 'Edit Parcel')} #${p.id}` : at('btn_add_parcel'), body, footer, 'p-modal-lg');

    const autoCalc = () => {
      const orig = parseSqmSafe(document.getElementById('pr-osqm').value);
      const ded = Number(document.getElementById('pr-ded').value || 0);
      if (orig > 0) {
        const or = sqmToRapdSafe(orig);
        const ob = sqmToBkdSafe(orig);
        document.getElementById('pr-orapd').value = or.en || '';
        document.getElementById('pr-obkd').value = ob.en || '';
        const ret = Math.max(0, orig * (1 - Math.min(100, Math.max(0, ded)) / 100));
        document.getElementById('pr-rsqm').value = ret.toFixed(2);
        const rr = sqmToRapdSafe(ret);
        const rb = sqmToBkdSafe(ret);
        document.getElementById('pr-rrapd').value = rr.en || '';
        document.getElementById('pr-rbkd').value = rb.en || '';
      }
    };
    document.getElementById('pr-auto-calc').onclick = autoCalc;
    document.getElementById('pr-osqm').addEventListener('change', autoCalc);
    document.getElementById('pr-ded').addEventListener('change', autoCalc);

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-parcel').onclick = async () => {
      const btn = document.getElementById('modal-save-parcel');
      const gv = id => document.getElementById(id).value.trim();
      if (!gv('pr-kitta')) { toast(bi('साविक कित्ता नं. अनिवार्य छ।', 'Sabik Kitta No. is required.'), 'error'); return; }
      const payload = {
        sabik_ward: gv('pr-ward'), sabik_kitta_no: gv('pr-kitta'), map_sheet_no: gv('pr-sheet'),
        owner_name_ne: gv('pr-one'), owner_name_en: gv('pr-oen'), phone: gv('pr-phone'),
        land_type: gv('pr-type'),
        original_area_sqm: Number(gv('pr-osqm') || 0),
        original_area_rapd: gv('pr-orapd'), original_area_bkd: gv('pr-obkd'),
        deduction_pct: Number(gv('pr-ded') || 0),
        returned_area_sqm: Number(gv('pr-rsqm') || 0),
        returned_area_rapd: gv('pr-rrapd'), returned_area_bkd: gv('pr-rbkd'),
        new_block_no: gv('pr-block'), new_plot_no: gv('pr-plot'), new_kitta_no: gv('pr-nkitta'),
        road_width_m: gv('pr-road') ? Number(gv('pr-road')) : null,
        lalpurja_status: gv('pr-lstatus'), lalpurja_no: gv('pr-lno'),
        remarks_ne: gv('pr-remne'), remarks_en: gv('pr-remen'),
        is_public_visible: document.getElementById('pr-vis').checked
      };
      btn.disabled = true;
      try {
        await window.API.request(isEdit ? `/api/admin/parcels/${p.id}` : '/api/admin/parcels', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadParcels();
      } catch (err) { await handleAdminError(err); }
      finally { btn.disabled = false; }
    };
  }

  function csvEscape(v) {
    const s = String(v == null ? '' : v);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  const PARCEL_CSV_HEADERS = [
    'sabik_ward', 'sabik_kitta_no', 'map_sheet_no', 'owner_name_ne', 'owner_name_en',
    'phone', 'land_type', 'original_area_sqm', 'original_area_rapd', 'original_area_bkd',
    'deduction_pct', 'returned_area_sqm', 'returned_area_rapd', 'returned_area_bkd',
    'new_block_no', 'new_plot_no', 'new_kitta_no', 'road_width_m',
    'lalpurja_status', 'lalpurja_no', 'remarks_ne', 'remarks_en', 'is_public_visible'
  ];

  function exportParcelsCsv() {
    if (!state.parcels.length) { toast(bi('निर्यात गर्न कुनै कित्ता छैन।', 'No parcels to export.'), 'error'); return; }
    const rows = [PARCEL_CSV_HEADERS.join(',')];
    state.parcels.forEach(p => {
      rows.push(PARCEL_CSV_HEADERS.map(h => csvEscape(p[h])).join(','));
    });
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `baireni_parcels_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function parseCsvText(text) {
    const lines = [];
    let row = []; let cell = ''; let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell.trim()); cell = '';
        if (row.some(c => c !== '')) lines.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell.trim());
    if (row.some(c => c !== '')) lines.push(row);
    if (lines.length < 2) return [];
    const headers = lines[0].map(h => h.replace(/^\uFEFF/, '').trim());
    return lines.slice(1).map(cols => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = cols[idx] !== undefined ? cols[idx] : ''; });
      if (obj.original_area_sqm !== undefined && obj.original_area_sqm !== '') obj.original_area_sqm = parseSqmSafe(obj.original_area_sqm);
      if (obj.returned_area_sqm !== undefined && obj.returned_area_sqm !== '') obj.returned_area_sqm = parseSqmSafe(obj.returned_area_sqm);
      if (obj.deduction_pct !== undefined && obj.deduction_pct !== '') obj.deduction_pct = Number(obj.deduction_pct);
      if (obj.road_width_m !== undefined && obj.road_width_m !== '') obj.road_width_m = Number(obj.road_width_m);
      if (obj.is_public_visible !== undefined) obj.is_public_visible = obj.is_public_visible !== '0' && String(obj.is_public_visible).toLowerCase() !== 'false';
      return obj;
    }).filter(r => r.sabik_kitta_no || r.owner_name_ne || r.owner_name_en);
  }

  function openImportParcelsModal() {
    const sample = `${PARCEL_CSV_HEADERS.slice(0, 11).join(',')}\n10,124,10-क,राम बहादुर थापा,Ram Bahadur Thapa,9841000000,raikar,508.74,1-0-0-0,0-1-10,30`;
    const body = `
      <div class="p-alert p-alert-info">
        <div>${bi('CSV फाइल अपलोड गर्नुहोस् वा तल सिधै पेस्ट गर्नुहोस्। शीर्ष पंक्तिमा स्तम्भ नाम (headers) हुनु पर्दछ।', 'Upload a CSV file or paste CSV text below. First row must contain headers.')}</div>
      </div>
      <div class="p-mb-2">
        <div class="p-between p-mb-1">
          <strong class="p-text-sm">${bi('नमुना CSV ढाँचा', 'Sample CSV format')}</strong>
          <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-dl-csv-sample"><i class="fas fa-download"></i> ${bi('नमुना डाउनलोड', 'Download Sample')}</button>
        </div>
        <div class="csv-sample-box">${esc(sample)}</div>
      </div>
      <div class="p-field">
        <label class="p-label">${bi('CSV फाइल छान्नुहोस्', 'Choose CSV File')}</label>
        <input type="file" class="p-input" id="csv-file-input" accept=".csv,text/csv" />
      </div>
      <div class="p-field">
        <label class="p-label">${bi('वा CSV डेटा पेस्ट गर्नुहोस्', 'Or Paste CSV Data')}</label>
        <textarea class="p-textarea" id="csv-text-input" style="min-height:140px; font-family:monospace; font-size:0.82rem;" placeholder="sabik_ward,sabik_kitta_no,owner_name_ne,..."></textarea>
      </div>
      <div id="csv-preview-status" class="p-text-muted p-text-sm"></div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-run-import"><i class="fas fa-file-import"></i> ${bi('आयात गर्नुहोस्', 'Import Parcels')}</button>`;
    openModal(bi('कित्ता CSV आयात (Bulk Import)', 'Bulk Import Parcels via CSV'), body, footer, 'p-modal-lg');

    const updatePreview = () => {
      const parsed = parseCsvText(document.getElementById('csv-text-input').value);
      document.getElementById('csv-preview-status').textContent = parsed.length
        ? bi(`${num(parsed.length)} वटा कित्ता आयात गर्न तयार छन्।`, `Ready to import ${parsed.length} parcels.`)
        : bi('कुनै मान्य पङ्क्ति फेला परेन।', 'No valid rows detected yet.');
    };

    document.getElementById('btn-dl-csv-sample').onclick = () => {
      const blob = new Blob(['\uFEFF' + sample + '\r\n'], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'baireni_parcels_sample.csv'; a.click();
      URL.revokeObjectURL(url);
    };
    document.getElementById('csv-file-input').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { document.getElementById('csv-text-input').value = String(reader.result || ''); updatePreview(); };
      reader.readAsText(f, 'UTF-8');
    });
    document.getElementById('csv-text-input').addEventListener('input', debounce(updatePreview, 200));
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-run-import').onclick = async () => {
      const parcels = parseCsvText(document.getElementById('csv-text-input').value);
      if (!parcels.length) { toast(bi('वैध CSV डेटा राख्नुहोस्।', 'Provide valid CSV rows.'), 'error'); return; }
      const btn = document.getElementById('modal-run-import');
      btn.disabled = true;
      try {
        await window.API.request('/api/admin/parcels/bulk', { method: 'POST', body: { parcels } });
        closeModal();
        toast(bi(`${num(parcels.length)} कित्ता सफलतापूर्वक आयात गरियो।`, `Imported ${parcels.length} parcels.`), 'success');
        await loadParcels();
      } catch (err) { await handleAdminError(err); }
      finally { btn.disabled = false; }
    };
  }

  /* ==================== 4. FINANCIALS & CONTRIBUTION RULES ==================== */
  async function loadFinancialsSubtab(subtab) {
    activeFinTab = subtab;
    document.querySelectorAll('[data-fin-tab]').forEach(b => b.classList.toggle('active', b.dataset.finTab === subtab));
    const box = document.getElementById('financials-subtab-content');
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;
    try {
      if (subtab === 'records') {
        const res = await window.API.request('/api/admin/financials');
        state.financials = res.financials || [];
        renderFinancialRecords(box);
      } else {
        const res = await window.API.request('/api/admin/contribution-rules');
        state.contributionRules = res.rules || [];
        renderContributionRules(box);
      }
    } catch (err) {
      if (err && (err.status === 401 || err.status === 403)) { await handleAdminError(err); return; }
      box.innerHTML = `<div class="p-alert p-alert-error">${esc(err.message)}</div>`;
    }
  }

  function renderFinancialRecords(box) {
    const sums = {};
    FIN_TYPES.forEach(t => { sums[t] = { planned: 0, actual: 0 }; });
    state.financials.forEach(f => {
      const t = sums[f.record_type] ? f.record_type : 'funding_source';
      sums[t].planned += Number(f.planned_amount_npr || 0);
      sums[t].actual += Number(f.actual_amount_npr || 0);
    });
    const list = state.finTypeFilter ? state.financials.filter(f => f.record_type === state.finTypeFilter) : state.financials;

    box.innerHTML = `
      <div class="fin-summary-grid">
        ${FIN_TYPES.map(t => `
          <div class="fin-summary-card type-${t}">
            <div class="fin-label">${esc(at(`fin_${t}`))}</div>
            <div class="fin-planned">${esc(fmtNpr(sums[t].planned))}</div>
            <div class="fin-actual">${bi('वास्तविक', 'Actual')}: ${esc(fmtNpr(sums[t].actual))}</div>
          </div>`).join('')}
      </div>
      <div class="admin-toolbar">
        <select class="p-select" id="fin-type-filter">
          <option value="">${bi('सबै प्रकार (All Types)', 'All Record Types')}</option>
          ${FIN_TYPES.map(t => `<option value="${t}" ${state.finTypeFilter === t ? 'selected' : ''}>${esc(at(`fin_${t}`))}</option>`).join('')}
        </select>
        <div style="margin-left:auto;">
          <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-fin"><i class="fas fa-plus"></i> ${bi('नयाँ वित्तीय विवरण', 'Add Financial Record')}</button>
        </div>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr>
            <th>${bi('प्रकार', 'Type')}</th>
            <th>${esc(at('col_title'))}</th>
            <th>${bi('आ.व.', 'FY (BS)')}</th>
            <th>${bi('लक्षित (NPR)', 'Planned')}</th>
            <th>${bi('वास्तविक (NPR)', 'Actual')}</th>
            <th>%</th>
            <th>${esc(at('col_status'))}</th>
            <th>${esc(at('col_visible'))}</th>
            <th>${esc(at('col_actions'))}</th>
          </tr></thead>
          <tbody>
            ${list.length ? list.map(f => `
              <tr>
                <td><span class="p-badge p-badge-neutral">${esc(at(`fin_${f.record_type}`) || f.record_type)}</span></td>
                <td><strong>${esc(field(f, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(f, 'category'))}</div></td>
                <td>${esc(f.fiscal_year_bs || '-')}</td>
                <td>${esc(fmtNpr(f.planned_amount_npr))}</td>
                <td>${esc(fmtNpr(f.actual_amount_npr))}</td>
                <td>${esc(f.percentage ?? '-')}</td>
                <td>${esc(field(f, 'status') || '-')}</td>
                <td>${f.is_visible === 0 ? `<span class="p-badge p-badge-inactive">${bi('लुकेको', 'Hidden')}</span>` : `<span class="p-badge p-badge-active">${bi('खुला', 'Visible')}</span>`}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-fin="${f.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-fin="${f.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('') : `<tr><td colspan="9" class="p-empty">${bi('कुनै वित्तीय विवरण छैन।', 'No financial records yet.')}</td></tr>`}
          </tbody>
        </table>
      </div>`;

    document.getElementById('fin-type-filter').onchange = (e) => { state.finTypeFilter = e.target.value; renderFinancialRecords(box); };
    document.getElementById('btn-add-fin').onclick = () => openFinancialModal(null);
    box.querySelectorAll('[data-edit-fin]').forEach(b => {
      b.onclick = () => {
        const rec = state.financials.find(x => x.id === Number(b.dataset.editFin));
        if (rec) openFinancialModal(rec);
      };
    });
    box.querySelectorAll('[data-del-fin]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/financials/${b.dataset.delFin}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadFinancialsSubtab('records');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openFinancialModal(rec = null) {
    const isEdit = !!rec;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Record Type</label>
          <select class="p-select" id="fn-type">
            ${FIN_TYPES.map(t => `<option value="${t}" ${(rec?.record_type || 'funding_source') === t ? 'selected' : ''}>${esc(at(`fin_${t}`))}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">आ.व. / Fiscal Year (BS)</label><input class="p-input" id="fn-fy" placeholder="२०८२/८३" value="${esc(rec?.fiscal_year_bs || '')}" /></div>
        <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="fn-tne" value="${esc(rec?.title_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="fn-ten" value="${esc(rec?.title_en || '')}" /></div>
        <div class="p-field"><label class="p-label">वर्ग (नेपाली)</label><input class="p-input" id="fn-cne" value="${esc(rec?.category_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Category (English)</label><input class="p-input" id="fn-cen" value="${esc(rec?.category_en || '')}" /></div>
        <div class="p-field"><label class="p-label">लक्षित रकम / Planned NPR</label><input type="number" step="any" class="p-input" id="fn-plan" value="${esc(rec?.planned_amount_npr ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">वास्तविक रकम / Actual NPR</label><input type="number" step="any" class="p-input" id="fn-act" value="${esc(rec?.actual_amount_npr ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">प्रतिशत / Percentage (%)</label><input type="number" step="0.01" class="p-input" id="fn-pct" value="${esc(rec?.percentage ?? '')}" /></div>
        <div class="p-field"><label class="p-label">क्रम / Sort Order</label><input type="number" class="p-input" id="fn-sort" value="${esc(rec?.sort_order ?? 10)}" /></div>
        <div class="p-field"><label class="p-label">अवस्था (नेपाली)</label><input class="p-input" id="fn-sne" value="${esc(rec?.status_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Status (English)</label><input class="p-input" id="fn-sen" value="${esc(rec?.status_en || '')}" /></div>
        <div class="p-field"><label class="p-label">कैफियत (नेपाली)</label><textarea class="p-textarea" style="min-height:60px;" id="fn-rne">${esc(rec?.remarks_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Remarks (English)</label><textarea class="p-textarea" style="min-height:60px;" id="fn-ren">${esc(rec?.remarks_en || '')}</textarea></div>
        <div class="p-field p-field-full">
          <label class="p-switch"><input type="checkbox" id="fn-vis" ${!isEdit || rec.is_visible !== 0 ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सार्वजनिक वेबसाइटमा देखाउने', 'Visible on Public Site')}</span></label>
        </div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-fin"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Financial #${rec.id}` : bi('नयाँ वित्तीय विवरण', 'Add Financial Record'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-fin').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        record_type: gv('fn-type'), fiscal_year_bs: gv('fn-fy'),
        title_ne: gv('fn-tne') || gv('fn-ten'), title_en: gv('fn-ten') || gv('fn-tne'),
        category_ne: gv('fn-cne'), category_en: gv('fn-cen'),
        planned_amount_npr: Number(gv('fn-plan') || 0),
        actual_amount_npr: Number(gv('fn-act') || 0),
        percentage: gv('fn-pct') !== '' ? Number(gv('fn-pct')) : null,
        status_ne: gv('fn-sne'), status_en: gv('fn-sen'),
        remarks_ne: gv('fn-rne'), remarks_en: gv('fn-ren'),
        sort_order: Number(gv('fn-sort') || 10),
        is_visible: document.getElementById('fn-vis').checked
      };
      try {
        await window.API.request(isEdit ? `/api/admin/financials/${rec.id}` : '/api/admin/financials', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadFinancialsSubtab('records');
      } catch (err) { await handleAdminError(err); }
    };
  }

  function renderContributionRules(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.contributionRules.length)} ${bi('नियमहरू', 'rules')}</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-rule"><i class="fas fa-plus"></i> ${bi('नयाँ योगदान नियम', 'Add Rule')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr>
            <th>${bi('नियमको नाम', 'Rule Name')}</th>
            <th>${bi('सडक चौडाइ (m)', 'Road Width (m)')}</th>
            <th>${bi('प्लट आकार', 'Plot Size Range')}</th>
            <th>${bi('कटौती %', 'Deduction %')}</th>
            <th>${bi('विवरण', 'Description')}</th>
            <th>${esc(at('col_visible'))}</th>
            <th>${esc(at('col_actions'))}</th>
          </tr></thead>
          <tbody>
            ${state.contributionRules.length ? state.contributionRules.map(r => `
              <tr>
                <td><strong>${esc(field(r, 'rule_name'))}</strong></td>
                <td>${esc(r.road_width_m ?? '-')}</td>
                <td>${esc(field(r, 'plot_size_range') || '-')}</td>
                <td><strong>${esc(r.deduction_pct ?? 0)}%</strong></td>
                <td class="p-text-sm">${esc(field(r, 'description') || '-')}</td>
                <td>${r.is_visible === 0 ? `<span class="p-badge p-badge-inactive">${bi('लुकेको', 'Hidden')}</span>` : `<span class="p-badge p-badge-active">${bi('खुला', 'Visible')}</span>`}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-rule="${r.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-rule="${r.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('') : `<tr><td colspan="7" class="p-empty">${bi('कुनै योगदान नियम छैन।', 'No contribution rules yet.')}</td></tr>`}
          </tbody>
        </table>
      </div>`;
    document.getElementById('btn-add-rule').onclick = () => openRuleModal(null);
    box.querySelectorAll('[data-edit-rule]').forEach(b => {
      b.onclick = () => {
        const r = state.contributionRules.find(x => x.id === Number(b.dataset.editRule));
        if (r) openRuleModal(r);
      };
    });
    box.querySelectorAll('[data-del-rule]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/contribution-rules/${b.dataset.delRule}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadFinancialsSubtab('rules');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openRuleModal(r = null) {
    const isEdit = !!r;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">नियमको नाम (नेपाली) *</label><input class="p-input" id="rl-nne" value="${esc(r?.rule_name_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Rule Name (English) *</label><input class="p-input" id="rl-nen" value="${esc(r?.rule_name_en || '')}" /></div>
        <div class="p-field"><label class="p-label">सडक चौडाइ / Road Width (m)</label><input type="number" step="0.1" class="p-input" id="rl-road" value="${esc(r?.road_width_m ?? '')}" /></div>
        <div class="p-field"><label class="p-label">कटौती प्रतिशत / Deduction % *</label><input type="number" step="0.01" class="p-input" id="rl-ded" value="${esc(r?.deduction_pct ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">प्लट आकार (नेपाली)</label><input class="p-input" id="rl-pne" value="${esc(r?.plot_size_range_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Plot Size Range (English)</label><input class="p-input" id="rl-pen" value="${esc(r?.plot_size_range_en || '')}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" style="min-height:65px;" id="rl-dne">${esc(r?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Description (English)</label><textarea class="p-textarea" style="min-height:65px;" id="rl-den">${esc(r?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="rl-sort" value="${esc(r?.sort_order ?? 10)}" /></div>
        <div class="p-field" style="justify-content:flex-end;">
          <label class="p-switch" style="margin-top:20px;"><input type="checkbox" id="rl-vis" ${!isEdit || r.is_visible !== 0 ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सार्वजनिक देखाउने', 'Visible Publicly')}</span></label>
        </div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-rule"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Rule #${r.id}` : bi('नयाँ योगदान नियम', 'Add Contribution Rule'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-rule').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        rule_name_ne: gv('rl-nne') || gv('rl-nen'), rule_name_en: gv('rl-nen') || gv('rl-nne'),
        road_width_m: gv('rl-road') !== '' ? Number(gv('rl-road')) : null,
        deduction_pct: Number(gv('rl-ded') || 0),
        plot_size_range_ne: gv('rl-pne'), plot_size_range_en: gv('rl-pen'),
        description_ne: gv('rl-dne'), description_en: gv('rl-den'),
        sort_order: Number(gv('rl-sort') || 10),
        is_visible: document.getElementById('rl-vis').checked
      };
      try {
        await window.API.request(isEdit ? `/api/admin/contribution-rules/${r.id}` : '/api/admin/contribution-rules', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadFinancialsSubtab('rules');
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
      } else if (subtab === 'infrastructure') {
        const res = await window.API.request('/api/admin/infrastructure');
        state.infrastructure = res.infrastructure || [];
        renderInfrastructureEditor(box);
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
      }
    } catch (err) {
      if (err && (err.status === 401 || err.status === 403)) { await handleAdminError(err); return; }
      box.innerHTML = `<div class="p-alert p-alert-error">${esc(err.message)}</div>`;
    }
  }

  /* 5a. Core Stats */
  function renderStatsEditor(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.stats.length)} ${bi('तथ्याङ्कहरू', 'stats')}</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-stat"><i class="fas fa-plus"></i> ${bi('नयाँ तथ्याङ्क थप्नुहोस्', 'Add Stat')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr><th>Key</th><th>Num</th><th>Display (NE / EN)</th><th>Label (NE / EN)</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.stats.map(s => `
              <tr>
                <td><code>${esc(s.stat_key)}</code></td>
                <td><input type="number" step="any" class="p-input" style="width:95px;" data-s-num="${s.id}" value="${esc(s.value_num)}" /></td>
                <td>
                  <input class="p-input p-mb-1" data-s-dne="${s.id}" value="${esc(s.value_display_ne)}" placeholder="NE" />
                  <input class="p-input" data-s-den="${s.id}" value="${esc(s.value_display_en)}" placeholder="EN" />
                </td>
                <td>
                  <input class="p-input p-mb-1" data-s-lne="${s.id}" value="${esc(s.label_ne)}" placeholder="NE" />
                  <input class="p-input" data-s-len="${s.id}" value="${esc(s.label_en)}" placeholder="EN" />
                </td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-stat="${s.id}" title="Save"><i class="fas fa-save"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-stat="${s.id}" title="Delete"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    document.getElementById('btn-add-stat').onclick = () => openStatModal();
    box.querySelectorAll('[data-save-stat]').forEach(btn => {
      btn.onclick = async () => {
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
      };
    });
    box.querySelectorAll('[data-del-stat]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/stats/${btn.dataset.delStat}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('stats');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openStatModal() {
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Stat Key *</label><input class="p-input" id="st-key" placeholder="e.g. sales_plots" /></div>
        <div class="p-field"><label class="p-label">Numeric Value</label><input type="number" step="any" class="p-input" id="st-num" value="0" /></div>
        <div class="p-field"><label class="p-label">Display (NE)</label><input class="p-input" id="st-dne" /></div>
        <div class="p-field"><label class="p-label">Display (EN)</label><input class="p-input" id="st-den" /></div>
        <div class="p-field"><label class="p-label">Label (NE) *</label><input class="p-input" id="st-lne" /></div>
        <div class="p-field"><label class="p-label">Label (EN) *</label><input class="p-input" id="st-len" /></div>
        <div class="p-field"><label class="p-label">Icon Class</label><input class="p-input" id="st-icon" value="fas fa-chart-area" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="st-sort" value="${state.stats.length + 1}" /></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-stat"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(bi('नयाँ तथ्याङ्क थप्नुहोस्', 'Add Core Stat'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-stat').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      try {
        await window.API.request('/api/admin/stats', {
          method: 'POST',
          body: {
            stat_key: gv('st-key') || `stat_${Date.now()}`,
            value_num: Number(gv('st-num') || 0),
            value_display_ne: gv('st-dne'), value_display_en: gv('st-den'),
            label_ne: gv('st-lne'), label_en: gv('st-len'),
            icon: gv('st-icon') || 'fas fa-chart-area',
            sort_order: Number(gv('st-sort') || 10)
          }
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('stats');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* 5b. Land Use */
  function renderLandUseEditor(box) {
    const totalPct = state.landUse.reduce((acc, l) => acc + (Number(l.percentage) || 0), 0);
    const totalSqm = state.landUse.reduce((acc, l) => acc + parseSqmSafe(l.area_sqm), 0);
    const totalPlots = state.landUse.reduce((acc, l) => acc + (Number(l.plot_count) || 0), 0);
    const totRapd = sqmToRapdSafe(totalSqm);
    const totBkd = sqmToBkdSafe(totalSqm);

    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.landUse.length)} ${bi('वर्गहरू', 'categories')} &middot; Total: <strong>${esc(fmtSqm(totalSqm))} m²</strong> (${esc(totalPct.toFixed(2))}%)</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-land-use"><i class="fas fa-plus"></i> ${bi('नयाँ वर्ग थप्नुहोस्', 'Add Category')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr>
            <th>Category (NE / EN)</th>
            <th>%</th>
            <th>Sq.m.</th>
            <th>RAPD (NE / EN)</th>
            <th>BKD (NE / EN)</th>
            <th>Plots</th>
            <th>${esc(at('col_visible'))}</th>
            <th>${esc(at('col_actions'))}</th>
          </tr></thead>
          <tbody>
            ${state.landUse.map(l => `
              <tr>
                <td>
                  <input class="p-input p-mb-1" data-lu-cne="${l.id}" value="${esc(l.category_ne)}" placeholder="NE" />
                  <input class="p-input" data-lu-cen="${l.id}" value="${esc(l.category_en)}" placeholder="EN" />
                </td>
                <td><input type="number" step="0.01" class="p-input" style="width:74px;" data-lu-pct="${l.id}" value="${esc(l.percentage)}" /></td>
                <td><input class="p-input" style="width:105px;" data-lu-sqm="${l.id}" value="${esc(l.area_sqm)}" /></td>
                <td>
                  <input class="p-input p-mb-1" style="width:115px;" data-lu-rne="${l.id}" value="${esc(l.area_ropani_ne || '')}" placeholder="RAPD NE" />
                  <input class="p-input" style="width:115px;" data-lu-ren="${l.id}" value="${esc(l.area_ropani_en || '')}" placeholder="RAPD EN" />
                </td>
                <td>
                  <input class="p-input p-mb-1" style="width:115px;" data-lu-bne="${l.id}" value="${esc(l.area_bkd_ne || '')}" placeholder="BKD NE" />
                  <input class="p-input" style="width:115px;" data-lu-ben="${l.id}" value="${esc(l.area_bkd_en || '')}" placeholder="BKD EN" />
                </td>
                <td><input type="number" class="p-input" style="width:68px;" data-lu-plots="${l.id}" value="${esc(l.plot_count ?? 0)}" /></td>
                <td>
                  <label class="p-switch p-switch-sm">
                    <input type="checkbox" data-lu-vis="${l.id}" ${l.is_visible === 0 ? '' : 'checked'} />
                    <span class="p-switch-track"></span>
                  </label>
                </td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-conv-lu="${l.id}" title="${bi('Sq.m. बाट स्वतः रूपान्तरण', 'Auto-convert from Sq.m.')}"><i class="fas fa-wand-magic-sparkles"></i></button>
                    <button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-lu="${l.id}" title="Save"><i class="fas fa-save"></i></button>
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-lu="${l.id}" title="Full Edit"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-lu="${l.id}" title="Delete"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
          <tfoot>
            <tr class="admin-table-foot">
              <td>${bi('जम्मा (Total)', 'Total')}</td>
              <td>${esc(totalPct.toFixed(2))}%</td>
              <td>${esc(fmtSqm(totalSqm))}</td>
              <td>${esc(totRapd.en || '-')}</td>
              <td>${esc(totBkd.en || '-')}</td>
              <td>${esc(num(totalPlots))}</td>
              <td colspan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>`;

    document.getElementById('btn-add-land-use').onclick = () => openLandUseModal(null);
    box.querySelectorAll('[data-conv-lu]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.convLu;
        const sqm = parseSqmSafe(box.querySelector(`[data-lu-sqm="${id}"]`).value);
        if (!sqm) { toast(bi('वैध Sq.m. मान राख्नुहोस्।', 'Enter a valid Sq.m. value first.'), 'error'); return; }
        const r = sqmToRapdSafe(sqm);
        const b = sqmToBkdSafe(sqm);
        box.querySelector(`[data-lu-rne="${id}"]`).value = r.ne || '';
        box.querySelector(`[data-lu-ren="${id}"]`).value = r.en || '';
        box.querySelector(`[data-lu-bne="${id}"]`).value = b.ne || '';
        box.querySelector(`[data-lu-ben="${id}"]`).value = b.en || '';
        toast(bi('RAPD र BKD भरियो। सुरक्षित गर्न Save थिच्नुहोस्।', 'RAPD & BKD populated. Click Save.'), 'info');
      };
    });
    box.querySelectorAll('[data-save-lu]').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.saveLu;
        try {
          await window.API.request(`/api/admin/land-use/${id}`, {
            method: 'PUT',
            body: {
              category_ne: box.querySelector(`[data-lu-cne="${id}"]`).value.trim(),
              category_en: box.querySelector(`[data-lu-cen="${id}"]`).value.trim(),
              percentage: Number(box.querySelector(`[data-lu-pct="${id}"]`).value || 0),
              area_sqm: box.querySelector(`[data-lu-sqm="${id}"]`).value.trim(),
              area_ropani_ne: box.querySelector(`[data-lu-rne="${id}"]`).value.trim(),
              area_ropani_en: box.querySelector(`[data-lu-ren="${id}"]`).value.trim(),
              area_bkd_ne: box.querySelector(`[data-lu-bne="${id}"]`).value.trim(),
              area_bkd_en: box.querySelector(`[data-lu-ben="${id}"]`).value.trim(),
              plot_count: Number(box.querySelector(`[data-lu-plots="${id}"]`).value || 0),
              is_visible: box.querySelector(`[data-lu-vis="${id}"]`).checked
            }
          });
          toast(at('saved_ok'), 'success');
          await loadProjectSubtab('land_use');
        } catch (err) { await handleAdminError(err); }
      };
    });
    box.querySelectorAll('[data-edit-lu]').forEach(btn => {
      btn.onclick = () => {
        const item = state.landUse.find(x => x.id === Number(btn.dataset.editLu));
        if (item) openLandUseModal(item);
      };
    });
    box.querySelectorAll('[data-del-lu]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/land-use/${btn.dataset.delLu}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('land_use');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openLandUseModal(item = null) {
    const isEdit = !!item;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">भू-उपयोग वर्ग (नेपाली) *</label><input class="p-input" id="lu-cne" value="${esc(item?.category_ne || '')}" placeholder="e.g. संस्थागत क्षेत्र" /></div>
        <div class="p-field"><label class="p-label">Category (English) *</label><input class="p-input" id="lu-cen" value="${esc(item?.category_en || '')}" placeholder="e.g. Institutional Area" /></div>
        <div class="p-field"><label class="p-label">प्रतिशत / Percentage (%)</label><input type="number" step="0.01" class="p-input" id="lu-pct" value="${esc(item?.percentage ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">क्षेत्रफल / Area (Sq.m.)</label><input class="p-input" id="lu-sqm" value="${esc(item?.area_sqm || '')}" placeholder="e.g. 1250.00" /></div>
        <div class="p-field p-field-full">
          <div class="admin-converter-bar" style="margin-top:0;">
            <i class="fas fa-wand-magic-sparkles"></i>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" id="lu-btn-conv">${bi('Sq.m. → RAPD र BKD स्वतः भर्नुहोस्', 'Auto-Convert Sq.m. → RAPD & BKD')}</button>
          </div>
        </div>
        <div class="p-field"><label class="p-label">RAPD (नेपाली)</label><input class="p-input" id="lu-rne" value="${esc(item?.area_ropani_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">RAPD (English)</label><input class="p-input" id="lu-ren" value="${esc(item?.area_ropani_en || '')}" /></div>
        <div class="p-field"><label class="p-label">BKD (नेपाली)</label><input class="p-input" id="lu-bne" value="${esc(item?.area_bkd_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">BKD (English)</label><input class="p-input" id="lu-ben" value="${esc(item?.area_bkd_en || '')}" /></div>
        <div class="p-field"><label class="p-label">प्रयोजन / Purpose (नेपाली)</label><textarea class="p-textarea" style="min-height:60px;" id="lu-dne">${esc(item?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Purpose (English)</label><textarea class="p-textarea" style="min-height:60px;" id="lu-den">${esc(item?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Plot Count</label><input type="number" class="p-input" id="lu-plots" value="${esc(item?.plot_count ?? 0)}" /></div>
        <div class="p-field"><label class="p-label">Color</label><input type="color" class="p-input" style="height:40px; padding:4px;" id="lu-color" value="${esc(item?.color || '#1a5276')}" /></div>
        <div class="p-field"><label class="p-label">Icon Class</label><input class="p-input" id="lu-icon" value="${esc(item?.icon || 'fas fa-layer-group')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="lu-sort" value="${esc(item?.sort_order ?? (state.landUse.length + 1))}" /></div>
        <div class="p-field p-field-full">
          <label class="p-switch"><input type="checkbox" id="lu-vis" ${!isEdit || item.is_visible !== 0 ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सार्वजनिक वेबसाइटमा देखाउने', 'Visible Publicly')}</span></label>
        </div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-lu"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Land Use #${item.id}` : bi('नयाँ भू-उपयोग वर्ग थप्नुहोस्', 'Add Land Use Category'), body, footer, 'p-modal-lg');
    document.getElementById('lu-btn-conv').onclick = () => {
      const sqm = parseSqmSafe(document.getElementById('lu-sqm').value);
      if (!sqm) { toast(bi('वैध Sq.m. मान राख्नुहोस्।', 'Enter a valid Sq.m. value.'), 'error'); return; }
      const r = sqmToRapdSafe(sqm);
      const b = sqmToBkdSafe(sqm);
      document.getElementById('lu-rne').value = r.ne || '';
      document.getElementById('lu-ren').value = r.en || '';
      document.getElementById('lu-bne').value = b.ne || '';
      document.getElementById('lu-ben').value = b.en || '';
    };
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-lu').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      if (!gv('lu-cne') && !gv('lu-cen')) { toast(bi('वर्गको नाम अनिवार्य छ।', 'Category name is required.'), 'error'); return; }
      const payload = {
        category_ne: gv('lu-cne') || gv('lu-cen'), category_en: gv('lu-cen') || gv('lu-cne'),
        percentage: Number(gv('lu-pct') || 0), area_sqm: gv('lu-sqm'),
        area_ropani_ne: gv('lu-rne'), area_ropani_en: gv('lu-ren'),
        area_bkd_ne: gv('lu-bne'), area_bkd_en: gv('lu-ben'),
        description_ne: gv('lu-dne'), description_en: gv('lu-den'),
        plot_count: Number(gv('lu-plots') || 0),
        color: gv('lu-color') || '#1a5276', icon: gv('lu-icon') || 'fas fa-layer-group',
        sort_order: Number(gv('lu-sort') || 0),
        is_visible: document.getElementById('lu-vis').checked
      };
      try {
        await window.API.request(isEdit ? `/api/admin/land-use/${item.id}` : '/api/admin/land-use', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('land_use');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* 5c. Infrastructure */
  function renderInfrastructureEditor(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.infrastructure.length)} ${bi('पूर्वाधारहरू', 'items')}</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-infra"><i class="fas fa-plus"></i> ${bi('नयाँ पूर्वाधार थप्नुहोस्', 'Add Infrastructure')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr><th>${esc(at('col_title'))}</th><th>Badge</th><th>Quantity</th><th>${esc(at('col_status'))}</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.infrastructure.map(it => `
              <tr>
                <td><strong>${esc(field(it, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(it, 'description')).slice(0, 90)}</div></td>
                <td>${esc(field(it, 'badge') || '-')}</td>
                <td>${esc(field(it, 'quantity') || '-')}</td>
                <td>${esc(field(it, 'status') || '-')}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-infra="${it.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-infra="${it.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    document.getElementById('btn-add-infra').onclick = () => openInfraModal(null);
    box.querySelectorAll('[data-edit-infra]').forEach(b => {
      b.onclick = () => {
        const it = state.infrastructure.find(x => x.id === Number(b.dataset.editInfra));
        if (it) openInfraModal(it);
      };
    });
    box.querySelectorAll('[data-del-infra]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/infrastructure/${b.dataset.delInfra}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('infrastructure');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openInfraModal(it = null) {
    const isEdit = !!it;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="inf-tne" value="${esc(it?.title_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="inf-ten" value="${esc(it?.title_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Badge (NE)</label><input class="p-input" id="inf-bne" value="${esc(it?.badge_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Badge (EN)</label><input class="p-input" id="inf-ben" value="${esc(it?.badge_en || '')}" /></div>
        <div class="p-field"><label class="p-label">परिमाण (नेपाली)</label><input class="p-input" id="inf-qne" value="${esc(it?.quantity_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Quantity (English)</label><input class="p-input" id="inf-qen" value="${esc(it?.quantity_en || '')}" /></div>
        <div class="p-field"><label class="p-label">अवस्था (नेपाली)</label><input class="p-input" id="inf-sne" value="${esc(it?.status_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Status (English)</label><input class="p-input" id="inf-sen" value="${esc(it?.status_en || '')}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" style="min-height:65px;" id="inf-dne">${esc(it?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Description (English)</label><textarea class="p-textarea" style="min-height:65px;" id="inf-den">${esc(it?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Specs (NE)</label><input class="p-input" id="inf-spne" value="${esc(it?.specs_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Specs (EN)</label><input class="p-input" id="inf-spen" value="${esc(it?.specs_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Footer (NE)</label><input class="p-input" id="inf-fne" value="${esc(it?.footer_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Footer (EN)</label><input class="p-input" id="inf-fen" value="${esc(it?.footer_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Icon Class</label><input class="p-input" id="inf-icon" value="${esc(it?.icon || 'fas fa-road')}" /></div>
        <div class="p-field"><label class="p-label">Accent Color</label><input type="color" class="p-input" style="height:40px; padding:4px;" id="inf-color" value="${esc(it?.accent_color || '#1a5276')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="inf-sort" value="${esc(it?.sort_order ?? (state.infrastructure.length + 1))}" /></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-infra"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Infrastructure #${it.id}` : bi('नयाँ पूर्वाधार थप्नुहोस्', 'Add Infrastructure Item'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-infra').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        title_ne: gv('inf-tne') || gv('inf-ten'), title_en: gv('inf-ten') || gv('inf-tne'),
        badge_ne: gv('inf-bne'), badge_en: gv('inf-ben'),
        quantity_ne: gv('inf-qne'), quantity_en: gv('inf-qen'),
        status_ne: gv('inf-sne'), status_en: gv('inf-sen'),
        description_ne: gv('inf-dne'), description_en: gv('inf-den'),
        specs_ne: gv('inf-spne'), specs_en: gv('inf-spen'),
        footer_ne: gv('inf-fne'), footer_en: gv('inf-fen'),
        icon: gv('inf-icon') || 'fas fa-road', accent_color: gv('inf-color') || '#1a5276',
        sort_order: Number(gv('inf-sort') || 10)
      };
      try {
        await window.API.request(isEdit ? `/api/admin/infrastructure/${it.id}` : '/api/admin/infrastructure', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('infrastructure');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* 5d. Construction Progress */
  function renderProgressEditor(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.progress.length)} items</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-progress"><i class="fas fa-plus"></i> ${bi('नयाँ प्रगति थप्नुहोस्', 'Add Progress Item')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr><th>Type</th><th>${esc(at('col_title'))}</th><th>%</th><th>${esc(at('col_status'))}</th><th>${esc(at('col_date'))}</th><th>${esc(at('col_actions'))}</th></tr></thead>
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
                <td>${esc(item.date_bs || item.date_ad || '-')}</td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-prog="${item.id}"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-prog="${item.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    document.getElementById('btn-add-progress').onclick = () => openProgressModal(null);
    box.querySelectorAll('[data-edit-prog]').forEach(b => {
      b.onclick = () => {
        const it = state.progress.find(x => x.id === Number(b.dataset.editProg));
        if (it) openProgressModal(it);
      };
    });
    box.querySelectorAll('[data-del-prog]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/progress/${b.dataset.delProg}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('progress');
        } catch (err) { await handleAdminError(err); }
      };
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
        <div class="p-field"><label class="p-label">उपशीर्षक (नेपाली)</label><input class="p-input" id="pr-subne" value="${esc(it?.subtitle_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Subtitle (English)</label><input class="p-input" id="pr-suben" value="${esc(it?.subtitle_en || '')}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" style="min-height:60px;" id="pr-descne">${esc(it?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Description (English)</label><textarea class="p-textarea" style="min-height:60px;" id="pr-descen">${esc(it?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Status (NE)</label><input class="p-input" id="pr-sne" value="${esc(it?.status_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Status (EN)</label><input class="p-input" id="pr-sen" value="${esc(it?.status_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Status Code</label>
          <select class="p-select" id="pr-scode">
            ${['ongoing', 'completed', 'upcoming', 'delayed'].map(c => `<option value="${c}" ${(it?.status_code || 'ongoing') === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">Date (BS)</label><input class="p-input" id="pr-datebs" value="${esc(it?.date_bs || '')}" /></div>
        <div class="p-field"><label class="p-label">Date (AD)</label><input type="date" class="p-input" id="pr-datead" value="${esc(it?.date_ad || '')}" /></div>
        <div class="p-field"><label class="p-label">Contractor (NE)</label><input class="p-input" id="pr-cne" value="${esc(it?.contractor_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Contractor (EN)</label><input class="p-input" id="pr-cen" value="${esc(it?.contractor_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Address (NE)</label><input class="p-input" id="pr-ane" value="${esc(it?.address_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Address (EN)</label><input class="p-input" id="pr-aen" value="${esc(it?.address_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Tender Date (BS)</label><input class="p-input" id="pr-tdate" value="${esc(it?.tender_date_bs || '')}" /></div>
        <div class="p-field"><label class="p-label">Contract Date (BS)</label><input class="p-input" id="pr-kdate" value="${esc(it?.contract_date_bs || '')}" /></div>
        <div class="p-field"><label class="p-label">Quantity (NE)</label><input class="p-input" id="pr-qne" value="${esc(it?.quantity_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Quantity (EN)</label><input class="p-input" id="pr-qen" value="${esc(it?.quantity_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Color</label><input type="color" class="p-input" style="height:40px; padding:4px;" id="pr-color" value="${esc(it?.color || '#3498db')}" /></div>
        <div class="p-field"><label class="p-label">Icon Class</label><input class="p-input" id="pr-icon" value="${esc(it?.icon || 'fas fa-tasks')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="pr-sort" value="${esc(it?.sort_order ?? 50)}" /></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-prog"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Progress #${it.id}` : bi('नयाँ प्रगति थप्नुहोस्', 'Add Progress Item'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-prog').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        item_type: gv('pr-type'), percentage: Number(gv('pr-pct') || 0),
        title_ne: gv('pr-tne'), title_en: gv('pr-ten'),
        subtitle_ne: gv('pr-subne'), subtitle_en: gv('pr-suben'),
        description_ne: gv('pr-descne'), description_en: gv('pr-descen'),
        status_ne: gv('pr-sne'), status_en: gv('pr-sen'), status_code: gv('pr-scode'),
        date_bs: gv('pr-datebs'), date_ad: gv('pr-datead'),
        contractor_ne: gv('pr-cne'), contractor_en: gv('pr-cen'),
        address_ne: gv('pr-ane'), address_en: gv('pr-aen'),
        tender_date_bs: gv('pr-tdate'), contract_date_bs: gv('pr-kdate'),
        quantity_ne: gv('pr-qne'), quantity_en: gv('pr-qen'),
        color: gv('pr-color') || '#3498db', icon: gv('pr-icon') || 'fas fa-tasks',
        sort_order: Number(gv('pr-sort') || 50)
      };
      try {
        await window.API.request(isEdit ? `/api/admin/progress/${it.id}` : '/api/admin/progress', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('progress');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* 5e. 14-Step Workflow */
  function renderWorkflowEditor(box) {
    box.innerHTML = `
      <div class="p-between p-mb-2">
        <span class="p-text-muted">${num(state.workflow.length)} ${bi('चरणहरू', 'steps')}</span>
        <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-wf"><i class="fas fa-plus"></i> ${bi('नयाँ चरण थप्नुहोस्', 'Add Step')}</button>
      </div>
      <div class="p-table-wrap">
        <table class="p-table p-table-compact">
          <thead><tr><th>Step</th><th>${esc(at('col_title'))}</th><th>${esc(at('col_status'))}</th><th>${esc(at('col_actions'))}</th></tr></thead>
          <tbody>
            ${state.workflow.map(w => `
              <tr>
                <td><strong>#${num(w.step_no)}</strong></td>
                <td><strong>${esc(field(w, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(w, 'description'))}</div></td>
                <td>
                  <select class="p-select" style="width:140px;" data-wf-status="${w.id}">
                    <option value="completed" ${w.status === 'completed' ? 'selected' : ''}>completed</option>
                    <option value="active" ${w.status === 'active' ? 'selected' : ''}>active</option>
                    <option value="upcoming" ${w.status === 'upcoming' ? 'selected' : ''}>upcoming</option>
                  </select>
                </td>
                <td>
                  <div class="p-actions">
                    <button type="button" class="p-btn p-btn-primary p-btn-sm" data-save-wf="${w.id}" title="Save Status"><i class="fas fa-save"></i></button>
                    <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-wf="${w.id}" title="Edit"><i class="fas fa-edit"></i></button>
                    <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-wf="${w.id}" title="Delete"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    document.getElementById('btn-add-wf').onclick = () => openWorkflowModal(null);
    box.querySelectorAll('[data-save-wf]').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.saveWf;
        const status = box.querySelector(`[data-wf-status="${id}"]`).value;
        try {
          await window.API.request(`/api/admin/workflow/${id}`, { method: 'PUT', body: { status } });
          toast(at('saved_ok'), 'success');
        } catch (err) { await handleAdminError(err); }
      };
    });
    box.querySelectorAll('[data-edit-wf]').forEach(b => {
      b.onclick = () => {
        const w = state.workflow.find(x => x.id === Number(b.dataset.editWf));
        if (w) openWorkflowModal(w);
      };
    });
    box.querySelectorAll('[data-del-wf]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/workflow/${b.dataset.delWf}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('workflow');
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openWorkflowModal(w = null) {
    const isEdit = !!w;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Step No.</label><input type="number" class="p-input" id="wf-no" value="${esc(w?.step_no ?? (state.workflow.length + 1))}" /></div>
        <div class="p-field"><label class="p-label">Status</label>
          <select class="p-select" id="wf-status">
            <option value="completed" ${w?.status === 'completed' ? 'selected' : ''}>completed</option>
            <option value="active" ${w?.status === 'active' ? 'selected' : ''}>active</option>
            <option value="upcoming" ${!w || w?.status === 'upcoming' ? 'selected' : ''}>upcoming</option>
          </select>
        </div>
        <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="wf-tne" value="${esc(w?.title_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="wf-ten" value="${esc(w?.title_en || '')}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" style="min-height:65px;" id="wf-dne">${esc(w?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Description (English)</label><textarea class="p-textarea" style="min-height:65px;" id="wf-den">${esc(w?.description_en || '')}</textarea></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-wf"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Step #${w.step_no}` : bi('नयाँ कार्यप्रवाह चरण', 'Add Workflow Step'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-wf').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        step_no: Number(gv('wf-no') || 1), status: gv('wf-status'),
        title_ne: gv('wf-tne') || gv('wf-ten'), title_en: gv('wf-ten') || gv('wf-tne'),
        description_ne: gv('wf-dne'), description_en: gv('wf-den')
      };
      try {
        await window.API.request(isEdit ? `/api/admin/workflow/${w.id}` : '/api/admin/workflow', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('workflow');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* 5f. Committees & Members */
  function renderCommitteesEditor(box) {
    const selected = state.committees.find(c => c.id === state.selectedCommitteeId) || state.committees[0];
    if (selected) state.selectedCommitteeId = selected.id;
    const members = selected ? (selected.members || []) : [];

    box.innerHTML = `
      <div class="p-between p-mb-2" style="gap:10px;">
        <div class="p-flex" style="flex-wrap:wrap;">
          <select class="p-select" id="committee-selector" style="min-width:260px;">
            ${state.committees.map(c => `<option value="${c.id}" ${selected && c.id === selected.id ? 'selected' : ''}>${esc(field(c, 'name'))} (${(c.members || []).length})</option>`).join('')}
          </select>
          <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-add-committee"><i class="fas fa-plus"></i> ${bi('नयाँ समिति', 'New Committee')}</button>
          ${selected ? `<button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-edit-committee"><i class="fas fa-edit"></i></button>
          <button type="button" class="p-btn p-btn-danger p-btn-sm" id="btn-del-committee"><i class="fas fa-trash"></i></button>` : ''}
        </div>
        ${selected ? `<button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-member"><i class="fas fa-user-plus"></i> ${bi('सदस्य थप्नुहोस्', 'Add Member')}</button>` : ''}
      </div>
      ${selected ? `
        <div class="p-table-wrap">
          <table class="p-table p-table-compact">
            <thead><tr><th>#</th><th>${esc(at('col_name'))}</th><th>${esc(at('col_role'))}</th><th>${bi('जिम्मेवारी / संस्था', 'Responsibility / Org')}</th><th>Phone / Email</th><th>${esc(at('col_actions'))}</th></tr></thead>
            <tbody>
              ${members.length ? members.map((m, idx) => `
                <tr>
                  <td>${num(idx + 1)}</td>
                  <td><strong>${esc(field(m, 'name'))}</strong> ${m.is_key_contact ? '<span class="p-badge p-badge-gold">Key</span>' : ''}</td>
                  <td>${esc(field(m, 'role'))}</td>
                  <td>${esc(field(m, 'responsibility') || field(m, 'organization') || '-')}</td>
                  <td>${esc(m.phone || '')}<div class="p-text-muted p-text-sm">${esc(m.email || '')}</div></td>
                  <td>
                    <div class="p-actions">
                      <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-mem="${m.id}"><i class="fas fa-edit"></i></button>
                      <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-mem="${m.id}"><i class="fas fa-trash"></i></button>
                    </div>
                  </td>
                </tr>`).join('') : `<tr><td colspan="6" class="p-empty">${bi('यस समितिमा सदस्य छैनन्।', 'No members in this committee.')}</td></tr>`}
            </tbody>
          </table>
        </div>` : `<div class="p-empty">${bi('कुनै समिति फेला परेन।', 'No committees found.')}</div>`}`;

    const sel = document.getElementById('committee-selector');
    if (sel) sel.onchange = (e) => { state.selectedCommitteeId = Number(e.target.value); renderCommitteesEditor(box); };
    document.getElementById('btn-add-committee').onclick = () => openCommitteeModal(null);
    if (selected) {
      document.getElementById('btn-edit-committee').onclick = () => openCommitteeModal(selected);
      document.getElementById('btn-del-committee').onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/committees/${selected.id}`, { method: 'DELETE' });
          state.selectedCommitteeId = null;
          toast(at('deleted_ok'), 'success');
          await loadProjectSubtab('committees');
        } catch (err) { await handleAdminError(err); }
      };
      document.getElementById('btn-add-member').onclick = () => openMemberModal(selected.id, null);
      box.querySelectorAll('[data-edit-mem]').forEach(b => {
        b.onclick = () => {
          const m = members.find(x => x.id === Number(b.dataset.editMem));
          if (m) openMemberModal(selected.id, m);
        };
      });
      box.querySelectorAll('[data-del-mem]').forEach(b => {
        b.onclick = async () => {
          if (!confirm(at('confirm_delete'))) return;
          try {
            await window.API.request(`/api/admin/committees/${selected.id}/members/${b.dataset.delMem}`, { method: 'DELETE' });
            toast(at('deleted_ok'), 'success');
            await loadProjectSubtab('committees');
          } catch (err) { await handleAdminError(err); }
        };
      });
    }
  }

  function openCommitteeModal(c = null) {
    const isEdit = !!c;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">समितिको नाम (नेपाली) *</label><input class="p-input" id="cm-nne" value="${esc(c?.name_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Committee Name (English) *</label><input class="p-input" id="cm-nen" value="${esc(c?.name_en || '')}" /></div>
        <div class="p-field"><label class="p-label">मुख्य भूमिका (नेपाली)</label><input class="p-input" id="cm-rne" value="${esc(c?.summary_role_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Summary Role (English)</label><input class="p-input" id="cm-ren" value="${esc(c?.summary_role_en || '')}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><textarea class="p-textarea" style="min-height:60px;" id="cm-dne">${esc(c?.description_ne || '')}</textarea></div>
        <div class="p-field"><label class="p-label">Description (English)</label><textarea class="p-textarea" style="min-height:60px;" id="cm-den">${esc(c?.description_en || '')}</textarea></div>
        <div class="p-field"><label class="p-label">कैफियत / Note (NE)</label><input class="p-input" id="cm-note-ne" value="${esc(c?.note_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Note (EN)</label><input class="p-input" id="cm-note-en" value="${esc(c?.note_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Icon Class</label><input class="p-input" id="cm-icon" value="${esc(c?.icon || 'fas fa-people-group')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="cm-sort" value="${esc(c?.sort_order ?? (state.committees.length + 1))}" /></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-cm"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Committee #${c.id}` : bi('नयाँ समिति थप्नुहोस्', 'Add Committee'), body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-cm').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        name_ne: gv('cm-nne') || gv('cm-nen'), name_en: gv('cm-nen') || gv('cm-nne'),
        summary_role_ne: gv('cm-rne'), summary_role_en: gv('cm-ren'),
        description_ne: gv('cm-dne'), description_en: gv('cm-den'),
        note_ne: gv('cm-note-ne'), note_en: gv('cm-note-en'),
        icon: gv('cm-icon') || 'fas fa-people-group', sort_order: Number(gv('cm-sort') || 10)
      };
      try {
        const res = await window.API.request(isEdit ? `/api/admin/committees/${c.id}` : '/api/admin/committees', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        if (!isEdit && res.committee?.id) state.selectedCommitteeId = res.committee.id;
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('committees');
      } catch (err) { await handleAdminError(err); }
    };
  }

  function openMemberModal(committeeId, m = null) {
    const isEdit = !!m;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">नाम (नेपाली) *</label><input class="p-input" id="m-nne" value="${esc(m?.name_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Name (English) *</label><input class="p-input" id="m-nen" value="${esc(m?.name_en || '')}" /></div>
        <div class="p-field"><label class="p-label">पद (नेपाली) *</label><input class="p-input" id="m-rne" value="${esc(m?.role_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Role (English) *</label><input class="p-input" id="m-ren" value="${esc(m?.role_en || '')}" /></div>
        <div class="p-field"><label class="p-label">जिम्मेवारी (नेपाली)</label><input class="p-input" id="m-resne" value="${esc(m?.responsibility_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Responsibility (English)</label><input class="p-input" id="m-resen" value="${esc(m?.responsibility_en || '')}" /></div>
        <div class="p-field"><label class="p-label">संस्था (NE)</label><input class="p-input" id="m-one" value="${esc(m?.organization_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Organization (EN)</label><input class="p-input" id="m-oen" value="${esc(m?.organization_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Phone</label><input class="p-input" id="m-phone" value="${esc(m?.phone || '')}" /></div>
        <div class="p-field"><label class="p-label">Email</label><input class="p-input" id="m-email" value="${esc(m?.email || '')}" /></div>
        <div class="p-field"><label class="p-label">कैफियत (NE)</label><input class="p-input" id="m-remne" value="${esc(m?.remarks_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Remarks (EN)</label><input class="p-input" id="m-remen" value="${esc(m?.remarks_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="m-sort" value="${esc(m?.sort_order ?? 50)}" /></div>
        <div class="p-field" style="justify-content:flex-end;">
          <label class="p-switch" style="margin-top:20px;"><input type="checkbox" id="m-key" ${m?.is_key_contact ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('मुख्य सम्पर्क व्यक्ति (Key Contact)', 'Key Contact')}</span></label>
        </div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-mem"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? 'Edit Committee Member' : bi('समिति सदस्य थप्नुहोस्', 'Add Committee Member'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-mem').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        name_ne: gv('m-nne'), name_en: gv('m-nen'),
        role_ne: gv('m-rne'), role_en: gv('m-ren'),
        responsibility_ne: gv('m-resne'), responsibility_en: gv('m-resen'),
        organization_ne: gv('m-one'), organization_en: gv('m-oen'),
        phone: gv('m-phone'), email: gv('m-email'),
        remarks_ne: gv('m-remne'), remarks_en: gv('m-remen'),
        is_key_contact: document.getElementById('m-key').checked,
        sort_order: Number(gv('m-sort') || 50)
      };
      try {
        const url = isEdit ? `/api/admin/committees/${committeeId}/members/${m.id}` : `/api/admin/committees/${committeeId}/members`;
        await window.API.request(url, { method: isEdit ? 'PUT' : 'POST', body: payload });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadProjectSubtab('committees');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 6. CUSTOM DATASETS MANAGER ==================== */
  async function loadCustomSections() {
    const box = document.getElementById('custom-sections-container');
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;
    const res = await window.API.request('/api/admin/custom-sections');
    state.customSections = res.sections || [];
    if (!state.selectedSectionId && state.customSections.length) {
      state.selectedSectionId = state.customSections[0].id;
    }
    if (state.selectedSectionId && !state.customSections.some(s => s.id === state.selectedSectionId)) {
      state.selectedSectionId = state.customSections[0]?.id || null;
    }
    renderCustomSections(box);
  }

  function renderCustomSections(box) {
    if (!state.customSections.length) {
      box.innerHTML = `
        <div class="p-empty">
          <i class="fas fa-table-columns"></i>
          <p>${bi('अहिलेसम्म कुनै कस्टम डेटासेट सेक्सन बनाइएको छैन। माथि "नयाँ सेक्सन बनाउनुहोस्" थिच्नुहोस्।', 'No custom sections yet. Click "New Section" above to create dynamic tables, cards, or key-value datasets.')}</p>
        </div>`;
      return;
    }
    const sel = state.customSections.find(s => s.id === state.selectedSectionId) || state.customSections[0];
    const cols = Array.isArray(sel.columns) ? sel.columns : [];
    const entries = Array.isArray(sel.entries) ? sel.entries : [];

    box.innerHTML = `
      <div class="custom-sections-layout">
        <div class="custom-section-list">
          ${state.customSections.map(s => `
            <button type="button" class="custom-section-item ${s.id === sel.id ? 'active' : ''}" data-sel-cs="${s.id}">
              <strong>${esc(field(s, 'title'))}</strong>
              <div class="meta">
                <span class="p-badge p-badge-user">${esc(s.target_page || 'index')}</span>
                <span class="p-badge p-badge-neutral">${esc(s.display_style || 'table')}</span>
                <span>${(s.entries || []).length} rows</span>
                ${s.is_visible === 0 ? `<span class="p-badge p-badge-inactive">${bi('लुकेको', 'Hidden')}</span>` : ''}
              </div>
            </button>`).join('')}
        </div>

        <div>
          <div class="p-card" style="box-shadow:none; border:1px solid var(--p-border);">
            <div class="p-card-header">
              <div>
                <h4 style="margin:0; color:var(--p-primary-dark);">${esc(field(sel, 'title'))}</h4>
                <div class="p-text-muted p-text-sm"><code>${esc(sel.slug)}</code> · Page: <strong>${esc(sel.target_page)}</strong> · Style: <strong>${esc(sel.display_style)}</strong></div>
              </div>
              <div class="p-actions" style="flex-wrap:wrap;">
                <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-edit-cs"><i class="fas fa-sliders"></i> ${bi('सेक्सन / स्तम्भ', 'Edit Schema')}</button>
                <button type="button" class="p-btn p-btn-danger p-btn-sm" id="btn-del-cs"><i class="fas fa-trash"></i></button>
                <button type="button" class="p-btn p-btn-primary p-btn-sm" id="btn-add-cs-entry"><i class="fas fa-plus"></i> ${esc(at('btn_add_entry'))}</button>
              </div>
            </div>
            <div class="p-card-body">
              ${field(sel, 'description') ? `<p class="p-text-muted p-mb-2">${esc(field(sel, 'description'))}</p>` : ''}
              <div class="p-table-wrap">
                <table class="p-table p-table-compact">
                  <thead>
                    <tr>
                      <th>#</th>
                      ${cols.map(col => `<th>${esc(lang() === 'ne' ? (col.label_ne || col.label_en || col.key) : (col.label_en || col.label_ne || col.key))}${col.visible === false ? ' <span class="p-text-muted">(hidden)</span>' : ''}</th>`).join('')}
                      <th>${esc(at('col_visible'))}</th>
                      <th>${esc(at('col_actions'))}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${entries.length ? entries.map((en, idx) => {
                      const d = en.data || {};
                      return `
                        <tr>
                          <td>${num(idx + 1)}</td>
                          ${cols.map(col => {
                            const val = d[col.key] ?? '';
                            if (col.type === 'link' && val) return `<td><a href="${esc(val)}" target="_blank" rel="noopener" class="p-btn p-btn-outline p-btn-sm"><i class="fas fa-link"></i></a></td>`;
                            if (col.type === 'badge' && val) return `<td><span class="p-badge p-badge-gold">${esc(val)}</span></td>`;
                            return `<td>${esc(val)}</td>`;
                          }).join('')}
                          <td>${en.is_visible === 0 ? `<span class="p-badge p-badge-inactive">${bi('लुकेको', 'Hidden')}</span>` : `<span class="p-badge p-badge-active">${bi('खुला', 'Visible')}</span>`}</td>
                          <td>
                            <div class="p-actions">
                              <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-cse="${en.id}"><i class="fas fa-edit"></i></button>
                              <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-cse="${en.id}"><i class="fas fa-trash"></i></button>
                            </div>
                          </td>
                        </tr>`;
                    }).join('') : `<tr><td colspan="${cols.length + 3}" class="p-empty">${bi('कुनै प्रविष्टि छैन।', 'No entries yet. Click "Add Entry".')}</td></tr>`}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    box.querySelectorAll('[data-sel-cs]').forEach(btn => {
      btn.onclick = () => { state.selectedSectionId = Number(btn.dataset.selCs); renderCustomSections(box); };
    });
    document.getElementById('btn-edit-cs').onclick = () => openCustomSectionModal(sel);
    document.getElementById('btn-del-cs').onclick = async () => {
      if (!confirm(at('confirm_delete'))) return;
      try {
        await window.API.request(`/api/admin/custom-sections/${sel.id}`, { method: 'DELETE' });
        state.selectedSectionId = null;
        toast(at('deleted_ok'), 'success');
        await loadCustomSections();
      } catch (err) { await handleAdminError(err); }
    };
    document.getElementById('btn-add-cs-entry').onclick = () => openCustomEntryModal(sel, null);
    box.querySelectorAll('[data-edit-cse]').forEach(b => {
      b.onclick = () => {
        const entry = entries.find(x => x.id === Number(b.dataset.editCse));
        if (entry) openCustomEntryModal(sel, entry);
      };
    });
    box.querySelectorAll('[data-del-cse]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/custom-sections/${sel.id}/entries/${b.dataset.delCse}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadCustomSections();
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openCustomSectionModal(sec = null) {
    const isEdit = !!sec;
    let draftCols = Array.isArray(sec?.columns) && sec.columns.length
      ? sec.columns.map(c => ({ ...c }))
      : [{ key: 'label', label_ne: 'शीर्षक', label_en: 'Label', type: 'text', visible: true }, { key: 'value', label_ne: 'मान', label_en: 'Value', type: 'text', visible: true }];

    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">शीर्षक (नेपाली) *</label><input class="p-input" id="cs-tne" value="${esc(sec?.title_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Title (English) *</label><input class="p-input" id="cs-ten" value="${esc(sec?.title_en || '')}" /></div>
        <div class="p-field"><label class="p-label">Slug *</label><input class="p-input" id="cs-slug" value="${esc(sec?.slug || '')}" placeholder="e.g. compensation_rates" /></div>
        <div class="p-field"><label class="p-label">Target Page</label>
          <select class="p-select" id="cs-page">
            ${['index', 'about', 'progress', 'map', 'documents'].map(pg => `<option value="${pg}" ${(sec?.target_page || 'about') === pg ? 'selected' : ''}>${pg}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">Display Style</label>
          <select class="p-select" id="cs-style">
            ${['table', 'cards', 'key_value'].map(st => `<option value="${st}" ${(sec?.display_style || 'table') === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="cs-sort" value="${esc(sec?.sort_order ?? (state.customSections.length + 1))}" /></div>
        <div class="p-field"><label class="p-label">विवरण (नेपाली)</label><input class="p-input" id="cs-dne" value="${esc(sec?.description_ne || '')}" /></div>
        <div class="p-field"><label class="p-label">Description (English)</label><input class="p-input" id="cs-den" value="${esc(sec?.description_en || '')}" /></div>
        <div class="p-field p-field-full">
          <label class="p-switch"><input type="checkbox" id="cs-vis" ${!isEdit || sec.is_visible !== 0 ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सार्वजनिक वेबसाइटमा देखाउने', 'Visible Publicly')}</span></label>
        </div>
      </div>

      <div class="p-mt-2" style="border-top:1px solid var(--p-border); padding-top:14px;">
        <div class="p-between">
          <strong><i class="fas fa-columns"></i> ${bi('स्तम्भ निर्माता (Column Builder)', 'Dynamic Column Builder')}</strong>
          <button type="button" class="p-btn p-btn-outline p-btn-sm" id="cs-add-col"><i class="fas fa-plus"></i> ${bi('स्तम्भ थप्नुहोस्', 'Add Column')}</button>
        </div>
        <div class="col-builder-list" id="cs-col-builder"></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-cs"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Section: ${sec.slug}` : at('btn_add_section'), body, footer, 'p-modal-xl');

    const colWrap = document.getElementById('cs-col-builder');
    const syncDraftFromDom = () => {
      colWrap.querySelectorAll('.col-builder-row').forEach((row, idx) => {
        if (!draftCols[idx]) return;
        draftCols[idx].key = row.querySelector('.cb-key').value.trim();
        draftCols[idx].label_ne = row.querySelector('.cb-lne').value.trim();
        draftCols[idx].label_en = row.querySelector('.cb-len').value.trim();
        draftCols[idx].type = row.querySelector('.cb-type').value;
        draftCols[idx].visible = row.querySelector('.cb-vis').checked;
      });
    };
    const renderCols = () => {
      colWrap.innerHTML = draftCols.map((c, idx) => `
        <div class="col-builder-row">
          <input class="p-input cb-key" placeholder="key (snake_case)" value="${esc(c.key || '')}" />
          <input class="p-input cb-lne" placeholder="Label (NE)" value="${esc(c.label_ne || '')}" />
          <input class="p-input cb-len" placeholder="Label (EN)" value="${esc(c.label_en || '')}" />
          <select class="p-select cb-type">
            ${['text', 'number', 'area', 'badge', 'link'].map(t => `<option value="${t}" ${(c.type || 'text') === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
          <label class="p-checkbox" style="margin:0; font-size:0.78rem;"><input type="checkbox" class="cb-vis" ${c.visible !== false ? 'checked' : ''} /> Show</label>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-col-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Up"><i class="fas fa-arrow-up"></i></button>
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-col-dn="${idx}" ${idx === draftCols.length - 1 ? 'disabled' : ''} title="Move Down"><i class="fas fa-arrow-down"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-col-rm="${idx}" ${draftCols.length <= 1 ? 'disabled' : ''} title="Remove"><i class="fas fa-times"></i></button>
          </div>
        </div>`).join('');
      colWrap.querySelectorAll('[data-col-up]').forEach(b => {
        b.onclick = () => { syncDraftFromDom(); const i = Number(b.dataset.colUp); [draftCols[i - 1], draftCols[i]] = [draftCols[i], draftCols[i - 1]]; renderCols(); };
      });
      colWrap.querySelectorAll('[data-col-dn]').forEach(b => {
        b.onclick = () => { syncDraftFromDom(); const i = Number(b.dataset.colDn); [draftCols[i], draftCols[i + 1]] = [draftCols[i + 1], draftCols[i]]; renderCols(); };
      });
      colWrap.querySelectorAll('[data-col-rm]').forEach(b => {
        b.onclick = () => { syncDraftFromDom(); draftCols.splice(Number(b.dataset.colRm), 1); renderCols(); };
      });
    };
    renderCols();

    document.getElementById('cs-add-col').onclick = () => {
      syncDraftFromDom();
      draftCols.push({ key: `col_${draftCols.length + 1}`, label_ne: '', label_en: '', type: 'text', visible: true });
      renderCols();
    };
    if (!isEdit) {
      document.getElementById('cs-ten').addEventListener('blur', (e) => {
        const slugEl = document.getElementById('cs-slug');
        if (!slugEl.value.trim() && e.target.value.trim()) {
          slugEl.value = e.target.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        }
      });
    }
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-cs').onclick = async () => {
      syncDraftFromDom();
      const gv = id => document.getElementById(id).value.trim();
      const cleanCols = draftCols.filter(c => c.key).map(c => ({
        key: c.key.replace(/[^a-zA-Z0-9_]/g, '_'),
        label_ne: c.label_ne || c.label_en || c.key,
        label_en: c.label_en || c.label_ne || c.key,
        type: c.type || 'text',
        visible: c.visible !== false
      }));
      if (!gv('cs-tne') && !gv('cs-ten')) { toast(bi('शीर्षक अनिवार्य छ।', 'Title is required.'), 'error'); return; }
      if (!cleanCols.length) { toast(bi('कम्तिमा १ स्तम्भ राख्नुहोस्।', 'Add at least 1 column.'), 'error'); return; }
      const slug = (gv('cs-slug') || gv('cs-ten') || `section_${Date.now()}`).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '');
      const payload = {
        slug, title_ne: gv('cs-tne') || gv('cs-ten'), title_en: gv('cs-ten') || gv('cs-tne'),
        description_ne: gv('cs-dne'), description_en: gv('cs-den'),
        target_page: gv('cs-page'), display_style: gv('cs-style'),
        columns: cleanCols, sort_order: Number(gv('cs-sort') || 10),
        is_visible: document.getElementById('cs-vis').checked
      };
      try {
        const res = await window.API.request(isEdit ? `/api/admin/custom-sections/${sec.id}` : '/api/admin/custom-sections', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        if (!isEdit && res.section?.id) state.selectedSectionId = res.section.id;
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadCustomSections();
      } catch (err) { await handleAdminError(err); }
    };
  }

  function openCustomEntryModal(sec, entry = null) {
    const isEdit = !!entry;
    const cols = Array.isArray(sec.columns) ? sec.columns : [];
    const data = entry?.data || {};
    const body = `
      <div class="p-form-grid">
        ${cols.map(c => {
          const val = data[c.key] ?? '';
          const type = c.type === 'number' ? 'number' : (c.type === 'link' ? 'url' : 'text');
          const lbl = lang() === 'ne' ? (c.label_ne || c.label_en || c.key) : (c.label_en || c.label_ne || c.key);
          return `
            <div class="p-field">
              <label class="p-label">${esc(lbl)} <span class="p-text-muted">(${esc(c.type || 'text')})</span></label>
              <input type="${type}" ${type === 'number' ? 'step="any"' : ''} class="p-input" data-cse-key="${esc(c.key)}" data-cse-type="${esc(c.type || 'text')}" value="${esc(val)}" />
              ${c.type === 'area' ? `<div class="p-text-muted p-text-sm" data-area-hint="${esc(c.key)}"></div>` : ''}
            </div>`;
        }).join('')}
        <div class="p-field"><label class="p-label">Sort Order</label><input type="number" class="p-input" id="cse-sort" value="${esc(entry?.sort_order ?? 10)}" /></div>
        <div class="p-field" style="justify-content:flex-end;">
          <label class="p-switch" style="margin-top:20px;"><input type="checkbox" id="cse-vis" ${!isEdit || entry.is_visible !== 0 ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सार्वजनिक देखाउने', 'Visible Publicly')}</span></label>
        </div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-cse"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Entry #${entry.id}` : at('btn_add_entry'), body, footer, 'p-modal-lg');

    document.querySelectorAll('[data-cse-type="area"]').forEach(inp => {
      const hint = document.querySelector(`[data-area-hint="${inp.dataset.cseKey}"]`);
      const upd = () => {
        const sqm = parseSqmSafe(inp.value);
        if (hint) hint.textContent = sqm > 0 ? `RAPD: ${sqmToRapdSafe(sqm).en || '-'} | BKD: ${sqmToBkdSafe(sqm).en || '-'}` : '';
      };
      upd();
      inp.addEventListener('input', upd);
    });

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-cse').onclick = async () => {
      const payloadData = {};
      document.querySelectorAll('[data-cse-key]').forEach(inp => {
        payloadData[inp.dataset.cseKey] = inp.dataset.cseType === 'number' && inp.value !== '' ? Number(inp.value) : inp.value.trim();
      });
      const payload = {
        data: payloadData,
        sort_order: Number(document.getElementById('cse-sort').value || 10),
        is_visible: document.getElementById('cse-vis').checked
      };
      try {
        const url = isEdit ? `/api/admin/custom-sections/${sec.id}/entries/${entry.id}` : `/api/admin/custom-sections/${sec.id}/entries`;
        await window.API.request(url, { method: isEdit ? 'PUT' : 'POST', body: payload });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadCustomSections();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 7. NOTICES CRUD ==================== */
  async function loadNotices() {
    const res = await window.API.request('/api/admin/notices');
    state.notices = res.notices || [];
    renderNotices();
  }

  function renderNotices() {
    const tbody = document.getElementById('notices-tbody');
    if (!state.notices.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">${bi('कुनै सूचना फेला परेन।', 'No notices found.')}</td></tr>`;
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
          ${n.is_published === 0 ? `<span class="p-badge p-badge-inactive">${bi('ड्राफ्ट', 'Draft')}</span> ` : ''}
          ${n.is_ticker ? '<span class="p-badge p-badge-gold">Ticker</span> ' : ''}
          ${n.is_featured ? '<span class="p-badge p-badge-active">Featured</span>' : ''}
        </td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-notice="${n.id}"><i class="fas fa-edit"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-notice="${n.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('');

    tbody.querySelectorAll('[data-edit-notice]').forEach(b => {
      b.onclick = () => { const n = state.notices.find(x => x.id === Number(b.dataset.editNotice)); if (n) openNoticeModal(n); };
    });
    tbody.querySelectorAll('[data-del-notice]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/notices/${b.dataset.delNotice}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadNotices();
        } catch (err) { await handleAdminError(err); }
      };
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
          <div class="p-field"><label class="p-label">Published Date (AD)</label><input type="date" class="p-input" id="n-date-ad" value="${esc(n?.date_ad || '')}" /></div>
          <div class="p-field"><label class="p-label">Image URL</label><input class="p-input" id="n-img" value="${esc(n?.image_url || '')}" /></div>
          <div class="p-field"><label class="p-label">Tag (NE)</label><input class="p-input" id="n-tag-ne" value="${esc(n?.tag_ne || '')}" placeholder="सार्वजनिक सूचना" /></div>
          <div class="p-field"><label class="p-label">Tag (EN)</label><input class="p-input" id="n-tag-en" value="${esc(n?.tag_en || '')}" placeholder="Public Notice" /></div>
          <div class="p-field"><label class="p-label">Location (NE)</label><input class="p-input" id="n-loc-ne" value="${esc(n?.location_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Location (EN)</label><input class="p-input" id="n-loc-en" value="${esc(n?.location_en || '')}" /></div>
          <div class="p-field"><label class="p-label">Note (NE)</label><input class="p-input" id="n-note-ne" value="${esc(n?.note_ne || '')}" /></div>
          <div class="p-field"><label class="p-label">Note (EN)</label><input class="p-input" id="n-note-en" value="${esc(n?.note_en || '')}" /></div>
          <div class="p-field p-field-full"><label class="p-label">विस्तृत विवरण (नेपाली) *</label><textarea class="p-textarea" id="n-content-ne" required>${esc(n?.content_ne || '')}</textarea></div>
          <div class="p-field p-field-full"><label class="p-label">Full Content (English) *</label><textarea class="p-textarea" id="n-content-en" required>${esc(n?.content_en || '')}</textarea></div>
          <div class="p-field p-field-full p-checkbox-row">
            <label class="p-checkbox"><input type="checkbox" id="n-published" ${!isEdit || n.is_published !== 0 ? 'checked' : ''} /> Published</label>
            <label class="p-checkbox"><input type="checkbox" id="n-ticker" ${n?.is_ticker ? 'checked' : ''} /> Official Notice Ticker</label>
            <label class="p-checkbox"><input type="checkbox" id="n-featured" ${n?.is_featured ? 'checked' : ''} /> Featured on Home</label>
          </div>
        </div>
      </form>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-notice"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Notice #${n.id}` : at('btn_add_notice'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-notice').onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const payload = {
        title_ne: gv('n-title-ne'), title_en: gv('n-title-en'),
        summary_ne: gv('n-summary-ne'), summary_en: gv('n-summary-en'),
        content_ne: gv('n-content-ne'), content_en: gv('n-content-en'),
        category: gv('n-category'), date_bs: gv('n-date-bs'), date_ad: gv('n-date-ad'),
        image_url: gv('n-img'), tag_ne: gv('n-tag-ne'), tag_en: gv('n-tag-en'),
        location_ne: gv('n-loc-ne'), location_en: gv('n-loc-en'),
        note_ne: gv('n-note-ne'), note_en: gv('n-note-en'),
        is_published: document.getElementById('n-published').checked,
        is_ticker: document.getElementById('n-ticker').checked,
        is_featured: document.getElementById('n-featured').checked
      };
      try {
        await window.API.request(isEdit ? `/api/admin/notices/${n.id}` : '/api/admin/notices', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadNotices();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 8. DOCUMENTS UPLOAD & CRUD ==================== */
  async function loadDocuments() {
    const res = await window.API.request('/api/admin/documents');
    state.documents = res.documents || [];
    renderDocuments();
  }

  function renderDocuments() {
    const tbody = document.getElementById('documents-tbody');
    if (!state.documents.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">${bi('कुनै दस्तावेज छैन।', 'No documents found.')}</td></tr>`;
      return;
    }
    tbody.innerHTML = state.documents.map(d => `
      <tr>
        <td>#${d.id}</td>
        <td><strong>${esc(field(d, 'title'))}</strong><div class="p-text-muted p-text-sm">${esc(field(d, 'description')).slice(0, 80)}</div></td>
        <td><span class="p-badge p-badge-user">${esc(d.category)}</span></td>
        <td>${d.file_url ? `<a href="${esc(d.file_url)}" target="_blank" rel="noopener noreferrer" class="p-btn p-btn-outline p-btn-sm"><i class="fas ${/^https?:\/\//i.test(d.file_url) ? 'fa-external-link-alt' : 'fa-download'}"></i> ${esc(d.file_size || (/^https?:\/\//i.test(d.file_url) ? 'Link' : 'Open'))}</a>` : '-'}</td>
        <td>${esc(d.published_date_bs || '')}</td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-doc="${d.id}"><i class="fas fa-edit"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-doc="${d.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-edit-doc]').forEach(b => {
      b.onclick = () => { const d = state.documents.find(x => x.id === Number(b.dataset.editDoc)); if (d) openDocumentModal(d); };
    });
    tbody.querySelectorAll('[data-del-doc]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/documents/${b.dataset.delDoc}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadDocuments();
        } catch (err) { await handleAdminError(err); }
      };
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
            <select class="p-select" id="d-category">${buildCategorySelectOptions(DOC_PRESET_CATEGORIES, state.documents, d?.category || 'publication')}</select>
            <input class="p-input p-mt-1 p-hidden" id="d-category-custom" placeholder="${bi('नयाँ वर्ग लेख्नुहोस् (slug)...', 'Enter custom category...')}" />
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
            </div>
          </div>
          <div class="p-field p-field-full"><label class="p-checkbox"><input type="checkbox" id="d-featured" ${d?.is_featured ? 'checked' : ''} /> Featured Document</label></div>
        </div>
      </form>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-doc"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Document #${d.id}` : at('btn_upload_doc'), body, footer, 'p-modal-lg');

    const catSel = document.getElementById('d-category');
    const catCustom = document.getElementById('d-category-custom');
    catSel.addEventListener('change', () => {
      catCustom.classList.toggle('p-hidden', catSel.value !== '__custom__');
      if (catSel.value === '__custom__') catCustom.focus();
    });
    document.querySelectorAll('input[name="d-source-type"]').forEach(r => {
      r.addEventListener('change', () => {
        const isLink = r.value === 'link' && r.checked;
        document.getElementById('d-source-file-wrap').classList.toggle('p-hidden', isLink);
        document.getElementById('d-source-link-wrap').classList.toggle('p-hidden', !isLink);
      });
    });

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-doc').onclick = async () => {
      const category = catSel.value === '__custom__' ? (catCustom.value.trim() || 'publication') : catSel.value;
      const sourceType = document.querySelector('input[name="d-source-type"]:checked')?.value || 'file';
      const fd = new FormData();
      fd.append('title_ne', document.getElementById('d-title-ne').value.trim());
      fd.append('title_en', document.getElementById('d-title-en').value.trim());
      fd.append('category', category);
      fd.append('published_date_bs', document.getElementById('d-date-bs').value.trim());
      fd.append('description_ne', document.getElementById('d-desc-ne').value.trim());
      fd.append('description_en', document.getElementById('d-desc-en').value.trim());
      fd.append('is_featured', document.getElementById('d-featured').checked ? '1' : '0');
      if (sourceType === 'file') {
        const fileInput = document.getElementById('d-file');
        if (fileInput.files && fileInput.files[0]) fd.append('file', fileInput.files[0]);
      } else {
        const linkVal = document.getElementById('d-file-url').value.trim();
        fd.append('file_url', linkVal);
        if (linkVal) fd.append('mime_type', /\.pdf(\?|$)/i.test(linkVal) ? 'application/pdf' : 'text/html');
      }
      try {
        await window.API.request(isEdit ? `/api/admin/documents/${d.id}` : '/api/admin/documents', {
          method: isEdit ? 'PUT' : 'POST', body: fd
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadDocuments();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 9. PHOTO GALLERY ==================== */
  async function loadGallery() {
    const res = await window.API.request('/api/admin/gallery');
    state.photos = res.photos || [];
    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById('admin-gallery-grid');
    if (!state.photos.length) {
      grid.innerHTML = `<div class="p-empty"><i class="far fa-images"></i><p>${bi('कुनै फोटो फेला परेन।', 'No photos found.')}</p></div>`;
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
      </div>`).join('');
    grid.querySelectorAll('[data-edit-photo]').forEach(b => {
      b.onclick = () => { const p = state.photos.find(x => x.id === Number(b.dataset.editPhoto)); if (p) openPhotoModal(p); };
    });
    grid.querySelectorAll('[data-del-photo]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/gallery/${b.dataset.delPhoto}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadGallery();
        } catch (err) { await handleAdminError(err); }
      };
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
            <select class="p-select" id="ph-cat">${buildCategorySelectOptions(GALLERY_PRESET_CATEGORIES, state.photos, p?.category || 'site')}</select>
            <input class="p-input p-mt-1 p-hidden" id="ph-cat-custom" placeholder="${bi('नयाँ वर्ग लेख्नुहोस्...', 'Enter custom category...')}" />
          </div>
          <div class="p-field"><label class="p-label">Featured</label>
            <label class="p-checkbox p-mt-1"><input type="checkbox" id="ph-featured" ${p?.is_featured ? 'checked' : ''} /> Featured Photo</label>
          </div>
          ${!isEdit ? `<div class="p-field p-field-full"><label class="p-label">Select Image File *</label><input type="file" class="p-input" id="ph-file" accept="image/*" required /></div>` : ''}
        </div>
      </form>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-photo"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit Photo #${p.id}` : at('btn_upload_photo'), body, footer);

    const catSel = document.getElementById('ph-cat');
    const catCustom = document.getElementById('ph-cat-custom');
    catSel.addEventListener('change', () => {
      catCustom.classList.toggle('p-hidden', catSel.value !== '__custom__');
      if (catSel.value === '__custom__') catCustom.focus();
    });

    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-save-photo').onclick = async () => {
      const category = catSel.value === '__custom__' ? (catCustom.value.trim() || 'site') : catSel.value;
      try {
        if (isEdit) {
          await window.API.request(`/api/admin/gallery/${p.id}`, {
            method: 'PUT',
            body: {
              caption_ne: document.getElementById('ph-cap-ne').value.trim(),
              caption_en: document.getElementById('ph-cap-en').value.trim(),
              title_ne: document.getElementById('ph-cap-ne').value.trim(),
              title_en: document.getElementById('ph-cap-en').value.trim(),
              category, is_featured: document.getElementById('ph-featured').checked
            }
          });
        } else {
          const fileInput = document.getElementById('ph-file');
          if (!fileInput.files || !fileInput.files[0]) { toast('Please select an image file.', 'error'); return; }
          const fd = new FormData();
          fd.append('photo', fileInput.files[0]);
          fd.append('caption_ne', document.getElementById('ph-cap-ne').value.trim());
          fd.append('caption_en', document.getElementById('ph-cap-en').value.trim());
          fd.append('title_ne', document.getElementById('ph-cap-ne').value.trim());
          fd.append('title_en', document.getElementById('ph-cap-en').value.trim());
          fd.append('category', category);
          fd.append('is_featured', document.getElementById('ph-featured').checked ? '1' : '0');
          await window.API.request('/api/admin/gallery', { method: 'POST', body: fd });
        }
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadGallery();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 10. GRIEVANCES INBOX ==================== */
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
      tbody.innerHTML = `<tr><td colspan="6" class="p-empty">${bi('कुनै गुनासो फेला परेन।', 'No grievances found.')}</td></tr>`;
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
        <td><strong>${esc(g.subject)}</strong><div class="p-text-muted p-text-sm">${esc(g.message).slice(0, 90)}</div></td>
        <td>${statusBadge(g.status)}</td>
        <td>${esc((g.created_at || '').slice(0, 10))}</td>
        <td>
          <div class="p-actions">
            <button type="button" class="p-btn p-btn-primary p-btn-sm" data-reply-g="${g.id}"><i class="fas fa-reply"></i></button>
            <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-g="${g.id}"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('');

    tbody.querySelectorAll('[data-reply-g]').forEach(btn => {
      btn.onclick = () => { const g = state.grievances.find(x => x.id === Number(btn.dataset.replyG)); if (g) openGrievanceModal(g); };
    });
    tbody.querySelectorAll('[data-del-g]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(at('confirm_delete'))) return;
        try {
          await window.API.request(`/api/admin/grievances/${btn.dataset.delG}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadOverview();
          await loadGrievances();
        } catch (err) { await handleAdminError(err); }
      };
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
          ${GRIEVANCE_STATUSES.map(s => `<option value="${s}" ${g.status === s ? 'selected' : ''}>${esc(at(`status_${s}`))} (${s})</option>`).join('')}
        </select>
      </div>
      <div class="p-field">
        <label class="p-label">${bi('आधिकारिक जवाफ', 'Official Admin Reply')}</label>
        <textarea class="p-textarea" id="gm-reply" placeholder="Write official reply to the citizen...">${esc(g.admin_reply || '')}</textarea>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-danger" id="modal-del-g" style="margin-right:auto;"><i class="fas fa-trash"></i> ${esc(at('btn_delete'))}</button>
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-success" id="modal-save-g"><i class="fas fa-paper-plane"></i> ${esc(at('btn_save'))}</button>`;
    openModal(`Grievance ${g.ticket_no}`, body, footer);
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    document.getElementById('modal-del-g').onclick = async () => {
      if (!confirm(at('confirm_delete'))) return;
      try {
        await window.API.request(`/api/admin/grievances/${g.id}`, { method: 'DELETE' });
        closeModal();
        toast(at('deleted_ok'), 'success');
        await loadOverview();
        if (activeTab === 'grievances') await loadGrievances();
      } catch (err) { await handleAdminError(err); }
    };
    document.getElementById('modal-save-g').onclick = async () => {
      try {
        await window.API.request(`/api/admin/grievances/${g.id}`, {
          method: 'PUT',
          body: { status: document.getElementById('gm-status').value, admin_reply: document.getElementById('gm-reply').value.trim() }
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadOverview();
        if (activeTab === 'grievances') await loadGrievances();
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== 11. USERS & ROLES (ADMIN ONLY) ==================== */
  async function loadUsers() {
    const params = new URLSearchParams();
    const q = document.getElementById('user-filter-q')?.value.trim();
    const role = document.getElementById('user-filter-role')?.value;
    const category = document.getElementById('user-filter-category')?.value;
    const status = document.getElementById('user-filter-status')?.value;
    if (q) params.set('q', q);
    if (role) params.set('role', role);
    if (category) params.set('category', category);
    if (status) params.set('status', status);
    const qs = params.toString();
    const res = await window.API.request(`/api/admin/users${qs ? `?${qs}` : ''}`);
    state.users = res.users || [];
    renderUsers();
  }

  function renderUsers() {
    const tbody = document.getElementById('users-tbody');
    if (!state.users.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="p-empty">${bi('कुनै प्रयोगकर्ता फेला परेन।', 'No users found.')}</td></tr>`;
      return;
    }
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
          <td>${roleBadge(u.role)}</td>
          <td><span class="p-badge p-badge-${u.is_active ? 'active' : 'inactive'}">${u.is_active ? 'Active' : 'Inactive'}</span></td>
          <td>
            <div class="p-actions">
              <button type="button" class="p-btn p-btn-outline p-btn-sm" data-edit-user="${u.id}" title="${esc(at('btn_edit'))}"><i class="fas fa-edit"></i></button>
              <button type="button" class="p-btn ${u.is_active ? 'p-btn-outline' : 'p-btn-success'} p-btn-sm" data-toggle-active="${u.id}" title="${u.is_active ? 'Disable' : 'Enable'}"><i class="fas ${u.is_active ? 'fa-ban' : 'fa-check'}"></i></button>
              <button type="button" class="p-btn p-btn-danger p-btn-sm" data-del-user="${u.id}" title="${esc(at('btn_delete'))}"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-edit-user]').forEach(btn => {
      btn.onclick = () => {
        const u = state.users.find(x => x.id === Number(btn.dataset.editUser));
        if (u) openUserModal(u);
      };
    });
    tbody.querySelectorAll('[data-toggle-active]').forEach(btn => {
      btn.onclick = async () => {
        const u = state.users.find(x => x.id === Number(btn.dataset.toggleActive));
        if (!u) return;
        const nextActive = !u.is_active;
        const activeAdmins = state.users.filter(x => x.role === 'admin' && x.is_active).length;
        if (u.role === 'admin' && !nextActive && activeAdmins <= 1) {
          toast(bi('अन्तिम सक्रिय प्रशासक (Admin) खाता निष्क्रिय गर्न मिल्दैन।', 'Cannot disable the last active administrator.'), 'error');
          return;
        }
        if (adminUser && u.id === adminUser.id && !nextActive && !confirm(bi('तपाईं आफ्नै खाता निष्क्रिय गर्दै हुनुहुन्छ। जारी राख्ने?', 'Disable your own account and sign out?'))) return;
        btn.disabled = true;
        try {
          const res = await window.API.request(`/api/admin/users/${u.id}`, { method: 'PUT', body: { is_active: nextActive } });
          if (res?.user && adminUser && res.user.id === adminUser.id && !res.user.is_active) {
            await window.API.logout();
            return;
          }
          toast(at('saved_ok'), 'success');
          await loadUsers();
        } catch (err) { await handleAdminError(err); }
        finally { btn.disabled = false; }
      };
    });
    tbody.querySelectorAll('[data-del-user]').forEach(btn => {
      btn.onclick = async () => {
        const u = state.users.find(x => x.id === Number(btn.dataset.delUser));
        if (!u) return;
        const activeAdmins = state.users.filter(x => x.role === 'admin' && x.is_active).length;
        if (u.role === 'admin' && u.is_active && activeAdmins <= 1) {
          toast(bi('अन्तिम सक्रिय प्रशासक मेटाउन मिल्दैन।', 'Cannot delete the last active administrator.'), 'error');
          return;
        }
        if (!confirm(bi(`"${u.name}" प्रयोगकर्ता खाता स्थायी रूपमा मेटाउने?`, `Permanently delete user "${u.name}"?`))) return;
        try {
          await window.API.request(`/api/admin/users/${u.id}`, { method: 'DELETE' });
          toast(at('deleted_ok'), 'success');
          await loadUsers();
        } catch (err) { await handleAdminError(err); }
      };
    });
  }

  function openUserModal(u = null) {
    const isEdit = !!u;
    const body = `
      <div class="p-form-grid">
        <div class="p-field"><label class="p-label">Full Name *</label><input class="p-input" id="u-name" required value="${esc(u?.name || '')}" /></div>
        <div class="p-field"><label class="p-label">Email *</label><input type="email" class="p-input" id="u-email" required value="${esc(u?.email || '')}" ${isEdit ? '' : ''} /></div>
        <div class="p-field"><label class="p-label">${isEdit ? bi('नयाँ पासवर्ड (वैकल्पिक)', 'New Password (optional reset)') : 'Password *'}</label><input type="password" class="p-input" id="u-pwd" minlength="6" placeholder="${isEdit ? bi('परिवर्तन नगर्न खाली छोड्नुहोस्', 'Leave blank to keep unchanged') : ''}" /></div>
        <div class="p-field"><label class="p-label">Phone</label><input class="p-input" id="u-phone" value="${esc(u?.phone || '')}" /></div>
        <div class="p-field"><label class="p-label">${esc(at('col_designation'))}</label>
          <select class="p-select" id="u-category">
            ${['sthaniya', 'landowner', 'janapratinidhi', 'technical', 'other'].map(c => `<option value="${c}" ${(u?.user_category || 'sthaniya') === c ? 'selected' : ''}>${esc(designationLabel(c))}</option>`).join('')}
          </select>
        </div>
        <div class="p-field"><label class="p-label">Role</label>
          <select class="p-select" id="u-role">
            <option value="user" ${(!u || u.role === 'user') ? 'selected' : ''}>Citizen (user)</option>
            <option value="officer" ${u?.role === 'officer' ? 'selected' : ''}>Project Officer (officer)</option>
            <option value="admin" ${u?.role === 'admin' ? 'selected' : ''}>Administrator (admin)</option>
          </select>
        </div>
        <div class="p-field"><label class="p-label">Ward No.</label><input class="p-input" id="u-ward" value="${esc(u?.ward_no || '')}" /></div>
        <div class="p-field"><label class="p-label">Kitta No.</label><input class="p-input" id="u-kitta" value="${esc(u?.land_kitta_no || u?.kitta_no || '')}" /></div>
        <div class="p-field"><label class="p-label">Land Area</label><input class="p-input" id="u-area" value="${esc(u?.land_area || '')}" /></div>
        <div class="p-field"><label class="p-label">Ward / Tole</label><input class="p-input" id="u-tole" value="${esc(u?.land_ward_tole || '')}" /></div>
        <div class="p-field"><label class="p-label">Lalpurja No.</label><input class="p-input" id="u-lalpurja" value="${esc(u?.lalpurja_no || '')}" /></div>
        <div class="p-field" style="justify-content:flex-end;">
          <label class="p-switch" style="margin-top:20px;"><input type="checkbox" id="u-active" ${!isEdit || u.is_active ? 'checked' : ''} /><span class="p-switch-track"></span><span>${bi('सक्रिय खाता (Active)', 'Active Account')}</span></label>
        </div>
        <div class="p-field p-field-full"><label class="p-label">Land Notes</label><textarea class="p-textarea" style="min-height:60px;" id="u-notes">${esc(u?.land_notes || '')}</textarea></div>
      </div>`;
    const footer = `
      <button type="button" class="p-btn p-btn-outline" id="modal-cancel-btn">${esc(at('btn_cancel'))}</button>
      <button type="button" class="p-btn p-btn-primary" id="modal-save-user"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>`;
    openModal(isEdit ? `Edit User #${u.id}` : at('btn_add_user'), body, footer, 'p-modal-lg');
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    const saveBtn = document.getElementById('modal-save-user');
    saveBtn.onclick = async () => {
      const gv = id => document.getElementById(id).value.trim();
      const pwd = document.getElementById('u-pwd').value;
      if (!gv('u-name') || !gv('u-email')) { toast(bi('नाम र इमेल अनिवार्य छ।', 'Name and email are required.'), 'error'); return; }
      if (!isEdit && pwd.length < 6) { toast(bi('पासवर्ड कम्तिमा ६ अक्षरको हुनु पर्छ।', 'Password must be at least 6 characters.'), 'error'); return; }
      if (isEdit && pwd && pwd.length < 6) { toast(bi('पासवर्ड कम्तिमा ६ अक्षरको हुनु पर्छ।', 'New password must be at least 6 characters.'), 'error'); return; }
      const payload = {
        name: gv('u-name'), email: gv('u-email'), phone: gv('u-phone'),
        user_category: gv('u-category'), role: gv('u-role'),
        ward_no: gv('u-ward'), kitta_no: gv('u-kitta'), land_kitta_no: gv('u-kitta'),
        land_area: gv('u-area'), land_ward_tole: gv('u-tole'), lalpurja_no: gv('u-lalpurja'),
        land_notes: gv('u-notes'), is_active: document.getElementById('u-active').checked
      };
      if (pwd) payload.password = pwd;
      saveBtn.disabled = true;
      try {
        await window.API.request(isEdit ? `/api/admin/users/${u.id}` : '/api/admin/users', {
          method: isEdit ? 'PUT' : 'POST', body: payload
        });
        closeModal();
        toast(at('saved_ok'), 'success');
        await loadUsers();
      } catch (err) { await handleAdminError(err); }
      finally { saveBtn.disabled = false; }
    };
  }

  /* ==================== 12. DISPLAY & SITE SETTINGS (ADMIN ONLY) ==================== */
  async function loadDisplaySubtab(subtab) {
    activeDispTab = subtab;
    document.querySelectorAll('[data-disp-tab]').forEach(b => b.classList.toggle('active', b.dataset.dispTab === subtab));
    const box = document.getElementById('display-subtab-content');
    box.innerHTML = `<div class="p-empty"><i class="fas fa-spinner fa-spin"></i></div>`;
    try {
      if (subtab === 'visibility') {
        const res = await window.API.request('/api/admin/display-settings');
        state.displayConfig = res.displayConfig || {};
        renderDisplaySettings(box);
      } else {
        const res = await window.API.request('/api/admin/settings');
        state.settings = res.settings || {};
        state.settingsRows = res.rows || [];
        renderSettingsEditor(box);
      }
    } catch (err) {
      if (err && (err.status === 401 || err.status === 403)) { await handleAdminError(err); return; }
      box.innerHTML = `<div class="p-alert p-alert-error">${esc(err.message)}</div>`;
    }
  }

  function renderDisplaySettings(box) {
    const cfg = state.displayConfig || {};
    box.innerHTML = `
      <form id="display-settings-form">
        <div class="p-toggle-grid">
          ${DISPLAY_GROUPS.map(g => `
            <div class="p-toggle-card">
              <div class="p-toggle-card-head"><i class="${g.icon}"></i> ${esc(lang() === 'ne' ? g.title_ne : g.title_en)}</div>
              <div class="p-toggle-card-body">
                ${g.items.map(item => `
                  <div class="p-switch-row">
                    <div class="row-label">
                      <strong>${esc(lang() === 'ne' ? item.ne : item.en)}</strong>
                      <small><code>${esc(item.key)}</code></small>
                    </div>
                    <label class="p-switch">
                      <input type="checkbox" data-dc-key="${esc(item.key)}" ${cfg[item.key] === false ? '' : 'checked'} />
                      <span class="p-switch-track"></span>
                    </label>
                  </div>`).join('')}
              </div>
            </div>`).join('')}
        </div>
        <div class="p-flex p-mt-3" style="justify-content:flex-end;">
          <button type="submit" class="p-btn p-btn-primary"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
        </div>
      </form>`;

    document.getElementById('display-settings-form').onsubmit = async (e) => {
      e.preventDefault();
      const displayConfig = {};
      box.querySelectorAll('[data-dc-key]').forEach(cb => { displayConfig[cb.dataset.dcKey] = cb.checked; });
      try {
        const res = await window.API.request('/api/admin/display-settings', { method: 'PUT', body: { displayConfig } });
        state.displayConfig = res.displayConfig || displayConfig;
        toast(at('saved_ok'), 'success');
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
    const seen = new Set(keys.map(k => k.key));
    state.settingsRows.forEach(r => {
      if (!seen.has(r.key) && r.key !== 'display_config') {
        keys.push({ key: r.key, label: r.key });
        seen.add(r.key);
      }
    });

    box.innerHTML = `
      <form id="settings-editor-form">
        <div class="p-table-wrap">
          <table class="p-table">
            <thead><tr><th>Setting Key</th><th>Nepali Value (नेपाली)</th><th>English Value</th></tr></thead>
            <tbody id="settings-tbody">
              ${keys.map(k => {
                const cur = state.settings[k.key] || { ne: '', en: '' };
                return `
                  <tr>
                    <td><strong>${esc(k.label)}</strong><div class="p-text-muted p-text-sm"><code>${esc(k.key)}</code></div></td>
                    <td><input class="p-input" data-set-ne="${esc(k.key)}" value="${esc(cur.ne || '')}" /></td>
                    <td><input class="p-input" data-set-en="${esc(k.key)}" value="${esc(cur.en || '')}" /></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="p-between p-mt-2">
          <button type="button" class="p-btn p-btn-outline p-btn-sm" id="btn-add-setting-key"><i class="fas fa-plus"></i> ${bi('नयाँ सेटिङ कुञ्जी थप्नुहोस्', 'Add Custom Setting Key')}</button>
          <button type="submit" class="p-btn p-btn-primary"><i class="fas fa-save"></i> ${esc(at('btn_save'))}</button>
        </div>
      </form>`;

    document.getElementById('btn-add-setting-key').onclick = () => {
      const k = (prompt(bi('नयाँ सेटिङ key नाम लेख्नुहोस् (जस्तै: office_hours):', 'Enter custom setting key (e.g. office_hours):')) || '')
        .trim().replace(/[^a-zA-Z0-9_.-]/g, '_');
      if (!k) return;
      if (keys.some(x => x.key === k)) { toast(bi('यो कुञ्जी पहिले नै छ।', 'Key already exists.'), 'info'); return; }
      keys.push({ key: k, label: k });
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${esc(k)}</strong><div class="p-text-muted p-text-sm"><code>${esc(k)}</code></div></td>
        <td><input class="p-input" data-set-ne="${esc(k)}" value="" /></td>
        <td><input class="p-input" data-set-en="${esc(k)}" value="" /></td>`;
      document.getElementById('settings-tbody').appendChild(tr);
    };

    document.getElementById('settings-editor-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {};
      keys.forEach(k => {
        const neEl = box.querySelector(`[data-set-ne="${k.key}"]`);
        const enEl = box.querySelector(`[data-set-en="${k.key}"]`);
        if (neEl && enEl) payload[k.key] = { ne: neEl.value, en: enEl.value };
      });
      try {
        await window.API.request('/api/admin/settings', { method: 'PUT', body: { settings: payload } });
        toast(at('saved_ok'), 'success');
      } catch (err) { await handleAdminError(err); }
    };
  }

  /* ==================== TAB ROUTING & INIT ==================== */
  async function openAdminTab(tab) {
    if (ADMIN_ONLY_TABS.has(tab) && !isAdminOnly()) tab = 'overview';
    activeTab = tab;
    document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.toggle('active', b.dataset.adminTab === tab));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('p-hidden', s.id !== `admin-sec-${tab}`));
    document.getElementById('admin-page-heading').textContent = at(`nav_${tab}`);

    document.getElementById('admin-sidebar').classList.remove('open');
    document.getElementById('admin-overlay').classList.remove('open');

    try {
      if (tab === 'overview') await loadOverview();
      else if (tab === 'lpp') await loadLppSubtab(activeLppTab);
      else if (tab === 'profile') await loadProfile();
      else if (tab === 'parcels') await loadParcels();
      else if (tab === 'financials') await loadFinancialsSubtab(activeFinTab);
      else if (tab === 'project') await loadProjectSubtab(activeProjTab);
      else if (tab === 'custom') await loadCustomSections();
      else if (tab === 'notices') await loadNotices();
      else if (tab === 'documents') await loadDocuments();
      else if (tab === 'gallery') await loadGallery();
      else if (tab === 'grievances') await loadGrievances();
      else if (tab === 'users') await loadUsers();
      else if (tab === 'display') await loadDisplaySubtab(activeDispTab);
    } catch (err) {
      await handleAdminError(err);
    }
  }

  async function initAdmin() {
    adminUser = window.API ? await window.API.getUser(true) : null;
    if (!adminUser || !isAuthorizedRole(adminUser.role)) {
      redirectNonAdmin(adminUser);
      return;
    }

    document.body.classList.add('admin-authorized');
    document.getElementById('admin-user-name').textContent = adminUser.name || 'Admin';
    document.getElementById('admin-user-email').textContent = adminUser.email || '';
    applyRbacUi();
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
    overlay.onclick = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };

    // Language toggle
    document.getElementById('admin-lang-toggle').onclick = () => { if (window.I18N) window.I18N.toggle(); };
    if (window.I18N) {
      window.I18N.onChange(() => { applyAdminI18n(); openAdminTab(activeTab); });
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
    document.getElementById('btn-add-user').onclick = () => openUserModal(null);
    document.getElementById('btn-add-parcel').onclick = () => openParcelModal(null);
    document.getElementById('btn-export-parcels-csv').onclick = exportParcelsCsv;
    document.getElementById('btn-import-parcels-csv').onclick = openImportParcelsModal;
    document.getElementById('btn-add-custom-section').onclick = () => openCustomSectionModal(null);
    document.getElementById('grievance-status-filter').onchange = loadGrievances;
    document.getElementById('btn-refresh-grievances').onclick = loadGrievances;

    // Parcel filters
    const reloadParcelsDebounced = debounce(loadParcels, 280);
    document.getElementById('parcel-filter-q').addEventListener('input', reloadParcelsDebounced);
    document.getElementById('parcel-filter-ward').addEventListener('input', reloadParcelsDebounced);
    document.getElementById('parcel-filter-status').onchange = loadParcels;
    document.getElementById('parcel-filter-type').onchange = loadParcels;
    document.getElementById('btn-refresh-parcels').onclick = loadParcels;

    // User filters
    const reloadUsersDebounced = debounce(loadUsers, 280);
    document.getElementById('user-filter-q').addEventListener('input', reloadUsersDebounced);
    document.getElementById('user-filter-role').onchange = loadUsers;
    document.getElementById('user-filter-category').onchange = loadUsers;
    document.getElementById('user-filter-status').onchange = loadUsers;
    document.getElementById('btn-refresh-users').onclick = loadUsers;

    // Subtabs
    document.querySelectorAll('[data-lpp-tab]').forEach(b => b.addEventListener('click', () => loadLppSubtab(b.dataset.lppTab)));
    const refreshLppBtn = document.getElementById('btn-refresh-lpp');
    if (refreshLppBtn) refreshLppBtn.onclick = () => { state.lppSchema = []; loadLppSubtab(activeLppTab); };
    document.querySelectorAll('[data-proj-tab]').forEach(b => b.addEventListener('click', () => loadProjectSubtab(b.dataset.projTab)));
    document.querySelectorAll('[data-fin-tab]').forEach(b => b.addEventListener('click', () => loadFinancialsSubtab(b.dataset.finTab)));
    document.querySelectorAll('[data-disp-tab]').forEach(b => b.addEventListener('click', () => loadDisplaySubtab(b.dataset.dispTab)));

    await openAdminTab('overview');
  }

  document.addEventListener('DOMContentLoaded', initAdmin);

  window.addEventListener('pageshow', async (e) => {
    if (!e.persisted || !window.API) return;
    document.body.classList.remove('admin-authorized');
    const fresh = await window.API.getUser(true);
    if (!fresh || !isAuthorizedRole(fresh.role)) {
      redirectNonAdmin(fresh);
      return;
    }
    adminUser = fresh;
    applyRbacUi();
    document.body.classList.add('admin-authorized');
  });
})();
