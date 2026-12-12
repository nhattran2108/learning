/*
 * Đọc câu bằng Web Speech API (giọng có sẵn trong máy).
 * Mặc định chỉ dùng giọng cục bộ (localService) để câu chữ không bị gửi ra ngoài.
 * Giọng online (vd. "Google 普通话" trên Chrome) chỉ dùng khi người học bật trong Cài đặt.
 */
(function (root) {
  'use strict';

  function synth() { return root.speechSynthesis; }
  function supported() { return !!(root.speechSynthesis && root.SpeechSynthesisUtterance); }

  function all() {
    try { return supported() ? synth().getVoices() : []; } catch (e) { return []; }
  }
  function loaded() { return all().length > 0; }

  function langOf(v) { return String(v.lang || '').replace('_', '-').toLowerCase(); }

  function zhVoices(allowOnline) {
    return all().filter(function (v) {
      const l = langOf(v);
      if (!(l.indexOf('zh') === 0 || l.indexOf('cmn') === 0)) return false;
      if (!allowOnline && v.localService === false) return false;
      return true;
    }).sort(function (a, b) { return rank(a) - rank(b); });
  }

  // Giọng "đồ chơi" của macOS – nghe rất máy móc, xếp cuối
  const NOVELTY = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|kathy|ralph)\b/i;

  // Điểm càng thấp càng ưu tiên: tiếng phổ thông đại lục trước, giọng chất lượng cao trước
  function rank(v) {
    const l = langOf(v), name = String(v.name || '');
    let r = (l === 'zh-cn' || l.indexOf('cmn') === 0) ? 0 : (l === 'zh-tw' ? 100 : 200);
    if (/natural|neural/i.test(name)) r -= 40;                       // vd. Microsoft Xiaoxiao Online (Natural)
    if (/premium|cao cấp|高级|高品质/i.test(name)) r -= 30;
    if (/enhanced|nâng cao|增强|优化/i.test(name)) r -= 20;
    if (/tingting|婷婷|lili|莉莉|yu-?shu|语舒|xiaoxiao|晓晓|yunxi|云希|xiaoyi|晓伊/i.test(name)) r -= 10;
    if (/google/i.test(name)) r -= 5;
    if (NOVELTY.test(name)) r += 50;
    return r;
  }

  function pick(settings) {
    settings = settings || {};
    const list = zhVoices(settings.allowOnline);
    if (!list.length) return null;
    if (settings.voiceURI) {
      const v = list.find(function (x) { return x.voiceURI === settings.voiceURI; });
      if (v) return v;
    }
    return list[0];
  }

  let timer = null;
  function speak(text, rate, settings, onend) {
    if (!supported()) return false;
    const v = pick(settings);
    if (!v) return 'novoice';
    stop();
    timer = setTimeout(function () {
      const u = new root.SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = Math.max(0.3, Math.min(2, rate || 1));
      if (onend) { u.onend = onend; u.onerror = onend; }
      synth().speak(u);
    }, 30);
    return true;
  }

  function stop() {
    clearTimeout(timer);
    try { if (supported()) synth().cancel(); } catch (e) { /* bỏ qua */ }
  }

  function onChange(cb) {
    if (!supported()) return;
    try { synth().addEventListener('voiceschanged', cb); }
    catch (e) { synth().onvoiceschanged = cb; }
  }

  const ZhTTS = { supported: supported, loaded: loaded, zhVoices: zhVoices, pick: pick, speak: speak, stop: stop, onChange: onChange };
  if (typeof module === 'object' && module.exports) module.exports = ZhTTS;
  else root.ZhTTS = ZhTTS;
})(this);
