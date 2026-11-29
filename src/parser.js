// Kullanıcının yazdığı "500 gr pilav", "2 yumurta ve 1 dilim ekmek" gibi
// cümleleri anlayan küçük ayrıştırıcı. Yapay zekâ yok, sadece kurallar.

(function (root) {
  const FOODS = (root.HanaFoods || require('./foods.js')).FOODS;

  const lower = (s) => String(s || '').toLocaleLowerCase('tr-TR');
  const norm = (s) => lower(s).replace(/[^\p{L}\d.,\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const NUMBER_WORDS = {
    'yarım': 0.5, 'çeyrek': 0.25, 'bir': 1, 'iki': 2, 'üç': 3, 'dört': 4, 'beş': 5,
    'altı': 6, 'yedi': 7, 'sekiz': 8, 'dokuz': 9, 'on': 10,
  };

  // Birim -> tür. g: gram çarpanı, piece: besinin adet ağırlığı, portion: porsiyon
  const UNITS = [
    { re: 'kg|kilo|kilogram', kind: 'g', mult: 1000 },
    { re: 'gr|gram|g', kind: 'g', mult: 1 },
    { re: 'ml|mililitre', kind: 'g', mult: 1 },
    { re: 'lt|litre|l', kind: 'g', mult: 1000 },
    { re: 'adet|tane', kind: 'piece' },
    { re: 'dilim', kind: 'piece', fallback: 30 },
    { re: 'bardak', kind: 'piece', fallback: 200 },
    { re: 'kase|kâse', kind: 'piece', fallback: 250 },
    { re: 'yemek kaşığı|tatlı kaşığı|kaşık', kind: 'piece', fallback: 15 },
    { re: 'ölçek|scoop', kind: 'piece', fallback: 30 },
    { re: 'kutu', kind: 'piece', fallback: 330 },
    { re: 'avuç', kind: 'g', mult: 30 },
    { re: 'porsiyon|tabak', kind: 'portion' },
  ];

  const COOKED_WORDS = ['pişmiş', 'pismis', 'pişirilmiş', 'haşlanmış', 'haşlama', 'ızgara', 'izgara',
    'fırında', 'fırın', 'kızarmış', 'kızartılmış', 'tavada', 'buharda', 'kavrulmuş'];
  const RAW_WORDS = ['çiğ', 'cig', 'çiğken', 'pişmemiş'];

  // Türkçede "tavuk" -> "tavuğu", "yoğurt" -> "yoğurdu" gibi ses değişimleri olur.
  function stems(alias) {
    const out = [alias];
    const map = { k: 'ğ', p: 'b', t: 'd', ç: 'c' };
    const last = alias.slice(-1);
    if (map[last]) out.push(alias.slice(0, -1) + map[last]);
    return out;
  }

  // Uzun takma adlar önce denenir: "kaşar peyniri", "peynir"den önce.
  const ALIAS_INDEX = [];
  for (const food of FOODS) {
    for (const alias of food.aliases) {
      for (const stem of stems(lower(alias))) {
        const suffix = stem.length <= 3 ? '\\p{L}{0,2}' : '\\p{L}{0,5}';
        ALIAS_INDEX.push({ food, len: stem.length, re: new RegExp(`(?:^|\\s)${escapeRe(stem)}${suffix}(?=\\s|$)`, 'u') });
      }
    }
  }
  ALIAS_INDEX.sort((a, b) => b.len - a.len);

  function findFood(text) {
    const t = norm(text);
    for (const entry of ALIAS_INDEX) if (entry.re.test(t)) return entry.food;
    return null;
  }

  function hasWord(t, words) {
    return words.some((w) => new RegExp(`(?:^|\\s)${escapeRe(w)}(?=\\s|$)`, 'u').test(t));
  }

  function parseState(text) {
    const t = norm(text);
    if (hasWord(t, RAW_WORDS)) return 'raw';
    if (hasWord(t, COOKED_WORDS)) return 'cooked';
    return null;
  }

  // "500 gr", "1,5 kg", "iki dilim", "yarım porsiyon" -> { n, unit }
  function parseQty(text) {
    const t = norm(text);
    const unitRe = UNITS.map((u) => u.re).join('|');
    const numRe = `(\\d+(?:[.,]\\d+)?|${Object.keys(NUMBER_WORDS).join('|')})`;
    const m = t.match(new RegExp(`(?:^|\\s)${numRe}(\\s*buçuk)?\\s*(${unitRe})?(?=\\s|$)`, 'u'));
    if (!m) {
      const onlyUnit = t.match(new RegExp(`(?:^|\\s)(${unitRe})(?=\\s|$)`, 'u'));
      return onlyUnit ? { n: 1, unit: unitFor(onlyUnit[1]) } : null;
    }
    let n = NUMBER_WORDS[m[1]] !== undefined ? NUMBER_WORDS[m[1]] : parseFloat(m[1].replace(',', '.'));
    if (m[2]) n += 0.5;
    if (!(n > 0) || n > 100000) return null;
    return { n, unit: m[3] ? unitFor(m[3]) : null };
  }

  function unitFor(word) {
    for (const u of UNITS) if (new RegExp(`^(?:${u.re})$`, 'u').test(word)) return { ...u, word };
    return null;
  }

  // Bir mesajı birden fazla yemeğe böler: "2 yumurta, 1 simit ve çay"
  function splitItems(text) {
    return String(text || '')
      .split(/\s*(?:,|\+|;|\n|&|\bve\b|\bile\b|\bbir de\b)\s*/iu)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Miktarı grama çevirir. Eksik bilgi varsa need alanı döner.
  function resolve(food, qty, state) {
    const hasStates = !!(food.raw && food.cooked);
    let grams = null;
    let label = '';
    let byWeight = false;
    if (!qty) {
      if (food.piece) { grams = food.piece.g; label = `1 ${food.piece.label}`; }
    } else if (qty.unit && qty.unit.kind === 'g') {
      grams = qty.n * qty.unit.mult; byWeight = true; label = `${fmt(grams)} g`;
    } else if (qty.unit && qty.unit.kind === 'portion') {
      grams = qty.n * food.portion; label = `${fmt(qty.n)} porsiyon`;
    } else if (qty.unit && qty.unit.kind === 'piece') {
      const each = food.piece ? food.piece.g : qty.unit.fallback || food.portion;
      grams = qty.n * each; label = `${fmt(qty.n)} ${qty.unit.word === 'tane' ? 'adet' : qty.unit.word}`;
    } else if (food.piece && qty.n <= 30) {
      grams = qty.n * food.piece.g; label = `${fmt(qty.n)} ${food.piece.label}`;
    } else {
      grams = qty.n; byWeight = true; label = `${fmt(grams)} g`;
    }
    if (grams === null) return { need: 'amount' };
    // Adet veya porsiyonla söylenen yemek zaten pişmiş kabul edilir.
    if (hasStates && !state && !byWeight) state = 'cooked';
    if (hasStates && !state) return { need: 'state', grams, label };
    return { grams, label, state: hasStates ? state : null };
  }

  function macros(food, grams, state) {
    const base = food.per || (state === 'raw' ? food.raw : food.cooked);
    const r = grams / 100;
    return {
      k: Math.round(base.k * r),
      p: round1(base.p * r),
      c: round1(base.c * r),
      f: round1(base.f * r),
    };
  }

  // Tanınmayan kelimeye benzer besinleri önerir (yazım hatası için).
  function suggest(text, limit = 3) {
    const words = norm(text).split(' ').filter((w) => w.length >= 3 && !/\d/.test(w));
    const scored = [];
    for (const food of FOODS) {
      let best = Infinity;
      for (const alias of food.aliases) {
        for (const w of words) {
          const a = lower(alias);
          const d = a.startsWith(w.slice(0, 3)) ? Math.min(lev(w, a), 2) : lev(w, a);
          best = Math.min(best, d);
        }
      }
      if (best <= 2) scored.push({ food, best });
    }
    return scored.sort((a, b) => a.best - b.best).slice(0, limit).map((s) => s.food);
  }

  function lev(a, b) {
    const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = dp[j];
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return dp[b.length];
  }

  const round1 = (x) => Math.round(x * 10) / 10;
  const fmt = (x) => String(round1(x)).replace('.', ',');

  const api = { norm, findFood, parseState, parseQty, splitItems, resolve, macros, suggest, fmt };
  root.HanaParser = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
