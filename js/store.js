/*
 * Lưu tiến độ trong localStorage của trình duyệt (không gửi đi đâu).
 * Ôn tập kiểu Leitner: sai -> hộp 0 (ôn ngay), đúng -> lên hộp, giãn khoảng cách.
 */
(function (root) {
  'use strict';

  const KEY = 'zh-nghe-chep.v1';
  const DAY = 86400000;
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // ngày, theo hộp
  const MASTER_BOX = 4;

  function defaults() {
    return {
      settings: {
        voiceURI: '', speedMul: 1, showMeaning: 'auto', autoplay: true,
        replayOnReveal: true, requireTones: false, allowOnline: false
      },
      progress: {}, cards: {}, days: [], stats: { attempts: 0, correct: 0 }, custom: [], last: null
    };
  }

  let cache = null;
  let mem = null; // dự phòng khi localStorage bị chặn

  function storage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function load() {
    const d = defaults();
    let raw = null;
    try { const ls = storage(); raw = ls ? ls.getItem(KEY) : mem; } catch (e) { raw = mem; }
    if (raw) {
      try {
        const o = JSON.parse(raw);
        Object.keys(d).forEach(function (k) { if (o[k] !== undefined) d[k] = o[k]; });
        d.settings = Object.assign(defaults().settings, o.settings || {});
        d.stats = Object.assign(defaults().stats, o.stats || {});
      } catch (e) { /* dữ liệu hỏng -> dùng mặc định */ }
    }
    cache = d;
    return d;
  }

  function get() { return cache || load(); }

  function save() {
    const raw = JSON.stringify(get());
    mem = raw;
    try { const ls = storage(); if (ls) ls.setItem(KEY, raw); } catch (e) { /* bỏ qua */ }
  }

  function today(t) {
    const d = t ? new Date(t) : new Date();
    const p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function markDay() {
    const d = get(), t = today();
    if (d.days.indexOf(t) < 0) d.days.push(t);
  }

  function record(sid, correct) {
    const d = get(), now = Date.now();
    d.stats.attempts++;
    if (correct) d.stats.correct++;
    let c = d.cards[sid];
    if (!correct) {
      c = c || { box: 0, due: now, wrong: 0, right: 0 };
      c.box = 0; c.due = now; c.wrong++; c.last = now;
    } else if (c) {
      c.box = Math.min(c.box + 1, INTERVALS.length - 1);
      c.due = now + INTERVALS[c.box] * DAY; c.right++; c.last = now;
    } else {
      c = { box: 2, due: now + INTERVALS[2] * DAY, wrong: 0, right: 1, last: now };
    }
    d.cards[sid] = c;
    markDay();
    save();
    return c;
  }

  function streak() {
    const set = new Set(get().days);
    let n = 0;
    let t = Date.now();
    if (!set.has(today(t))) t -= DAY; // chưa học hôm nay thì tính đến hôm qua
    while (set.has(today(t))) { n++; t -= DAY; }
    return n;
  }

  function saveLesson(id, score) {
    const d = get();
    const p = d.progress[id] || { best: 0, last: 0, done: 0 };
    p.best = Math.max(p.best, score); p.last = score; p.done++; p.at = Date.now();
    d.progress[id] = p;
    save();
  }

  function due(now) {
    now = now || Date.now();
    const cards = get().cards;
    return Object.keys(cards).filter(function (k) { return cards[k].due <= now; });
  }

  function hard(n) {
    const cards = get().cards;
    return Object.keys(cards).filter(function (k) { return cards[k].wrong > 0; })
      .sort(function (a, b) { return cards[b].wrong - cards[a].wrong; }).slice(0, n || 10);
  }

  function mastered() {
    const cards = get().cards;
    return Object.keys(cards).filter(function (k) { return cards[k].box >= MASTER_BOX; }).length;
  }

  function setSetting(k, v) { get().settings[k] = v; save(); }
  function setLast(id) { get().last = id; save(); }

  function addCustom(lesson) { get().custom.push(lesson); save(); }

  function removeCustom(id) {
    const d = get();
    d.custom = d.custom.filter(function (l) { return l.id !== id; });
    Object.keys(d.cards).forEach(function (k) { if (k.indexOf(id + '-') === 0) delete d.cards[k]; });
    delete d.progress[id];
    if (d.last === id) d.last = null;
    save();
  }

  function reset() {
    cache = defaults();
    save();
  }

  const ZhStore = {
    KEY: KEY, INTERVALS: INTERVALS, get: get, load: load, save: save, today: today, record: record,
    streak: streak, saveLesson: saveLesson, due: due, hard: hard, mastered: mastered,
    setSetting: setSetting, setLast: setLast, addCustom: addCustom, removeCustom: removeCustom, reset: reset
  };
  if (typeof module === 'object' && module.exports) module.exports = ZhStore;
  else root.ZhStore = ZhStore;
})(this);
