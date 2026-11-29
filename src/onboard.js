// Tanışma soruları, alt paneller (Bugün / Ayarlar) ve uygulamanın açılışı.
(function () {
  const A = HanaApp, St = HanaStore, C = HanaCharacter;
  const $ = (id) => document.getElementById(id);
  const num = (t) => parseFloat((t.match(/\d+(?:[.,]\d+)?/) || [''])[0].replace(',', '.'));

  const STEPS = [
    { key: 'name', q: () => 'Merhaba! Ben Hana, senin diyet arkadaşınım. Sana nasıl hitap edeyim?',
      parse: (raw) => raw.trim().slice(0, 24) || null, hint: 'Adını yazman yeterli.' },
    { key: 'weight', q: (p) => `Memnun oldum ${p.name}! Günlük hedefini hesaplamak için birkaç soru soracağım. Kaç kilosun?`,
      parse: (_, t) => inRange(num(t), 30, 300), hint: 'Kilonu sayı olarak yaz, örneğin 75.' },
    { key: 'height', q: () => 'Boyun kaç santim?',
      parse: (_, t) => { let n = num(t); if (n > 1 && n < 2.5) n *= 100; return inRange(n, 120, 230); }, hint: 'Boyunu cm olarak yaz, örneğin 175.' },
    { key: 'age', q: () => 'Kaç yaşındasın?', parse: (_, t) => inRange(num(t), 12, 99), hint: 'Yaşını sayı olarak yaz.' },
    { key: 'sex', q: () => 'Kalori hesabı için soruyorum: kadın mısın, erkek mi?', quick: ['Kadın', 'Erkek'],
      parse: (_, t) => (/kad|kız|kiz|bayan/.test(t) ? 'f' : /erk|adam|bay/.test(t) ? 'm' : null), hint: 'Butonlardan birini seçebilirsin.' },
    { key: 'activity', q: () => 'Gün içinde ne kadar hareketlisin?',
      quick: ['Az (masa başı)', 'Orta (haftada 3-4 spor)', 'Çok (her gün spor)'],
      parse: (_, t) => (/orta/.test(t) ? 1.55 : /(çok|cok|her gün)/.test(t) ? 1.725 : /(az|masa)/.test(t) ? 1.375 : null),
      hint: 'Butonlardan birini seçebilirsin.' },
    { key: 'goal', q: () => 'Son soru! Hedefin ne?', quick: ['Kilo vermek', 'Formu korumak', 'Kilo almak'],
      parse: (_, t) => (/ver/.test(t) ? 'lose' : /koru/.test(t) ? 'keep' : /al/.test(t) ? 'gain' : null),
      hint: 'Butonlardan birini seçebilirsin.' },
  ];

  function inRange(n, lo, hi) { return n >= lo && n <= hi ? Math.round(n) : null; }

  function start() {
    A.ask = { type: 'onb', i: 0, p: {} };
    askStep();
  }

  function askStep() {
    const { i, p } = A.ask;
    const s = STEPS[i];
    A.say(s.q(p), { mood: i === 0 ? 'happy' : 'idle', quick: s.quick || [] });
  }

  function answer(raw, t) {
    const a = A.ask;
    const s = STEPS[a.i];
    const v = s.parse(raw, t);
    if (v === null || Number.isNaN(v)) return A.say(`Bunu anlayamadım. ${s.hint}`, { mood: 'think', quick: s.quick || [] });
    a.p[s.key] = v;
    a.i++;
    if (a.i < STEPS.length) return askStep();
    A.ask = null;
    const data = A.data;
    data.profile = a.p;
    A.persist();
    A.updateRings();
    const g = St.targets(a.p);
    A.say(`Hesapladım! Günlük hedefin ${g.k} kcal: ${g.p} g protein, ${g.c} g karbonhidrat, ${g.f} g yağ. Yukarıdaki halkalar gün boyu dolacak.`, { mood: 'excited' });
    A.say(`Şimdi gelelim asıl soruya, ${a.p.name}... Bugün ne yiyeceksin?`, { mood: 'happy', quick: A.EXAMPLES });
  }

  // ---------- Alt paneller ----------
  function openSheet(build) {
    const root = $('sheet-root');
    root.innerHTML = '<div class="backdrop"></div><section class="sheet" role="dialog" aria-modal="true"></section>';
    root.querySelector('.backdrop').onclick = closeSheet;
    build(root.querySelector('.sheet'));
  }
  function closeSheet() { $('sheet-root').innerHTML = ''; }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  function logSheet(el) {
    const items = A.day().items;
    const t = St.totals(items);
    el.innerHTML = `<h2>Bugün yediklerim</h2><div class="list"></div><div class="actions"><button type="button" data-close>Kapat</button></div>`;
    const list = el.querySelector('.list');
    if (!items.length) list.innerHTML = '<p class="empty">Henüz bir şey yok. Hana\'ya ilk yemeğini yaz!</p>';
    items.forEach((it, idx) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<div class="grow"><b></b><small></small></div><button class="del" type="button" aria-label="Sil">×</button>';
      row.querySelector('b').textContent = A.cap(`${it.label ? it.label + ' ' : ''}${it.name}`);
      row.querySelector('small').textContent = `${it.k} kcal · P ${Math.round(it.p)} g · K ${Math.round(it.c)} g · Y ${Math.round(it.f)} g`;
      row.querySelector('.del').onclick = () => {
        items.splice(idx, 1); A.persist(); A.updateRings(); C.setMood('think', 1500); logSheet(el);
      };
      list.appendChild(row);
    });
    if (items.length) {
      const sum = document.createElement('p');
      sum.innerHTML = `<b>Toplam: ${t.k} kcal</b>`;
      list.appendChild(sum);
    }
    el.querySelector('[data-close]').onclick = closeSheet;
  }

  function settingsSheet(el) {
    const p = A.data.profile;
    const g = A.goal();
    el.innerHTML = `<h2>Ayarlar</h2>
      <div class="row"><div class="grow"><b>Günlük hedef</b><small>${g.k} kcal · P ${g.p} g · K ${g.c} g · Y ${g.f} g</small></div></div>
      <div class="row"><div class="grow"><b>Bilgilerin</b><small></small></div></div>
      <div class="actions">
        <button type="button" data-redo>Bilgilerimi yeniden gir</button>
        <button type="button" class="danger" data-clear>Bugünü temizle</button>
        <button type="button" data-close>Kapat</button>
      </div>`;
    el.querySelectorAll('small')[1].textContent = p
      ? `${p.name} · ${p.weight} kg · ${p.height} cm · ${p.age} yaş`
      : 'Henüz tanışmadık.';
    el.querySelector('[data-close]').onclick = closeSheet;
    el.querySelector('[data-redo]').onclick = () => {
      closeSheet();
      A.data.profile = null; A.persist(); A.updateRings();
      start();
    };
    const clear = el.querySelector('[data-clear]');
    clear.onclick = () => {
      if (clear.dataset.armed) {
        A.day().items = []; A.persist(); A.updateRings(); closeSheet();
        A.say('Bugünün listesini temizledim. Sıfırdan başlıyoruz!', { mood: 'shocked', quick: A.EXAMPLES });
        return;
      }
      clear.dataset.armed = '1';
      clear.textContent = 'Emin misin? Tekrar dokun';
    };
  }

  $('btn-log').onclick = () => openSheet(logSheet);
  $('btn-settings').onclick = () => openSheet(settingsSheet);

  // ---------- Açılış ----------
  function boot() {
    C.mount($('avatar'));
    const data = A.data;
    if (data.chat.date !== A.today || !data.profile) data.chat = { date: A.today, msgs: [] };
    data.chat.msgs.forEach(A.renderMsg);
    A.updateRings();
    if (!data.profile) return start();
    if (!data.chat.msgs.length) {
      const h = new Date().getHours();
      const hi = h < 11 ? 'Günaydın' : h < 18 ? 'Selam' : 'İyi akşamlar';
      A.say(`${hi} ${data.profile.name}!`, { mood: 'happy' });
      A.say('Bugün ne yiyeceksin?', { quick: A.EXAMPLES });
    } else {
      A.setQuick(A.EXAMPLES);
    }
  }

  window.HanaOnboard = { answer, start };
  boot();
})();
