# Ağır Silah Söküm / Montaj Simülasyonu (Genetik Algoritma)

Bir ağır silahın parçalarını **en kısa sürede** sökmek ve geri takmak için en iyi sırayı bulan
simülasyon. Sıra, elitizmli bir genetik algoritma ile aranır ve pygame ile canlandırılır.

## Nasıl çalışır?

- **Kromozom:** parçaların sıralaması. Bir parçanın engelleri kalkmadan çıkarılmaz, bu yüzden her sıra geçerlidir.
- **Maliyet:** parça süreleri + alet değiştirme cezası (varsayılan 8 sn).
- **Operatörler:** turnuva seçimi, order crossover, swap mutasyonu, elitizm (en iyi 4 birey aynen geçer).
- **Montaj:** sökümün ters sırası.

## Kurulum ve çalıştırma

```bash
pip install pygame
python silah_ga.py        # sadece algoritma, konsol çıktısı
python silah_gorsel.py    # animasyonlu görsel simülasyon
```

Kontroller: `SPACE` duraklat · `R` baştan · `↑↓` hız · zaman çizelgesine tıkla: atla · `ESC` çıkış

## Kendi silahına uyarlama

`silah_ga.py` içindeki `PARCALAR` listesini düzenle: `(ad, süre sn, alet, [önce çıkması gereken parça indeksleri])`.
`silah_gorsel.py` içindeki `STIL` listesi de aynı sırada parça şekillerini tutar, parça sayısı değişirse onu da güncelle.

Parça listesi genel bir örnektir, belirli bir silah modelinin teknik verisi değildir.

## Parametreler

`silah_ga.py` başında: `POP` (popülasyon), `NESIL`, `ELIT`, `MUT` (mutasyon olasılığı), `ALET_DEGISTIR`.

## 3D web simülatörü (`web/`)

4 farklı ağır silah (ağır makineli tüfek, su soğutmalı makineli tüfek, havan, roketatar), tarayıcıda three.js ile.

```bash
cd web
python -m http.server 8765
```

Sonra tarayıcıda `http://localhost:8765` aç (three.js CDN'den yüklenir, internet gerekir).

- **İzle:** genetik algoritmanın bulduğu söküm ve montaj sırası 3D animasyonla oynar. Zaman çizelgesine tıklayarak atlayabilirsin.
- **Sen dene:** parçalara tıklayarak sen sök/tak. Yanlış sıra +5 sn, alet değiştirmek ceza süresi. Sonda algoritmayla karşılaştırmalı skor çıkar.
- Genetik algoritma parametreleri (popülasyon, nesil, mutasyon, elit, alet cezası, tohum) arayüzden değiştirilebilir.

Parça süreleri, aletler ve bağımlılıklar örnek değerlerdir, gerçek teknik kılavuz değildir (`web/weapons.js`).
