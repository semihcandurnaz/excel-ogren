// Küçük bir Excel formül motoru (Türkçe fonksiyon adlarıyla).
// Sheet: { cells: { "A1": "Ürün", "C2": 180, "C7": "=TOPLA(C2:C6)" } }
(function (global) {
  'use strict';

  const ERR = {
    NAME: '#AD?', VALUE: '#DEĞER!', REF: '#BAŞV!', DIV0: '#SAYI/0!', NA: '#YOK', CIRC: '#DÖNGÜ!'
  };

  class FErr { constructor(code, msg) { this.code = code; this.msg = msg || ''; } }

  // ---------- Yardımcılar ----------
  function colToNum(col) { let n = 0; for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64); return n; }
  function numToCol(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function parseAddr(a) { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(a.toUpperCase()); if (!m) return null; return { c: colToNum(m[1]), r: +m[2] }; }
  function addr(c, r) { return numToCol(c) + r; }

  const TR_UP = s => s.toLocaleUpperCase('tr-TR');
  // Fonksiyon adı eşlemesi (Türkçe, ASCII ve İngilizce yazımları kabul eder)
  const FN_ALIAS = {
    'TOPLA': 'TOPLA', 'SUM': 'TOPLA',
    'ORTALAMA': 'ORTALAMA', 'AVERAGE': 'ORTALAMA',
    'MAK': 'MAK', 'MAX': 'MAK', 'MAKS': 'MAK',
    'MİN': 'MİN', 'MIN': 'MİN',
    'EĞER': 'EĞER', 'EGER': 'EĞER', 'İF': 'EĞER', 'IF': 'EĞER',
    'ETOPLA': 'ETOPLA', 'SUMİF': 'ETOPLA', 'SUMIF': 'ETOPLA',
    'EĞERSAY': 'EĞERSAY', 'EGERSAY': 'EĞERSAY', 'COUNTİF': 'EĞERSAY', 'COUNTIF': 'EĞERSAY',
    'BAĞ_DEĞ_SAY': 'BAĞ_DEĞ_SAY', 'BAG_DEG_SAY': 'BAĞ_DEĞ_SAY', 'COUNT': 'BAĞ_DEĞ_SAY',
    'BAĞ_DEĞ_DOLU_SAY': 'BAĞ_DEĞ_DOLU_SAY', 'BAG_DEG_DOLU_SAY': 'BAĞ_DEĞ_DOLU_SAY', 'COUNTA': 'BAĞ_DEĞ_DOLU_SAY',
    'DÜŞEYARA': 'DÜŞEYARA', 'DUSEYARA': 'DÜŞEYARA', 'VLOOKUP': 'DÜŞEYARA',
    'YUVARLA': 'YUVARLA', 'ROUND': 'YUVARLA',
    'VE': 'VE', 'AND': 'VE', 'YADA': 'YADA', 'OR': 'YADA',
  };

  // ---------- Tokenizer ----------
  function tokenize(src) {
    const t = []; let i = 0;
    const isL = ch => /[A-Za-zÇĞİÖŞÜçğıöşü_.]/.test(ch);
    while (i < src.length) {
      const ch = src[i];
      if (ch === ' ' || ch === '\t') { i++; continue; }
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(src[i + 1] || ''))) {
        let j = i; while (j < src.length && /[\d.]/.test(src[j])) j++;
        let txt = src.slice(i, j);
        // Türkçe ondalık: 1,2 (virgülden hemen sonra rakam geliyorsa)
        if (src[j] === ',' && /\d/.test(src[j + 1] || '')) { let k = j + 1; while (k < src.length && /\d/.test(src[k])) k++; txt = txt + '.' + src.slice(j + 1, k); j = k; }
        t.push({ k: 'num', v: parseFloat(txt) }); i = j; continue;
      }
      if (ch === '"') {
        let j = i + 1, s = '';
        while (j < src.length && src[j] !== '"') s += src[j++];
        if (j >= src.length) throw new FErr(ERR.VALUE, 'Tırnak kapatılmamış');
        t.push({ k: 'str', v: s }); i = j + 1; continue;
      }
      if (ch === '$' || isL(ch)) {
        let j = i; while (j < src.length && (src[j] === '$' || isL(src[j]) || /\d/.test(src[j]))) j++;
        const word = src.slice(i, j);
        if (/^\$?[A-Za-z]{1,2}\$?\d+$/.test(word)) { t.push({ k: 'ref', v: word.toUpperCase() }); i = j; continue; }
        if (word.includes('$')) throw new FErr(ERR.NAME, '“' + word + '” anlaşılamadı');
        t.push({ k: 'name', v: word }); i = j; continue;
      }
      const two = src.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>') { t.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>%'.includes(ch)) { t.push({ k: 'op', v: ch }); i++; continue; }
      if (ch === '(' || ch === ')') { t.push({ k: ch }); i++; continue; }
      if (ch === ';' || ch === ',') { t.push({ k: 'sep' }); i++; continue; }
      if (ch === ':') { t.push({ k: ':' }); i++; continue; }
      throw new FErr(ERR.NAME, '“' + ch + '” karakteri anlaşılamadı');
    }
    return t;
  }

  // ---------- Parser ----------
  function parse(src) {
    const tk = tokenize(src); let p = 0;
    const peek = () => tk[p]; const next = () => tk[p++];
    const isOp = (...ops) => peek() && peek().k === 'op' && ops.includes(peek().v);
    function cmp() { let n = concat(); while (isOp('=', '<>', '<', '>', '<=', '>=')) { const o = next().v; n = { t: 'bin', o, a: n, b: concat() }; } return n; }
    function concat() { let n = add(); while (isOp('&')) { next(); n = { t: 'bin', o: '&', a: n, b: add() }; } return n; }
    function add() { let n = mul(); while (isOp('+', '-')) { const o = next().v; n = { t: 'bin', o, a: n, b: mul() }; } return n; }
    function mul() { let n = pow(); while (isOp('*', '/')) { const o = next().v; n = { t: 'bin', o, a: n, b: pow() }; } return n; }
    function pow() { let n = unary(); while (isOp('^')) { next(); n = { t: 'bin', o: '^', a: n, b: unary() }; } return n; }
    function unary() { if (isOp('-')) { next(); return { t: 'neg', a: unary() }; } if (isOp('+')) { next(); return unary(); } return postfix(); }
    function postfix() { let n = primary(); while (isOp('%')) { next(); n = { t: 'pct', a: n }; } return n; }
    function primary() {
      const x = next();
      if (!x) throw new FErr(ERR.VALUE, 'Formül eksik bitti');
      if (x.k === 'num') return { t: 'num', v: x.v };
      if (x.k === 'str') return { t: 'str', v: x.v };
      if (x.k === 'ref') {
        if (peek() && peek().k === ':') { next(); const y = next(); if (!y || y.k !== 'ref') throw new FErr(ERR.REF, 'Aralık hatalı, örnek: C2:C6'); return { t: 'range', a: x.v, b: y.v }; }
        return { t: 'ref', v: x.v };
      }
      if (x.k === 'name') {
        const up = TR_UP(x.v); const upA = x.v.toUpperCase();
        if (peek() && peek().k === '(') {
          next(); const fn = FN_ALIAS[up] || FN_ALIAS[upA];
          const args = [];
          if (peek() && peek().k !== ')') { args.push(cmp()); while (peek() && peek().k === 'sep') { next(); args.push(cmp()); } }
          if (!peek() || peek().k !== ')') throw new FErr(ERR.VALUE, 'Parantez kapatılmamış');
          next();
          if (!fn) throw new FErr(ERR.NAME, '“' + x.v + '” diye bir fonksiyon yok');
          return { t: 'fn', fn, args };
        }
        if (up === 'DOĞRU' || upA === 'TRUE' || upA === 'DOGRU') return { t: 'bool', v: true };
        if (up === 'YANLIŞ' || upA === 'FALSE' || upA === 'YANLIS') return { t: 'bool', v: false };
        throw new FErr(ERR.NAME, '“' + x.v + '” anlaşılamadı. Metin yazacaksan tırnak içine al: "' + x.v + '"');
      }
      if (x.k === '(') { const n = cmp(); if (!peek() || peek().k !== ')') throw new FErr(ERR.VALUE, 'Parantez kapatılmamış'); next(); return n; }
      throw new FErr(ERR.VALUE, 'Formülde beklenmeyen bir işaret var');
    }
    const root = cmp();
    if (p < tk.length) throw new FErr(ERR.VALUE, 'Formülün sonunda fazladan bir şey var');
    return root;
  }

  // ---------- Değerlendirme ----------
  function Engine(sheet) { this.sheet = sheet; this.cache = {}; this.stack = new Set(); }

  Engine.prototype.raw = function (a) { const v = this.sheet.cells[a]; return v === undefined ? '' : v; };

  Engine.prototype.value = function (a) {
    a = a.replace(/\$/g, '');
    if (a in this.cache) return this.cache[a];
    const raw = this.raw(a); let v;
    if (typeof raw === 'string' && raw.startsWith('=')) {
      if (this.stack.has(a)) return new FErr(ERR.CIRC, 'Formül kendine başvuruyor');
      this.stack.add(a);
      try { v = this.evalNode(parse(raw.slice(1))); if (Array.isArray(v)) v = v[0]; if (v === null || v === undefined) v = 0; }
      catch (e) { v = e instanceof FErr ? e : new FErr(ERR.VALUE, String(e && e.message || e)); }
      this.stack.delete(a);
    } else if (typeof raw === 'string' && raw.trim() !== '' && isNumStr(raw)) v = toNum(raw);
    else v = raw;
    this.cache[a] = v; return v;
  };

  function isNumStr(s) { return /^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+([.,]\d+)?$|^-?\d+(,\d+)?%$/.test(s.trim()); }
  function toNum(s) {
    s = s.trim(); let pct = false; if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    const n = parseFloat(s); return pct ? n / 100 : n;
  }

  Engine.prototype.rangeVals = function (a, b) {
    const A = parseAddr(a), B = parseAddr(b); if (!A || !B) throw new FErr(ERR.REF);
    const out = [];
    for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++)
      for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) out.push(this.value(addr(c, r)));
    return out;
  };
  Engine.prototype.rangeRows = function (a, b) {
    const A = parseAddr(a), B = parseAddr(b); const rows = [];
    for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) { const row = []; for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) row.push(this.value(addr(c, r))); rows.push(row); }
    return rows;
  };

  function num(v) {
    if (v instanceof FErr) throw v;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (v === '' || v === null || v === undefined) return 0;
    if (typeof v === 'string' && isNumStr(v)) return toNum(v);
    throw new FErr(ERR.VALUE, '“' + v + '” bir sayı değil, matematik işlemi yapılamaz');
  }
  function flatNums(list) { const out = []; for (const v of list) { if (v instanceof FErr) throw v; if (typeof v === 'number') out.push(v); } return out; }

  function matches(v, crit) {
    let op = '=', val = crit;
    if (typeof crit === 'string') {
      const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(crit); op = m[1] || '='; val = m[2];
      if (val !== '' && isNumStr(val)) val = toNum(val);
    }
    if (typeof val === 'number') {
      if (typeof v !== 'number') return op === '<>';
      return op === '=' ? v === val : op === '<>' ? v !== val : op === '<' ? v < val : op === '>' ? v > val : op === '<=' ? v <= val : v >= val;
    }
    const a = TR_UP(String(v)), b = TR_UP(String(val));
    return op === '<>' ? a !== b : op === '=' ? a === b : false;
  }

  Engine.prototype.evalArgList = function (args) {
    const out = [];
    for (const a of args) { if (a.t === 'range') out.push(...this.rangeVals(a.a, a.b)); else out.push(this.evalNode(a)); }
    return out;
  };

  Engine.prototype.evalNode = function (n) {
    switch (n.t) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'bool': return n.v;
      case 'ref': { const p = parseAddr(n.v); if (!p) throw new FErr(ERR.REF); const v = this.value(n.v); if (v instanceof FErr) throw v; return v === '' ? 0 : v; }
      case 'range': throw new FErr(ERR.VALUE, 'Aralık (' + n.a + ':' + n.b + ') tek başına kullanılamaz, bir fonksiyonun içine yaz: =TOPLA(' + n.a + ':' + n.b + ')');
      case 'neg': return -num(this.evalNode(n.a));
      case 'pct': return num(this.evalNode(n.a)) / 100;
      case 'bin': {
        const a = this.evalNode(n.a), b = this.evalNode(n.b);
        switch (n.o) {
          case '+': return num(a) + num(b);
          case '-': return num(a) - num(b);
          case '*': return num(a) * num(b);
          case '/': { const d = num(b); if (d === 0) throw new FErr(ERR.DIV0, 'Sıfıra bölme yapılamaz'); return num(a) / d; }
          case '^': return Math.pow(num(a), num(b));
          case '&': return fmtPlain(a) + fmtPlain(b);
          default: {
            let x = a, y = b;
            if (typeof x === 'string' && typeof y === 'string') { x = TR_UP(x); y = TR_UP(y); }
            else if (typeof x !== typeof y) { if (n.o === '=') return false; if (n.o === '<>') return true; x = typeof x === 'number' ? 0 : 1; y = typeof y === 'number' ? 0 : 1; }
            return n.o === '=' ? x === y : n.o === '<>' ? x !== y : n.o === '<' ? x < y : n.o === '>' ? x > y : n.o === '<=' ? x <= y : x >= y;
          }
        }
      }
      case 'fn': return this.callFn(n.fn, n.args);
    }
    throw new FErr(ERR.VALUE);
  };

  function truthy(v) { if (v instanceof FErr) throw v; if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0; if (typeof v === 'string') { const u = TR_UP(v); if (u === 'DOĞRU') return true; if (u === 'YANLIŞ' || u === '') return false; } throw new FErr(ERR.VALUE, 'Koşul DOĞRU ya da YANLIŞ sonucu vermeli'); }

  Engine.prototype.callFn = function (fn, args) {
    const need = (k) => { if (args.length < k) throw new FErr(ERR.VALUE, fn + ' fonksiyonu en az ' + k + ' değer ister'); };
    switch (fn) {
      case 'TOPLA': return flatNums(this.evalArgList(args)).reduce((s, x) => s + x, 0);
      case 'ORTALAMA': { const xs = flatNums(this.evalArgList(args)); if (!xs.length) throw new FErr(ERR.DIV0, 'Ortalaması alınacak sayı yok'); return xs.reduce((s, x) => s + x, 0) / xs.length; }
      case 'MAK': { const xs = flatNums(this.evalArgList(args)); return xs.length ? Math.max(...xs) : 0; }
      case 'MİN': { const xs = flatNums(this.evalArgList(args)); return xs.length ? Math.min(...xs) : 0; }
      case 'BAĞ_DEĞ_SAY': return flatNums(this.evalArgList(args)).length;
      case 'BAĞ_DEĞ_DOLU_SAY': return this.evalArgList(args).filter(v => v !== '' && v !== null).length;
      case 'YUVARLA': { need(2); const x = num(this.evalNode(args[0])), d = num(this.evalNode(args[1])); const f = Math.pow(10, d); return Math.round(x * f) / f; }
      case 'EĞER': {
        need(2); const c = truthy(this.evalNode(args[0]));
        if (c) return this.evalNode(args[1]);
        return args.length > 2 ? this.evalNode(args[2]) : false;
      }
      case 'VE': return args.every(a => truthy(this.evalNode(a)));
      case 'YADA': return args.some(a => truthy(this.evalNode(a)));
      case 'EĞERSAY': {
        need(2); if (args[0].t !== 'range') throw new FErr(ERR.VALUE, 'EĞERSAY ilk değer olarak bir aralık ister');
        const crit = this.evalNode(args[1]);
        return this.rangeVals(args[0].a, args[0].b).filter(v => matches(v, crit)).length;
      }
      case 'ETOPLA': {
        need(2); if (args[0].t !== 'range') throw new FErr(ERR.VALUE, 'ETOPLA ilk değer olarak bir aralık ister');
        const crit = this.evalNode(args[1]);
        const look = this.rangeVals(args[0].a, args[0].b);
        const sum = args[2] ? (args[2].t === 'range' ? this.rangeVals(args[2].a, args[2].b) : null) : look;
        if (!sum) throw new FErr(ERR.VALUE, 'ETOPLA üçüncü değer olarak bir aralık ister');
        let s = 0; look.forEach((v, i) => { if (matches(v, crit) && typeof sum[i] === 'number') s += sum[i]; }); return s;
      }
      case 'DÜŞEYARA': {
        need(3); const key = this.evalNode(args[0]);
        if (args[1].t !== 'range') throw new FErr(ERR.VALUE, 'DÜŞEYARA ikinci değer olarak bir tablo aralığı ister');
        const col = num(this.evalNode(args[2]));
        const rows = this.rangeRows(args[1].a, args[1].b);
        if (col < 1 || col > rows[0].length) throw new FErr(ERR.REF, 'Sütun numarası tablonun dışında');
        const exact = args.length > 3 ? !truthy(this.evalNode(args[3])) : false;
        for (const r of rows) if (matches(r[0], key)) return r[col - 1];
        if (!exact) {
          let best = null; for (const r of rows) if (typeof r[0] === 'number' && typeof key === 'number' && r[0] <= key) best = r; if (best) return best[col - 1];
        }
        throw new FErr(ERR.NA, '“' + key + '” tablonun ilk sütununda bulunamadı');
      }
    }
    throw new FErr(ERR.NAME);
  };

  function fmtPlain(v) { if (typeof v === 'number') return String(+v.toFixed(10)).replace('.', ','); if (typeof v === 'boolean') return v ? 'DOĞRU' : 'YANLIŞ'; return String(v); }

  function fmt(v, f) {
    if (v instanceof FErr) return v.code;
    if (typeof v === 'boolean') return v ? 'DOĞRU' : 'YANLIŞ';
    if (typeof v === 'number') {
      if (f === '%') return (v * 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + '%';
      const s = v.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
      return f === '₺' ? s + ' ₺' : s;
    }
    return v == null ? '' : String(v);
  }

  // Formülü satır/sütun kaydırarak kopyala ($ işaretlerine uyar)
  function shiftFormula(f, dr, dc) {
    if (typeof f !== 'string' || !f.startsWith('=')) return f;
    let out = '', inStr = false;
    const re = /(\$?)([A-Za-z]{1,2})(\$?)(\d+)/y;
    for (let i = 0; i < f.length;) {
      const ch = f[i];
      if (ch === '"') { inStr = !inStr; out += ch; i++; continue; }
      if (!inStr && /[A-Za-z$]/.test(ch) && !/[A-Za-zÇĞİÖŞÜçğıöşü_\d]/.test(f[i - 1] || '')) {
        re.lastIndex = i; const m = re.exec(f);
        if (m && !/[A-Za-zÇĞİÖŞÜçğıöşü_(]/.test(f[re.lastIndex] || '')) {
          let c = colToNum(m[2].toUpperCase()), r = +m[4];
          if (!m[1]) c += dc; if (!m[3]) r += dr;
          out += (c < 1 || r < 1) ? '#BAŞV!' : m[1] + numToCol(c) + m[3] + r; i = re.lastIndex; continue;
        }
      }
      out += ch; i++;
    }
    return out;
  }

  function refsIn(f) { if (typeof f !== 'string') return []; return (f.toUpperCase().match(/\$?[A-Z]{1,2}\$?\d+/g) || []); }
  function fnsIn(f) {
    if (typeof f !== 'string') return [];
    const out = []; const re = /([A-Za-zÇĞİÖŞÜçğıöşü_.]+)\s*\(/g; let m;
    while ((m = re.exec(f))) { const n = FN_ALIAS[TR_UP(m[1])] || FN_ALIAS[m[1].toUpperCase()]; if (n) out.push(n); }
    return out;
  }

  global.XL = { Engine, parse, fmt, shiftFormula, colToNum, numToCol, parseAddr, addr, FErr, ERR, refsIn, fnsIn, TR_UP, isNumStr, toNum };
})(window);
