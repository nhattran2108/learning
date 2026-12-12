/* Giao diện: router theo hash, các màn hình, phiên luyện nghe – chép. */
(function () {
  'use strict';

  const DATA = window.ZhData, P = window.ZhPinyin, G = window.ZhGrader, Store = window.ZhStore, TTS = window.ZhTTS;
  const app = document.getElementById('app');

  // ---------- tiện ích ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel) { return app.querySelector(sel); }
  function pct(x) { return Math.round((x || 0) * 100); }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function settings() { return Store.get().settings; }
  function level(id) { return DATA.LEVELS.find(function (l) { return l.id === id; }) || DATA.LEVELS[0]; }

  function allLessons() { return DATA.LESSONS.concat(Store.get().custom || []); }
  function lessonById(id) { return allLessons().find(function (l) { return l.id === id; }); }
  function lessonsOf(lv) { return allLessons().filter(function (l) { return l.level === lv; }); }

  function itemsOf(lesson) {
    return lesson.items.map(function (it, i) {
      return { sid: lesson.id + '-' + (i + 1), han: it[0], py: it[1] || '', vi: it[2] || '', level: lesson.level, lessonId: lesson.id };
    });
  }
  function itemBySid(sid) {
    const k = sid.lastIndexOf('-');
    const lesson = lessonById(sid.slice(0, k));
    if (!lesson) return null;
    return itemsOf(lesson)[Number(sid.slice(k + 1)) - 1] || null;
  }

  function rateFor(item, slow) {
    return level(item.level).rate * (Number(settings().speedMul) || 1) * (slow ? 0.75 : 1);
  }

  function say(text, rate) {
    const r = TTS.speak(text, rate, settings());
    if (r === 'novoice' || r === false) renderVoiceWarn(true);
    return r === true;
  }

  // ---------- cảnh báo giọng đọc ----------
  function voiceWarnHTML() {
    if (!TTS.supported()) {
      return '<div class="warn">Trình duyệt này không hỗ trợ đọc văn bản (Web Speech API). Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>';
    }
    if (!TTS.loaded()) return '';
    if (TTS.zhVoices(settings().allowOnline).length) return '';
    const hasOnline = TTS.zhVoices(true).length > 0;
    return '<div class="warn"><b>Chưa có giọng đọc tiếng Trung trong máy.</b><ul>' +
      '<li><b>macOS:</b> Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng… → tải giọng Tiếng Trung (Trung Quốc đại lục), vd. Tingting.</li>' +
      '<li><b>Windows:</b> Settings → Time &amp; Language → Speech → Add voices → Chinese (Simplified, China).</li>' +
      '<li><b>iOS/Android:</b> cài giọng Trung trong phần Chuyển văn bản thành giọng nói.</li></ul>' +
      (hasOnline ? '<p>Trình duyệt có giọng online. Bạn có thể bật nó trong <a href="#/progress">Tiến độ → Cài đặt</a>. Lưu ý: câu sẽ được gửi tới máy chủ của nhà cung cấp trình duyệt để đọc.</p>' : '') +
      '<p>Cài xong thì tải lại trang.</p></div>';
  }
  function renderVoiceWarn(force) {
    const box = document.getElementById('voice-warn');
    if (!box) return;
    let html = voiceWarnHTML();
    if (!html && force) html = '<div class="warn">Không phát được âm thanh. Kiểm tra giọng đọc trong <a href="#/progress">Cài đặt</a>.</div>';
    box.innerHTML = html;
  }

  function updateBadge() {
    const n = Store.due().filter(itemBySid).length;
    const b = document.getElementById('due-badge');
    if (b) { b.textContent = n; b.hidden = n === 0; }
  }

  function setActiveNav(name) {
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === name);
    });
  }

  // ---------- trang chủ ----------
  function levelStats(lv) {
    const ls = lessonsOf(lv);
    const prog = Store.get().progress;
    let done = 0, sum = 0;
    ls.forEach(function (l) { const p = prog[l.id]; if (p) { done++; sum += p.best; } });
    return { total: ls.length, done: done, avg: done ? sum / done : 0 };
  }

  function statsHTML() {
    const d = Store.get();
    const acc = d.stats.attempts ? pct(d.stats.correct / d.stats.attempts) + '%' : '–';
    return '<div class="stats">' +
      stat(Store.streak(), 'ngày liên tiếp') +
      stat(d.stats.attempts, 'lượt chép') +
      stat(acc, 'chính xác') +
      stat(Store.mastered(), 'câu đã thuộc') + '</div>';
  }
  function stat(v, label) { return '<div class="stat"><b>' + esc(v) + '</b><span>' + esc(label) + '</span></div>'; }

  function viewHome() {
    setActiveNav('home');
    const d = Store.get();
    const last = d.last && lessonById(d.last);
    const dueN = Store.due().filter(itemBySid).length;
    const cont = last
      ? '<a class="btn primary" href="#/learn/' + esc(last.id) + '">Học tiếp: ' + esc(level(last.level).name) + ' · ' + esc(last.title) + '</a>'
      : '<a class="btn primary" href="#/learn/hsk1-1">Bắt đầu với HSK 1</a>';
    const rev = dueN ? '<a class="btn" href="#/review">Ôn ' + dueN + ' câu đến hạn</a>' : '';

    const levels = DATA.LEVELS.map(function (l) {
      const s = levelStats(l.id);
      return '<a class="level-card" href="#/level/' + l.id + '" style="--lv:' + l.color + '">' +
        '<div class="lv-top"><span class="lv-name">' + esc(l.name) + '</span><span class="lv-words">' + esc(l.words) + '</span></div>' +
        '<p>' + esc(l.desc) + '</p>' +
        '<div class="lv-meta">Tốc độ ×' + l.rate + (l.showMeaning ? ' · có nghĩa' : ' · ẩn nghĩa') + (l.clauses ? ' · nghe từng vế' : '') + '</div>' +
        '<div class="meter"><i style="width:' + (s.total ? pct(s.done / s.total) : 0) + '%"></i></div>' +
        '<div class="lv-prog">' + s.done + '/' + s.total + ' bài' + (s.done ? ' · TB ' + pct(s.avg) + '%' : '') + '</div></a>';
    }).join('');

    app.innerHTML =
      '<section class="hero"><h1>Nghe kỹ. Chép đúng. <span class="zh">听写</span></h1>' +
      '<p>Nghe câu tiếng Trung theo đúng trình độ của bạn, rồi gõ lại bằng <b>chữ Hán</b> hoặc <b>pinyin</b>. Ứng dụng tô màu từng chữ đúng/sai/sai thanh, và tự đưa câu sai vào lịch ôn tập.</p>' +
      '<div class="row">' + cont + rev + '</div></section>' +
      '<div id="voice-warn"></div>' +
      statsHTML() +
      '<h2>Chọn cấp độ</h2><div class="level-grid">' + levels + '</div>' +
      '<h2>Cách học</h2><ol class="steps">' +
      '<li><b>Nghe</b><span>Bấm ▶ hoặc Ctrl+Enter. Nghe chậm hoặc từng vế nếu câu dài.</span></li>' +
      '<li><b>Chép</b><span>Gõ chữ Hán (bộ gõ pinyin) hoặc pinyin: ni3 hao3 / nǐ hǎo / ni hao.</span></li>' +
      '<li><b>Đối chiếu</b><span>Xanh = đúng, cam = sai thanh, đỏ = thiếu/sai. Nghe lại rồi sửa.</span></li>' +
      '<li><b>Ôn tập</b><span>Câu sai quay lại vào hôm sau, rồi giãn dần 3 → 7 → 14 ngày.</span></li></ol>';
    renderVoiceWarn();
  }

  // ---------- trang cấp độ ----------
  function viewLevel(id) {
    setActiveNav('home');
    const l = level(id);
    const prog = Store.get().progress;
    const list = lessonsOf(l.id).map(function (ls) {
      const p = prog[ls.id];
      const rows = itemsOf(ls).map(function (it) {
        return '<tr><td><button class="icon" data-act="say" data-sid="' + esc(it.sid) + '" title="Nghe">▶</button></td>' +
          '<td class="zh">' + esc(it.han) + '</td><td class="py">' + esc(it.py) + '</td><td>' + esc(it.vi) + '</td></tr>';
      }).join('');
      return '<div class="lesson">' +
        '<div class="lesson-head"><div><h3>' + esc(ls.title) + (String(ls.id).charAt(0) === 'c' ? ' <span class="tag">của tôi</span>' : '') + '</h3>' +
        '<span class="muted">' + ls.items.length + ' câu' + (p ? ' · cao nhất ' + p.best + '% · đã học ' + p.done + ' lần' : ' · chưa học') + '</span></div>' +
        '<a class="btn primary" href="#/learn/' + esc(ls.id) + '">' + (p ? 'Học lại' : 'Bắt đầu') + '</a></div>' +
        '<details><summary>Xem trước các câu</summary><table class="preview-table">' + rows + '</table></details></div>';
    }).join('') || '<p class="muted">Chưa có bài nào.</p>';

    app.innerHTML =
      '<a class="back" href="#/">← Tất cả cấp độ</a>' +
      '<section class="level-head" style="--lv:' + l.color + '"><h1>' + esc(l.name) + '</h1><p>' + esc(l.desc) + '</p>' +
      '<div class="tip">💡 ' + esc(l.tip) + '</div></section>' +
      '<div id="voice-warn"></div>' + list;
    renderVoiceWarn();
  }

  // ---------- phiên luyện ----------
  let S = null; // phiên hiện tại

  function newSession(opts) {
    return {
      title: opts.title, lessonId: opts.lessonId || null, kind: opts.kind, back: opts.back || '#/',
      items: opts.items, idx: 0,
      st: opts.items.map(function () { return { plays: 0, hints: {}, checked: false, recorded: false, result: null, value: '', checkedValue: null }; })
    };
  }

  function startLesson(id) {
    const ls = lessonById(id);
    if (!ls) { app.innerHTML = '<p>Không tìm thấy bài. <a href="#/">Về trang chủ</a></p>'; return; }
    Store.setLast(id);
    S = newSession({ title: level(ls.level).name + ' · ' + ls.title, lessonId: id, kind: 'lesson', back: '#/level/' + ls.level, items: itemsOf(ls) });
    renderItem(true);
  }

  function startReview() {
    setActiveNav('review');
    const items = shuffle(Store.due().map(itemBySid).filter(Boolean));
    if (!items.length) {
      const hard = Store.hard(8).map(itemBySid).filter(Boolean);
      app.innerHTML = '<section class="empty"><h1>Không có câu nào đến hạn ôn 🎉</h1>' +
        '<p>Câu bạn chép sai sẽ xuất hiện ở đây vào hôm sau, rồi giãn dần thành 3, 7, 14 ngày.</p>' +
        '<a class="btn primary" href="#/">Học bài mới</a></section>' +
        (hard.length ? '<h2>Những câu bạn hay sai nhất</h2><ul class="sum-list">' + hard.map(function (it) {
          return '<li><button class="icon" data-act="say" data-sid="' + esc(it.sid) + '">▶</button><div><div class="zh">' + esc(it.han) + '</div><div class="py">' + esc(it.py) + '</div><div class="muted">' + esc(it.vi) + '</div></div></li>';
        }).join('') + '</ul><button class="btn" data-act="practice-hard">Luyện các câu này</button>' : '');
      return;
    }
    S = newSession({ title: 'Ôn tập · ' + items.length + ' câu', kind: 'review', back: '#/', items: items.slice(0, 30) });
    renderItem(true);
  }

  function cur() { return S.items[S.idx]; }
  function curSt() { return S.st[S.idx]; }

  function meaningShown(item) {
    const m = settings().showMeaning;
    if (m === 'on') return true;
    if (m === 'off') return false;
    return level(item.level).showMeaning;
  }

  function clausesOf(item) {
    if (!level(item.level).clauses) return [];
    const parts = item.han.split(/(?<=[，、；：,;])/).map(function (s) { return s.trim(); }).filter(function (s) { return G.hanChars(s).length; });
    return parts.length > 1 ? parts : [];
  }

  function renderItem(autoplay) {
    const item = cur(), st = curSt(), lv = level(item.level);
    const n = S.items.length;
    const clauses = clausesOf(item);
    app.innerHTML =
      '<div class="sess-head"><a class="back" href="' + esc(S.back) + '">← Thoát</a>' +
      '<span class="sess-title">' + esc(S.title) + '</span><span class="sess-count">' + (S.idx + 1) + '/' + n + '</span></div>' +
      '<div class="meter sess-bar" style="--lv:' + lv.color + '"><i style="width:' + pct(S.idx / n) + '%"></i></div>' +
      '<div id="voice-warn"></div>' +
      '<section class="card" style="--lv:' + lv.color + '">' +
      '<div class="player">' +
      '<button class="play" data-act="play" title="Ctrl+Enter">▶<span>Nghe</span></button>' +
      '<div class="player-side"><div class="row">' +
      '<button class="btn small" data-act="slow" title="Ctrl+Shift+Enter">🐢 Nghe chậm</button>' +
      clauses.map(function (c, i) { return '<button class="btn small" data-act="clause" data-i="' + i + '">Vế ' + (i + 1) + '</button>'; }).join('') +
      '</div><div class="muted" id="plays"></div>' +
      '<label class="voice-pick muted">Giọng <select id="sess-voice" data-setting="voiceURI">' + voiceOptions() + '</select></label></div></div>' +
      '<div class="hints"><div class="row">' +
      (meaningShown(item) ? '' : '<button class="btn small ghost" data-act="hint" data-h="meaning">Nghĩa</button>') +
      '<button class="btn small ghost" data-act="hint" data-h="count">Số chữ</button>' +
      (item.py ? '<button class="btn small ghost" data-act="hint" data-h="pinyin" title="Dùng gợi ý này thì câu không được tính là đúng">Pinyin</button>' : '') +
      '</div><div id="hint-out"></div></div>' +
      '<input id="ans" class="ans" type="text" lang="zh" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' +
      'placeholder="Gõ chữ Hán hoặc pinyin (vd. ni3 hao3)…" value="' + esc(st.value) + '">' +
      '<div id="pv" class="pv"></div>' +
      '<div class="actions" id="actions"></div>' +
      '<div id="result"></div></section>' +
      '<p class="kbd"><kbd>Enter</kbd> kiểm tra / câu tiếp · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> nghe lại · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> nghe chậm</p>';
    renderPlays(); renderHints(); renderActions(); renderResult(); renderVoiceWarn();
    const ans = $('#ans');
    ans.focus();
    if (autoplay && settings().autoplay && !st.plays) setTimeout(function () { if (S && cur() === item) play(false); }, 350);
  }

  // Danh sách giọng – giọng tốt nhất đứng đầu (xem TTS.zhVoices)
  function voiceOptions() {
    const s = settings();
    const voices = TTS.zhVoices(s.allowOnline);
    const best = voices[0];
    return '<option value="">Tự chọn' + (best ? ' (' + esc(best.name) + ')' : '') + '</option>' + voices.map(function (v) {
      return '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === s.voiceURI ? ' selected' : '') + '>' +
        esc(v.name + ' (' + v.lang + ')' + (v.localService === false ? ' – online' : '')) + '</option>';
    }).join('');
  }

  function renderPlays() {
    const item = cur(), st = curSt();
    const el = $('#plays');
    if (el) el.textContent = 'Đã nghe ' + st.plays + ' lần · tốc độ ×' + (Math.round(rateFor(item, false) * 100) / 100);
  }

  function renderHints() {
    const item = cur(), st = curSt();
    const out = [];
    if (meaningShown(item) || st.hints.meaning) out.push('<div class="hint"><span>Nghĩa</span>' + esc(item.vi) + '</div>');
    if (st.hints.count) {
      const k = G.hanChars(item.han).length;
      out.push('<div class="hint"><span>Số chữ</span><span class="slots">' + new Array(k + 1).join('<i></i>') + '</span> ' + k + ' chữ</div>');
    }
    if (st.hints.pinyin) out.push('<div class="hint"><span>Pinyin</span><span class="py">' + esc(item.py) + '</span></div>');
    $('#hint-out').innerHTML = out.join('');
  }

  function renderActions() {
    const st = curSt();
    const last = S.idx === S.items.length - 1;
    $('#actions').innerHTML = st.checked
      ? '<button class="btn" data-act="retry">Thử lại</button><button class="btn primary" data-act="next">' + (last ? 'Xem kết quả' : 'Câu tiếp →') + '</button>'
      : '<button class="btn primary" data-act="check">Kiểm tra</button><button class="btn ghost" data-act="reveal">Xem đáp án</button>';
  }

  function verdict(r, st) {
    if (r.revealed) return ['info', 'Đáp án'];
    if (r.mode === 'nopinyin') return ['bad', 'Bài này chưa có pinyin — hãy gõ bằng chữ Hán'];
    if (r.score === 1 && st.hints.pinyin) return ['tone', 'Đúng (có dùng gợi ý pinyin)'];
    if (r.score === 1 && r.mode === 'pinyin' && !r.tonesChecked) return ['ok', 'Đúng — chưa kiểm tra thanh điệu (gõ thêm số thanh để luyện thanh)'];
    if (r.score === 1) return ['ok', 'Chính xác! 🎉'];
    if (r.score >= 0.75) return ['tone', 'Gần đúng · ' + pct(r.score) + '%'];
    return ['bad', 'Chưa đúng · ' + pct(r.score) + '%'];
  }

  function renderResult() {
    const item = cur(), st = curSt(), r = st.result;
    const box = $('#result');
    if (!r) { box.innerHTML = ''; return; }
    const v = verdict(r, st);
    let html = '<div class="verdict v-' + v[0] + '">' + esc(v[1]) + '</div>';
    if (r.user.length) {
      html += '<div class="res-row"><span class="res-label">Bạn gõ</span><div class="toks">' + r.user.map(function (t) {
        return '<span class="t t-' + t.st + (r.mode === 'hanzi' ? ' zh' : '') + '">' + esc(t.text) + '</span>';
      }).join(r.mode === 'hanzi' ? '' : ' ') + '</div></div>';
    }
    if (r.mode === 'hanzi') {
      html += '<div class="res-row"><span class="res-label">Đáp án</span><div class="ruby-line">' + r.ref.map(function (t) {
        return '<ruby class="c c-' + t.st + '">' + esc(t.text) + '<rt>' + esc(t.py) + '</rt></ruby>';
      }).join('') + '</div></div>';
    } else if (r.mode === 'pinyin') {
      html += '<div class="res-row"><span class="res-label">Đáp án</span><div class="chips">' + r.ref.map(function (t) {
        return '<span class="chip p-' + t.st + '"><b>' + esc(t.text) + '</b>' + (t.han ? '<i class="zh">' + esc(t.han) + '</i>' : '') + '</span>';
      }).join('') + '</div></div>';
    }
    html += '<div class="answer"><div class="zh big">' + esc(item.han) + '</div>' +
      (item.py ? '<div class="py">' + esc(item.py) + '</div>' : '') +
      (item.vi ? '<div class="vi">' + esc(item.vi) + '</div>' : '') +
      '<button class="btn small ghost" data-act="play">▶ Nghe lại</button></div>';
    if (!r.revealed) {
      html += '<div class="legend"><span class="c-ok">đúng</span>' + (r.mode === 'pinyin' && r.tonesChecked ? '<span class="p-tone">sai thanh</span>' : '') +
        '<span class="c-miss">thiếu / sai</span><span class="t-extra">thừa</span></div>';
    }
    box.innerHTML = html;
  }

  function play(slow, text) {
    const item = cur(), st = curSt();
    if (say(text || item.han, rateFor(item, slow))) { st.plays++; renderPlays(); }
  }

  function check() {
    const item = cur(), st = curSt();
    const ans = $('#ans');
    const val = ans.value.trim();
    st.value = ans.value;
    if (!val) { ans.classList.add('shake'); setTimeout(function () { ans.classList.remove('shake'); }, 400); ans.focus(); return; }
    const r = G.evaluate(item, val, { requireTones: settings().requireTones });
    st.result = r; st.checked = true; st.checkedValue = ans.value;
    if (!st.recorded && r.mode !== 'nopinyin') {
      const correct = r.correct && !st.hints.pinyin;
      Store.record(item.sid, correct);
      st.recorded = true; st.score = st.hints.pinyin ? Math.min(r.score, 0.5) : r.score;
      updateBadge();
    }
    renderActions(); renderResult();
    if (!r.correct && settings().replayOnReveal) play(false);
    ans.focus();
  }

  function reveal() {
    const item = cur(), st = curSt();
    st.result = G.reveal(item); st.checked = true; st.checkedValue = $('#ans').value;
    if (!st.recorded) { Store.record(item.sid, false); st.recorded = true; st.score = 0; updateBadge(); }
    renderActions(); renderResult();
    if (settings().replayOnReveal) play(false);
  }

  function retry() {
    const st = curSt();
    st.checked = false; st.result = null; st.value = '';
    const ans = $('#ans'); ans.value = ''; $('#pv').textContent = '';
    renderActions(); renderResult(); ans.focus();
  }

  function next() {
    TTS.stop();
    if (S.idx < S.items.length - 1) { S.idx++; renderItem(true); }
    else summary();
  }

  function summary() {
    const scores = S.st.map(function (s) { return s.score || 0; });
    const avg = scores.reduce(function (a, b) { return a + b; }, 0) / (scores.length || 1);
    const p = pct(avg);
    if (S.kind === 'lesson' && S.lessonId) Store.saveLesson(S.lessonId, p);
    const wrong = S.items.filter(function (it, i) { return (S.st[i].score || 0) < 1; });
    let nextBtn = '';
    if (S.kind === 'lesson') {
      const ls = lessonById(S.lessonId);
      const same = lessonsOf(ls.level);
      const i = same.findIndex(function (x) { return x.id === ls.id; });
      let nx = same[i + 1];
      if (!nx) {
        const li = DATA.LEVELS.findIndex(function (l) { return l.id === ls.level; });
        const nl = DATA.LEVELS[li + 1];
        nx = nl && lessonsOf(nl.id)[0];
      }
      if (nx) nextBtn = '<a class="btn primary" href="#/learn/' + esc(nx.id) + '">Bài tiếp theo →</a>';
    }
    app.innerHTML =
      '<section class="summary"><h1>' + (p >= 90 ? 'Xuất sắc! 🎉' : p >= 70 ? 'Làm tốt lắm!' : 'Cố lên, nghe thêm vài lần nhé!') + '</h1>' +
      '<div class="big-score">' + p + '%</div><p class="muted">' + esc(S.title) + ' · ' + (S.items.length - wrong.length) + '/' + S.items.length + ' câu đúng hoàn toàn</p>' +
      '<div class="row center">' + (wrong.length ? '<button class="btn" data-act="retry-wrong">Luyện lại ' + wrong.length + ' câu sai</button>' : '') +
      nextBtn + '<a class="btn ghost" href="' + esc(S.back) + '">Quay lại</a></div></section>' +
      '<ul class="sum-list">' + S.items.map(function (it, i) {
        const sc = S.st[i].score || 0;
        return '<li class="' + (sc === 1 ? 'ok' : sc >= 0.75 ? 'near' : 'bad') + '"><button class="icon" data-act="say" data-sid="' + esc(it.sid) + '">▶</button>' +
          '<div><div class="zh">' + esc(it.han) + '</div><div class="py">' + esc(it.py) + '</div><div class="muted">' + esc(it.vi) + '</div></div>' +
          '<span class="sum-score">' + pct(sc) + '%</span></li>';
      }).join('') + '</ul>';
    S.wrong = wrong;
  }

  // ---------- bài của tôi ----------
  function parseCustom(text) {
    const items = [], warns = [];
    String(text || '').split(/\r?\n/).forEach(function (line, n) {
      if (!line.trim()) return;
      const parts = line.split(/\s*[|\t]\s*/);
      const han = (parts[0] || '').trim();
      let py = (parts[1] || '').trim();
      const vi = (parts.slice(2).join(' | ') || '').trim();
      if (!G.hanChars(han).length) { warns.push('Dòng ' + (n + 1) + ': không có chữ Hán – bỏ qua.'); return; }
      if (/[0-5]/.test(py)) py = P.numToMarks(py);
      if (py) {
        const a = G.hanChars(han).length, b = P.parse(py).syllables.length;
        if (a !== b) warns.push('Dòng ' + (n + 1) + ': ' + a + ' chữ Hán nhưng ' + b + ' âm tiết pinyin – sẽ không hiện pinyin trên từng chữ.');
      } else {
        warns.push('Dòng ' + (n + 1) + ': không có pinyin – câu này chỉ chấm được khi gõ chữ Hán.');
      }
      items.push([han, py, vi]);
    });
    return { items: items, warns: warns };
  }

  function viewCustom(msg) {
    setActiveNav('custom');
    const list = (Store.get().custom || []).map(function (l) {
      return '<li><div><b>' + esc(l.title) + '</b> <span class="muted">' + esc(level(l.level).name) + ' · ' + l.items.length + ' câu</span></div>' +
        '<div class="row"><a class="btn small primary" href="#/learn/' + esc(l.id) + '">Học</a>' +
        '<button class="btn small ghost" data-act="del-custom" data-id="' + esc(l.id) + '">Xoá</button></div></li>';
    }).join('');
    app.innerHTML =
      '<h1>Bài của tôi</h1><p class="muted">Tự thêm câu để luyện nghe – chép (vd. câu trong giáo trình của bạn). Dữ liệu chỉ lưu trong trình duyệt này.</p>' +
      (list ? '<ul class="custom-list">' + list + '</ul>' : '') +
      '<section class="card form"><h2>Tạo bài mới</h2>' +
      '<label>Tên bài<input id="c-title" type="text" placeholder="vd. Bài 5 – Đi chợ"></label>' +
      '<label>Cấp độ (quyết định tốc độ đọc, ẩn/hiện nghĩa)<select id="c-level">' +
      DATA.LEVELS.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Các câu – mỗi dòng: <code>chữ Hán | pinyin | nghĩa</code> (pinyin và nghĩa có thể bỏ trống, pinyin gõ số thanh cũng được)' +
      '<textarea id="c-text" rows="8" placeholder="我想去超市。| wo3 xiang3 qu4 chao1shi4 | Tôi muốn đi siêu thị.\n今天很冷。| jīntiān hěn lěng | Hôm nay rất lạnh."></textarea></label>' +
      '<div id="c-msg">' + (msg || '') + '</div>' +
      '<button class="btn primary" data-act="add-custom">Tạo bài</button></section>';
  }

  function addCustom() {
    const title = $('#c-title').value.trim() || 'Bài không tên';
    const lv = $('#c-level').value;
    const res = parseCustom($('#c-text').value);
    if (!res.items.length) {
      $('#c-msg').innerHTML = '<div class="warn">Chưa có câu hợp lệ nào.' + (res.warns.length ? '<ul><li>' + res.warns.map(esc).join('</li><li>') + '</li></ul>' : '') + '</div>';
      return;
    }
    const id = 'c' + Date.now().toString(36);
    Store.addCustom({ id: id, level: lv, title: title, items: res.items });
    viewCustom('<div class="okmsg">Đã tạo bài “' + esc(title) + '” (' + res.items.length + ' câu). <a href="#/learn/' + id + '">Học ngay →</a></div>' +
      (res.warns.length ? '<div class="warn"><ul><li>' + res.warns.map(esc).join('</li><li>') + '</li></ul></div>' : ''));
  }

  // ---------- tiến độ & cài đặt ----------
  function viewProgress() {
    setActiveNav('progress');
    const d = Store.get(), s = d.settings;
    const levels = DATA.LEVELS.map(function (l) {
      const st = levelStats(l.id);
      return '<div class="prog-row" style="--lv:' + l.color + '"><span>' + esc(l.name) + '</span>' +
        '<div class="meter"><i style="width:' + (st.total ? pct(st.done / st.total) : 0) + '%"></i></div>' +
        '<span class="muted">' + st.done + '/' + st.total + (st.done ? ' · ' + pct(st.avg) + '%' : '') + '</span></div>';
    }).join('');
    const voiceOpts = voiceOptions();
    function sel(key, opts) {
      return '<select data-setting="' + key + '">' + opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (String(s[key]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select>';
    }
    function chk(key, label) {
      return '<label class="chk"><input type="checkbox" data-setting="' + key + '"' + (s[key] ? ' checked' : '') + '> ' + label + '</label>';
    }
    app.innerHTML =
      '<h1>Tiến độ</h1>' + statsHTML() +
      '<div class="stats">' + stat(d.days.length, 'ngày đã học') + stat(Store.due().filter(itemBySid).length, 'câu cần ôn') + '</div>' +
      '<section class="card"><h2>Theo cấp độ</h2>' + levels + '</section>' +
      '<section class="card form"><h2>Cài đặt</h2>' +
      '<label>Giọng đọc' + '<div class="row"><select data-setting="voiceURI">' + voiceOpts + '</select>' +
      '<button class="btn small" data-act="test-voice">▶ Thử giọng</button></div></label>' +
      '<label>Tốc độ (nhân với tốc độ của cấp độ)' + sel('speedMul', [[0.8, '×0.8 – chậm hơn'], [1, '×1 – theo cấp độ'], [1.15, '×1.15 – nhanh hơn'], [1.3, '×1.3 – thử thách']]) + '</label>' +
      '<label>Hiện nghĩa tiếng Việt' + sel('showMeaning', [['auto', 'Theo cấp độ (HSK 1–2 hiện, 3–6 ẩn)'], ['on', 'Luôn hiện'], ['off', 'Luôn ẩn']]) + '</label>' +
      chk('autoplay', 'Tự phát câu khi chuyển câu') +
      chk('replayOnReveal', 'Đọc lại câu khi sai / xem đáp án') +
      chk('requireTones', 'Bắt buộc thanh điệu khi gõ pinyin') +
      chk('allowOnline', 'Cho phép giọng online <span class="muted">(câu sẽ được gửi tới máy chủ của nhà cung cấp trình duyệt, vd. Google)</span>') +
      '</section>' +
      '<section class="card"><h2>Dữ liệu</h2><p class="muted">Tiến độ chỉ lưu trong trình duyệt này (localStorage), không gửi đi đâu.</p>' +
      '<button class="btn danger" data-act="reset">Xoá toàn bộ tiến độ</button></section>';
  }

  // ---------- router ----------
  function route() {
    TTS.stop();
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    window.scrollTo(0, 0);
    switch (parts[0]) {
      case 'level': viewLevel(parts[1]); break;
      case 'learn': setActiveNav('home'); startLesson(decodeURIComponent(parts[1] || '')); break;
      case 'review': startReview(); break;
      case 'custom': viewCustom(); break;
      case 'progress': viewProgress(); break;
      default: S = null; viewHome();
    }
    updateBadge();
  }

  // ---------- sự kiện ----------
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    switch (act) {
      case 'play': play(false); break;
      case 'slow': play(true); break;
      case 'clause': play(false, clausesOf(cur())[Number(el.getAttribute('data-i'))]); break;
      case 'hint': curSt().hints[el.getAttribute('data-h')] = true; el.disabled = true; renderHints(); $('#ans').focus(); break;
      case 'check': check(); break;
      case 'reveal': reveal(); break;
      case 'retry': retry(); break;
      case 'next': next(); break;
      case 'say': {
        const it = itemBySid(el.getAttribute('data-sid'));
        if (it) say(it.han, level(it.level).rate * (Number(settings().speedMul) || 1));
        break;
      }
      case 'retry-wrong':
        if (S && S.wrong && S.wrong.length) {
          S = newSession({ title: 'Luyện lại câu sai', kind: 'retry', back: S.back, items: S.wrong.slice() });
          renderItem(true);
        }
        break;
      case 'practice-hard': {
        const items = Store.hard(8).map(itemBySid).filter(Boolean);
        if (items.length) { S = newSession({ title: 'Câu hay sai', kind: 'retry', back: '#/review', items: items }); renderItem(true); }
        break;
      }
      case 'add-custom': addCustom(); break;
      case 'del-custom':
        if (confirm('Xoá bài này và tiến độ của nó? Không thể hoàn tác.')) { Store.removeCustom(el.getAttribute('data-id')); viewCustom(); updateBadge(); }
        break;
      case 'test-voice': say('你好，欢迎来练习听写。', 0.9); break;
      case 'reset':
        if (confirm('Xoá toàn bộ tiến độ, lịch ôn tập, cài đặt và bài tự tạo? Không thể hoàn tác.')) { Store.reset(); viewProgress(); updateBadge(); }
        break;
    }
  });

  document.addEventListener('change', function (e) {
    const el = e.target;
    const key = el.getAttribute && el.getAttribute('data-setting');
    if (!key) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (key === 'speedMul') v = Number(v);
    Store.setSetting(key, v);
    if (key === 'allowOnline') viewProgress();
    if (key === 'voiceURI') {
      if (el.id === 'sess-voice' && S) { play(false); $('#ans').focus(); }
      else say('你好，欢迎来练习听写。', 0.9);
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id !== 'ans' || !S) return;
    curSt().value = e.target.value;
    const v = e.target.value;
    $('#pv').textContent = /[a-zü:]+[0-5]/i.test(v) ? P.numToMarks(v) : '';
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.id !== 'ans' || !S || e.key !== 'Enter') return;
    if (e.isComposing || e.keyCode === 229) return; // đang gõ bằng bộ gõ tiếng Trung
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) { play(e.shiftKey); return; }
    const st = curSt();
    if (!st.checked || e.target.value !== st.checkedValue) check();
    else next();
  });

  TTS.onChange(function () {
    renderVoiceWarn();
    const sv = document.getElementById('sess-voice');
    if (sv) sv.innerHTML = voiceOptions();
  });
  setTimeout(function () { renderVoiceWarn(); }, 1500);
  window.addEventListener('hashchange', route);
  route();
})();
