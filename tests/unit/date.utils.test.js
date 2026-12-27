/**
 * UNIT TESTS — frontend date utilities
 *
 * These are pure functions (no DOM, no network, no database), so they are the
 * correct target for unit testing. Run with: npm run test:unit
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseUtcDate,
  formatTimeAgo,
  getElapsedMinutes
} from '../../frontend/src/utils/date.js';

const minutesAgo = (m) => new Date(Date.now() - m * 60_000).toISOString();

describe('parseUtcDate()', () => {
  test('returns a Date instance for a Date input (identity)', () => {
    const d = new Date('2026-01-01T00:00:00Z');
    assert.equal(parseUtcDate(d), d);
  });

  test('accepts an epoch number', () => {
    const ms = Date.UTC(2026, 0, 1, 0, 0, 0);
    assert.equal(parseUtcDate(ms).getTime(), ms);
  });

  test('treats SQLite "YYYY-MM-DD HH:MM:SS" as UTC (no Z suffix)', () => {
    const d = parseUtcDate('2026-12-13 01:30:00');
    assert.equal(d.getTime(), Date.UTC(2026, 11, 13, 1, 30, 0));
  });

  test('treats "YYYY-MM-DDTHH:MM:SS" without Z as UTC', () => {
    const d = parseUtcDate('2026-12-13T01:30:00');
    assert.equal(d.getTime(), Date.UTC(2026, 11, 13, 1, 30, 0));
  });

  test('respects an explicit Z suffix', () => {
    const d = parseUtcDate('2026-12-13T01:30:00Z');
    assert.equal(d.getTime(), Date.UTC(2026, 11, 13, 1, 30, 0));
  });

  test('falls back to "now" for an invalid string', () => {
    const before = Date.now();
    const d = parseUtcDate('not-a-date');
    assert.ok(d instanceof Date);
    assert.ok(d.getTime() >= before - 1000);
  });

  test('falls back to "now" for null/undefined/empty', () => {
    for (const v of [null, undefined, '']) {
      const before = Date.now();
      const d = parseUtcDate(v);
      assert.ok(d instanceof Date, `should return a Date for ${String(v)}`);
      assert.ok(Math.abs(d.getTime() - before) < 2000);
    }
  });
});

describe('formatTimeAgo()', () => {
  test('under 1 minute -> "Just now"', () => {
    assert.equal(formatTimeAgo(minutesAgo(0)), 'Just now');
  });

  test('exactly 1 minute -> "1 min ago" (singular)', () => {
    assert.equal(formatTimeAgo(minutesAgo(1.5)), '1 min ago');
  });

  test('5 minutes -> "5 mins ago" (plural)', () => {
    assert.equal(formatTimeAgo(minutesAgo(5)), '5 mins ago');
  });

  test('1 hour -> "1 hr ago" (singular)', () => {
    assert.equal(formatTimeAgo(minutesAgo(60)), '1 hr ago');
  });

  test('2 hours -> "2 hrs ago" (plural)', () => {
    assert.equal(formatTimeAgo(minutesAgo(120)), '2 hrs ago');
  });

  test('1 day -> "1 day ago" (singular)', () => {
    assert.equal(formatTimeAgo(minutesAgo(24 * 60)), '1 day ago');
  });

  test('3 days -> "3 days ago" (plural)', () => {
    assert.equal(formatTimeAgo(minutesAgo(3 * 24 * 60)), '3 days ago');
  });
});

describe('getElapsedMinutes()', () => {
  test('returns elapsed whole minutes', () => {
    assert.equal(getElapsedMinutes(minutesAgo(10)), 10);
  });

  test('never returns a negative number for a future timestamp', () => {
    const future = new Date(Date.now() + 60 * 60_000).toISOString();
    assert.equal(getElapsedMinutes(future), 0);
  });

  test('returns 0 for garbage input instead of throwing', () => {
    assert.equal(getElapsedMinutes('garbage'), 0);
  });
});
