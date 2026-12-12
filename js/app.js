(function () {
'use strict';
const LS_KEY = 'excel-ogren-v1';
const L = window.LESSONS, UP = window.UPCOMING, X = window.XL;
const $app = document.getElementById('app');

/* ---------------- İkonlar ---------------- */
const I = {
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  list: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  target: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--orangeInk)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
  case: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>',
  bulb: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
  down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M6 14l6 6 6-6"/></svg>',
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  undo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/></svg>',
  caret: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
};

/* ---------------- Durum ---------------- */
const DEF = { v: 1, done: {}, cur: null, paused: {}, seconds: 0, days: {}, theme: 'system', hideInstall: false, started: null };
let S = load();
function load() { try { const s = JSON.parse(localStorage.getItem(LS_KEY)); if (s && s.v === 1) return Object.assign({}, DEF, s); } catch (e) {} return JSON.parse(JSON.stringify(DEF)); }
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {} }

// Ekran durumu (kaydedilmez)
const U = { route: 'home', sel: null, editing: false, fb: null, hint: false, showAns: false, attempts: 0, chosen: null, menu: null, notes: null, shuffles: {}, toast: null, restore: false, confirmReset: false, cardDir: 0 };

/* ---------------- Yardımcılar ---------------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lessonById = id => L.find(l => l.id === id);
const todayKey = () => new Date().toISOString().slice(0, 10);
function shuffled(key, n) {
  if (!U.shuffles[key]) { const a = [...Array(n).keys()]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } U.shuffles[key] = a; }
  return U.shuffles[key];
}
function nextLesson() { return L.find(l => !S.done[l.id]) || null; }
function isUnlocked(id) { if (S.done[id]) return true; const n = nextLesson(); return n && n.id === id; }
function fmtDur(sec) { if (sec < 60) return sec > 0 ? '1 dakikadan az' : '0 dk'; const m = Math.round(sec / 60); if (m < 60) return m + ' dk'; return Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk'; }
function toast(msg) { U.toast = msg; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { U.toast = null; render(); }, 2600); }

/* ---------------- Tema ---------------- */
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#121212' : '#FAF8F4');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------------- Ders oturumu ---------------- */
function startLesson(id) {
  const l = lessonById(id); if (!l) return;
  S.paused = S.paused || {};
  if (S.cur && S.cur.id !== id && S.cur.phase !== 'done') S.paused[S.cur.id] = S.cur;
  if (!S.cur || S.cur.id !== id || S.cur.phase === 'done') {
    S.cur = S.paused[id] || { id, phase: 'intro', i: 0, cells: JSON.parse(JSON.stringify(l.sheet.cells)), filter: null, sort: null, answers: {}, seconds: 0, maxTask: 0, snap: {} };
    delete S.paused[id];
  }
  if (!S.started) S.started = todayKey();
  resetTaskUI(); U.route = 'lesson'; save();
  history.pushState({ r: 'lesson' }, ''); render(); scrollTop();
}
function resetTaskUI() { U.sel = null; U.editing = false; U.fb = null; U.hint = false; U.showAns = false; U.attempts = 0; U.chosen = null; U.menu = null; U.notes = null; }
function scrollTop() { window.scrollTo(0, 0); }
function curLesson() { return S.cur ? lessonById(S.cur.id) : null; }

function phaseProgress(cur, l) {
  if (!cur) return [0, 0, 0];
  if (cur.phase === 'intro') return [cur.i / l.intro.length, 0, 0];
  if (cur.phase === 'practice') return [1, cur.i / l.tasks.length, 0];
  if (cur.phase === 'quiz') return [1, 1, cur.i / l.quiz.length];
  return [1, 1, 1];
}

/* ---------------- Adım gezintisi ---------------- */
function practiceDone(c, l) { return (c.maxTask || 0) >= l.tasks.length; }
function firstUnanswered(c, l) { for (let i = 0; i < l.quiz.length; i++) if (c.answers[i] === undefined) return i; return l.quiz.length - 1; }
function isFirstStep(c) { return c.phase === 'intro' && c.i === 0; }
function goPrev() {
  const c = S.cur, l = curLesson(); if (!c) return;
  if (c.phase === 'intro') { if (c.i > 0) c.i--; }
  else if (c.phase === 'practice') { if (c.i > 0) c.i--; else { c.phase = 'intro'; c.i = l.intro.length - 1; } }
  else if (c.phase === 'quiz') { if (c.i > 0) c.i--; else { c.phase = 'practice'; c.i = l.tasks.length - 1; } }
  resetTaskUI(); save(); render(); scrollTop();
}
function enterTask() {
  const c = S.cur; c.snap = c.snap || {};
  if (!c.snap[c.i] && c.i >= (c.maxTask || 0)) c.snap[c.i] = { cells: JSON.parse(JSON.stringify(c.cells)), filter: c.filter, sort: c.sort };
}
function jumpPhase(ph) {
  const c = S.cur, l = curLesson();
  if (ph === 'intro') { c.phase = 'intro'; c.i = 0; }
  else if (ph === 'practice') { if (!c.introDone) return toast('Alıştırma, anlatımı bitirince açılır.'); c.phase = 'practice'; c.i = Math.min(c.maxTask || 0, l.tasks.length - 1); enterTask(); }
  else if (ph === 'quiz') { if (!practiceDone(c, l)) return toast('Mini sınav, alıştırmaları bitirince açılır.'); c.phase = 'quiz'; c.i = firstUnanswered(c, l); }
  resetTaskUI(); save(); render(); scrollTop();
}

/* ---------------- Tablo motoru bağlantısı ---------------- */
function engine() { return new X.Engine({ cells: S.cur.cells }); }
function lastDataRow(l) { let last = 1; for (let r = 2; r <= l.sheet.rows; r++) { for (let c = 1; c <= l.sheet.cols; c++) { const v = S.cur.cells[X.addr(c, r)]; if (v !== undefined && v !== '') { last = r; break; } } } return last; }
function visibleRows(l) {
  const rows = []; for (let r = 1; r <= l.sheet.rows; r++) rows.push(r);
  const f = S.cur.filter; if (!f) return rows;
  const e = engine();
  return rows.filter(r => r === 1 || X.TR_UP(String(e.value(f.col + r))) === X.TR_UP(f.value));
}
function sortRows(col, dir) {
  const l = curLesson(); const last = lastDataRow(l); const e = engine();
  const rows = []; for (let r = 2; r <= last; r++) { const row = {}; for (let c = 1; c <= l.sheet.cols; c++) row[c] = S.cur.cells[X.addr(c, r)]; rows.push({ row, key: e.value(col + r) }); }
  rows.sort((a, b) => {
    const x = a.key, y = b.key; const ex = x === '' || x == null, ey = y === '' || y == null;
    if (ex && ey) return 0; if (ex) return 1; if (ey) return -1;
    let d = (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y), 'tr');
    return dir === 'asc' ? d : -d;
  });
  rows.forEach((o, i) => { for (let c = 1; c <= l.sheet.cols; c++) { const a = X.addr(c, i + 2); if (o.row[c] === undefined) delete S.cur.cells[a]; else S.cur.cells[a] = o.row[c]; } });
  S.cur.sort = { col, dir }; save();
}
function fillDown(from, to) {
  const raw = S.cur.cells[from]; const A = X.parseAddr(from); const B = X.parseAddr(to);
  for (let r = A.r + 1; r <= B.r; r++) S.cur.cells[X.addr(A.c, r)] = X.shiftFormula(raw, r - A.r, 0);
  save();
}
function normalizeInput(txt) {
  // Telefon klavyelerinin “akıllı” tırnak ve işaretlerini Excel'in anlayacağı hâle getir
  return (txt || '').replace(/[“”„‟″〝〞＂]/g, '"').replace(/[‘’‚‛′]/g, "'").replace(/[；]/g, ';').replace(/[：]/g, ':').replace(/[＝]/g, '=').replace(/\u00A0/g, ' ').replace(/×/g, '*').replace(/÷/g, '/');
}
function commitValue(a, txt) {
  txt = normalizeInput(txt).trim();
  if (txt === '') delete S.cur.cells[a];
  else if (txt.startsWith('=')) S.cur.cells[a] = txt;
  else if (X.isNumStr(txt)) S.cur.cells[a] = X.toNum(txt);
  else if (/^-?[\d.,]+\s*(₺|tl|TL)$/.test(txt) && X.isNumStr(txt.replace(/\s*(₺|tl|TL)$/, ''))) S.cur.cells[a] = X.toNum(txt.replace(/\s*(₺|tl|TL)$/, ''));
  else S.cur.cells[a] = txt;
  save();
}

