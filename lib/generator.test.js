import test from 'node:test';
import assert from 'node:assert/strict';
import { parseInput, buildRoadmap } from './generator.js';

test('jumlah minggu mengikuti durasi', () => {
  assert.equal(buildRoadmap({ goal: 'Belajar Mandarin', days: 90, hours: 1, level: 'pemula' }).weeks.length, 13);
  assert.equal(buildRoadmap({ goal: 'Memasak', days: 7, hours: 1, level: 'pemula' }).weeks.length, 1);
});

test('input tidak valid ditolak', () => {
  assert.ok(parseInput({ goal: 'a', days: 30, hours: 1 }).error);
  assert.ok(parseInput({ goal: 'Python', days: 2, hours: 1 }).error);
  assert.ok(parseInput({ goal: 'Python', days: 30, hours: 99 }).error);
  assert.equal(parseInput({ goal: 'Python', days: 30, hours: 1 }).input.level, 'pemula');
});
