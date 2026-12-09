-- Tech Learn local database (SQLite). Created automatically the first time the website starts.
-- The database file lives here: data/techlearn.db

CREATE TABLE IF NOT EXISTS students (
  id            TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  username      TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  course        TEXT NOT NULL,
  progress      INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS enquiries (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  type       TEXT NOT NULL CHECK (type IN ('enroll','demo','feedback')),
  name       TEXT NOT NULL,
  email      TEXT,
  course     TEXT,
  rating     INTEGER CHECK (rating BETWEEN 1 AND 5),
  message    TEXT,
  consent    INTEGER NOT NULL DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name       TEXT NOT NULL,
  course     TEXT,
  rating     INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  text       TEXT NOT NULL,
  approved   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries (created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews (approved, created_at);