/* ---------------- Görev kontrolü ---------------- */
function eqVal(v, want) {
  if (v instanceof X.FErr) return false;
  if (typeof want === 'number') return typeof v === 'number' && Math.abs(v - want) < 0.001;
  return X.TR_UP(String(v).trim()) === X.TR_UP(String(want).trim());
}
function showVal(v, a, l) { const col = a.replace(/\d+/g, ''); return X.fmt(v, l.sheet.formats && l.sheet.formats[col]); }
function checkTask(t, l) {
  const e = engine(); const cells = S.cur.cells;
  const bad = m => ({ ok: false, msg: m });
  switch (t.type) {
    case 'select': return U.sel === t.cell ? { ok: true } : bad(U.sel ? U.sel + ' hücresini seçtin. Tekrar bak: önce sütun harfi, sonra satır numarası.' : 'Önce tablodan bir hücreye dokun.');
    case 'value': {
      for (const c of t.checks) { const v = e.value(c.cell); if (!eqVal(v, c.equals)) return bad(v === '' ? c.cell + ' hâlâ boş.' : c.cell + ' hücresinde “' + showVal(v, c.cell, l) + '” var, “' + c.equals + '” olmalı.'); }
      return { ok: true };
    }
    case 'formula': {
      const used = []; (t.editable || []).forEach(a => used.push(...X.fnsIn(cells[a])));
      for (const c of t.checks) {
        const raw = cells[c.cell];
        if (raw === undefined || raw === '') return bad(c.cell + ' hâlâ boş. Hücreye dokun ve formülü alttaki kutuya yaz.');
        if (typeof raw !== 'string' || !raw.startsWith('=')) return bad(c.cell + ' hücresine formül değil, sabit bir değer yazmışsın. Formüller = ile başlar.');
        const v = e.value(c.cell);
        if (v instanceof X.FErr) return bad(c.cell + ' hata veriyor: ' + v.code + (v.msg ? ' · ' + v.msg : ''));
        if (c.value !== undefined && !eqVal(v, c.value)) return bad(c.cell + ' şu an ' + showVal(v, c.cell, l) + ' gösteriyor ama sonuç bu olmamalı. Formülündeki aralığı ve işlemi kontrol et.');
        if (c.equals !== undefined && !eqVal(v, c.equals)) return bad(c.cell + ' şu an “' + showVal(v, c.cell, l) + '” gösteriyor, “' + c.equals + '” olmalı. Koşulu ve tırnakları kontrol et.');
        const refs = X.refsIn(raw);
        for (const need of (t.needRefs || [])) {
          const ok = need.includes('$') ? refs.includes(need) : refs.some(r => r.replace(/\$/g, '') === need);
          if (!ok && (t.checks.length === 1)) return bad('Sonuç doğru ama formülde ' + need + ' adresini kullanmalısın.' + (need.includes('$') ? ' $ işaretlerini unutma.' : ''));
        }
        for (const f of (t.forbid || [])) if (raw.includes(f)) return bad('Bu adımda formülde “' + f + '” olmasın, hatayı görmek için onsuz yaz.');
      }
      for (const fn of (t.mustUse || [])) if (!used.includes(fn)) return bad('Sonuç doğru olabilir ama bu görevde ' + fn + ' fonksiyonunu kullanmalısın.');
      return { ok: true };
    }
    case 'fill': {
      const raw = cells[t.from];
      if (typeof raw !== 'string' || !raw.startsWith('=')) return bad(t.from + ' hücresinde formül yok. Önceki görevi kontrol et.');
      if (!cells[t.to]) return bad(t.from + ' hücresine dokunup “Aşağı doldur” düğmesine bas.');
      for (const c of t.checks) { const v = e.value(c.cell); const want = c.value !== undefined ? c.value : c.equals; if (!eqVal(v, want)) return bad(c.cell + ' şu an ' + showVal(v, c.cell, l) + ' gösteriyor. Formülü kontrol edip yeniden doldur.'); }
      return { ok: true };
    }
    case 'sort': {
      if (t.needNoFilter && S.cur.filter) return bad('Önce filtreyi kaldır: filtreli sütunun harfine dokun, “Filtreyi kaldır”ı seç.');
      if (!S.cur.sort || S.cur.sort.col !== t.col || S.cur.sort.dir !== t.dir) return bad(t.col + ' sütununu ' + (t.dir === 'asc' ? 'artan (A → Z / küçükten büyüğe)' : 'azalan (büyükten küçüğe)') + ' sırala. Sütun harfine dokun.');
      return { ok: true };
    }
    case 'filter': {
      const f = S.cur.filter; if (!f || f.col !== t.col || X.TR_UP(f.value) !== X.TR_UP(t.value)) return bad(t.col + ' sütununa “' + t.value + '” filtresi uygula. Sütun harfine dokun.');
      return { ok: true };
    }
    case 'choice': return U.chosen === null ? bad('Bir seçenek işaretle.') : (U.chosen === t.correct ? { ok: true } : bad('Bu değil. Tabloya tekrar bak.'));
  }
  return { ok: true };
}

function answerText(t) {
  if (t.answer) return t.answer;
  switch (t.type) {
    case 'select': return t.cell + ' hücresine dokun';
    case 'value': return t.checks.map(c => c.cell + ' = ' + c.equals).join(' · ');
    case 'sort': return t.col + ' sütununun harfine dokun → ' + (t.dir === 'asc' ? 'artan (A → Z / küçükten büyüğe)' : 'azalan (büyükten küçüğe)');
    case 'filter': return t.col + ' sütununun harfine dokun → ' + t.value;
    case 'fill': return t.from + ' hücresine dokun → Aşağı doldur';
    case 'choice': return t.options[t.correct];
  }
  return '';
}

