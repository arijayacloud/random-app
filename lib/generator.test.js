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

test('tema tiap minggu tidak berulang untuk semua durasi', () => {
  for (const goal of ['Belajar Mandarin', 'Persiapan interview', 'Data Analyst', 'Belajar Python', 'Memasak']) {
    for (let days = 7; days <= 365; days++) {
      const { weeks } = buildRoadmap({ goal, days, hours: 1, level: 'pemula' });
      assert.equal(new Set(weeks.map((w) => w.theme)).size, weeks.length, `${goal} ${days} hari`);
      assert.ok(weeks.every((w) => w.tasks.length === 3));
    }
  }
});
