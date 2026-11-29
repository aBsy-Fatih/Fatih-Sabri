// Çalıştırmak için: npm test
const test = require('node:test');
const assert = require('node:assert');
const P = require('../src/parser.js');
const S = require('../src/store.js');

function run(text) {
  const food = P.findFood(text);
  return { food, r: food && P.resolve(food, P.parseQty(text), P.parseState(text)) };
}

test('500 gr pilav için çiğ/pişmiş sorulur', () => {
  const { food, r } = run('500 gr pilav');
  assert.equal(food.id, 'pirinc');
  assert.equal(r.need, 'state');
  assert.equal(r.grams, 500);
  assert.equal(P.macros(food, 500, 'cooked').k, 750);
  assert.equal(P.macros(food, 500, 'raw').k, 1800);
});

test('pişmiş kelimesi yazılınca sorulmaz', () => {
  const { r } = run('200 gr ızgara tavuk');
  assert.equal(r.state, 'cooked');
  assert.equal(r.grams, 200);
});

test('adetle yazılan yemekler', () => {
  assert.equal(run('2 yumurta').r.grams, 100);
  assert.equal(run('iki dilim ekmek').r.grams, 60);
  assert.equal(run('bir kase yoğurt').r.grams, 200);
  assert.equal(run('1,5 kg çiğ tavuk').r.grams, 1500);
});

test('Türkçe ekler ve ses değişimi', () => {
  assert.equal(P.findFood('tavuğu yedim').id, 'tavuk');
  assert.equal(P.findFood('kaşar peyniri').id, 'kasar');
  assert.equal(P.findFood('1 gofret').id, 'cikolata');
});

test('miktar yoksa sorulur, tanınmayan yemeğe öneri yapılır', () => {
  assert.equal(run('makarna').r.need, 'amount');
  assert.ok(P.suggest('makarnaa').some((f) => f.id === 'makarna'));
});

test('birden fazla yemek ayrılır', () => {
  assert.deepEqual(P.splitItems('2 yumurta, 1 simit ve çay'), ['2 yumurta', '1 simit', 'çay']);
});

test('hedef kalori ve seri hesabı', () => {
  const g = S.targets({ weight: 80, height: 180, age: 25, sex: 'm', activity: 1.55, goal: 'lose' });
  assert.ok(g.k > 2000 && g.k < 2600, String(g.k));
  assert.equal(g.p, 160);
  const days = {};
  const d = new Date(2026, 10, 29);
  for (let i = 1; i <= 3; i++) { const x = new Date(d); x.setDate(d.getDate() - i); days[S.todayKey(x)] = { items: [{}] }; }
  assert.equal(S.streak(days, d), 3);
});