/* ---------------- Ekranlar ---------------- */
function render() {
  applyTheme();
  let html = '';
  if (U.route === 'lesson' && S.cur) html = viewLesson();
  else if (U.route === 'lessons') html = viewLessons() + nav();
  else if (U.route === 'progress') html = viewProgress() + nav();
  else html = viewHome() + nav();
  if (U.notes) html += notesOverlay(lessonById(U.notes));
  if (U.toast) html += '<div class="toast" role="status">' + esc(U.toast) + '</div>';
  const scrollY = window.scrollY; const sw = document.querySelector('.sheet-wrap'); const sx = sw ? [sw.scrollLeft, sw.scrollTop] : null;
  const ae = document.activeElement; const hadFx = ae && ae.id === 'fx'; const caret = hadFx ? [ae.selectionStart, ae.selectionEnd] : null;
  $app.innerHTML = html;
  window.scrollTo(0, scrollY);
  const sw2 = document.querySelector('.sheet-wrap'); if (sw2 && sx) { sw2.scrollLeft = sx[0]; sw2.scrollTop = sx[1]; }
  if (hadFx) { const fx = document.getElementById('fx'); if (fx && !fx.disabled) { fx.focus(); try { fx.setSelectionRange(caret[0], caret[1]); } catch (e) {} } }
}

function nav() {
  const b = (r, ic, t) => '<button class="' + (U.route === r ? 'on' : '') + '" data-act="route" data-r="' + r + '"' + (U.route === r ? ' aria-current="page"' : '') + '>' + ic + t + '</button>';
  return '<nav class="nav"><div class="nav-in">' + b('home', I.home, 'Bugün') + b('lessons', I.list, 'Dersler') + b('progress', I.chart, 'İlerleme') + '</div></nav>';
}

function viewHome() {
  const d = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = nextLesson(); const doneCount = Object.keys(S.done).length; const total = L.length + UP.length;
  let hero;
  if (n) {
    const sess = (S.cur && S.cur.id === n.id && S.cur.phase !== 'done') ? S.cur : (S.paused || {})[n.id]; const inProg = !!sess; const pp = phaseProgress(sess || null, n);
    const ph = (lbl, v) => '<div class="phase"><div class="bar"><i style="width:' + Math.round(v * 100) + '%"></i></div><span>' + lbl + '</span></div>';
    hero = '<section class="hero"><div class="blob" aria-hidden="true"></div><div class="code" aria-hidden="true">=TOPLA()</div>' +
      '<span class="chip" style="align-self:flex-start;background:var(--orange);color:#fff">BUGÜNÜN DERSİ · ' + n.week + '. Hafta, ' + n.id + '. Gün</span>' +
      '<div style="display:flex;flex-direction:column;gap:4px"><div class="hero-title">' + esc(n.title) + '</div><div class="hero-sub">' + esc(n.goal) + '</div></div>' +
      '<div class="phases">' + ph('Anlatım · 10 dk', pp[0]) + ph('Alıştırma · 20 dk', pp[1]) + ph('Mini sınav · 10 dk', pp[2]) + '</div>' +
      '<button class="btn btn-orange" data-act="open" data-id="' + n.id + '">' + (inProg ? 'Kaldığın yerden devam et' : 'Derse başla') + I.arrow + '</button></section>';
  } else {
    hero = '<section class="hero"><div class="blob" aria-hidden="true"></div><span class="chip" style="align-self:flex-start;background:var(--green);color:#fff">1. HAFTA TAMAM</span>' +
      '<div class="hero-title">Tebrikler Semih, ilk haftayı bitirdin!</div><div class="hero-sub">Excel\'in temelleri artık sende. 2. haftanın dersleri (ETOPLA, DÜŞEYARA, özet tablo) yakında eklenecek. O zamana kadar eski dersleri tekrar edebilirsin.</div>' +
      '<button class="btn btn-orange" data-act="route" data-r="lessons">Dersleri tekrar et' + I.arrow + '</button></section>';
  }
  const wk = L.filter(l => l.week === 1);
  const days = wk.map(l => { const done = !!S.done[l.id]; const now = n && n.id === l.id; return '<button class="day' + (now ? ' now' : '') + '" data-act="open" data-id="' + l.id + '"' + (!isUnlocked(l.id) ? ' disabled' : '') + ' aria-label="' + l.id + '. gün: ' + esc(l.title) + '"><div class="dot' + (done ? ' done' : now ? ' now' : '') + '">' + (done ? I.check : l.id) + '</div>' + l.id + '. gün</button>'; }).join('');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const install = (!standalone && !S.hideInstall) ? '<div class="card install" style="display:flex;flex-direction:column;gap:8px"><div class="between"><b>Ana ekrana ekle</b><button class="btn-sm btn btn-ghost" data-act="hideInstall" style="min-height:32px">Kapat</button></div><div class="muted" style="font-size:13.5px">Uygulama gibi açılması için: Chrome\'da sağ üstteki <b>⋮</b> menüsü → <b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>. İnternet olmadan da çalışır.</div>' + (deferredPrompt ? '<button class="btn btn-navy" data-act="install">Şimdi yükle</button>' : '') + '</div>' : '';
  return '<main class="scroll">' +
    '<div class="between" style="align-items:center"><div><div class="greet-date">' + esc(d.charAt(0).toUpperCase() + d.slice(1)) + '</div><h1 class="h-display" style="font-size:28px">Merhaba Semih</h1></div><button class="avatar" data-act="route" data-r="progress" aria-label="İlerleme ve ayarlar">S</button></div>' +
    hero + install +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="between"><div class="h-display" style="font-size:16px">1. hafta</div><div class="muted" style="font-size:12.5px">' + wk.filter(l => S.done[l.id]).length + ' / ' + wk.length + ' ders bitti</div></div><div class="week">' + days + '</div></section>' +
    '<section class="why"><div class="ic">' + I.target + '</div><div style="display:flex;flex-direction:column;gap:3px"><b style="font-size:14px">Neden öğreniyorsun?</b><div style="font-size:13.5px;line-height:1.45;color:var(--ink2)">YBS 4. sınıftasın. Hedefin 2027 yaz stajını yaptığın yerde işe devam etmek: Bursa\'da ERP veya iş analizi. Excel, bu mülakatlarda ilk sorulan beceri.</div></div></section>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="between"><div class="h-display" style="font-size:16px">Excel yolculuğun</div><div class="muted" style="font-size:12.5px">' + doneCount + ' / ' + total + ' ders</div></div><div class="progress"><i style="width:' + Math.round(doneCount / total * 100) + '%"></i></div><div class="muted" style="font-size:12.5px">' + (n ? 'Sırada: ' + esc(n.title) : 'Sırada: 2. hafta, yakında') + '</div></section>' +
    '</main>';
}

