'use strict';
// Reads title / artist / album / lyrics / cover picture from mp3 (ID3v2), flac, m4a/mp4, ogg/opus.
const TD = (enc) => new TextDecoder(enc === 1 ? 'utf-16' : enc === 2 ? 'utf-16be' : enc === 3 ? 'utf-8' : 'iso-8859-1');
const u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const le32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
const ss = (b, o) => ((b[o] & 127) << 21) | ((b[o + 1] & 127) << 14) | ((b[o + 2] & 127) << 7) | (b[o + 3] & 127);
const cut = s => s.replace(/\0+$/g, '').replace(/^﻿/, '').trim();
function txt(b, enc){ if (!b.length) return ''; return cut(TD(enc).decode(b)); }
function nul(b, from, enc){ const w = (enc === 1 || enc === 2); for (let i = from; i < b.length - (w ? 1 : 0); i += (w ? 2 : 1)){ if (b[i] === 0 && (!w || b[i + 1] === 0)) return i; } return b.length; }

function flacPic(d){
  if (d.length < 32) return null;
  let q = 4; const ml = u32(d, q); q += 4;
  if (ml > 256 || ml > d.length - q || q + ml + 4 > d.length) return null;
  const mime = new TextDecoder('ascii').decode(d.subarray(q, q + ml)); q += ml;
  const dl = u32(d, q);
  if (dl > d.length - q - 4) return null;
  q += 4 + dl + 16;
  if (q + 4 > d.length) return null;
  const pl = u32(d, q); q += 4;
  if (pl > 100 && pl <= d.length - q) return new Blob([d.subarray(q, q + pl)], { type: mime || 'image/jpeg' });
  return null;
}
function vorbisComments(d, o){
  if (d.length < 8) return;
  const vl = le32(d, 0);
  if (vl > d.length - 8) return;
  let q = 4 + vl;
  const n = Math.min(le32(d, q), 2000); q += 4;
  const dec = new TextDecoder();
  for (let i = 0; i < n && q + 4 <= d.length; i++){
    const l = le32(d, q); q += 4; if (l > d.length - q) break;
    const s = dec.decode(d.subarray(q, q + l)); q += l;
    const k = s.indexOf('='); if (k <= 0) continue;
    const key = s.slice(0, k).toUpperCase(), v = s.slice(k + 1);
    if (key === 'TITLE') o.title = v;
    else if (key === 'ARTIST') o.artist = v;
    else if (key === 'ALBUM') o.album = v;
    else if ((key === 'LYRICS' || key === 'UNSYNCEDLYRICS' || key === 'SYNCEDLYRICS') && v && (!o.lyrics || key === 'SYNCEDLYRICS')) o.lyrics = v;
    else if (key === 'METADATA_BLOCK_PICTURE' && !o.pic && v.length > 100 && v.length < 8000000){
      try { const bin = atob(v.replace(/\s+/g, '')), u = new Uint8Array(bin.length); for (let j = 0; j < bin.length; j++) u[j] = bin.charCodeAt(j); const p = flacPic(u); if (p) o.pic = p; } catch (e) {}
    }
  }
}

