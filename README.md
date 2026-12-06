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
python sunucu.py
```

Sonra tarayıcıda `http://localhost:8765` aç (three.js CDN'den yüklenir, internet gerekir).

- **İzle:** genetik algoritmanın bulduğu söküm ve montaj sırası 3D animasyonla oynar. Zaman çizelgesine tıklayarak atlayabilirsin.
- **Sen dene:** parçalara tıklayarak sen sök/tak. Yanlış sıra +5 sn, alet değiştirmek ceza süresi. Sonda algoritmayla karşılaştırmalı skor çıkar.
- Genetik algoritma parametreleri (popülasyon, nesil, mutasyon, elit, alet cezası, tohum) arayüzden değiştirilebilir.

Parça süreleri, aletler ve bağımlılıklar örnek değerlerdir, gerçek teknik kılavuz değildir (`web/weapons.js`).

### Gerçek `.glb` model ekleme

1. İndirdiğin modeli `.glb` olarak `web/models/` klasörüne koy. Parçaları ayrı düğüm (node/mesh) olmalı; düğüm adlarını Blender'da Outliner'dan görebilirsin. STEP/OBJ/FBX ise önce Blender veya FreeCAD ile GLB'ye çevir.
2. `web/models/index.json` oluştur: `["silahim.json"]`
3. `web/models/silahim.json` oluştur (UTF-8 kaydet):

```json
{
  "ad": "Silahım", "alt": "kısa açıklama", "glb": "silahim.glb",
  "parcalar": [
    { "dugum": "Kapak", "ad": "Üst kapak", "sure": 4, "alet": "el" },
    { "dugum": "Namlu", "ad": "Namlu", "sure": 12, "alet": "anahtar", "engel": ["Kapak"] }
  ]
}
```

`dugum`: modeldeki düğüm adı · `sure`: sn · `alet`: `el` / `zımba` / `tornavida` / `anahtar` · `engel`: bu parçadan önce çıkarılması gereken parçaların `dugum` adları · isteğe bağlı `ex: [x, y, z]` patlatma yönü.

Listede olmayan düğümler sabit gövde olarak kalır. Model otomatik ~10 birime ölçeklenir. Hata olursa (düğüm yok, bağımlılık döngüsü) ekranda uyarı çıkar. Sunucu önbelleğe takılırsa Ctrl+F5 yap.

**Gelişmiş seçenekler** (`web/models/*.json`):
- `glb` alanı `.gltf` de olabilir (yanındaki `.bin` ve `textures/` klasörüyle), örn. `"glb": "bizon/scene.gltf"`.
- `dugum` bir liste olabilir veya sonuna `*` koyarak ön ek eşleştirebilirsin: `"pp19mag*"` adı `pp19mag` ile başlayan tüm düğümleri tek parça yapar (çok mesh'li modeller için).
- `id`: parçaya `engel` listelerinde farklı bir adla başvurmak istersen. Verilmezse ilk `dugum` adı kullanılır.
- `buyut`: ayrılınca büyütme katı (çok küçük parçalar için), `uzak`: kamera uzaklığı, `kaynak`: lisans/atıf metni (kenar çubuğunda gösterilir).
- `malzeme`: dokusuz modellere malzeme adına göre renk verir. Dokulu modellerde gerekmez.
- Sketchfab CC-BY modellerinde atıf zorunludur; `kaynak` alanına yaz.

### Modeller ve atıflar

Repoda yalnızca yeniden dağıtımına izin verilen modeller var (`web/models/`). Bunlar CC BY 4.0 lisanslıdır:

- "PP-19 Bizon" — [leoxx300](https://sketchfab.com/leoxx300) ([kaynak](https://sketchfab.com/3d-models/pp-19-bizon-3bf7d112c26a4f56880df4017e714c84)), CC BY 4.0
- "PP-19-01 Vityaz" — [suspensy](https://sketchfab.com/suspensy) ([kaynak](https://sketchfab.com/3d-models/pp-19-01-vityaz-287f3860179e4c5ca8e7d9590b3a631b)), CC BY 4.0

Parça adları, süreleri ve bağımlılıkları örnek değerlerdir. AK-47 modelleri lisansları nedeniyle repoya konmadı; kendi indirdiğin modeli yukarıdaki yöntemle `web/models/` içine ekleyebilirsin. Eksik model tanımları sessizce atlanır.