function viewLessons() {
  const n = nextLesson();
  const item = l => {
    const done = S.done[l.id]; const now = n && n.id === l.id; const lock = !isUnlocked(l.id);
    const right = done ? '<span class="chip" style="background:var(--greenSoft);color:var(--greenInk)">%' + Math.round(done.score / done.total * 100) + '</span>' : now ? '<span class="chip" style="background:var(--orangeSoft);color:var(--orangeInk)">Şimdi</span>' : '<span class="muted">' + I.lock + '</span>';
    return '<div style="display:flex;flex-direction:column;gap:6px"><button class="lesson-item' + (done ? ' done' : now ? ' now' : lock ? ' lock' : '') + '" data-act="open" data-id="' + l.id + '"' + (lock ? ' disabled' : '') + '><div class="num">' + (done ? I.check : l.id) + '</div><div style="flex:1;min-width:0"><div class="t">' + esc(l.title) + '</div><div class="s">' + esc(l.short) + ' · 40 dk</div></div>' + right + '</button>' +
      (done ? '<button class="btn btn-sm btn-ghost" style="align-self:flex-start;margin-left:4px" data-act="notes" data-id="' + l.id + '">' + I.book + 'Konu özetini oku</button>' : '') + '</div>';
  };
  const up = u => '<div class="lesson-item lock"><div class="num">' + u.id + '</div><div style="flex:1;min-width:0"><div class="t">' + esc(u.title) + '</div><div class="s">' + esc(u.short) + '</div></div><span class="chip" style="background:var(--soft);color:var(--mute)">Yakında</span></div>';
  return '<main class="scroll"><h1 class="h-display" style="font-size:28px">Dersler</h1>' +
    '<div class="muted" style="font-size:13.5px;margin-top:-6px">Her gün bir ders, yaklaşık 40 dakika: 10 dk anlatım, 20 dk alıştırma, 10 dk mini sınav.</div>' +
    '<div class="kicker" style="margin-top:6px">1. hafta · Temeller ve formüller</div>' + L.filter(l => l.week === 1).map(item).join('') +
    '<div class="kicker" style="margin-top:10px">2. hafta · İş hayatında en çok kullanılanlar</div>' + UP.map(up).join('') +
    '<div class="muted" style="font-size:12.5px;text-align:center;margin-top:6px">Bitirdiğin dersleri istediğin zaman tekrar açabilirsin.</div></main>';
}

function viewProgress() {
  const done = Object.values(S.done); const total = L.length + UP.length;
  const avg = done.length ? Math.round(done.reduce((s, d) => s + d.score / d.total, 0) / done.length * 100) : 0;
  const stat = (v, l) => '<div class="card stat"><div class="v">' + v + '</div><div class="l">' + l + '</div></div>';
  const rows = L.map(l => { const d = S.done[l.id]; return '<div class="between" style="padding:8px 0;border-top:1px solid var(--line)"><span style="font-size:14px">' + l.id + '. ' + esc(l.title) + '</span><span class="muted" style="font-size:13px">' + (d ? d.score + '/' + d.total + ' doğru' : '—') + '</span></div>'; }).join('');
  const th = (k, t) => '<button class="' + (S.theme === k ? 'on' : '') + '" data-act="theme" data-k="' + k + '">' + t + '</button>';
  const restore = U.restore ? '<textarea class="code" id="restoreCode" placeholder="Yedek kodunu buraya yapıştır"></textarea><div class="row"><button class="btn btn-sm btn-ghost" data-act="restoreCancel">Vazgeç</button><button class="btn btn-sm btn-green" data-act="restoreDo">Geri yükle</button></div>' : '';
  const reset = U.confirmReset ? '<div class="fb no"><div style="font-size:13.5px">Bütün ilerlemen silinecek ve 1. dersten başlayacaksın. Emin misin?</div></div><div class="row"><button class="btn btn-sm btn-ghost" data-act="resetCancel">Vazgeç</button><button class="btn btn-sm" style="background:var(--red);color:#fff" data-act="resetDo">Evet, sıfırla</button></div>' : '<button class="btn btn-sm btn-ghost" data-act="resetAsk" style="color:var(--red)">İlerlemeyi sıfırla</button>';
  return '<main class="scroll"><h1 class="h-display" style="font-size:28px">İlerleme</h1>' +
    '<div class="stats">' + stat(done.length + '/' + total, 'tamamlanan ders') + stat(fmtDur(S.seconds), 'toplam çalışma') + stat('%' + avg, 'sınav başarısı') + stat(Object.keys(S.days).length, 'çalıştığın gün') + '</div>' +
    '<section class="card"><div class="h-display" style="font-size:16px;margin-bottom:4px">Ders sonuçları</div>' + rows + '</section>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="h-display" style="font-size:16px">Görünüm</div><div class="seg" role="group" aria-label="Tema">' + th('system', 'Sistem') + th('light', 'Açık') + th('dark', 'Koyu') + '</div></section>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:10px"><div class="h-display" style="font-size:16px">Yedekleme</div><div class="muted" style="font-size:13.5px">İlerlemen bu telefonda saklanıyor. Telefon değiştirirsen yedek kodunu kopyalayıp yeni telefonda geri yükleyebilirsin.</div><div class="row"><button class="btn btn-sm btn-ghost" data-act="backup">Yedek kodunu kopyala</button><button class="btn btn-sm btn-ghost" data-act="restoreOpen">Yedekten yükle</button></div>' + restore + reset + '</section>' +
    '<section class="card" style="font-size:13.5px"><b>Semih için hazırlandı.</b><div class="muted" style="margin-top:4px">Yönetim Bilişim Sistemleri 4. sınıf · Hedef: 2027 yaz stajı, ardından ERP / iş analizi. Excel\'den sonra SQL ve ERP dersleri gelecek.</div></section></main>';
}

/* ---------- Ders ---------- */
function viewLesson() {
  const l = curLesson(); const c = S.cur; const pp = phaseProgress(c, l);
  const names = { intro: 'Anlatım', practice: 'Alıştırma · Görev ' + (c.i + 1) + ' / ' + l.tasks.length, quiz: 'Mini sınav · Soru ' + (c.i + 1) + ' / ' + l.quiz.length, done: 'Ders tamamlandı' };
  const segName = ['Anlatım', 'Alıştırma', 'Mini sınav'], segKey = ['intro', 'practice', 'quiz'];
  const top = '<header class="topbar"><div class="row"><button class="icon-btn" data-act="exit" aria-label="Dersten çık, ilerleme kaydedilir">' + I.x + '</button><div style="flex:1;min-width:0"><div class="sub">Ders ' + l.id + ' · ' + esc(l.title) + '</div><div class="ttl">' + names[c.phase] + '</div></div>' +
    (c.phase === 'intro' ? '<div class="muted" style="font-size:12.5px;font-weight:600">' + (c.i + 1) + ' / ' + l.intro.length + '</div>' : '<button class="btn btn-sm btn-ghost" style="min-height:40px" data-act="notes" data-id="' + l.id + '" aria-label="Konu anlatımını aç">' + I.book + 'Konu</button>') + '</div>' +
    '<div class="segs">' + pp.map((v, k) => '<button class="seg-b' + (c.phase === segKey[k] ? ' on' : '') + '" data-act="phase" data-ph="' + segKey[k] + '" aria-label="' + segName[k] + ' bölümüne git"><div class="bar"><i style="width:' + Math.round(v * 100) + '%"></i></div><span>' + segName[k] + '</span></button>').join('') + '</div></header>';
  if (c.phase === 'intro') return top + viewIntro(l, c);
  if (c.phase === 'practice') return top + viewPractice(l, c);
  if (c.phase === 'quiz') return top + viewQuiz(l, c);
  return top + viewDone(l, c);
}

