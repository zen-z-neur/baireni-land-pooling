const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'discussions.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbInstance = null;

function initDiscussionsSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS news_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notice_id INTEGER NOT NULL,
      liker_key TEXT NOT NULL,
      user_id INTEGER DEFAULT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(notice_id, liker_key)
    );

    CREATE TABLE IF NOT EXISTS news_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notice_id INTEGER NOT NULL,
      parent_id INTEGER DEFAULT NULL,
      user_id INTEGER DEFAULT NULL,
      author_name TEXT NOT NULL,
      author_category TEXT DEFAULT '',
      body TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (parent_id) REFERENCES news_comments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comment_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      comment_id INTEGER NOT NULL,
      liker_key TEXT NOT NULL,
      user_id INTEGER DEFAULT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(comment_id, liker_key),
      FOREIGN KEY (comment_id) REFERENCES news_comments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS news_shares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notice_id INTEGER NOT NULL,
      platform TEXT DEFAULT 'link',
      user_id INTEGER DEFAULT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_news_likes_notice ON news_likes(notice_id);
    CREATE INDEX IF NOT EXISTS idx_news_comments_notice ON news_comments(notice_id);
    CREATE INDEX IF NOT EXISTS idx_news_comments_parent ON news_comments(parent_id);
    CREATE INDEX IF NOT EXISTS idx_comment_likes_comment ON comment_likes(comment_id);
    CREATE INDEX IF NOT EXISTS idx_news_shares_notice ON news_shares(notice_id);
  `);
}

function getDiscussionsDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    initDiscussionsSchema(dbInstance);
  }
  return dbInstance;
}

function all(sql, params = []) {
  return getDiscussionsDb().prepare(sql).all(...params);
}

function get(sql, params = []) {
  return getDiscussionsDb().prepare(sql).get(...params);
}

function run(sql, params = []) {
  return getDiscussionsDb().prepare(sql).run(...params);
}

function closeDiscussionsDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  DB_PATH,
  getDiscussionsDb,
  initDiscussionsSchema,
  all,
  get,
  run,
  closeDiscussionsDb
};
