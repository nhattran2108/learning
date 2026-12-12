// Chạy: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const { LEVELS, LESSONS } = require('../js/data.js');
const P = require('../js/pinyin.js');
const G = require('../js/grader.js');

const bases = (t) => P.parse(t).syllables.map((s) => s.base).join(' ');
const tones = (t) => P.parse(t).syllables.map((s) => s.tone).join('');

test('dữ liệu: số chữ Hán = số âm tiết, âm tiết hợp lệ, id duy nhất', () => {
  const ids = new Set();
  const levelIds = new Set(LEVELS.map((l) => l.id));
  for (const ls of LESSONS) {
    assert.ok(levelIds.has(ls.level), ls.id);
    assert.ok(!ids.has(ls.id), 'trùng id ' + ls.id);
    ids.add(ls.id);
    ls.items.forEach(([han, py, vi], i) => {
      const where = `${ls.id}-${i + 1} ${han}`;
      const syl = P.parse(py).syllables;
      assert.equal(syl.length, G.hanChars(han).length, `${where}: ${syl.map((s) => s.base).join(' ')}`);
      syl.forEach((s) => assert.ok(P.isValid(s.base), `${where}: âm tiết lạ "${s.base}"`));
      assert.ok(vi, where + ': thiếu nghĩa');
    });
  }
});

test('pinyin: các cách gõ', () => {
  assert.equal(bases('ni3 hao3'), 'ni hao');
  assert.equal(tones('ni3 hao3'), '33');
  assert.equal(bases('nǐhǎo'), 'ni hao');
  assert.equal(tones('nǐhǎo'), '33');
  const p = P.parse('ni hao');
  assert.equal(p.hasTones, false);
  assert.equal(bases('nihao'), 'ni hao');
  for (const s of ['lü4', 'lu:4', 'lv4', 'lue4'].slice(0, 3)) assert.equal(bases(s), 'lv', s);
  assert.equal(bases('lüè'), 'lve');
  assert.equal(tones('xie4xie'), '40');
  assert.equal(tones('xie4xie5'), '40');
  assert.equal(bases("Xī'ān"), 'xi an');
  assert.equal(bases('xīān'), 'xi an');
  assert.equal(bases('xian'), 'xian');
  assert.equal(bases('fangan'), 'fan gan');
  assert.equal(bases('ni3hao3ma'), 'ni hao ma');
});

test('pinyin: numToMarks & mark', () => {
  assert.equal(P.numToMarks('ni3 hao3'), 'nǐ hǎo');
  assert.equal(P.numToMarks('lv4'), 'lǜ');
  assert.equal(P.numToMarks('xie4xie5'), 'xièxie');
  assert.equal(P.mark('gou', 3), 'gǒu');
  assert.equal(P.mark('liu', 2), 'liú');
  assert.equal(P.mark('gui', 4), 'guì');
});

const S = { han: '你好吗？', py: 'Nǐ hǎo ma?', vi: 'Bạn khỏe không?' };

test('chấm chữ Hán', () => {
  const ok = G.evaluate(S, '你好吗');
  assert.equal(ok.mode, 'hanzi');
  assert.equal(ok.correct, true);
  const part = G.evaluate(S, '你吗');
  assert.equal(part.correct, false);
  assert.equal(part.ref.map((x) => x.st).join(','), 'ok,miss,ok');
  assert.equal(part.ref[1].py, 'hǎo');
  const extra = G.evaluate(S, '你们好吗');
  assert.equal(extra.user.map((x) => x.st).join(','), 'ok,extra,ok,ok');
});

test('chấm pinyin', () => {
  const noTone = G.evaluate(S, 'ni hao ma');
  assert.equal(noTone.mode, 'pinyin');
  assert.equal(noTone.correct, true);
  assert.equal(noTone.tonesChecked, false);

  const req = G.evaluate(S, 'ni hao ma', { requireTones: true });
  assert.equal(req.correct, false);

  const wrongTone = G.evaluate(S, 'ni3 hao4 ma');
  assert.equal(wrongTone.ref.map((x) => x.st).join(','), 'ok,tone,ok');
  assert.ok(wrongTone.score > 0.8 && wrongTone.score < 1);

  // thanh nhẹ: gõ ma1 hay ma vẫn đúng
  assert.equal(G.evaluate(S, 'ni3 hao3 ma1').correct, true);

  // 一 / 不 biến điệu
  const yi = { han: '一个人', py: 'yí gè rén', vi: '' };
  assert.equal(G.evaluate(yi, 'yi1 ge4 ren2').correct, true);
  const bu = { han: '不是', py: 'bú shì', vi: '' };
  assert.equal(G.evaluate(bu, 'bu4 shi4').correct, true);

  const miss = G.evaluate(S, 'ni ma');
  assert.equal(miss.ref.map((x) => x.st).join(','), 'ok,miss,ok');
});

test('xem đáp án', () => {
  const r = G.reveal(S);
  assert.equal(r.revealed, true);
  assert.equal(r.ref.map((x) => x.text + x.py).join(' '), '你nǐ 好hǎo 吗ma');
});
