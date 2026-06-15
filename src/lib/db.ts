import { DatabaseSync } from "node:sqlite";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

// Reuse a single connection across hot reloads in dev.
const g = globalThis as unknown as { __db?: DatabaseSync };

function init(): DatabaseSync {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      group_id INTEGER,
      points INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section TEXT NOT NULL,
      category TEXT,
      level TEXT,
      title TEXT NOT NULL,
      description TEXT,
      file_path TEXT,
      file_name TEXT,
      link TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      level TEXT,
      day TEXT,
      time TEXT,
      amount REAL NOT NULL DEFAULT 1,
      paid INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS homework (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      target_type TEXT NOT NULL DEFAULT 'all',
      target_id INTEGER,
      due_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      material_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, material_id)
    );

    CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      day TEXT,
      time TEXT,
      type TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Generic key/value store (used for editable course prices).
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- Public articles: rules, word differences, language-learning tips, etc.
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT,
      excerpt TEXT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seed(db);
  seedDefaults(db);
  return db;
}

// Default course prices (AZN per month) — keyed by course slug so the admin can
// edit them from the site. Idempotent: only inserts missing keys.
export const PRICE_KEYS = [
  "price_group",
  "price_individual",
  "price_russian_group",
  "price_russian_individual",
] as const;

function seedDefaults(db: DatabaseSync) {
  const defaults: Record<string, string> = {
    price_group: "80",
    price_individual: "150",
    price_russian_group: "60",
    price_russian_individual: "120",
  };
  const ins = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(defaults)) ins.run(k, v);

  const artCount = db.prepare("SELECT COUNT(*) AS c FROM articles").get() as { c: number };
  if (artCount.c === 0) {
    db.prepare(
      "INSERT INTO articles (title, category, excerpt, content) VALUES (?,?,?,?)"
    ).run(
      "“Make” və “Do” arasındakı fərq",
      "Sözlər arasında fərq",
      "İngilis dilində ən çox qarışdırılan iki feil — make və do — nə zaman işlənir?",
      "İngilis dilində “make” və “do” feilləri tez-tez qarışdırılır.\n\n• DO — bir fəaliyyət, iş və ya tapşırıq haqqında danışarkən: do homework, do the dishes, do a job.\n\n• MAKE — bir şey yaratmaq, istehsal etmək mənasında: make a cake, make a decision, make a mistake.\n\nMəsləhət: nəticə (yaradılan bir şey) varsa — “make”; proses və ya vəzifə varsa — “do”."
    );
  }
}

export function hashPassword(password: string, salt?: string) {
  const s = salt ?? randomBytes(16).toString("hex");
  const hash = scryptSync(password, s, 64).toString("hex");
  return { hash, salt: s };
}

export function verifyPassword(password: string, hash: string, salt: string) {
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function seed(db: DatabaseSync) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number };
  if (count.c > 0) return;

  const admin = hashPassword("admin123");
  db.prepare(
    "INSERT INTO users (username, name, password_hash, salt, role) VALUES (?,?,?,?,'admin')"
  ).run("admin", "Müəllim", admin.hash, admin.salt);

  // Sample group + student
  const grp = db.prepare("INSERT INTO groups (name) VALUES (?)").run("Intermediate A");
  const student = hashPassword("student123");
  db.prepare(
    "INSERT INTO users (username, name, password_hash, salt, role, group_id, points) VALUES (?,?,?,?,'student',?,?)"
  ).run("student", "Aysel Məmmədova", student.hash, student.salt, Number(grp.lastInsertRowid), 120);

  // Sample materials across sections
  const mat = db.prepare(
    "INSERT INTO materials (section, category, level, title, description, link) VALUES (?,?,?,?,?,?)"
  );
  mat.run("library", "IELTS materialları", null, "IELTS Vocabulary Builder", "Akademik söz ehtiyatı üçün PDF.", "");
  mat.run("library", "Qrammatika kitabları", null, "English Grammar in Use", "Mərkəzi qrammatika kitabı.", "");
  mat.run("reading", null, "Intermediate", "A Day in London", "Söz siyahısı və tapşırıqlarla oxu mətni.", "");
  mat.run("reading", null, "Beginner", "My Family", "Sadə oxu mətni + lüğət.", "");
  mat.run("listening", "Podcastlar", null, "Daily English Podcast #1", "Gündəlik danışıq dili.", "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  mat.run("videos", "Grammar videoları", null, "Present Perfect Explained", "Qrammatika video dərsi.", "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  mat.run("worksheets", "Quizlər", null, "Tenses Quiz 1", "Zamanlar üzrə quiz.", "");
  mat.run("speaking", "Mövzular", null, "Speaking Club: Travel", "Müzakirə sualları və ifadələr.", "");

  // Sample homework + schedule
  db.prepare(
    "INSERT INTO homework (title, description, target_type, due_date) VALUES (?,?,?,?)"
  ).run("Unit 4 Worksheet", "Worksheets bölməsindəki Tenses Quiz 1-i tamamlayın.", "all", "2026-06-22");
  db.prepare(
    "INSERT INTO schedule (title, day, time, type) VALUES (?,?,?,?)"
  ).run("Intermediate A – Group", "Bazar ertəsi / Çərşənbə", "19:00", "group");
}

export function getDb(): DatabaseSync {
  if (!g.__db) g.__db = init();
  return g.__db;
}
