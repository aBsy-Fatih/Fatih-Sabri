// Kayıt işleri: profil, günlük yemek listesi, sohbet geçmişi.
// Her şey tarayıcının localStorage'ında durur (sunucu yok).

(function (root) {
  const KEY = 'hana-diyet-v1';

  function load() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(KEY);
      if (raw) return Object.assign(empty(), JSON.parse(raw));
    } catch (e) { /* gizli sekme vb. durumda boş başla */ }
    return empty();
  }

  function save(data) {
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* yoksay */ }
  }

  function empty() {
    return { profile: null, days: {}, chat: { date: null, msgs: [] } };
  }

  function todayKey(d = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  // Mifflin-St Jeor ile günlük kalori ve makro hedefi.
  // activity: 1.375 az, 1.55 orta, 1.725 çok; goal: lose | keep | gain
  function targets(p) {
    const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
    const adjust = { lose: -450, keep: 0, gain: 300 }[p.goal] || 0;
    const kcal = Math.max(1200, Math.round((bmr * p.activity + adjust) / 10) * 10);
    const protein = Math.round(p.weight * (p.goal === 'keep' ? 1.6 : 2));
    const fat = Math.round((kcal * 0.27) / 9);
    const carb = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    return { k: kcal, p: protein, c: carb, f: fat };
  }

  function totals(items) {
    const t = { k: 0, p: 0, c: 0, f: 0 };
    for (const it of items || []) { t.k += it.k; t.p += it.p; t.c += it.c; t.f += it.f; }
    t.p = Math.round(t.p); t.c = Math.round(t.c); t.f = Math.round(t.f);
    return t;
  }

  // Bugünden (bugün boşsa dünden) geriye doğru kaç gün üst üste kayıt var?
  function streak(days, now = new Date()) {
    const has = (d) => days[todayKey(d)] && days[todayKey(d)].items.length > 0;
    const d = new Date(now);
    if (!has(d)) d.setDate(d.getDate() - 1);
    let n = 0;
    while (has(d) && n < 3650) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  const api = { load, save, todayKey, targets, totals, streak };
  root.HanaStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