function id3(b){
  const o = {}; if (!(b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33)) return o;
  const ver = b[3], size = ss(b, 6); let p = 10;
  if (b[5] & 0x40){ const ex = ver === 4 ? ss(b, 10) : u32(b, 10) + 4; p += ex; }
  const end = Math.min(b.length, 10 + size), idl = ver === 2 ? 3 : 4, hl = ver === 2 ? 6 : 10;
  while (p + hl <= end){
    const id = String.fromCharCode(...b.subarray(p, p + idl)); if (!/^[A-Z0-9]+$/.test(id)) break;
    const sz = ver === 2 ? (b[p + 3] << 16 | b[p + 4] << 8 | b[p + 5]) : (ver === 4 ? ss(b, p + 4) : u32(b, p + 4));
    if (sz > end - (p + hl)) break;
    const f = b.subarray(p + hl, p + hl + sz); p += hl + sz; if (!sz) continue;
    const enc = f[0];
    if (id === 'TIT2' || id === 'TT2') o.title = txt(f.subarray(1), enc);
    else if (id === 'TPE1' || id === 'TP1') o.artist = txt(f.subarray(1), enc);
    else if (id === 'TALB' || id === 'TAL') o.album = txt(f.subarray(1), enc);
    else if ((id === 'USLT' || id === 'ULT') && !o.lyrics){
      if (f.length < 5) continue;
      const e = nul(f, 4, enc), q = e + ((enc === 1 || enc === 2) ? 2 : 1), v = txt(f.subarray(q), enc); if (v) o.lyrics = v;
    }
    else if ((id === 'APIC' || id === 'PIC') && !o.pic){
      let q = 1, mime = 'image/jpeg';
      if (id === 'PIC'){ if (f.length < 5) continue; mime = 'image/' + String.fromCharCode(f[1], f[2], f[3]).toLowerCase(); q = 4; }
      else { const e = nul(f, 1, 0); if (e > 256) continue; mime = new TextDecoder('ascii').decode(f.subarray(1, e)) || 'image/jpeg'; q = e + 1; }
      q += 1; if (q >= f.length) continue;
      const e2 = nul(f, q, enc); q = e2 + ((enc === 1 || enc === 2) ? 2 : 1);
      if (f.length - q > 100) o.pic = new Blob([f.subarray(q)], { type: mime.indexOf('/') > 0 ? mime : 'image/jpeg' });
    }
  }
  return o;
}
function flac(b){
  const o = {}; if (String.fromCharCode(...b.subarray(0, 4)) !== 'fLaC') return o;
  let p = 4;
  while (p + 4 <= b.length){
    const last = b[p] & 128, type = b[p] & 127, len = (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]; p += 4;
    if (len > b.length - p) break;
    const d = b.subarray(p, p + len);
    if (type === 4) vorbisComments(d, o);
    else if (type === 6 && !o.pic){ const pic = flacPic(d); if (pic) o.pic = pic; }
    p += len; if (last) break;
  }
  return o;
}
function ogg(b){
  const o = {}; if (String.fromCharCode(...b.subarray(0, 4)) !== 'OggS') return o;
  const parts = []; let p = 0, pages = 0, got = 0;
  while (p + 27 <= b.length && pages < 120){
    if (b[p] !== 0x4f || b[p + 1] !== 0x67 || b[p + 2] !== 0x67 || b[p + 3] !== 0x53) break;
    const nseg = b[p + 26], segEnd = p + 27 + nseg; if (segEnd > b.length) break;
    let body = 0, ended = false;
    for (let i = 0; i < nseg; i++){ const v = b[p + 27 + i]; body += v; if (pages >= 1 && v < 255) ended = true; }
    const data = b.subarray(segEnd, Math.min(b.length, segEnd + body));
    if (pages >= 1){ parts.push(data); got += data.length; if (got > 12 * 1024 * 1024) return o; if (ended) break; }
    p = segEnd + body; pages++;
  }
  if (!got) return o;
  const pkt = new Uint8Array(got); let off = 0;
  for (const x of parts){ pkt.set(x, off); off += x.length; }
  const h8 = String.fromCharCode(...pkt.subarray(0, 8));
  if (h8 === 'OpusTags') vorbisComments(pkt.subarray(8), o);
  else if (pkt[0] === 3 && String.fromCharCode(...pkt.subarray(1, 7)) === 'vorbis') vorbisComments(pkt.subarray(7), o);
  return o;
}
function mp4(b){
  const o = {};
  const walk = (s, e, depth) => {
    if (depth > 16) return;
    let p = s;
    while (p + 8 <= e){
      let sz = u32(b, p); const t = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]); let hd = 8;
      if (sz === 1){ if (p + 16 > e || u32(b, p + 8) > 0) break; sz = u32(b, p + 12); hd = 16; } else if (sz === 0) sz = e - p;
      if (sz < hd) break;
      if (sz > e - p) sz = e - p;
      const bs = p + hd, be = p + sz;
      if (t === 'moov' || t === 'udta' || t === 'ilst') walk(bs, be, depth + 1);
      else if (t === 'meta' && bs + 4 <= be) walk(bs + 4, be, depth + 1);
      else if (t === '©nam' || t === '©ART' || t === '©alb' || t === '©lyr' || t === 'covr'){
        let q = bs;
        while (q + 16 <= be){
          const ds = u32(b, q);
          if (ds < 16 || ds > be - q) break;
          if (String.fromCharCode(b[q + 4], b[q + 5], b[q + 6], b[q + 7]) === 'data'){
            const pl = b.subarray(q + 16, q + ds);
            if (t === 'covr'){ if (!o.pic && pl.length > 100) o.pic = new Blob([pl], { type: (pl[0] === 0x89 ? 'image/png' : 'image/jpeg') }); }
            else { const v = cut(new TextDecoder().decode(pl)); if (t === '©nam') o.title = v; else if (t === '©ART') o.artist = v; else if (t === '©lyr') o.lyrics = v; else o.album = v; }
            break;
          }
          q += ds;
        }
      }
      p += sz;
    }
  };
  walk(0, b.length, 0); return o;
}
async function readMeta(file){
  try {
    if (!file || !file.size) return {};
    const ext = ((file.name || '').split('.').pop() || '').toLowerCase();
    // Skip full-file reads for untagged WAV files to avoid huge RAM spikes
    if (ext === 'wav') return {};
    const hd = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const CAP = 4 * 1024 * 1024;
    let b;
    if (hd[0] === 0x49 && hd[1] === 0x44 && hd[2] === 0x33){
      const id3Len = Math.min(file.size, 10 + ss(hd, 6) + ((hd[5] & 0x10) ? 10 : 0), 24 * 1024 * 1024);
      b = new Uint8Array(await file.slice(0, id3Len).arrayBuffer());
    } else {
      // Read only header window (up to 4 MB) instead of entire 50-60 MB audio file
      b = new Uint8Array(await file.slice(0, Math.min(file.size, CAP)).arrayBuffer());
    }
    let o = {};
    if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) o = id3(b);
    else if (b[0] === 0x66 && b[1] === 0x4c) o = flac(b);
    else if (b[0] === 0x4f && b[1] === 0x67 && b[2] === 0x67 && b[3] === 0x53) o = ogg(b);
    else if (/^(m4a|mp4|m4b|aac|alac)$/.test(ext) || String.fromCharCode(...b.subarray(4, 8)) === 'ftyp'){
      o = mp4(b);
      if (!o.title && !o.artist && !o.pic && file.size > CAP){
        const tail = new Uint8Array(await file.slice(Math.max(0, file.size - 3 * 1024 * 1024)).arrayBuffer());
        o = mp4(tail);
      }
    }
    return o;
  } catch (e) { return {}; }
}
async function shrinkCover(blob, px){
  const isImgUrl = u => typeof u === 'string' && /^data:image\//i.test(u) && u.length > 100;
  const draw = (src, w, h) => {
    const r = Math.min(1, px / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    let u = c.toDataURL('image/jpeg', 0.82); if (!isImgUrl(u)) u = c.toDataURL('image/png');
    c.width = 0; c.height = 0;
    return isImgUrl(u) ? u : '';
  };
  try { const bm = await createImageBitmap(blob); const u = draw(bm, bm.width, bm.height); if (bm.close) bm.close(); if (u) return u; } catch (e) {}
  try {   // fallback for WebViews where createImageBitmap(blob) fails
    const url = URL.createObjectURL(blob);
    try {
      const im = new Image(); im.src = url; await new Promise((ok, no) => { im.onload = ok; im.onerror = no; });
      const u = draw(im, im.naturalWidth || im.width, im.naturalHeight || im.height); if (u) return u;
    } finally { URL.revokeObjectURL(url); }
  } catch (e) {}
  try {   // last resort: keep the picture as it is if it is a small valid image
    if (blob && blob.size < 600 * 1024 && /^image\//i.test(blob.type || '')){
      return await new Promise(ok => { const fr = new FileReader(); fr.onload = () => { const s = String(fr.result); ok(isImgUrl(s) ? s : ''); }; fr.onerror = () => ok(''); fr.readAsDataURL(blob); });
    }
  } catch (e) {}
  return '';
}
