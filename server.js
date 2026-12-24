const fs = require('fs');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { getDb } = require('./db/database');
const { getLppDb } = require('./db/lpp-database');
const { getDiscussionsDb } = require('./db/discussions');
const { router: authRouter, attachUser } = require('./routes/auth');
const publicRouter = require('./routes/public');
const grievancesRouter = require('./routes/grievances');
const bookmarksRouter = require('./routes/bookmarks');
const discussionsRouter = require('./routes/discussions');
const adminRouter = require('./routes/admin');
const lppRouter = require('./routes/lpp');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;

// Ensure offline upload directories exist
fs.mkdirSync(path.join(ROOT_DIR, 'uploads', 'documents'), { recursive: true });
fs.mkdirSync(path.join(ROOT_DIR, 'uploads', 'gallery'), { recursive: true });

// Initialize SQLite databases on startup
getDb();
getLppDb();
getDiscussionsDb();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(attachUser);

// Static assets
app.use('/images', express.static(path.join(ROOT_DIR, 'images')));
app.use('/gallery_photos', express.static(path.join(ROOT_DIR, 'gallery_photos')));
app.use('/Documents', express.static(path.join(ROOT_DIR, 'Documents')));
app.use('/uploads', express.static(path.join(ROOT_DIR, 'uploads')));

// Serve legacy root project_doc.pdf for Nepal Gazette link
app.get('/project_doc.pdf', (req, res) => {
  const pdfPath = path.join(ROOT_DIR, 'project_doc.pdf');
  if (fs.existsSync(pdfPath)) {
    return res.sendFile(pdfPath);
  }
  res.status(404).send('File not found');
});

// API routes
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'baireni-land-pooling', status: 'healthy' });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api/grievances', grievancesRouter);
app.use('/api/bookmarks', bookmarksRouter);
app.use('/api/discussions', discussionsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/lpp', lppRouter);

// Serve public/ frontend portal
app.use('/', express.static(path.join(ROOT_DIR, 'public')));

// API 404 & error handler
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'API endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error('[Server Error]', err && err.message ? err.message : err);
  if (req.path.startsWith('/api')) {
    return res.status(400).json({ ok: false, error: err.message || 'Request failed' });
  }
  res.status(500).send('Internal Server Error');
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Baireni Land Pooling Portal running at http://localhost:${PORT}`);
  });
}

module.exports = app;
