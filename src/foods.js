// Besin tablosu: tüm değerler 100 gram içindir.
// k = kalori (kcal), p = protein (g), c = karbonhidrat (g), f = yağ (g)
// raw/cooked olan besinlerde Hana "çiğ mi pişmiş mi?" diye sorar.
// piece = 1 adet/dilim/bardak kaç gram, portion = 1 porsiyon kaç gram.
// Değerler yaklaşık ortalamalardır (USDA ve TürKomp benzeri kaynaklar).
// Yeni besin eklemek için listeye bir satır eklemen yeterli.

(function (root) {
  const FOODS = [
    // Tahıllar
    { id: 'pirinc', name: 'pilav', rawName: 'pirinç', aliases: ['pilav', 'pirinç', 'pirinc', 'rice'],
      raw: { k: 360, p: 6.7, c: 79, f: 0.6 }, cooked: { k: 150, p: 2.8, c: 30, f: 2.5 }, portion: 200 },
    { id: 'bulgur', name: 'bulgur', aliases: ['bulgur', 'bulgur pilavı'],
      raw: { k: 342, p: 12.3, c: 76, f: 1.3 }, cooked: { k: 110, p: 3.5, c: 21, f: 2 }, portion: 200 },
    { id: 'makarna', name: 'makarna', aliases: ['makarna', 'spagetti', 'erişte', 'pasta'],
      raw: { k: 371, p: 13, c: 75, f: 1.5 }, cooked: { k: 158, p: 5.8, c: 31, f: 0.9 }, portion: 250 },
    { id: 'yulaf', name: 'yulaf', aliases: ['yulaf', 'yulaf ezmesi', 'oat'],
      raw: { k: 389, p: 16.9, c: 66, f: 6.9 }, cooked: { k: 71, p: 2.5, c: 12, f: 1.5 }, portion: 50 },
    { id: 'ekmek', name: 'beyaz ekmek', aliases: ['ekmek', 'beyaz ekmek', 'francala'],
      per: { k: 265, p: 9, c: 49, f: 3.2 }, piece: { g: 30, label: 'dilim' }, portion: 60 },
    { id: 'tamekmek', name: 'tam buğday ekmeği', aliases: ['tam buğday ekmeği', 'tam buğday', 'kepekli ekmek', 'çavdar ekmeği'],
      per: { k: 247, p: 13, c: 41, f: 3.4 }, piece: { g: 30, label: 'dilim' }, portion: 60 },
    { id: 'simit', name: 'simit', aliases: ['simit'],
      per: { k: 320, p: 10, c: 58, f: 5 }, piece: { g: 100, label: 'adet' }, portion: 100 },
    { id: 'lavas', name: 'lavaş', aliases: ['lavaş', 'lavas', 'tortilla'],
      per: { k: 290, p: 8, c: 55, f: 4 }, piece: { g: 60, label: 'adet' }, portion: 60 },

    // Et, tavuk, balık, yumurta
    { id: 'tavuk', name: 'tavuk göğsü', aliases: ['tavuk göğsü', 'tavuk', 'piliç', 'chicken'],
      raw: { k: 120, p: 22.5, c: 0, f: 2.6 }, cooked: { k: 165, p: 31, c: 0, f: 3.6 }, portion: 150 },
    { id: 'kiyma', name: 'dana kıyma', aliases: ['kıyma', 'dana kıyma', 'kiyma'],
      raw: { k: 250, p: 17, c: 0, f: 20 }, cooked: { k: 270, p: 25, c: 0, f: 18 }, portion: 150 },
    { id: 'biftek', name: 'dana eti', aliases: ['dana eti', 'biftek', 'antrikot', 'bonfile', 'kırmızı et', 'kuşbaşı', 'et'],
      raw: { k: 190, p: 20, c: 0, f: 12 }, cooked: { k: 250, p: 26, c: 0, f: 15 }, portion: 150 },
    { id: 'kofte', name: 'köfte', aliases: ['köfte', 'kofte', 'izgara köfte'],
      per: { k: 250, p: 18, c: 8, f: 16 }, piece: { g: 30, label: 'adet' }, portion: 150 },
    { id: 'somon', name: 'somon', aliases: ['somon', 'salmon'],
      raw: { k: 208, p: 20, c: 0, f: 13 }, cooked: { k: 206, p: 22, c: 0, f: 12 }, portion: 150 },
    { id: 'balik', name: 'balık (beyaz)', aliases: ['balık', 'levrek', 'çipura', 'hamsi', 'balik'],
      raw: { k: 100, p: 19, c: 0, f: 2.5 }, cooked: { k: 130, p: 24, c: 0, f: 3.5 }, portion: 200 },
    { id: 'ton', name: 'ton balığı (konserve)', aliases: ['ton balığı', 'ton', 'tuna'],
      per: { k: 116, p: 26, c: 0, f: 1 }, piece: { g: 80, label: 'kutu' }, portion: 80 },
    { id: 'yumurta', name: 'yumurta', aliases: ['yumurta', 'haşlanmış yumurta', 'egg'],
      per: { k: 143, p: 12.6, c: 0.7, f: 9.5 }, piece: { g: 50, label: 'adet' }, portion: 100 },
    { id: 'sucuk', name: 'sucuk', aliases: ['sucuk'],
      per: { k: 450, p: 20, c: 2, f: 40 }, piece: { g: 10, label: 'dilim' }, portion: 50 },
    { id: 'doner', name: 'tavuk döner', aliases: ['döner', 'tavuk döner', 'doner'],
      per: { k: 200, p: 20, c: 5, f: 11 }, portion: 150 },
    { id: 'durum', name: 'dürüm', aliases: ['dürüm', 'durum'],
      per: { k: 230, p: 12, c: 24, f: 9 }, piece: { g: 300, label: 'adet' }, portion: 300 },
    { id: 'kebap', name: 'kebap', aliases: ['kebap', 'kebab', 'adana', 'urfa', 'iskender', 'şiş'],
      per: { k: 250, p: 17, c: 3, f: 19 }, portion: 200 },
    { id: 'lahmacun', name: 'lahmacun', aliases: ['lahmacun'],
      per: { k: 230, p: 11, c: 30, f: 7 }, piece: { g: 130, label: 'adet' }, portion: 130 },

    // Baklagiller ve sebzeler
    { id: 'mercimek', name: 'mercimek', aliases: ['mercimek'],
      raw: { k: 352, p: 24.6, c: 63, f: 1.1 }, cooked: { k: 116, p: 9, c: 20, f: 0.4 }, portion: 200 },
    { id: 'corba', name: 'mercimek çorbası', aliases: ['mercimek çorbası', 'çorba', 'corba'],
      per: { k: 60, p: 3.5, c: 9, f: 1.2 }, piece: { g: 250, label: 'kase' }, portion: 250 },
    { id: 'nohut', name: 'nohut', aliases: ['nohut', 'humus'],
      raw: { k: 364, p: 19, c: 61, f: 6 }, cooked: { k: 164, p: 8.9, c: 27, f: 2.6 }, portion: 200 },
    { id: 'fasulye', name: 'kuru fasulye', aliases: ['kuru fasulye', 'fasulye', 'barbunya'],
      raw: { k: 333, p: 23.6, c: 60, f: 0.8 }, cooked: { k: 127, p: 8.7, c: 22.8, f: 0.5 }, portion: 250 },
    { id: 'patates', name: 'patates', aliases: ['patates', 'haşlanmış patates', 'fırın patates'],
      raw: { k: 77, p: 2, c: 17, f: 0.1 }, cooked: { k: 87, p: 1.9, c: 20, f: 0.1 }, piece: { g: 170, label: 'adet' }, portion: 200 },
    { id: 'kizartma', name: 'patates kızartması', aliases: ['patates kızartması', 'kızartma', 'cips'],
      per: { k: 312, p: 3.4, c: 41, f: 15 }, portion: 150 },
    { id: 'salata', name: 'salata', aliases: ['salata', 'yeşillik', 'marul', 'çoban salata'],
      per: { k: 20, p: 1.2, c: 3.5, f: 0.2 }, piece: { g: 200, label: 'kase' }, portion: 200 },
    { id: 'domates', name: 'domates', aliases: ['domates'],
      per: { k: 18, p: 0.9, c: 3.9, f: 0.2 }, piece: { g: 120, label: 'adet' }, portion: 120 },
    { id: 'salatalik', name: 'salatalık', aliases: ['salatalık', 'salatalik', 'hıyar'],
      per: { k: 15, p: 0.7, c: 3.6, f: 0.1 }, piece: { g: 150, label: 'adet' }, portion: 150 },
    { id: 'brokoli', name: 'brokoli', aliases: ['brokoli'],
      raw: { k: 34, p: 2.8, c: 7, f: 0.4 }, cooked: { k: 35, p: 2.4, c: 7, f: 0.4 }, portion: 150 },
    { id: 'menemen', name: 'menemen', aliases: ['menemen', 'omlet'],
      per: { k: 110, p: 6, c: 4, f: 8 }, portion: 250 },

    // Süt ürünleri
    { id: 'beyazpeynir', name: 'beyaz peynir', aliases: ['beyaz peynir', 'peynir', 'feta'],
      per: { k: 264, p: 17, c: 2, f: 21 }, piece: { g: 30, label: 'dilim' }, portion: 50 },
    { id: 'kasar', name: 'kaşar peyniri', aliases: ['kaşar', 'kasar', 'kaşar peyniri'],
      per: { k: 360, p: 25, c: 1.5, f: 28 }, piece: { g: 20, label: 'dilim' }, portion: 40 },
    { id: 'yogurt', name: 'yoğurt', aliases: ['yoğurt', 'yogurt'],
      per: { k: 61, p: 3.5, c: 4.7, f: 3.3 }, piece: { g: 200, label: 'kase' }, portion: 200 },
    { id: 'sut', name: 'süt', aliases: ['süt', 'sut'],
      per: { k: 61, p: 3.2, c: 4.8, f: 3.3 }, piece: { g: 200, label: 'bardak' }, portion: 200 },
    { id: 'ayran', name: 'ayran', aliases: ['ayran'],
      per: { k: 36, p: 1.7, c: 2.6, f: 2 }, piece: { g: 200, label: 'bardak' }, portion: 200 },
    { id: 'whey', name: 'protein tozu', aliases: ['protein tozu', 'whey', 'protein'],
      per: { k: 400, p: 80, c: 8, f: 6 }, piece: { g: 30, label: 'ölçek' }, portion: 30 },

    // Meyve, kuruyemiş, yağ
    { id: 'muz', name: 'muz', aliases: ['muz', 'banana'],
      per: { k: 89, p: 1.1, c: 23, f: 0.3 }, piece: { g: 120, label: 'adet' }, portion: 120 },
    { id: 'elma', name: 'elma', aliases: ['elma'],
      per: { k: 52, p: 0.3, c: 14, f: 0.2 }, piece: { g: 180, label: 'adet' }, portion: 180 },
    { id: 'portakal', name: 'portakal', aliases: ['portakal', 'mandalina'],
      per: { k: 47, p: 0.9, c: 12, f: 0.1 }, piece: { g: 150, label: 'adet' }, portion: 150 },
    { id: 'hurma', name: 'hurma', aliases: ['hurma'],
      per: { k: 282, p: 2.5, c: 75, f: 0.4 }, piece: { g: 8, label: 'adet' }, portion: 40 },
    { id: 'ceviz', name: 'ceviz', aliases: ['ceviz'],
      per: { k: 654, p: 15, c: 14, f: 65 }, piece: { g: 5, label: 'adet' }, portion: 30 },
    { id: 'badem', name: 'badem', aliases: ['badem', 'fındık', 'fıstık'],
      per: { k: 579, p: 21, c: 22, f: 50 }, piece: { g: 1.2, label: 'adet' }, portion: 30 },
    { id: 'fistikezmesi', name: 'fıstık ezmesi', aliases: ['fıstık ezmesi', 'fistik ezmesi'],
      per: { k: 588, p: 25, c: 20, f: 50 }, piece: { g: 15, label: 'kaşık' }, portion: 30 },
    { id: 'zeytin', name: 'zeytin', aliases: ['zeytin'],
      per: { k: 115, p: 0.8, c: 6, f: 11 }, piece: { g: 4, label: 'adet' }, portion: 30 },
    { id: 'zeytinyagi', name: 'zeytinyağı', aliases: ['zeytinyağı', 'zeytinyagi', 'yağ', 'tereyağı'],
      per: { k: 884, p: 0, c: 0, f: 100 }, piece: { g: 10, label: 'kaşık' }, portion: 10 },
    { id: 'bal', name: 'bal', aliases: ['bal', 'reçel', 'pekmez'],
      per: { k: 304, p: 0.3, c: 82, f: 0 }, piece: { g: 20, label: 'kaşık' }, portion: 20 },

    // Tatlı ve içecek
    { id: 'baklava', name: 'baklava', aliases: ['baklava'],
      per: { k: 430, p: 6, c: 50, f: 23 }, piece: { g: 40, label: 'dilim' }, portion: 120 },
    { id: 'cikolata', name: 'çikolata', aliases: ['çikolata', 'cikolata', 'gofret'],
      per: { k: 540, p: 6, c: 58, f: 31 }, piece: { g: 30, label: 'adet' }, portion: 30 },
    { id: 'kola', name: 'kola', aliases: ['kola', 'gazoz', 'asitli içecek'],
      per: { k: 42, p: 0, c: 10.6, f: 0 }, piece: { g: 330, label: 'kutu' }, portion: 330 },
    { id: 'cay', name: 'çay / kahve (şekersiz)', aliases: ['çay', 'cay', 'kahve', 'türk kahvesi', 'su'],
      per: { k: 1, p: 0, c: 0.2, f: 0 }, piece: { g: 100, label: 'bardak' }, portion: 100 },
    { id: 'seker', name: 'şeker', aliases: ['şeker', 'seker', 'küp şeker'],
      per: { k: 387, p: 0, c: 100, f: 0 }, piece: { g: 5, label: 'adet' }, portion: 5 },
  ];

  const api = { FOODS };
  root.HanaFoods = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
