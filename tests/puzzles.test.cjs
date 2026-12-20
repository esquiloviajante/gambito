const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'puzzles.json'), 'utf8'));

test('offline puzzle catalog is valid and covers the common training filters', () => {
  assert.ok(catalog.length > 10000);
  const ids = new Set();
  const counts = new Map();

  for (const row of catalog) {
    assert.equal(row.length, 5);
    const [id, fen, moves, rating, themes] = row;
    assert.ok(id && !ids.has(id), `duplicate or empty puzzle id: ${id}`);
    ids.add(id);
    assert.equal(fen.split(' ').length, 6, `invalid FEN for ${id}`);
    assert.match(moves, /^[a-h][1-8][a-h][1-8][qrbn]?(?: [a-h][1-8][a-h][1-8][qrbn]?)+$/, `invalid UCI line for ${id}`);
    assert.ok(Number.isInteger(rating) && rating >= 0);
    assert.ok(typeof themes === 'string' && themes.length > 0);
    for (const theme of themes.split(/\s+/)) counts.set(theme, (counts.get(theme) || 0) + 1);
  }

  for (const theme of ['mateIn1', 'mateIn2', 'mateIn3', 'fork', 'pin', 'skewer', 'discoveredAttack', 'backRankMate', 'endgame', 'opening', 'middlegame']) {
    assert.ok(counts.get(theme) >= 100, `insufficient offline coverage for ${theme}`);
  }
  for (const theme of ['underPromotion', 'enPassant', 'castling', 'equality']) {
    assert.ok(counts.has(theme), `missing offline coverage for ${theme}`);
  }
});
