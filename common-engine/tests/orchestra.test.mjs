import test from 'node:test';
import assert from 'node:assert/strict';
import {channels, createState, generatePhrase} from '../src/orchestra.mjs';
import {programs, resonators, soundscapes} from '../src/orchestra-catalog.mjs';
import * as legacy from '../src/section-score.mjs';

const rows = [{id:'test', sha256:'a'.repeat(64),
  normal:{energy:.4, brightness:.3, transients:.6, pulse:.5, direction:.6}}];

test('the original setting continues to produce the original score', () => {
  for (const channel of channels) {
    const actual = generatePhrase(createState(123, channel), rows);
    const expected = legacy.generatePhrase(legacy.createState(123, channel), rows);
    assert.deepEqual(actual.phrase, expected.phrase);
  }
});

test('scores replay, resonators are traceable, and all programs run on every channel', () => {
  for (const channel of channels) for (const program of Object.keys(programs)) {
    const before = createState(123, channel, program);
    const initial = generatePhrase(before, rows);
    assert.deepEqual(initial, generatePhrase(before, rows));
    let state = before;
    let tuning;
    let section;
    for (let i = 0; i < 80; i++) {
      const result = generatePhrase(state, rows);
      const {phrase} = result;
      state = result.state;
      if (section !== phrase.section) {
        section = phrase.section;
        tuning = phrase.tuning;
      }
      assert.equal(phrase.tuning, tuning);
      assert.ok(Math.abs(phrase.plan.reduce((sum, bar) => sum + bar.duration, 0) - phrase.duration) < .001);
      assert.ok(phrase.notes.some(note => note.instrument === phrase.lead));
      if (program !== 'original') {
        assert.ok(phrase.notes.some(note => note.instrument === 'resonator' && Object.hasOwn(resonators, note.material)));
        assert.ok(phrase.notes.some(note => note.instrument === 'soundscape' && Object.hasOwn(soundscapes, note.scene)));
      }
      for (const note of phrase.notes) {
        assert.ok(note.time >= 0 && note.time < phrase.duration);
        assert.ok(note.duration > 0);
        assert.equal(note.source, rows[0].sha256);
      }
    }
  }
});

test('different verified inputs and listener seeds influence the score', () => {
  const alternate = [{id:'another window', sha256:'c'.repeat(64),
    normal:{energy:.9, brightness:.7, transients:.2, pulse:.73, direction:.1}}];
  for (const program of Object.keys(programs)) {
    const before = createState(51, 'ambient', program);
    assert.notDeepEqual(generatePhrase(before, rows).phrase, generatePhrase(before, alternate).phrase);
    assert.notDeepEqual(generatePhrase(before, rows).phrase, generatePhrase(createState(52, 'ambient', program), rows).phrase);
  }
});
