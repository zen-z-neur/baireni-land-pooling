/**
 * Plug-and-play Firebase Adapter for Website CMS / Auth / Discussions
 *
 * The relational Land Pooling engine (`data/baireni-project.lpp`) remains completely
 * decoupled from the CMS layer so website notices, documents, gallery, grievances,
 * discussions, and user profiles can migrate cleanly to Firebase Firestore/Storage
 * simply by configuring environment variables — with ZERO schema rewrite of `.lpp`.
 */

const CMS_COLLECTIONS = [
  'notices',
  'documents',
  'gallery',
  'grievances',
  'discussions',
  'users_profile'
];

function getFirebaseConfig() {
  const projectId = String(process.env.FIREBASE_PROJECT_ID || '').trim();
  const apiKey = String(process.env.FIREBASE_API_KEY || '').trim();
  const authDomain = String(process.env.FIREBASE_AUTH_DOMAIN || '').trim();
  const storageBucket = String(process.env.FIREBASE_STORAGE_BUCKET || '').trim();
  const serviceAccountPath = String(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '').trim();

  const isConfigured = Boolean(projectId && (apiKey || serviceAccountPath));
  return {
    isConfigured,
    projectId: projectId || null,
    apiKeyConfigured: Boolean(apiKey),
    authDomain: authDomain || (projectId ? `${projectId}.firebaseapp.com` : null),
    storageBucket: storageBucket || (projectId ? `${projectId}.appspot.com` : null),
    serviceAccountConfigured: Boolean(serviceAccountPath)
  };
}

function getArchitectureStatus() {
  const fb = getFirebaseConfig();
  return {
    relationalEngine: {
      type: 'sqlite-lpp',
      file: 'data/baireni-project.lpp',
      status: 'active'
    },
    cmsEngine: {
      provider: fb.isConfigured ? 'firebase' : 'sqlite-fallback',
      firebaseConfigured: fb.isConfigured,
      projectId: fb.projectId,
      authDomain: fb.authDomain,
      storageBucket: fb.storageBucket,
      collections: CMS_COLLECTIONS
    }
  };
}

function getCollectionName(name) {
  const key = String(name || '').trim().toLowerCase();
  if (!CMS_COLLECTIONS.includes(key)) {
    throw new Error(`Unsupported CMS collection: ${name}`);
  }
  return key;
}

/**
 * REST / Admin SDK hook stubs for future drop-in Firebase synchronization.
 * Returning `{ synced: false, provider: 'sqlite-fallback' }` cleanly when Firebase is unset.
 */
async function syncCmsDocument(collection, docId, payload) {
  const col = getCollectionName(collection);
  const fb = getFirebaseConfig();
  if (!fb.isConfigured) {
    return { ok: true, synced: false, provider: 'sqlite-fallback', collection: col, id: String(docId) };
  }
  // Future plug-in point: write to Firestore REST API or firebase-admin SDK
  return {
    ok: true,
    synced: false,
    provider: 'firebase-stub',
    projectId: fb.projectId,
    collection: col,
    id: String(docId),
    hasPayload: Boolean(payload)
  };
}

async function deleteCmsDocument(collection, docId) {
  const col = getCollectionName(collection);
  const fb = getFirebaseConfig();
  if (!fb.isConfigured) {
    return { ok: true, deleted: false, provider: 'sqlite-fallback', collection: col, id: String(docId) };
  }
  return {
    ok: true,
    deleted: false,
    provider: 'firebase-stub',
    projectId: fb.projectId,
    collection: col,
    id: String(docId)
  };
}

module.exports = {
  CMS_COLLECTIONS,
  getFirebaseConfig,
  getArchitectureStatus,
  getCollectionName,
  syncCmsDocument,
  deleteCmsDocument
};
