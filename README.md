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

Gerçek 3D modellerle (Sketchfab, CC BY 4.0) bir atölye masasında söküm ve montaj simülasyonu. Tarayıcıda three.js ile çalışır.

```bash
cd web
python sunucu.py
```

Sonra tarayıcıda `http://localhost:8765` aç (three.js CDN'den yüklenir, internet gerekir; büyük modeller birkaç saniye sürebilir).

- **İzle:** Genetik algoritmanın bulduğu söküm ve montaj sırası animasyonla oynar. Sökülen parçalar masanın önüne söküm sırasıyla (numaralı) dizilir. Zaman çizelgesine tıklayarak atlayabilirsin.
- **Sen dene:** Parçalara tıklayarak sen sök/tak. Yanlış sıra +5 sn, alet değiştirmek ceza süresi. Sonda algoritmayla karşılaştırmalı skor çıkar.
- **Genetik algoritma:** Elitizmli, turnuva seçimli, order crossover'lı (`web/ga.js`). Parametreleri arayüzdeki "Genetik algoritma ayarları" bölümünden değiştirebilirsin.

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

Simülatörde kullanılan 3D modeller Sketchfab'tan alınmıştır ve CC BY 4.0 lisanslıdır (yazar anılmalıdır):

- "PP-19 Bizon" — [leoxx300](https://sketchfab.com/leoxx300) ([kaynak](https://sketchfab.com/3d-models/pp-19-bizon-3bf7d112c26a4f56880df4017e714c84)), CC-BY-4.0
- "PP-19-01 Vityaz" — [suspensy](https://sketchfab.com/suspensy) ([kaynak](https://sketchfab.com/3d-models/pp-19-01-vityaz-287f3860179e4c5ca8e7d9590b3a631b)), CC-BY-4.0
- "M4A4 Counter Strike 2" — [blazitt](https://sketchfab.com/blazitt) ([kaynak](https://sketchfab.com/3d-models/m4a4-counter-strike-2-222fd3948aab45eb9d0cbced9c80308a)), CC-BY-4.0
- "AWP" — [forestie](https://sketchfab.com/forestie) ([kaynak](https://sketchfab.com/3d-models/awp-b7101f0325aa4b0dad8512d0ec67bfa1)), CC-BY-4.0
- "Aug A3 M1with Aimpoint micro T2" — [Al](https://sketchfab.com/lightningocelot) ([kaynak](https://sketchfab.com/3d-models/aug-a3-m1with-aimpoint-micro-t2-73e9323ba9ed40bfb308babd29c68280)), CC-BY-4.0
- "G17 Gen 5 Handgun + Olight - NSW Police Force" — [8sianDude](https://sketchfab.com/haoliu95) ([kaynak](https://sketchfab.com/3d-models/g17-gen-5-handgun-olight-nsw-police-force-0200c248eba14385ad2bee8d4dc4e586)), CC-BY-4.0
- "-X-ReV0lvEr_Lambda" — [-X-ScornGames](https://sketchfab.com/XX-XX) ([kaynak](https://sketchfab.com/3d-models/x-rev0lver-lambda-5759e660cbda4603aa81d8140c1703f4)), CC-BY-4.0
- "ssg 08| Fever Dream" — [Rifeor](https://sketchfab.com/Rifeor) ([kaynak](https://sketchfab.com/3d-models/ssg-08-fever-dream-3f3daf78b04149aa867abfba231fadf8)), CC-BY-4.0

M4A4, AUG, G17, Revolver ve SSG 08 modelleri tek/birleşik mesh olarak geldiği için parçalara ayrılmıştır (`web/models/*/parcali.gltf` ve `scene_parcali.gltf`); bu, orijinal modelde yapılmış bir değişikliktir. Orijinal `scene.gltf` dosyaları aynen durmaktadır.

Parça adları, süreleri, aletleri ve bağımlılıkları örnek değerlerdir; çoğu adlar boyut ve konumdan tahmin edilmiştir. Bu modellerin boyutu büyüktür (toplam yaklaşık 260 MB), bu yüzden depoya eklenip eklenmeyeceği ayrıca karara bağlanmalıdır. Lisansı belirsiz AK-47 modelleri depoya konmamıştır; kendi indirdiğin modeli yukarıdaki yöntemle `web/models/` içine ekleyebilirsin. Eksik model tanımları sessizce atlanır.