function miniTable(t) {
  const hl = (r, ci) => (t.hl || []).some(p => p[0] === r && p[1] === ci);
  return '<div class="mini"><table><thead><tr>' + t.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    t.rows.map((row, r) => '<tr>' + row.map((v, ci) => '<td' + (hl(r, ci) ? ' class="hl"' : '') + (ci > 0 && /^[\d.,]+$/.test(v) ? ' style="text-align:right"' : '') + '>' + esc(v) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function fmtFormula(f) { return esc(f).replace(/(\$?[A-Z]{1,2}\$?\d+(?::\$?[A-Z]{1,2}\$?\d+)?)/g, '<span class="r">$1</span>'); }

function viewIntro(l, c) {
  const k = l.intro[c.i]; const last = c.i === l.intro.length - 1;
  let body = '';
  if (c.i === 0) body += '<div class="card" style="background:var(--orangeSoft);border-color:transparent;font-size:14px"><b>Bu derste:</b> ' + esc(l.goal) + '</div>';
  body += '<article class="card icard fade">' + (k.tag ? '<div class="kicker">' + esc(k.tag) + '</div>' : '') + '<h2>' + esc(k.title) + '</h2><div class="lead">' + k.body + '</div>' +
    (k.formula ? '<div class="formula">' + fmtFormula(k.formula) + '</div>' : '') + (k.table ? miniTable(k.table) : '') + '</article>';
  if (k.note) body += '<div class="note">' + I.bulb + '<div>' + esc(k.note) + '</div></div>';
  if (last) body += '<div class="note" style="background:var(--greenSoft)">' + I.case + '<div><b>İşte karşına çıkar:</b> ' + esc(l.why) + '</div></div>';
  body += '<div class="cardnav" aria-hidden="true">' + l.intro.map((_, i) => '<i class="' + (i === c.i ? 'on' : '') + '"></i>').join('') + '</div>';
  return '<main class="lesson-body">' + body + '</main><div class="footer-bar"><div class="footer-in">' +
    (c.i > 0 ? '<button class="btn btn-ghost" style="width:auto;flex:0 0 auto" data-act="introPrev" aria-label="Önceki">' + I.back + '</button>' : '') +
    '<button class="btn btn-navy" data-act="introNext">' + (last ? 'Anladım, alıştırmaya geç' : 'Devam') + I.arrow + '</button></div></div>';
}

function viewSheet(l, t) {
  const e = engine(); const cols = l.sheet.cols; const rows = visibleRows(l);
  const editable = new Set(t.editable || []);
  if (t.type === 'fill') editable.add(t.from);
  const selRaw = U.sel ? S.cur.cells[U.sel] : null;
  const refCells = new Set(); if (U.sel && typeof selRaw === 'string' && selRaw.startsWith('=')) {
    for (const m of (selRaw.toUpperCase().match(/\$?[A-Z]{1,2}\$?\d+(:\$?[A-Z]{1,2}\$?\d+)?/g) || [])) {
      const [a, b] = m.replace(/\$/g, '').split(':'); const A = X.parseAddr(a), B = X.parseAddr(b || a);
      if (A && B) for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) for (let cc = Math.min(A.c, B.c); cc <= Math.max(A.c, B.c); cc++) refCells.add(X.addr(cc, r));
    }
  }
  const widths = l.sheet.widths || [];
  const tw = 30 + [...Array(cols)].reduce((s, _, i) => s + (widths[i] || 80), 0);
  let h = '<div class="sheet-wrap"><table class="sheet" style="width:' + tw + 'px"><colgroup><col style="width:30px">' + [...Array(cols)].map((_, i) => '<col style="width:' + (widths[i] || 80) + 'px">').join('') + '</colgroup><thead><tr><th class="corner"></th>';
  for (let ci = 1; ci <= cols; ci++) {
    const col = X.numToCol(ci); const act = (S.cur.filter && S.cur.filter.col === col) || (S.cur.sort && S.cur.sort.col === col);
    h += '<th class="colh' + (act ? ' act' : '') + '">' + (l.sheet.sortable ? '<button data-act="colmenu" data-col="' + col + '" aria-label="' + col + ' sütunu: sırala veya filtrele">' + col + (act ? ' •' : '') + I.caret + '</button>' : col) + '</th>';
  }
  h += '</tr></thead><tbody>';
  for (const r of rows) {
    h += '<tr' + (r === 1 && l.sheet.header ? ' class="hdr"' : '') + '><td class="rh">' + r + '</td>';
    for (let ci = 1; ci <= cols; ci++) {
      const a = X.addr(ci, r); const raw = S.cur.cells[a]; const v = e.value(a);
      const col = X.numToCol(ci); const f = r === 1 ? null : (l.sheet.formats || {})[col];
      const cls = []; if (typeof v === 'number') cls.push('n'); if (v instanceof X.FErr) cls.push('err');
      if (typeof raw === 'string' && raw.startsWith('=')) cls.push('fx');
      if (editable.has(a)) { cls.push('ed'); if (raw !== undefined && raw !== '') cls.push('has'); }
      if (U.sel === a) cls.push('sel'); else if (refCells.has(a)) cls.push('ref');
      h += '<td class="' + cls.join(' ') + '" data-cell="' + a + '">' + esc(X.fmt(v, f)) + '</td>';
    }
    h += '</tr>';
  }
  h += '</tbody></table></div>';
  return h;
}

function taskUsesSheetInput(t) { return ['value', 'formula', 'fill'].includes(t.type); }

function viewPractice(l, c) {
  const t = l.tasks[c.i];
  const reviewing = c.i < (c.maxTask || 0);
  if (reviewing && !U.fb) { U.fb = { ok: true, title: 'Bu görevi tamamladın' }; if (t.type === 'choice') U.chosen = t.correct; if (t.type === 'select' && !U.sel) U.sel = t.cell; }
  const canReset = !reviewing && c.snap && c.snap[c.i] && t.type !== 'choice' && t.type !== 'select';
  let body = '<section class="card task-card"><div class="between" style="align-items:center"><div class="kicker">Görev ' + (c.i + 1) + (reviewing ? ' · tamamlandı' : '') + '</div>' +
    (canReset ? '<button class="btn btn-sm btn-ghost" style="min-height:32px;padding:0 10px;font-size:12.5px" data-act="resetTask">' + I.undo + 'Tabloyu sıfırla</button>' : '') + '</div><div class="task-text">' + t.text + '</div>' +
    (t.hint && !reviewing ? (U.hint ? '<div class="hint">' + I.bulb + ' ' + esc(t.hint) + '</div>' : '<button class="btn btn-sm btn-ghost" style="align-self:flex-start" data-act="hint">İpucu göster</button>') : '') + '</section>';
  body += viewSheet(l, t);
  if (U.sel) {
    const raw = S.cur.cells[U.sel];
    if (!taskUsesSheetInput(t) && typeof raw === 'string' && raw.startsWith('=')) body += '<div class="muted" style="font-size:12.5px;font-family:var(--mono)">' + U.sel + ': ' + esc(raw) + '</div>';
  }
  if (t.type === 'choice') {
    const order = shuffled('t' + l.id + '-' + c.i, t.options.length);
    body += '<div class="opts">' + order.map((oi, k) => {
      let cls = 'opt'; if (U.fb) { if (oi === t.correct && U.fb.ok) cls += ' right'; else if (oi === U.chosen && !U.fb.ok) cls += ' wrong'; } else if (U.chosen === oi) cls += ' sel';
      return '<button class="' + cls + '" data-act="choose" data-i="' + oi + '"' + (U.fb && U.fb.ok ? ' disabled' : '') + '><span class="k">' + 'ABCD'[k] + '</span>' + esc(t.options[oi]) + '</button>';
    }).join('') + '</div>';
  }
  if (U.fb) body += fbBox(U.fb, t);
  // alt çubuk
  let bar = '<div class="fbar"><div class="fbar-in">';
  if (taskUsesSheetInput(t)) {
    const editable = new Set(t.editable || []); if (t.type === 'fill') editable.add(t.from);
    const canEdit = U.sel && editable.has(U.sel) && t.type !== 'fill';
    const raw = U.sel ? S.cur.cells[U.sel] : '';
    bar += '<div class="row" style="gap:8px"><div class="cellname" aria-label="Seçili hücre">' + (U.sel || '—') + '</div><label for="fx" style="position:absolute;width:1px;height:1px;overflow:hidden">Hücre içeriği</label>' +
      '<input id="fx" class="fx-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ' + (canEdit ? '' : 'disabled ') + 'placeholder="' + (U.sel ? (canEdit ? 'Yaz…' : 'Bu hücre bu görevde değişmiyor') : 'Bir hücreye dokun') + '" value="' + esc(raw === undefined ? '' : (typeof raw === 'number' ? String(raw).replace('.', ',') : raw)) + '">' +
      (canEdit ? '<button class="sq ok" data-act="commit" aria-label="Tamam">' + I.check + '</button><button class="sq x" data-act="cancel" aria-label="Vazgeç">' + I.x + '</button>' : '') + '</div>';
    if (canEdit && (l.sheet.keys || []).length) bar += '<div class="keys">' + l.sheet.keys.map(k => '<button class="key" data-act="key" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>';
  }
  bar += '<div class="row">';
  bar += '<button class="btn btn-ghost" style="width:52px;flex:0 0 52px;padding:0" data-act="prev" aria-label="' + (c.i === 0 ? 'Anlatıma dön' : 'Önceki görev') + '">' + I.back + '</button>';
  if (l.sheet.fill && t.type === 'fill' && !(U.fb && U.fb.ok)) bar += '<button class="btn btn-ghost" style="flex:1" data-act="fill">' + I.down + 'Aşağı doldur</button>';
  if (U.fb && U.fb.ok) bar += '<button class="btn btn-green" style="flex:1" data-act="nextTask">' + (c.i === l.tasks.length - 1 ? 'Mini sınava geç' : 'Sonraki görev') + I.arrow + '</button>';
  else bar += '<button class="btn btn-navy" style="flex:1" data-act="check">Kontrol et</button>';
  bar += '</div></div></div>';
  const pad = taskUsesSheetInput(t) ? 'padding-bottom:230px' : 'padding-bottom:110px';
  return '<main class="lesson-body" style="' + pad + '">' + body + '</main>' + bar + (U.menu ? colMenu(l, U.menu) : '');
}

function fbBox(fb, t) {
  if (fb.ok) return '<div class="fb ok fade" role="status"><div class="ic" style="color:#fff">' + I.check + '</div><div><b class="t">' + esc(fb.title || 'Doğru!') + '</b><div style="font-size:13.5px;line-height:1.45">' + esc(t.explain || '') + '</div>' + (fb.title ? '<div style="font-size:12.5px;margin-top:4px;opacity:.85">Cevap: <b style="font-family:var(--mono)">' + esc(answerText(t)) + '</b></div>' : '') + '</div></div>';
  let h = '<div class="fb no fade" role="status"><div class="ic" style="color:#fff">' + I.x + '</div><div style="flex:1"><b class="t">Henüz değil</b><div style="font-size:13.5px;line-height:1.45">' + esc(fb.msg) + '</div>';
  const ans = answerText(t);
  if (ans && U.attempts >= 2) h += U.showAns ? '<div style="margin-top:8px;font-size:13.5px">Cevap: <b style="font-family:var(--mono)">' + esc(ans) + '</b>' + (t.type === 'choice' ? '' : '<div class="muted" style="font-size:12.5px;margin-top:4px">Kendin yazıp “Kontrol et”e bas, böylece eline yerleşir.</div>') + '</div>' : '<button class="btn btn-sm btn-ghost" style="margin-top:8px" data-act="showAns">Cevabı göster</button>';
  return h + '</div></div>';
}

function colMenu(l, col) {
  const e = engine(); const last = lastDataRow(l); const vals = [];
  for (let r = 2; r <= last; r++) { const v = e.value(col + r); if (v !== '' && !vals.some(x => X.TR_UP(String(x)) === X.TR_UP(String(v)))) vals.push(v); }
  const isNum = vals.every(v => typeof v === 'number');
  const f = S.cur.filter && S.cur.filter.col === col ? S.cur.filter.value : null; const s = S.cur.sort && S.cur.sort.col === col ? S.cur.sort.dir : null;
  let h = '<div class="sheet-backdrop" data-act="menuClose"><div class="sheet-panel" role="dialog" aria-label="' + col + ' sütunu"><div class="grab"></div>' +
    '<div class="h-display" style="font-size:18px">' + col + ' sütunu · ' + esc(e.value(col + '1')) + '</div>' +
    '<div class="kicker" style="margin-top:6px">Sırala</div>' +
    '<button class="menu-btn' + (s === 'asc' ? ' on' : '') + '" data-act="sort" data-col="' + col + '" data-dir="asc">' + (isNum ? 'Küçükten büyüğe' : 'A → Z') + '</button>' +
    '<button class="menu-btn' + (s === 'desc' ? ' on' : '') + '" data-act="sort" data-col="' + col + '" data-dir="desc">' + (isNum ? 'Büyükten küçüğe' : 'Z → A') + '</button>';
  if (!isNum) {
    h += '<div class="kicker" style="margin-top:6px">Filtrele: sadece şunu göster</div>' + vals.map(v => '<button class="menu-btn' + (f !== null && X.TR_UP(f) === X.TR_UP(String(v)) ? ' on' : '') + '" data-act="filter" data-col="' + col + '" data-v="' + esc(v) + '">' + esc(v) + '</button>').join('');
  }
  if (S.cur.filter) h += '<button class="menu-btn" data-act="unfilter" style="color:var(--red)">Filtreyi kaldır (' + S.cur.filter.col + ': ' + esc(S.cur.filter.value) + ')</button>';
  h += '<button class="btn btn-ghost" style="margin-top:6px" data-act="menuClose">Kapat</button></div></div>';
  return h;
}

function viewQuiz(l, c) {
  const q = l.quiz[c.i]; const ans = c.answers[c.i];
  const order = shuffled('q' + l.id + '-' + c.i, q.options.length);
  let body = '<section class="card" style="display:flex;flex-direction:column;gap:6px"><div class="kicker">Soru ' + (c.i + 1) + '</div><div class="task-text" style="font-size:16px">' + esc(q.q) + '</div></section>';
  body += '<div class="opts">' + order.map((oi, k) => {
    let cls = 'opt'; if (ans !== undefined) { if (oi === q.correct) cls += ' right'; else if (oi === ans) cls += ' wrong'; }
    return '<button class="' + cls + '" data-act="answer" data-i="' + oi + '"' + (ans !== undefined ? ' disabled' : '') + '><span class="k">' + 'ABCD'[k] + '</span>' + esc(q.options[oi]) + '</button>';
  }).join('') + '</div>';
  if (ans !== undefined) {
    const ok = ans === q.correct;
    body += '<div class="fb ' + (ok ? 'ok' : 'no') + ' fade"><div class="ic" style="color:#fff">' + (ok ? I.check : I.x) + '</div><div><b class="t">' + (ok ? 'Doğru!' : 'Yanlış') + '</b><div style="font-size:13.5px;line-height:1.45">' + esc(q.explain) + '</div></div></div>';
  }
  return '<main class="lesson-body">' + body + '</main><div class="footer-bar"><div class="footer-in">' +
    '<button class="btn btn-ghost" style="width:52px;flex:0 0 52px;padding:0" data-act="prev" aria-label="' + (c.i === 0 ? 'Alıştırmaya dön' : 'Önceki soru') + '">' + I.back + '</button>' +
    (ans !== undefined ? '<button class="btn btn-navy" style="flex:1" data-act="nextQ">' + (c.i === l.quiz.length - 1 ? 'Sonucu gör' : 'Sonraki soru') + I.arrow + '</button>' : '<div class="muted" style="flex:1;text-align:center;font-size:13px;padding:14px 0">Bir cevap seç</div>') + '</div></div>';
}

function viewDone(l, c) {
  const d = S.done[l.id]; const pct = Math.round(d.score / d.total * 100); const n = nextLesson();
  const msg = pct >= 80 ? 'Harika gidiyorsun Semih!' : pct >= 50 ? 'İyi iş, birkaç konuyu tekrar etmek faydalı olur.' : 'Bu dersi yarın bir kez daha tekrar etmeni öneririm.';
  return '<main class="lesson-body" style="align-items:stretch;text-align:center;padding-top:30px">' +
    '<div class="card" style="display:flex;flex-direction:column;gap:8px;align-items:center;padding:26px 16px"><div class="kicker">Ders ' + l.id + ' tamamlandı</div><div class="score-big">' + d.score + '/' + d.total + '</div><div class="muted">mini sınavda doğru</div><div style="font-weight:700;font-size:16px;margin-top:6px">' + msg + '</div><div class="muted" style="font-size:13px">Bu derste ' + fmtDur(d.seconds || 0) + ' çalıştın.</div></div>' +
    (function () { const wrong = l.quiz.map((q, i) => ({ q, i })).filter(o => c.answers[o.i] !== o.q.correct); if (!wrong.length) return ''; return '<section class="card" style="text-align:left;display:flex;flex-direction:column;gap:10px"><div class="kicker">Yanlış yaptığın sorular</div>' + wrong.map(o => '<div style="border-top:1px solid var(--line);padding-top:10px"><div style="font-weight:600;font-size:14px">' + esc(o.q.q) + '</div><div style="font-size:13px;margin-top:4px;color:var(--greenInk)">Doğrusu: ' + esc(o.q.options[o.q.correct]) + '</div><div class="muted" style="font-size:13px;margin-top:2px">' + esc(o.q.explain) + '</div></div>').join('') + '</section>'; })() +
    '<div class="note" style="text-align:left">' + I.case + '<div><b>Aklında kalsın:</b> ' + esc(l.why) + '</div></div>' +
    '<button class="btn btn-ghost" data-act="notes" data-id="' + l.id + '">' + I.book + 'Konu özetini tekrar oku</button>' +
    (n ? '<div class="card" style="text-align:left"><div class="kicker">Yarın</div><div style="font-weight:700;margin-top:4px">' + esc(n.title) + '</div><div class="muted" style="font-size:13px">' + esc(n.short) + '</div></div>' : '<div class="card" style="text-align:left"><div class="kicker">Sırada</div><div style="font-weight:700;margin-top:4px">2. hafta dersleri yakında eklenecek</div></div>') +
    '</main><div class="footer-bar"><div class="footer-in">' + (pct < 60 ? '<button class="btn btn-ghost" data-act="redo" data-id="' + l.id + '">Tekrar et</button>' : '') + '<button class="btn btn-navy" data-act="finish">Ana sayfaya dön</button></div></div>';
}

function notesOverlay(l) {
  if (!l) return '';
  const cards = l.intro.map((k, i) => '<article class="icard" style="padding:14px 0;border-top:' + (i ? '1px solid var(--line)' : '0') + '">' + (k.tag ? '<div class="kicker">' + esc(k.tag) + '</div>' : '') + '<h2 style="font-size:19px">' + esc(k.title) + '</h2><div class="lead" style="font-size:14.5px">' + k.body + '</div>' +
    (k.formula ? '<div class="formula">' + fmtFormula(k.formula) + '</div>' : '') + (k.table ? miniTable(k.table) : '') + (k.note ? '<div class="note">' + I.bulb + '<div>' + esc(k.note) + '</div></div>' : '') + '</article>').join('');
  return '<div class="sheet-backdrop" data-act="notesClose"><div class="sheet-panel notes-panel" role="dialog" aria-label="Konu anlatımı" style="max-height:88vh"><div class="grab"></div>' +
    '<div class="between" style="align-items:center"><div><div class="kicker">Ders ' + l.id + ' · konu anlatımı</div><div class="h-display" style="font-size:20px">' + esc(l.title) + '</div></div><button class="icon-btn" data-act="notesClose" aria-label="Kapat">' + I.x + '</button></div>' +
    cards + '<div class="note" style="background:var(--greenSoft)">' + I.case + '<div><b>İşte karşına çıkar:</b> ' + esc(l.why) + '</div></div>' +
    '<button class="btn btn-navy" style="margin-top:6px" data-act="notesClose">Kapat ve devam et</button></div></div>';
}

/* ---------------- Olaylar ---------------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (U.route === 'home') render(); });

function insertAtCursor(txt) {
  const fx = document.getElementById('fx'); if (!fx || fx.disabled) return;
  const s = fx.selectionStart ?? fx.value.length, en = fx.selectionEnd ?? fx.value.length;
  let v = fx.value; if (v === '' && txt !== '=' && /^[A-ZÇĞİÖŞÜ]/.test(txt) && txt.endsWith('(')) txt = '=' + txt;
  fx.value = v.slice(0, s) + txt + v.slice(en); const p = s + txt.length; fx.focus(); fx.setSelectionRange(p, p);
}

$app.addEventListener('pointerdown', ev => {
  const td = ev.target.closest('td[data-cell]'); if (!td) return;
  const fx = document.getElementById('fx');
  if (fx && document.activeElement === fx && fx.value.trim().startsWith('=') && td.dataset.cell !== U.sel) { ev.preventDefault(); insertAtCursor(td.dataset.cell); }
});

$app.addEventListener('click', ev => {
  const td = ev.target.closest('td[data-cell]');
  if (td) {
    const fx = document.getElementById('fx');
    if (fx && document.activeElement === fx && fx.value.trim().startsWith('=') && td.dataset.cell !== U.sel) return;
    U.sel = td.dataset.cell; if (U.fb && !U.fb.ok) U.fb = null; render();
    const l = curLesson(); const t = l && l.tasks[S.cur.i];
    if (t && t.type !== 'fill' && (t.editable || []).includes(U.sel)) { const f = document.getElementById('fx'); if (f) { f.focus(); const n = f.value.length; f.setSelectionRange(n, n); } }
    return;
  }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if ((act === 'menuClose' || act === 'notesClose') && ev.target !== el && el.classList.contains('sheet-backdrop')) return;
  handle(act, el);
});

function handle(act, el) {
  const l = curLesson(); const c = S.cur;
  switch (act) {
    case 'route': U.route = el.dataset.r; U.restore = false; U.confirmReset = false; render(); scrollTop(); break;
    case 'open': { const id = +el.dataset.id; if (!isUnlocked(id)) return; startLesson(id); break; }
    case 'exit': U.route = 'home'; resetTaskUI(); save(); render(); scrollTop(); toast('İlerlemen kaydedildi, kaldığın yerden devam edebilirsin.'); break;
    case 'hideInstall': S.hideInstall = true; save(); render(); break;
    case 'install': if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; render(); }); } break;
    case 'introNext': if (c.i < l.intro.length - 1) c.i++; else { c.introDone = true; c.phase = 'practice'; c.i = Math.min(c.maxTask || 0, l.tasks.length - 1); resetTaskUI(); enterTask(); } save(); render(); scrollTop(); break;
    case 'introPrev': goPrev(); break;
    case 'prev': goPrev(); break;
    case 'phase': jumpPhase(el.dataset.ph); break;
    case 'notes': history.pushState({ r: 'notes' }, ''); U.notes = +el.dataset.id; U.menu = null; render(); { const o = document.querySelector('.notes-panel'); if (o) o.scrollTop = 0; } break;
    case 'notesClose': U.notes = null; render(); break;
    case 'resetTask': { const sn = c.snap && c.snap[c.i]; if (sn) { c.cells = JSON.parse(JSON.stringify(sn.cells)); c.filter = sn.filter; c.sort = sn.sort; save(); } U.sel = null; U.fb = null; U.menu = null; toast('Tablo bu görevin başındaki hâline döndü.'); break; }
    case 'hint': U.hint = true; render(); break;
    case 'showAns': U.showAns = true; render(); break;
    case 'choose': U.chosen = +el.dataset.i; U.fb = null; render(); break;
    case 'key': insertAtCursor(el.dataset.k); break;
    case 'commit': { const fx = document.getElementById('fx'); if (U.sel && fx) { commitValue(U.sel, fx.value); U.fb = null; fx.blur(); render(); } break; }
    case 'cancel': { const fx = document.getElementById('fx'); if (fx) fx.blur(); render(); break; }
    case 'fill': {
      const t = l.tasks[c.i];
      if (U.sel !== t.from) { U.fb = { ok: false, msg: 'Önce ' + t.from + ' hücresine dokunup seç, sonra “Aşağı doldur”a bas.' }; render(); break; }
      const raw = c.cells[t.from]; if (typeof raw !== 'string' || !raw.startsWith('=')) { U.fb = { ok: false, msg: t.from + ' hücresinde formül yok.' }; render(); break; }
      fillDown(t.from, t.to); U.fb = null; toast(t.from + ' formülü ' + t.to + ' hücresine kadar kopyalandı'); break;
    }
    case 'check': {
      const t = l.tasks[c.i]; const fx = document.getElementById('fx');
      if (fx && !fx.disabled && U.sel) { const raw = c.cells[U.sel]; const cur = raw === undefined ? '' : (typeof raw === 'number' ? String(raw).replace('.', ',') : raw); if (normalizeInput(fx.value).trim() !== String(cur)) commitValue(U.sel, fx.value); }
      const r = checkTask(t, l); U.fb = r; if (!r.ok) U.attempts++; else { c.maxTask = Math.max(c.maxTask || 0, c.i + 1); save(); } render();
      setTimeout(() => { const fb = document.querySelector('.fb'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30);
      break;
    }
    case 'nextTask': c.maxTask = Math.max(c.maxTask || 0, c.i + 1); if (c.i < l.tasks.length - 1) { c.i++; enterTask(); } else { c.phase = 'quiz'; c.i = firstUnanswered(c, l); } resetTaskUI(); save(); render(); scrollTop(); break;
    case 'colmenu': history.pushState({ r: 'menu' }, ''); U.menu = el.dataset.col; render(); break;
    case 'menuClose': U.menu = null; render(); break;
    case 'sort': sortRows(el.dataset.col, el.dataset.dir); U.menu = null; U.fb = null; U.sel = null; render(); break;
    case 'filter': c.filter = { col: el.dataset.col, value: el.dataset.v }; U.menu = null; U.fb = null; U.sel = null; save(); render(); break;
    case 'unfilter': c.filter = null; U.menu = null; U.fb = null; save(); render(); break;
    case 'answer': c.answers[c.i] = +el.dataset.i; save(); render(); setTimeout(() => { const fb = document.querySelector('.fb'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); break;
    case 'nextQ':
      if (c.i < l.quiz.length - 1) { c.i++; save(); render(); scrollTop(); }
      else if (l.quiz.some((q, i) => c.answers[i] === undefined)) { c.i = firstUnanswered(c, l); save(); render(); scrollTop(); }
      else {
        const score = l.quiz.reduce((s, q, i) => s + (c.answers[i] === q.correct ? 1 : 0), 0);
        S.done[l.id] = { score, total: l.quiz.length, at: todayKey(), seconds: c.seconds || 0 };
        c.phase = 'done'; save(); render(); scrollTop();
      }
      break;
    case 'finish': S.cur = null; U.route = 'home'; save(); render(); scrollTop(); break;
    case 'redo': { const id = +el.dataset.id; S.cur = null; if (S.paused) delete S.paused[id]; startLesson(id); break; }
    case 'theme': S.theme = el.dataset.k; save(); render(); break;
    case 'backup': {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => toast('Yedek kodu kopyalandı. Güvenli bir yere yapıştır.'), () => { prompt('Yedek kodunu kopyala:', code); });
      break;
    }
    case 'restoreOpen': U.restore = true; render(); break;
    case 'restoreCancel': U.restore = false; render(); break;
    case 'restoreDo': {
      const t = document.getElementById('restoreCode'); try { const s = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (!s || s.v !== 1 || typeof s.done !== 'object') throw 0; S = Object.assign({}, DEF, s); save(); U.restore = false; toast('İlerlemen geri yüklendi.'); } catch (e) { toast('Bu kod geçerli bir yedek değil.'); }
      break;
    }
    case 'resetAsk': U.confirmReset = true; render(); break;
    case 'resetCancel': U.confirmReset = false; render(); break;
    case 'resetDo': { const th = S.theme; S = JSON.parse(JSON.stringify(DEF)); S.theme = th; save(); U.confirmReset = false; U.route = 'home'; render(); toast('İlerleme sıfırlandı.'); break; }
  }
}

$app.addEventListener('keydown', ev => {
  if (ev.target.id === 'fx') {
    if (ev.key === 'Enter') { ev.preventDefault(); handle('commit'); }
    if (ev.key === 'Escape') { ev.preventDefault(); handle('cancel'); }
  }
});

window.addEventListener('popstate', () => {
  if (U.notes || U.menu) { U.notes = null; U.menu = null; render(); return; }
  if (U.route === 'lesson' && S.cur) {
    if (isFirstStep(S.cur) || S.cur.phase === 'done') { U.route = 'home'; resetTaskUI(); render(); return; }
    goPrev(); history.pushState({ r: 'lesson' }, ''); return;
  }
  if (U.route !== 'home') { U.route = 'home'; render(); }
});

// Çalışma süresi (ders ekranı açıkken)
setInterval(() => {
  if (U.route === 'lesson' && S.cur && S.cur.phase !== 'done' && document.visibilityState === 'visible') {
    S.seconds += 10; S.cur.seconds = (S.cur.seconds || 0) + 10; S.days[todayKey()] = true; save();
  }
}, 10000);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); }).catch(() => {});
  let reloaded = false; const hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
}

render();
})();
