# Hana Diyet (taslak)

Anime tarzı bir karakterle (Hana) sohbet ederek kalori ve makro takibi yapan basit bir web uygulaması.
Form doldurmak yok: Hana "Bugün ne yiyeceksin?" diye sorar, sen "500 gr pilav" yazarsın,
o da "çiğ mi pişmiş mi?" diye sorup kaloriyi ve protein / karbonhidrat / yağ değerlerini hesaplar.

## Nasıl açılır?

En kolay yol: `src/index.html` dosyasına çift tıkla. Tarayıcıda açılır, kurulum gerekmez.

Telefonda denemek için bilgisayarda şunu çalıştırıp çıkan adresi aynı Wi-Fi'daki telefondan açabilirsin:

```bash
npm start      # src klasörünü küçük bir sunucuyla yayınlar
```

Testler:

```bash
npm test
```

## Neler var?

- İlk açılışta kısa tanışma: ad, kilo, boy, yaş, cinsiyet, hareket ve hedef. Buna göre günlük kalori ve makro hedefi hesaplanır.
- Serbest yazı: "2 yumurta ve 1 dilim ekmek", "200 gr ızgara tavuk", "bir kase yoğurt" gibi.
- Çiğ/pişmiş farkı olan yemeklerde (pirinç, makarna, bulgur, tavuk, et, mercimek...) gramla yazınca Hana sorar.
- Listede olmayan yemek için benzerlerini önerir ya da kalori ve makroları elle girmeni ister.
- Üstte günlük kalori halkası ve protein / karb / yağ çubukları, kaç gündür kayıt yaptığını gösteren seri.
- Hana'nın ruh hali değişir: mutlu, yıldız gözlü, şaşkın, düşünceli.
- "geri al" son kaydı siler, "özet" bugünü listeler. "Bugün" butonundan tek tek silebilirsin.
- Veriler sadece senin tarayıcında (localStorage) durur.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `src/index.html` | Sayfa iskeleti |
| `src/styles.css` | Görünüm ve renkler |
| `src/foods.js` | Besin tablosu (100 gramdaki değerler). Yeni yemek eklemek için buraya bir satır ekle. |
| `src/parser.js` | "500 gr pilav" gibi yazıları anlayan kısım |
| `src/character.js` | Hana'nın çizimi ve ifadeleri |
| `src/store.js` | Kayıt, hedef kalori ve seri hesabı |
| `src/app.js` | Sohbet akışı |
| `src/onboard.js` | Tanışma soruları, alt paneller, açılış |

## Sonraki adımlar için fikirler

- Yapay zekâ ile serbest yazıyı anlamak (şu an kurallı ayrıştırıcı var)
- Besin listesini büyütmek, kullanıcının kendi yemeklerini kaydetmesi
- Haftalık grafik, su takibi, bildirimler
- Telefona uygulama gibi kurulabilmesi (PWA)

Not: Besin değerleri yaklaşık ortalamalardır, tıbbi tavsiye yerine geçmez.
