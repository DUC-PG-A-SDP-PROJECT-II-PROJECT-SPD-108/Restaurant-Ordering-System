/**
 * AURA BISTRO - TEST DATABASE SETUP
 * Creates a clean, isolated SQLite database for the automated test run.
 * The development/production database (restaurant.db) is NEVER touched.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR = path.join(__dirname, '../backend/data');
const TEST_DB_FILE = process.env.DB_FILE || 'restaurant.test.db';

// Force the test environment BEFORE any module opens the database.
process.env.NODE_ENV = 'test';
process.env.DB_FILE = TEST_DB_FILE;

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Drop any previous test database (including WAL side-car files).
for (const suffix of ['', '-wal', '-shm']) {
  const target = path.join(DB_DIR, `${TEST_DB_FILE}${suffix}`);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { force: true });
  }
}

console.log(`[setup] Creating isolated test database: ${TEST_DB_FILE}`);

// Importing the seed module opens the fresh DB (schema + migrations) and populates it.
await import('../backend/database/seed.js');

console.log('[setup] Test database is ready.');
