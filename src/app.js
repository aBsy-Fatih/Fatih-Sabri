// Uygulamanın beyni: sohbet akışı, soru-cevap, halkaların güncellenmesi.
(function () {
  const P = HanaParser, St = HanaStore, C = HanaCharacter;
  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let data = St.load();
  let today = St.todayKey();
  let ask = null;          // Hana'nın cevap beklediği soru
  let queue = [];          // sırada bekleyen yemekler ("2 yumurta ve 1 simit")
  let batch = [];          // bu mesajla eklenenler
  let chain = Promise.resolve();

  const day = () => (data.days[today] = data.days[today] || { items: [] });
  const persist = () => St.save(data);
  const goal = () => (data.profile ? St.targets(data.profile) : { k: 2000, p: 120, c: 220, f: 65 });
  const name = () => (data.profile && data.profile.name) || '';

  // ---------- Mesajlar ----------
  function renderMsg(m) {
    const el = document.createElement('div');
    el.className = 'msg ' + (m.who === 'hana' ? 'hana-msg' : 'me');
    if (m.who === 'hana') {
      const who = document.createElement('span');
      who.className = 'who';
      who.textContent = 'Hana';
      el.appendChild(who);
    }
    if (m.text) el.appendChild(document.createTextNode(m.text));
    if (m.card) el.appendChild(foodCard(m.card));
    $('chat').appendChild(el);
    $('chat').scrollTop = $('chat').scrollHeight;
    return el;
  }

  function foodCard(c) {
    const box = document.createElement('div');
    box.className = 'food-card';
    box.innerHTML = '<div class="fc-title"></div><div class="fc-kcal"></div><div class="pills"></div>';
    box.querySelector('.fc-title').textContent = c.title;
    box.querySelector('.fc-kcal').innerHTML = `${c.k} <small>kcal</small>`;
    const pills = box.querySelector('.pills');
    [['p', 'Protein'], ['c', 'Karb'], ['f', 'Yağ']].forEach(([k, label]) => {
      const s = document.createElement('span');
      s.className = 'pill ' + k;
      s.textContent = `${label} ${P.fmt(c[k])} g`;
      pills.appendChild(s);
    });
    return box;
  }

  function addMsg(m) {
    renderMsg(m);
    data.chat.msgs.push(m);
    if (data.chat.msgs.length > 80) data.chat.msgs.splice(0, data.chat.msgs.length - 80);
    persist();
  }

  // Hana yazıyor... efekti ile konuşur. Sırayla çalışsın diye zincirlenir.
  function say(text, opts = {}) {
    chain = chain.then(() => new Promise((done) => {
      const typing = document.createElement('div');
      typing.className = 'msg hana-msg typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      $('chat').appendChild(typing);
      $('chat').scrollTop = $('chat').scrollHeight;
      const wait = 320 + Math.min((text || '').length * 10, 650);
      setTimeout(() => {
        typing.remove();
        addMsg({ who: 'hana', text, card: opts.card });
        if (opts.mood) C.setMood(opts.mood, opts.mood === 'idle' ? 0 : 3500);
        if (opts.quick) setQuick(opts.quick);
        done();
      }, wait);
    }));
    return chain;
  }

  // Hızlı cevap butonları. Her biri {label, run?}; run yoksa label yazılmış gibi davranır.
  function setQuick(list) {
    const q = $('quick');
    q.innerHTML = '';
    (list || []).forEach((o) => {
      const item = typeof o === 'string' ? { label: o } : o;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = item.label;
      b.onclick = () => {
        setQuick([]);
        addMsg({ who: 'me', text: item.label });
        if (item.run) item.run(); else handle(item.label);
      };
      q.appendChild(b);
    });
  }

  const EXAMPLES = ['500 gr pilav', '2 yumurta ve 1 dilim ekmek', '1 kase yoğurt'];

  // ---------- Halkalar ----------
  function updateRings() {
    const g = goal(), t = St.totals(day().items);
    const ring = $('ring-kcal'), bar = ring.querySelector('.bar');
    const circ = 2 * Math.PI * 42;
    const pct = g.k ? t.k / g.k : 0;
    bar.style.strokeDashoffset = circ * (1 - Math.min(pct, 1));
    ring.classList.toggle('over', t.k > g.k);
    $('kcal-left').textContent = t.k > g.k ? '+' + (t.k - g.k) : g.k - t.k;
    $('kcal-sub').textContent = t.k > g.k ? 'kcal fazla' : 'kcal kaldı';
    for (const k of ['p', 'c', 'f']) {
      $('m-' + k).style.width = Math.min(100, (t[k] / (g[k] || 1)) * 100) + '%';
      $('v-' + k).textContent = `${t[k]} / ${g[k]} g`;
    }
    const s = St.streak(data.days);
    $('streak').textContent = s > 0 ? `${s} gün seri` : 'Seriyi başlat!';
  }

  // ---------- Ana giriş ----------
  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('input').value.trim();
    if (!text) return;
    $('input').value = '';
    setQuick([]);
    addMsg({ who: 'me', text });
    handle(text);
  });

  function checkNewDay() {
    const k = St.todayKey();
    if (k !== today) { today = k; data.chat = { date: today, msgs: [] }; $('chat').innerHTML = ''; updateRings(); }
  }

  function handle(text) {
    checkNewDay();
    const t = P.norm(text);
    if (ask) return answer(text, t);
    if (/^(yardım|yardim|help|\?|ne yazayım|nasıl)/.test(t)) return help();
    if (/^(geri al|sil|son(u|unu)? sil|iptal)$/.test(t)) return undo();
    if (/^(özet|ozet|toplam|bugün|bugun|durum)$/.test(t)) return summary();
    if (/^(merhaba|selam|sa|hey|naber|slm)\b/.test(t) && !P.findFood(t)) {
      return say(`Selam ${name()}! Ne yedin, ne yiyeceksin? Yaz, hemen hesaplayayım.`, { mood: 'happy', quick: EXAMPLES });
    }
    queue.push(...P.splitItems(text));
    next();
  }

  // Sıradaki yemekleri tek tek işler; bir soru sorulursa durur.
  function next() {
    while (queue.length && !ask) processItem(queue.shift());
    if (!ask && batch.length) { reactProgress(); batch = []; }
  }

  function processItem(txt, forcedFood) {
    const food = forcedFood || P.findFood(txt);
    if (!food) return unknownFood(txt);
    const qty = P.parseQty(txt);
    const r = P.resolve(food, qty, P.parseState(txt));
    if (r.need === 'amount') return askAmount(food, P.parseState(txt));
    if (r.need === 'state') return askState(food, r);
    logItem(food, r);
  }

  function askAmount(food, state) {
    ask = { type: 'amount', food, state };
    const quick = food.piece
      ? [`1 ${food.piece.label}`, `2 ${food.piece.label}`, '1 porsiyon']
      : ['100 gr', '200 gr', '1 porsiyon'];
    say(`${cap(food.name)}, güzel! Ne kadar yedin? Gram, adet ya da porsiyon yazabilirsin.`, { mood: 'think', quick });
  }

  function askState(food, r) {
    ask = { type: 'state', food, r };
    say(`${r.label} ${food.name}... Bu ağırlık çiğ hali mi, pişmiş hali mi? Pişince su çektiği için kalorisi çok değişiyor.`,
      { mood: 'think', quick: ['Pişmiş', 'Çiğ'] });
  }

  function unknownFood(txt) {
    const sugg = P.suggest(txt);
    ask = { type: 'unknown', txt };
    const quick = sugg.map((f) => ({ label: cap(f.name), run: () => { ask = null; processItem(txt, f); next(); } }));
    quick.push({ label: 'Elle gireyim', run: () => startManual(txt) });
    quick.push({ label: 'Boş ver', run: () => { ask = null; say('Tamam, geçiyorum.', { mood: 'idle' }); next(); } });
    say(sugg.length
      ? `Hmm, "${txt}" listemde yok. Bunlardan biri mi demek istedin?`
      : `"${txt}" ne, bilmiyorum. Kalorisini ve makrolarını sen yazar mısın?`,
    { mood: 'think', quick });
  }

  // ---------- Cevapları işleme ----------
  function answer(text, t) {
    const a = ask;
    if (a.type === 'onb') return HanaOnboard.answer(text, t);
    if (a.type === 'manual') return manualAnswer(t);

    if (a.type === 'state') {
      let state = null;
      if (/(^|\s)(çiğ|cig|ciğ|çig)/.test(t)) state = 'raw';
      else if (/(piş|pis|haşla|hasla|ızgara|izgara|fırın|kızar)/.test(t)) state = 'cooked';
      if (state) { ask = null; logItem(a.food, { grams: a.r.grams, label: a.r.label, state }); return next(); }
    }
    if (a.type === 'amount') {
      const qty = P.parseQty(t);
      if (qty && !P.findFood(t)) {
        ask = null;
        const r = P.resolve(a.food, qty, a.state || P.parseState(t));
        if (r.need === 'state') askState(a.food, r); else logItem(a.food, r);
        return next();
      }
    }
    if (a.type === 'unknown' && /elle/.test(t)) return startManual(a.txt);
    if (a.type === 'unknown' && /(boş ver|bos ver|geç|gec|vazgeç)/.test(t)) { ask = null; say('Tamam, geçiyorum.'); return next(); }

    // Soruya cevap değil de yeni bir yemek yazdıysa onu işle.
    if (P.findFood(t) || a.type === 'unknown') { ask = null; queue.unshift(...P.splitItems(text)); return next(); }
    const again = a.type === 'state' ? ['Pişmiş', 'Çiğ'] : ['100 gr', '1 porsiyon'];
    say(a.type === 'state' ? 'Çiğ mi pişmiş mi? Birini seçmen yeterli.' : 'Miktarı anlayamadım. Örneğin "150 gr" ya da "2 adet" yazabilirsin.',
      { mood: 'think', quick: again });
  }

  const MANUAL = [
    ['k', 'Kaç kalori (kcal)?'],
    ['p', 'Kaç gram protein?'],
    ['c', 'Kaç gram karbonhidrat?'],
    ['f', 'Son olarak kaç gram yağ?'],
  ];

  function startManual(txt) {
    ask = { type: 'manual', name: txt, step: 0, vals: {} };
    say(`Tamam, "${txt}" için ${MANUAL[0][1].toLocaleLowerCase('tr-TR')}`, { mood: 'happy', quick: [] });
  }

  function manualAnswer(t) {
    const a = ask;
    const key = MANUAL[a.step][0];
    let n = parseFloat((t.match(/\d+(?:[.,]\d+)?/) || [''])[0].replace(',', '.'));
    if (/bilmiyorum|yok|geç|gec/.test(t) && key !== 'k') n = 0;
    if (!(n >= 0) || n > 5000) return say('Sadece sayı yazman yeterli, örneğin 250.', { quick: key === 'k' ? [] : ['Bilmiyorum'] });
    a.vals[key] = n;
    a.step++;
    if (a.step < MANUAL.length) return say(MANUAL[a.step][1], { quick: ['Bilmiyorum'] });
    ask = null;
    const item = { name: a.name, label: '', state: null, grams: null, k: Math.round(a.vals.k), p: a.vals.p, c: a.vals.c, f: a.vals.f };
    saveItem(item, a.name);
    next();
  }

  // ---------- Kayıt ----------
  function logItem(food, r) {
    const m = P.macros(food, r.grams, r.state);
    const stateWord = r.state === 'raw' ? 'çiğ ' : r.state === 'cooked' && food.raw ? 'pişmiş ' : '';
    const shown = r.state === 'raw' && food.rawName ? food.rawName : food.name;
    saveItem({ name: shown, label: r.label, state: r.state, grams: r.grams, ...m }, `${r.label} ${stateWord}${shown}`);
  }

  function saveItem(item, title) {
    item.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    item.t = Date.now();
    day().items.push(item);
    persist();
    updateRings();
    batch.push(item);
    let line, mood = 'happy';
    if (item.k >= 700) { line = pick(['Ooo, bu baya doyurucuymuş!', 'Hoppala, büyük porsiyon!']); mood = 'shocked'; }
    else if (item.p >= 20 && item.p * 4 >= item.k * 0.3) line = pick(['Protein dolu! Kasların teşekkür ediyor.', 'Vay, protein canavarı!']);
    else if (item.k <= 80) line = pick(['Hafif ve ferah, bayıldım!', 'Bu neredeyse bedava kalori.']);
    else line = pick(['Not aldım!', 'Tamamdır, yazdım.', 'Kaydettim!']);
    say(line, { mood, card: { title: cap(title), k: item.k, p: item.p, c: item.c, f: item.f } });
  }

  function reactProgress() {
    const g = goal(), t = St.totals(day().items);
    const pct = t.k / g.k;
    const quick = ['Geri al', 'Özet'];
    if (pct > 1.1) return say(`Eyvah, hedefi ${t.k - g.k} kcal geçtik! Dert etme, yarın biraz dengeleriz.`, { mood: 'shocked', quick });
    if (pct >= 0.95) return say(`Bugünkü hedef tamam! Harikasın ${name()}.`, { mood: 'excited', quick });
    const left = g.k - t.k, pLeft = Math.max(0, g.p - t.p);
    if (pct >= 0.75 && t.p / g.p < 0.6) return say(`${left} kcal kaldı ama protein geride (${pLeft} g eksik). Tavuk, yoğurt ya da yumurta iyi gider.`, { mood: 'think', quick });
    if (pct >= 0.75) return say(`Hedefe çok az kaldı: ${left} kcal.`, { mood: 'happy', quick });
    say(`Bugün ${left} kcal ve ${pLeft} g protein hakkın kaldı. Başka ne yedin?`, { mood: 'idle', quick });
  }

  function undo() {
    const it = day().items.pop();
    persist(); updateRings();
    if (!it) return say('Bugün henüz bir şey yazmadın ki!', { mood: 'think', quick: EXAMPLES });
    say(`Son kaydı sildim: ${it.label ? it.label + ' ' : ''}${it.name} (${it.k} kcal).`, { mood: 'idle' });
  }

  function summary() {
    const items = day().items, g = goal(), t = St.totals(items);
    if (!items.length) return say('Bugün liste boş. Hadi, ilk yemeği yaz!', { quick: EXAMPLES });
    const lines = items.map((i) => `• ${i.label ? i.label + ' ' : ''}${i.name}: ${i.k} kcal`).join('\n');
    say(`Bugün yediklerin:\n${lines}\n\nToplam ${t.k} / ${g.k} kcal, protein ${t.p} / ${g.p} g.`, { mood: 'happy' });
  }

  function help() {
    say('Bana yediğini normal yazman yeterli: "500 gr pişmiş pilav", "2 yumurta ve 1 simit", "1 kase yoğurt". ' +
      '"geri al" son kaydı siler, "özet" bugünü gösterir.', { mood: 'happy', quick: EXAMPLES });
  }

  const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s);
  const api = { say, setQuick, addMsg, updateRings, renderMsg, next, cap, EXAMPLES,
    get data() { return data; }, set data(v) { data = v; },
    get ask() { return ask; }, set ask(v) { ask = v; },
    get today() { return today; }, day, persist, goal, name };
  window.HanaApp = api;
})();
