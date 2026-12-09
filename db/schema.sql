PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT DEFAULT '',
  ward_no TEXT DEFAULT '',
  kitta_no TEXT DEFAULT '',
  user_category TEXT DEFAULT 'sthaniya',
  land_kitta_no TEXT DEFAULT '',
  land_area TEXT DEFAULT '',
  land_ward_tole TEXT DEFAULT '',
  lalpurja_no TEXT DEFAULT '',
  land_notes TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_ne TEXT NOT NULL DEFAULT '',
  value_en TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS core_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stat_key TEXT UNIQUE NOT NULL,
  value_num REAL NOT NULL DEFAULT 0,
  value_display_ne TEXT NOT NULL DEFAULT '',
  value_display_en TEXT NOT NULL DEFAULT '',
  label_ne TEXT NOT NULL,
  label_en TEXT NOT NULL,
  sublabel_ne TEXT DEFAULT '',
  sublabel_en TEXT DEFAULT '',
  icon TEXT DEFAULT 'fas fa-chart-area',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS land_use (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_ne TEXT NOT NULL,
  category_en TEXT NOT NULL,
  percentage REAL NOT NULL,
  area_sqm TEXT NOT NULL,
  area_ropani_ne TEXT NOT NULL,
  area_ropani_en TEXT NOT NULL,
  description_ne TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  color TEXT DEFAULT '#27ae60',
  icon TEXT DEFAULT 'fas fa-home',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS infrastructure (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL,
  badge_ne TEXT DEFAULT '',
  badge_en TEXT DEFAULT '',
  description_ne TEXT NOT NULL,
  description_en TEXT NOT NULL,
  footer_ne TEXT DEFAULT '',
  footer_en TEXT DEFAULT '',
  specs_ne TEXT DEFAULT '',
  specs_en TEXT DEFAULT '',
  quantity_ne TEXT DEFAULT '',
  quantity_en TEXT DEFAULT '',
  status_ne TEXT DEFAULT '',
  status_en TEXT DEFAULT '',
  icon TEXT DEFAULT 'fas fa-road',
  accent_color TEXT DEFAULT '#2563eb',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS workflow_steps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  step_no INTEGER UNIQUE NOT NULL,
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ne TEXT NOT NULL,
  description_en TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'active', 'upcoming'))
);

CREATE TABLE IF NOT EXISTS progress_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_type TEXT NOT NULL DEFAULT 'indicator' CHECK(item_type IN ('summary', 'indicator', 'spec', 'contract', 'milestone')),
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle_ne TEXT DEFAULT '',
  subtitle_en TEXT DEFAULT '',
  description_ne TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  percentage INTEGER DEFAULT 0,
  status_ne TEXT DEFAULT '',
  status_en TEXT DEFAULT '',
  status_code TEXT DEFAULT 'ongoing',
  contractor_ne TEXT DEFAULT '',
  contractor_en TEXT DEFAULT '',
  address_ne TEXT DEFAULT '',
  address_en TEXT DEFAULT '',
  tender_date_bs TEXT DEFAULT '',
  contract_date_bs TEXT DEFAULT '',
  date_bs TEXT DEFAULT '',
  date_ad TEXT DEFAULT '',
  quantity_ne TEXT DEFAULT '',
  quantity_en TEXT DEFAULT '',
  color TEXT DEFAULT '#3498db',
  icon TEXT DEFAULT 'fas fa-tasks',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS committees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_ne TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ne TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  summary_role_ne TEXT DEFAULT '',
  summary_role_en TEXT DEFAULT '',
  note_ne TEXT DEFAULT '',
  note_en TEXT DEFAULT '',
  icon TEXT DEFAULT 'fas fa-users',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS committee_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  committee_id INTEGER NOT NULL REFERENCES committees(id) ON DELETE CASCADE,
  name_ne TEXT NOT NULL,
  name_en TEXT NOT NULL,
  role_ne TEXT NOT NULL,
  role_en TEXT NOT NULL,
  organization_ne TEXT DEFAULT '',
  organization_en TEXT DEFAULT '',
  responsibility_ne TEXT DEFAULT '',
  responsibility_en TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  remarks_ne TEXT DEFAULT '',
  remarks_en TEXT DEFAULT '',
  is_key_contact INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_ne TEXT DEFAULT '',
  summary_en TEXT DEFAULT '',
  content_ne TEXT NOT NULL,
  content_en TEXT NOT NULL,
  note_ne TEXT DEFAULT '',
  note_en TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'notice',
  tag_ne TEXT DEFAULT 'सार्वजनिक सूचना',
  tag_en TEXT DEFAULT 'Public Notice',
  date_bs TEXT DEFAULT '',
  date_ad TEXT DEFAULT '',
  location_ne TEXT DEFAULT '',
  location_en TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_ticker INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_ne TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ne TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'publication' CHECK(category IN ('publication', 'legal', 'form', 'report', 'map')),
  category_label_ne TEXT DEFAULT '',
  category_label_en TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  file_size TEXT DEFAULT '',
  mime_type TEXT DEFAULT 'application/pdf',
  icon TEXT DEFAULT 'fas fa-file-pdf',
  is_featured INTEGER NOT NULL DEFAULT 0,
  published_date_bs TEXT DEFAULT '',
  download_count INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS gallery_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_ne TEXT DEFAULT '',
  title_en TEXT DEFAULT '',
  caption_ne TEXT DEFAULT '',
  caption_en TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'site',
  image_url TEXT NOT NULL,
  filename TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS grievances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_no TEXT UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  ward_no TEXT DEFAULT '',
  kitta_no TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'in_review', 'in_progress', 'resolved', 'closed', 'rejected')),
  admin_reply TEXT DEFAULT '',
  replied_at TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK(item_type IN ('notice', 'document', 'gallery')),
  item_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_committee_members_committee ON committee_members(committee_id);
CREATE INDEX IF NOT EXISTS idx_grievances_ticket ON grievances(ticket_no);
CREATE INDEX IF NOT EXISTS idx_grievances_user ON grievances(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
