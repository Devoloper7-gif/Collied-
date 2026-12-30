/* v2.21 keeps the last few page errors on this phone (Settings > Advanced > Problems) so a crash can be found */
(function(){ const put = m => { try { const a = JSON.parse(localStorage.getItem('collied_errs') || '[]'); a.push({ t: Date.now(), m: String(m).slice(0, 400) }); localStorage.setItem('collied_errs', JSON.stringify(a.slice(-15))); } catch (e) {} };
  window.addEventListener('error', e => put((e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)));
  window.addEventListener('unhandledrejection', e => put('promise: ' + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason))); })();
'use strict';
window.LOC = window.LOC || (() => undefined);   // i18n.js adds the real one
const VERSION = 'v2.51';
const $ = (s, r) => (r || document).querySelector(s);
const IC = n => '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
const esc = t => String(t == null ? '' : t);
const toastEl = $('#toast'); let tt;
function sparkle(btn){   // small burst around a button (like in the liquid-glass micro-interaction clips)
  const r = btn.getBoundingClientRect(), box = document.createElement('div'); box.className = 'spk'; box.style.left = (r.left + r.width / 2) + 'px'; box.style.top = (r.top + r.height / 2) + 'px';
  for (let i = 0; i < 8; i++){ const p = document.createElement('i'), a = i / 8 * Math.PI * 2 + 0.3; p.style.setProperty('--dx', Math.cos(a) * 34 + 'px'); p.style.setProperty('--dy', Math.sin(a) * 34 + 'px'); box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 700);
}
function toast(m, actLabel, actFn){
  clearTimeout(tt);
  if (actLabel && typeof actFn === 'function'){
    toastEl.innerHTML = '';
    const sp = document.createElement('span'); sp.className = 't-msg'; sp.textContent = m;
    const bt = document.createElement('button'); bt.className = 't-act'; bt.type = 'button'; bt.textContent = actLabel;
    bt.onclick = () => { clearTimeout(tt); toastEl.classList.remove('on', 'has-act'); actFn(); };
    toastEl.append(sp, bt);
    toastEl.classList.add('has-act', 'on');
    tt = setTimeout(() => toastEl.classList.remove('on', 'has-act'), 5000);
  } else {
    toastEl.classList.remove('has-act');
    toastEl.textContent = m;
    toastEl.classList.add('on');
    tt = setTimeout(() => toastEl.classList.remove('on'), 2800);
  }
}
function blobToB64(blob){
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result || '').split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
}
async function exportFile(name, opts){   // v2.51: chunked native streaming for large WAV/backup exports (prevents OOM on Android)
  const o = opts || {}, mime = o.mime || 'application/octet-stream';
  let text = o.text != null ? String(o.text) : null, b64 = o.b64 || null, blob = o.blob || null;
  if (NPM && NPM.saveFile){
    try {
      const CHUNK = 1572864;   // 1.5 MB raw bytes (~2 MB base64) per bridge call
      if (NPM.saveBegin && NPM.saveChunk && NPM.saveEnd && !b64){
        const srcBlob = blob || (text != null ? new Blob([text], { type: mime }) : null);
        if (srcBlob && srcBlob.size > 2 * 1024 * 1024){
          const bg = await NPM.saveBegin({ name, mime });
          if (bg && bg.ok && bg.token){
            let ok = false;
            try {
              for (let off = 0; off < srcBlob.size; off += CHUNK){
                const sliceB64 = await blobToB64(srcBlob.slice(off, off + CHUNK));
                const ch = await NPM.saveChunk({ token: bg.token, b64: sliceB64 });
                if (!ch || !ch.ok) throw new Error('chunk failed');
              }
              const fin = await NPM.saveEnd({ token: bg.token, share: !!o.share });
              if (fin && fin.ok){ ok = true; return { ok: true, where: fin.path || ('Downloads/Collied/' + name), native: true }; }
            } finally {
              if (!ok) NPM.saveEnd({ token: bg.token, abort: true }).catch(() => {});
            }
          }
        }
      }
      if (text == null && !b64 && blob) b64 = await blobToB64(blob);
      const r = await NPM.saveFile({ name, content: text, b64, mime, share: !!o.share });
      if (r && r.ok) return { ok: true, where: r.path || ('Downloads/Collied/' + name), native: true };
    } catch (e) { console.warn('saveFile', e); }
  }
  if (!blob) blob = text != null ? new Blob([text], { type: mime }) : null;
  if (blob && o.share && navigator.share){
    try {
      const file = new File([blob], name, { type: mime });
      if (!navigator.canShare || navigator.canShare({ files: [file] })){ await navigator.share({ files: [file], title: name }); return { ok: true, where: 'shared', native: false }; }
    } catch (e) { if (e && e.name === 'AbortError') return { ok: false, aborted: true }; }
  }
  if (blob){
    try {
      const u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2500);
      return { ok: true, where: name, native: false };
    } catch (e) {}
  }
  if (text != null && typeof sheet === 'function'){
    sheet(box => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Save ' + name }));
      const pre = document.createElement('pre'); pre.className = 'lic'; pre.setAttribute('data-noi18n', ''); pre.textContent = text.slice(0, 120000); box.appendChild(pre);
      const cp = document.createElement('button'); cp.className = 'btn pri'; cp.textContent = 'Copy text';
      cp.onclick = async () => { try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); } catch (e) { toast('Select and copy manually'); } };
      box.appendChild(cp);
    });
    return { ok: true, where: 'copied sheet', native: false };
  }
  return { ok: false };
}

// ================= storage =================
const DBP = new Promise((res, rej) => {
  const r = indexedDB.open('collied', 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('tracks', { keyPath: 'id' }); d.createObjectStore('kv'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function io(store, mode, fn){
  const d = await DBP;
  return new Promise((res, rej) => { const t = d.transaction(store, mode); const q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
}
const kvGet = k => io('kv', 'readonly', s => s.get(k));
const kvSet = (k, v) => io('kv', 'readwrite', s => s.put(v, k));
const kvDel = k => io('kv', 'readwrite', s => s.delete(k));
const trAll = () => io('tracks', 'readonly', s => s.getAll());
async function trMetaAll(){
  const d = await DBP;
  return new Promise((res, rej) => {
    const out = [], t = d.transaction('tracks', 'readonly'), q = t.objectStore('tracks').openCursor();
    q.onsuccess = e => { const c = e.target.result; if (!c) return; const o = Object.assign({}, c.value); delete o.blob; out.push(o); c.continue(); };
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
async function kvEntries(prefix){
  const d = await DBP;
  return new Promise((res, rej) => {
    const out = [], t = d.transaction('kv', 'readonly'), q = t.objectStore('kv').openCursor();
    q.onsuccess = e => { const c = e.target.result; if (!c) return; if (!prefix || String(c.key).startsWith(prefix)) out.push([c.key, c.value]); c.continue(); };
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const trPut = t => io('tracks', 'readwrite', s => s.put(t));
const trGet = id => io('tracks', 'readonly', s => s.get(id));
const trDel = id => io('tracks', 'readwrite', s => s.delete(id));
const trClear = () => io('tracks', 'readwrite', s => s.clear());
const imp = (() => { let p = Promise.resolve(); return fn => { const r = p.then(fn, fn); p = r.catch(() => {}); return r; }; })();   // one temporary copy at a time (Android folder import / reading an original file)
async function trBlob(t){   // the song as a Blob: stored inside Collied, or read once from its original place (not kept)
  const f = await trGet(t.id).catch(() => null); if (f && f.blob) return f.blob;
  const uri = (f && f.uri) || t.uri, M = NPM; if (!uri || !M) return null;
  return imp(async () => {
    try { const d = await M.fetchDoc({ uri, name: t.name || 'song.mp3' }); const C = window.Capacitor, r = await fetch(C && C.convertFileSrc ? C.convertFileSrc(d.path) : d.path); if (!r.ok) throw new Error('read'); return await r.blob(); }
    finally { try { await M.dropImport(); } catch (e) {} }
  });
}
async function trPatch(id, patch){ const f = await trGet(id); if (f){ Object.assign(f, patch); await trPut(f); } }

// ================= state =================
let tracks = [], backup = null, known = {}, local = [], pls = [], favs = [], master = null;
let dayPick = '';
let queue = [], qi = -1, shuffle = false, repeat = 0;
let view = { k: 'songs' }, period = 'all';
// ================= v2.0 native player: the song is played by Android (ExoPlayer); this object looks like an <audio> element to the rest of the app =================
const NPM = (() => { try { const C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.MediaControl && localStorage.getItem('collied_native') !== 'off') return C.Plugins.MediaControl; } catch (e) {} return null; })();
function makeNativeAudio(P){
  const ls = {}; let id = '', pos = 0, posAt = 0, dur = 0, paused = true, vol = 1, rate = 1, keep = false, ended = false, errv = null, lastLocal = 0;
  const A = { isNative: true, lv: [0, 0, 0], preload: 'auto', defaultPlaybackRate: 1, lastErr: '' };
  const fire = n => { (ls[n] || []).slice().forEach(f => { try { f.call(A, { type: n, target: A }); } catch (e) {} }); };
  const nowS = () => performance.now();
  const cur = () => paused ? pos : Math.min(dur > 0 ? dur : 1e9, pos + (nowS() - posAt) / 1000 * rate);
  const setPos = v => { pos = v; posAt = nowS(); };
  const call = (m, a) => { try { const r = P[m](a || {}); return r && r.catch ? r.catch(e => { A.lastErr = m + ': ' + ((e && e.message) || e); }) : Promise.resolve(); } catch (e) { A.lastErr = m + ': ' + e; return Promise.resolve(); } };
  let pr = null;   // pitch asked for on its own (null = follow the speed)
  const sendRate = () => call('npRate', { speed: rate, pitch: pr != null ? pr : (keep ? 1 : rate) });
  const sending = {};
  const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
  A.ensure = (i, blob) => {   // copy the song next to the native player once (kept, so the next play is instant)
    if (sending[i]) return sending[i];
    return sending[i] = (async () => {
      try { const h = await P.npHas({ id: i, size: blob.size }); if (h && h.has) return; } catch (e) {}
      if (!blob.size) throw new Error('empty file');
      const CH = 786432; let off = 0;
      while (off < blob.size){ const part = blob.slice(off, off + CH), last = off + CH >= blob.size; await P.npPut({ id: i, off, b64: await b64(part), last }); off += CH; }
    })().finally(() => { delete sending[i]; });
  };
  A.prep = async (i, rec) => {   // make the song playable for Android: the original file is used as it is (no copy); only songs stored inside Collied are copied
    if (rec && rec.blob) return A.ensure(i, rec.blob);
    if (rec && rec.uri) { await P.npRef({ id: i, uri: rec.uri, size: rec.size || 0 }); return; }
    throw new Error('no file');
  };
  A.loadRec = async (i, rec) => {
    setPos(0); dur = 0; ended = false; paused = true; id = i; errv = null;
    await A.prep(i, rec); await P.npLoad({ id: i });
    sendRate(); call('npVol', { v: vol }); fire('loadstart');
  };
  A.adopt = s => { id = s.id; dur = (s.dur || 0) / 1000; setPos((s.pos || 0) / 1000); paused = !s.playing; fire(paused ? 'pause' : 'play'); if (!paused) fire('playing'); fire('timeupdate'); };
  Object.defineProperties(A, {
    src: { get: () => id ? 'native:' + id : '', set: v => { if (!v) id = ''; } },
    currentTime: { get: cur, set: v => { setPos(Math.max(0, +v || 0)); call('npSeek', { ms: Math.round(pos * 1000) }); setTimeout(() => fire('seeked'), 0); } },
    duration: { get: () => dur > 0 ? dur : NaN },
    paused: { get: () => paused },
    ended: { get: () => ended },
    error: { get: () => errv },
    volume: { get: () => vol, set: v => { vol = Math.max(0, Math.min(1, +v || 0)); call('npVol', { v: vol }); } },
    playbackRate: { get: () => rate, set: v => { rate = +v || 1; sendRate(); setTimeout(() => fire('ratechange'), 0); } },
    pitchRatio: { get: () => pr, set: v => { pr = v == null ? null : +v; sendRate(); } },
    preservesPitch: { get: () => keep, set: v => { keep = !!v; sendRate(); } },
    webkitPreservesPitch: { get: () => keep, set: v => { keep = !!v; } },
    mozPreservesPitch: { get: () => keep, set: v => { keep = !!v; } }
  });
  A.play = () => { lastLocal = nowS(); if (paused){ paused = false; ended = false; setPos(pos); fire('play'); } call('npPlay'); fire('playing'); return Promise.resolve(); };
  A.pause = () => { lastLocal = nowS(); if (!paused){ setPos(cur()); paused = true; fire('pause'); } call('npPause'); };
  A.load = () => {}; A.removeAttribute = n => { if (n === 'src') id = ''; };
  A.addEventListener = (n, f) => { (ls[n] = ls[n] || []).push(f); };
  A.removeEventListener = (n, f) => { ls[n] = (ls[n] || []).filter(x => x !== f); };
  const sync = e => {
    if (e.dur) dur = e.dur / 1000;
    if (nowS() - lastLocal > 350 && !!e.playing === paused){ paused = !e.playing; if (!paused) ended = false; setPos((e.pos || 0) / 1000); fire(paused ? 'pause' : 'play'); if (!paused) fire('playing'); }
  };
  P.addListener('np', e => {
    switch (e && e.ev){
      case 'time': if (!paused || e.playing) setPos((e.pos || 0) / 1000); sync(e); fire('timeupdate'); break;
      case 'state': sync(e); break;
      case 'ready': dur = (e.dur || 0) / 1000; fire('durationchange'); fire('loadedmetadata'); break;
      case 'advance': id = e.id; setPos(0); dur = 0; paused = false; ended = false; A.advId = e.id; A.advBack = !!e.back; fire('advance'); fire('play'); fire('playing'); break;
      case 'loop': setPos(0); ended = false; fire('loop'); break;
      case 'ended': setPos(dur); if (!paused){ paused = true; fire('pause'); } ended = true; fire('ended'); break;
      case 'error': errv = { code: 4, message: e.msg || '' }; A.lastErr = 'player: ' + (e.msg || ''); fire('error'); break;
      case 'lv': A.lv = [e.b || 0, e.m || 0, e.t || 0]; break;
    }
  });
  return A;
}
const audio = NPM ? makeNativeAudio(NPM) : new Audio(); audio.preload = 'auto';
let curUrl = null, sess = null, pendingSeek = 0;
let prefs = { speed: 1, auto: true }, auto = { scan: {}, art: {} }, rates = {}, pitches = {}, starts = {}, loops = {}, ab = null, abMem = false;
try { abMem = localStorage.getItem('collied_abmem') === 'on'; } catch (e) {}
const abFor = t => (abMem && t && loops[t.id]) ? { a: loops[t.id].a, b: loops[t.id].b } : null;
const rateOf = t => (t && rates[t.id]) || 1;
const pitchOf = t => (t && pitches[t.id]) || rateOf(t);   // no separate pitch saved = pitch follows speed
const useTune = t => { prefs.speed = rateOf(t); prefs.pitch = pitchOf(t); };
const saveRates = () => kvSet('rates', rates).catch(() => {});
const savePrefs = () => kvSet('prefs', prefs).catch(() => {});
const saveAuto = () => kvSet('auto', auto).catch(() => {});

// ================= helpers =================
const norm = s => String(s || '').toLowerCase().replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[^\p{L}\p{N}]+/gu, '');
const base = p => String(p || '').split(/[\\/]/).pop();
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dayKey = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const hid = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const pj = (v, d) => { try { return typeof v === 'string' ? JSON.parse(v) : (v == null ? d : v); } catch (e) { return d; } };
const h = s => esc(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeArtUrl = u => (typeof u === 'string' && /^(data:image\/|blob:)/i.test(u) && !/["()\\\r\n]/.test(u)) ? u : '';
const byTitle = (a, b) => a.title.localeCompare(b.title);
const trBySid = sid => tracks.find(t => t.sid === sid);
function parseName(file){
  const n = file.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').trim();
  const m = n.match(/^(.+?)\s+-\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { artist: 'Unknown artist', title: n };
}
function setArt(el, t){
  const u = t && safeArtUrl(t.art);
  if (u){ el.style.backgroundImage = 'url("' + u + '")'; el.textContent = ''; }
  else { el.style.backgroundImage = ''; const c = esc(t && t.title).trim().charAt(0); if (c) el.textContent = c.toUpperCase(); else el.innerHTML = IC('music'); }
}

// covers are painted only when a card comes near the screen (keeps long libraries light)
const artIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; artIO.unobserve(e.target); const t = e.target._lazy; e.target._lazy = null; if (t && e.target.isConnected) setArt(e.target, t); }), { rootMargin: '400px 0px' }) : null;
function lazyArt(el, t){
  if (!artIO || !t || !t.art){ setArt(el, t); return; }
  setArt(el, { title: t.title }); el._lazy = t; artIO.observe(el);
}
// vibration feedback (Settings can turn it off)
let hapOn = true; try { hapOn = localStorage.getItem('collied_haptic') !== 'off'; } catch (e) {}
const buzz = ms => { if (hapOn && navigator.vibrate){ try { navigator.vibrate(ms); } catch (e) {} } };
// a row folds away instead of vanishing
function foldOut(el, done){
  if (document.documentElement.classList.contains('noanim')){ el.remove(); if (done) done(); return; }
  el.style.height = el.offsetHeight + 'px'; el.style.overflow = 'hidden'; void el.offsetHeight; el.classList.add('fold'); el.style.height = '0px';
  setTimeout(() => { el.remove(); if (done) done(); }, 300);
}
const noAnim = () => document.documentElement.classList.contains('noanim');
// ================= back-button stack =================
const uiStack = [];
function pushUI(close){ uiStack.push(close); history.pushState({ c: uiStack.length }, ''); }
function popUI(){ if (uiStack.length) history.back(); }
// Android hardware back: close the top layer (sheet, big player, sub list); false = nothing left to close
function backAction(){
  if (!uiStack.length) return false;
  const n = uiStack.length; popUI();
  setTimeout(() => { if (uiStack.length === n){ const c = uiStack.pop(); if (c) c(); } }, 140);   // if the browser history did not answer
  return true;
}
window.addEventListener('popstate', () => { const c = uiStack.pop(); if (c) c(); });

// ================= sheet =================
(function(){
  const sh = $('#sheet'), box = $('.sh-box', sh), bg = $('.sh-bg', sh);
  if (!sh || !box || !bg) return;
  let d = null;
  const skip = el => !!(el && el.closest && el.closest('input[type=range],.sl2,.grip,textarea,select'));
  const paint = () => {
    if (!d) return; d.raf = 0;
    const h = Math.max(220, box.offsetHeight || 300);
    box.style.transform = 'translate3d(0,' + d.dy + 'px,0)';
    bg.style.opacity = String(Math.max(0, 1 - d.dy / h));
  };
  box.addEventListener('pointerdown', e => {
    if (sh.hidden || sh.classList.contains('closing') || e.isPrimary === false || skip(e.target)) return;
    const fromGrab = !!(e.target && e.target.closest && e.target.closest('.sh-grab,h3'));
    if (!fromGrab && box.scrollTop > 0) return;
    d = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId, on: false, dy: 0, raf: 0, fromGrab };
  });
  box.addEventListener('touchmove', e => {
    if (!d || e.touches.length !== 1) return;
    const ty = e.touches[0].clientY - d.y;
    if (d.on || (ty > 6 && (d.fromGrab || box.scrollTop <= 0))) e.preventDefault();
  }, { passive: false });
  box.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on){
      if (dy > 8 && dy > Math.abs(dx) * 1.2 && (d.fromGrab || box.scrollTop <= 0)){
        d.on = true; sh.classList.add('dragging');
        box.style.transitionDuration = ''; bg.style.transitionDuration = '';
        try { box.setPointerCapture(d.id); } catch (x) {}
      } else if (Math.abs(dx) > 10 || dy < -10){ d = null; return; }
      else return;
    }
    d.dy = Math.max(0, dy);
    if (!d.raf) d.raf = requestAnimationFrame(paint);
  });
  const end = () => {
    if (!d) return; const c = d; d = null;
    if (c.raf){ cancelAnimationFrame(c.raf); c.raf = 0; }
    if (!c.on) return;
    const h = Math.max(220, box.offsetHeight || 300), v = c.dy / Math.max(1, Date.now() - c.t), lim = Math.min(100, h * 0.25);
    sh.classList.remove('dragging');
    if (c.dy > lim || v > 0.5){
      const ms = Math.round(130 + 100 * Math.max(0, 1 - c.dy / h));
      if (sh._closeNow) sh._closeNow(ms);
      popUI();
    } else {
      box.style.transform = ''; bg.style.opacity = '';
    }
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
})();
function sheet(build, onDismiss){
  const sh = $('#sheet'), box = $('.sh-box', sh), bg = $('.sh-bg', sh);
  clearTimeout(sh._t);
  sh._gen = (sh._gen || 0) + 1;
  const myGen = sh._gen;
  if (sh._onEnd){ box.removeEventListener('transitionend', sh._onEnd); sh._onEnd = null; }
  if (sh._onDismiss){ const prevD = sh._onDismiss; sh._onDismiss = null; prevD(); }
  sh.classList.remove('open', 'closing', 'dragging');
  box.style.transform = ''; box.style.transitionDuration = '';
  bg.style.opacity = ''; bg.style.transitionDuration = '';
  box.innerHTML = '<div class="sh-grab" aria-hidden="true"><i></i></div>';
  sh._onDismiss = typeof onDismiss === 'function' ? onDismiss : null;
  let closed = false, closeSent = false;
  const safeClose = () => { if (closed || closeSent) return; closeSent = true; popUI(); };
  build(box, safeClose);
  sh.hidden = false;
  box.scrollTop = 0;
  const finish = () => {
    if (sh._gen !== myGen) return;
    clearTimeout(sh._t);
    if (sh._onEnd){ box.removeEventListener('transitionend', sh._onEnd); sh._onEnd = null; }
    sh.hidden = true;
    sh.classList.remove('open', 'closing', 'dragging');
    box.style.transform = ''; box.style.transitionDuration = '';
    bg.style.opacity = ''; bg.style.transitionDuration = '';
    box.innerHTML = '';
    sh._active = false;
    if (sh._onDismiss){ const d = sh._onDismiss; sh._onDismiss = null; d(); }
  };
  const closeNow = ms => {
    if (closed || sh._gen !== myGen) return;
    closed = true; sh._closeNow = null; sh._active = false;
    if (noAnim()){ finish(); return; }
    const dur = ms || 220;
    sh.classList.remove('open', 'dragging');
    sh.classList.add('closing');
    box.style.transitionDuration = dur + 'ms';
    bg.style.transitionDuration = dur + 'ms';
    box.style.transform = ''; bg.style.opacity = '';
    const onEnd = e => { if (e.target === box && e.propertyName === 'transform') finish(); };
    sh._onEnd = onEnd;
    box.addEventListener('transitionend', onEnd);
    sh._t = setTimeout(finish, dur + 40);
  };
  sh._closeNow = closeNow;
  if (!sh._active){
    sh._active = true;
    pushUI(() => { if (sh._closeNow) sh._closeNow(220); });
  }
  bg.onclick = () => { if (closed || !sh._closeNow) return; bg.onclick = null; safeClose(); };
  if (noAnim()){ sh.classList.add('open'); return; }
  void box.offsetHeight;
  sh.classList.add('open');
}
function opt(box, label, fn, closeAfter, o){ o = o || {}; const b = document.createElement('button'); b.className = 'opt'; if (o.icon) b.insertAdjacentHTML('beforeend', IC(o.icon).replace('class="i"', 'class="i oi"')); b.appendChild(document.createTextNode(label)); if (o.sel) b.insertAdjacentHTML('beforeend', IC('check').replace('class="i"', 'class="i sel"')); b.onclick = () => { if (closeAfter !== false){ b.disabled = true; popUI(); setTimeout(fn, noAnim() ? 60 : 280); } else fn(); }; box.appendChild(b); return b; }
const asyncPrompt = (title, val, ph) => new Promise(res => {
  let done = false, chosen = null;
  const finish = v => { if (done) return; done = true; res(v); };
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: title }));
    const i = document.createElement('input'); i.type = 'text'; i.value = val || ''; if (ph) i.placeholder = ph; i.maxLength = 120; box.appendChild(i);
    let sent = false;
    const ok = document.createElement('button'); ok.className = 'btn pri'; ok.textContent = 'Save';
    const no = document.createElement('button'); no.className = 'btn'; no.textContent = 'Cancel';
    const submit = () => { if (sent) return; sent = true; chosen = i.value; ok.disabled = no.disabled = true; close(); };
    const cancel = () => { if (sent) return; sent = true; chosen = null; ok.disabled = no.disabled = true; close(); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); submit(); } });
    ok.onclick = submit;
    no.onclick = cancel;
    box.appendChild(ok); box.appendChild(no);
    setTimeout(() => { try { i.focus(); i.select(); } catch (e) {} }, noAnim() ? 20 : 120);
  }, () => finish(chosen));
});

// ================= Rhythm index + matching =================
function buildKnown(){
  known = {}; if (!backup) return;
  const put = (id, o) => { if (!id) return; const k = known[id] || (known[id] = {}); Object.keys(o).forEach(x => { if (o[x] && !k[x]) k[x] = o[x]; }); };
  pj(backup.playlists_data, []).forEach(p => (p.songs || []).forEach(s => put(String(s.id), { title: s.title, artist: s.artist, album: s.album, dur: +s.duration || 0, file: base(s.path) })));
  const rc = pj((backup.preferences || {}).recently_played_song_cache, []);
  (Array.isArray(rc) ? rc : []).forEach(s => put(String(s.id), { title: s.title, artist: s.artist, album: s.album, dur: +s.duration || 0, file: base(s.path) }));
  pj(backup.playback_history, []).forEach(x => put(String(x.songId), { title: x.songTitle, artist: x.artistName, album: x.albumName, dur: x.durationMs }));
}
function matchSid(t){
  const nf = norm(t.name), nt = norm(t.title); let best = null;
  for (const id in known){
    const k = known[id];
    if (k.file && norm(k.file) === nf) return id;
    if (!best && k.title && norm(k.title) === nt && (!k.dur || !t.dur || Math.abs(k.dur - t.dur * 1000) < 3500)) best = id;
  }
  return best || ('c' + t.id);
}
async function rematch(){
  let n = 0; const moved = {};
  for (const t of tracks){
    const oldSid = t.sid, sid = matchSid(t); t.sid = sid;
    if (oldSid && oldSid !== sid) moved[oldSid] = sid;
    if (!sid.startsWith('c')){ const k = known[sid]; if (k){ if (k.title && !t.edited) t.title = k.title; if (k.artist && !t.edited) t.artist = k.artist; if (k.album && !t.album) t.album = k.album; } n++; }
    await trPatch(t.id, { sid: t.sid, title: t.title, artist: t.artist, album: t.album || '' });
  }
  if (Object.keys(moved).length){
    let locChg = false, favChg = false, plChg = false;
    local.forEach(e => { const m = moved[String(e.songId)]; if (m){ e.songId = m; locChg = true; } });
    favs = Array.from(new Set(favs.map(s => { if (moved[s]){ favChg = true; return moved[s]; } return s; })));
    pls.forEach(p => { const ns = Array.from(new Set(p.sids.map(s => { if (moved[s]){ plChg = true; return moved[s]; } return s; }))); p.sids = ns; });
    if (locChg){ dedupLocal(); await kvSet('local', local).catch(() => {}); }
    if (favChg) await kvSet('favs', favs).catch(() => {});
    if (plChg) await savePls().catch(() => {});
    cCache = null;
  }
  return n;
}

// ================= stats =================
const hkey = x => String(x.songId) + '@' + x.startTimestamp;
function samePlay(a, b){
  if (!a || !b || String(a.songId) !== String(b.songId)) return false;
  const as = +a.startTimestamp || 0, ae = +a.endTimestamp || +a.timestamp || as;
  const bs = +b.startTimestamp || 0, be = +b.endTimestamp || +b.timestamp || bs;
  if (Math.abs(as - bs) < 4000 || Math.abs(ae - be) < 15000) return true;
  return as < be - 2000 && bs < ae - 2000;
}
function dedupLocal(){
  if (!Array.isArray(local) || local.length < 2) return false;
  const sorted = local.slice().sort((a, b) => (a.startTimestamp || 0) - (b.startTimestamp || 0));
  const out = [], lastBySong = new Map();
  for (const e of sorted){
    const sid = String(e.songId);
    const prev = lastBySong.get(sid);
    if (prev && samePlay(prev, e)){
      if (lisMs(e) > lisMs(prev)) Object.assign(prev, e);
    } else {
      out.push(e);
      lastBySong.set(sid, e);
    }
  }
  if (out.length === local.length) return false;
  local = out; cCache = null; return true;
}
function numMap(obj){ const o = {}; Object.keys(obj || {}).forEach(k => { const v = +obj[k]; if (v > 0) o[k] = v; }); return o; }
// Collied is the master copy of your stats. A Rhythm backup only ever adds to it (per-song counts take the higher
// number, histories are merged), so importing an older backup can never make your numbers smaller.
function maxMerge(a, b){ const o = numMap(a); Object.keys(b || {}).forEach(k => { const v = Math.max(+o[k] || 0, +b[k] || 0); if (v > 0) o[k] = v; }); return o; }
function absorb(j){
  const sg = j.stats_rhythm_guard_data || {}, m = master || { counts: {}, daily: {}, arts: {}, plays: 0, time: 0, hist: [] };
  const seen = new Set(m.hist.map(hkey)), nh = pj(j.playback_history, []);
  nh.forEach(e => { const k = hkey(e); if (!seen.has(k)){ seen.add(k); m.hist.push(e); } });
  m.counts = maxMerge(m.counts, pj(sg.song_play_counts, {})); m.daily = maxMerge(m.daily, pj(sg.daily_listening_stats, {})); m.arts = maxMerge(m.arts, pj(sg.weekly_top_artists, {}));
  m.plays = Math.max(+m.plays || 0, +sg.songs_played || 0); m.time = Math.max(+m.time || 0, +sg.listening_time || 0);
  master = m; cCache = null; return kvSet('master', m);
}
function histData(){
  const bh = master ? master.hist : [];
  const bk = new Set();
  const bySong = new Map();
  for (let i = 0; i < bh.length; i++){
    const b = bh[i];
    bk.add(hkey(b));
    const sid = String(b.songId);
    let arr = bySong.get(sid);
    if (!arr){ arr = []; bySong.set(sid, arr); }
    arr.push(b);
  }
  const extra = local.filter(e => {
    if (bk.has(hkey(e))) return false;
    const arr = bySong.get(String(e.songId));
    return !(arr && arr.some(b => samePlay(b, e)));
  });
  return { bh, extra, all: bh.concat(extra) };
}
function compute(p){
  const sg = master ? { song_play_counts: master.counts, daily_listening_stats: master.daily, weekly_top_artists: master.arts, songs_played: master.plays, listening_time: master.time } : {};
  const H = histData(), names = {};
  Object.keys(known).forEach(id => names[String(id)] = { title: known[id].title, artist: known[id].artist });
  tracks.forEach(t => { names[String(t.sid)] = names[String(t.sid)] || { title: t.title, artist: t.artist }; });
  H.all.forEach(e => { const id = String(e.songId); names[id] = names[id] || { title: e.songTitle, artist: e.artistName }; });
  let counts, daily, arts, plays, time, pHist = H.all;
  if (!p || p === 'all'){
    counts = numMap(pj(sg.song_play_counts, {})); daily = numMap(pj(sg.daily_listening_stats, {})); arts = numMap(pj(sg.weekly_top_artists, {}));
    plays = +sg.songs_played || 0; time = +sg.listening_time || 0;
    H.extra.forEach(e => {
      const id = String(e.songId), d = dayKey(e.startTimestamp);
      counts[id] = (+counts[id] || 0) + 1;
      daily[d] = (+daily[d] || 0) + 1;
      if (e.artistName) arts[e.artistName] = (+arts[e.artistName] || 0) + 1;
      plays++; time += lisMs(e);
    });
    const hc = {}, hd = {};
    H.all.forEach(e => { const id = String(e.songId), d = dayKey(e.startTimestamp); hc[id] = (hc[id] || 0) + 1; hd[d] = (hd[d] || 0) + 1; });
    Object.keys(hc).forEach(id => { counts[id] = Math.max(+counts[id] || 0, hc[id]); });
    Object.keys(hd).forEach(d => { daily[d] = Math.max(+daily[d] || 0, hd[d]); });
    plays = Math.max(plays, H.all.length);
    const byArt = {}; Object.keys(counts).forEach(id => { const a = names[id] && names[id].artist; if (a) byArt[a] = (byArt[a] || 0) + counts[id]; });   // all-time artists from the song totals (Rhythm's artist list is only a weekly one)
    Object.keys(byArt).forEach(a => { arts[a] = Math.max(+arts[a] || 0, byArt[a]); });
  } else {
    const cut = Date.now() - (+p) * 864e5; counts = {}; daily = {}; arts = {}; plays = 0; time = 0;
    pHist = H.all.filter(e => (e.endTimestamp || e.timestamp || e.startTimestamp || 0) >= cut);
    pHist.forEach(e => {
      const id = String(e.songId), d = dayKey(e.startTimestamp);
      counts[id] = (counts[id] || 0) + 1; daily[d] = (daily[d] || 0) + 1;
      if (e.artistName) arts[e.artistName] = (arts[e.artistName] || 0) + 1;
      plays++; time += lisMs(e);
    });
  }
  // a shorter period can never show more listening time than All time
  if (p && p !== 'all'){ let allT = +sg.listening_time || 0; H.extra.forEach(e => { allT += lisMs(e); }); if (allT > 0) time = Math.min(time, allT); }
  return { counts, daily, arts, plays, time, names, extra: H.extra, bh: H.bh, hist: pHist, basePlays: +sg.songs_played || 0 };
}
function streak(daily){ let n = 0; const d = new Date(); if (!daily[dayKey(d)]) d.setDate(d.getDate() - 1); while (daily[dayKey(d)]){ n++; d.setDate(d.getDate() - 1); } return n; }
function tween(el, to, dec, suf){
  if (document.documentElement.classList.contains('noanim')){ el.textContent = to.toLocaleString(LOC(), { maximumFractionDigits: dec }) + suf; return; }
  const t0 = performance.now(), D = 800;
  (function f(t){ const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toLocaleString(LOC(), { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (k < 1) requestAnimationFrame(f); })(t0);
}
function emptyHtml(icon, title, sub, cta){
  return '<div class="emp-card"><div class="emp-ico">' + IC(icon) + '</div><b class="emp-t">' + h(title) + '</b>' + (sub ? '<p class="emp-s">' + h(sub) + '</p>' : '') + (cta ? '<div class="emp-a">' + cta + '</div>' : '') + '</div>';
}
let statsAnimated = false;
function renderStats(noAnimNow){
  if (period === 'day'){ renderDay(noAnimNow); return; }
  const S = compute(period), el = $('#stats');
  el.classList.toggle('no-reanim', !!noAnimNow || statsAnimated);
  if (!noAnimNow) statsAnimated = true;
  if (!S.plays){ el.innerHTML = '<div class="empty">' + emptyHtml('wave', 'No listening stats yet', 'Play a song in Collied or import a Rhythm backup to see your charts and Listening DNA.', '<label class="btn pri" for="addfiles">' + IC('plus') + 'Add songs</label>') + '</div>'; return; }
  const rows = (obj, nameFn, n, kind) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map((e, i) => { const nm = nameFn(e[0]); return '<div class="top tap" data-k="' + kind + '" data-v="' + h(e[0]) + '" style="--i:' + i + '"><span class="n">' + (i + 1) + '</span><div class="rt"><b>' + nm[0] + '</b>' + (nm[1] ? '<span>' + nm[1] + '</span>' : '') + '</div><div class="rc"><b>' + e[1] + '</b> plays</div></div>'; }).join('');
  const spanD = period === '7' ? 7 : 30;
  const bars = []; const dd = new Date(); dd.setDate(dd.getDate() - (spanD - 1)); let mx = 1;
  for (let i = 0; i < spanD; i++){ const v = S.daily[dayKey(dd)] || 0; bars.push(v); mx = Math.max(mx, v); dd.setDate(dd.getDate() + 1); }
  const hrs = new Array(24).fill(0); S.hist.forEach(e => { hrs[new Date(e.startTimestamp).getHours()]++; });
  const hmx = Math.max(1, ...hrs), peak = hrs.indexOf(Math.max(...hrs));
  const cPct = S.plays && period === 'all' ? Math.min(100, Math.round(S.extra.length / S.plays * 100)) : 0;
  const topS = Object.entries(S.counts).sort((a, b) => b[1] - a[1]);
  const top5Sum = topS.slice(0, 5).reduce((a, e) => a + e[1], 0);
  const loyalty = S.plays ? Math.min(100, Math.round(top5Sum / S.plays * 100)) : 0;
  const nightC = S.hist.filter(e => { const x = new Date(e.startTimestamp).getHours(); return x >= 21 || x < 5; }).length;
  const mornC = S.hist.filter(e => { const x = new Date(e.startTimestamp).getHours(); return x >= 5 && x < 12; }).length;
  const chrono = !S.hist.length ? 'Explorer' : (nightC / S.hist.length > 0.38 ? 'Night Owl' : mornC / S.hist.length > 0.35 ? 'Early Bird' : 'All-Day');
  const obs = topS[0] ? { id: topS[0][0], plays: topS[0][1], title: (S.names[topS[0][0]] || {}).title || 'Song', artist: (S.names[topS[0][0]] || {}).artist || '' } : null;
  const dnaHtml = '<div class="card dna-card"><div class="dna-head"><h3>Listening DNA</h3><button class="btn dna-btn" id="recapbtn">' + IC('download') + 'Export Recap PNG</button></div>' +
    '<div class="dna-pills"><span><b>' + h(chrono) + '</b><small>Chronotype</small></span><span><b>' + loyalty + '%</b><small>Loyalty</small></span><span><b>' + (S.hist.length ? ((peak % 12 || 12) + (peak < 12 ? ' am' : ' pm')) : '-') + '</b><small>Peak hour</small></span></div>' +
    (obs ? '<div class="dna-obs tap top" data-k="song" data-v="' + h(obs.id) + '"><div class="rt"><small>Top obsession</small><b>' + h(obs.title) + '</b><span>' + h(obs.artist) + '</span></div><div class="rc"><b>' + obs.plays + '</b> plays</div></div>' : '') + '</div>';
  el.innerHTML =
    '<div class="grid"><div class="kpi" data-kpi="plays"><b data-n="' + S.plays + '" data-d="0" data-s="">' + S.plays.toLocaleString(LOC()) + '</b><span>Plays</span></div><div class="kpi" data-kpi="time"><b data-n="' + (S.time / 3.6e6) + '" data-d="1" data-s=" h">' + (S.time / 3.6e6).toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' h</b><span>Listening time</span></div>' +
    '<div class="kpi" data-kpi="variety"><b>' + Object.keys(S.counts).length + '</b><span>Different songs</span></div><div class="kpi" data-kpi="streak"><b>' + streak(period === 'all' ? S.daily : compute('all').daily) + ' d</b><span>Streak · ' + Object.keys(S.daily).length + ' active days</span></div></div>' +
    dnaHtml +
    '<div class="card"><h3>' + (spanD === 7 ? 'Last 7 days' : 'Last 30 days') + '</h3><div class="bars">' + bars.map((v, i) => '<i data-bd="' + (i + (30 - spanD)) + '" class="' + (v ? '' : 'z') + '" style="--i:' + i + ';height:' + Math.max(3, Math.round(v / mx * 100)) + '%"></i>').join('') + '</div><div class="axis"><span>' + (spanD === 7 ? '7 days ago' : '30 days ago') + '</span><span>peak ' + mx + '/day</span><span>today</span></div></div>' +
    '<div class="card"><h3>Time of day</h3><div class="bars hr">' + hrs.map((v, i) => '<i data-bh="' + i + '" class="' + (v ? '' : 'z') + '" style="--i:' + i + ';height:' + Math.max(3, Math.round(v / hmx * 100)) + '%"></i>').join('') + '</div><div class="axis"><span>12 am</span><span>' + (S.hist.length ? 'you listen most around ' + (peak % 12 || 12) + (peak < 12 ? ' am' : ' pm') : '') + '</span><span>11 pm</span></div></div>' +
    (period === 'all' ? '<div class="card"><h3>Where the plays came from</h3><div class="split"><i style="width:' + (100 - cPct) + '%;background:#7c5cff"></i><i style="width:' + cPct + '%;background:var(--ac)"></i></div><div class="note">Rhythm ' + S.basePlays.toLocaleString(LOC()) + ' · Collied ' + S.extra.length.toLocaleString(LOC()) + '</div></div>' : '') +
    '<div class="card"><h3>Top songs</h3>' + rows(S.counts, id => { const n = S.names[id] || {}; return [h(n.title || ('Song ' + id)), h(n.artist || '')]; }, 10, 'song') + '</div>' +
    '<div class="card"><h3>Top artists</h3>' + rows(S.arts, a => [h(a), ''], 10, 'artist') + '</div>';
  if (!el.classList.contains('no-reanim')) el.querySelectorAll('b[data-n]').forEach(b => tween(b, +b.dataset.n, +b.dataset.d, b.dataset.s));
  const rbtn = $('#recapbtn', el);
  if (rbtn) rbtn.onclick = () => exportRecapCard(S, chrono, loyalty, peak);
  wireStats(S, el);
}
function withAlpha(col, alpha, fb){
  try {
    const p = document.createElement('span'); p.style.color = col || fb;
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(p.style.color || '');
    if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
    const hex = String(col || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(hex)){ const r = parseInt(hex[1]+hex[1],16), g = parseInt(hex[2]+hex[2],16), b = parseInt(hex[3]+hex[3],16); return `rgba(${r},${g},${b},${alpha})`; }
    if (/^#[0-9a-f]{6}$/i.test(hex)){ const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16); return `rgba(${r},${g},${b},${alpha})`; }
    if (/^#[0-9a-f]{8}$/i.test(hex)){ const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16); return `rgba(${r},${g},${b},${alpha})`; }
  } catch (e) {}
  return fb;
}
function exportRecapCard(S, chrono, loyalty, peak){
  try {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), ac = getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#c8ff3d';
    const ac2 = getComputedStyle(document.documentElement).getPropertyValue('--ac2').trim() || '#7c5cff';
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    const g1 = x.createRadialGradient(W * 0.85, H * 0.12, 20, W * 0.85, H * 0.12, 620);
    g1.addColorStop(0, withAlpha(ac, 0.2, 'rgba(200,255,61,0.2)')); g1.addColorStop(1, 'transparent'); x.fillStyle = g1; x.fillRect(0, 0, W, H);
    const g2 = x.createRadialGradient(W * 0.15, H * 0.88, 20, W * 0.15, H * 0.88, 560);
    g2.addColorStop(0, withAlpha(ac2, 0.19, 'rgba(124,92,255,0.19)')); g2.addColorStop(1, 'transparent'); x.fillStyle = g2; x.fillRect(0, 0, W, H);
    const rr = (bx, by, bw, bh, br) => { x.beginPath(); if (x.roundRect) x.roundRect(bx, by, bw, bh, br); else x.rect(bx, by, bw, bh); x.closePath(); };
    x.fillStyle = ac; x.font = '800 32px system-ui,sans-serif'; x.fillText('COLLIED RECAP · ' + (period === 'all' ? 'ALL TIME' : period + ' DAYS'), 80, 128);
    x.fillStyle = '#ffffff'; x.font = '800 84px system-ui,sans-serif'; x.fillText(chrono, 80, 230);
    x.fillStyle = '#9a9aa6'; x.font = '600 30px system-ui,sans-serif'; x.fillText('Peak listening around ' + (peak % 12 || 12) + (peak < 12 ? ' am' : ' pm') + ' · Top-5 loyalty ' + loyalty + '%', 80, 286);
    const kpis = [[S.plays.toLocaleString(), 'PLAYS'], [(S.time / 3.6e6).toFixed(1) + ' h', 'LISTENING TIME'], [String(Object.keys(S.counts).length), 'UNIQUE SONGS'], [streak(compute('all').daily) + ' d', 'STREAK']];
    kpis.forEach((k, i) => {
      const col = i % 2, row = Math.floor(i / 2), bx = 80 + col * 474, by = 345 + row * 192;
      rr(bx, by, 446, 164, 34); x.fillStyle = 'rgba(255,255,255,0.06)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,0.14)'; x.lineWidth = 2; x.stroke();
      x.fillStyle = i === 0 ? ac : '#ffffff'; x.font = '800 62px system-ui,sans-serif'; x.fillText(k[0], bx + 34, by + 88);
      x.fillStyle = '#9a9aa6'; x.font = '700 22px system-ui,sans-serif'; x.fillText(k[1], bx + 34, by + 132);
    });
    const topSongs = Object.entries(S.counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    rr(80, 765, 920, 585, 38); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.stroke();
    x.fillStyle = ac; x.font = '700 26px system-ui,sans-serif'; x.fillText('TOP TRACKS', 120, 825);
    topSongs.forEach((e, i) => {
      const n = S.names[e[0]] || {}, y = 900 + i * 94;
      x.fillStyle = i === 0 ? ac : '#6c6c78'; x.font = '800 34px system-ui,sans-serif'; x.fillText(String(i + 1).padStart(2, '0'), 120, y);
      x.fillStyle = '#ffffff'; x.font = '700 34px system-ui,sans-serif'; x.fillText(String(n.title || 'Song').slice(0, 28), 190, y - 6);
      x.fillStyle = '#9a9aa6'; x.font = '500 24px system-ui,sans-serif'; x.fillText(String(n.artist || '').slice(0, 34), 190, y + 26);
      x.fillStyle = '#ffffff'; x.font = '800 30px system-ui,sans-serif'; x.textAlign = 'right'; x.fillText(e[1] + 'x', 960, y); x.textAlign = 'left';
    });
    const topArts = Object.entries(S.arts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    rr(80, 1385, 920, 360, 38); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.stroke();
    x.fillStyle = ac2; x.font = '700 26px system-ui,sans-serif'; x.fillText('TOP ARTISTS', 120, 1445);
    topArts.forEach((e, i) => {
      const y = 1525 + i * 84;
      x.fillStyle = '#ffffff'; x.font = '700 34px system-ui,sans-serif'; x.fillText((i + 1) + '. ' + String(e[0]).slice(0, 26), 120, y);
      x.fillStyle = '#9a9aa6'; x.font = '700 28px system-ui,sans-serif'; x.textAlign = 'right'; x.fillText(e[1] + ' plays', 960, y); x.textAlign = 'left';
    });
    x.fillStyle = '#6c6c78'; x.font = '600 24px system-ui,sans-serif'; x.fillText('Generated offline on this device · Collied ' + VERSION, 80, 1845);
    const fname = 'collied_recap_' + dayKey(Date.now()) + '.png';
    const showPreview = blob => {
      const pUrl = URL.createObjectURL(blob);
      sheet((box, close) => {
        box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Monthly Recap Card' }));
        const img = document.createElement('img'); img.className = 'recap-pv'; img.src = pUrl; img.alt = 'Collied Recap Card'; box.appendChild(img);
        const row = document.createElement('div'); row.className = 'ed-foot';
        const sv = document.createElement('button'); sv.className = 'btn pri'; sv.textContent = 'Save PNG';
        const sh = document.createElement('button'); sh.className = 'btn'; sh.textContent = 'Share';
        sv.onclick = async () => { const r = await exportFile(fname, { blob, mime: 'image/png' }); toast(r.ok ? 'Saved: ' + r.where : 'Could not save recap'); };
        sh.onclick = async () => { const r = await exportFile(fname, { blob, mime: 'image/png', share: true }); if (r.ok && r.where !== 'shared') toast('Saved: ' + r.where); };
        row.append(sv, sh); box.appendChild(row);
        const clean = () => { try { URL.revokeObjectURL(pUrl); } catch (e) {} c.width = 0; c.height = 0; };
        box.closest('#sheet').addEventListener('click', ev => { if (ev.target.classList.contains('sh-bg')) setTimeout(clean, 300); }, { once: true });
      });
    };
    if (c.toBlob) c.toBlob(b => { if (b) showPreview(b); else toast('Could not render recap'); }, 'image/png');
    else toast('Recap export unavailable on this browser');
  } catch (e) { toast('Could not export recap'); }
}
function peakWeekHour(){   // v2.50: returns hour (0-23) with highest play count across last 7d -> 30d -> all time -> default 20 (8 pm)
  try {
    for (const p of ['7', '30', 'all']){
      const S = compute(p);
      if (S.hist && S.hist.length >= 3){
        const hrs = new Array(24).fill(0);
        S.hist.forEach(e => { const ts = e.startTimestamp || e.timestamp || 0; if (ts) hrs[new Date(ts).getHours()]++; });
        const mx = Math.max(...hrs);
        if (mx > 0) return hrs.indexOf(mx);
      }
    }
  } catch (e) {}
  return 20;
}
window.__peakWeekHour = peakWeekHour;

const agoMs = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getTime(); };   // n days ago, safe across daylight-saving changes
const lisMs = e => Math.max(0, +e.listenedMs || Math.min(Math.max(0, (e.endTimestamp || 0) - (e.startTimestamp || 0)), Math.max(0, e.durationMs || 9e9)));
const clock = ts => { const d = new Date(ts); return ((d.getHours() % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (d.getHours() < 12 ? ' am' : ' pm'); };
const hm = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' m'; };
function dayLabel(k){ const t = dayKey(Date.now()), y = dayKey(agoMs(1)); const d = new Date(k + 'T12:00:00'); const s = d.toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' }); return k === t ? 'Today · ' + s : k === y ? 'Yesterday · ' + s : s; }
function shiftDay(n){
  const today = dayKey(Date.now());
  const d = new Date((dayPick || today) + 'T12:00:00'); d.setDate(d.getDate() + n);
  const nextK = dayKey(d.getTime());
  if (nextK > today) return;
  dayPick = nextK; renderStats(true);
}
function renderDay(noAnimNow){
  const today = dayKey(Date.now());
  if (!dayPick || dayPick > today) dayPick = today;
  const el = $('#stats');
  const prevStrip = $('#dstrip'), prevScroll = prevStrip ? prevStrip.scrollLeft : null;
  el.classList.toggle('no-reanim', !!noAnimNow || statsAnimated);
  if (!noAnimNow) statsAnimated = true;
  const S = compute('all');
  const ents = S.hist.filter(e => dayKey(e.startTimestamp) === dayPick).sort((a, b) => a.startTimestamp - b.startTimestamp);
  const tot = ents.reduce((a, e) => a + lisMs(e), 0), uniq = new Set(ents.map(e => e.songId)).size;
  const hrs = new Array(24).fill(0); ents.forEach(e => { hrs[new Date(e.startTimestamp).getHours()] += lisMs(e); }); const hmx = Math.max(1, ...hrs);
  const mins = {}; S.hist.forEach(e => { const k = dayKey(e.startTimestamp); mins[k] = (mins[k] || 0) + lisMs(e); });
  let mm = 1; for (let i = 0; i < 14; i++){ const k = dayKey(agoMs(i)); mm = Math.max(mm, mins[k] || 0); }
  let strip = ''; for (let i = 13; i >= 0; i--){ const dt = new Date(agoMs(i)), k = dayKey(dt.getTime()); strip += '<button data-d="' + k + '" class="' + (k === dayPick ? 'on' : '') + '"><small>' + dt.toLocaleDateString(LOC(), { weekday: 'short' }) + '</small><b>' + dt.getDate() + '</b><i style="height:' + Math.max(4, Math.round((mins[k] || 0) / mm * 10)) + 'px' + ((mins[k] || 0) ? '' : ';opacity:.25') + '"></i></button>'; }
  const isToday = dayPick >= today;
  el.innerHTML =
    '<div class="daynav"><button class="rb" id="dprev" aria-label="Previous day">' + IC('left') + '</button><div class="dlabel"><b>' + h(dayLabel(dayPick)) + '</b><label class="dpick">Pick a date<input type="date" id="dinput" value="' + dayPick + '" max="' + today + '"></label></div><button class="rb" id="dnext" aria-label="Next day"' + (isToday ? ' disabled' : '') + '><svg class="i rt180"><use href="#i-left"/></svg></button></div>' +
    '<div class="daystrip" id="dstrip">' + strip + '</div>' +
    '<div class="grid"><div class="kpi"><b>' + (tot ? hm(tot) : '0 min') + '</b><span>Listening time</span></div><div class="kpi"><b>' + Math.max(ents.length, S.daily[dayPick] || 0) + '</b><span>Plays' + ((S.daily[dayPick] || 0) > ents.length ? ' (time covers ' + ents.length + ')' : '') + '</span></div>' +
    '<div class="kpi"><b>' + uniq + '</b><span>Different songs</span></div><div class="kpi"><b>' + (ents.length ? clock(ents[0].startTimestamp) : '-') + '</b><span>' + (ents.length ? 'First play · last ' + clock(ents[ents.length - 1].startTimestamp) : 'First play') + '</span></div></div>' +
    (ents.length ? '<div class="card"><h3>Through the day</h3><div class="bars hr">' + hrs.map((v, i) => '<i class="' + (v ? '' : 'z') + '" style="--i:' + i + ';height:' + Math.max(3, Math.round(v / hmx * 100)) + '%"></i>').join('') + '</div><div class="axis"><span>12 am</span><span>12 pm</span><span>11 pm</span></div></div>' +
      '<div class="card"><h3>What you played</h3>' + ents.slice().reverse().slice(0, 300).map((e, i) => { const n = S.names[e.songId] || {}; return '<div class="top dayrow tap" data-k="song" data-v="' + h(String(e.songId)) + '" style="--i:' + Math.min(i, 12) + '"><span class="tm">' + clock(e.startTimestamp) + '</span><div class="rt"><b>' + h(n.title || e.songTitle || ('Song ' + e.songId)) + '</b><span>' + h(n.artist || e.artistName || '') + (e.src === 'collied' ? ' · Collied' : '') + '</span></div><div class="rc">' + fmt(lisMs(e) / 1000) + '</div></div>'; }).join('') + '</div>'
      : '<div class="empty">' + emptyHtml('moon', 'Quiet day', 'Nothing was played on this day.') + '</div>');
  $('#dprev').onclick = () => shiftDay(-1); $('#dnext').onclick = () => shiftDay(1);
  $('#dinput').onchange = e => { if (e.target.value){ dayPick = e.target.value > today ? today : e.target.value; renderStats(true); } };
  el.querySelectorAll('#dstrip button').forEach(b => b.onclick = () => { if (dayPick === b.dataset.d) return; dayPick = b.dataset.d; renderStats(true); });
  const ds = $('#dstrip'), act = $('#dstrip .on');
  if (ds){
    ds.style.scrollBehavior = 'auto';
    if (prevScroll != null) ds.scrollLeft = prevScroll;
    if (act){
      const left = act.offsetLeft, right = left + act.offsetWidth;
      if (prevScroll == null) ds.scrollLeft = Math.max(0, left - ds.clientWidth / 2 + act.offsetWidth / 2);
      else if (left < ds.scrollLeft + 8) ds.scrollLeft = Math.max(0, left - 12);
      else if (right > ds.scrollLeft + ds.clientWidth - 8) ds.scrollLeft = right - ds.clientWidth + 12;
    }
    ds.style.scrollBehavior = '';
  }
  wireStats(S, el);
}

// ---- stats drill-down: tap anything, get a deeper layer; every layer links to the next
const DOWS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hr12 = x => (x % 12 || 12) + (x < 12 ? ' am' : ' pm');
const partOf = x => x < 5 ? 'late night' : x < 12 ? 'morning' : x < 17 ? 'afternoon' : x < 21 ? 'evening' : 'night';
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '0%';
function tally(list, f){ const o = {}; list.forEach(e => { const k = f(e); o[k] = (o[k] || 0) + 1; }); return o; }
const topOf = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
function insSheet(title, sub, facts, links, foot){
  sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: title }));
    if (sub) box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: sub }));
    const card = document.createElement('div'); card.className = 'tcard';
    card.innerHTML = facts.map(f => '<div class="trow"><span class="tl">' + h(f[0]) + '</span><b class="tv">' + h(String(f[1])) + '</b></div>').join(''); box.appendChild(card);
    (links || []).forEach(l => opt(box, l[0], l[1], true, { icon: l[2] || 'search' }));
    if (foot) box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: foot }));
  });
}
function songIns(id){
  const S = compute('all'), n = S.names[String(id)] || {}, ev = S.hist.filter(e => String(e.songId) === String(id)), tot = S.plays || 1, c = Math.max(+S.counts[String(id)] || 0, ev.length);
  const facts = [['Plays', c + ' (' + pct(c, tot) + ' of all)'], ['Artist', n.artist || 'Unknown']];
  if (ev.length){
    const t = ev.reduce((a, e) => a + lisMs(e), 0), hs = topOf(tally(ev, e => new Date(e.startTimestamp).getHours()), 1)[0], ds = topOf(tally(ev, e => new Date(e.startTimestamp).getDay()), 1)[0], f = ev.reduce((a, e) => Math.min(a, e.startTimestamp), 9e15), l = ev.reduce((a, e) => Math.max(a, e.startTimestamp), 0);
    facts.push(['Time spent', hm(t)], ['You usually play it', partOf(+hs[0]) + ' (' + hr12(+hs[0]) + ')'], ['Favourite day', DOWS[+ds[0]]], ['First seen', new Date(f).toLocaleDateString(LOC())], ['Last played', new Date(l).toLocaleDateString(LOC())]);
    const sk = ev.filter(e => e.durationMs && lisMs(e) < e.durationMs * 0.5).length; facts.push(['Skipped early', sk + ' of ' + ev.length + ' (' + pct(sk, ev.length) + ')']);
  }
  const links = []; const tr = tracks.find(t => t.sid === id || String(t.id) === String(id));
  if (tr) links.push(['Play this song', () => playList([tr], 0), 'play']);
  if (n.artist) links.push(['More about ' + n.artist, () => artistIns(n.artist), 'music']);
  insSheet(n.title || 'Song', n.artist || '', facts, links, ev.length ? '' : 'Only the total is known for this song (from the imported backup). Detail appears as you play it here.');
}
function artistIns(name){
  const S = compute('all'), ev = S.hist.filter(e => e.artistName === name), ap = S.arts[name] || ev.length, tot = S.plays || 1;
  const sg = {}; Object.keys(S.counts).forEach(id => { if ((S.names[id] || {}).artist === name) sg[id] = S.counts[id]; });
  const facts = [['Plays', ap + ' (' + pct(ap, tot) + ' of all)'], ['Different songs', Object.keys(sg).length]];
  const top1 = topOf(sg, 1)[0]; if (top1 && ap) facts.push(['One song carries', pct(top1[1], ap) + ' of their plays']);
  if (ev.length){ const hs = topOf(tally(ev, e => new Date(e.startTimestamp).getHours()), 1)[0]; facts.push(['Time spent', hm(ev.reduce((a, e) => a + lisMs(e), 0))], ['You hear them mostly', partOf(+hs[0])], ['Days with them', Object.keys(tally(ev, e => dayKey(e.startTimestamp))).length]); }
  const links = topOf(sg, 6).map(e => [((S.names[e[0]] || {}).title || 'Song') + ' · ' + e[1], () => songIns(e[0]), 'music']);
  insSheet(name, 'Artist', facts, links);
}
function hourIns(x){
  const S = compute('all'), ev = S.hist.filter(e => new Date(e.startTimestamp).getHours() === x);
  const facts = [['Plays', ev.length + ' (' + pct(ev.length, S.hist.length) + ' of detailed plays)'], ['Part of day', partOf(x)]];
  if (ev.length) facts.push(['Time spent', hm(ev.reduce((a, e) => a + lisMs(e), 0))]);
  const ts = topOf(tally(ev, e => e.songId), 5), ta = topOf(tally(ev, e => e.artistName || 'Unknown'), 1)[0];
  if (ta) facts.push(['Top artist at this hour', ta[0]]);
  insSheet(hr12(x), 'Around this hour', facts, ts.map(e => [((S.names[e[0]] || {}).title || 'Song') + ' · ' + e[1], () => songIns(e[0]), 'music']), ev.length ? '' : 'You do not play music at this hour.');
}
function dayIns(k){
  const S = compute('all'), ev = S.hist.filter(e => dayKey(e.startTimestamp) === k), c = S.daily[k] || ev.length;
  const facts = [['Plays', c]]; if (ev.length){ facts.push(['Time spent', hm(ev.reduce((a, e) => a + lisMs(e), 0))], ['Different songs', new Set(ev.map(e => e.songId)).size]); const ta = topOf(tally(ev, e => e.artistName || 'Unknown'), 1)[0]; if (ta) facts.push(['Top artist', ta[0]]); }
  const d = new Date(k + 'T12:00:00'); const dows = S.hist.filter(e => new Date(e.startTimestamp).getDay() === d.getDay()); 
  insSheet(dayLabel(k), DOWS[d.getDay()], facts, [['Open this day', () => { period = 'day'; dayPick = k; document.querySelectorAll('#pchips button').forEach(x => x.classList.toggle('on', x.dataset.p === 'day')); renderStats(); }, 'left']], dows.length ? 'You played ' + dows.length + ' detailed plays on ' + DOWS[d.getDay()] + 's in total.' : '');
}
function kpiIns(kind){
  const S = compute('all'), H = S.hist, tot = S.plays || 1, nSongs = Object.keys(S.counts).length;
  const arts = topOf(S.arts, 3), top3 = arts.reduce((a, e) => a + e[1], 0), nArt = Object.keys(S.arts).length;
  const night = H.filter(e => { const x = new Date(e.startTimestamp).getHours(); return x >= 21 || x < 5; }).length, wk = H.filter(e => [0, 6].includes(new Date(e.startTimestamp).getDay())).length;
  const days = Object.keys(S.daily).length || 1;
  const one = topOf(S.counts, 1)[0], reps = Object.values(S.counts).filter(v => v >= 10).length, once = Object.values(S.counts).filter(v => v === 1).length;
  let facts, title, sub, links = [];
  if (kind === 'plays'){ title = 'Your plays'; facts = [['All-time plays', S.plays], ['Average per active day', (S.plays / days).toFixed(1)], ['Active days', days], ['Top 3 artists', pct(top3, tot) + ' of plays'], ['Night plays (9 pm to 5 am)', H.length ? pct(night, H.length) : 'n/a'], ['Weekend plays', H.length ? pct(wk, H.length) : 'n/a']]; sub = H.length ? (night / H.length > 0.4 ? 'You are a night listener.' : night / H.length < 0.1 ? 'You mostly listen in daylight.' : 'Your listening is spread through the day.') : ''; links = arts.map(e => [e[0] + ' · ' + e[1], () => artistIns(e[0]), 'music']); }
  else if (kind === 'time'){ title = 'Listening time'; const ms = S.time; facts = [['Total', hm(ms)], ['Average per active day', hm(ms / days)], ['Average play length', hm(ms / tot)]]; sub = ms / tot < 120000 ? 'Short average plays: you skip a lot or sample songs.' : 'You usually let songs run.'; const hs = topOf(tally(H, e => new Date(e.startTimestamp).getHours()), 3); links = hs.map(e => [hr12(+e[0]) + ' · ' + e[1] + ' plays', () => hourIns(+e[0]), 'moon']); }
  else if (kind === 'variety'){ title = 'Variety'; facts = [['Different songs', nSongs], ['Different artists', nArt], ['Songs played once', once + ' (' + pct(once, nSongs) + ')'], ['Songs played 10+ times', reps], ['Plays per song', (tot / (nSongs || 1)).toFixed(1)]]; sub = reps > nSongs * 0.2 ? 'You keep a tight rotation of favourites.' : once > nSongs * 0.5 ? 'You explore: most songs get played once.' : 'A balanced mix of favourites and new songs.'; if (one) links.push(['Most replayed: ' + ((S.names[one[0]] || {}).title || 'Song') + ' · ' + one[1], () => songIns(one[0]), 'music']); }
  else { title = 'Streak'; facts = [['Current streak', streak(S.daily) + ' days'], ['Active days', days]]; let best = 0, run = 0; const ks = Object.keys(S.daily).sort(); let prev = null; ks.forEach(k => { const d = new Date(k + 'T12:00:00').getTime(); run = prev && Math.round((d - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }); facts.push(['Longest streak', best + ' days']); const bd = topOf(S.daily, 3); sub = 'Your biggest days:'; links = bd.map(e => [dayLabel(e[0]) + ' · ' + e[1] + ' plays', () => dayIns(e[0]), 'left']); }
  insSheet(title, sub, facts, links, H.length ? '' : 'Time-based details appear after you play songs in this app.');
}
function wireStats(S, el){
  el.querySelectorAll('.top.tap').forEach(r => r.onclick = () => r.dataset.k === 'artist' ? artistIns(r.dataset.v) : songIns(r.dataset.v));
  el.querySelectorAll('.kpi[data-kpi]').forEach(k => k.onclick = () => kpiIns(k.dataset.kpi));
  el.querySelectorAll('i[data-bh]').forEach(b => b.onclick = () => hourIns(+b.dataset.bh));
  el.querySelectorAll('i[data-bd]').forEach(b => { b.onclick = () => { const d = new Date(); d.setDate(d.getDate() - 29 + (+b.dataset.bd)); dayIns(dayKey(d)); }; });
}

// ================= recording plays =================
function startSess(t, initMs){ sess = { t, start: Date.now() - (initMs || 0), listened: initMs || 0, on: audio.paused ? 0 : Date.now(), entry: null }; }
function sessPlay(){ if (!sess && queue[qi]) startSess(queue[qi]); if (sess && !sess.on) sess.on = Date.now(); }
function sessPause(){ if (sess && sess.on){ sess.listened += Math.max(0, Date.now() - sess.on); sess.on = 0; } }
// ================= v2.50: 100-play milestone notifications =================
let milestones = null;
async function checkMilestone(sid, title){
  if (!sid) return;
  try {
    if (!milestones){ const m = await kvGet('milestones'); milestones = (m && typeof m === 'object' && !Array.isArray(m)) ? m : {}; }
    const C = compute('all').counts, cnt = +C[String(sid)] || 0;
    const ms = Math.floor(cnt / 100) * 100;
    if (ms < 100 || ms <= (+milestones[String(sid)] || 0)) return;
    milestones[String(sid)] = ms;
    await kvSet('milestones', milestones);
    const nm = String(title || 'this song');
    const msg = 'Congratulations! You\'ve played "' + nm + '" ' + ms + ' times.';
    toast('🎉 ' + ms + ' plays · ' + nm);
    buzz(22);
    if (NPM && NPM.notifyMsg){
      const nid = 9100 + (Math.abs(parseInt(hid(sid + '|' + ms), 36) || 1) % 800);
      NPM.notifyMsg({ id: nid, title: '🎉 ' + ms + ' Plays Milestone!', body: msg }).catch(() => {});
    } else if ('Notification' in window && Notification.permission === 'granted'){
      try { new Notification('🎉 ' + ms + ' Plays!', { body: msg }); } catch (e) {}
    }
  } catch (e) {}
}
async function flushSess(finish){
  const s = sess; if (!s) return;
  if (finish) sess = null;
  const now = Date.now();
  let got = s.listened + (s.on ? Math.max(0, now - s.on) : 0);
  if (finish) s.on = 0;
  const curT = queue[qi];
  const durS = s.t.dur || (curT && curT.id === s.t.id && isFinite(audio.duration) ? audio.duration : 0);
  const dur = durS * 1000, need = Math.min(30000, dur > 0 ? dur * 0.5 : 30000);
  if (got < need) return;
  got = dur > 0 ? Math.min(Math.round(got), Math.round(dur)) : Math.min(Math.round(got), 3600000);
  let added = false;
  if (s.entry){
    s.entry.endTimestamp = now; s.entry.timestamp = now; s.entry.listenedMs = Math.max(s.entry.listenedMs || 0, got);
    if (dur > 0) s.entry.durationMs = Math.round(dur);
  } else {
    const rec = { songId: String(s.t.sid), songTitle: s.t.title, artistName: s.t.artist, albumName: s.t.album || (known[s.t.sid] && known[s.t.sid].album) || 'Collied', durationMs: Math.round(dur) || got, startTimestamp: s.start, endTimestamp: now, timestamp: now, listenedMs: got, src: 'collied' };
    const dup = local.slice(-8).find(x => samePlay(x, rec));
    if (dup){ if (got > (dup.listenedMs || 0)) Object.assign(dup, rec); s.entry = dup; }
    else { local.push(rec); s.entry = rec; added = true; }
  }
  cCache = null;
  try { await kvSet('local', local); } catch (e) {}
  if (added) checkMilestone(s.t.sid, s.t.title);
  if ($('#tab-stats').classList.contains('active')) renderStats();
}
const endSess = () => flushSess(true);
let lastSave = 0;
const syncDur = () => { const t = queue[qi]; if (t && !t.dur && isFinite(audio.duration) && audio.duration > 0){ t.dur = audio.duration; trPatch(t.id, { dur: t.dur }).catch(() => {}); } };
audio.addEventListener('loadedmetadata', syncDur); audio.addEventListener('durationchange', syncDur);
function saveSession(force){
  if (!queue[qi]) return;
  if (!force && Date.now() - lastSave <= 5000) return;
  lastSave = Date.now();
  const qIds = queue.slice(0, 500).map(x => x && x.id).filter(Boolean);
  kvSet('last', { id: queue[qi].id, pos: audio.currentTime || 0, q: qIds, ts: lastSave }).catch(() => {});
}
audio.addEventListener('timeupdate', () => {
  const p = audio.duration ? audio.currentTime / audio.duration : 0;
  const miniEl = $('#mini');
  if (miniEl && !miniEl.hidden) $('#m-fill').style.width = (p * 100) + '%';
  if (!seeking){ $('#f-seek').value = Math.round(p * 1000); $('#f-cur').textContent = fmt(audio.currentTime); }
  $('#f-dur').textContent = fmt(audio.duration);
  lyrTick();
  saveSession(false);
  // v2.50: Web <audio> auto crossfade (native ExoPlayer runs its own smooth crossfade natively)
  if (!audio.isNative && cfSec > 0 && !audio.paused && isFinite(audio.duration) && audio.duration > cfSec * 2 && !webCfBusy){
    const rem = audio.duration - audio.currentTime, half = cfSec / 2;
    if (rem > 0 && rem <= half){
      webCfBusy = true;
      ramp(0, Math.max(250, rem * 900)).then(() => { if (!audio.paused && webCfBusy){ webCfBusy = false; if (sleep.end){ sleepOff(); audio.pause(); return; } next(true); } });
    }
  }
});
audio.addEventListener('ended', () => { webCfBusy = false; sessPause(); endSess().then(() => { if (sleep.end){ sleepOff(); audio.pause(); return; } next(true); }); });
audio.addEventListener('play', () => { sessPlay(); syncPlay(); });
audio.addEventListener('playing', sessPlay);
audio.addEventListener('pause', () => { webCfBusy = false; sessPause(); syncPlay(); saveSession(true); });
audio.addEventListener('seeked', () => { webCfBusy = false; });
window.addEventListener('pagehide', () => { saveSession(true); if (sess){ sessPause(); flushSess(false); } });
document.addEventListener('visibilitychange', () => { if (document.hidden){ saveSession(true); if (sess && audio.paused) flushSess(false); } });

// ================= soft fade + v2.50 auto crossfade & loudness balance =================
let fadeOn = true; try { fadeOn = localStorage.getItem('collied_fade') !== 'off'; } catch (e) {}
let cfSec = 0; try { cfSec = Math.max(0, Math.min(10, parseInt(localStorage.getItem('collied_cf') || '0', 10) || 0)); } catch (e) {}
let normOn = false; try { normOn = localStorage.getItem('collied_norm') === 'on'; } catch (e) {}
let normGain = 1, webCfBusy = false;
let userVol = 1;
if (!audio.isNative){ try { const v = parseFloat(localStorage.getItem('collied_vol')); if (isFinite(v) && v >= 0 && v <= 1) userVol = v; } catch (e) {} }
const targetVol = () => audio.isNative ? userVol : Math.max(0, Math.min(1, userVol * (normOn ? normGain : 1)));
function applyNormGain(g){
  normGain = isFinite(g) ? Math.max(0.35, Math.min(1, g)) : 1;
  const eff = normOn ? normGain : 1;
  if (audio.isNative && NPM && NPM.npGain) NPM.npGain({ g: eff }).catch(() => {});
  else if (!audio.paused && !webCfBusy) audio.volume = targetVol();
}
window.__applyNormFromWave = arr => {
  if (!arr || !arr.length){ applyNormGain(1); return; }
  let sq = 0, c = 0;
  for (let i = 0; i < arr.length; i++){ const v = Math.max(0, Math.min(1, +arr[i] || 0)); if (v > 0.02){ sq += v * v; c++; } }
  const rms = c ? Math.sqrt(sq / c) : 0;
  applyNormGain(rms > 0.08 ? Math.min(1, Math.max(0.35, 0.42 / rms)) : 1);
};
if (!audio.isNative) audio.volume = targetVol();
if (audio.isNative && NPM && NPM.npCrossfade) NPM.npCrossfade({ sec: cfSec }).catch(() => {});
let fadeTok = 0, fadePauseT = 0;
const rawPlay = audio.play.bind(audio), rawPause = audio.pause.bind(audio);
function ramp(to, ms){
  const tok = ++fadeTok;
  clearTimeout(fadePauseT); fadePauseT = 0;
  return new Promise(res => {
    if (!fadeOn || document.hidden || ms <= 0){ audio.volume = to; res(); return; }
    const from = audio.volume, t0 = performance.now();
    (function st(){ if (tok !== fadeTok){ res(); return; } const k = Math.min(1, (performance.now() - t0) / ms); audio.volume = from + (to - from) * k; if (k < 1) setTimeout(st, 16); else res(); })();
  });
}
audio.play = function(){
  clearTimeout(fadePauseT); fadePauseT = 0; webCfBusy = false;
  const tv = targetVol(), ms = (!audio.isNative && cfSec > 0 && audio.currentTime < 1.5) ? Math.max(320, cfSec * 500) : 320;
  if ((fadeOn || (!audio.isNative && cfSec > 0)) && !document.hidden && audio.paused) audio.volume = 0;
  else if (!fadeOn || document.hidden) audio.volume = tv;
  const p = rawPlay();
  ramp(tv, ms);
  if (p && typeof p.catch === 'function') p.catch(() => { fadeTok++; audio.volume = tv; });
  return p;
};
audio.pause = function(){
  webCfBusy = false;
  const tv = targetVol();
  if (audio.paused || !fadeOn || document.hidden){ fadeTok++; clearTimeout(fadePauseT); rawPause(); audio.volume = tv; return; }
  ramp(0, 240); const my = fadeTok;
  fadePauseT = setTimeout(() => { fadePauseT = 0; if (my === fadeTok){ rawPause(); audio.volume = tv; } }, 250);
};

// ================= player =================
let playTok = 0, swapDir = 0;   // v2.14: only the newest tap may load a song; v2.46: swapDir drives parallax slide
async function playIndex(i, seek, back){
  if (i < 0 || i >= queue.length) return;
  const my = ++playTok;
  if (!back && qi >= 0 && qi !== i) pushHist(queue[qi]);
  if (swapDir === 0 && qi >= 0 && qi !== i) swapDir = back ? -1 : 1;
  qi = i; const t = queue[i]; ab = abFor(t); abPaint();
  await endSess(); if (my !== playTok) return;
  if (!audio.paused && fadeOn && !document.hidden) await ramp(0, 150); if (my !== playTok) return;
  useTune(t); applySpeed();   // this song's saved speed & pitch, or 1x if never set
  const full = await trGet(t.id); if (my !== playTok) return; if (!full || (!full.blob && !full.uri)){ toast('File missing'); return; }
  const refOnly = !full.blob && !!full.uri;
  if (audio.isNative){ try { await audio.loadRec(t.id, full); } catch (e) { if (my === playTok) toast(refOnly ? 'Original file not found. Moved or deleted? Choose the music folder again in Settings > Library.' : 'Could not load this song'); return; } if (my !== playTok) return; }
  else { const bl = full.blob || await trBlob(t); if (my !== playTok) return; if (!bl){ toast('File missing'); return; } if (curUrl) URL.revokeObjectURL(curUrl); curUrl = URL.createObjectURL(bl); audio.src = curUrl; }
  if (seek) audio.currentTime = seek; else if (starts[t.id] > 0) audio.currentTime = starts[t.id];
  startSess(t);
  try { await audio.play(); } catch (e) { toast('Tap play to start'); }
  paintNow(); setSession(t); markCur(); loadLyrics(false); saveSession(true);
  plan = []; syncNativeQueue();
}
function playList(list, i){   // v2.7: remember the song that was playing BEFORE the queue is replaced (it used to push a wrong song, so Previous jumped to a random one)
  const cur = queue[qi]; queue = list.slice(); const nx = queue[i];
  if (cur && !(nx && nx.id === cur.id)) pushHist(cur);
  qi = -1; swapDir = 0; playIndex(i);
}
// upcoming songs: decided here, handed to the native player, so Android can move on by itself when the page sleeps
let plan = [], hist = [];
const pushHist = t => { if (t && hist[hist.length - 1] !== t.id){ hist.push(t.id); if (hist.length > 60) hist.shift(); } };
function buildPlan(){
  const L = queue.length; plan = plan.filter(i => i < L && i !== qi); const want = 3;
  if (shuffle && L > 1){ while (plan.length < want){ let r, g = 0; do { r = Math.floor(Math.random() * L); g++; } while ((r === qi || r === plan[plan.length - 1]) && g < 30); plan.push(r); } plan.length = want; }
  else { plan = []; for (let k = 1; k <= want; k++){ let n = qi + k; if (n >= L){ if (repeat === 1 && L > 0) n = n % L; else break; } if (n === qi && L === 1) break; plan.push(n); } }
}
let nqT = 0;
function syncNativeQueue(){
  if (!audio.isNative) return; clearTimeout(nqT);
  nqT = setTimeout(async () => {
    buildPlan(); const items = [];
    if (!sleep.end && queue[qi]) for (const i of plan){ const t = queue[i]; if (!t) continue; const f = await trGet(t.id).catch(() => null); if (!f) continue; try { await audio.prep(t.id, f); } catch (e) { continue; } items.push({ id: t.id, title: t.title, artist: t.artist, album: t.album || 'Collied', art: t.art || '', speed: rateOf(t), pitch: pitchOf(t), start: Math.round((starts[t.id] || 0) * 1000) }); }
    const mk = async t => { if (!t) return null; const f = await trGet(t.id).catch(() => null); if (!f) return null; try { await audio.prep(t.id, f); } catch (e) { return null; } return { id: t.id, title: t.title, artist: t.artist, album: t.album || 'Collied', art: t.art || '', speed: rateOf(t), pitch: pitchOf(t), start: Math.round((starts[t.id] || 0) * 1000) }; };
    let pv = null; for (let k = hist.length - 1; k >= 0 && !pv; k--){ const t = queue.find(x => x.id === hist[k]); if (t && t.id !== (queue[qi] && queue[qi].id)) pv = await mk(t); }
    const cur = await mk(queue[qi]);
    try { NPM.npQueue({ items, repeat, prev: pv, cur, restart: prevRestart }); } catch (e) {}
  }, 120);
}
function next(auto){
  if (!queue.length) return;
  if (auto && repeat === 2){ playIndex(qi); return; }
  buildPlan(); let n = plan.length ? plan[0] : (auto ? -1 : 0);
  if (n < 0){ audio.pause(); return; }
  swapDir = 1; plan.shift(); playIndex(n);
}
audio.addEventListener('advance', async () => {   // the native player started the next song on its own
  const id = audio.advId, wasBack = audio.advBack; let idx = plan.find(i => queue[i] && queue[i].id === id); if (idx == null) idx = queue.findIndex(t => t.id === id); if (idx < 0) return;
  playTok++; const done = endSess();   // v2.14: state is updated first, the Stats write finishes in the background (a second Previous tap used to see old history)
  if (wasBack){ if (hist[hist.length - 1] === id) hist.pop(); } else if (qi >= 0 && qi !== idx) pushHist(queue[qi]);
  swapDir = wasBack ? -1 : 1;
  plan = plan.filter(i => i !== idx); qi = idx; const t = queue[qi]; ab = abFor(t); abPaint();
  useTune(t); startSess(t); paintNow(); setSession(t); markCur(); loadLyrics(false); syncPlay(); saveSession(true); syncNativeQueue(); await done;
});
audio.addEventListener('loop', () => { endSess().then(() => { if (queue[qi]) startSess(queue[qi]); }); });
let prevRestart = true; try { prevRestart = localStorage.getItem('collied_prevrestart') !== 'off'; } catch (e) {}   // v2.14: setting "Previous restarts the song"
function prev(){
  if (prevRestart && audio.currentTime > 3){ audio.currentTime = 0; return; }
  swapDir = -1;
  while (hist.length){ const id = hist.pop(), k = queue.findIndex(t => t.id === id); if (k >= 0 && k !== qi){ playIndex(k, 0, true); return; } }
  playIndex(qi > 0 ? qi - 1 : queue.length - 1, 0, true);
}
function toggle(){
  if (!audio.src){ if (qi >= 0) playIndex(qi, pendingSeek); else if (tracks.length){ playList(tracks.slice().sort(byTitle), 0); } return; }
  audio.paused ? audio.play() : audio.pause();
}
function syncPlay(){
  const p = audio.paused; $('#m-play').innerHTML = IC(p ? 'play' : 'pause'); $('#f-play').innerHTML = IC(p ? 'play' : 'pause');
  $('#full').classList.toggle('paused', p); document.body.classList.toggle('playing', !p);
  for (const b of [$('#f-play'), $('#m-play')]){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = p ? 'paused' : 'playing';
}
function paintNow(){
  const t = queue[qi]; if (!t) return;
  const dir = swapDir; swapDir = 0;
  $('#mini').hidden = false;
  $('#m-title').textContent = t.title; $('#m-artist').textContent = t.artist;
  $('#f-title').textContent = t.title; $('#f-artist').textContent = t.artist;
  setArt($('#m-art'), t); setArt($('#f-art'), t); paintFav(); syncPlay(); if (window.__lpPaint) window.__lpPaint(); if (window.__dynAccent) window.__dynAccent(t); if (window.__loadWave) window.__loadWave();
  const fa = $('#f-art'), ft = $('.f-t');
  fa.classList.remove('swl', 'swr', 'dtap', 'swap-next', 'swap-prev');
  if (ft) ft.classList.remove('swap-next', 'swap-prev');
  if (dir !== 0 && !noAnim()){
    const cls = dir > 0 ? 'swap-next' : 'swap-prev';
    void fa.offsetWidth; fa.classList.add(cls);
    if (ft){ void ft.offsetWidth; ft.classList.add(cls); }
  }
  ['#m-art', '#m-title'].forEach(q => { const e = $(q); e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); });
}
function setSession(t){
  if (!('mediaSession' in navigator)) return;
  const md = { title: t.title, artist: t.artist, album: t.album || 'Collied' };
  if (t.art) md.artwork = [{ src: t.art, sizes: '360x360', type: 'image/jpeg' }];
  try { navigator.mediaSession.metadata = new MediaMetadata(md); } catch (e) {}
  const hh = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
  try { hh('play', () => audio.play()); hh('pause', () => audio.pause()); hh('previoustrack', prev); hh('nexttrack', () => next(false)); hh('seekto', e => { if (e.seekTime != null) audio.currentTime = e.seekTime; }); } catch (e) {}
}
$('#m-play').onclick = e => { e.stopPropagation(); toggle(); };
let fullCloseT = 0, fullAnim = null;
function miniOriginOffset(){
  const m = $('#mini');
  if (!m || m.hidden) return { dy: Math.round(innerHeight * 0.45), sc: 0.94, rad: '28px' };
  const r = m.getBoundingClientRect();
  return { dy: Math.max(80, Math.round(r.top - 12)), sc: 0.92, rad: '26px' };
}
function closeFull(){
  const f = $('#full'); if (f.hidden) return;
  if (window.__aod && window.__aod.on) window.__aod.set(false, true);
  clearTimeout(fullCloseT);
  if (fullAnim){ try { fullAnim.cancel(); } catch (e) {} fullAnim = null; }
  if (f.dataset.drop){ delete f.dataset.drop; fullCloseT = setTimeout(() => { fullCloseT = 0; f.hidden = true; f.classList.remove('closing', 'dragging'); f.style.transition = ''; f.style.transform = ''; f.style.opacity = ''; }, 240); return; }
  if (noAnim()){ f.hidden = true; f.style.transform = ''; f.style.opacity = ''; return; }
  f.classList.remove('dragging', 'settled'); f.classList.add('closing');
  if (f.animate){
    const o = miniOriginOffset();
    fullAnim = f.animate([
      { transform: 'translate3d(0,0,0) scale(1)', borderRadius: '0px', opacity: 1 },
      { transform: 'translate3d(0,' + o.dy + 'px,0) scale(' + o.sc + ')', borderRadius: o.rad, opacity: 0 }
    ], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    fullCloseT = setTimeout(() => {
      fullCloseT = 0;
      if (fullAnim){ try { fullAnim.cancel(); } catch (e) {} fullAnim = null; }
      f.hidden = true; f.classList.remove('closing'); f.style.transform = ''; f.style.opacity = '';
    }, 305);
  } else {
    f.style.transform = ''; f.style.opacity = '';
    fullCloseT = setTimeout(() => { fullCloseT = 0; f.hidden = true; f.classList.remove('closing'); }, 280);
  }
}
function openFull(){
  const f = $('#full'); clearTimeout(fullCloseT); fullCloseT = 0;
  if (fullAnim){ try { fullAnim.cancel(); } catch (e) {} fullAnim = null; }
  if (!f.hidden && !f.classList.contains('closing')) return;
  f.classList.remove('closing', 'dragging'); f.style.transform = ''; f.style.opacity = '';
  if (lyrShown){ lyrShown = false; f.classList.remove('lyr-on'); $('#f-lyr').classList.remove('on'); }
  f.hidden = false; f.classList.remove('settled'); f.classList.add('moving');
  if (!noAnim() && f.animate){
    const o = miniOriginOffset();
    fullAnim = f.animate([
      { transform: 'translate3d(0,' + o.dy + 'px,0) scale(' + o.sc + ')', borderRadius: o.rad, opacity: 0.72 },
      { transform: 'translate3d(0,0,0) scale(1)', borderRadius: '0px', opacity: 1 }
    ], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'none' });
    fullAnim.onfinish = () => { fullAnim = null; };
  }
  setTimeout(() => f.classList.remove('moving'), 460);
  clearTimeout(f._st); f._st = setTimeout(() => f.classList.add('settled'), 900);
  if (window.__checkWave) window.__checkWave();
  pushUI(closeFull);
}
$('#f-close').onclick = () => popUI();
$('#f-play').onclick = toggle; $('#f-next').onclick = () => next(false); $('#f-prev').onclick = prev;
const savePM = () => { try { localStorage.setItem('collied_shuf', shuffle ? 'on' : 'off'); localStorage.setItem('collied_rep', String(repeat)); } catch (e) {} };   // shuffle and repeat are one setting for every song and survive closing the app
$('#f-shuf').onclick = e => { shuffle = !shuffle; savePM(); plan = []; syncNativeQueue(); e.currentTarget.classList.toggle('on', shuffle); toast(shuffle ? 'Shuffle on' : 'Shuffle off'); };
$('#f-rep').onclick = e => { repeat = (repeat + 1) % 3; savePM(); syncNativeQueue(); e.currentTarget.classList.toggle('on', repeat > 0); e.currentTarget.innerHTML = IC(repeat === 2 ? 'repeat1' : 'repeat'); toast(['Repeat off', 'Repeat all', 'Repeat one'][repeat]); };
(function(){ try { shuffle = localStorage.getItem('collied_shuf') === 'on'; repeat = Math.max(0, Math.min(2, +localStorage.getItem('collied_rep') || 0)); } catch (e) {} $('#f-shuf').classList.toggle('on', shuffle); $('#f-rep').classList.toggle('on', repeat > 0); $('#f-rep').innerHTML = IC(repeat === 2 ? 'repeat1' : 'repeat'); })();
let seeking = false;
const endSeek = () => { setTimeout(() => { seeking = false; }, 120); };
$('#f-seek').addEventListener('input', e => { seeking = true; if (audio.duration) $('#f-cur').textContent = fmt(audio.duration * e.target.value / 1000); });
$('#f-seek').addEventListener('change', e => { if (audio.duration) audio.currentTime = audio.duration * e.target.value / 1000; seeking = false; });
$('#f-seek').addEventListener('pointerup', endSeek);
$('#f-seek').addEventListener('pointercancel', endSeek);
$('#f-seek').addEventListener('blur', () => { seeking = false; });

// ---- queue ----
function playNext(t){ if (!queue.length){ playList([t], 0); return; } queue.splice(qi + 1, 0, t); plan = []; syncNativeQueue(); saveSession(true); toast('Plays next'); }
function addQueue(t){ if (!queue.length){ playList([t], 0); return; } queue.push(t); plan = []; syncNativeQueue(); saveSession(true); toast('Added to queue'); }
function queueSheet(){
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Up next' }));
    const up = queue.slice(qi + 1);
    if (!up.length){ box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Nothing queued after this song.' })); return; }
    const act = document.createElement('div'); act.className = 'sh-act';
    const sv = document.createElement('button'); sv.className = 'btn'; sv.innerHTML = IC('plus') + 'Save as playlist';
    sv.onclick = () => {
      const items = (qi >= 0 && queue[qi] ? [queue[qi]] : []).concat(queue.slice(qi + 1));
      close();
      setTimeout(() => newPlaylist(async p => {
        items.forEach(t => { const sid = ensureSid(t); if (!p.sids.includes(sid)) p.sids.push(sid); });
        await savePls(); renderList(); toast('Saved to ' + p.name);
      }), noAnim() ? 60 : 280);
    };
    const cl = document.createElement('button'); cl.className = 'btn danger'; cl.textContent = 'Clear queue';
    cl.onclick = () => {
      const cut = queue.slice(qi + 1);
      queue.length = Math.max(0, qi + 1); plan = []; syncNativeQueue(); saveSession(true); close();
      toast('Queue cleared', 'Undo', () => { queue.splice(qi + 1, 0, ...cut); plan = []; syncNativeQueue(); saveSession(true); toast('Queue restored'); });
    };
    act.append(sv, cl); box.appendChild(act);
    const rs = [];
    up.forEach(t => {
      const r = document.createElement('div'); r.className = 'row qrow'; r.innerHTML = '<div class="art"></div><div class="rt"><b></b><span></span></div><button class="grip" aria-label="Move">' + IC('grip') + '</button><button class="more" aria-label="Remove">' + IC('close') + '</button>';
      lazyArt($('.art', r), t); $('b', r).textContent = t.title; $('span', r).textContent = t.artist;
      $('.more', r).onclick = () => {
        const k = queue.indexOf(t, qi + 1);
        if (k > -1){
          queue.splice(k, 1); plan = []; syncNativeQueue(); saveSession(true);
          rs.splice(rs.indexOf(r), 1); foldOut(r);
          toast('Removed from queue', 'Undo', () => { const pos = Math.min(Math.max(qi + 1, k), queue.length); queue.splice(pos, 0, t); plan = []; syncNativeQueue(); saveSession(true); toast('Restored to queue'); });
        }
      };
      $('.rt', r).onclick = () => { const n = rs.indexOf(r); close(); setTimeout(() => playIndex(qi + 1 + n), 280); };
      const g = $('.grip', r);
      g.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
        const from = rs.indexOf(r), y0 = e.clientY, hh = r.getBoundingClientRect().height + 8; let to = from; r.classList.add('drag'); buzz(8);
        const mv = ev => {
          const dy = ev.clientY - y0; r.style.transform = 'translateY(' + dy + 'px) scale(1.02)'; to = Math.max(0, Math.min(rs.length - 1, from + Math.round(dy / hh)));
          rs.forEach((x, k) => { if (x === r) return; x.style.transform = from < to && k > from && k <= to ? 'translateY(' + -hh + 'px)' : from > to && k >= to && k < from ? 'translateY(' + hh + 'px)' : ''; });
        };
        const up2 = () => {
          g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up2); g.removeEventListener('pointercancel', up2);
          r.classList.remove('drag'); rs.forEach(x => { x.style.transform = ''; x.style.transition = 'none'; });
          if (to !== from){ const a = qi + 1 + from, b = qi + 1 + to; const [m] = queue.splice(a, 1); queue.splice(b, 0, m); plan = []; syncNativeQueue(); rs.splice(from, 1); rs.splice(to, 0, r); rs.forEach(x => box.appendChild(x)); buzz(10); }
          void box.offsetWidth; rs.forEach(x => { x.style.transition = ''; });
        };
        g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up2); g.addEventListener('pointercancel', up2);
      });
      rs.push(r); box.appendChild(r);
    });
  });
}
$('#f-q').onclick = queueSheet;

// ---- speed / pitch / sleep ----
const sleep = { t: null, end: false, until: 0, tick: null };
function sleepLabel(){
  if (sleep.end) return 'After this song';
  if (sleep.until){ const s = Math.max(0, Math.round((sleep.until - Date.now()) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' left'; }
  return '';
}
function sleepPaint(){
  const l = sleepLabel(), c = $('#f-sleep'); c.hidden = !l; c.innerHTML = l ? IC('moon') + '<span>' + l + '</span>' : '';
  $('#f-sleepbtn').classList.toggle('on', !!l);
  const st = $('#sl-status'); if (st) st.textContent = l || 'Off';
}
function sleepOff(){ clearTimeout(sleep.fadeT); if (sleep.fadeI){ clearInterval(sleep.fadeI); sleep.fadeI = null; audio.volume = targetVol(); } clearTimeout(sleep.t); clearInterval(sleep.tick); sleep.t = sleep.tick = null; sleep.end = false; sleep.until = 0; sleepPaint(); syncNativeQueue(); }
function sleepSet(min){
  sleepOff(); if (!min) return;
  if (min === 'end'){ sleep.end = true; sleepPaint(); syncNativeQueue(); return; }
  sleep.until = Date.now() + min * 60000;
  sleep.fadeT = setTimeout(() => { const t0 = Date.now(); sleep.fadeI = setInterval(() => { const tv = targetVol(); audio.volume = Math.max(0.03 * tv, tv * (1 - 0.97 * Math.min(1, (Date.now() - t0) / 30000))); }, 400); }, Math.max(0, min * 60000 - 30000));   // last 30 s: volume slides down
  sleep.t = setTimeout(() => { clearInterval(sleep.fadeI); sleep.fadeI = null; rawPause(); audio.volume = targetVol(); sleepOff(); toast('Sleep timer: paused'); }, min * 60000);
  sleep.tick = setInterval(sleepPaint, 1000); sleepPaint();
}

// Speed and pitch. Sync ON (default): a change to one is mirrored on the other (record-player style). Sync OFF: they move on their own (installed app).
const clampR = r => Math.min(3, Math.max(0.5, Math.round(r * 1000) / 1000));
const tsyncOn = () => { try { return localStorage.getItem('collied_tsync') !== 'off'; } catch (e) { return true; } };
function applySpeed(){
  const p = prefs.pitch || prefs.speed;
  audio.defaultPlaybackRate = prefs.speed; audio.playbackRate = prefs.speed;
  if (audio.isNative) audio.pitchRatio = p;
  else { const keepP = Math.abs(p - 1) < 0.01 && prefs.speed !== 1; try { audio.preservesPitch = keepP; audio.webkitPreservesPitch = keepP; audio.mozPreservesPitch = keepP; } catch (e) {} }   // browser: pitch can follow the speed or stay at 1x
  $('#f-tune').classList.toggle('on', prefs.speed !== 1 || Math.abs(p - 1) > 0.0004);
}
function saveTune(){
  const t = queue[qi]; if (!t) return;
  if (prefs.speed === 1) delete rates[t.id]; else rates[t.id] = prefs.speed;   // every song remembers its own speed and pitch
  if (Math.abs(prefs.pitch - prefs.speed) < 0.0004) delete pitches[t.id]; else pitches[t.id] = prefs.pitch;
  saveRates(); kvSet('pitches', pitches).catch(() => {});
}
function moveTune(which, v){
  const nv = clampR(v), pk = which === 's' ? 'speed' : 'pitch', ok = which === 's' ? 'pitch' : 'speed';
  const d = nv - (prefs[pk] || prefs.speed); prefs[pk] = nv;
  if (tsyncOn()) prefs[ok] = clampR((prefs[ok] || prefs.speed) + d);   // the other one moves by the same amount
  saveTune(); applySpeed();
}
['loadstart', 'loadedmetadata', 'play'].forEach(ev => audio.addEventListener(ev, applySpeed));
const fmtSp = v => { const r = Math.round(v * 1000) / 1000; return (Math.abs(r * 100 - Math.round(r * 100)) < 1e-6 ? r.toFixed(2) : r.toFixed(3)) + 'x'; };
const fmtSt = v => { const st = 12 * Math.log2(v); return (st > 0.05 ? '+' : '') + (Math.abs(st) < 0.05 ? '0' : st.toFixed(1)) + ' semitones'; };
function tuneSheet(){
  sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Speed & pitch' }));
    const native = !!audio.isNative, PRE = [0.5, 1, 1.5, 2, 3], FINE = 0.01, BTN = 0.05, r3 = x => Math.round(x * 1000) / 1000;
    const card = (k, name, ico, chips) =>
      '<div class="tcard tn-card" data-k="' + k + '"><div class="trow"><span class="tl">' + IC(ico) + name + (k === 'p' ? '<small class="tn-st"></small>' : '') + '</span><button type="button" class="tv" aria-label="Reset to 1.00x"></button></div>' +
      '<div class="tn-row"><button type="button" class="tn-step tn-m" aria-label="Slower">' + IC('minus') + '</button>' +
      '<input type="range" class="tn-range" min="0.5" max="3" step="' + FINE + '" aria-label="' + name + '">' +
      '<button type="button" class="tn-step tn-p" aria-label="Faster">' + IC('plus') + '</button></div>' +
      (chips ? '<div class="tn-chips"></div>' : '') + '</div>';
    const wrap = document.createElement('div'); wrap.className = 'tn-wrap';
    wrap.innerHTML =
      '<label class="sw tn-sync"><span><b>Sync speed &amp; pitch</b><small>Both move together</small></span><input type="checkbox" id="tn-sync"></label>' +
      card('s', 'Speed', 'gauge', true) + card('p', 'Pitch', 'wave', false) + '<p class="note tn-note"></p>';
    box.appendChild(wrap);
    const q = s => wrap.querySelector(s), S = k => wrap.querySelector('.tn-card[data-k=' + k + ']'), val = k => k === 's' ? prefs.speed : (prefs.pitch || prefs.speed);
    function paint(bump){
      ['s', 'p'].forEach(k => {
        const e = S(k), v = val(k), tv = e.querySelector('.tv'), rg = e.querySelector('.tn-range');
        tv.textContent = fmtSp(v); rg.value = v;
        rg.style.setProperty('--p', ((v - 0.5) / 2.5 * 100).toFixed(2) + '%');
        if (k === 'p') e.querySelector('.tn-st').textContent = ' · ' + fmtSt(v);
        if (k === 's') e.querySelectorAll('.tn-chips button').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.v - v) < 0.01));
        if (bump === k){ tv.classList.remove('bump'); void tv.offsetWidth; tv.classList.add('bump'); }
      });
      q('.tn-note').textContent = native ? 'Slider 0.01x, +/- buttons 0.05x. Tap the number to reset to 1.00x. Saved per song.' : 'Slider 0.01x, +/- buttons 0.05x. Tap the number to reset to 1.00x. Separate pitch works in the installed app.';
    }
    const holdStep = (btn, fn) => {
      let t1 = 0, t2 = 0, used = false;
      const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; };
      btn.addEventListener('pointerdown', e => {
        if (e.isPrimary === false) return;
        e.preventDefault(); used = true; fn(); buzz(6);
        stop(); t1 = setTimeout(() => { t2 = setInterval(fn, 150); }, 400);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, stop));
      btn.addEventListener('click', e => { if (used){ used = false; return; } fn(); });
    };
    ['s', 'p'].forEach(k => {
      const e = S(k), set = v => { moveTune(k, v); paint(k); };
      e.querySelector('.tn-range').oninput = ev => set(r3(+ev.target.value));
      holdStep(e.querySelector('.tn-m'), () => set(r3(val(k) - BTN)));
      holdStep(e.querySelector('.tn-p'), () => set(r3(val(k) + BTN)));
      e.querySelector('.tv').onclick = () => {
        const before = val(k);
        if (tsyncOn()){ prefs.speed = 1; prefs.pitch = 1; saveTune(); applySpeed(); paint(k); }
        else set(1);
        if (Math.abs(before - 1) > 0.0005){ buzz(8); toast('Back to 1.00x'); }
      };
      if (k === 's'){
        const ch = e.querySelector('.tn-chips');
        PRE.forEach(v => {
          const b = document.createElement('button'); b.textContent = v + 'x'; b.dataset.v = v;
          b.onclick = () => { if (v === 1 && tsyncOn()){ prefs.speed = 1; prefs.pitch = 1; saveTune(); applySpeed(); paint('s'); } else set(v); buzz(8); };
          ch.appendChild(b);
        });
      }
    });
    const sw = q('#tn-sync'); sw.checked = tsyncOn();
    sw.onchange = () => { try { localStorage.setItem('collied_tsync', sw.checked ? 'on' : 'off'); } catch (e) {} toast(sw.checked ? 'Sync on: both move together' : 'Sync off: speed and pitch move on their own'); };
    paint();
  });
}
function sleepSheet(){
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Sleep timer' }));
    const card = document.createElement('div'); card.className = 'tcard';
    card.innerHTML =
      '<div class="trow"><span class="tl">' + IC('moon') + 'Playback stops in</span><b class="tv" id="sl-status"></b></div>' +
      '<div class="pre" id="sl-pre"></div>' +
      '<div class="pre"><button id="sl-end">After this song</button><button id="sl-off">Turn off</button></div>' +
      '<div class="slcustom"><input id="sl-min" type="number" inputmode="numeric" min="1" max="600" placeholder="Minutes"><button class="btn pri" id="sl-go">Start</button></div>';
    box.appendChild(card);
    const q = s => card.querySelector(s);
    [5, 10, 15, 30, 45, 60, 90].forEach(m => { const b = document.createElement('button'); b.textContent = m + ' min'; b.onclick = () => { sleepSet(m); toast('Sleep in ' + m + ' min'); close(); }; q('#sl-pre').appendChild(b); });
    q('#sl-end').onclick = () => { sleepSet('end'); toast('Sleep after this song'); close(); };
    q('#sl-off').onclick = () => { sleepOff(); toast('Sleep timer off'); close(); };
    q('#sl-go').onclick = () => { const m = Math.round(+q('#sl-min').value); if (!(m >= 1 && m <= 600)){ toast('Enter 1 to 600 minutes'); return; } sleepSet(m); toast('Sleep in ' + m + ' min'); close(); };
    sleepPaint();
  });
}
$('#f-tune').onclick = tuneSheet; $('#f-sleepbtn').onclick = sleepSheet; $('#f-sleep').onclick = sleepSheet;

// ---- Song info (everything the app knows about this song)
async function infoSheet(t){
  if (!t) return;
  const H = histData(), id = x => String(x) === String(t.sid) || String(x) === String(t.id);
  const es = H.all.filter(e => id(e.songId)), ms = t.dur ? t.dur * 1000 : 0;
  let tot = 0, fin = 0; es.forEach(e => { const l = lisMs(e); tot += l; if (ms && l >= ms * 0.9) fin++; });   // lisMs: the one time formula used by Stats, Daily and Song info
  const c = compute('all'), plays = Math.max(es.length, c.counts[t.sid] || 0);
  const first = es.length ? Math.min(...es.map(e => e.startTimestamp || Infinity)) : 0, last = es.length ? Math.max(...es.map(e => e.endTimestamp || e.startTimestamp || 0)) : 0;
  const day = []; for (let i = 6; i >= 0; i--){ const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); const a = d.getTime(); day.push(es.filter(e => (e.startTimestamp || 0) >= a && (e.startTimestamp || 0) < a + 864e5).length); }
  const mx = Math.max(1, ...day), dt = ts => ts ? new Date(ts).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + new Date(ts).toLocaleTimeString(LOC(), { hour: 'numeric', minute: '2-digit' }) : 'Never';
  const hm = ms2 => { const m = Math.round(ms2 / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
  const f = await trGet(t.id).catch(() => null), lyrRow = await kvGet('lyr:' + t.id).catch(() => null);
  const ext = ((t.name || '').match(/\.([a-z0-9]+)$/i) || [])[1], size = f && f.blob ? f.blob.size : (f && f.size) || 0, ab = loops[t.id], where = f && f.blob ? 'Inside Collied' : (f && f.uri ? 'Original file (not copied)' : 'Unknown');
  sheet(box => {
    const hd = document.createElement('div'); hd.className = 'ihd'; hd.innerHTML = '<div class="art"></div><div><b></b><span></span></div>'; setArt($('.art', hd), t); $('b', hd).textContent = t.title; $('span', hd).textContent = t.artist + (t.album ? ' · ' + t.album : ''); box.appendChild(hd);
    const k = (b, s, w) => '<div class="ik' + (w ? ' w' : '') + '"><b>' + b + '</b><span>' + s + '</span></div>';
    const d = document.createElement('div');
    d.innerHTML = '<div class="ikg">' + k(plays, 'Plays') + k(es.length ? hm(tot) : '0 min', 'Time listened') + k(es.length ? fmt(tot / es.length / 1000) : '-', 'Average per play') + k(es.length && ms ? Math.round(fin / es.length * 100) + '%' : '-', 'Played to the end') +
      '<div class="ik w"><span>Plays, last 7 days</span><div class="ibars">' + day.map(v => '<i style="height:' + Math.max(6, Math.round(v / mx * 100)) + '%"></i>').join('') + '</div></div></div>';
    box.appendChild(d);
    const sec = (title, rows) => { const h = document.createElement('div'); h.className = 'isec'; h.textContent = title; box.appendChild(h); rows.forEach(r => { const e = document.createElement('div'); e.className = 'ikv'; e.innerHTML = '<span></span><span></span>'; e.children[0].textContent = r[0]; e.children[1].textContent = r[1]; box.appendChild(e); }); };
    sec('History', [['First played', dt(first)], ['Last played', dt(last)]]);
    sec('Your settings for this song', [['Speed', rateOf(t).toFixed(2) + 'x'], ['Start point', starts[t.id] > 0 ? fmt(starts[t.id]) : 'Beginning'], ['Saved A-B loop', ab && ab.b != null ? fmt(ab.a) + ' - ' + fmt(ab.b) : 'None'], ['Synced lyrics', lyrRow ? 'Saved' : 'Not saved yet']]);
    sec('File', [['Stored', where], ['Format', ext ? ext.toUpperCase() : 'Unknown'], ['Size', size ? (size / 1048576).toFixed(1) + ' MB' : 'Unknown'], ['Length', t.dur ? fmt(t.dur) : 'Unknown'], ['Bitrate (estimated)', size && t.dur ? Math.round(size * 8 / t.dur / 1000) + ' kbps' : 'Unknown']]);
    const n = document.createElement('div'); n.className = 'note'; n.textContent = (plays > es.length ? 'Plays counts every play, but time and average use only the ' + es.length + ' plays that have a history entry. ' : '') + 'Plays and time come from your history (Rhythm backup plus what Collied logged), so they can differ a little from what you actually listened to.'; box.appendChild(n);
  });
}
$('#f-more').onclick = () => sheet(box => {
  const t = queue[qi]; box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'More' }));
  if (!t){ box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Play a song first.' })); return; }
  opt(box, 'Song info', () => setTimeout(() => infoSheet(t), 260), true, { icon: 'info' });
  opt(box, 'Queue', () => queueSheet(), true, { icon: 'queue' });
  opt(box, 'Sleep timer', () => sleepSheet(), true, { icon: 'moon' });
  opt(box, isFav(t) ? 'Remove from liked' : 'Like this song', () => toggleFav(t), true, { icon: 'heart' });
  opt(box, 'Set cover from a photo…', () => pickCover(t), true, { icon: 'image' });
  opt(box, 'Find cover online', () => onlineCover(t, true), true, { icon: 'search' });
  opt(box, 'Search lyrics manually…', () => lyricSearch(t), true, { icon: 'lyrics' });
  opt(box, 'Edit lyrics…', () => setTimeout(() => window.__ledOpen && window.__ledOpen(t), 260), true, { icon: 'lyrics' });
  opt(box, 'Remix with another song…', () => setTimeout(() => window.__rmxOpen && window.__rmxOpen(t), 260), true, { icon: 'shuffle' });
  opt(box, 'Loop a part (A-B)…', () => setTimeout(loopSheet, 260), true, { icon: 'repeat' });
  const sp = starts[t.id];
  opt(box, sp > 0 ? 'Start point: ' + fmt(sp) + ' (tap to clear)' : 'Start this song from here (' + fmt(audio.currentTime) + ')', async () => { if (sp > 0){ delete starts[t.id]; toast('Start point cleared'); } else { starts[t.id] = Math.round(audio.currentTime * 10) / 10; toast('Will start at ' + fmt(starts[t.id])); } await kvSet('starts', starts).catch(() => {}); }, true, { icon: 'play' });
});
function abPaint(){ $('#f-more').classList.toggle('on', !!(ab && ab.b != null)); }
function loopSheet(){
  sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Loop a part' }));
    const card = document.createElement('div'); card.className = 'tcard';
    card.innerHTML = '<div class="trow"><span class="tl">' + IC('repeat') + 'A to B</span><b class="tv" id="ab-v"></b></div><p class="note">Play to the start of your favourite part, tap Set A. At the end of it, tap Set B. That part then repeats until you clear it or change the song.</p><div class="pre"><button id="ab-a">Set A here</button><button id="ab-b">Set B here</button></div><button class="btn" id="ab-c">Clear loop</button>';
    box.appendChild(card); const q = x => card.querySelector(x);
    const paint = () => { q('#ab-v').textContent = ab ? fmt(ab.a) + ' - ' + (ab.b != null ? fmt(ab.b) : '?') : 'Off'; abPaint(); };
    q('#ab-a').onclick = () => { ab = { a: audio.currentTime, b: null }; const l0 = queue[qi]; if (l0){ loops[l0.id] = { a: ab.a, b: null }; kvSet('loops', loops).catch(() => {}); } paint(); toast('A set'); };
    q('#ab-b').onclick = () => { if (!ab){ toast('Set A first'); return; } if (audio.currentTime < ab.a + 0.5){ toast('B must be after A'); return; } ab.b = audio.currentTime; const lt = queue[qi]; if (lt){ loops[lt.id] = { a: ab.a, b: ab.b }; kvSet('loops', loops).catch(() => {}); } paint(); toast('Looping (saved for this song)'); startAB(); };
    q('#ab-c').onclick = () => { ab = null; const lt = queue[qi]; if (lt && loops[lt.id]){ delete loops[lt.id]; kvSet('loops', loops).catch(() => {}); } paint(); toast('Loop cleared'); };
    const lt = queue[qi], sv = lt && loops[lt.id];
    if (sv){
      const row = document.createElement('div'); row.className = 'trow'; row.style.marginTop = '14px';
      row.innerHTML = '<span class="tl">Last A-B: ' + fmt(sv.a) + (sv.b != null ? ' - ' + fmt(sv.b) : ' (A only)') + '</span>';
      const pb = document.createElement('button'); pb.className = 'btn pri'; pb.style.margin = '0'; pb.textContent = 'Play it';
      pb.onclick = () => { ab = { a: sv.a, b: sv.b == null ? null : sv.b }; audio.currentTime = sv.a; if (audio.paused) audio.play(); paint(); startAB(); toast('Playing saved A-B'); };
      row.appendChild(pb); card.appendChild(row);
    }
    paint();
  });
}
// the loop is checked every animation frame (accurate), with timeupdate as a fallback when the screen is off
let abRaf = 0;
function abCheck(){ if (ab && ab.b != null && ab.b > ab.a + 0.05 && audio.currentTime >= ab.b - 0.02) audio.currentTime = ab.a; }
function startAB(){ if (abRaf) return; const f = () => { abRaf = 0; if (!ab || ab.b == null || audio.paused) return; abCheck(); abRaf = requestAnimationFrame(f); }; abRaf = requestAnimationFrame(f); }
audio.addEventListener('playing', startAB); audio.addEventListener('timeupdate', abCheck);

// ================= favourites & playlists =================
const isPlainObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const cleanPls = arr => (Array.isArray(arr) ? arr : []).filter(p => isPlainObj(p) && typeof p.id === 'string' && p.id && typeof p.name === 'string').map(p => ({ id: p.id, name: p.name.slice(0, 60) || 'Playlist', sids: Array.isArray(p.sids) ? p.sids.filter(x => typeof x === 'string' && x) : [], src: p.src === 'rhythm' ? 'rhythm' : 'collied' }));
function ensureSid(t){ if (!t) return ''; if (!t.sid){ t.sid = 'L' + t.id; trPatch(t.id, { sid: t.sid }).catch(() => {}); } return String(t.sid); }
const isFav = t => !!(t && t.sid && favs.includes(t.sid));
async function toggleFav(t){ const sid = ensureSid(t); if (!sid) return; favs = favs.includes(sid) ? favs.filter(x => x !== sid) : favs.concat(sid); try { await kvSet('favs', favs); } catch (e) { toast('Could not save favourite'); } paintFav(); if (view.k === 'favs') renderList(); }
function paintFav(){ const t = queue[qi]; const b = $('#f-fav'); const on = !!t && isFav(t); b.classList.toggle('on', on); }
$('#f-fav').onclick = () => { const t = queue[qi]; if (t) toggleFav(t); };
const savePls = () => kvSet('pls', pls);
async function newPlaylist(then){
  const n = await asyncPrompt('New playlist', '', 'Playlist name');
  if (n === null) return;
  const name = String(n).trim().slice(0, 60);
  if (!name){ toast('Enter a playlist name'); return; }
  const p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, sids: [], src: 'collied' };
  pls.push(p);
  try { await savePls(); } catch (e) { pls = pls.filter(x => x !== p); toast('Could not save playlist'); return; }
  if (then) await then(p);
  else toast('Created "' + p.name + '"');
  renderList();
}
function addToPlaylist(t){
  const sid = ensureSid(t);
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Add to playlist' }));
    opt(box, 'New playlist', () => newPlaylist(async p => { if (sid && !p.sids.includes(sid)) p.sids.push(sid); await savePls(); toast('Added to ' + p.name); }), true, { icon: 'plus' });
    pls.forEach(p => {
      if (!Array.isArray(p.sids)) p.sids = [];
      opt(box, p.name, async () => { if (p.sids.includes(sid)) { toast('Already there'); return; } p.sids.push(sid); try { await savePls(); toast('Added to ' + p.name); renderList(); } catch (e) { toast('Could not save playlist'); } }, true, { icon: 'queue', sel: p.sids.includes(sid) });
    });
  });
}

// ================= covers =================
function refreshArt(t){
  const r = document.querySelector('#list .row[data-id="' + t.id + '"] .art'); if (r) setArt(r, t);
  if (queue[qi] && queue[qi].id === t.id){ paintNow(); setSession(t); }
}
function pickCover(t){
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; const art = await shrinkCover(f, 420); if (!art){ toast('Could not read that image'); return; } t.art = art; await trPatch(t.id, { art }); renderList(); if (queue[qi] && queue[qi].id === t.id){ paintNow(); setSession(t); } toast('Cover saved'); };
  i.click();
}
// returns 1 = found, 0 = nothing found, -1 = network / service error
async function onlineCover(t, loud){
  try {
    const q = encodeURIComponent((t.artist === 'Unknown artist' ? '' : t.artist + ' ') + t.title);
    const rr = await netJson('https://itunes.apple.com/search?media=music&entity=song&limit=3&term=' + q); if (rr.status >= 400 || !rr.json) throw new Error('http ' + rr.status); const j = rr.json;
    const hit = (j.results || []).find(x => x.artworkUrl100); if (!hit){ if (loud) toast('No cover found'); return 0; }
    const url = hit.artworkUrl100.replace('100x100bb', '600x600bb');
    const art = await shrinkCover(await netBlob(url), 420);
    if (!art){ if (loud) toast('Could not download the cover'); return 0; }
    t.art = art; await trPatch(t.id, { art }); refreshArt(t); if (loud) toast('Cover found'); return 1;
  } catch (e) { if (loud) toast('Cover search needs internet'); return -1; }
}

// ================= network (native app uses Android's own HTTP, so CORS can never block covers or lyrics) =================
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
let HTTP = null; try { if (NATIVE) HTTP = (Capacitor.Plugins && Capacitor.Plugins.CapacitorHttp) || (Capacitor.registerPlugin ? Capacitor.registerPlugin('CapacitorHttp') : null); } catch (e) { HTTP = null; }
const onlineOK = () => { try { return localStorage.getItem('collied_online') !== 'off'; } catch (e) { return true; } };   // Settings > Advanced > Privacy
const offErr = () => new Error('Online features are switched off');
async function netJson(url){
  if (!onlineOK()) throw offErr();
  if (HTTP){ try { const r = await HTTP.request({ url, method: 'GET', responseType: 'json', headers: { Accept: 'application/json' } }); let d = r.data; if (typeof d === 'string'){ try { d = JSON.parse(d); } catch (e) {} } return { status: r.status, json: d }; } catch (e) {} }
  const r = await fetch(url); let j = null; try { j = await r.json(); } catch (e) {} return { status: r.status, json: j };
}
async function netBlob(url){
  if (!onlineOK()) throw offErr();
  if (HTTP){ try { const r = await HTTP.request({ url, method: 'GET', responseType: 'blob' }); if (r.status < 400 && r.data){ const bin = atob(r.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const h = r.headers || {}; return new Blob([u], { type: h['Content-Type'] || h['content-type'] || 'image/jpeg' }); } } catch (e) {} }
  const r = await fetch(url); if (!r.ok) throw new Error('img'); return r.blob();
}

// ================= lyrics (lrclib) =================
const LR = 'https://lrclib.net/api/';
let lyr = null, lyrIdx = -1, lyrShown = false, lyrScrollHold = 0;
function parseLrc(s){
  const out = [];
  String(s || '').split(/\r?\n/).forEach(line => {
    const tags = [...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)]; if (!tags.length) return;
    const text = line.replace(/\[[^\]]*\]/g, '').trim();
    tags.forEach(m => out.push({ t: (+m[1]) * 60 + parseFloat(m[2].replace(':', '.')), text }));
  });
  return out.sort((a, b) => a.t - b.t);
}
const cleanTitle = s => String(s || '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\b(feat|ft)\.?\s.*$/i, '').replace(/\b(slowed|reverb|sped up|remastered|official|lyrics|audio|video)\b/gi, ' ').replace(/\s+/g, ' ').trim();
async function lrGet(url){ const r = await netJson(url); if (r.status === 404) return null; if (r.status >= 400 || r.json == null) throw new Error('http ' + r.status); return r.json; }
async function lrFind(t){
  const art = t.artist === 'Unknown artist' ? '' : t.artist, dur = Math.round(t.dur || 0);
  const tries = [];
  [t.title, cleanTitle(t.title)].forEach((nm, i) => { if (!nm || (i && nm === t.title)) return; tries.push(LR + 'get?track_name=' + encodeURIComponent(nm) + '&artist_name=' + encodeURIComponent(art) + (t.album ? '&album_name=' + encodeURIComponent(t.album) : '') + (dur ? '&duration=' + dur : '')); });
  for (const u of tries){ const j = await lrGet(u); if (j && (j.syncedLyrics || j.plainLyrics || j.instrumental)) return j; }
  const qs = (cleanTitle(t.title) + ' ' + art).trim();
  const arr = await lrGet(LR + 'search?q=' + encodeURIComponent(qs));
  if (arr && arr.length){
    const sc = x => (x.syncedLyrics ? 100 : 0) - (dur && x.duration ? Math.min(60, Math.abs(x.duration - dur)) : 0) + (norm(x.trackName) === norm(cleanTitle(t.title)) ? 30 : 0);
    const best = arr.slice().sort((a, b) => sc(b) - sc(a))[0]; if (best && (best.syncedLyrics || best.plainLyrics)) return best;
  }
  return null;
}
const lyrStore = (j, src) => ({ at: Date.now(), synced: j && j.syncedLyrics || '', plain: j && j.plainLyrics || '', inst: !!(j && j.instrumental), name: j ? (j.trackName + ' - ' + j.artistName) : '', off: 0, src: src || 'lrclib' });
function textLyr(text, t, src){ const s = String(text || '').trim(), sync = /\[\d+:\d+(?:[.:]\d+)?\]/.test(s); return lyrStore({ syncedLyrics: sync ? s : '', plainLyrics: sync ? '' : s, trackName: t.title, artistName: src === 'lrc' ? 'lrc file' : 'song file' }, src || 'file'); }
function lyrReady(t){ if (lyrShown && queue[qi] && queue[qi].id === t.id) loadLyrics(false); }
async function loadLyrics(force){
  const t = queue[qi]; lyr = null; lyrIdx = -1; if (!t){ return; }
  let c = await kvGet('lyr:' + t.id);
  if (c && !force && (c.synced || c.plain || c.inst || Date.now() - c.at < 7 * 864e5)){ lyr = prep(c, t); drawLyrics(); return; }
  if (!lyrShown && !force) { lyr = null; return; }   // fetch only when the lyrics view is open
  lyr = { loading: true, id: t.id }; drawLyrics();
  try { const j = await lrFind(t); c = lyrStore(j); await kvSet('lyr:' + t.id, c); if (queue[qi] && queue[qi].id === t.id){ lyr = prep(c, t); drawLyrics(); } }
  catch (e) { console.warn('lyrics', e); if (queue[qi] && queue[qi].id === t.id){ lyr = { err: 1, id: t.id }; drawLyrics(); } }
}
function prep(c, t){ return { id: t.id, c, lines: c.synced ? parseLrc(c.synced) : [] }; }
function drawLyrics(){
  const el = $('#lyr'); el.innerHTML = ''; el.classList.remove('plain'); lyrIdx = -1;
  const st = (m) => { const d = document.createElement('div'); d.className = 'st' + (/^(Loading|Searching)/.test(m) ? ' skel' : ''); d.textContent = m; el.appendChild(d); };
  if (!lyr) { st('Loading…'); return; }
  if (lyr.loading) { st('Searching lrclib…'); return; }
  if (lyr.err) { st('Could not reach lrclib.\nCheck your internet and tap Lyrics again.'); return; }
  const c = lyr.c;
  if (c.inst) { st('Instrumental'); return; }
  if (lyr.lines.length){
    lyr.lines.forEach((l, i) => { const p = document.createElement('p'); if (l.text) p.textContent = l.text; else { p.innerHTML = IC('music'); p.className = 'gap'; } p.onclick = () => { if (Number.isFinite(l.t)) audio.currentTime = Math.max(0, l.t - (c.off || 0)); }; el.appendChild(p); });
    const adj = document.createElement('div'); adj.className = 'st'; adj.innerHTML = '<button class="btn lo-m">−0.5 s</button><button class="btn lo-p">+0.5 s</button><button class="btn lo-r">Re-fetch</button>';
    el.appendChild(adj);
    $('.lo-m', el).onclick = () => shiftLyr(-0.5); $('.lo-p', el).onclick = () => shiftLyr(0.5); $('.lo-r', el).onclick = () => { if (lyr && lyr.c && lyr.c.src === 'edit' && !confirm('Replace your edited lyrics with the online ones?')) return; loadLyrics(true); };
    lyrTick(true); return;
  }
  if (c.plain){ el.classList.add('plain'); c.plain.split(/\r?\n/).forEach(l => { const p = document.createElement('p'); p.textContent = l || ' '; el.appendChild(p); }); return; }
  st('No lyrics found for this song.\nUse More, then "Search lyrics manually…"');
}
async function shiftLyr(d){ if (!lyr || !lyr.c) return; lyr.c.off = Math.round(((lyr.c.off || 0) + d) * 10) / 10; await kvSet('lyr:' + lyr.id, lyr.c); toast('Lyrics offset ' + lyr.c.off + ' s'); lyrTick(true); }
function lyrTick(force){
  if (!lyrShown || !lyr || !lyr.lines || !lyr.lines.length) return;
  const tm = audio.currentTime + (lyr.c.off || 0) + 0.15; let i = -1;
  for (let k = 0; k < lyr.lines.length; k++){ if (lyr.lines[k].t <= tm) i = k; else break; }
  if (i === lyrIdx && !force) return; lyrIdx = i;
  const ps = $('#lyr').querySelectorAll('p');
  ps.forEach((p, k) => {
    const dist = i >= 0 ? Math.abs(k - i) : 9;
    p.classList.toggle('on', k === i);
    p.classList.toggle('past', k < i);
    p.classList.toggle('d1', dist === 1);
    p.classList.toggle('d2', dist === 2);
    p.classList.toggle('d3', dist >= 3);
  });
  if (i >= 0 && ps[i] && Date.now() - lyrScrollHold > 3000){ const box = $('#lyr'); box.scrollTo({ top: ps[i].offsetTop - box.clientHeight / 2 + ps[i].clientHeight / 2, behavior: document.documentElement.classList.contains('noanim') ? 'auto' : 'smooth' }); }
}
$('#lyr').addEventListener('touchstart', () => { lyrScrollHold = Date.now(); }, { passive: true });
$('#lyr').addEventListener('wheel', () => { lyrScrollHold = Date.now(); }, { passive: true });
function lyricSearch(t){
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Search lyrics' }));
    const i = document.createElement('input'); i.type = 'text'; i.value = cleanTitle(t.title) + (t.artist === 'Unknown artist' ? '' : ' ' + t.artist); box.appendChild(i);
    const go = document.createElement('button'); go.className = 'btn pri'; go.textContent = 'Search'; box.appendChild(go);
    const res = document.createElement('div'); box.appendChild(res);
    go.onclick = async () => {
      res.innerHTML = '<div class="note">Searching…</div>';
      try {
        const arr = await lrGet(LR + 'search?q=' + encodeURIComponent(i.value)); res.innerHTML = '';
        if (!arr || !arr.length){ res.innerHTML = '<div class="note">Nothing found.</div>'; return; }
        arr.slice(0, 12).forEach(x => { const b = document.createElement('button'); b.className = 'opt'; b.textContent = x.trackName + ' — ' + x.artistName + ' · ' + fmt(x.duration) + (x.syncedLyrics ? ' · synced' : x.plainLyrics ? ' · text only' : ''); b.onclick = async () => { try { await kvSet('lyr:' + t.id, lyrStore(x)); } catch (e) { toast('Could not save lyrics'); return; } close(); setTimeout(() => { if (queue[qi] && queue[qi].id === t.id){ loadLyrics(false); if (!lyrShown) $('#f-lyr').click(); } toast('Lyrics saved'); }, noAnim() ? 60 : 300); }; res.appendChild(b); });
      } catch (e) { res.innerHTML = '<div class="note">Could not reach lrclib. Check your internet.</div>'; }
    };
  });
}
// ================= auto covers & lyrics (local first, then online) =================
let autoBusy = false, autoStop = false;
const WEEK = 7 * 864e5, nap = ms => new Promise(r => setTimeout(r, ms));
const hasLy = c => !!(c && (c.synced || c.plain || c.inst));
async function autoFill(manual){
  if (autoBusy){ if (manual){ autoStop = true; $('#lyrinfo').textContent = 'Stopping…'; } return; }
  autoBusy = true; autoStop = false;
  const btn = $('#getall'), pg = $('#lyrinfo'), say = m => { pg.textContent = m; };
  btn.textContent = 'Stop';
  let cLoc = 0, lLoc = 0, cNet = 0, lNet = 0, stopped = '';
  try {
    // 1) on this phone: cover + lyrics stored inside each song file (once per song). Saved lyrics are read from the phone when needed.
    const scan = tracks.filter(t => auto.scan[t.id] !== 2);
    for (let i = 0; i < scan.length && !autoStop; i++){
      const t = scan[i]; say('Checking song files: ' + (i + 1) + ' / ' + scan.length);
      const rec = await trGet(t.id), bl = rec && (rec.blob || await trBlob(t).catch(() => null));
      if (bl){
        const m = await readMeta(bl);
        if (!t.art && m.pic){ const a = await shrinkCover(m.pic, 420); if (a){ t.art = a; await trPatch(t.id, { art: a }); cLoc++; refreshArt(t); } }
        if (m.lyrics && !hasLy(await kvGet('lyr:' + t.id))){ await kvSet('lyr:' + t.id, textLyr(m.lyrics, t)); lLoc++; lyrReady(t); }
      }
      auto.scan[t.id] = 2; if (i % 10 === 9) await saveAuto();
      if (i % 4 === 3) await nap(15);
    }
    await saveAuto();
    // 2) online, only for what is still missing
    if (!autoStop){
      if (!onlineOK()) stopped = 'Online features are off.';
      else if (!navigator.onLine) stopped = 'Offline: online lookup skipped.';
      else {
        const now = Date.now(), todo = [];
        for (const t of tracks){
          const c = await kvGet('lyr:' + t.id);
          const needC = !t.art && (manual || !auto.art[t.id] || now - auto.art[t.id] > WEEK);
          const needL = !hasLy(c) && (manual || !c || now - c.at > WEEK);
          if (needC || needL) todo.push({ t, needC, needL });
        }
        let errs = 0;
        for (let i = 0; i < todo.length && !autoStop; i++){
          const { t, needC, needL } = todo[i]; say('Looking online: ' + (i + 1) + ' / ' + todo.length + ' (' + cNet + ' covers, ' + lNet + ' lyrics found)');
          if (needC){
            const r = await onlineCover(t, false);
            if (r === 1){ cNet++; errs = 0; } else if (r === 0){ auto.art[t.id] = Date.now(); errs = 0; } else if (++errs > 3){ stopped = 'Stopped: no internet connection.'; break; }
            await nap(3000);   // iTunes allows about 20 searches a minute
          }
          if (needL && !autoStop){
            try { const j = await lrFind(t); await kvSet('lyr:' + t.id, lyrStore(j)); if (j && (j.syncedLyrics || j.plainLyrics)){ lNet++; lyrReady(t); } errs = 0; }
            catch (e) { if (++errs > 3){ stopped = 'Stopped: lrclib is not reachable.'; break; } }
            await nap(400);
          }
        }
        await saveAuto();
      }
    }
    const miss = tracks.filter(t => !t.art).length;
    say((autoStop ? 'Stopped. ' : stopped ? stopped + ' ' : 'Done. ') + 'Covers: ' + cLoc + ' from song files, ' + cNet + ' online. Lyrics: ' + lLoc + ' from song files, ' + lNet + ' online.' + (miss ? ' ' + miss + ' songs still have no cover.' : ''));
    if (manual) toast(autoStop ? 'Stopped' : 'Covers & lyrics updated');
  } catch (e) { console.warn('autoFill', e); say('Something went wrong: ' + e.message); }
  finally { autoBusy = false; autoStop = false; btn.textContent = 'Find covers & lyrics now'; }
}
$('#getall').onclick = () => autoFill(true);
$('#lrcfiles').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  let ok = 0, miss = 0;
  for (const f of files){
    try {
      const key = norm(f.name), p = parseName(f.name);
      const t = tracks.find(x => norm(x.name) === key) || tracks.find(x => norm(x.title) === norm(p.title));
      if (!t){ miss++; continue; }
      const txt = await f.text(); if (!txt.trim()){ miss++; continue; }
      await kvSet('lyr:' + t.id, textLyr(txt, t, 'lrc')); ok++; lyrReady(t);
    } catch (err) { miss++; }
  }
  $('#lyrinfo').textContent = 'Lyric files: ' + ok + ' matched' + (miss ? ', ' + miss + ' not matched (the file name must match the song file name).' : '.');
  toast(ok + ' lyric files saved');
});

// ================= library UI =================
let rowTap = { id: null, t: 0 };
function rowEl(t, list, i){
  const r = document.createElement('div'); r.className = 'row'; r.dataset.id = t.id; r.style.setProperty('--i', Math.min(i, 14));
  r.innerHTML = '<div class="artw"><div class="art"></div><div class="eq"><i></i><i></i><i></i></div></div><div class="rt"><b></b><span></span></div><div class="rc"></div><button class="more" aria-label="Options">' + IC('more') + '</button>';
  lazyArt($('.art', r), t); $('b', r).textContent = t.title; $('span', r).textContent = t.artist;
  const S = counts(); const c = S[t.sid] || 0;
  $('.rc', r).innerHTML = (isFav(t) ? '<span class="heart">' + IC('heart') + '</span> ' : '') + fmt(t.dur) + (c ? '<br><span class="cnt">' + c + 'x</span>' : '');
  r.onclick = e => {
    if (e.target.closest('.more')) return;
    const now = Date.now();
    if (rowTap.id === t.id && now - rowTap.t < 380){ rowTap = { id: null, t: 0 }; const c = queue[qi]; if (!c || c.id !== t.id) playList(list, i); openFull(); return; }   // double tap: open the big player (no restart)
    rowTap = { id: t.id, t: now }; playList(list, i);
  };
  $('.more', r).onclick = e => { e.stopPropagation(); songMenu(t); };
  return r;
}
let cCache = null, cStamp = 0;
function counts(){ if (cCache && Date.now() - cStamp < 1500) return cCache; cCache = compute('all').counts; cStamp = Date.now(); return cCache; }
async function dropTrack(t){
  await trDel(t.id);
  if (NPM) NPM.npDrop({ id: t.id, copy: true, ref: true }).catch(() => {});
  await Promise.allSettled([kvDel('lyr:' + t.id), kvDel('wv:' + t.id), kvDel('wr:' + t.id)]);
  if (loops[t.id]){ delete loops[t.id]; kvSet('loops', loops).catch(() => {}); }
  if (pitches[t.id]){ delete pitches[t.id]; kvSet('pitches', pitches).catch(() => {}); }
  if (rates[t.id]){ delete rates[t.id]; saveRates(); }
  if (starts[t.id]){ delete starts[t.id]; kvSet('starts', starts).catch(() => {}); }
  if (auto.scan[t.id] || auto.art[t.id]){ delete auto.scan[t.id]; delete auto.art[t.id]; saveAuto(); }
  if (window.__fxDrop) window.__fxDrop(t.id);
  const cur = queue[qi];
  tracks = tracks.filter(x => x.id !== t.id);
  queue = queue.filter(x => x.id !== t.id);
  hist = hist.filter(x => x && x.id !== t.id);
  if (cur && cur.id === t.id){
    await endSess(); audio.pause(); audio.removeAttribute('src');
    if (curUrl){ URL.revokeObjectURL(curUrl); curUrl = null; }
    qi = -1; ab = null; abPaint();
    if (!queue.length){ $('#mini').hidden = true; if (!$('#full').hidden) popUI(); kvDel('last').catch(() => {}); }
  } else if (cur) {
    qi = queue.findIndex(x => x.id === cur.id);
  }
  plan = []; syncNativeQueue(); saveSession(true);
}
function editSongSheet(t){
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Edit song info' }));
    const f = document.createElement('div'); f.className = 'ed-form';
    const mk = (label, val) => {
      const l = document.createElement('label'); l.textContent = label;
      const i = document.createElement('input'); i.type = 'text'; i.value = val || ''; l.appendChild(i); f.appendChild(l); return i;
    };
    const ti = mk('Title', t.title), ar = mk('Artist', t.artist), al = mk('Album', t.album || '');
    const ft = document.createElement('div'); ft.className = 'ed-foot';
    const no = document.createElement('button'); no.className = 'btn'; no.textContent = 'Cancel'; no.onclick = close;
    const ok = document.createElement('button'); ok.className = 'btn pri'; ok.textContent = 'Save';
    ok.onclick = async () => {
      t.title = ti.value.trim() || t.title; t.artist = ar.value.trim() || t.artist; t.album = al.value.trim(); t.edited = 1;
      await trPatch(t.id, { title: t.title, artist: t.artist, album: t.album, edited: 1 });
      if (queue[qi] && queue[qi].id === t.id){ paintNow(); setSession(t); }
      close(); renderList(); toast('Saved');
    };
    ft.append(no, ok); f.appendChild(ft); box.appendChild(f);
  });
}
function songMenu(t){
  sheet((box) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: t.title }));
    opt(box, 'Play next', () => playNext(t)); opt(box, 'Add to queue', () => addQueue(t));
    opt(box, isFav(t) ? 'Remove from favourites' : 'Add to favourites', () => toggleFav(t).then(renderList));
    opt(box, 'Add to playlist…', () => addToPlaylist(t));
    if (view.k === 'pl'){
      opt(box, 'Remove from this playlist', async () => {
        const p = pls.find(x => x.id === view.id);
        if (!p) return;
        const prevIdx = p.sids.indexOf(t.sid);
        if (prevIdx < 0) return;
        p.sids.splice(prevIdx, 1); await savePls(); renderList();
        toast('Removed from playlist', 'Undo', async () => {
          const at = Math.min(prevIdx, p.sids.length);
          if (!p.sids.includes(t.sid)) p.sids.splice(at, 0, t.sid);
          await savePls(); renderList(); toast('Restored to playlist');
        });
      });
    }
    opt(box, 'Edit song info…', () => editSongSheet(t));
    opt(box, 'Set cover from a photo…', () => pickCover(t)); opt(box, 'Find cover online', () => onlineCover(t, true));
    opt(box, 'Remove from Collied', async () => { if (!confirm('Remove "' + t.title + '" from Collied? (Your stats stay.)')) return; await dropTrack(t); const rowEl2 = document.querySelector('#list .row[data-id="' + t.id + '"]'); if (rowEl2) foldOut(rowEl2, renderList); else renderList(); });
  });
}
let listObs = null, listTok = 0;
function setSub(sub, title){ $('#back').hidden = !sub; $('#title').textContent = title; }
function renderList(){
  const el = $('#list'), q = norm($('#q').value), sa = $('#subact'), emp = $('#empty');
  const myTok = ++listTok;
  if (listObs){ listObs.disconnect(); listObs = null; }
  sa.hidden = true; sa.innerHTML = ''; emp.hidden = true; el.innerHTML = '';
  $('#libbar').hidden = !(view.k === 'songs' || view.k === 'remix' || view.k === 'favs' || view.k === 'artist' || view.k === 'pl' || view.k === 'album' || view.k === 'albums');
  el.classList.toggle('agrid', view.k === 'albums'); el.classList.toggle('avrow', view.k === 'artists');
  document.querySelectorAll('#chips button').forEach(b => b.classList.toggle('on', b.dataset.v === (view.k === 'pl' ? 'pls' : view.k === 'artist' ? 'artists' : view.k === 'album' ? 'albums' : view.k)));
  $('#chips').hidden = view.k === 'pl' || view.k === 'artist' || view.k === 'album';
  const filt = list => list.filter(t => !q || norm(t.title + t.artist + t.name).includes(q));
  const PAGE = 120;
  const songs = list => {
    const arr = filt(list);
    let shown = 0, moreWrap = null;
    const appendBatch = () => {
      if (myTok !== listTok) return;
      if (moreWrap){ moreWrap.remove(); moreWrap = null; }
      const end = Math.min(arr.length, shown + PAGE);
      const frag = document.createDocumentFragment();
      for (let i = shown; i < end; i++) frag.appendChild(rowEl(arr[i], arr, i));
      shown = end;
      el.appendChild(frag);
      markCur();
      if (shown < arr.length){
        moreWrap = document.createElement('div'); moreWrap.className = 'list-more';
        const btn = document.createElement('button'); btn.className = 'btn'; btn.type = 'button';
        btn.textContent = 'Show more (' + (arr.length - shown) + ' left)';
        btn.onclick = () => appendBatch();
        moreWrap.appendChild(btn); el.appendChild(moreWrap);
        if ('IntersectionObserver' in window){
          if (listObs) listObs.disconnect();
          listObs = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) appendBatch(); }, { rootMargin: '320px' });
          listObs.observe(moreWrap);
        }
      } else if (listObs){ listObs.disconnect(); listObs = null; }
    };
    appendBatch();
    return arr;
  };
  if (view.k === 'songs'){
    setSub(false, 'Library');
    if (!tracks.length){ emp.hidden = false; emp.innerHTML = emptyHtml('music', 'Your library is empty', 'Add audio files from your device or choose a music folder in Settings.', '<label class="btn pri" for="addfiles">' + IC('plus') + 'Add songs</label>'); return; }
    songs(sortTracks(tracks));
  } else if (view.k === 'remix'){
    setSub(false, 'Library'); const l = tracks.filter(t => t.remix).sort(byTitle);
    if (!l.length){ emp.hidden = false; emp.innerHTML = emptyHtml('wave', 'No remixes yet', 'Blend two songs with crossfade or beat overlay right on your device.', '<button class="btn pri" type="button" id="emp-rmx">' + IC('plus') + 'Open Remix Studio</button>'); const er = $('#emp-rmx'); if (er) er.onclick = () => { const b = $('#rmxopen'); if (b) b.click(); }; return; }
    songs(l);
  } else if (view.k === 'favs'){
    setSub(false, 'Library'); const l = favs.map(trBySid).filter(Boolean);
    if (!l.length){ emp.hidden = false; emp.innerHTML = emptyHtml('heart', 'No favourites yet', 'Tap the heart on any song to keep your go-to tracks here.'); return; }
    songs(l);
  } else if (view.k === 'pls'){
    setSub(false, 'Library');
    const b = document.createElement('button'); b.className = 'btn pri'; b.innerHTML = IC('plus') + 'New playlist'; b.onclick = () => newPlaylist(); sa.hidden = false; sa.appendChild(b);
    const smarts = [
      { id: 'most', name: 'Most Played', icon: 'wave', sub: 'Your top songs by play count' },
      { id: 'recent', name: 'Recently Added', icon: 'plus', sub: 'Newest songs in your library' },
      { id: 'forgot', name: 'Forgotten Favorites', icon: 'heart', sub: 'Liked or replayed, quiet 14+ days' },
      { id: 'night', name: 'Night Listening', icon: 'moon', sub: 'Most played between 9 PM and 5 AM' }
    ];
    if (tracks.length){
      const sh = document.createElement('h4'); sh.className = 'pl-sec'; sh.textContent = 'Smart playlists'; el.appendChild(sh);
      smarts.forEach((sm, i) => {
        const list = getSmartList(sm.id);
        const r = document.createElement('div'); r.className = 'row smart'; r.style.setProperty('--i', Math.min(i, 14));
        r.innerHTML = '<div class="art">' + IC(sm.icon) + '</div><div class="rt"><b></b><span></span></div>';
        $('b', r).textContent = sm.name;
        $('span', r).textContent = list.length + (list.length === 1 ? ' song' : ' songs') + ' · ' + sm.sub;
        r.onclick = () => openSub({ k: 'smart', id: sm.id, name: sm.name });
        el.appendChild(r);
      });
      if (pls.length){ const ph = document.createElement('h4'); ph.className = 'pl-sec'; ph.textContent = 'Your playlists'; el.appendChild(ph); }
    }
    if (!pls.length && !tracks.length){ emp.hidden = false; emp.innerHTML = emptyHtml('queue', 'No playlists yet', 'Create your first playlist or import a Rhythm backup.'); }
    pls.forEach((p, i) => { if (!Array.isArray(p.sids)) p.sids = []; const have = p.sids.filter(s => trBySid(s)).length; const r = document.createElement('div'); r.className = 'row'; r.style.setProperty('--i', Math.min(i, 14)); r.innerHTML = '<div class="art">' + IC('music') + '</div><div class="rt"><b></b><span></span></div><button class="more" aria-label="Options">' + IC('more') + '</button>'; $('b', r).textContent = p.name; $('span', r).textContent = have + ' of ' + p.sids.length + ' songs on this phone' + (p.src === 'rhythm' ? ' · from Rhythm' : '');
      const first = p.sids.map(trBySid).find(t => t && t.art); if (first) lazyArt($('.art', r), first);
      r.onclick = e => { if (e.target.closest('.more')) return; openSub({ k: 'pl', id: p.id }); };
      $('.more', r).onclick = e => { e.stopPropagation(); plMenu(p); }; el.appendChild(r); });
  } else if (view.k === 'smart'){
    setSub(true, view.name || 'Smart playlist');
    const l = getSmartList(view.id);
    const play = document.createElement('button'); play.className = 'btn pri'; play.innerHTML = IC('play') + 'Play'; play.onclick = () => l.length && playList(l, 0);
    const sh = document.createElement('button'); sh.className = 'btn'; sh.innerHTML = IC('shuffle') + 'Shuffle'; sh.onclick = () => { if (!l.length) return; shuffle = true; savePM(); $('#f-shuf').classList.add('on'); playList(l, Math.floor(Math.random() * l.length)); };
    sa.hidden = false; sa.appendChild(play); sa.appendChild(sh);
    if (!l.length){ emp.hidden = false; emp.innerHTML = emptyHtml('music', 'No songs match yet', 'Keep listening and this smart playlist fills itself automatically.'); }
    else songs(l);
  } else if (view.k === 'albums'){
    setSub(false, 'Library'); const m = {}; tracks.forEach(t => { const a = (t.album || '').trim() || 'Unknown album'; (m[a] = m[a] || []).push(t); });
    const names = Object.keys(m).sort((a, b) => a === 'Unknown album' ? 1 : b === 'Unknown album' ? -1 : a.localeCompare(b)).filter(n => !q || norm(n + ' ' + m[n].map(t => t.artist).join(' ')).includes(q));
    if (!tracks.length){ emp.hidden = false; emp.innerHTML = emptyHtml('image', 'No albums yet', 'Albums appear automatically as soon as you add songs.', '<label class="btn pri" for="addfiles">' + IC('plus') + 'Add songs</label>'); return; }
    if (!names.length){ emp.hidden = false; emp.innerHTML = emptyHtml('search', 'No albums found', 'Try a different search term.'); }
    names.forEach((n, i) => {
      const l = m[n], ars = [...new Set(l.map(t => t.artist))], r = document.createElement('div'); r.className = 'alb'; r.style.setProperty('--i', Math.min(i, 14));
      r.innerHTML = '<div class="art"></div><b></b><span></span>'; lazyArt($('.art', r), l.find(t => t.art) || { title: n });
      $('b', r).textContent = n; $('span', r).textContent = (ars.length === 1 ? ars[0] : 'Various artists') + ' · ' + l.length + (l.length === 1 ? ' song' : ' songs');
      r.onclick = () => openSub({ k: 'album', name: n }); el.appendChild(r);
    });
  } else if (view.k === 'album'){
    setSub(true, view.name); songs(tracks.filter(t => ((t.album || '').trim() || 'Unknown album') === view.name).sort(byTitle));
  } else if (view.k === 'artists'){
    setSub(false, 'Library'); const m = {}; tracks.forEach(t => { (m[t.artist] = m[t.artist] || []).push(t); });
    const names = Object.keys(m).sort((a, b) => a.localeCompare(b)).filter(n => !q || norm(n).includes(q));
    if (!names.length){ emp.hidden = false; emp.innerHTML = emptyHtml(q ? 'search' : 'music', q ? 'No artists found' : 'No artists yet', q ? 'Try a different search term.' : 'Add songs to see your artists grouped here.'); }
    names.forEach((n, i) => { const r = document.createElement('div'); r.className = 'row'; r.style.setProperty('--i', Math.min(i, 14)); r.innerHTML = '<div class="art"></div><div class="rt"><b></b><span></span></div>'; lazyArt($('.art', r), m[n].find(t => t.art) || { title: n }); $('b', r).textContent = n; $('span', r).textContent = m[n].length + (m[n].length === 1 ? ' song' : ' songs'); r.onclick = () => openSub({ k: 'artist', name: n }); el.appendChild(r); });
    $('#libbar').hidden = false;
  } else if (view.k === 'pl'){
    const p = pls.find(x => x.id === view.id); if (!p){ view = { k: 'pls' }; return renderList(); }
    setSub(true, p.name); const l = p.sids.map(trBySid).filter(Boolean);
    const play = document.createElement('button'); play.className = 'btn pri'; play.innerHTML = IC('play') + 'Play'; play.onclick = () => l.length && playList(l, 0);
    const sh = document.createElement('button'); sh.className = 'btn'; sh.innerHTML = IC('shuffle') + 'Shuffle'; sh.onclick = () => { if (!l.length) return; shuffle = true; savePM(); $('#f-shuf').classList.add('on'); playList(l, Math.floor(Math.random() * l.length)); };
    const ad = document.createElement('button'); ad.className = 'btn'; ad.innerHTML = IC('plus') + 'Add songs'; ad.onclick = () => pickForPlaylist(p);
    sa.hidden = false; sa.appendChild(play); sa.appendChild(sh); sa.appendChild(ad);
    if (l.length > 1){ const ro = document.createElement('button'); ro.className = 'btn'; ro.innerHTML = IC('grip') + 'Reorder'; ro.onclick = () => reorderPlaylist(p); sa.appendChild(ro); }
    if (!l.length){ emp.hidden = false; emp.innerHTML = emptyHtml('queue', 'Playlist is empty', tracks.length ? 'Tap Add songs to pick tracks from your library.' : 'Add songs in Library first.'); } else songs(l);
  } else if (view.k === 'artist'){
    setSub(true, view.name); songs(tracks.filter(t => t.artist === view.name).sort(byTitle));
  }
  const sb = $('#sortbtn'); if (sb){ sb.hidden = view.k !== 'songs'; sb.classList.toggle('on', sortBy !== 'title'); }
  if (window.__syncPills) window.__syncPills();
}
function openSub(v){ const prev = view; view = v; pushUI(() => { view = prev; renderList(); }); renderList(); window.scrollTo(0, 0); { const l = $('#list'); l.classList.remove('enter'); void l.offsetWidth; l.classList.add('enter'); } }
$('#back').onclick = () => popUI();
function pickForPlaylist(p){
  const have = new Set(p.sids);
  sheet((box, close) => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Add to ' + p.name }));
    const cand = tracks.filter(t => !(t.sid && have.has(t.sid))).sort(byTitle), pick = new Set();
    if (!cand.length){ box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: tracks.length ? 'Every song in your library is already in this playlist.' : 'No songs on this phone yet. Add songs in Library first.' })); return; }
    const go = document.createElement('button'); go.className = 'btn pri'; go.textContent = 'Add'; go.disabled = true;
    cand.forEach(t => { const b = document.createElement('button'); b.className = 'opt'; b.textContent = t.title + ' · ' + t.artist;
      b.onclick = () => { pick.has(t) ? pick.delete(t) : pick.add(t); b.classList.toggle('on', pick.has(t)); go.disabled = !pick.size; go.textContent = pick.size ? 'Add ' + pick.size : 'Add'; }; box.appendChild(b); });
    go.onclick = async () => { if (!Array.isArray(p.sids)) p.sids = []; pick.forEach(t => { const sid = ensureSid(t); if (!p.sids.includes(sid)) p.sids.push(sid); }); try { await savePls(); } catch (e) { toast('Could not save playlist'); return; } close(); renderList(); toast('Added ' + pick.size); };
    box.appendChild(go);
  });
}
let sortBy = 'title';
try { const s = localStorage.getItem('collied_sort'); if (['title', 'plays', 'added', 'long', 'short'].includes(s)) sortBy = s; } catch (e) {}
function sortTracks(list){
  const a = list.slice();
  if (sortBy === 'plays'){ const C = counts(); return a.sort((x, y) => (C[y.sid] || 0) - (C[x.sid] || 0) || byTitle(x, y)); }
  if (sortBy === 'added') return a.sort((x, y) => (y.added || 0) - (x.added || 0) || byTitle(x, y));
  if (sortBy === 'long') return a.sort((x, y) => (y.dur || 0) - (x.dur || 0) || byTitle(x, y));
  if (sortBy === 'short') return a.sort((x, y) => (x.dur || 0) - (y.dur || 0) || byTitle(x, y));
  return a.sort(byTitle);
}
const sortBtn = $('#sortbtn');
if (sortBtn) sortBtn.onclick = () => sheet(box => {
  box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Sort songs' }));
  [['title', 'Title (A-Z)'], ['plays', 'Most played'], ['added', 'Recently added'], ['long', 'Longest first'], ['short', 'Shortest first']].forEach(([k, label]) => {
    opt(box, label, () => { sortBy = k; try { localStorage.setItem('collied_sort', k); } catch (e) {} renderList(); }, true, { sel: sortBy === k });
  });
});
function reorderPlaylist(p){
  const list = p.sids.map(trBySid).filter(Boolean); if (list.length < 2) return;
  sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Reorder playlist' }));
    const rs = [], order = list.slice();
    order.forEach(t => {
      const r = document.createElement('div'); r.className = 'row qrow';
      r.innerHTML = '<div class="art"></div><div class="rt"><b></b><span></span></div><button class="grip" aria-label="Move">' + IC('grip') + '</button>';
      lazyArt($('.art', r), t); $('b', r).textContent = t.title; $('span', r).textContent = t.artist;
      const g = $('.grip', r);
      g.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
        const from = rs.indexOf(r), y0 = e.clientY, hh = r.getBoundingClientRect().height + 8; let to = from; r.classList.add('drag'); buzz(8);
        const mv = ev => {
          const dy = ev.clientY - y0; r.style.transform = 'translateY(' + dy + 'px) scale(1.02)'; to = Math.max(0, Math.min(rs.length - 1, from + Math.round(dy / hh)));
          rs.forEach((x, k) => { if (x === r) return; x.style.transform = from < to && k > from && k <= to ? 'translateY(' + -hh + 'px)' : from > to && k >= to && k < from ? 'translateY(' + hh + 'px)' : ''; });
        };
        const up2 = async () => {
          g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up2); g.removeEventListener('pointercancel', up2);
          r.classList.remove('drag'); rs.forEach(x => { x.style.transform = ''; x.style.transition = 'none'; });
          if (to !== from){
            const [m] = order.splice(from, 1); order.splice(to, 0, m);
            rs.splice(from, 1); rs.splice(to, 0, r); rs.forEach(x => box.appendChild(x));
            const miss = p.sids.filter(s => !trBySid(s));
            p.sids = order.map(x => x.sid).concat(miss);
            await savePls(); renderList(); buzz(10);
          }
          void box.offsetWidth; rs.forEach(x => { x.style.transition = ''; });
        };
        g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up2); g.addEventListener('pointercancel', up2);
      });
      rs.push(r); box.appendChild(r);
    });
  });
}
function plMenu(p){
  if (!Array.isArray(p.sids)) p.sids = [];
  sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: p.name }));
    if (p.sids.map(trBySid).filter(Boolean).length > 1) opt(box, 'Reorder songs…', () => reorderPlaylist(p));
    opt(box, 'Rename…', async () => { const n = await asyncPrompt('Rename playlist', p.name, 'Playlist name'); if (n === null) return; const nm = n.trim().slice(0, 60); if (!nm){ toast('Enter a playlist name'); return; } p.name = nm; try { await savePls(); renderList(); toast('Renamed to "' + nm + '"'); } catch (e) { toast('Could not rename playlist'); } });
    opt(box, 'Delete playlist', async () => { if (!confirm('Delete "' + p.name + '"? Songs stay in your library.')) return; pls = pls.filter(x => x !== p); try { await savePls(); renderList(); toast('Playlist deleted'); } catch (e) { toast('Could not delete playlist'); } });
  });
}
function markCur(){ const t = queue[qi]; document.querySelectorAll('#list .row[data-id]').forEach(r => r.classList.toggle('cur', !!t && r.dataset.id === t.id)); }
let qDeb = 0;
$('#q').addEventListener('input', () => { clearTimeout(qDeb); qDeb = setTimeout(renderList, 140); });
document.querySelectorAll('#chips button').forEach(b => b.onclick = () => { view = { k: b.dataset.v }; $('#q').value = ''; renderList(); });
document.querySelectorAll('#pchips button').forEach(b => b.onclick = () => { period = b.dataset.p; document.querySelectorAll('#pchips button').forEach(x => x.classList.toggle('on', x === b)); renderStats(true); });

// ================= adding songs =================
function probe(file){
  return new Promise(res => { const u = URL.createObjectURL(file), a = new Audio(); let done = false; const fin = d => { if (done) return; done = true; try { a.removeAttribute('src'); a.load(); } catch (e) {} URL.revokeObjectURL(u); res(d); };
    a.preload = 'metadata'; a.onloadedmetadata = () => fin(isFinite(a.duration) ? a.duration : 0); a.onerror = () => fin(0); setTimeout(() => fin(0), 5000); a.src = u; });
}
$('#addfiles').addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; addFilesList(files); });
const refMode = () => { try { return localStorage.getItem('collied_fref') !== 'off'; } catch (e) { return true; } };
function getSmartList(id){   // v2.50 auto-updating smart playlists
  if (id === 'most'){ const C = counts(); return tracks.filter(t => (C[t.sid] || 0) > 0).sort((a, b) => (C[b.sid] || 0) - (C[a.sid] || 0) || byTitle(a, b)).slice(0, 30); }
  if (id === 'recent') return tracks.slice().sort((a, b) => (b.added || 0) - (a.added || 0) || byTitle(a, b)).slice(0, 30);
  if (id === 'forgot'){
    const C = counts(), last = {}, H = histData().all, cut = Date.now() - 14 * 864e5;
    H.forEach(e => { const s = String(e.songId), ts = e.endTimestamp || e.timestamp || e.startTimestamp || 0; if (ts > (last[s] || 0)) last[s] = ts; });
    return tracks.filter(t => (isFav(t) || (C[t.sid] || 0) >= 3) && (last[t.sid] || 0) < cut).sort((a, b) => (last[a.sid] || 0) - (last[b.sid] || 0) || (C[b.sid] || 0) - (C[a.sid] || 0)).slice(0, 30);
  }
  if (id === 'night'){
    const nc = {}, H = histData().all;
    H.forEach(e => { const hr = new Date(e.startTimestamp || e.timestamp || 0).getHours(); if (hr >= 21 || hr < 5){ const s = String(e.songId); nc[s] = (nc[s] || 0) + 1; } });
    return tracks.filter(t => nc[t.sid] > 0).sort((a, b) => (nc[b.sid] || 0) - (nc[a.sid] || 0) || byTitle(a, b)).slice(0, 30);
  }
  return [];
}
const DEFAULT_EXCL = 'whatsapp,call,recording,ringtone,notification';
function exclEnabled(){ try { return localStorage.getItem('collied_excl_on') !== 'off'; } catch (e) { return true; } }
function exclPatterns(){
  try {
    const raw = localStorage.getItem('collied_excl');
    const src = raw == null ? DEFAULT_EXCL : raw;
    return src.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  } catch (e) { return DEFAULT_EXCL.split(','); }
}
function isExcludedFile(name, uri){
  if (!exclEnabled()) return false;
  const pats = exclPatterns(); if (!pats.length) return false;
  let dec = ''; try { dec = decodeURIComponent(String(uri || '')); } catch (e) { dec = String(uri || ''); }
  const hay = (String(name || '') + ' ' + dec).toLowerCase();
  return pats.some(p => hay.includes(p));
}
async function addFilesList(files, opts){
  if (!files.length) return;
  const o = opts || {}, pg = $('#prog'); pg.hidden = false; let added = 0, matched = 0, covers = 0, failed = 0, skipped = 0, lastErr = '';
  for (let i = 0; i < files.length; i++){
    const f = files[i]; pg.textContent = 'Adding ' + (i + 1) + ' / ' + files.length + '…';
    if (!o.skipExcl && isExcludedFile(f.name, f.__uri)){ skipped++; continue; }
    const id = hid(f.name + '|' + f.size); if (tracks.some(t => t.id === id)) continue;
    const p = parseName(f.name), dur = o.noMeta ? (o.dur || 0) : await probe(f), m = o.noMeta ? {} : await readMeta(f);
    const t = { id, name: f.name, title: (o.title || m.title || p.title), artist: (o.artist || m.artist || p.artist), album: o.album || m.album || '', dur, sid: '', art: '', added: Date.now() };
    if (o.remix) t.remix = true;
    if (m.pic){ t.art = await shrinkCover(m.pic, 420); if (t.art) covers++; }
    t.sid = o.remix ? ('rx' + id) : matchSid(t); const k = known[t.sid]; if (!o.remix && k){ if (k.title) t.title = k.title; if (k.artist) t.artist = k.artist; if (k.album && !t.album) t.album = k.album; matched++; }
    let keep = null;   // original place of the file (Android music folder): remember where it is instead of copying it
    if (f.__uri && NPM && refMode()){ try { const r = await NPM.npRef({ id, uri: f.__uri, size: f.size }); if (r && r.ok){ t.uri = f.__uri; t.size = f.size; keep = true; } } catch (e) {} }
    try { await trPut(keep ? Object.assign({}, t) : Object.assign({ blob: f }, t)); tracks.push(t); added++; auto.scan[id] = 2; if (m.lyrics) await kvSet('lyr:' + id, textLyr(m.lyrics, t)); }
    catch (err) { failed++; lastErr = 'Storage full or blocked: ' + f.name; toast(lastErr); break; }
  }
  await saveAuto(); pg.hidden = true; if (!o.quiet) renderList();
  if (!o.quiet){
    if (failed && !added) toast(lastErr);
    else toast('Added ' + added + (covers ? ' · ' + covers + ' covers' : '') + (matched ? ' · ' + matched + ' matched with Rhythm' : '') + (skipped ? ' · ' + skipped + ' excluded' : '') + (failed ? ' · ' + failed + ' failed' : ''));
  }
  if (!o.noAuto && prefs.auto) autoFill(false);
}

// ================= backup import / export =================
async function importBackup(file){
  let j; try { j = JSON.parse(await file.text()); } catch (e) { toast('That file is not valid JSON.'); return; }
  if (!j || !j.stats_rhythm_guard_data || j.playback_history == null){ toast('This is not a Rhythm backup.'); return; }
  backup = j; await kvSet('backup', j); await absorb(j); buildKnown();
  const n = await rematch();
  // playlists + favourites from Rhythm (Rhythm playlists are replaced, Collied ones stay)
  const rp = cleanPls(pj(j.playlists_data, []).filter(p => p && typeof p === 'object' && p.id != null).map(p => ({ id: 'r' + p.id, name: String(p.name || 'Playlist'), sids: Array.isArray(p.songs) ? p.songs.filter(Boolean).map(s => String(s.id)) : [], src: 'rhythm' })));
  pls = pls.filter(p => p.src !== 'rhythm').concat(rp); await savePls();
  const rf = pj(j.favorite_songs_data, []).map(String); favs = Array.from(new Set(favs.concat(rf))); await kvSet('favs', favs);
  renderList(); renderStats(); info(); toast('Imported: ' + n + ' songs matched · ' + rp.length + ' playlists · ' + rf.length + ' favourites');
}
function info(){
  const el = $('#impinfo'); if (!backup){ el.textContent = 'No backup imported yet.'; return; }
  const H = histData();
  el.textContent = 'Rhythm backup from ' + new Date(backup.timestamp || Date.now()).toLocaleString(LOC()) + ' · ' + (+((backup.stats_rhythm_guard_data || {}).songs_played) || 0).toLocaleString(LOC()) + ' plays · Collied added ' + H.extra.length + ' · ' + tracks.filter(t => t.sid && !t.sid.startsWith('c')).length + '/' + tracks.length + ' songs matched.';
}
$('#impfile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); });
async function exportBackup(){
  if (!backup){ toast('Import a Rhythm backup first.'); return; }
  try {
    const S = compute('all'), out = JSON.parse(JSON.stringify(backup)), bh = S.bh.slice();
    S.extra.forEach(e => bh.push({ albumName: e.albumName, artistName: e.artistName, durationMs: e.durationMs, endTimestamp: e.endTimestamp, songId: e.songId, songTitle: e.songTitle, startTimestamp: e.startTimestamp, timestamp: e.timestamp }));
    out.playback_history = JSON.stringify(bh);
    const last = bh.reduce((m, x) => Math.max(m, x.endTimestamp || 0), 0);
    const o = out.stats_rhythm_guard_data;
    if (o){ o.songs_played = S.plays; o.listening_time = Math.round(S.time); o.song_play_counts = JSON.stringify(S.counts); o.daily_listening_stats = JSON.stringify(S.daily); o.weekly_top_artists = JSON.stringify(S.arts); if (last) o.last_played_timestamp = last; }
    out.favorite_songs_data = JSON.stringify(Array.from(new Set(pj(backup.favorite_songs_data, []).map(String).concat(favs.filter(x => !x.startsWith('c'))))));
    out.timestamp = Date.now();
    const d = new Date(), fname = 'rhythm_backup_collied_' + dayKey(d).replace(/-/g, '') + '_' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.json';
    const res = await exportFile(fname, { text: JSON.stringify(out), mime: 'application/json' });
    toast(res.ok ? ('Exported to ' + res.where + ' (' + S.extra.length + ' Collied plays)') : 'Could not export backup');
  } catch (e) { toast('Could not export backup: ' + ((e && e.message) || e)); }
}
$('#expbtn').onclick = exportBackup;
// Collied's own data (playlists, likes, plays, per-song settings, edited lyrics, look). Songs themselves are not inside the file.
const BKEYS = ['favs', 'pls', 'loops', 'rates', 'pitches', 'starts', 'prefs', 'auto', 'local', 'fxs', 'master', 'milestones'];
$('#bkpbtn').onclick = async () => {
  try {
    const kv = {}; for (const k of BKEYS){ try { const v = await kvGet(k); if (v !== undefined && v !== null) kv[k] = v; } catch (e) {} }
    const lyr = {}; try { (await kvEntries('lyr:')).forEach(([k, v]) => { if (v && v.src === 'edit') lyr[k] = v; }); } catch (e) {}
    const ls = {}; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.startsWith('collied_') && k !== 'collied_repo') ls[k] = localStorage.getItem(k); } } catch (e) {}
    const d = new Date(), fname = 'collied_data_' + dayKey(d).replace(/-/g, '') + '_' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.json';
    const res = await exportFile(fname, { text: JSON.stringify({ app: 'collied', v: 1, at: Date.now(), kv, lyr, ls }), mime: 'application/json' });
    toast(res.ok ? ('Backup saved: ' + res.where) : 'Could not save backup');
  } catch (e) { toast('Could not save backup: ' + ((e && e.message) || e)); }
};
$('#bkpfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (x) { toast('This is not a Collied backup.'); return; }
  if (!j || j.app !== 'collied' || !j.kv || typeof j.kv !== 'object' || Array.isArray(j.kv)){ toast('This is not a Collied backup.'); return; }
  if (!confirm('Restore this backup? Playlists, likes, plays and settings in the file replace the ones on this phone.')) return;
  const ARR_KEYS = new Set(['favs', 'pls', 'local']);
  const isPlain = isPlainObj;
  for (const k of BKEYS){
    if (!Object.prototype.hasOwnProperty.call(j.kv, k) || j.kv[k] === undefined || j.kv[k] === null) continue;
    if (ARR_KEYS.has(k) ? !Array.isArray(j.kv[k]) : !isPlain(j.kv[k])) continue;
    let val = j.kv[k];
    if (k === 'pls') val = cleanPls(val);
    else if (k === 'favs') val = Array.from(new Set(val.filter(x => typeof x === 'string' && x)));
    else if (k === 'local') val = val.filter(x => isPlain(x) && x.songId != null);
    await kvSet(k, val);
  }
  if (isPlain(j.lyr)){
    for (const k of Object.keys(j.lyr)){
      if (k.startsWith('lyr:') && isPlain(j.lyr[k])) await kvSet(k, j.lyr[k]);
    }
  }
  const LS_ALLOW = new Set(['collied_abmem','collied_anim','collied_aod','collied_aoddeg','collied_ap','collied_cf','collied_counts','collied_excl','collied_excl_on','collied_fade','collied_fref','collied_fscan','collied_haptic','collied_hp','collied_lang','collied_ledlead','collied_lpbg','collied_lyrglow','collied_manlang','collied_mini_bg','collied_mode','collied_native','collied_norm','collied_online','collied_prevrestart','collied_rep','collied_saver','collied_sg','collied_shuf','collied_sort','collied_surf','collied_sysvol','collied_theme','collied_tsync','collied_vol','collied_widelv']);
  const ENUMS = { collied_mode: ['oled','dark','light'], collied_surf: ['glass','soft','flat'], collied_mini_bg: ['match','solid','frosted','clear'], collied_anim: ['full','calm','off'], collied_lang: ['en','ja'] };
  if (isPlain(j.ls)){
    try {
      for (const k of Object.keys(j.ls)){
        if (!LS_ALLOW.has(k)) continue;
        const val = j.ls[k];
        if (typeof val !== 'string') continue;
        if (ENUMS[k] && !ENUMS[k].includes(val)) continue;
        if (k === 'collied_ap' || k === 'collied_theme'){ try { JSON.parse(val); } catch (x) { continue; } }
        localStorage.setItem(k, val);
      }
    } catch (x) {}
  }
  toast('Restored. Reloading…'); setTimeout(() => location.reload(), 900);
};
// v2.50: wire Folder Exclude, Crossfade, Loudness balance, and Duplicate Song Finder
(function(){
  const esw = $('#exclsw'), epat = $('#exclpat');
  if (esw){ esw.checked = exclEnabled(); esw.onchange = () => { try { localStorage.setItem('collied_excl_on', esw.checked ? 'on' : 'off'); } catch (e) {} if (epat) epat.disabled = !esw.checked; }; }
  if (epat){ epat.value = (() => { try { const v = localStorage.getItem('collied_excl'); return v == null ? DEFAULT_EXCL : v; } catch (e) { return DEFAULT_EXCL; } })(); epat.disabled = esw ? !esw.checked : false; epat.onchange = () => { try { localStorage.setItem('collied_excl', epat.value.trim()); } catch (e) {} toast('Exclude list saved'); }; }
  const nsw = $('#normsw');
  if (nsw){ nsw.checked = normOn; nsw.onchange = () => { normOn = nsw.checked; try { localStorage.setItem('collied_norm', normOn ? 'on' : 'off'); } catch (e) {} applyNormGain(normGain); toast(normOn ? 'Loudness balance on' : 'Loudness balance off'); }; }
  const cfPaint = () => { const v = $('#v-cf'); if (v) v.textContent = cfSec ? (cfSec + 's') : 'Off'; document.querySelectorAll('#t-cf button').forEach(b => b.classList.toggle('on', +b.dataset.cf === cfSec)); };
  document.querySelectorAll('#t-cf button').forEach(b => b.onclick = () => {
    cfSec = Math.max(0, Math.min(10, +b.dataset.cf || 0));
    try { localStorage.setItem('collied_cf', String(cfSec)); } catch (e) {}
    if (audio.isNative && NPM && NPM.npCrossfade) NPM.npCrossfade({ sec: cfSec }).catch(() => {});
    cfPaint(); buzz(6); toast(cfSec ? ('Crossfade: ' + cfSec + 's') : 'Crossfade off');
  });
  cfPaint();
  const db = $('#dupbtn');
  if (db) db.onclick = () => {
    const groups = new Map();
    tracks.forEach(t => {
      const k = norm(t.title) + '|' + norm(t.artist) + '|' + Math.round((t.dur || 0) / 3);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(t);
    });
    const dups = [...groups.values()].filter(g => g.length > 1);
    if (!dups.length){ toast('No duplicate songs found'); return; }
    const extras = [];
    dups.forEach(g => { g.sort((a, b) => (b.size || 0) - (a.size || 0) || (a.added || 0) - (b.added || 0)); for (let i = 1; i < g.length; i++) extras.push(g[i]); });
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: dups.length + ' duplicate groups (' + extras.length + ' extra)' }));
      box.appendChild(Object.assign(document.createElement('p'), { className: 'note', textContent: 'Keeps the largest/first copy of each song. Your stats stay intact.' }));
      dups.slice(0, 40).forEach(g => {
        const r = document.createElement('div'); r.className = 'row';
        r.innerHTML = '<div class="rt"><b></b><span></span></div><div class="rc">' + g.length + '×</div>';
        $('b', r).textContent = g[0].title;
        $('span', r).textContent = g[0].artist + ' · ' + fmt(g[0].dur);
        box.appendChild(r);
      });
      const rm = document.createElement('button'); rm.className = 'btn danger'; rm.textContent = 'Remove ' + extras.length + ' duplicate copies';
      rm.onclick = async () => {
        for (const t of extras) await dropTrack(t);
        close(); renderList(); toast('Removed ' + extras.length + ' duplicate songs');
      };
      box.appendChild(rm);
    });
  };
})();
// storage (the Android player keeps its own copy of each song)
async function stoPaint(){ const el = $('#stoinfo'); if (!el) return; try { const e = await navigator.storage.estimate(); el.textContent = 'Collied uses about ' + Math.round((e.usage || 0) / 1048576) + ' MB inside the app. On Android the player keeps one more copy of every song, so the real size is close to double.'; } catch (x) { el.textContent = ''; } }
document.querySelector('#snav button[data-g="lib"]').addEventListener('click', stoPaint);
$('#rematch').onclick = async () => { const n = await rematch(); renderList(); info(); toast(n + ' songs matched.'); };
$('#clearlib').onclick = async () => { if (!confirm('Remove all songs from Collied? Stats, playlists and favourites stay.')) return; const gone = tracks.slice(); await trClear(); if (NPM) gone.forEach(x => NPM.npDrop({ id: x.id, copy: true, ref: true }).catch(() => {})); tracks = []; queue = []; hist = []; plan = []; qi = -1; ab = null; abPaint(); audio.pause(); audio.removeAttribute('src'); if (curUrl){ URL.revokeObjectURL(curUrl); curUrl = null; } $('#mini').hidden = true; if (!$('#full').hidden) popUI(); kvDel('last').catch(() => {}); syncNativeQueue(); paintNow(); renderList(); toast('Library cleared'); };
$('#clearstats').onclick = async () => { if (!confirm('Delete every play recorded in Collied? Imported Rhythm stats stay.')) return; local = []; cCache = null; await kvSet('local', local); renderStats(); renderList(); info(); toast('Collied plays cleared'); };
$('#autosw').onchange = e => { prefs.auto = e.target.checked; savePrefs(); if (prefs.auto) autoFill(false); };
const animSet = m => {
  const R = document.documentElement.classList; R.toggle('noanim', m === 'off'); R.toggle('calm', m === 'calm');
  document.querySelectorAll('#t-anim button').forEach(b => b.classList.toggle('on', b.dataset.a === m));
  try { localStorage.setItem('collied_anim', m); } catch (x) {}
};
document.querySelectorAll('#t-anim button').forEach(b => b.onclick = () => animSet(b.dataset.a));
$('#savesw').onchange = e => { document.documentElement.classList.toggle('saver', e.target.checked); try { localStorage.setItem('collied_saver', e.target.checked ? 'on' : 'off'); } catch (x) {} if (window.__glow) window.__glow.kick(); };
$('#prevsw').checked = prevRestart;
$('#prevsw').onchange = e => { prevRestart = e.target.checked; try { localStorage.setItem('collied_prevrestart', prevRestart ? 'on' : 'off'); } catch (x) {} syncNativeQueue(); };
{ let on = true; try { on = localStorage.getItem('collied_counts') !== 'off'; } catch (x) {} document.documentElement.classList.toggle('nocnt', !on); $('#cntsw').checked = on;
  $('#cntsw').onchange = e => { document.documentElement.classList.toggle('nocnt', !e.target.checked); try { localStorage.setItem('collied_counts', e.target.checked ? 'on' : 'off'); } catch (x) {} }; }
$('#fixbtn').onclick = () => { try { ['collied_ap', 'collied_anim', 'collied_saver', 'collied_mini_bg'].forEach(k => localStorage.removeItem(k)); localStorage.setItem('collied_surf', 'glass'); localStorage.setItem('collied_mode', 'oled'); } catch (e) {} toast('Display repaired'); setTimeout(() => location.reload(), 500); };
$('#hapsw').onchange = e => { hapOn = e.target.checked; try { localStorage.setItem('collied_haptic', hapOn ? 'on' : 'off'); } catch (x) {} buzz(15); };

// ================= tabs + boot =================
const titles = { 'tab-lib': 'Library', 'tab-stats': 'Stats', 'tab-set': 'Settings' };
let settingsOpen = false, afterSettings = null;
function curTabBtn(){ return document.querySelector('#nav button.on') || document.querySelector('#nav button'); }
function openSettings(){
  if (window.__settingsShown) setTimeout(window.__settingsShown, 30);
  if (settingsOpen) return; settingsOpen = true; const prev = curTabBtn(); afterSettings = prev;
  document.querySelectorAll('#nav button').forEach(x => x.classList.remove('on'));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-set'));
  setSub(true, 'Settings'); $('#gear').hidden = true; info(); window.scrollTo(0, 0);
  pushUI(() => { settingsOpen = false; $('#gear').hidden = false; const b = afterSettings || document.querySelector('#nav button'); afterSettings = null; b.click(); });
}
$('#gear').onclick = openSettings;
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  if (settingsOpen){ afterSettings = b; popUI(); return; }
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === b.dataset.t));
  $('#back').hidden = true; $('#title').textContent = titles[b.dataset.t];
  if (b.dataset.t === 'tab-lib') renderList(); if (b.dataset.t === 'tab-stats') renderStats();
  window.scrollTo(0, 0);
});
(async function(){
  $('#ver').textContent = 'Collied ' + VERSION + ' · Stable 2027 · everything stays on this phone.';
  { const R = document.documentElement.classList; document.querySelectorAll('#t-anim button').forEach(b => b.classList.toggle('on', b.dataset.a === (R.contains('noanim') ? 'off' : R.contains('calm') ? 'calm' : 'full'))); $('#savesw').checked = R.contains('saver'); $('#hapsw').checked = hapOn; }
  try {
    const rb = await kvGet('backup'); backup = isPlainObj(rb) && rb.stats_rhythm_guard_data ? rb : null;
    const rm = await kvGet('master'); master = isPlainObj(rm) && Array.isArray(rm.hist) ? rm : null;
    if (!master && backup) await absorb(backup);
    const rl = await kvGet('local'); local = Array.isArray(rl) ? rl.filter(x => isPlainObj(x) && x.songId != null) : [];
    if (dedupLocal()) kvSet('local', local).catch(() => {});
    pls = cleanPls(await kvGet('pls'));
    const rf = await kvGet('favs'); favs = Array.isArray(rf) ? Array.from(new Set(rf.filter(x => typeof x === 'string' && x))) : [];
    const rpr = await kvGet('prefs'); if (isPlainObj(rpr)) prefs = Object.assign(prefs, rpr);
    const rau = await kvGet('auto'); auto = Object.assign({ scan: {}, art: {} }, isPlainObj(rau) ? rau : {}); if (!isPlainObj(auto.scan)) auto.scan = {}; if (!isPlainObj(auto.art)) auto.art = {};
    const rr = await kvGet('rates'); rates = isPlainObj(rr) ? rr : {};
    const rpi = await kvGet('pitches'); pitches = isPlainObj(rpi) ? rpi : {};
    const rlo = await kvGet('loops'); loops = isPlainObj(rlo) ? rlo : {};
    const rst = await kvGet('starts'); starts = isPlainObj(rst) ? rst : {};
    buildKnown(); tracks = await trMetaAll();
    const last = await kvGet('last');
    if (last && last.id){
      const byId = new Map(); tracks.forEach(x => byId.set(x.id, x));
      const t = byId.get(last.id);
      if (t){
        let restored = [];
        if (Array.isArray(last.q) && last.q.length){
          const seenQ = new Set();
          last.q.forEach(qid => { const tr = byId.get(qid); if (tr && !seenQ.has(qid)){ seenQ.add(qid); restored.push(tr); } });
        }
        if (!restored.length || !restored.some(x => x.id === t.id)) restored = tracks.slice().sort(byTitle);
        queue = restored; qi = queue.findIndex(x => x.id === t.id);
        pendingSeek = Math.max(0, Number(last.pos) || 0);
        ab = abFor(t); abPaint(); paintNow();
        if (t.dur > 0){
          const pp = Math.min(1, pendingSeek / t.dur);
          $('#f-cur').textContent = fmt(pendingSeek); $('#f-dur').textContent = fmt(t.dur);
          $('#f-seek').value = Math.round(pp * 1000); $('#m-fill').style.width = (pp * 100) + '%';
        }
        if (audio.isNative) NPM.npStatus().then(st => { if (st && st.id === t.id && st.dur){ audio.adopt(st); startSess(t, Math.min(st.pos || 0, st.dur || 0)); } }).catch(() => {});
      }
    }
  } catch (e) { toast('Storage unavailable'); }
  $('#autosw').checked = !!prefs.auto; useTune(queue[qi]); applySpeed(); renderList(); info();
  {
    const sk = document.getElementById('boot-skel');
    if (sk){
      const t0 = typeof window.__bootT0 === 'number' ? window.__bootT0 : performance.now();
      const reduce = !!(document.documentElement.classList.contains('noanim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
      const wait = reduce ? 60 : Math.max(0, 500 - (performance.now() - t0));
      setTimeout(() => {
        if (!sk.classList.contains('out')){
          sk.classList.add('out');
          setTimeout(() => { if (sk.parentNode) sk.remove(); }, reduce ? 140 : 300);
        }
      }, wait);
    }
  }
  if (prefs.auto) setTimeout(() => autoFill(false), 2500);
  window.addEventListener('online', () => { if (prefs.auto) autoFill(false); });
  const isApp = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  if (isApp && 'serviceWorker' in navigator){   // inside the APK every file is bundled, so an old cached copy must never win over it
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
  } else if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__collied = { audio, next, get tracks(){ return tracks; }, compute, get local(){ return local; }, get pls(){ return pls; }, get favs(){ return favs; }, get lyr(){ return lyr; }, parseLrc, playList, onlineCover, playNext, addQueue, prev, get hist(){ return hist; }, get qi(){ return qi; }, get queue(){ return queue; }, setMode(s, r){ shuffle = s; repeat = r; plan = []; syncNativeQueue(); } };
})();


/* ================= v1.4: touch gestures + polish ================= */
(function(){
  const full = $('#full'), mini = $('#mini'), stage = $('.f-stage'), lyrEl = $('#lyr');
  // lyrics view fades in over the cover instead of switching instantly
  lyrEl.hidden = false;
  $('#f-lyr').onclick = () => {
    lyrShown = !lyrShown; full.classList.toggle('lyr-on', lyrShown); $('#f-lyr').classList.toggle('on', lyrShown);
    if (lyrShown){ if (!lyr || lyr.id !== (queue[qi] && queue[qi].id)){ lyr = null; drawLyrics(); } loadLyrics(false); setTimeout(() => lyrTick(true), 60); }
  };
  // ---- v1.9 lyrics page: tap ON a lyric line = whole page of lyrics; tap beside the lines = back to the cover ----
  const lpage = $('#lpage'), home = stage; let lpOpen = false;
  let lpPic = false; try { lpPic = localStorage.getItem('collied_lpbg') === 'on'; } catch (e) {}
  const lpsw = $('#lpbgsw'); lpsw.checked = lpPic;
  lpsw.onchange = () => { lpPic = lpsw.checked; try { localStorage.setItem('collied_lpbg', lpPic ? 'on' : 'off'); } catch (e) {} };
  const bars = hide => { try { const SB = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SystemBars; if (SB) (hide ? SB.hide() : SB.show()); } catch (e) {} try { if (hide){ if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {} };
  const syncBars = () => bars(lpOpen || aod);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (lpOpen || aod)) syncBars(); });
  const lpPaint = () => { const t = queue[qi]; if (!lpOpen || !t) return; $('#lp-t').textContent = t.title || ''; $('#lp-a').textContent = t.artist || ''; const u = lpPic ? safeArtUrl(t.art) : ''; $('#lp-bg').style.backgroundImage = u ? 'url("' + u + '")' : ''; };
  window.__lpPaint = lpPaint;
  let lpPt = [innerWidth / 2, innerHeight / 2];
  const lpReveal = (open, done) => {   // the page slides down from the top and goes back up
    if (noAnim() || !lpage.animate){ done && done(); return; }
    const a = ['translate3d(0,-100%,0)', 'translate3d(0,0,0)'];
    const an = lpage.animate({ transform: open ? a : a.slice().reverse() }, { duration: open ? 420 : 320, easing: open ? 'cubic-bezier(.22,1,.36,1)' : 'cubic-bezier(.4,0,.8,.4)', fill: 'both' });
    an.onfinish = () => { try { an.cancel(); } catch (e) {} done && done(); };
  };
  function openLpage(x, y){
    if (lpOpen) return; lpOpen = true; lpPt = (typeof x === 'number') ? [x, y] : [innerWidth / 2, innerHeight / 2];
    lpage.hidden = false; lpage.classList.toggle('black', !lpPic); lpage.classList.remove('enter'); void lpage.offsetWidth; lpage.classList.add('enter'); lpPaint(); syncBars();
    $('#lp-t').textContent = (queue[qi] && queue[qi].title) || ''; $('#lp-a').textContent = (queue[qi] && queue[qi].artist) || '';
    lpage.querySelector('.lp-body').appendChild(lyrEl); lyrEl.style.touchAction = 'pan-y'; lyrEl.classList.add('inpage');
    lpReveal(true);
    pushUI(() => { lpOpen = false; syncBars(); lpReveal(false, () => { if (lpOpen) return; home.appendChild(lyrEl); lyrEl.classList.remove('inpage'); lpage.hidden = true; setTimeout(() => lyrTick(true), 60); }); });
    setTimeout(() => lyrTick(true), 80);
  }
  $('#lp-back').onclick = () => popUI();
  window.__openLpage = openLpage;
  // long press on a line jumps there (same as in the player)
  let lpt = null;
  lpage.addEventListener('pointerdown', e => { const p = e.target.closest('#lyr p'); clearTimeout(lpt); if (!p || !lyr || !lyr.lines) return; const x0 = e.clientX, y0 = e.clientY; lpage._m = false; lpt = setTimeout(() => { if (lpage._m) return; const i = [...lyrEl.querySelectorAll('p')].indexOf(p), l = lyr.lines[i]; if (l){ audio.currentTime = Math.max(0, l.t - (lyr.c.off || 0)); buzz(12); toast('Jumped to this line'); } }, 700); });
  lpage.addEventListener('pointermove', () => { lpage._m = true; clearTimeout(lpt); }); lpage.addEventListener('pointerup', () => clearTimeout(lpt)); lpage.addEventListener('pointercancel', () => clearTimeout(lpt));
  // taps on lyric lines no longer jump; a long press does (so a tap can close the lyrics)
  lyrEl.addEventListener('click', e => { if (e.target.closest('.st button')) return; e.stopPropagation(); e.preventDefault(); }, true);

  // ---- cover / lyrics area: 1 tap = lyrics on/off, 2 taps = play/pause, swipe left/right = next/previous ----
  let tap = null, taps = 0, tapT = null, lp = null, lpFired = false;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('.st button')) return;
    tap = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId, moved: false, line: !!e.target.closest('#lyr p') }; lpFired = false;
    const p = e.target.closest('#lyr p');
    clearTimeout(lp); if (p && lyr && lyr.lines && lyr.lines.length){ lp = setTimeout(() => { if (tap && !tap.moved){ const i = [...lyrEl.querySelectorAll('p')].indexOf(p); const l = lyr.lines[i]; if (l){ lpFired = true; audio.currentTime = Math.max(0, l.t - (lyr.c.off || 0)); buzz(12); toast('Jumped to this line'); } } }, 700); }
  });
  stage.addEventListener('pointermove', e => { if (tap && (Math.abs(e.clientX - tap.x) > 10 || Math.abs(e.clientY - tap.y) > 10)){ tap.moved = true; clearTimeout(lp); } });
  const endTap = e => {
    clearTimeout(lp); const t0 = tap; tap = null; if (!t0) return;
    const dx = e.clientX - t0.x, dy = e.clientY - t0.y, dt = Date.now() - t0.t;
    if (t0.moved){
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && dt < 700){ swipeSong(dx < 0 ? 1 : -1); }
      return;
    }
    if (lpFired || dt > 450) return;
    taps++; clearTimeout(tapT);
    if (taps >= 2){ taps = 0; toggle(); const a = $('#f-art'); a.classList.remove('dtap'); void a.offsetWidth; a.classList.add('dtap'); return; }
    const onLine = lyrShown && !!t0.line;
    tapT = setTimeout(() => { taps = 0; if (onLine) openLpage(t0.x, t0.y); else $('#f-lyr').click(); }, 260);   // v2.6: a tap on the cover shows the lyrics, a tap on the lyrics brings the cover back
  };
  stage.addEventListener('pointerup', endTap); stage.addEventListener('pointercancel', () => { tap = null; clearTimeout(lp); });
  function swipeSong(dir){
    const a = $('#f-art'); if (!a) return; a.classList.remove('swl', 'swr'); void a.offsetWidth; a.classList.add(dir > 0 ? 'swl' : 'swr');
    setTimeout(() => { if (dir > 0) next(false); else prev(); }, noAnim() ? 0 : 140);
  }

  // ---- drag the full player down = shrink into the mini bar ----
  let dg = null;
  full.addEventListener('pointerdown', e => {
    if (e.target.closest('input,#lyr,#f-wave')) return; if (e.target.closest('.f-stage')) return;   // v2.12: the cover is for the circle gesture; minimise by dragging the title area or tapping the arrow
    dg = { x: e.clientX, y: e.clientY, t: Date.now(), on: false, id: e.pointerId };
  });
  full.addEventListener('pointermove', e => {
    if (!dg) return; const dy = e.clientY - dg.y, dx = e.clientX - dg.x;
    if (!dg.on){ if (dy > 14 && dy > Math.abs(dx) * 1.3){ dg.on = true; full.classList.add('dragging'); try { full.setPointerCapture(dg.id); } catch (x) {} } else if (Math.abs(dx) > 14 || dy < -14){ dg = null; return; } else return; }
    dg.y2 = Math.max(0, dy); if (!dg.raf) dg.raf = requestAnimationFrame(() => { if (!dg) return; dg.raf = 0; const y = dg.y2; full.style.transform = 'translate3d(0,' + y + 'px,0)'; });
  });
  const endDrag = e => {
    if (!dg) return; const d = dg; dg = null; if (d.raf) cancelAnimationFrame(d.raf); if (!d.on) return;
    const dy = e.clientY - d.y, v = dy / Math.max(1, Date.now() - d.t);
    if (dy > 140 || v > 0.7){ full.dataset.drop = '1'; full.style.transition = 'transform .22s cubic-bezier(.3,.8,.3,1), opacity .22s ease'; full.style.transform = 'translate3d(0,100%,0)'; popUI(); }
    else { full.classList.remove('dragging'); full.style.transform = ''; full.style.opacity = ''; }
  };
  full.addEventListener('pointerup', endDrag); full.addEventListener('pointercancel', endDrag);

  // ---- v2.12: draw a circle on the cover. Clockwise = dim everything (in-app always-on look), anticlockwise = back ----
  let aod = false, aodCi = null, aodShiftT = 0;
  const aodOn = () => { try { return localStorage.getItem('collied_aod') !== 'off'; } catch (e) { return true; } };
  const aodDeg = () => { try { const v = +localStorage.getItem('collied_aoddeg'); return v >= 180 && v <= 400 ? v : 300; } catch (e) { return 300; } };
  const trail = (() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.id = 'aodtr'; s.innerHTML = '<polyline points=""/>'; full.appendChild(s); return s.firstChild; })();
  function aodShift(){ const r = () => Math.round((Math.random() * 2 - 1) * 7) + 'px'; full.style.setProperty('--sx', r()); full.style.setProperty('--sy', r()); }   // moves wave and play button a few pixels every minute (OLED burn-in)
  function aodSet(on, fromBack){
    if (on === aod) return; aod = on;
    full.classList.toggle('aod', on); full.classList.remove('adraw'); full.style.removeProperty('--ap'); trail.setAttribute('points', '');
    clearInterval(aodShiftT);
    if (on){ pushUI(() => { aodSet(false, true); }); aodShift(); aodShiftT = setInterval(aodShift, 60000); }
    else { full.style.removeProperty('--sx'); full.style.removeProperty('--sy'); if (!fromBack) popUI(); }
    syncBars();
    if (window.__awake) window.__awake.apply();
  }
  window.__aod = { get on(){ return aod; }, set: aodSet };
  const aodEnd = () => { if (!aodCi) return; const c = aodCi; aodCi = null; trail.setAttribute('points', ''); if (c.on){ full.classList.remove('adraw'); full.style.removeProperty('--ap'); } };
  full.addEventListener('pointerdown', e => {
    if (!aodOn() || full.hidden || full.classList.contains('closing') || e.isPrimary === false) return;
    if (e.target.closest('button,input,#f-wave,#f-play,#lyr')) return;
    if (!aod && (!e.target.closest('.f-stage') || lyrShown)) return;
    aodCi = { id: e.pointerId, pts: [[e.clientX, e.clientY]], ang: 0, h: null, ax: e.clientX, ay: e.clientY, x0: e.clientX, x1: e.clientX, y0: e.clientY, y1: e.clientY, on: false };
  });
  full.addEventListener('pointermove', e => {
    const c = aodCi; if (!c || e.pointerId !== c.id) return;
    c.pts.push([e.clientX, e.clientY]);
    // how far the finger has turned: add up the change of direction (a full circle turns 360 degrees; a straight swipe turns about 0)
    const dx = e.clientX - c.ax, dy = e.clientY - c.ay;
    if (Math.hypot(dx, dy) >= 9){
      const h = Math.atan2(dy, dx);
      if (c.h !== null){ let d = h - c.h; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; c.ang += d * 180 / Math.PI; }
      c.h = h; c.ax = e.clientX; c.ay = e.clientY;
      c.x0 = Math.min(c.x0, e.clientX); c.x1 = Math.max(c.x1, e.clientX); c.y0 = Math.min(c.y0, e.clientY); c.y1 = Math.max(c.y1, e.clientY);
    }
    const deg = aodDeg();
    if (!c.on && Math.abs(c.ang) > 70 && Math.min(c.x1 - c.x0, c.y1 - c.y0) > 28 && (aod ? c.ang < 0 : c.ang > 0)){      // it is a circle, not a swipe or a tap: take over from the other gestures
      c.on = true; tap = null; taps = 0; clearTimeout(tapT); clearTimeout(lp); if (dg){ if (dg.raf) cancelAnimationFrame(dg.raf); dg = null; full.classList.remove('dragging'); full.style.transform = ''; }
      full.classList.add('adraw'); try { full.setPointerCapture(c.id); } catch (x) {}
    }
    if (!c.on) return;
    const p = aod ? 1 + c.ang / deg : c.ang / deg; full.style.setProperty('--ap', Math.max(0, Math.min(1, p)).toFixed(3));
    const r = full.getBoundingClientRect(); trail.setAttribute('points', c.pts.map(q => (q[0] - r.left) + ',' + (q[1] - r.top)).join(' '));
    if ((!aod && c.ang >= deg) || (aod && c.ang <= -deg)){ const to = !aod; aodCi = null; buzz(to ? 18 : 10); aodSet(to); }
  });
  full.addEventListener('pointerup', aodEnd); full.addEventListener('pointercancel', aodEnd);
  full.addEventListener('dragstart', e => e.preventDefault());

  mini.addEventListener('click', e => { if (mini._swiped){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  mini.style.touchAction = 'none'; full.style.touchAction = 'none'; stage.style.touchAction = 'none'; lyrEl.style.touchAction = 'pan-y';
  document.querySelectorAll('#full input[type=range]').forEach(i => { i.style.touchAction = 'pan-x'; });
})();

// ================= lyrics glow: synced to decoded real waveform (v2.50: zero RECORD_AUDIO permission!) =================
(function(){
  let lyrOn = true; try { lyrOn = localStorage.getItem('collied_lyrglow') !== 'off'; } catch (e) {}
  const lsw = $('#lyrglowsw'); lsw.checked = lyrOn; const lyrE = $('#lyr');
  let ac = null, an = null, src = null, fb = null, raf = 0, flip = 0, lv = 0, mes = null;
  const shown = () => !$('#full').hidden && ($('#full').classList.contains('lyr-on') || !$('#lpage').hidden);
  const hook = () => {
    try {
      if (!((lyrOn && shown()) || window.__waveOn)) return;
      // On Android native we rely strictly on decoded wr: waveform (zero RECORD_AUDIO permission -> zero background kills)
      if (audio.isNative || window.__hasRealWave && window.__hasRealWave()) return;
      if (mes) return;
      const wa = window.__wa || (window.__wa = { ctx: null, src: null });
      if (!ac) ac = wa.ctx || (wa.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      if (!an){ an = ac.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.5; fb = new Uint8Array(an.frequencyBinCount); }
      let ok = false;
      if (audio.captureStream){ const st = audio.captureStream(); if (st.getAudioTracks().length){ if (src){ try { src.disconnect(); } catch (e) {} } src = ac.createMediaStreamSource(st); src.connect(an); ok = true; } }
      if (!ok){ if (!wa.src){ wa.src = ac.createMediaElementSource(audio); wa.src.connect(ac.destination); } mes = wa.src; mes.connect(an); if (src){ try { src.disconnect(); } catch (e) {} } }
    } catch (e) {}
  };
  const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += fb[i]; return s / (b - a) / 255; };
  function loop(){
    raf = 0;
    const useWave = !!(window.__hasRealWave && window.__hasRealWave() && window.__waveLevelAt);
    if (audio.paused || document.hidden || !((lyrOn && shown()) || window.__waveOn) || (!useWave && !an)){ stop(); return; }
    raf = requestAnimationFrame(loop);
    if ((flip ^= 1)) return;
    let v = 0;
    if (useWave){
      const d = audio.duration, p = d > 0 && isFinite(d) ? Math.min(1, Math.max(0, audio.currentTime / d)) : 0;
      v = window.__waveLevelAt(p);
    } else if (an){
      an.getByteFrequencyData(fb);
      const t = [avg(1, 7) * 1.5, avg(7, 28) * 1.9, avg(28, 90) * 3.4];
      v = Math.min(1, (t[0] + t[1] + t[2]) / 3 * 1.3);
    }
    lv += (v - lv) * (v > lv ? 0.58 : 0.16);
    lyrE.style.setProperty('--ll', Math.min(1, lv * 1.45).toFixed(2));
    if (window.__lvCb) window.__lvCb(Math.min(1, Math.max(0, lv)));
  }
  function stop(){ if (raf){ cancelAnimationFrame(raf); raf = 0; } lv = 0; lyrE.style.setProperty('--ll', '0'); }
  const kick = () => { if (!audio.paused && ((lyrOn && shown()) || window.__waveOn)){ hook(); if (!raf) raf = requestAnimationFrame(loop); } else if (raf) stop(); };
  audio.addEventListener('playing', kick);
  ['pause', 'ended', 'emptied'].forEach(ev => audio.addEventListener(ev, stop));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  new MutationObserver(kick).observe($('#full'), { attributes: true, attributeFilter: ['class', 'hidden'] });
  new MutationObserver(kick).observe($('#lpage'), { attributes: true, attributeFilter: ['hidden'] });
  lsw.onchange = () => { lyrOn = lsw.checked; try { localStorage.setItem('collied_lyrglow', lyrOn ? 'on' : 'off'); } catch (e) {} if (!lyrOn) stop(); else kick(); };
  window.__glow = { get lv(){ return lv; }, kick };
})();

// ================= v2.35 look: theme mode (OLED / Dark / Light) + full color palette + custom picker + font =================
(function(){
  // Each entry: [darkAc, darkAc2, lightAc, lightAc2]
  const ACC = {
    Red:     ['#f87171', '#fb923c', '#dc2626', '#ea580c'],
    Coral:   ['#ff7f66', '#f43f5e', '#d94826', '#be123c'],
    Orange:  ['#ffa03d', '#ff5a3d', '#c2410c', '#dc2626'],
    Amber:   ['#fbbf24', '#f97316', '#b45309', '#c2410c'],
    Gold:    ['#facc15', '#f59e0b', '#9a5b00', '#b45309'],
    Lime:    ['#c8ff3d', '#7c5cff', '#4e8f00', '#5b3ee6'],
    Green:   ['#4ade80', '#0ea5e9', '#16a34a', '#0284c7'],
    Emerald: ['#10b981', '#06b6d4', '#047857', '#0e7490'],
    Teal:    ['#2dd4bf', '#6366f1', '#0f766e', '#4338ca'],
    Cyan:    ['#4dd8ff', '#2a8cff', '#0284c7', '#1d4ed8'],
    Sky:     ['#38bdf8', '#6366f1', '#0369a1', '#4338ca'],
    Blue:    ['#60a5fa', '#818cf8', '#2563eb', '#4f46e5'],
    Indigo:  ['#818cf8', '#a855f7', '#4f46e5', '#7e22ce'],
    Violet:  ['#a78bfa', '#6d4aff', '#6d28d9', '#4f46e5'],
    Purple:  ['#c084fc', '#ec4899', '#7e22ce', '#be185d'],
    Pink:    ['#ff6fa8', '#ff4d8d', '#db2777', '#be123c'],
    Rose:    ['#fb7185', '#f97316', '#e11d48', '#c2410c'],
    White:   ['#f4f4f7', '#9a9aa6', '#181b22', '#525a6a']
  };
  const FNT = { System: 'system-ui,-apple-system,Roboto,sans-serif', Serif: 'Georgia,"Times New Roman",serif', Mono: 'ui-monospace,Menlo,Consolas,monospace', Condensed: '"Roboto Condensed","Arial Narrow",sans-serif-condensed,sans-serif' };
  const MODE_BG = { oled: '#000000', dark: '#0e1015', light: '#f4f5f8' };
  let th = { ac: 'Lime', font: 'System', custom: '#60a5fa' }; try { th = Object.assign(th, JSON.parse(localStorage.getItem('collied_theme') || '{}')); } catch (e) {}
  let mode = 'oled'; try { const m = localStorage.getItem('collied_mode'); if (m && MODE_BG[m]) mode = m; } catch (e) {}
  const rs = document.documentElement.style, root = document.documentElement;
  function hexRgb(hex){ const s = String(hex || '').replace('#', ''); const f = s.length === 3 ? s.replace(/(.)/g, '$1$1') : s.padEnd(6, '0').slice(0, 6); const n = parseInt(f, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function relLum(hex){
    const [r, g, b] = hexRgb(hex).map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function onAc(hex){
    const L = relLum(hex);
    const cDark = (L + 0.05) / (relLum('#0a0a0a') + 0.05);
    const cLight = (1.0 + 0.05) / (L + 0.05);
    return cDark >= cLight ? '#0a0a0a' : '#ffffff';
  }
  function rgbToHsl(r, g, b){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0, s = 0, l = (mx + mn) / 2; if (d){ s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? ((b - r) / d + 2) : ((r - g) / d + 4); h *= 60; } return [h, s, l]; }
  function hslHex(h, s, l){ const a = s * Math.min(l, 1 - l); const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
  function setAcVars(c1, c2){ rs.setProperty('--ac', c1); rs.setProperty('--ac2', c2); rs.setProperty('--on-ac', onAc(c1)); }
  function pairFor(name){
    if (name === 'Custom'){
      const raw = /^#[0-9a-f]{6}$/i.test(th.custom || '') ? th.custom : '#60a5fa';
      const [h, s, l] = rgbToHsl(...hexRgb(raw));
      const c1 = mode === 'light' && relLum(raw) > 0.24 ? hslHex(h, Math.min(0.92, Math.max(0.45, s)), 0.34) : raw;
      const c2 = hslHex((h + 34) % 360, Math.max(0.45, s), mode === 'light' ? Math.min(0.42, Math.max(0.28, l)) : Math.min(0.68, Math.max(0.48, l)));
      return [c1, c2];
    }
    const a = ACC[name] || ACC.Lime;
    return mode === 'light' ? [a[2], a[3]] : [a[0], a[1]];
  }
  let dynTok = 0;
  function extractDynamic(t){
    const my = ++dynTok;
    if (th.ac !== 'Dynamic'){ rs.removeProperty('--aura'); return; }
    const artUrl = t && safeArtUrl(t.art);
    if (!artUrl){ const p = pairFor('Lime'); setAcVars(p[0], p[1]); rs.removeProperty('--aura'); if (window.__themeRedraw) window.__themeRedraw(); return; }
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      const c = document.createElement('canvas');
      try {
        if (my !== dynTok || th.ac !== 'Dynamic') return;
        c.width = 16; c.height = 16;
        const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0, 16, 16);
        const d = ctx.getImageData(0, 0, 16, 16).data;
        let best = [76, 0.85, 0.62], bestScore = -1;
        for (let i = 0; i < d.length; i += 4){
          const hsl = rgbToHsl(d[i], d[i + 1], d[i + 2]);
          if (hsl[2] < 0.14 || hsl[2] > 0.92) continue;
          const score = hsl[1] * 1.4 + (1 - Math.abs(hsl[2] - 0.55));
          if (score > bestScore){ bestScore = score; best = hsl; }
        }
        const h1 = best[0], s1 = Math.max(0.58, Math.min(0.95, best[1]));
        const l1 = mode === 'light' ? Math.max(0.28, Math.min(0.38, best[2])) : Math.max(0.58, Math.min(0.72, best[2]));
        const l2 = mode === 'light' ? 0.36 : 0.56;
        const ac1 = hslHex(h1, s1, l1), ac2 = hslHex((h1 + 38) % 360, Math.max(0.55, s1), l2);
        setAcVars(ac1, ac2); rs.setProperty('--aura', ac1);
        if (window.__themeRedraw) window.__themeRedraw();
      } catch (e) {}
      finally { c.width = 0; c.height = 0; im.onload = null; im.onerror = null; im.src = ''; }
    };
    im.onerror = () => { im.onload = null; im.onerror = null; };
    im.src = artUrl;
  }
  window.__dynAccent = extractDynamic;
  const topBox = $('#t-ac-top'), gridBox = $('#t-ac'), acVal = $('#v-ac');
  const dynBtn = document.createElement('button'); dynBtn.type = 'button'; dynBtn.className = 'ac-chip'; dynBtn.dataset.v = 'Dynamic';
  dynBtn.innerHTML = '<i class="ac-dot dyn"></i><span>Dynamic</span>';
  dynBtn.onclick = () => { th.ac = 'Dynamic'; apply(); };
  const cusLbl = document.createElement('label'); cusLbl.className = 'ac-chip'; cusLbl.dataset.v = 'Custom';
  cusLbl.innerHTML = '<i class="ac-dot" id="ac-cus-dot"></i><span>Custom</span><input type="color" id="ac-custom" aria-label="Custom colour">';
  topBox.append(dynBtn, cusLbl);
  const cusInp = cusLbl.querySelector('input'), cusDot = cusLbl.querySelector('.ac-dot');
  cusInp.value = /^#[0-9a-f]{6}$/i.test(th.custom || '') ? th.custom : '#60a5fa';
  cusInp.oninput = e => { th.custom = e.target.value; th.ac = 'Custom'; apply(); };

  Object.keys(ACC).forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ac-sw'; b.dataset.v = k; b.setAttribute('aria-label', k);
    b.onclick = () => { th.ac = k; apply(); buzz(6); };
    gridBox.appendChild(b);
  });
  Object.keys(FNT).forEach(k => { const b = document.createElement('button'); b.textContent = k; b.dataset.v = k; b.style.fontFamily = FNT[k]; b.onclick = () => { th.font = k; apply(); }; $('#t-font').appendChild(b); });
  document.querySelectorAll('#t-mode button').forEach(b => b.onclick = () => {
    mode = b.dataset.m; try { localStorage.setItem('collied_mode', mode); } catch (e) {} apply(); buzz(8);
  });
  function apply(){
    root.classList.remove('mode-oled', 'mode-dark', 'mode-light');
    root.classList.add('mode-' + mode);
    const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = MODE_BG[mode] || '#000000';
    try { const SB = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SystemBars; if (SB && SB.setStyle) SB.setStyle({ style: mode === 'light' ? 'LIGHT' : 'DARK' }); } catch (e) {}
    if (th.ac === 'Dynamic'){ root.classList.add('dyn-ac'); extractDynamic(queue[qi]); }
    else { root.classList.remove('dyn-ac'); const p = pairFor(th.ac); setAcVars(p[0], p[1]); rs.removeProperty('--aura'); }
    rs.setProperty('--font', FNT[th.font] || FNT.System);
    document.querySelectorAll('#t-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    dynBtn.classList.toggle('on', th.ac === 'Dynamic');
    cusLbl.classList.toggle('on', th.ac === 'Custom');
    cusDot.style.background = th.custom || '#60a5fa';
    gridBox.querySelectorAll('.ac-sw').forEach(b => {
      const k = b.dataset.v, col = mode === 'light' ? ACC[k][2] : ACC[k][0], on = th.ac === k;
      b.style.setProperty('--c', col); b.classList.toggle('on', on);
      b.innerHTML = on ? IC('check') : '';
      b.style.color = onAc(col);
    });
    if (acVal) acVal.textContent = th.ac === 'Custom' ? String(th.custom || '').toUpperCase() : th.ac;
    document.querySelectorAll('#t-font button').forEach(b => b.classList.toggle('on', b.dataset.v === th.font));
    try { localStorage.setItem('collied_theme', JSON.stringify(th)); } catch (e) {}
    if (window.__themeRedraw) window.__themeRedraw();
  }
  apply();
  { const s = $('#aodsw'), ac = $('#aodcard'); if (s){ let on = true; try { on = localStorage.getItem('collied_aod') !== 'off'; } catch (e) {} s.checked = on; if (ac) ac.hidden = !on; s.onchange = () => { try { localStorage.setItem('collied_aod', s.checked ? 'on' : 'off'); } catch (e) {} if (ac) ac.hidden = !s.checked; if (!s.checked && window.__aod && window.__aod.on) window.__aod.set(false); };
    const paint = () => { let d = 300; try { d = +localStorage.getItem('collied_aoddeg') || 300; } catch (e) {} document.querySelectorAll('#t-aod button').forEach(b => b.classList.toggle('on', +b.dataset.d === d)); }; paint();
    document.querySelectorAll('#t-aod button').forEach(b => b.onclick = () => { try { localStorage.setItem('collied_aoddeg', b.dataset.d); } catch (e) {} paint(); }); } }
  const fs = $('#fadesw'); fs.checked = fadeOn; fs.onchange = () => { fadeOn = fs.checked; try { localStorage.setItem('collied_fade', fadeOn ? 'on' : 'off'); } catch (e) {} };
})();

// ================= v1.6 + v2.50 update check (fixed compare + daily peak-listening-hour alert) =================
(function(){
  const btn = $('#updbtn'), info = $('#updinfo'), sched = $('#updsched'), chg = $('#updrepo');
  const parseV = v => { const s = String(v || '').trim().replace(/^v/i, ''); const [core, pre = ''] = s.split('-', 2); return { nums: core.split('.').map(x => parseInt(x, 10) || 0), pre }; };
  const newer = (tagA, tagB) => {
    const a = parseV(tagA), b = parseV(tagB);
    for (let i = 0; i < Math.max(a.nums.length, b.nums.length); i++){ const x = a.nums[i] || 0, y = b.nums[i] || 0; if (x !== y) return x > y; }
    if (a.pre && !b.pre) return false;
    if (!a.pre && b.pre) return true;
    return a.pre > b.pre;
  };
  const DEFAULT_REPO = 'Devoloper7-gif/Collied-';
  const getRepo = () => { try { return localStorage.getItem('collied_repo') || DEFAULT_REPO; } catch (e) { return DEFAULT_REPO; } };
  const ok = r => /^[\w.-]+\/[\w.-]+$/.test(r);
  const fmtHr = hr => ((hr % 12) || 12) + (hr < 12 ? ' AM' : ' PM');
  const paintSched = (extra) => {
    if (!sched) return;
    const hr = window.__peakWeekHour ? window.__peakWeekHour() : 20;
    let last = 0; try { last = +localStorage.getItem('collied_upd_last') || 0; } catch (e) {}
    sched.textContent = 'Auto-check: daily · Update alerts around ' + fmtHr(hr) + ' (your peak listening hour this week)' + (last ? ' · Last checked ' + new Date(last).toLocaleDateString(LOC()) : '') + (extra ? ' · ' + extra : '');
  };
  function nextPeakTimestamp(){
    const hr = window.__peakWeekHour ? window.__peakWeekHour() : 20;
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(hr);
    if (d.getTime() <= Date.now() + 60000) d.setDate(d.getDate() + 1);
    return { at: d.getTime(), hr };
  }
  async function checkUpdates(manual){
    let repo = getRepo();
    if (!ok(repo)){ if (manual) repo = await ask(); if (!repo){ if (manual) info.textContent = 'Set the repo first, like yourname/collied'; return { ok: false }; } }
    if (manual){ info.textContent = 'Checking…'; btn.disabled = true; }
    try {
      if (!onlineOK()){ if (manual) info.textContent = 'Online features are turned off in Settings > Advanced.'; return { ok: false, offline: true }; }
      const updUrl = 'https://api.github.com/repos/' + repo + '/releases/latest';
      let status = 0, j = null;
      try {
        const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        const to = ctrl ? setTimeout(() => ctrl.abort(), 12000) : 0;
        try {
          const r = await fetch(updUrl, { headers: { Accept: 'application/vnd.github+json' }, signal: ctrl ? ctrl.signal : undefined });
          status = r.status;
          if (r.ok) j = await r.json();
        } finally { if (to) clearTimeout(to); }
      } catch (fe) {
        if (HTTP){
          const nr = await HTTP.request({ url: updUrl, method: 'GET', responseType: 'json', headers: { Accept: 'application/vnd.github+json' } });
          status = nr.status || 0;
          j = typeof nr.data === 'string' ? JSON.parse(nr.data) : nr.data;
        } else throw fe;
      }
      try { localStorage.setItem('collied_upd_last', String(Date.now())); } catch (e) {}
      if (status === 404){ if (manual) info.textContent = 'No release found in ' + repo + ' yet.'; paintSched(); return { ok: true, hasUpdate: false }; }
      if (status === 403){ if (manual) info.textContent = 'GitHub rate limit reached. Try again in a few minutes.'; return { ok: false }; }
      if (status < 200 || status >= 300 || !j){ if (manual) info.textContent = 'GitHub returned HTTP ' + (status || 'error') + '.'; return { ok: false }; }
      const tag = String(j.tag_name || '').trim(), apk = (j.assets || []).find(a => /\.apk$/i.test(a.name));
      const href = (apk && apk.browser_download_url) || j.html_url || '';
      const hasUpdate = !!tag && newer(tag, VERSION);
      if (hasUpdate){
        if (manual){
          info.innerHTML = '';
          const t = document.createElement('div'); t.textContent = 'New version ' + tag + ' is out (you have ' + VERSION + ').'; info.appendChild(t);
          if (typeof href === 'string' && /^https:\/\//i.test(href)){
            const a = document.createElement('a'); a.className = 'btn pri'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.href = href; a.textContent = apk ? 'Download APK' : 'Open release page'; info.appendChild(a);
          }
          const n = document.createElement('div'); n.className = 'note'; n.textContent = 'Open the downloaded file to install over this app. Your songs and stats stay.'; info.appendChild(n);
        }
        // Schedule daily update notification for the user's most listening hour of the week (once per tag)
        let prevTag = ''; try { prevTag = localStorage.getItem('collied_upd_notified') || ''; } catch (e) {}
        if (!manual && prevTag !== tag){
          const np = nextPeakTimestamp();
          const body = 'Collied ' + tag + ' is ready (you have ' + VERSION + '). Tap to open the release page.';
          const safeUrl = /^https:\/\//i.test(href) ? href : '';
          try { localStorage.setItem('collied_upd_notified', tag); localStorage.setItem('collied_upd_alert_at', String(np.at)); localStorage.setItem('collied_upd_url', safeUrl); } catch (e) {}
          if (NPM && NPM.scheduleAlert){
            NPM.scheduleAlert({ at: np.at, id: 9250, title: 'Collied ' + tag + ' update available', body, url: safeUrl }).catch(() => {});
            paintSched(tag + ' alert set for ' + fmtHr(np.hr));
          } else {
            toast('Update ' + tag + ' is available!', 'View', () => { if (safeUrl) window.open(safeUrl, '_blank', 'noopener'); });
            paintSched(tag + ' available');
          }
        } else {
          paintSched();
        }
      } else {
        if (manual) info.textContent = 'You are on the latest version (' + VERSION + ').';
        try { localStorage.removeItem('collied_upd_alert_at'); localStorage.removeItem('collied_upd_url'); } catch (e) {}
        if (NPM && NPM.cancelAlert) NPM.cancelAlert({ id: 9250 }).catch(() => {});
        paintSched();
      }
      return { ok: true, hasUpdate, tag, url: href };
    } catch (e) {
      if (manual) info.textContent = 'Could not check: ' + ((e && e.name === 'AbortError') ? 'timed out' : 'check your internet connection.');
      return { ok: false };
    } finally {
      if (manual) btn.disabled = false;
    }
  }
  async function ask(){ const r = ((await asyncPrompt('GitHub repo, like yourname/collied', getRepo())) || '').trim(); if (!ok(r)) return ''; try { localStorage.setItem('collied_repo', r); } catch (e) {} return r; }
  if (chg) chg.onclick = async () => { const r = await ask(); info.textContent = r ? 'Repo saved: ' + r : 'Not saved. Write it like yourname/collied'; };
  if (btn) btn.onclick = () => checkUpdates(true);
  const aboutBtn = document.querySelector('#snav button[data-g="about"]');
  if (aboutBtn) aboutBtn.addEventListener('click', () => paintSched());
  const autoDaily = () => {
    try {
      const prevTag = localStorage.getItem('collied_upd_notified') || '';
      const alertAt = +localStorage.getItem('collied_upd_alert_at') || 0;
      if (prevTag && !newer(prevTag, VERSION)){
        localStorage.removeItem('collied_upd_alert_at'); localStorage.removeItem('collied_upd_url');
      } else if (prevTag && alertAt > Date.now() && NPM && NPM.scheduleAlert){
        const url = localStorage.getItem('collied_upd_url') || '';
        NPM.scheduleAlert({ at: alertAt, id: 9250, title: 'Collied ' + prevTag + ' update available', body: 'Collied ' + prevTag + ' is ready (you have ' + VERSION + '). Tap to open the release page.', url: /^https:\/\//i.test(url) ? url : '' }).catch(() => {});
      }
      if (!onlineOK() || !navigator.onLine) return;
      const last = +localStorage.getItem('collied_upd_last') || 0;
      if (Date.now() - last < 864e5) { paintSched(); return; }
      checkUpdates(false);
    } catch (e) {}
  };
  paintSched();
  setTimeout(autoDaily, 5500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoDaily(); });
  window.__checkUpdates = checkUpdates;
})();

// ================= v1.7 Android: system media notification, lock screen, headset buttons =================
(function(){
  if (!NATIVE) return;
  let MC = null, mcErr = '', lastAct = '', lastAt = 0; try { MC = (Capacitor.Plugins && Capacitor.Plugins.MediaControl) || (Capacitor.registerPlugin ? Capacitor.registerPlugin('MediaControl') : null); } catch (e) { window.__mc = { fail: String(e) }; return; }
  if (!MC){ window.__mc = { fail: 'MediaControl is not on Capacitor.Plugins' }; return; }
  let lastKey = '', asked = false;
  const keyOf = t => t.id + ':' + (t.art ? t.art.length : 0);
  function push(){
    const t = queue[qi]; if (!t) return;
    const o = { playing: !audio.paused, position: audio.currentTime || 0, duration: isFinite(audio.duration) ? audio.duration : (t.dur || 0), speed: prefs.speed || 1, shuffle: !!shuffle, repeat: repeat | 0 };
    const k = keyOf(t);
    if (k !== lastKey){ lastKey = k; o.meta = true; o.title = t.title || ''; o.artist = t.artist || ''; o.album = t.album || ''; o.art = t.art || ''; }
    try { MC.update(o).catch(e => { mcErr = 'update: ' + String((e && e.message) || e); lastKey = ''; }); } catch (e) { mcErr = 'update: ' + e; lastKey = ''; }
  }
  window.__mc = { MC, push: force => { if (force) lastKey = ''; push(); }, err: () => mcErr, last: () => lastAct ? lastAct + ' (' + Math.round((Date.now() - lastAt) / 1000) + 's ago)' : 'none' };
  ['play', 'pause', 'seeked', 'ratechange', 'loadedmetadata', 'durationchange'].forEach(ev => audio.addEventListener(ev, push));
  audio.addEventListener('play', () => { if (!asked){ asked = true; try { Promise.resolve(MC.requestNotif()).then(() => { lastKey = ''; push(); }).catch(e => { mcErr = 'permission: ' + String((e && e.message) || e); }); } catch (e) {}
    setTimeout(async () => {   // tell the truth on screen if the system notification did not come up
      try { const s = await MC.status(); if (!s.serviceUp || s.posted === false || s.lastError) toast('Media notification problem: ' + (s.lastError || (!s.serviceUp ? 'service not running' : 'not posted')) + '. See Backup > Media notification.'); } catch (e) { toast('Media plugin not reachable. See Backup > Media notification.'); }
    }, 4000); } });
  audio.addEventListener('timeupdate', () => { const t = queue[qi]; if (t && keyOf(t) !== lastKey) push(); });   // cover arrived later
  $('#f-shuf').addEventListener('click', () => setTimeout(push, 30));
  $('#f-rep').addEventListener('click', () => setTimeout(push, 30));
  try {
    { const hs = $('#hpsw'); let on = false; try { on = localStorage.getItem('collied_hp') === 'on'; } catch (x) {} hs.checked = on;
      const send = () => { try { MC.hp({ on: hs.checked }); } catch (x) {} };
      hs.onchange = () => { try { localStorage.setItem('collied_hp', hs.checked ? 'on' : 'off'); } catch (x) {} send(); }; send(); }
    setTimeout(() => { try { MC.pending().then(r => { if (r && r.play) setTimeout(() => { if (audio.paused) toggle(); }, 600); }).catch(() => {}); } catch (x) {} }, 1400);   // play was pressed in the notification while the app was closed
    MC.addListener('action', e => {
      lastAct = (e && e.name) || ''; lastAt = Date.now();
      switch (e && e.name){
        case 'play': if (audio.paused){ if (audio.error || audio.ended) { try { audio.load(); } catch (x) {} } toggle(); } break;
        case 'pause': if (!audio.paused) audio.pause(); break;
        case 'next': next(false); break;
        case 'prev': prev(); break;
        case 'seek': audio.currentTime = Math.max(0, e.position || 0); break;
        case 'shuffle': $('#f-shuf').click(); break;
        case 'repeat': $('#f-rep').click(); break;
        case 'back': if (!backAction()){ try { MC.minimize(); } catch (x) {} } break;
      }
    });
  } catch (e) {}
})();

// ================= v1.7.1 lighter drawing while the big player is open =================
(function(){
  const full = $('#full'); let tm = 0;
  const sync = () => {
    clearTimeout(tm);
    // v2.5.1: the page behind must be visible the whole time the player slides away. Show it again instantly, with no fade-in (the old fade made the Library look like it restarted)
    if (full.hidden || full.classList.contains('dragging') || full.classList.contains('closing')){ document.body.classList.remove('fullopen', 'reveal'); return; }
    tm = setTimeout(() => { if (!full.hidden && !full.classList.contains('dragging') && !full.classList.contains('closing')) document.body.classList.add('fullopen'); }, 380);
  };
  new MutationObserver(sync).observe(full, { attributes: true, attributeFilter: ['class', 'hidden'] });
  const art = $('#f-art'); art.addEventListener('animationend', () => art.classList.remove('swap', 'dtap'));
})();

// ================= v1.7.2 media notification check (Backup tab) =================
(function(){
  const btn = $('#mcbtn'), out = $('#mcinfo'); if (!btn) return;
  btn.onclick = async () => {
    const L = []; out.textContent = 'Checking...';
    L.push('Native app: ' + (NATIVE ? 'yes' : 'no (this is the browser version, no system notification here)'));
    const m = window.__mc;
    if (!NATIVE){ out.textContent = L.join('\n'); return; }
    if (!m || m.fail || !m.MC){ L.push('Plugin: NOT reachable ' + ((m && m.fail) || '')); out.textContent = L.join('\n'); return; }
    try { if (queue[qi]){ m.push(true); await new Promise(r => setTimeout(r, 900)); } else L.push('Play a song first, then check again.'); } catch (e) {}
    try {
      const s = await m.MC.status();
      L.push('Plugin: reachable');
      L.push('Android: ' + s.sdk + ' | notifications allowed: ' + (s.notifAllowed ? 'yes' : 'NO'));
      L.push('Channel importance: ' + (s.channel === undefined ? '-' : s.channel) + ' (0 = blocked)');
      L.push('Updates received: ' + s.updates + ' | service running: ' + (s.serviceUp ? 'yes' : 'NO') + ' | refreshes: ' + s.refreshes);
      L.push('Notification posted: ' + (s.posted === undefined ? '-' : (s.posted ? 'yes' : 'NO')) + ' | cover in it: ' + (s.hasArt ? 'yes' : 'no'));
      L.push('Headset keys received: ' + s.keys + ' | sent to the app: ' + s.emitted);
      L.push('Player: ' + (audio.isNative ? 'native (ExoPlayer)' : 'web audio') + (audio.lastErr ? ' | ' + audio.lastErr : ''));
      L.push('Last button from notification: ' + (s.lastAct || 'none') + ' | handled by the app: ' + m.last());
      if (s.lastError) L.push('Native error: ' + s.lastError);
    } catch (e) { L.push('Plugin call failed: ' + String((e && e.message) || e)); }
    if (m.err()) L.push('App error: ' + m.err());
    out.textContent = L.join('\n');
  };
})();

// ================= v1.8 header: slides away when you scroll down, comes back when you scroll up =================
(function(){
  const hd = $('#top'); let last = 0, raf = 0, hid = false;
  const yOf = t => (!t || t === document || t === document.documentElement || t === document.body) ? (window.scrollY || document.documentElement.scrollTop || 0) : t.scrollTop;
  window.addEventListener('scroll', e => {
    const t = e.target; if (t && t.closest && t.closest('#full,#sheet,#lyr')) return;
    if (raf) return; raf = requestAnimationFrame(() => {
      raf = 0; const y = yOf(t), d = y - last; last = y;
      if (y < 24 || d < -6){ if (hid){ hid = false; hd.classList.remove('away'); } }
      else if (d > 6 && y > 60){ if (!hid){ hid = true; hd.classList.add('away'); } }
    });
  }, { capture: true, passive: true });
  document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => { hid = false; last = 0; hd.classList.remove('away'); }));
})();

// ================= v2.0 settings: native player switch, quick settings tile, glow permission =================
(function(){
  const sw = $('#nativesw'); let on = true; try { on = localStorage.getItem('collied_native') !== 'off'; } catch (e) {} sw.checked = on;
  sw.onchange = () => { try { localStorage.setItem('collied_native', sw.checked ? 'on' : 'off'); } catch (e) {} toast('Close the app and open it again to apply'); };
  const tb = $('#tilebtn'), rb = $('#recbtn'), nat = !!NPM;
  $('#natnote').textContent = nat ? 'Native ExoPlayer is active.' : 'Using browser audio.';
  tb.hidden = !nat; if (rb) rb.hidden = true;
  tb.onclick = () => { NPM.addTile().then(r => { const c = r && r.result; toast(c === 2 ? 'Tile added to quick settings' : c === 1 ? 'Tile is already there' : c === -1 ? 'Open the quick settings editor and drag Collied in' : 'Not added'); }).catch(() => toast('Open the quick settings editor and drag Collied in')); };
  if (rb) rb.onclick = () => { toast('Lyrics glow now works without microphone permission'); };
})();

// ---- v2.6 System sheet: phone volume + a bass bar (no equalizer, no other effects)
(function(){
  let sysOn = true, bass = 0, info = { vol: 0, max: 15 }; try { sysOn = localStorage.getItem('collied_sysvol') !== 'off'; } catch (e) {}   // v2.19: bass, echo, reverb and spatial are remembered per song (like speed), not globally
  const sv = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let bt = 0; const sendBass = () => { clearTimeout(bt); bt = setTimeout(() => { if (NPM && NPM.setBass) NPM.setBass({ v: bass }).catch(() => {}); else webDsp(); }, 60); };
  const poll = async () => { if (!NPM) return; try { const r = await NPM.audioInfo(); if (r && r.max){ info = r; } } catch (e) {} };
  // echo + reverb: each button goes Off -> Low -> Mid -> High -> Off; remembered
  const LV = [0, 30, 60, 90], LN = ['Off', 'Low', 'Mid', 'High'];
  const fxv = { echo: 0, reverb: 0, wide: 0 };
  let fxs = {}, fxFor = null;
  const saveFx = () => { const t = queue[qi]; if (!t) return; const e = { b: bass, e: fxv.echo, r: fxv.reverb, w: fxv.wide }; if (!(e.b || e.e || e.r || e.w)) delete fxs[t.id]; else fxs[t.id] = e; kvSet('fxs', fxs).catch(() => {}); };
  window.__fxDrop = id => { if (fxs[id]){ delete fxs[id]; kvSet('fxs', fxs).catch(() => {}); } };
  const sendFx = () => { if (NPM && NPM.setFx) NPM.setFx({ e: fxv.echo, r: fxv.reverb }).catch(() => {}); else webDsp(); };
  const sendWide = () => { if (NPM){ if (NPM.setWide) NPM.setWide({ v: fxv.wide }).catch(() => {}); } else webDsp(); };
  // ---- v2.30 unified browser Web Audio DSP: Bass Boost + Echo + Convolver Reverb + 150Hz Linkwitz-Riley Spatial Audio ----
  let wg = null;
  function makeIR(ctx){
    const sr = ctx.sampleRate, len = Math.floor(sr * 2.1), buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++){ const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.7); }
    return buf;
  }
  function webDsp(){
    if (NPM) return;
    const anyOn = bass > 0 || fxv.echo > 0 || fxv.reverb > 0 || fxv.wide > 0;
    try {
      if (!wg){
        if (!anyOn) return;
        const wa = window.__wa || (window.__wa = { ctx: null, src: null });
        const ctx = wa.ctx || (wa.ctx = new (window.AudioContext || window.webkitAudioContext)());
        const src = wa.src || (wa.src = ctx.createMediaElementSource(audio));
        try { src.disconnect(ctx.destination); } catch (e) {}
        const g = x => { const n = ctx.createGain(); n.gain.value = x; return n; };
        const bq = (type, freq) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq || 150; f.Q.value = 0.70710678; return f; };
        // Stage 1: Bass boost (lowshelf @ 80Hz)
        const bassF = ctx.createBiquadFilter(); bassF.type = 'lowshelf'; bassF.frequency.value = 80; bassF.gain.value = 0;
        src.connect(bassF);
        // Stage 2: Echo + Reverb parallel sends
        const fxOut = g(1); bassF.connect(fxOut);
        const del = ctx.createDelay(1.0); del.delayTime.value = 0.32;
        const delFb = g(0.38), delWet = g(0);
        bassF.connect(del); del.connect(delFb); delFb.connect(del); del.connect(delWet); delWet.connect(fxOut);
        const conv = ctx.createConvolver(); conv.buffer = makeIR(ctx);
        const revWet = g(0); bassF.connect(conv); conv.connect(revWet); revWet.connect(fxOut);
        // Stage 3: 150 Hz 4th-order Linkwitz-Riley Spatial Audio
        const dry = g(1), wet = g(0), sp = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(2);
        fxOut.connect(dry); dry.connect(ctx.destination); fxOut.connect(sp);
        const chain = (ch, type) => { const x = bq(type, 150), y = bq(type, 150); sp.connect(x, ch); x.connect(y); return y; };
        const lowL = chain(0, 'lowpass'), lowR = chain(1, 'lowpass'), hiL = chain(0, 'highpass'), hiR = chain(1, 'highpass');
        const lowSum = g(0.5); lowL.connect(lowSum); lowR.connect(lowSum);
        const fL = g(1), fR = g(1); lowSum.connect(fL); lowSum.connect(fR);
        const hLL = g(1), hRL = g(0), hLR = g(0), hRR = g(1);
        hiL.connect(hLL); hiR.connect(hRL); hiL.connect(hLR); hiR.connect(hRR);
        hLL.connect(fL); hRL.connect(fL); hLR.connect(fR); hRR.connect(fR);
        fL.connect(mg, 0, 0); fR.connect(mg, 0, 1); mg.connect(wet); wet.connect(ctx.destination);
        wg = { ctx, bassF, delWet, revWet, dry, wet, hLL, hRL, hLR, hRR, fL, fR };
      }
      const ctx = wg.ctx; if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime, v = fxv.wide;
      wg.bassF.gain.setTargetAtTime((bass / 100) * 11, t, 0.04);
      wg.delWet.gain.setTargetAtTime((fxv.echo / 100) * 0.55, t, 0.04);
      wg.revWet.gain.setTargetAtTime((fxv.reverb / 100) * 0.72, t, 0.04);
      const w = 1 + v / 100 * 0.9, a = (1 + w) / 2, b = (1 - w) / 2, c = 1 / (1 + 0.2 * (w - 1));
      wg.hLL.gain.setTargetAtTime(a, t, 0.03); wg.hRR.gain.setTargetAtTime(a, t, 0.03); wg.hRL.gain.setTargetAtTime(b, t, 0.03); wg.hLR.gain.setTargetAtTime(b, t, 0.03);
      wg.fL.gain.setTargetAtTime(c, t, 0.03); wg.fR.gain.setTargetAtTime(c, t, 0.03);
      wg.wet.gain.setTargetAtTime(v > 0 ? 1 : 0, t, 0.03); wg.dry.gain.setTargetAtTime(v > 0 ? 0 : 1, t, 0.03);
    } catch (e) {}
  }
  const chip = () => $('#f-dev').classList.toggle('on', bass > 0 || fxv.echo > 0 || fxv.reverb > 0 || fxv.wide > 0);
  chip(); if (bass > 0){ sendBass(); audio.addEventListener('playing', sendBass); } sendFx(); audio.addEventListener('playing', () => { if (fxv.echo || fxv.reverb) sendFx(); }); sendWide(); audio.addEventListener('playing', () => { if (fxv.wide) sendWide(); });
  const applyFx = () => { const t = queue[qi], id = t ? t.id : null; if (id === fxFor) return; fxFor = id; const e = (t && fxs[t.id]) || {}; bass = e.b || 0; fxv.echo = e.e || 0; fxv.reverb = e.r || 0; fxv.wide = e.w || 0; chip(); sendBass(); sendFx(); sendWide(); };   // a song with nothing saved plays clean
  kvGet('fxs').then(v => { fxs = v || {}; fxFor = null; applyFx(); }).catch(() => {});
  audio.addEventListener('loadstart', applyFx); audio.addEventListener('advance', () => setTimeout(applyFx, 0));   // v2.14: same Spatial audio for every song, also after the first set
  function slider(box, cls, label, icon, get, set, max, fmtv){
    const el = document.createElement('div'); el.className = 'sl2 ' + cls; el.innerHTML = '<i></i><span>' + IC(icon) + label + '</span><b></b>'; box.appendChild(el);
    const paint = () => { const M = typeof max === 'function' ? max() : max, p = get() / M; el.querySelector('i').style.width = (p * 100) + '%'; el.querySelector('b').textContent = fmtv(get()); };
    let on = false; el._drag = () => on; const mv = e => { const r = el.getBoundingClientRect(); const ov = e.clientX > r.right ? e.clientX - r.right : e.clientX < r.left ? e.clientX - r.left : 0; el.style.setProperty('--ov', (Math.max(-70, Math.min(70, ov)) / 70).toFixed(3)); const v = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (typeof max === 'function' ? max() : max)); if (v !== get()){ set(v); paint(); } };
    el.addEventListener('pointerdown', e => { on = true; el.classList.add('grip'); try { el.setPointerCapture(e.pointerId); } catch (x) {} mv(e); e.stopPropagation(); });
    el.addEventListener('pointermove', e => { if (on) mv(e); }); const rel = () => { on = false; el.classList.remove('grip'); el.style.setProperty('--ov', '0'); }; el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel);
    paint(); el.repaint = paint; return el;
  }
  // ---- Spatial audio screen: Stereo (sound from both ears) or Spatial (wide, 360 degree picture). Drives the Wide effect.
  let spaEl = null;
  function spaBuild(){
    const el = document.createElement('div'); el.id = 'spa'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Spatial audio');
    const ico = {
      back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      stereo: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="5" fill="currentColor"/><path d="M12 15a14 14 0 000 18M6 11a21 21 0 000 26M36 15a14 14 0 010 18M42 11a21 21 0 010 26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      spatial: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="5" fill="currentColor"/><ellipse cx="24" cy="10" rx="9" ry="3.6" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="24" cy="38" rx="9" ry="3.6" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="9" cy="24" rx="3.6" ry="9" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="39" cy="24" rx="3.6" ry="9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'
    };
    let rings = ''; for (let i = 0; i < 6; i++) rings += '<i class="ring" style="--a:' + (i * 60) + 'deg;--y:' + (i % 2 ? 46 : -46) + 'px;--d:' + (i * 0.35) + 's"></i>';
    el.innerHTML =
      '<div class="spa-top"><button class="spa-back" aria-label="Back">' + ico.back + '</button><h2>Spatial audio</h2></div>' +
      '<div class="spa-stage"><div class="spa-halo"></div>' +
        '<div class="spa-wv l"><i></i><i></i><i></i></div><div class="spa-wv r"><i></i><i></i><i></i></div>' +
        '<div class="spa-3d"><div class="spa-orb">' + rings + '</div></div>' +
        '<div class="spa-head"><i class="ear l"></i><i class="ear r"></i><b></b></div></div>' +
      '<div class="spa-side"><div class="spa-cap"><b></b><span></span></div>' +
      '<div class="spa-modes"><button data-m="stereo"><i>' + ico.stereo + '</i><span>Stereo</span></button><button data-m="spatial"><i>' + ico.spatial + '</i><span>Spatial</span></button></div>' +
      '<div class="spa-str"><button data-v="30">Low</button><button data-v="60">Mid</button><button data-v="90">High</button></div>' +
      '<p class="spa-note">Spatial audio here is a wide-stereo effect made by Collied. The bass below 150 Hz stays in the centre; voices and instruments spread around you. Best with headphones. It does not follow your head. If your phone has its own Spatial audio, keep only one of them on.</p>' + '</div>';
    document.body.appendChild(el); return el;
  }
  function spaOpen(onChange){
    if (!spaEl) spaEl = spaBuild(); const el = spaEl;
    let last = 60; try { last = +localStorage.getItem('collied_widelv') || 60; } catch (e) {}
    const paint = () => {
      const on = fxv.wide > 0; el.dataset.m = on ? 'spatial' : 'stereo'; el.dataset.lv = String(on ? fxv.wide : last);
      el.querySelectorAll('.spa-modes button').forEach(b => b.classList.toggle('on', b.dataset.m === el.dataset.m));
      el.querySelectorAll('.spa-str button').forEach(b => { b.classList.toggle('on', on && +b.dataset.v === fxv.wide); b.disabled = !on; });
      el.querySelector('.spa-cap b').textContent = on ? 'Spatial' : 'Stereo';
      el.querySelector('.spa-cap span').textContent = on ? 'Sound surrounds you in 360 degrees. The bass stays in the centre.' : 'Sound comes from your left and right ear only.';
      el.setAttribute('aria-label', 'Spatial audio');
      if (onChange) onChange();
    };
    const apply = v => { fxv.wide = v; saveFx(); if (v > 0){ last = v; sv('collied_widelv', String(v)); } chip(); sendWide(); paint(); try { buzz(10); } catch (e) {} el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
    el.querySelectorAll('.spa-modes button').forEach(b => b.onclick = () => { const want = b.dataset.m === 'spatial' ? last : 0; if (want !== fxv.wide) apply(want); });
    el.querySelectorAll('.spa-str button').forEach(b => b.onclick = () => { if (!b.disabled && +b.dataset.v !== fxv.wide) apply(+b.dataset.v); });
    paint(); el.hidden = false; el.classList.remove('closing'); void el.offsetWidth; el.classList.add('open');
    let done = false;
    const close = () => { if (done) return; done = true; el.classList.remove('open'); if (noAnim()){ el.hidden = true; return; } el.classList.add('closing'); setTimeout(() => { if (!el.classList.contains('open')){ el.hidden = true; el.classList.remove('closing'); } }, 260); };
    pushUI(close); el.querySelector('.spa-back').onclick = () => popUI();
  }
  $('#f-dev').onclick = () => sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'System' }));
    let vs;
    if (NPM){
      const row = document.createElement('div'); row.className = 'sysrow'; row.innerHTML = '<div><b>Use phone volume</b><small>Tick to change the phone volume from here</small></div><button class="tg2' + (sysOn ? ' on' : '') + '" aria-label="Use phone volume"></button>'; box.appendChild(row);
      vs = slider(box, sysOn ? '' : 'off', 'Volume', 'speaker', () => info.vol || 0, v => { info.vol = v; NPM.setVolume({ v }).catch(() => {}); }, () => info.max || 15, v => Math.round(v / (info.max || 15) * 100) + '%');
      row.querySelector('.tg2').onclick = e => { sysOn = !sysOn; sv('collied_sysvol', sysOn ? 'on' : 'off'); e.currentTarget.classList.toggle('on', sysOn); vs.classList.toggle('off', !sysOn); };
    } else {
      vs = slider(box, '', 'Volume', 'speaker', () => Math.round(userVol * 100), v => { userVol = v / 100; audio.volume = targetVol(); sv('collied_vol', String(userVol)); }, 100, v => v + '%');
    }
    box.appendChild(Object.assign(document.createElement('div'), { className: 'bgap', textContent: 'Bass' }));
    slider(box, 'bass', 'Bass', 'wave', () => bass, v => { bass = v; chip(); sendBass(); saveFx(); }, 100, v => v + '%');
    box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: NPM ? 'Only a bass boost, kept far from the volume bar. It uses the phone\'s own bass effect and some phones do not support it. 0% leaves your phone\'s sound untouched (keep it at 0% if you use Dolby).' : 'Player volume and bass boost run directly in the browser.' }));
    const fr = document.createElement('div'); fr.className = 'fxrow'; box.appendChild(fr);
    [['echo', 'Echo'], ['reverb', 'Reverb']].forEach(([k, n]) => {
      const b = document.createElement('button'); b.className = 'btn fxb'; fr.appendChild(b);
      const paint = () => { const i = Math.max(0, LV.indexOf(fxv[k])); b.innerHTML = '<b>' + n + '</b><small>' + LN[i] + '</small>'; b.classList.toggle('on', i > 0); };
      b.onclick = () => { const i = (Math.max(0, LV.indexOf(fxv[k])) + 1) % 4; fxv[k] = LV[i]; saveFx(); paint(); chip(); sendFx(); };
      paint();
    });
    box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Echo and reverb are made inside Collied (Web Audio in browser, custom DSP in Android app). Tap to step Off, Low, Mid, High.' }));
    const sp = document.createElement('button'); sp.className = 'btn spabtn'; box.appendChild(sp);
    const spPaint = () => { sp.innerHTML = '<span class="spi">' + IC('wave') + '</span><span><b>Spatial audio</b><small>' + (fxv.wide > 0 ? LN[Math.max(0, LV.indexOf(fxv.wide))] : 'Off') + '</small></span><i class="chev"></i>'; sp.classList.toggle('on', fxv.wide > 0); }; spPaint();
    sp.onclick = () => spaOpen(spPaint);
    if (!NPM) return;
    opt(box, 'Switch output device', async () => { const r = await NPM.openOutput().catch(() => null); if (!r || !r.ok) toast('Could not open the output panel'); }, true, { icon: 'speaker' });
    poll().then(() => vs.repaint());
    const iv = setInterval(async () => { if (!document.body.contains(vs)){ clearInterval(iv); return; } if (vs._drag()) return; await poll(); vs.repaint(); }, 400);   // follows the phone's volume buttons
  });
})();

// ---- keep the screen on while the big lyrics page is open
(function(){
  const pg = $('#lpage'); let lock = null;
  const want = () => !pg.hidden || !!(window.__aod && window.__aod.on);
  async function apply(){
    const on = want();
    if (NPM && NPM.keepAwake){ try { NPM.keepAwake({ on }); } catch (e) {} }
    try {
      if (on && !lock && navigator.wakeLock && document.visibilityState === 'visible'){ lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!on && lock){ const l = lock; lock = null; await l.release(); }
    } catch (e) { lock = null; }
  }
  new MutationObserver(apply).observe(pg, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && want()) apply(); });
  window.__awake = { get on(){ return want(); }, apply };
})();

// ---- plays that Android finished while the page was asleep: take them from the native log (skips ones already recorded)
let draining = false;
async function drainNativePlays(){
  if (!NPM || !NPM.npDrain || draining) return;
  draining = true;
  try {
    const r = await NPM.npDrain(); const list = (r && r.items) || []; let n = 0;
    const bh = master ? master.hist : [];
    const touched = new Map();
    for (const e of list){
      const t = tracks.find(x => x.id === e.id); if (!t || !e.dur) continue;
      const rec = { songId: String(t.sid), songTitle: t.title, artistName: t.artist, albumName: t.album || 'Collied', durationMs: e.dur, startTimestamp: e.end - e.dur, endTimestamp: e.end, timestamp: e.end, listenedMs: e.dur, src: 'collied' };
      if (local.some(l => samePlay(l, rec)) || bh.some(b => samePlay(b, rec))) continue;
      local.push(rec); n++; touched.set(t.sid, t.title);
    }
    if (n){ cCache = null; await kvSet('local', local); touched.forEach((title, sid) => checkMilestone(sid, title)); if ($('#tab-stats').classList.contains('active')) renderStats(); }
  } catch (e) {}
  finally { draining = false; }
}
setTimeout(drainNativePlays, 3500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(drainNativePlays, 1500); });

{ const sw = $('#abmemsw'); sw.checked = abMem; sw.onchange = () => { abMem = sw.checked; try { localStorage.setItem('collied_abmem', abMem ? 'on' : 'off'); } catch (e) {} const t = queue[qi]; ab = abFor(t); abPaint(); toast(abMem ? 'A-B will be remembered per song' : 'A-B will not start by itself'); }; }

// ---- settings groups (one open at a time, remembered) + appearance
(function(){
  const sn = $('#snav'), sbs = [...sn.querySelectorAll('button')], sgs = [...document.querySelectorAll('#tab-set .sgroup')]; let sl = ''; try { sl = localStorage.getItem('collied_sg') || ''; } catch (e) {}
  const showSg = g => {
    if (!sbs.some(b => b.dataset.g === g)) g = 'player';
    sbs.forEach(b => b.classList.toggle('on', b.dataset.g === g)); sgs.forEach(x => { x.hidden = x.dataset.g !== g; });
    const on = sbs.find(b => b.dataset.g === g); if (on && on.offsetWidth){ sn.style.setProperty('--px', on.offsetLeft + 'px'); sn.style.setProperty('--pw', on.offsetWidth + 'px'); }
    try { localStorage.setItem('collied_sg', g); } catch (e) {}
  };
  sbs.forEach(b => b.onclick = () => showSg(b.dataset.g)); showSg(sl);
  window.__settingsShown = () => showSg(sbs.find(b => b.classList.contains('on')).dataset.g);
  let cfg = {}; try { cfg = JSON.parse(localStorage.getItem('collied_ap') || '{}') || {}; } catch (e) {}
  const get = (k, d) => cfg[k] == null ? d : cfg[k];
  // v2.48: static rounded-capsule convex-lens normal maps for Liquid Silver glass (generated once, zero touch jitter)
  (function initLensMaps(){
    const mp = document.getElementById('lg-map-pill'), mc = document.getElementById('lg-map-circle');
    if (!mp && !mc) return;
    const makeLens = (w, h, r, bezel) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'); if (!ctx) return '';
      const img = ctx.createImageData(w, h), d = img.data;
      const hw = w / 2, hh = h / 2, rx = Math.max(1, hw - r), ry = Math.max(1, hh - r);
      for (let y = 0; y < h; y++){
        for (let x = 0; x < w; x++){
          const px = x + 0.5 - hw, py = y + 0.5 - hh;
          const qx = Math.abs(px) - rx, qy = Math.abs(py) - ry;
          const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
          const di = -sd; let R = 128, G = 128;
          if (di >= 0 && di < bezel){
            let nx = 0, ny = 0;
            if (qx > 0 && qy > 0){ const l = Math.hypot(qx, qy) || 1; nx = (qx / l) * Math.sign(px); ny = (qy / l) * Math.sign(py); }
            else if (qx > qy) nx = Math.sign(px);
            else ny = Math.sign(py);
            const m = Math.pow(1 - di / bezel, 2.2);
            R = Math.round(128 - nx * m * 120); G = Math.round(128 - ny * m * 120);
          }
          const i = (y * w + x) * 4;
          d[i] = Math.max(0, Math.min(255, R)); d[i + 1] = Math.max(0, Math.min(255, G)); d[i + 2] = 128; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL('image/png');
    };
    if (mp) mp.setAttribute('href', makeLens(320, 74, 26, 18));
    if (mc) mc.setAttribute('href', makeLens(52, 52, 26, 16));
  })();
  const sliders = [['gl-blur', 'blur', 14, 'v-blur', v => v + ' px'], ['gl-tint', 'tint', 13, 'v-tint', v => v + '%'], ['gl-edge', 'edge', 120, 'v-edge', v => v + '%'], ['gl-bend', 'bend', 16, 'v-bend', v => String(v)], ['so-int', 'soft', 100, 'v-soft', v => v + '%'], ['so-rad', 'rad', 16, 'v-rad', v => v + ' px']];
  const save = () => { try { localStorage.setItem('collied_ap', JSON.stringify(cfg)); } catch (e) {} window.__ap && window.__ap(); };
  const surf = () => { let v = 'glass'; try { v = localStorage.getItem('collied_surf') || 'glass'; } catch (e) {} return v; };
  const miniBg = () => { let v = 'match'; try { v = localStorage.getItem('collied_mini_bg') || 'match'; } catch (e) {} return ['match','solid','frosted','clear'].includes(v) ? v : 'match'; };
  let tuneOpen = false;
  const tb = $('#surftune');
  const paint = () => {
    const sv = surf(), mb = miniBg();
    document.querySelectorAll('#t-surf button').forEach(b => b.classList.toggle('on', b.dataset.s === sv));
    document.querySelectorAll('#t-minibg button').forEach(b => b.classList.toggle('on', b.dataset.mb === mb));
    const hasGlass = sv === 'glass' || mb === 'frosted' || mb === 'clear';
    if (tb){ tb.hidden = !hasGlass && sv === 'flat'; tb.classList.toggle('open', tuneOpen); }
    $('#glbox').hidden = !tuneOpen || !hasGlass; $('#sobox').hidden = !tuneOpen || sv !== 'soft';
    sliders.forEach(x => { const el = $('#' + x[0]); el.value = get(x[1], x[2]); $('#' + x[3]).textContent = x[4](+el.value); });
  };
  if (tb) tb.onclick = () => { tuneOpen = !tuneOpen; paint(); };
  sliders.forEach(x => { const el = $('#' + x[0]); el.oninput = () => { cfg[x[1]] = +el.value; $('#' + x[3]).textContent = x[4](+el.value); save(); }; });
  document.querySelectorAll('#t-surf button').forEach(b => b.onclick = () => { try { localStorage.setItem('collied_surf', b.dataset.s); } catch (e) {} window.__ap && window.__ap(); paint(); });
  document.querySelectorAll('#t-minibg button').forEach(b => b.onclick = () => { try { localStorage.setItem('collied_mini_bg', b.dataset.mb); } catch (e) {} window.__ap && window.__ap(); paint(); buzz(6); });
  $('#surfreset').onclick = () => { cfg = {}; tuneOpen = false; try { localStorage.removeItem('collied_ap'); localStorage.removeItem('collied_mini_bg'); localStorage.setItem('collied_surf', 'glass'); } catch (e) {} window.__ap && window.__ap(); paint(); toast('Appearance reset'); };
  paint();
})();


// ================= v2.6 island mini player (wave follows the music) + big player extras =================
(function(){
  const mini = $('#mini'), cv = $('#m-wave'), cx = cv.getContext('2d'), N = 120, WAVE_MAX_SEC = 720, WAVE_MAX_BYTES = 28 * 1024 * 1024;
  let open = false, idle = 0, wv = new Array(N).fill(0), wcnt = new Array(N).fill(0), rw = null, rwLo = 0, rwHi = 1, wid = null, dirty = 0, seeking = false, ml = 0, longMode = false;
  const okWave = arr => Array.isArray(arr) && arr.length === N && arr.some(v => Number.isFinite(+v) && +v > 0);
  const setRw = arr => {
    rw = arr;
    if (arr && arr.length){
      const so = arr.slice().sort((x, y) => x - y);
      rwLo = so[Math.floor(so.length * 0.12)];
      rwHi = Math.max(rwLo + 0.08, so[Math.floor(so.length * 0.96)]);
    } else { rwLo = 0; rwHi = 1; }
    if (window.__applyNormFromWave) window.__applyNormFromWave(arr);
  };
  window.__hasRealWave = () => !!(rw && rw.length);
  window.__waveLevelAt = p => {
    if (!rw || !rw.length) return 0;
    const f = Math.min(rw.length - 1, Math.max(0, p * (rw.length - 1)));
    const i = Math.floor(f), j = Math.min(rw.length - 1, i + 1), t = f - i;
    const raw = rw[i] * (1 - t) + rw[j] * t;
    const span = Math.max(0.08, rwHi - rwLo);
    return Math.min(1, Math.max(0, (raw - rwLo) / span));
  };
  let vc = {}, vcCls = '';
  const pr = () => queue[qi];
  const isLong = (t, liveDur) => {
    if (!t) return false;
    const d = liveDur && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (t.dur || 0);
    if (d > WAVE_MAX_SEC) return true;
    if (t.size && t.size > WAVE_MAX_BYTES) return true;
    return false;
  };
  const cssVar = (k, fb) => {
    const cls = document.documentElement.className;
    if (cls !== vcCls){ vc = {}; vcCls = cls; }
    if (vc[k] === undefined) vc[k] = getComputedStyle(document.documentElement).getPropertyValue(k).trim() || fb;
    return vc[k];
  };
  const drawBar = (ctx, w, h, p, thick, rad) => {
    const ac = cssVar('--ac', '#c8ff3d'), trk = cssVar('--track', 'rgba(255,255,255,.22)'), head = cssVar('--tx', '#fff');
    const pad = rad + 2, bw = Math.max(10, w - pad * 2), y = (h - thick) / 2, x = pad + bw * p;
    const rrect = (rx, ry, rw2, rh2, rr) => {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(rx, ry, rw2, rh2, rr);
      else ctx.rect(rx, ry, rw2, rh2);
      ctx.fill();
    };
    ctx.globalAlpha = 1;
    ctx.fillStyle = trk; rrect(pad, y, bw, thick, thick / 2);
    if (p > 0){ ctx.fillStyle = ac; rrect(pad, y, Math.max(thick, bw * p), thick, thick / 2); }
    ctx.fillStyle = head;
    if (!seeking && !bdrag){ ctx.shadowColor = ac; ctx.shadowBlur = 7; }
    ctx.beginPath(); ctx.arc(x, h / 2, rad, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  };
  const want = () => { window.__waveOn = !mini.hidden && !longMode && !rw && !audio.paused && !document.hidden; if (window.__glow) window.__glow.kick(); };
  window.__wantWave = want;
  const setOpen = o => { open = o; mini.classList.toggle('open', o); document.body.classList.toggle('mini-open', o); clearTimeout(idle); if (o){ idle = setTimeout(() => setOpen(false), 8000); checkWave(); } draw(); };
  const pos = () => { const d = audio.duration; return d > 0 && isFinite(d) ? Math.min(1, Math.max(0, audio.currentTime / d)) : 0; };
  const bad = {}, inflight = {};   // transient decode failures allow up to 2 retries; inflight prevents duplicate decodes
  const checkWave = () => { if (wid && !rw && !longMode && !inflight[wid] && (bad[wid] || 0) < 2) realWave(wid); };
  window.__checkWave = checkWave;
  async function decodeWaveJS(blob){
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!OAC && !AC) throw new Error('no audio ctx');
    const raw = await blob.arrayBuffer();
    if (!raw || !raw.byteLength) throw new Error('empty blob');
    const ctx = OAC ? new OAC(1, 1, 44100) : new AC();
    try {
      const ab = await new Promise((res, rej) => {
        try {
          const p = ctx.decodeAudioData(raw, res, rej);
          if (p && p.then) p.then(res, rej);
        } catch (e) { rej(e); }
      });
      const len = ab.length, ch = Math.max(1, ab.numberOfChannels);
      if (!len || len < N) throw new Error('short audio');
      const bsz = len / N, stride = Math.max(1, Math.floor(bsz / 1200));
      const chans = [];
      for (let c = 0; c < ch; c++) chans.push(ab.getChannelData(c));
      const r = new Array(N); let mx = 0;
      for (let i = 0; i < N; i++){
        const s0 = Math.floor(i * bsz), s1 = Math.min(len, Math.floor((i + 1) * bsz));
        let acc = 0, cnt = 0;
        for (let k = s0; k < s1; k += stride){
          let v = 0; for (let c = 0; c < ch; c++) v += chans[c][k];
          v /= ch; acc += v * v; cnt++;
        }
        r[i] = cnt ? Math.sqrt(acc / cnt) : 0;
        if (r[i] > mx) mx = r[i];
      }
      if (mx <= 1e-9) throw new Error('silent');
      return r.map(v => Math.round(v / mx * 100));
    } finally {
      if (!OAC && ctx && ctx.close) ctx.close().catch(() => {});
    }
  }
  async function loadWave(){
    const t = pr(); const id = t ? t.id : null;
    if (id === wid){ checkWave(); return; }
    if (wid && !longMode && dirty > 20){ const k = 'wv:' + wid, a = wv.map(v => Math.round(v * 100)); kvSet(k, a).catch(() => {}); }
    wid = id; dirty = 0; wv = new Array(N).fill(0); wcnt = new Array(N).fill(0); setRw(null); longMode = isLong(t, false);
    if (id && !longMode){
      try { const a = await kvGet('wv:' + id); if (wid === id && !longMode && Array.isArray(a) && a.length === N) wv = a.map(v => v / 100); } catch (e) {}
    }
    want(); draw(); if (window.__paintBig) window.__paintBig();
    if (id && !longMode) realWave(id);
  }
  window.__loadWave = loadWave;
  async function realWave(id){   // true amplitude wave (<= 12 min & <= 28 MB only to protect RAM)
    if (!id || inflight[id]) return;
    inflight[id] = 1;
    try {
      const t = pr(); if (!t || t.id !== id || isLong(t, false)){ if (wid === id){ longMode = true; setRw(null); want(); draw(); if (window.__paintBig) window.__paintBig(); } return; }
      let a = await kvGet('wr:' + id);
      if (!okWave(a)){
        if (a != null) kvDel('wr:' + id).catch(() => {});
        if ((bad[id] || 0) >= 2) return;
        const f = await trGet(id); if (!f) return;
        const sz = (f.blob && f.blob.size) || f.size || t.size || 0;
        const dur = (isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (f.dur || t.dur || 0));
        if (sz > WAVE_MAX_BYTES || (dur && dur > WAVE_MAX_SEC)){ if (wid === id){ longMode = true; setRw(null); want(); draw(); if (window.__paintBig) window.__paintBig(); } return; }
        a = null;
        if (NPM){
          try {
            await audio.prep(id, f);
            const r = await NPM.npWave({ id, n: N, dur });
            if (r && okWave(r.w)) a = r.w;
            else throw new Error('empty native wave');
          } catch (ne) {
            window.__waveErr = id + ': native: ' + ((ne && ne.message) || ne);
          }
        }
        if (!okWave(a)){
          let bl = f.blob || null;
          if (!bl && f.uri && sz <= 18 * 1024 * 1024) bl = await trBlob(t).catch(() => null);
          if (bl) a = await decodeWaveJS(bl);
        }
        if (!okWave(a)) throw new Error('bad wave');
        kvSet('wr:' + id, a).catch(() => {});
        delete bad[id];
      }
      if (wid === id && !longMode){ setRw(a.map(v => Math.min(1, Math.max(0, (+v || 0) / 100)))); draw(); if (window.__paintBig) window.__paintBig(); if (window.__wantWave) window.__wantWave(); }
    } catch (e) {
      bad[id] = (bad[id] || 0) + 1;
      window.__waveErr = id + ': ' + ((e && e.message) || e);
    } finally {
      delete inflight[id];
    }
  }
  function checkLong(){
    const t = pr();
    if (t && !longMode && isLong(t, true)){ longMode = true; setRw(null); dirty = 0; want(); draw(); if (window.__paintBig) window.__paintBig(); }
    else if (t && !longMode && !rw) checkWave();
  }
  ['loadedmetadata', 'durationchange'].forEach(ev => audio.addEventListener(ev, checkLong));
  function draw(){
    if (!open){ return; }
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)){ cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, w, h);
    const p = pos(), d = audio.duration || 0;
    $('#m-cur').textContent = fmt(audio.currentTime); $('#m-left').textContent = '-' + fmt(Math.max(0, d - audio.currentTime));
    if (longMode){ drawBar(cx, w, h, p, 4, 5.5); return; }
    const idx = Math.min(N - 1, Math.floor(p * N)), st = w / N, bw = Math.max(1.5, st * 0.58);
    const ac = cssVar('--ac', '#c8ff3d'), dim = cssVar('--wave-dim', '#4a4a55'), idleC = cssVar('--wave-idle', '#34343d'), head = cssVar('--tx', '#fff');
    if (rw){   // real wave: whole song visible, played part bright, rest dim; contrast stretched so quiet songs are not flat
      const span = rwHi - rwLo;
      for (let i = 0; i < N; i++){
        const x = i * st + (st - bw) / 2, q = Math.min(1, Math.max(0, (rw[i] - rwLo) / span)), bh = Math.max(3, (0.12 + 0.88 * q) * (h - 6));
        cx.fillStyle = i <= idx ? ac : dim; cx.globalAlpha = i === idx ? 1 : i < idx ? 0.92 : 0.8; cx.fillRect(x, (h - bh) / 2, bw, bh);
      }
      cx.globalAlpha = 1; const px2 = Math.min(w - 2, p * w); cx.fillStyle = head; if (!seeking){ cx.shadowColor = ac; cx.shadowBlur = 8; } cx.fillRect(px2 - 1.5, 2, 3, h - 4); cx.shadowBlur = 0; return;
    }
    const nz = []; for (let i = 0; i <= idx; i++) if (wv[i] > 0) nz.push(wv[i]);
    let lo = 0, hi = 0.25;
    if (nz.length >= 8){ nz.sort((x, y) => x - y); lo = nz[Math.floor(nz.length * 0.1)]; hi = Math.max(lo + 0.12, nz[Math.floor(nz.length * 0.96)]); }
    else if (nz.length){ hi = Math.max(0.25, Math.max(...nz)); }
    const span = hi - lo;
    for (let i = 0; i < N; i++){
      const x = i * st + (st - bw) / 2;
      if (i <= idx){ const q = wv[i] > 0 ? Math.min(1, Math.max(0, (wv[i] - lo) / span)) : 0; const bh = Math.max(3, (0.14 + 0.86 * Math.pow(q, 0.85)) * (h - 6)); cx.fillStyle = ac; cx.globalAlpha = i === idx ? 1 : 0.9; cx.fillRect(x, (h - bh) / 2, bw, bh); }
      else { cx.fillStyle = idleC; cx.globalAlpha = 1; cx.fillRect(x, h / 2 - 1.5, bw, 3); }
    }
    cx.globalAlpha = 1; const px = Math.min(w - 2, p * w); cx.fillStyle = head; if (!seeking){ cx.shadowColor = ac; cx.shadowBlur = 8; } cx.fillRect(px - 1.5, 2, 3, h - 4); cx.shadowBlur = 0;
  }
  // ---- big player: wave or clean single progress bar (> 12 min) ----
  const bc = $('#f-wave'), bx = bc.getContext('2d'), fl = $('#full'), fsk = $('#f-seek');
  let bdrag = false, bkey = '', bl = 0;
  function paintBig(force){
    const w = bc.clientWidth, h = bc.clientHeight; if (!w || !h) return;
    const p = bdrag ? fsk.value / 1000 : pos(), ac = cssVar('--ac', '#c8ff3d');
    const key = [w, h, Math.round(p * 3000), longMode ? 'L' : (rw ? 1 : 0), dirty, wid, ac, document.documentElement.className].join('|');
    if (!force && key === bkey) return; bkey = key;
    const r = window.devicePixelRatio || 1; if (bc.width !== Math.round(w * r) || bc.height !== Math.round(h * r)){ bc.width = Math.round(w * r); bc.height = Math.round(h * r); }
    bx.setTransform(r, 0, 0, r, 0, 0); bx.clearRect(0, 0, w, h);
    if (longMode){ drawBar(bx, w, h, p, 5, 7); return; }
    const dim = cssVar('--wave-dim', 'rgba(255,255,255,.34)'), head = cssVar('--tx', '#fff'), st = w / N, bw = Math.max(1.6, st * 0.58), idx = Math.min(N - 1, Math.floor(p * N));
    let a = rw, lo = rwLo, hi = rwHi;
    if (!rw){
      a = wv;
      const nz = []; for (let i = 0; i < N; i++) if (wv[i] > 0) nz.push(wv[i]);
      if (nz.length >= 8){ nz.sort((x, y) => x - y); lo = nz[Math.floor(nz.length * 0.1)]; hi = Math.max(lo + 0.12, nz[Math.floor(nz.length * 0.96)]); }
      else { lo = 0; hi = Math.max(0.25, nz.length ? Math.max(...nz) : 0.25); }
    }
    const span = hi - lo;
    for (let i = 0; i < N; i++){
      const x = i * st + (st - bw) / 2, q = Math.min(1, Math.max(0, (a[i] - lo) / span)), known = rw || a[i] > 0, bh = known ? Math.max(4, (0.12 + 0.88 * q) * (h - 6)) : 4;
      bx.fillStyle = i <= idx ? ac : dim; bx.globalAlpha = i === idx ? 1 : i < idx ? 0.95 : 0.85; bx.fillRect(x, (h - bh) / 2, bw, bh);
    }
    bx.globalAlpha = 1; const px = Math.min(w - 2, p * w); bx.fillStyle = head; if (!bdrag){ bx.shadowColor = ac; bx.shadowBlur = 8; } bx.fillRect(px - 1.5, 1, 3, h - 2); bx.shadowBlur = 0;
  }
  function bigLoop(){ bl = 0; if (fl.hidden) return; paintBig(); if (audio.paused && !bdrag) return; bl = requestAnimationFrame(bigLoop); }   // rests while paused
  window.__paintBig = () => { bkey = ''; if (!fl.hidden) paintBig(); };
  window.__themeRedraw = () => { vc = {}; vcCls = ''; bkey = ''; if (!fl.hidden) paintBig(true); draw(); };
  audio.addEventListener('play', () => { if (!fl.hidden && !bl) bl = requestAnimationFrame(bigLoop); });
  audio.addEventListener('timeupdate', () => { if (!fl.hidden && audio.paused) paintBig(); });
  new MutationObserver(() => { if (!fl.hidden && !bl){ bkey = ''; bl = requestAnimationFrame(bigLoop); } }).observe(fl, { attributes: true, attributeFilter: ['hidden'] });
  const tipEl = $('#wave-tip'); let lastTipSec = -1;
  const showTip = (rc, frac, sec) => {
    if (!tipEl || !isFinite(sec)) return;
    const vw = window.innerWidth || 390;
    const tx = Math.max(38, Math.min(vw - 38, rc.left + frac * rc.width));
    const ty = Math.max(42, rc.top - 10);
    tipEl.textContent = fmt(sec);
    tipEl.style.left = tx + 'px';
    tipEl.style.top = ty + 'px';
    tipEl.hidden = false;
    const whole = Math.floor(sec);
    if (whole !== lastTipSec){ lastTipSec = whole; buzz(4); }
  };
  const hideTip = () => { if (tipEl) tipEl.hidden = true; lastTipSec = -1; };
  const bseek = e => { const rc = bc.getBoundingClientRect(), v = Math.min(1, Math.max(0, (e.clientX - rc.left) / rc.width)); fsk.value = Math.round(v * 1000); fsk.dispatchEvent(new Event('input', { bubbles: true })); const d = audio.duration || 0; if (d > 0) showTip(rc, v, v * d); paintBig(); };
  bc.addEventListener('pointerdown', e => { bdrag = true; try { bc.setPointerCapture(e.pointerId); } catch (x) {} bseek(e); });
  bc.addEventListener('pointermove', e => { if (bdrag) bseek(e); });
  const bend = () => { if (!bdrag) return; bdrag = false; hideTip(); fsk.dispatchEvent(new Event('change', { bubbles: true })); bkey = ''; paintBig(true); };
  bc.addEventListener('pointerup', bend); bc.addEventListener('pointercancel', bend);
  window.__lvCb = v => {
    ml += (v - ml) * 0.6; mini.style.setProperty('--ml', ml.toFixed(2));
    if (!longMode && !rw && audio.duration > 0 && !seeking){
      const i = Math.min(N - 1, Math.floor(pos() * N));
      const n = Math.min(12, wcnt[i] + 1);
      wcnt[i] = n;
      wv[i] = wv[i] === 0 ? v : wv[i] + (v - wv[i]) / n;
      dirty++;
    }
    draw();
  };
  audio.addEventListener('timeupdate', () => { if (open && audio.paused) draw(); else if (open && !window.__waveOn) draw(); });
  audio.addEventListener('play', () => { want(); checkWave(); }); audio.addEventListener('playing', () => { want(); checkWave(); });
  ['pause', 'ended', 'emptied'].forEach(ev => audio.addEventListener(ev, () => { mini.style.setProperty('--ml', '0'); want(); draw(); }));
  document.addEventListener('visibilitychange', want);
  new MutationObserver(want).observe(mini, { attributes: true, attributeFilter: ['hidden'] }); new MutationObserver(want).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const state = () => { mini.classList.toggle('paused', audio.paused); mini.classList.toggle('playing', !audio.paused); };
  ['play', 'playing', 'pause', 'ended', 'emptied'].forEach(ev => audio.addEventListener(ev, state)); state();
  // track change: save the wave of the old song, load the new one
  new MutationObserver(() => { loadWave(); }).observe($('#m-title'), { childList: true, characterData: true, subtree: true });
  setInterval(() => { if (!longMode && dirty > 20 && wid && audio.paused){ kvSet('wv:' + wid, wv.map(v => Math.round(v * 100))).catch(() => {}); dirty = 0; } }, 15000);
  // taps: directly open the full player (no 90px jump under the finger causing accidental seeks)
  mini.onclick = e => {
    if (mini._swiped) return;
    if (e.target && e.target.closest && e.target.closest('button, #m-wave')) return;
    clearTimeout(idle);
    if (open) setOpen(false);
    openFull();
  };
  // gestures on the bar: left = next song, right = previous song, up = expand wave / open full, down = close wave
  let sw = null; const sh = 'transform .34s cubic-bezier(.22,1,.36,1), opacity .25s';
  mini.addEventListener('pointerdown', e => { if (e.target.closest('#m-wave,#m-play')) { sw = null; return; } sw = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, m: null }; });
  mini.addEventListener('pointermove', e => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.m){ if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.4) sw.m = 'h'; else if (Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.2) sw.m = 'v'; else return; mini._swiped = true; clearTimeout(idle); }
    mini.style.transition = 'none'; sw.dx = dx; sw.dy = dy;
    if (sw.m === 'h'){ mini.style.transform = 'translateX(' + (dx * 0.45) + 'px)'; mini.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 400)); }
    else { const lim = open ? (dy > 0 ? dy : dy * 0.3) : (dy < 0 ? dy * 0.5 : dy * 0.15); mini.style.transform = 'translateY(' + lim * 0.6 + 'px)'; }
  });
  const swEnd = () => {
    if (!sw) return; const s = sw; sw = null; if (!s.m) return;
    setTimeout(() => { mini._swiped = false; }, 80); mini.style.transition = sh;
    if (s.m === 'v'){
      mini.style.transform = '';
      if (s.dy < -38){ if (open){ setOpen(false); openFull(); } else setOpen(true); }
      else if (s.dy > 38 && open) setOpen(false);
      else if (open) idle = setTimeout(() => setOpen(false), 8000);
      setTimeout(() => { mini.style.transition = ''; }, 360); return;
    }
    if (Math.abs(s.dx) > 55){
      const dir = s.dx < 0 ? 1 : -1; mini.style.transition = 'transform .16s ease-in, opacity .16s'; mini.style.transform = 'translateX(' + (-dir * 70) + 'px)'; mini.style.opacity = '0';
      setTimeout(() => { if (dir > 0) next(false); else prev(); mini.style.transition = 'none'; mini.style.transform = 'translateX(' + (dir * 70) + 'px)'; void mini.offsetWidth; mini.style.transition = sh; mini.style.transform = ''; mini.style.opacity = ''; setTimeout(() => { mini.style.transition = ''; }, 340); }, 160);
    } else { mini.style.transform = ''; mini.style.opacity = ''; setTimeout(() => { mini.style.transition = ''; }, 340); }
  };
  mini.addEventListener('pointerup', swEnd); mini.addEventListener('pointercancel', swEnd);
  // wave: tap or drag to seek (the playhead bar follows your finger)
  const sk = e => { const r = cv.getBoundingClientRect(); const d = audio.duration; if (!(d > 0)) return; const frac = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), sec = Math.min(d - 0.05, frac * d); audio.currentTime = sec; showTip(r, frac, sec); draw(); };
  cv.addEventListener('pointerdown', e => { seeking = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} sk(e); clearTimeout(idle); e.stopPropagation(); });
  cv.addEventListener('pointermove', e => { if (seeking) sk(e); });
  const se = () => { if (seeking){ seeking = false; hideTip(); idle = setTimeout(() => setOpen(false), 8000); } };
  cv.addEventListener('pointerup', se); cv.addEventListener('pointercancel', se);
  cv.addEventListener('click', e => e.stopPropagation());
  loadWave(); want();

  // ---- big player: heart, queue button, seek bar fill
  const fav = $('#f-fav'), hb = $('#f-heart');
  const syncH = () => hb.classList.toggle('on', fav.classList.contains('on'));
  new MutationObserver(syncH).observe(fav, { attributes: true, attributeFilter: ['class'] }); syncH();
  hb.onclick = e => { e.stopPropagation(); const t = pr(); if (!t) return; const was = hb.classList.contains('on'); toggleFav(t); hb.classList.remove('pop'); void hb.offsetWidth; hb.classList.add('pop'); buzz(was ? 6 : 14); if (!was && !document.documentElement.classList.contains('noanim')) sparkle(hb); };
  $('#f-qtop').onclick = () => queueSheet();
})();


// ================= v2.11 language: redraw what depends on the language (dates, lists, stats) =================
window.addEventListener('collied-lang', () => {
  try { renderList(); } catch (e) {}
  try { renderStats(); } catch (e) {}
  try { info(); } catch (e) {}
});


/* ================= v2.15: music folder auto-scan + "Open with" (Android app only) ================= */
(function(){
  const MC = (typeof NPM !== 'undefined' && NPM) || (() => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() ? C.Plugins.MediaControl : null; } catch (e) { return null; } })();
  const isApp = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const L = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, S = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const info = $('#fldinfo'); let busy = false, lastScan = 0, folder = null;
  const seen = new Set((() => { try { return JSON.parse(L('collied_fseen') || '[]'); } catch (e) { return []; } })());
  const saveSeen = () => S('collied_fseen', JSON.stringify([...seen].slice(-30000)));
  const fileOf = async (path, name, type) => { const url = (Capacitor.convertFileSrc ? Capacitor.convertFileSrc(path) : path); const r = await fetch(url); if (!r.ok) throw new Error('read'); const b = await r.blob(); return new File([b], name, { type: type || b.type || 'audio/mpeg' }); };
  const paint = (extra) => {
    const sw = $('#fldsw'); sw.checked = L('collied_fscan') !== 'off';
    $('#fldnow').hidden = $('#fldstop').hidden = $('#fldfree').hidden = !folder;
    const fm = $('#fldmiss'); if (fm) fm.hidden = !folder || !tracks.some(t => t.uri);
    $('#frefsw').checked = refMode();
    if (!isApp || !MC){ info.textContent = 'Folder scan works in the installed Android app.'; $('#fldpick').disabled = true; sw.disabled = true; $('#fldnow').hidden = $('#fldstop').hidden = true; return; }
    info.textContent = folder ? ('Folder: ' + folder.name + (folder.held === false ? ' - permission lost, choose it again' : '') + (extra ? ' · ' + extra : '')) : 'Pick a folder. New songs you put in it are added every time you open Collied.';
  };
  async function scan(manual){
    if (!MC || !folder || busy) return; if (folder.held === false){ if (manual) toast('Choose the folder again'); return; }
    busy = true; lastScan = Date.now();
    try {
      if (manual) toast('Scanning folder…');
      const r = await MC.scanFolder(); const files = (r && r.files) || [];
      const haveIds = new Set(tracks.map(t => t.id));
      let skipped = 0;
      const fresh = files.filter(f => {
        const id = hid(f.name + '|' + f.size);
        if (isExcludedFile(f.name, f.uri)){ skipped++; return false; }
        return !seen.has(id) && !haveIds.has(id);
      });
      files.forEach(f => { const id = hid(f.name + '|' + f.size); if (haveIds.has(id)) seen.add(id); });
      if (!fresh.length){ saveSeen(); paint(files.length + ' songs' + (skipped ? ', ' + skipped + ' excluded' : ', nothing new')); if (manual) toast(skipped ? ('No new songs (' + skipped + ' excluded)') : 'No new songs'); busy = false; return; }
      let done = 0;
      for (let i = 0; i < fresh.length; i += 8){
        const part = fresh.slice(i, i + 8), got = [];
        for (const f of part){ try { const fl = await imp(async () => { const d = await MC.fetchDoc({ uri: f.uri, name: f.name }); return fileOf(d.path, f.name); }); fl.__uri = f.uri; got.push(fl); } catch (e) {} seen.add(hid(f.name + '|' + f.size)); }
        await addFilesList(got); done += got.length; try { await imp(() => MC.dropImport()); } catch (e) {}
      }
      saveSeen(); paint(done + ' new added');
    } catch (e) {
      const m = String(e && (e.message || e)); if (/lost/.test(m)){ folder.held = false; paint(); } else if (manual) toast('Could not scan the folder');
    }
    busy = false;
  }
  async function load(){ if (!MC || !MC.getFolder) { paint(); return; } try { const f = await MC.getFolder(); folder = f && f.uri ? f : null; } catch (e) { folder = null; } paint(); }
  $('#fldpick').onclick = async () => {
    if (!MC) return; try { const f = await MC.pickFolder(); folder = { uri: f.uri, name: f.name, held: true }; seen.clear(); S('collied_fscan', L('collied_fscan') || 'on'); paint(); scan(true); } catch (e) { if (!/cancel/i.test(String(e && (e.message || e)))) toast('Could not open the folder picker'); }
  };
  $('#fldsw').onchange = e => { S('collied_fscan', e.target.checked ? 'on' : 'off'); };
  $('#frefsw').onchange = e => { S('collied_fref', e.target.checked ? 'on' : 'off'); };
  // songs already copied into Collied -> switch them to their original file in the music folder and delete Collied's own copy
  $('#fldfree').onclick = async () => {
    if (!MC || !folder || busy) return; if (folder.held === false){ toast('Choose the folder again'); return; }
    busy = true;
    try {
      toast('Checking…');
      const r = await MC.scanFolder(), byId = {}; ((r && r.files) || []).forEach(f => { byId[hid(f.name + '|' + f.size)] = f; });
      const cand = []; for (const t of tracks){ if (t.uri || !byId[t.id]) continue; const rec = await trGet(t.id).catch(() => null); if (rec && rec.blob) cand.push([t, byId[t.id], rec]); }
      if (!cand.length){ toast('Nothing to free: no stored song matches a file in the folder'); busy = false; return; }
      const mb = Math.round(cand.reduce((a, c) => a + c[1].size, 0) / 1048576);
      if (!confirm(cand.length + ' songs are stored twice: in your folder and inside Collied (about ' + mb + ' MB).\n\nCollied will delete its own copies and play the originals from "' + folder.name + '". If you later move or delete an original file, that song stops playing until you put it back.\n\nContinue?')){ busy = false; return; }
      let ok = 0, freed = 0;
      for (const [t, f, rec] of cand){
        try {
          const q = await MC.npRef({ id: t.id, uri: f.uri, size: f.size }); if (!q || !q.ok) continue;
          const nr = Object.assign({}, rec); delete nr.blob; nr.uri = f.uri; nr.size = f.size; await trPut(nr);
          t.uri = f.uri; t.size = f.size; await MC.npDrop({ id: t.id, copy: true }); ok++; freed += f.size;
        } catch (e) {}
      }
      toast(ok ? 'Freed about ' + Math.round(freed / 1048576) + ' MB (' + ok + ' songs now play from the original files)' : 'Could not switch any song');
      if (ok < cand.length) toast((cand.length - ok) + ' songs were left as they were');
    } catch (e) { toast('Could not check the folder'); }
    busy = false;
  };
  $('#fldnow').onclick = () => scan(true);
  const fldMiss = $('#fldmiss');
  if (fldMiss) fldMiss.onclick = async () => {
    if (!MC || !folder || busy) return;
    if (folder.held === false){ toast('Choose the folder again'); return; }
    busy = true;
    try {
      toast('Checking…');
      const r = await MC.scanFolder(), ids = new Set(((r && r.files) || []).map(f => hid(f.name + '|' + f.size)));
      const miss = tracks.filter(t => t.uri && !ids.has(t.id));
      if (!miss.length){ toast('All original files are present'); busy = false; return; }
      sheet((box, close) => {
        box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Missing original files' }));
        box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: miss.length + ' songs could not be found in "' + folder.name + '". Removing them keeps your stats.' }));
        miss.slice(0, 60).forEach(t => {
          const row = document.createElement('div'); row.className = 'row';
          row.innerHTML = '<div class="rt"><b></b><span></span></div>';
          $('b', row).textContent = t.title; $('span', row).textContent = t.artist;
          box.appendChild(row);
        });
        const rm = document.createElement('button'); rm.className = 'btn danger'; rm.textContent = 'Remove missing from Collied';
        rm.onclick = async () => {
          for (const t of miss) await dropTrack(t);
          close(); renderList(); paint(); toast('Removed ' + miss.length + ' missing songs');
        };
        box.appendChild(rm);
      });
    } catch (e) { toast('Could not check the folder'); }
    busy = false;
  };
  $('#fldstop').onclick = async () => { if (!confirm('Stop watching this folder? Songs already added stay.' + (tracks.some(t => t.uri) ? ' Songs that play from their original files keep working.' : ''))) return; try { await MC.forgetFolder(); } catch (e) {} folder = null; seen.clear(); saveSeen(); paint(); toast('Folder removed'); };
  // every app open (and when you come back to the app, at most every 30 seconds)
  load().then(() => { if (folder && L('collied_fscan') !== 'off') setTimeout(() => scan(false), 2500); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && folder && L('collied_fscan') !== 'off' && Date.now() - lastScan > 30000) scan(false); });

  // "Open with" / Share from another app: copy it into Collied and play it
  async function openIncoming(){
    if (!MC || !MC.takeOpen) return;
    let o; try { o = await MC.takeOpen(); } catch (e) { return; } if (!o || !o.uri) return;
    try {
      const nm = o.name || 'Song.mp3'; toast('Opening ' + nm + '…');
      const f = await imp(async () => { try { const d = await MC.fetchDoc({ uri: o.uri, name: nm }); return await fileOf(d.path, nm); } finally { try { await MC.dropImport(); } catch (e) {} } });
      const id = hid(f.name + '|' + f.size);
      if (!tracks.some(t => t.id === id)) await addFilesList([f]);
      seen.add(id); saveSeen();
      const list = tracks.slice().sort(byTitle), i = list.findIndex(t => t.id === id);
      if (i >= 0){ playList(list, i); } else toast('Could not add this file');
    } catch (e) { toast('Could not open this file'); }
  }
  if (MC && MC.addListener){ try { MC.addListener('openfile', () => openIncoming()); } catch (e) {} }
  setTimeout(openIncoming, 1200);
})();


/* ================= v2.16: Lyrics editor (Settings > Advanced, or More > Edit lyrics…) ================= */
(function(){
  let el = null, S = null, timer = 0;
  const q = s => el.querySelector(s);
  const cs = t => Math.max(0, Math.round(t * 100));
  const fmtT = t => { if (t == null) return '--:--.--'; const c = cs(t); return Math.floor(c / 6000) + ':' + String(Math.floor(c % 6000 / 100)).padStart(2, '0') + '.' + String(c % 100).padStart(2, '0'); };
  const tag = t => { const c = cs(t); return '[' + String(Math.floor(c / 6000)).padStart(2, '0') + ':' + String(Math.floor(c % 6000 / 100)).padStart(2, '0') + '.' + String(c % 100).padStart(2, '0') + ']'; };
  const parseT = s => { const m = /^\s*(?:(\d+):)?(\d+(?:[.,]\d+)?)\s*$/.exec(String(s)); return m ? (m[1] ? +m[1] * 60 : 0) + parseFloat(m[2].replace(',', '.')) : null; };
  const toLrc = L => L.filter(l => l.t != null).slice().sort((a, b) => a.t - b.t).map(l => tag(l.t) + l.x).join('\n');
  // lines <-> text
  function fromText(text){
    const out = [];
    String(text || '').split(/\r?\n/).forEach(line => {
      const tags = [...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)], x = line.replace(/\[[^\]]*\]/g, '').trim();
      if (tags.length) tags.forEach(m => out.push({ t: (+m[1]) * 60 + parseFloat(m[2].replace(':', '.')), x }));
      else if (x) out.push({ t: null, x });
    });
    return out;
  }
  const fromStore = c => { if (!c) return []; const off = c.off || 0; if (c.synced) return fromText(c.synced).map(l => ({ t: l.t == null ? null : Math.max(0, l.t - off), x: l.x })); return fromText(c.plain); };
  const snap = () => { S.undo.push(JSON.stringify(S.L)); if (S.undo.length > 40) S.undo.shift(); S.dirty = true; };
  const bad = i => { const l = S.L[i]; if (l.t == null) return false; for (let k = i - 1; k >= 0; k--) if (S.L[k].t != null) return S.L[k].t > l.t + 0.0001; return false; };

  function build(){
    const e = document.createElement('div'); e.id = 'led'; e.hidden = true;
    e.innerHTML =
      '<div class="le-top"><button class="le-back" aria-label="Back">' + IC('left') + '</button><div class="le-ti" data-noi18n><b></b><span></span></div><button class="le-back le-help" aria-label="How to sync (manual)">' + IC('info') + '</button><button class="btn pri le-save">Save</button></div>' +
      '<div class="le-play"><button class="le-b" data-a="m5">-5s</button><button class="le-pp" aria-label="Play or pause"></button><button class="le-b" data-a="p5">+5s</button><span class="le-tm" data-noi18n>0:00.0</span><input type="range" class="le-seek" min="0" max="1000" value="0" aria-label="Position"></div>' +
      '<div class="le-tools"><button data-a="sync">Sync mode</button><button data-a="undo">Undo</button><button data-a="shift">Shift times</button><button data-a="spread">Spread evenly</button><button data-a="sort">Sort by time</button><button data-a="paste">Paste text</button><button data-a="online">Fetch online</button><button data-a="copy">Copy as .lrc</button><button data-a="follow">Follow</button></div>' +
      '<div class="le-info"></div><div class="le-list"></div>' +
      '<div class="le-hint" hidden>Play the song. Tap Stamp the moment the next line starts.</div><div class="le-sync" hidden><button class="le-prev" aria-label="Previous line">' + IC('left') + '</button><div class="le-nx"><small>Next line</small><b data-noi18n></b></div><button class="le-lead"></button><button class="le-stamp">Stamp</button></div>';
    document.body.appendChild(e); return e;
  }

  function info(){
    const n = S.L.length, tm = S.L.filter(l => l.t != null).length, ob = S.L.filter((l, i) => bad(i)).length;
    const box = q('.le-info');
    box.innerHTML = '';
    if (!n){ box.textContent = 'No lyrics yet. Paste the text, add a line or fetch it online.'; return; }
    const a = document.createElement('span'); a.textContent = n + ' lines · ' + tm + ' with time'; box.appendChild(a);
    if (n - tm){ const b = document.createElement('span'); b.className = 'w'; b.textContent = (n - tm) + ' lines need a time'; box.appendChild(b); }
    if (ob){ const b = document.createElement('button'); b.className = 'w'; b.textContent = ob + ' out of order'; b.onclick = () => act('sort'); box.appendChild(b); }
    q('[data-a=undo]').disabled = !S.undo.length;
    q('[data-a=sync]').classList.toggle('on', S.sync); q('[data-a=follow]').classList.toggle('on', S.follow);
    q('.le-sync').hidden = !S.sync; q('.le-hint').hidden = !S.sync;
    if (!S.sync && n && n - tm){ const b = document.createElement('button'); b.className = 'w'; b.textContent = 'How to sync?'; b.onclick = () => window.__manOpen && window.__manOpen('sync'); box.appendChild(b); }
    if (S.sync){ const l = S.L[S.cur]; q('.le-nx b').textContent = l ? l.x : '—'; q('.le-lead').textContent = 'Lead ' + S.lead + ' s'; q('.le-stamp').disabled = !l; }
  }

  function render(keep){
    const list = q('.le-list'), top = list.scrollTop; list.innerHTML = '';
    if (!S.L.length){
      const b = document.createElement('button'); b.className = 'btn lk le-add'; b.innerHTML = IC('plus') + '<span>Add a line</span>'; b.onclick = () => { snap(); S.L.push({ t: null, x: '' }); render(); const t = list.querySelector('.le-x'); if (t) t.focus(); };
      list.appendChild(b);
    }
    S.L.forEach((l, i) => {
      const r = document.createElement('div'); r.className = 'le-r' + (l.t == null ? ' nt' : '') + (bad(i) ? ' bad' : '') + (S.sync && i === S.cur ? ' cur' : ''); r.dataset.i = i;
      r.innerHTML = '<button class="le-t" aria-label="Line time"></button><textarea class="le-x" rows="1" spellcheck="false"></textarea><button class="le-m" aria-label="Line options">' + IC('more') + '</button>';
      r.querySelector('.le-t').textContent = fmtT(l.t); const tx = r.querySelector('.le-x'); tx.value = l.x; tx.placeholder = window.I18N ? I18N.t('Lyric line') : 'Lyric line'; list.appendChild(r);
    });
    requestAnimationFrame(() => { list.querySelectorAll('.le-x').forEach(grow); if (keep) list.scrollTop = top; });
    S.act = -2; info(); tick(true);
  }
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };

  function tick(force){
    if (!el || el.hidden || !S) return;
    const c = audio.currentTime || 0, d = audio.duration || 0;
    q('.le-tm').textContent = fmtT(c).replace(/\d$/, ''); q('.le-pp').innerHTML = IC(audio.paused ? 'play' : 'pause');
    const sk = q('.le-seek'); if (document.activeElement !== sk && d) sk.value = Math.round(c / d * 1000);
    let a = -1; S.L.forEach((l, i) => { if (l.t != null && l.t <= c + 0.001 && (a < 0 || l.t >= S.L[a].t)) a = i; });
    if (a !== S.act || force){
      S.act = a; const rows = q('.le-list').children;
      for (const r of rows) if (r.dataset.i != null) r.classList.toggle('act', +r.dataset.i === a);
      if (S.follow && a >= 0 && !(document.activeElement && document.activeElement.classList.contains('le-x'))){ const r = rows[a + (S.L.length ? 0 : 1)]; if (r && r.scrollIntoView) r.scrollIntoView({ block: 'center', behavior: noAnim() ? 'auto' : 'smooth' }); }
    }
  }

  const row = i => q('.le-list').children[i];
  const setT = (i, t) => { S.L[i].t = t == null ? null : Math.max(0, Math.round(t * 100) / 100); const r = row(i); if (r){ r.querySelector('.le-t').textContent = fmtT(S.L[i].t); r.classList.toggle('nt', S.L[i].t == null); } };

  function act(a){
    if (a === 'm5') audio.currentTime = Math.max(0, audio.currentTime - 5);
    else if (a === 'p5') audio.currentTime = Math.min(audio.duration || 1e9, audio.currentTime + 5);
    else if (a === 'undo'){ if (!S.undo.length) return; S.L = JSON.parse(S.undo.pop()); S.dirty = true; if (S.cur > S.L.length) S.cur = S.L.length; render(true); }
    else if (a === 'sync'){ S.sync = !S.sync; if (S.sync){ const f = S.L.findIndex(l => l.t == null); S.cur = f >= 0 ? f : 0; if (audio.paused) toast('Press play, then tap Stamp when the line starts'); } render(true); const r = row(S.cur); if (S.sync && r && r.scrollIntoView) r.scrollIntoView({ block: 'center' }); }
    else if (a === 'follow'){ S.follow = !S.follow; info(); }
    else if (a === 'sort'){ snap(); let key = -1; const k = S.L.map((l, i) => { if (l.t != null) key = l.t; return { l, i, key }; }); k.sort((x, y) => x.key - y.key || x.i - y.i); S.L = k.map(x => x.l); render(true); toast('Sorted by time'); }
    else if (a === 'spread'){
      snap(); const L = S.L, d = audio.duration || 0; let i = 0, n = 0;
      while (i < L.length){
        if (L[i].t != null){ i++; continue; }
        let j = i; while (j < L.length && L[j].t == null) j++;
        const lo = i > 0 ? L[i - 1].t : 0, rawHi = j < L.length ? L[j].t : (d || lo + (j - i) * 4), hi = Math.max(lo, rawHi), cnt = j - i;
        for (let k = 0; k < cnt; k++) L[i + k].t = Math.round((lo + (hi - lo) * (k + 1) / (cnt + 1)) * 100) / 100; n += cnt; i = j;
      }
      render(true); toast(n ? n + ' lines spaced' : 'Every line already has a time');
    }
    else if (a === 'shift') shiftSheet(-1);
    else if (a === 'paste') pasteSheet();
    else if (a === 'copy') copyLrc();
    else if (a === 'online') online();
  }

  function shiftSheet(from){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Shift times' }));
      box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Moves lines by this much. Minus = earlier, plus = later.' }));
      let scope = 'all';
      const sc = document.createElement('div'); sc.className = 'pre';
      const b1 = document.createElement('button'); b1.textContent = 'All lines'; b1.className = 'on';
      const b2 = document.createElement('button'); b2.textContent = 'From this line on';
      sc.appendChild(b1); if (from >= 0) sc.appendChild(b2); box.appendChild(sc);
      b1.onclick = () => { scope = 'all'; b1.classList.add('on'); b2.classList.remove('on'); }; b2.onclick = () => { scope = 'from'; b2.classList.add('on'); b1.classList.remove('on'); };
      const g = document.createElement('div'); g.className = 'le-st';
      [-5, -1, -0.5, -0.1, 0.1, 0.5, 1, 5].forEach(d => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = (d > 0 ? '+' : '') + d + ' s'; b.onclick = () => { snap(); S.L.forEach((l, i) => { if (l.t != null && (scope === 'all' || i >= from)) l.t = Math.max(0, Math.round((l.t + d) * 100) / 100); }); render(true); buzz(8); }; g.appendChild(b); });
      box.appendChild(g);
      const ok = document.createElement('button'); ok.className = 'btn pri'; ok.textContent = 'Done'; ok.onclick = close; box.appendChild(ok);
    });
  }

  function timeSheet(i){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Line time' }));
      const big = document.createElement('div'); big.className = 'le-big'; big.dataset.noi18n = '1'; box.appendChild(big);
      const inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.placeholder = 'm:ss.xx'; box.appendChild(inp);
      const paint = () => { big.textContent = fmtT(S.L[i].t); inp.value = S.L[i].t == null ? '' : fmtT(S.L[i].t); };
      const put = t => { snap(); setT(i, t); paint(); info(); };
      const g = document.createElement('div'); g.className = 'le-st';
      [-1, -0.1, 0.1, 1].forEach(d => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = (d > 0 ? '+' : '') + d + ' s'; b.onclick = () => { const t = S.L[i].t == null ? audio.currentTime : S.L[i].t; put(Math.max(0, t + d)); audio.currentTime = Math.max(0, S.L[i].t - 1); }; g.appendChild(b); });
      box.appendChild(g);
      const mk = (label, fn, cls) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = label; b.onclick = fn; box.appendChild(b); };
      mk('Set', () => { const t = parseT(inp.value); if (t == null){ toast('Use m:ss.xx, for example 1:23.40'); return; } put(t); }, 'pri');
      mk('Set to now', () => put(audio.currentTime));
      mk('Play from here', () => { if (S.L[i].t != null){ audio.currentTime = Math.max(0, S.L[i].t - 0.5); audio.play(); } });
      mk('Clear time', () => { put(null); });
      mk('Done', close);
      paint();
    });
  }

  function rowSheet(i){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Line options' }));
      opt(box, 'Set time to now', () => { snap(); setT(i, audio.currentTime); info(); }, true, { icon: 'check' });
      opt(box, 'Play from this line', () => { const l = S.L[i]; if (l.t != null){ audio.currentTime = Math.max(0, l.t - 0.5); audio.play(); } else toast('This line has no time yet'); }, true, { icon: 'play' });
      opt(box, 'Fine tune time…', () => timeSheet(i), true, { icon: 'gauge' });
      opt(box, 'Shift this and later lines…', () => shiftSheet(i), true, { icon: 'gauge' });
      opt(box, 'Add line above', () => { snap(); S.L.splice(i, 0, { t: null, x: '' }); render(true); focusLine(i); }, true, { icon: 'plus' });
      opt(box, 'Add line below', () => { snap(); S.L.splice(i + 1, 0, { t: null, x: '' }); render(true); focusLine(i + 1); }, true, { icon: 'plus' });
      opt(box, 'Duplicate line', () => { snap(); S.L.splice(i + 1, 0, { t: S.L[i].t, x: S.L[i].x }); render(true); }, true, { icon: 'plus' });
      opt(box, 'Delete line', () => { snap(); S.L.splice(i, 1); if (S.cur > S.L.length) S.cur = S.L.length; render(true); }, true, { icon: 'close' });
    });
  }
  const focusLine = i => setTimeout(() => { const r = row(i); if (r){ const t = r.querySelector('.le-x'); t.focus(); if (r.scrollIntoView) r.scrollIntoView({ block: 'center' }); } }, 60);

  function pasteSheet(){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Paste text' }));
      box.appendChild(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Paste lyrics here. Lines starting with [mm:ss.xx] keep their time.' }));
      const ta = document.createElement('textarea'); ta.className = 'le-ta'; ta.rows = 8; ta.spellcheck = false; box.appendChild(ta);
      const go = (replace) => { const add = fromText(ta.value); if (!add.length){ toast('Nothing to add'); return; } snap(); S.L = replace ? add : S.L.concat(add); close(); render(); };
      const a = document.createElement('button'); a.className = 'btn pri'; a.textContent = 'Replace all lines'; a.onclick = () => go(true);
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Add at end'; b.onclick = () => go(false);
      box.append(a, b);
    });
  }

  async function copyLrc(){
    const txt = S.L.some(l => l.t != null) ? toLrc(S.L) : S.L.map(l => l.x).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Copied'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} ta.remove(); toast(ok ? 'Copied' : 'Could not copy'); }
  }
  async function online(){
    toast('Searching lrclib…');
    try {
      const j = await lrFind(S.t); if (!j || !(j.syncedLyrics || j.plainLyrics)){ toast('Nothing found online'); return; }
      if (S.L.length && !confirm('Replace the lines in the editor with the online lyrics? (You can Undo.)')) return;
      snap(); S.L = fromText(j.syncedLyrics || j.plainLyrics); render(); toast('Loaded - Save to keep it');
    } catch (e) { toast('Could not reach lrclib. Check your internet.'); }
  }

  async function save(){
    const L = S.L.filter(l => l.t != null || l.x.trim()), miss = L.filter(l => l.t == null).length, timed = L.length - miss;
    if (timed && miss && !confirm(miss + ' lines have no time and will not show in the synced view. Save anyway?')) return;
    const c0 = S.c0 || {};
    const c = { at: Date.now(), synced: timed ? toLrc(L) : '', plain: L.map(l => l.x).filter(x => x.trim()).join('\n'), inst: false, name: c0.name || (S.t.title + ' - ' + S.t.artist), off: 0, src: 'edit' };
    try { await kvSet('lyr:' + S.id, c); } catch (e) { toast('Could not save'); return; }
    S.c0 = c; S.L = L; if (timed) act('sort'); else render(true); S.undo = []; S.dirty = false; info();
    if (queue[qi] && queue[qi].id === S.id){ lyr = prep(c, S.t); drawLyrics(); }
    toast('Lyrics saved'); buzz(12);
  }

  async function open(t){
    if (!t || (el && !el.hidden)) return;
    if (!el){
      el = build();
      el.querySelector('.le-back').onclick = () => popUI();
      el.querySelector('.le-save').onclick = save;
      el.querySelector('.le-help').onclick = () => window.__manOpen && window.__manOpen('sync');
      el.querySelector('.le-prev').onclick = () => {
        if (!S.sync || S.cur <= 0) return; S.cur = Math.min(S.cur, S.L.length) - 1; const t0 = S.L[S.cur].t;
        audio.currentTime = Math.max(0, t0 != null ? t0 - 1 : audio.currentTime - 4); buzz(10); render(true);
        const r = row(S.cur); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'center', behavior: noAnim() ? 'auto' : 'smooth' });
      };
      el.querySelector('.le-pp').onclick = () => toggle();
      el.querySelector('.le-tools').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act(b.dataset.a); });
      el.querySelector('.le-play').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act(b.dataset.a); });
      el.querySelector('.le-seek').addEventListener('input', e => { const d = audio.duration || 0; if (d) audio.currentTime = e.target.value / 1000 * d; });
      el.querySelector('.le-lead').onclick = () => { const v = [0, 0.1, 0.2, 0.3, 0.5]; S.lead = v[(v.indexOf(S.lead) + 1) % v.length]; try { localStorage.setItem('collied_ledlead', String(S.lead)); } catch (x) {} info(); };
      const st = el.querySelector('.le-stamp');
      const stamp = () => { if (!S.sync) return; const i = S.cur; if (i >= S.L.length) return; snap(); setT(i, Math.max(0, audio.currentTime - S.lead)); S.cur = i + 1; buzz(10); render(true); const r = row(S.cur) || row(i); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'center', behavior: noAnim() ? 'auto' : 'smooth' }); };
      st.addEventListener('pointerdown', e => { e.preventDefault(); stamp(); }); st.addEventListener('click', e => { if (e.detail === 0) stamp(); });
      const list = el.querySelector('.le-list');
      list.addEventListener('click', e => { const r = e.target.closest('.le-r'); if (!r) return; const i = +r.dataset.i; if (e.target.closest('.le-t')) timeSheet(i); else if (e.target.closest('.le-m')) rowSheet(i); });
      list.addEventListener('focusin', e => { const r = e.target.closest('.le-r'); if (r && e.target.classList.contains('le-x')){ r._sn = false; if (S.sync){ S.cur = +r.dataset.i; list.querySelectorAll('.le-r').forEach(x => x.classList.toggle('cur', x === r)); info(); } } });
      list.addEventListener('input', e => { const ta = e.target; if (!ta.classList.contains('le-x')) return; const r = ta.closest('.le-r'); const item = S && S.L[+r.dataset.i]; if (!item) return; if (!r._sn){ snap(); r._sn = true; } item.x = ta.value.replace(/\n/g, ' '); S.dirty = true; grow(ta); });
      list.addEventListener('keydown', e => {
        const ta = e.target; if (!ta.classList.contains('le-x') || e.key !== 'Enter') return; e.preventDefault();
        const i = +ta.closest('.le-r').dataset.i, p = ta.selectionStart, v = ta.value; snap(); S.L[i].x = v.slice(0, p).trimEnd(); S.L.splice(i + 1, 0, { t: null, x: v.slice(p).trimStart() }); render(true); focusLine(i + 1);
      });
    }
    // make sure this song is the one that plays
    if (!(queue[qi] && queue[qi].id === t.id)){ const all = tracks.slice().sort(byTitle), i = all.findIndex(x => x.id === t.id); if (i < 0){ toast('Song not found'); return; } playList(all, i); }
    let c = null; try { c = await kvGet('lyr:' + t.id); } catch (e) {}
    let lead = 0.2; try { const v = parseFloat(localStorage.getItem('collied_ledlead')); if (v >= 0 && v <= 1) lead = v; } catch (e) {}
    S = { t, id: t.id, c0: c, L: fromStore(c), undo: [], dirty: false, sync: false, follow: false, cur: 0, lead, act: -2 };
    q('.le-ti b').textContent = t.title; q('.le-ti span').textContent = t.artist || '';
    el.hidden = false; el.classList.remove('closing'); void el.offsetWidth; el.classList.add('open');
    render(); clearInterval(timer); timer = setInterval(tick, 120);
    let done = false;
    const close = () => {
      if (done) return;
      if (S.dirty && !confirm('Discard your changes?')){ pushUI(close); return; }
      done = true; clearInterval(timer); el.classList.remove('open');
      if (noAnim()){ el.hidden = true; return; } el.classList.add('closing'); setTimeout(() => { if (!el.classList.contains('open')){ el.hidden = true; el.classList.remove('closing'); } }, 260);
    };
    pushUI(close);
  }
  window.__ledOpen = open;

  // ---- entry points in Settings > Advanced ----
  function picker(){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Choose a song' }));
      const i = document.createElement('input'); i.type = 'text'; i.placeholder = window.I18N ? I18N.t('Search songs') : 'Search songs'; box.appendChild(i);
      const res = document.createElement('div'); box.appendChild(res);
      const draw = () => {
        const w = i.value.trim().toLowerCase(), all = tracks.slice().sort(byTitle).filter(t => !w || (t.title + ' ' + t.artist).toLowerCase().includes(w)).slice(0, 60);
        res.innerHTML = '';
        if (!all.length){ res.innerHTML = '<div class="note">Nothing found.</div>'; return; }
        all.forEach(t => {
          const b = document.createElement('button'); b.className = 'opt le-pk'; const a = document.createElement('span'); a.dataset.noi18n = '1'; a.textContent = t.title + (t.artist && t.artist !== 'Unknown artist' ? ' — ' + t.artist : ''); const g = document.createElement('small'); b.append(a, g);
          b.onclick = () => { close(); setTimeout(() => open(t), 280); }; res.appendChild(b);
          kvGet('lyr:' + t.id).then(c => { g.textContent = c && c.synced ? 'synced' : c && c.plain ? 'text only' : 'no lyrics'; }).catch(() => {});
        });
      };
      i.oninput = draw; draw();
    });
  }
  $('#ledpick').onclick = picker;
  $('#ledcur').onclick = () => { const t = queue[qi]; if (t) open(t); else toast('Play a song first'); };
})();

/* v2.17 User manual (8 languages) */
(function(){
  const M = window.MANUAL; let el = null, lang = null;
  const MAP = { bn: 'bn', hi: 'hi', ru: 'ru', ja: 'ja', fr: 'fr', es: 'es', en: 'en', zh: 'zh' };
  function pick(){
    try { const v = localStorage.getItem('collied_manlang'); if (v && M.langs[v]) return v; } catch (e) {}
    if (window.I18N && I18N.lang === 'ja') return 'ja';
    const n = (navigator.language || 'en').toLowerCase(); if (n.startsWith('zh')) return 'zh';
    return MAP[n.slice(0, 2)] || 'en';
  }
  function draw(sec){
    const L = M.langs[lang]; el.lang = lang === 'zh' ? 'zh-Hant' : lang;
    el.querySelector('.mn-t').textContent = L.title; el.querySelector('.mn-back').setAttribute('aria-label', L.back);
    el.querySelectorAll('.mn-c').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
    const body = el.querySelector('.mn-body'); body.innerHTML = '';
    L.secs.forEach(s => {
      const c = document.createElement('section'); c.className = 'mn-s' + (s.id === 'sync' ? ' key' : ''); c.id = 'mn-' + s.id;
      const h3 = document.createElement('h3'); h3.textContent = s.t; c.appendChild(h3);
      const list = document.createElement(s.ol ? 'ol' : 'ul'); s.i.forEach(x => { const li = document.createElement('li'); li.textContent = x; list.appendChild(li); }); c.appendChild(list);
      if (s.n){ const p = document.createElement('p'); p.className = 'mn-n'; p.textContent = s.n; c.appendChild(p); }
      body.appendChild(c);
    });
    if (sec){ const t = body.querySelector('#mn-' + sec); if (t) requestAnimationFrame(() => { body.scrollTop = t.offsetTop - 8; }); } else body.scrollTop = 0;
  }
  function build(){
    const e = document.createElement('div'); e.id = 'man'; e.hidden = true; e.setAttribute('data-noi18n', '');
    e.innerHTML = '<div class="mn-top"><button class="le-back mn-back">' + IC('left') + '</button><b class="mn-t"></b></div><div class="mn-chips"></div><div class="mn-body"></div>';
    const ch = e.querySelector('.mn-chips');
    M.order.forEach(k => { const b = document.createElement('button'); b.className = 'mn-c'; b.dataset.l = k; b.textContent = M.langs[k].name; b.onclick = () => { lang = k; try { localStorage.setItem('collied_manlang', k); } catch (x) {} draw(); }; ch.appendChild(b); });
    document.body.appendChild(e); return e;
  }
  function open(sec){
    if (!el) el = build(); lang = lang || pick(); draw(sec);
    el.hidden = false; el.classList.remove('closing'); void el.offsetWidth; el.classList.add('open');
    let done = false;
    const close = () => { if (done) return; done = true; el.classList.remove('open'); if (noAnim()){ el.hidden = true; return; } el.classList.add('closing'); setTimeout(() => { if (!el.classList.contains('open')){ el.hidden = true; el.classList.remove('closing'); } }, 260); };
    el.querySelector('.mn-back').onclick = () => history.back();
    pushUI(close);
  }
  window.__manOpen = open;
  document.querySelectorAll('.manbtn').forEach(b => b.onclick = () => open(b.dataset.sec || null));
})();

/* v2.19 Battery: lets the user take Collied out of the phone's battery limits */
(function(){
  const b = $('#batbtn'), n = $('#batinfo'); if (!b) return;
  if (!NPM || !NPM.openBattery){ b.disabled = true; n.textContent = 'Works in the installed Android app.'; return; }
  const paint = async () => { try { const r = await NPM.batteryState(); b.classList.toggle('pri', !(r && r.free)); n.textContent = r && r.free ? 'Battery limit is off for Collied.' : 'Set Collied to Unrestricted for background playback.'; } catch (e) {} };
  b.onclick = async () => { try { await NPM.openBattery(); } catch (e) { toast('Could not open the battery settings'); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); }); paint();
})();

/* v2.20 + v2.50 Remix: mix two songs (crossfade or overlay) safely with trim-on-decode, zero curve-overlap crash, and WAV export. */
(function(){
  const MAXS = NATIVE ? 360 : 420;
  let el = null, S = { a: null, b: null, as: 0, al: 0, bs: 0, bl: 0, mode: 'fade', fade: 6, delay: 0, va: 100, vb: 100 }, out = null, busy = false;
  const q = x => el.querySelector(x), nm = t => t ? t.title + (t.artist && t.artist !== 'Unknown artist' ? ' — ' + t.artist : '') : 'Choose a song';
  const num = v => Math.max(0, +String(v).replace(',', '.') || 0);
  const revokeOut = () => { if (out && out.url){ try { URL.revokeObjectURL(out.url); } catch (e) {} } out = null; };
  const saveDraft = () => { kvSet('rmxdraft', { a: S.a && S.a.id, b: S.b && S.b.id, as: S.as, al: S.al, bs: S.bs, bl: S.bl, mode: S.mode, fade: S.fade, delay: S.delay, va: S.va, vb: S.vb }).catch(() => {}); };
  const spanOf = (dur, st, len) => { const d = Math.max(0, dur || 0); const a = d > 0 ? Math.min(st, Math.max(0, d - 0.5)) : st; const l = len > 0 ? (d > 0 ? Math.min(len, d - a) : len) : (d > 0 ? d - a : 0); return { a, l: Math.max(0, l) }; };
  const span = (t, st, len) => spanOf(t ? t.dur : 0, st, len);
  const mixRate = total => total > 180 ? 32000 : 44100;
  function plan(){
    const A = span(S.a, S.as, S.al), B = span(S.b, S.bs, S.bl); let total = 0, f = 0;
    if (S.mode === 'fade'){ f = Math.min(S.fade, A.l, B.l); total = A.l + B.l - f; } else total = Math.max(A.l, S.delay + B.l);
    return { A, B, f, total };
  }
  function info(){
    const p = plan(), hasBoth = !!(S.a && S.b), durUnknown = hasBoth && (!S.a.dur || !S.b.dur) && p.total === 0;
    const ok = hasBoth && (p.total > 0 || durUnknown), big = p.total > MAXS;
    const sr = mixRate(p.total || 120);
    q('.rx-info').textContent = !hasBoth ? 'Choose two songs.' : durUnknown ? 'Ready to decode durations and mix.' : big ? 'Too long: ' + fmt(p.total) + '. The limit is ' + fmt(MAXS) + '. Use the Start and Use boxes to take a shorter part.' : 'Result: about ' + fmt(p.total) + ', about ' + Math.round(p.total * sr * 4 / 1048576) + ' MB (' + Math.round(sr / 1000) + ' kHz).';
    q('.rx-go').disabled = !ok || big || busy; q('.rx-fade').hidden = S.mode !== 'fade'; q('.rx-over').hidden = S.mode !== 'over';
    q('.rx-modes').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === S.mode));
  }
  function draw(){
    q('.rx-a .rx-pick').textContent = nm(S.a); q('.rx-b .rx-pick').textContent = nm(S.b);
    q('.rx-a .as').value = S.as || ''; q('.rx-a .al').value = S.al || ''; q('.rx-b .bs').value = S.bs || ''; q('.rx-b .bl').value = S.bl || '';
    [['fade', S.fade, v => v + ' s'], ['delay', S.delay, v => v + ' s'], ['va', S.va, v => v + '%'], ['vb', S.vb, v => v + '%']].forEach(([k, v, f]) => { const r = q('.s-' + k); r.value = v; r.nextElementSibling.textContent = f(v); });
    info();
  }
  function choose(which){
    sheet((box, close) => {
      box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Choose a song' }));
      const i = document.createElement('input'); i.type = 'text'; i.placeholder = window.I18N ? I18N.t('Search songs') : 'Search songs'; box.appendChild(i);
      const res = document.createElement('div'); box.appendChild(res);
      const d = () => {
        const w = i.value.trim().toLowerCase(), all = tracks.slice().sort(byTitle).filter(t => !w || (t.title + ' ' + t.artist).toLowerCase().includes(w)).slice(0, 60); res.innerHTML = '';
        if (!all.length){ res.innerHTML = '<div class="note">Nothing found.</div>'; return; }
        all.forEach(t => { const b = document.createElement('button'); b.className = 'opt le-pk'; const a = document.createElement('span'); a.dataset.noi18n = '1'; a.textContent = t.title + (t.artist && t.artist !== 'Unknown artist' ? ' — ' + t.artist : ''); b.appendChild(a);
          b.onclick = () => { S[which] = t; if (which === 'a'){ S.as = 0; S.al = 0; } else { S.bs = 0; S.bl = 0; } revokeOut(); q('.rx-res').hidden = true; q('.rx-pv').removeAttribute('src'); saveDraft(); close(); setTimeout(draw, 0); }; res.appendChild(b); });
      }; i.oninput = d; d();
    });
  }
  async function decodeTrim(t, st, len, sr){
    const bl = await trBlob(t); if (!bl) throw new Error('missing file: ' + (t.title || 'song'));
    const raw = await bl.arrayBuffer();
    if (!raw || !raw.byteLength) throw new Error('empty file');
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const AC = window.AudioContext || window.webkitAudioContext;
    const dctx = OAC ? new OAC(2, 1, sr) : new AC();
    let full = null;
    try {
      full = await new Promise((res, rej) => {
        try { const p = dctx.decodeAudioData(raw, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); }
      });
    } finally { if (!OAC && dctx && dctx.close) dctx.close().catch(() => {}); }
    const realDur = full.duration || 0;
    if (realDur > 0 && !t.dur){ t.dur = realDur; trPatch(t.id, { dur: realDur }).catch(() => {}); }
    const sp = spanOf(realDur, st, len);
    if (sp.l <= 0.1) throw new Error('selected slice is too short');
    // Render only the needed trimmed stereo slice at mix SR so we drop the huge original buffer immediately!
    const frames = Math.max(1, Math.ceil(sp.l * sr));
    const tc = new OAC(2, frames, sr);
    const src = tc.createBufferSource(); src.buffer = full; src.connect(tc.destination);
    src.start(0, sp.a, sp.l);
    const trimmed = await tc.startRendering();
    full = null;
    return { buf: trimmed, dur: frames / sr };
  }
  const curve = (up) => { const n = 64, c = new Float32Array(n); for (let i = 0; i < n; i++){ const x = i / (n - 1); c[i] = up ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2); } return c; };   // equal-power fade
  function wav(buf, sr){
    const ch = 2, n = buf.length, ab = new ArrayBuffer(44 + n * ch * 2), data = new DataView(ab), L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
    let pk = 0; for (let i = 0; i < n; i++){ const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > pk) pk = a; if (b > pk) pk = b; }
    const g = pk > 0.98 ? 0.98 / pk : 1;   // only turned down when the two songs added together would clip
    const w = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true); data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); w(36, 'data'); data.setUint32(40, n * ch * 2, true);
    let o = 44; for (let i = 0; i < n; i++){ data.setInt16(o, Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), true); data.setInt16(o + 2, Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), true); o += 4; }
    return new Blob([ab], { type: 'audio/wav' });
  }
  async function make(){
    if (busy || !S.a || !S.b) return;
    const est = plan();
    if (est.total > MAXS){ toast('Too long! Limit is ' + fmt(MAXS)); return; }
    const sr = mixRate(est.total || 180);
    busy = true; q('.rx-go').disabled = true; const st = q('.rx-state'); st.hidden = false; st.textContent = 'Decoding Song A…'; q('.rx-res').hidden = true;
    try {
      const a = await decodeTrim(S.a, S.as, S.al, sr);
      st.textContent = 'Decoding Song B…'; await new Promise(r => setTimeout(r, 20));
      const b = await decodeTrim(S.b, S.bs, S.bl, sr);
      const f = S.mode === 'fade' ? Math.max(0, Math.min(S.fade, a.dur - 0.05, b.dur - 0.05)) : 0;
      const total = S.mode === 'fade' ? (a.dur + b.dur - f) : Math.max(a.dur, S.delay + b.dur);
      if (total <= 0.1) throw new Error('result too short');
      if (total > MAXS) throw new Error('too long (' + fmt(total) + ' > ' + fmt(MAXS) + ')');
      st.textContent = 'Mixing…'; await new Promise(r => setTimeout(r, 20));
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const oc = new OAC(2, Math.max(1, Math.ceil(total * sr)), sr);
      const mk = (buf, when, gainFn) => { const src = oc.createBufferSource(); src.buffer = buf; const g = oc.createGain(); src.connect(g); g.connect(oc.destination); gainFn(g.gain); src.start(when); };
      if (S.mode === 'fade'){
        const fs = Math.max(0, a.dur - f);
        mk(a.buf, 0, g => {
          if (f > 0.02){
            if (fs > 0.01){ g.setValueAtTime(1, 0); g.setValueAtTime(1, fs); g.setValueCurveAtTime(curve(false), fs + 0.001, Math.max(0.01, f - 0.002)); }
            else g.setValueCurveAtTime(curve(false), 0, f);
          } else g.setValueAtTime(1, 0);
        });
        mk(b.buf, fs, g => {
          if (f > 0.02){
            if (fs > 0.01){ g.setValueAtTime(0, 0); g.setValueAtTime(0, fs); g.setValueCurveAtTime(curve(true), fs + 0.001, Math.max(0.01, f - 0.002)); }
            else g.setValueCurveAtTime(curve(true), 0, f);
          } else g.setValueAtTime(1, 0);
        });
      } else {
        mk(a.buf, 0, g => g.setValueAtTime(S.va / 100 * 0.8, 0));
        mk(b.buf, Math.max(0, S.delay), g => g.setValueAtTime(S.vb / 100 * 0.8, 0));
      }
      const mixed = await oc.startRendering();
      a.buf = null; b.buf = null;
      st.textContent = 'Encoding WAV…'; await new Promise(r => setTimeout(r, 20));
      const blob = wav(mixed, sr); revokeOut(); out = { blob, url: URL.createObjectURL(blob), dur: total };
      const au = q('.rx-pv'); au.src = out.url; try { au.load(); } catch (x) {}
      q('.rx-name').value = (S.a.title + ' x ' + S.b.title + ' (Remix)').slice(0, 80);
      st.hidden = true; q('.rx-res').hidden = false; toast('Remix is ready');
    } catch (e) { st.textContent = 'Could not make the remix: ' + ((e && e.message) || e) + '. Try shorter Start/Use parts.'; }
    busy = false; info();
  }
  async function save(){
    if (!out || busy) return;
    busy = true; const sb = q('.rx-save'), wb = q('.rx-wav'); sb.disabled = wb.disabled = true;
    try {
      let baseName = (q('.rx-name').value || 'Remix').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Remix', name = baseName, k = 1;
      const blob = out.blob, dur = out.dur;
      while (tracks.some(x => x.id === hid(name + '.wav|' + blob.size))) name = baseName + ' (' + (++k) + ')';
      const f = new File([blob], name + '.wav', { type: 'audio/wav' });
      await addFilesList([f], { remix: true, noMeta: true, noAuto: true, skipExcl: true, quiet: true, dur, title: name, artist: 'Remix', album: 'Remix' });
      const t = tracks.find(x => x.id === hid(f.name + '|' + f.size));
      if (!t){ toast('Could not save the remix'); return; }
      revokeOut(); q('.rx-res').hidden = true; q('.rx-pv').removeAttribute('src'); popUI(); view = { k: 'remix' }; renderList(); toast('Saved in the Remix list');
    } catch (e) { toast('Could not save the remix: ' + ((e && e.message) || 'storage full')); }
    finally { busy = false; sb.disabled = wb.disabled = false; }
  }
  async function exportWav(){
    if (!out || busy) return;
    busy = true; const sb = q('.rx-save'), wb = q('.rx-wav'); sb.disabled = wb.disabled = true;
    try {
      const baseName = (q('.rx-name').value || 'Remix').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Remix';
      const res = await exportFile(baseName + '.wav', { blob: out.blob, mime: 'audio/wav' });
      toast(res.ok ? ('WAV saved: ' + res.where) : 'Could not save WAV');
    } catch (e) { toast('Could not save WAV'); }
    finally { busy = false; sb.disabled = wb.disabled = false; }
  }
  function build(){
    const e = document.createElement('div'); e.id = 'rmx'; e.hidden = true;
    const song = (c, a, b, label) => '<div class="rx-card ' + c + '"><h4>' + label + '</h4><button class="btn rx-pick"></button><div class="rx-two"><label>Start (s)<input type="text" inputmode="decimal" class="' + a + '" placeholder="0"></label><label>Use (s)<input type="text" inputmode="decimal" class="' + b + '" placeholder="all"></label></div></div>';
    const sl = (cls, lab, mn, mx, st) => '<label class="rx-sl">' + lab + '<input type="range" class="s-' + cls + '" min="' + mn + '" max="' + mx + '" step="' + st + '"><b></b></label>';
    e.innerHTML = '<div class="le-top"><button class="le-back rx-back" aria-label="Back">' + IC('left') + '</button><div class="le-ti"><b>Remix</b><span>Mix two songs into one</span></div></div><div class="rx-body">' +
      song('rx-a', 'as', 'al', 'Song A') + song('rx-b', 'bs', 'bl', 'Song B') +
      '<div class="rx-card"><h4>How to mix</h4><div class="rx-modes"><button data-m="fade">Crossfade</button><button data-m="over">Overlay</button></div>' +
      '<div class="rx-fade">' + sl('fade', 'Fade length', 1, 15, 1) + '<p class="note">Song A plays, then fades into song B.</p></div>' +
      '<div class="rx-over">' + sl('delay', 'Song B starts after', 0, 60, 1) + sl('va', 'Volume A', 10, 100, 5) + sl('vb', 'Volume B', 10, 100, 5) + '<p class="note">Both songs play together. Songs with a different speed will not line up by themselves.</p></div></div>' +
      '<p class="note rx-info"></p><button class="btn pri rx-go">Make remix</button><p class="note rx-state" hidden></p>' +
      '<div class="rx-card rx-res" hidden><h4>Your remix</h4><audio class="rx-pv" controls></audio><input type="text" class="rx-name" maxlength="80"><div class="rx-two"><button class="btn pri rx-save">Save to Remix</button><button class="btn rx-wav">Export WAV</button></div><button class="btn rx-drop" style="margin-top:8px;width:100%">Discard</button></div></div>';
    document.body.appendChild(e);
    e.querySelector('.rx-a .rx-pick').onclick = () => choose('a'); e.querySelector('.rx-b .rx-pick').onclick = () => choose('b');
    const nb = (sel, k) => e.querySelector(sel).oninput = ev => { S[k] = num(ev.target.value); revokeOut(); e.querySelector('.rx-res').hidden = true; e.querySelector('.rx-pv').removeAttribute('src'); saveDraft(); info(); };
    nb('.as', 'as'); nb('.al', 'al'); nb('.bs', 'bs'); nb('.bl', 'bl');
    [['fade', v => v + ' s'], ['delay', v => v + ' s'], ['va', v => v + '%'], ['vb', v => v + '%']].forEach(([k, f]) => { const r = e.querySelector('.s-' + k); r.oninput = () => { S[k] = +r.value; r.nextElementSibling.textContent = f(S[k]); saveDraft(); info(); }; });
    e.querySelectorAll('.rx-modes button').forEach(b => b.onclick = () => { S.mode = b.dataset.m; saveDraft(); info(); });
    e.querySelector('.rx-go').onclick = make; e.querySelector('.rx-save').onclick = save; e.querySelector('.rx-wav').onclick = exportWav;
    e.querySelector('.rx-drop').onclick = () => { revokeOut(); e.querySelector('.rx-res').hidden = true; e.querySelector('.rx-pv').removeAttribute('src'); };
    e.querySelector('.rx-pv').addEventListener('play', () => { try { if (!audio.paused) audio.pause(); } catch (x) {} });
    return e;
  }
  async function open(first){
    if (!el) el = build();
    try { const d = await kvGet('rmxdraft'); if (d && !S._loaded){ S._loaded = true; S.a = tracks.find(t => t.id === d.a) || null; S.b = tracks.find(t => t.id === d.b) || null; ['as', 'al', 'bs', 'bl', 'mode', 'fade', 'delay', 'va', 'vb'].forEach(k => { if (d[k] != null) S[k] = d[k]; }); } } catch (e) {}   // the last remix setup comes back next time
    if (first && first.id){ S.a = first; S.as = 0; S.al = 0; revokeOut(); el.querySelector('.rx-res').hidden = true; el.querySelector('.rx-pv').removeAttribute('src'); saveDraft(); }
    draw(); el.hidden = false; el.classList.remove('closing'); void el.offsetWidth; el.classList.add('open');
    let done = false;
    const close = () => { if (done) return; done = true; el.classList.remove('open'); try { el.querySelector('.rx-pv').pause(); } catch (x) {} if (noAnim()){ el.hidden = true; return; } el.classList.add('closing'); setTimeout(() => { if (!el.classList.contains('open')){ el.hidden = true; el.classList.remove('closing'); } }, 260); };
    el.querySelector('.rx-back').onclick = () => history.back(); pushUI(close);
  }
  window.__rmxOpen = open;
  const ob = $('#rmxopen'); if (ob) ob.onclick = () => open();
})();

/* v2.21 Privacy switch and Problems report (Settings > Advanced) */
(function(){
  const sw = $('#onlsw'), btn = $('#prbbtn'); if (!sw) return;
  sw.checked = onlineOK(); sw.onchange = () => { try { localStorage.setItem('collied_online', sw.checked ? 'on' : 'off'); } catch (e) {} toast(sw.checked ? 'Online features are on' : 'Online features are off. Nothing leaves this phone.'); };
  const REASON = { 1: 'closed itself', 2: 'killed by a signal (often the phone\'s power manager)', 3: 'low memory', 4: 'crash', 5: 'native crash', 6: 'not responding (ANR)', 7: 'failed to start', 8: 'permission change', 9: 'too much resource use', 10: 'you closed it', 11: 'stopped by the user (force stop)', 12: 'dependency died', 13: 'other', 14: 'frozen by the system', 15: 'package state change', 16: 'app updated' };
  const when = t => new Date(t).toLocaleString();
  async function build(){
    const L = ['Collied ' + VERSION + ' · ' + (NATIVE ? 'Android app' : 'browser') + ' · ' + new Date().toLocaleString()];
    if (NPM && NPM.lastExit){ try { const r = await NPM.lastExit(); const a = r && r.list ? JSON.parse(r.list) : []; if (a.length){ L.push('', 'How Android ended Collied (newest first):'); a.forEach(x => L.push('- ' + when(x.t) + ': ' + (REASON[x.r] || 'code ' + x.r) + (x.d ? ' (' + x.d + ')' : ''))); } else L.push('', 'Android exit history: none (needs Android 11 or newer).'); } catch (e) {} }
    if (NPM && NPM.lastCrash){ try { const r = await NPM.lastCrash(); if (r && r.crash) L.push('', 'Last crash in the app:', String(r.crash).slice(0, 1500)); } catch (e) {} }
    let es = []; try { es = JSON.parse(localStorage.getItem('collied_errs') || '[]'); } catch (e) {}
    L.push('', es.length ? 'Page errors:' : 'Page errors: none'); es.slice(-8).forEach(x => L.push('- ' + when(x.t) + ': ' + x.m));
    return L.join('\n');
  }
  if (btn) btn.onclick = () => sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Problem report' }));
    const pre = document.createElement('pre'); pre.className = 'lic'; pre.setAttribute('data-noi18n', ''); pre.textContent = 'Loading…'; box.appendChild(pre);
    const act = document.createElement('div'); act.className = 'ed-foot';
    const cp = document.createElement('button'); cp.className = 'btn pri'; cp.textContent = 'Copy problem report';
    const cl = document.createElement('button'); cl.className = 'btn'; cl.textContent = 'Clear';
    act.append(cp, cl); box.appendChild(act);
    let txt = '';
    const paint = async () => { txt = await build(); pre.textContent = txt; };
    cp.onclick = async () => { await paint(); try { await navigator.clipboard.writeText(txt); toast('Report copied'); } catch (e) { const r = document.createRange(); r.selectNodeContents(pre); const g = getSelection(); g.removeAllRanges(); g.addRange(r); toast('Select and copy the report'); } };
    cl.onclick = async () => { try { localStorage.removeItem('collied_errs'); if (NPM && NPM.clearCrash) await NPM.clearCrash(); } catch (e) {} await paint(); toast('Cleared'); };
    paint();
  });
})();

/* v2.21.1 License (Settings > About) */
(function(){
  const b = $('#licbtn'); if (!b) return;
  b.onclick = () => sheet(box => {
    box.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Open source license' }));
    const n = document.createElement('p'); n.className = 'note'; n.textContent = 'Collied is free software under the Apache License, Version 2.0. You may use, change and share it under these terms. It comes without any warranty.'; box.appendChild(n);
    const pre = document.createElement('pre'); pre.className = 'lic'; pre.setAttribute('data-noi18n', ''); pre.textContent = window.LICENSE_TEXT || 'Apache License, Version 2.0: https://www.apache.org/licenses/LICENSE-2.0'; box.appendChild(pre);
  });
})();

/* v2.33 Keyboard shortcuts (browser / external keyboard) */
(function(){
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    const led = $('#led'), rmx = $('#rmx');
    if ((led && !led.hidden) || (rmx && !rmx.hidden)){ if (e.key === 'Escape') backAction(); return; }
    if (e.key === ' '){ e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight'){ e.preventDefault(); if (e.shiftKey) next(false); else if (audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
    else if (e.key === 'ArrowLeft'){ e.preventDefault(); if (e.shiftKey) prev(); else audio.currentTime = Math.max(0, audio.currentTime - 5); }
    else if (e.key === 'Escape'){ if (uiStack.length){ e.preventDefault(); backAction(); } }
  });
})();

/* ================= v2.46: GPU sliding pill indicators (#chips, #pchips, #nav) ================= */
(function(){
  const groups = [
    { sel: '#chips', cls: 'pill-ind', inset: 0, scroll: true },
    { sel: '#pchips', cls: 'pill-ind', inset: 0, scroll: true },
    { sel: '#nav', cls: 'nav-pill', inset: 0.16, scroll: false }
  ];
  const items = groups.map(g => {
    const el = $(g.sel); if (!el) return null;
    const pill = document.createElement('i'); pill.className = g.cls; pill.setAttribute('aria-hidden', 'true');
    el.insertBefore(pill, el.firstChild);
    return { g, el, pill };
  }).filter(Boolean);

  function place(it, instant){
    const { el, pill, g } = it;
    const has = el.classList.contains('has-pill');
    if (el.hidden || !el.offsetWidth){ if (has) el.classList.remove('has-pill'); return; }
    const on = el.querySelector('button.on');
    if (!on || !on.offsetWidth){ if (has) el.classList.remove('has-pill'); return; }
    let x = on.offsetLeft, w = on.offsetWidth;
    if (g.inset > 0){
      const pad = Math.min(34, Math.max(10, Math.round(w * g.inset)));
      x += pad; w = Math.max(48, w - pad * 2);
    }
    const prevT = pill.style.transform, prevW = pill.style.width;
    const nextT = 'translate3d(' + x + 'px,0,0)', nextW = w + 'px';
    if (prevT === nextT && prevW === nextW && has) return;
    const prev = pill.style.transition;
    if (instant || !has) pill.style.transition = 'none';
    pill.style.width = nextW;
    pill.style.transform = nextT;
    if (instant || !has){ void pill.offsetWidth; pill.style.transition = prev; }
    if (!has) el.classList.add('has-pill');
    if (g.scroll && !instant){
      try { on.scrollIntoView({ behavior: noAnim() ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' }); } catch (e) {}
    }
  }

  let raf = 0;
  function syncAll(instant){
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { raf = 0; items.forEach(it => place(it, instant)); });
  }
  window.__syncPills = syncAll;

  items.forEach(it => {
    new MutationObserver(muts => {
      if (muts.some(m => (m.target === it.el && m.attributeName === 'hidden') || (m.target !== it.el && m.target.tagName === 'BUTTON'))) {
        syncAll(false);
      }
    }).observe(it.el, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    it.el.addEventListener('click', () => setTimeout(() => place(it, false), 16));
  });
  window.addEventListener('resize', () => syncAll(true), { passive: true });
  window.addEventListener('collied-lang', () => setTimeout(() => syncAll(true), 60));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => syncAll(true));
  document.addEventListener('DOMContentLoaded', () => syncAll(true));
  setTimeout(() => syncAll(true), 80);
})();
