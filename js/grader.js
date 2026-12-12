/*
 * Chấm bài chép chính tả.
 * - Nếu người học gõ chữ Hán: so từng chữ Hán (bỏ dấu câu).
 * - Nếu gõ pinyin: so từng âm tiết; thanh điệu chỉ kiểm tra khi người học có gõ thanh
 *   (hoặc bật "bắt buộc thanh điệu").
 */
(function (root) {
  'use strict';

  const P = (typeof module === 'object' && module.exports) ? require('./pinyin.js') : root.ZhPinyin;
  const D = (typeof module === 'object' && module.exports) ? require('./diff.js') : root.ZhDiff;

  const HAN_RE = /\p{Script=Han}/u;
  function isHan(ch) { return HAN_RE.test(ch); }
  function hanChars(text) { return Array.from(String(text || '')).filter(isHan); }

  // Thanh điệu "chấp nhận được": thanh nhẹ, biến điệu 一 / 不
  function toneEq(base, refT, userT) {
    if (refT === userT) return true;
    if (refT === 0) return true;
    if (base === 'yi' && [1, 2, 4].indexOf(refT) >= 0 && [1, 2, 4].indexOf(userT) >= 0) return true;
    if (base === 'bu' && [2, 4].indexOf(refT) >= 0 && [2, 4].indexOf(userT) >= 0) return true;
    return false;
  }

  function evaluate(s, input, opts) {
    opts = opts || {};
    const text = String(input || '').trim();
    const refHan = hanChars(s.han);
    const refPy = P.parse(s.py || '').syllables;
    const aligned = refPy.length === refHan.length;

    if (HAN_RE.test(text)) {
      const user = hanChars(text);
      const pairs = D.lcsPairs(refHan, user);
      const refSt = refHan.map(function () { return 'miss'; });
      const userSt = user.map(function () { return 'extra'; });
      pairs.forEach(function (p) { refSt[p[0]] = 'ok'; userSt[p[1]] = 'ok'; });
      const score = pairs.length / Math.max(refHan.length, user.length, 1);
      return {
        mode: 'hanzi', score: score, correct: score === 1, tonesChecked: false,
        ref: refHan.map(function (c, i) {
          return { text: c, st: refSt[i], py: aligned ? P.mark(refPy[i].base, refPy[i].tone) : '' };
        }),
        user: user.map(function (c, j) { return { text: c, st: userSt[j] }; })
      };
    }

    const up = P.parse(text);
    if (!refPy.length || !up.syllables.length) {
      return { mode: 'nopinyin', score: 0, correct: false, tonesChecked: false, ref: [], user: [] };
    }
    const tonesChecked = up.hasTones || !!opts.requireTones;
    const pairs = D.lcsPairs(refPy, up.syllables, function (x, y) { return x.base === y.base; });
    const refSt = refPy.map(function () { return 'miss'; });
    const userSt = up.syllables.map(function () { return 'extra'; });
    let ok = 0, tone = 0;
    pairs.forEach(function (p) {
      const r = refPy[p[0]], u = up.syllables[p[1]];
      let st = 'ok';
      if (tonesChecked && !(u.tone != null && toneEq(r.base, r.tone, u.tone))) st = 'tone';
      refSt[p[0]] = st; userSt[p[1]] = st;
      if (st === 'ok') ok++; else tone++;
    });
    const score = (ok + 0.5 * tone) / Math.max(refPy.length, up.syllables.length, 1);
    return {
      mode: 'pinyin', score: score, correct: score === 1, tonesChecked: tonesChecked,
      ref: refPy.map(function (x, i) {
        return { text: P.mark(x.base, x.tone), st: refSt[i], han: aligned ? refHan[i] : '' };
      }),
      user: up.syllables.map(function (x, j) { return { text: P.mark(x.base, x.tone), st: userSt[j] }; })
    };
  }

  // Xem đáp án: hiển thị toàn bộ, không chấm điểm
  function reveal(s) {
    const refHan = hanChars(s.han);
    const refPy = P.parse(s.py || '').syllables;
    const aligned = refPy.length === refHan.length;
    return {
      mode: 'hanzi', score: 0, correct: false, tonesChecked: false, revealed: true,
      ref: refHan.map(function (c, i) {
        return { text: c, st: 'show', py: aligned ? P.mark(refPy[i].base, refPy[i].tone) : '' };
      }),
      user: []
    };
  }

  const ZhGrader = { isHan: isHan, hanChars: hanChars, toneEq: toneEq, evaluate: evaluate, reveal: reveal };
  if (typeof module === 'object' && module.exports) module.exports = ZhGrader;
  else root.ZhGrader = ZhGrader;
})(this);
