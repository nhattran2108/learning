/*
 * Phân tích pinyin: tách âm tiết + thanh điệu.
 * Chấp nhận: dấu thanh (nǐ hǎo), số thanh (ni3 hao3), không dấu (ni hao),
 * ü viết là ü / v / u: ; thanh nhẹ là 5 hoặc 0 hoặc để trống.
 */
(function (root) {
  'use strict';

  const LIST = (
    'a ai an ang ao e ei en eng er o ou ' +
    'ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'fa fan fang fei fen feng fo fou fu ' +
    'da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'ta tai tan tang tao te tei teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nun nuo nv nve ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lun luo lv lve ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo ' +
    'cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ' +
    'sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'za zai zan zang zao ze zei zen zeng zi zong zou zu zuan zui zun zuo ' +
    'ca cai can cang cao ce cen ceng ci cong cou cu cuan cui cun cuo ' +
    'sa sai san sang sao se sen seng si song sou su suan sui sun suo ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'wa wai wan wang wei wen weng wo wu ' +
    'lue nue r'
  ).split(/\s+/).filter(Boolean);
  const SYLLABLES = new Set(LIST);
  const MAX_LEN = 6;

  // ký tự có dấu -> [chữ gốc, thanh]
  const MARKS = {};
  const TABLE = {
    a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ', n: 'ńňǹ'
  };
  Object.keys(TABLE).forEach(function (base) {
    const s = TABLE[base];
    for (let i = 0; i < s.length; i++) MARKS[s[i]] = [base, base === 'n' ? i + 2 : i + 1];
  });
  MARKS['ü'] = ['v', null];

  function isValid(base) { return SYLLABLES.has(base); }

  // Chuẩn hoá chữ thành mảng {ch, tone}
  function normalize(text) {
    return String(text || '').normalize('NFC').toLowerCase().replace(/u:/g, 'v');
  }

  /* Tách chuỗi chữ cái (không dấu cách) thành âm tiết bằng quy hoạch động.
   * letters: mảng ký tự gốc; marks: mảng thanh (hoặc null) tương ứng. */
  function segmentLetters(letters, marks) {
    const n = letters.length;
    const best = new Array(n + 1).fill(Infinity);
    const prev = new Array(n + 1).fill(-1);
    best[0] = 0;
    for (let i = 1; i <= n; i++) {
      for (let j = Math.max(0, i - MAX_LEN); j < i; j++) {
        if (best[j] === Infinity) continue;
        const sub = letters.slice(j, i).join('');
        let cost;
        if (SYLLABLES.has(sub)) {
          cost = 1;
          // Quy tắc pinyin: âm tiết bắt đầu bằng a/e/o giữa từ phải có dấu ' -> ưu tiên cách tách khác
          if (j > 0 && /^[aeo]/.test(sub)) cost += 0.1;
          let m = 0;
          for (let k = j; k < i; k++) if (marks[k] != null) m++;
          if (m > 1) cost += 10;
        } else if (i - j === 1) {
          cost = 50;
        } else continue;
        if (best[j] + cost < best[i]) { best[i] = best[j] + cost; prev[i] = j; }
      }
    }
    const out = [];
    let i = n;
    while (i > 0) {
      const j = prev[i];
      let tone = null;
      for (let k = j; k < i; k++) if (marks[k] != null) tone = marks[k];
      out.unshift({ base: letters.slice(j, i).join(''), tone: tone });
      i = j;
    }
    return out;
  }

  function segment(word) {
    const w = normalize(word).replace(/ü/g, 'v');
    return segmentLetters(w.split(''), w.split('').map(function () { return null; }));
  }

  function fixBase(b) {
    if (b === 'lue') return 'lve';
    if (b === 'nue') return 'nve';
    return b;
  }

  function parse(text) {
    const s = normalize(text);
    const syllables = [];
    let hasTones = false;
    let letters = [], marks = [];

    function flush(digitTone) {
      if (letters.length) {
        const segs = segmentLetters(letters, marks);
        if (digitTone != null && segs.length) segs[segs.length - 1].tone = digitTone;
        segs.forEach(function (x) {
          x.base = fixBase(x.base);
          if (x.tone != null) hasTones = true;
          syllables.push(x);
        });
      }
      letters = []; marks = [];
    }

    for (const ch of s) {
      if (MARKS[ch]) {
        letters.push(MARKS[ch][0]); marks.push(MARKS[ch][1]);
        if (MARKS[ch][1] != null) hasTones = true;
      } else if (ch >= 'a' && ch <= 'z') {
        letters.push(ch); marks.push(null);
      } else if (ch >= '0' && ch <= '5') {
        const t = Number(ch);
        hasTones = true;
        flush(t === 5 ? 0 : t);
      } else {
        flush(null);
      }
    }
    flush(null);
    if (hasTones) syllables.forEach(function (x) { if (x.tone == null) x.tone = 0; });
    return { syllables: syllables, hasTones: hasTones };
  }

  const MARKED = {
    a: ['a', 'ā', 'á', 'ǎ', 'à'], e: ['e', 'ē', 'é', 'ě', 'è'], i: ['i', 'ī', 'í', 'ǐ', 'ì'],
    o: ['o', 'ō', 'ó', 'ǒ', 'ò'], u: ['u', 'ū', 'ú', 'ǔ', 'ù'], v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
  };

  // Gắn dấu thanh vào âm tiết gốc. tone 0/null -> không dấu.
  function mark(base, tone) {
    base = String(base || '');
    if (!tone) return base.replace(/v/g, 'ü');
    let idx = -1;
    if (base.indexOf('a') >= 0) idx = base.indexOf('a');
    else if (base.indexOf('e') >= 0) idx = base.indexOf('e');
    else if (base.indexOf('ou') >= 0) idx = base.indexOf('o');
    else {
      for (let k = base.length - 1; k >= 0; k--) if ('iouv'.indexOf(base[k]) >= 0) { idx = k; break; }
    }
    if (idx < 0) return base.replace(/v/g, 'ü');
    const ch = MARKED[base[idx]][tone] || base[idx];
    return (base.slice(0, idx) + ch + base.slice(idx + 1)).replace(/v/g, 'ü');
  }

  // "ni3 hao3" -> "nǐ hǎo" (dùng cho xem trước khi gõ)
  function numToMarks(text) {
    return String(text || '').replace(/([A-Za-zÜüVv:]+)([0-5])/g, function (m, word, d) {
      const segs = segment(word.replace(/u:/gi, 'v'));
      const t = Number(d) === 5 ? 0 : Number(d);
      return segs.map(function (x, i) {
        return i === segs.length - 1 ? mark(fixBase(x.base), t) : mark(fixBase(x.base), 0);
      }).join('');
    });
  }

  const ZhPinyin = { parse: parse, segment: segment, mark: mark, numToMarks: numToMarks, isValid: isValid };
  if (typeof module === 'object' && module.exports) module.exports = ZhPinyin;
  else root.ZhPinyin = ZhPinyin;
})(this);
