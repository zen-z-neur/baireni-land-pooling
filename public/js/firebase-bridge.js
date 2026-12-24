/* ============================================================================
   Baireni Land Pooling Project — Hybrid Firebase / SQLite CMS Bridge
   Lightweight client-side adapter inspector (no external SDK required).
   ============================================================================ */

(function () {
  const COLLECTIONS = [
    'notices',
    'documents',
    'gallery',
    'grievances',
    'discussions',
    'users_profile'
  ];

  let cachedStatus = null;

  function esc(str) {
    if (window.API && window.API.escapeHtml) return window.API.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function getStatus(forceRefresh = false) {
    if (cachedStatus && !forceRefresh) return cachedStatus;
    try {
      if (window.API && window.API.request) {
        const res = await window.API.request('/api/lpp/architecture-status');
        const st = res && (res.architectureStatus || res);
        if (st && (st.relationalEngine || st.cmsEngine)) {
          cachedStatus = st;
          return cachedStatus;
        }
      }
    } catch (_) {
      // Fallback safely when running offline or before backend restart
    }
    cachedStatus = {
      relationalEngine: {
        type: 'sqlite-lpp',
        file: 'data/baireni-project.lpp',
        status: 'active'
      },
      cmsEngine: {
        provider: 'sqlite-fallback',
        firebaseConfigured: false,
        projectId: null,
        collections: COLLECTIONS
      }
    };
    return cachedStatus;
  }

  function isFirebaseActive(status) {
    const s = status || cachedStatus;
    return !!(s && s.cmsEngine && s.cmsEngine.firebaseConfigured);
  }

  function setStatus(status) {
    if (status && (status.relationalEngine || status.cmsEngine)) {
      cachedStatus = status;
    }
  }

  function renderArchitectureCards(status, lang = 'ne') {
    const ne = lang === 'ne';
    const rel = (status && status.relationalEngine) || {
      type: 'sqlite-lpp',
      file: 'data/baireni-project.lpp',
      status: 'active'
    };
    const cms = (status && status.cmsEngine) || {
      provider: 'sqlite-fallback',
      firebaseConfigured: false,
      projectId: null,
      collections: COLLECTIONS
    };
    const fbOn = !!cms.firebaseConfigured;
    const cols = Array.isArray(cms.collections) && cms.collections.length ? cms.collections : COLLECTIONS;

    return `
      <div class="lpp-arch-grid">
        <div class="lpp-arch-card is-active">
          <div class="lpp-arch-head">
            <span class="lpp-arch-icon blue"><i class="fas fa-database"></i></span>
            <div>
              <h4>${ne ? 'रिलेसनल जग्गा एकीकरण इन्जिन (.lpp)' : 'Relational Land Pooling Engine (.lpp)'}</h4>
              <span class="p-badge p-badge-active">${esc(String(rel.status || 'active').toUpperCase())}</span>
            </div>
          </div>
          <div class="lpp-arch-meta">
            <div><strong>${ne ? 'प्रकार:' : 'Engine:'}</strong> <code>${esc(rel.type || 'sqlite-lpp')}</code></div>
            <div><strong>${ne ? 'फाइल / स्रोत:' : 'Source:'}</strong> <code>${esc(rel.file || 'data/baireni-project.lpp')}</code></div>
            <div class="p-text-muted p-text-sm">${ne
              ? 'Re-Plot सफ्टवेयर अनुकूल मुख्य कित्ता, जग्गाधनी, मालपोत, योगदान र पुनःप्लटिङ डेटाबेस।'
              : 'Re-Plot software compatible relational store for owners, parcels, Malpot, contributions, and replotting.'}</div>
          </div>
        </div>

        <div class="lpp-arch-card ${fbOn ? 'is-firebase' : 'is-fallback'}">
          <div class="lpp-arch-head">
            <span class="lpp-arch-icon ${fbOn ? 'gold' : 'purple'}"><i class="fas ${fbOn ? 'fa-fire' : 'fa-plug'}"></i></span>
            <div>
              <h4>${ne ? 'वेबसाइट CMS र मिडिया एडाप्टर' : 'Website CMS & Media Adapter'}</h4>
              <span class="p-badge ${fbOn ? 'p-badge-gold' : 'p-badge-user'}">${fbOn
                ? (ne ? 'FIREBASE सक्रिय' : 'FIREBASE ACTIVE')
                : (ne ? 'FIREBASE तयार / SQLITE FALLBACK' : 'FIREBASE READY / SQLITE FALLBACK')}</span>
            </div>
          </div>
          <div class="lpp-arch-meta">
            <div><strong>${ne ? 'प्रदायक:' : 'Provider:'}</strong> <code>${esc(cms.provider || 'sqlite-fallback')}</code></div>
            <div><strong>${ne ? 'Project ID:' : 'Project ID:'}</strong> <code>${esc(cms.projectId || (ne ? 'सेट गरिएको छैन (env)' : 'not set (env)'))}</code></div>
            <div class="lpp-col-chips">${cols.map(c => `<span class="lpp-fk-pill">${esc(c)}</span>`).join('')}</div>
          </div>
        </div>
      </div>`;
  }

  window.FirebaseBridge = {
    COLLECTIONS,
    getStatus,
    setStatus,
    isFirebaseActive,
    renderArchitectureCards
  };
})();
