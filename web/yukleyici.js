// Gerçek .glb/.gltf model yükleyici. web/models/index.json -> ["silah.json", ...]; her json bir silahı tarif eder (README'ye bak).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ALET_RENK } from "./weapons.js";
import { sirala } from "./ga.js";

const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} (${r.status})`); return r.json(); };
const glb = u => new Promise((ok, hata) => new GLTFLoader().load(u, ok, undefined, () => hata(new Error(`${u} yüklenemedi`))));
// three.js düğüm adlarındaki nokta, boşluk vb. karakterleri siler ("Cube.046" -> "Cube046"); JSON'da orijinal adı yaz
const ad = a => THREE.PropertyBinding.sanitizeNodeName(a);
// materyaller kopyalanır: parça vurgusu (emissive) diğer parçalara sızmasın
// cfg.malzeme: {"malzemeAdı": {"renk":"#hex","metal":0-1,"pur":0-1}} dokusuz modellere renk verir; dokulu modellerde gerekmez
const hazirla = (o, mal = {}) => { o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material = m.material.clone(); const r = mal[m.material.name]; if (r) { m.material.color.set(r.renk); m.material.metalness = r.metal ?? 0.8; m.material.roughness = r.pur ?? 0.45; } } }); return o; };

// "Ad" -> o düğüm; "Ön*" -> adı "Ön" ile başlayan en üst düzey düğümlerin hepsi (içiçe eşleşenler tekrarlanmaz)
function bul(kok, a) {
  if (!a.endsWith("*")) { const n = kok.getObjectByName(ad(a)); return n ? [n] : []; }
  const on = ad(a.slice(0, -1)), r = [];
  const eslesir = o => o !== kok && o.name.startsWith(on);
  kok.traverse(o => { if (!eslesir(o)) return; for (let p = o.parent; p; p = p.parent) if (eslesir(p)) return; r.push(o); });
  return r;
}

async function kur(cfg, dizin) {
  const { scene: kok } = await glb(dizin + cfg.glb);
  kok.updateMatrixWorld(true);
  const b0 = new THREE.Box3().setFromObject(kok).getSize(new THREE.Vector3());
  if (b0.z > b0.x * 1.3) kok.rotation.y = Math.PI / 2; // uzun eksen x'e yatırılır (masada yan yatsın)
  kok.updateMatrixWorld(true);
  const kutu0 = new THREE.Box3().setFromObject(kok), boy = kutu0.getSize(new THREE.Vector3()), mrk = kutu0.getCenter(new THREE.Vector3());
  const olcek = 10 / Math.max(boy.x, boy.y, boy.z); // her model ~10 birime sığar, merkez orijinde
  kok.scale.multiplyScalar(olcek); kok.position.sub(mrk.multiplyScalar(olcek)); kok.updateMatrixWorld(true);

  const kimlik = p => p.id ?? [].concat(p.dugum)[0]; // engel listelerinde parçaya bu adla başvurulur
  const adlar = cfg.parcalar.map(kimlik), silinecek = [];
  const parcalar = cfg.parcalar.map((p, i) => {
    const dugumler = [].concat(p.dugum).flatMap(a => bul(kok, a));
    if (!dugumler.length) throw new Error(`"${[].concat(p.dugum).join(", ")}" düğümü modelde yok`);
    if (!(p.sure > 0) || !ALET_RENK[p.alet]) throw new Error(`"${kimlik(p)}": sure>0 ve alet (${Object.keys(ALET_RENK).join("/")}) gerekli`);
    const kutu = new THREE.Box3(); dugumler.forEach(n => kutu.expandByObject(n));
    const c = kutu.getCenter(new THREE.Vector3()), kopya = new THREE.Group();
    for (const n of dugumler) { const k = n.clone(true); n.matrixWorld.decompose(k.position, k.quaternion, k.scale); k.position.sub(c); kopya.add(k); silinecek.push(n.name); }
    // otomatik patlatma: merkezden dışa; ortada kalanlar yukarı/yana
    const yon = c.length() > 0.8 ? c.clone().normalize() : new THREE.Vector3(0, 1, i % 2 ? 0.6 : -0.6);
    yon.y += 0.35; yon.normalize().multiplyScalar(3.5 + (i % 3) * 1.2);
    return {
      ad: p.ad ?? kimlik(p), buyut: p.buyut ?? 1, sure: p.sure, alet: p.alet, pos: [c.x, c.y, c.z], ex: p.ex ?? [yon.x, yon.y, yon.z],
      engel: (p.engel ?? []).map(a => { const j = adlar.indexOf(a); if (j < 0) throw new Error(`engel "${a}" parça listesinde yok`); return j; }),
      yap: () => hazirla(new THREE.Group().add(kopya.clone(true)), cfg.malzeme),
    };
  });
  sirala([...parcalar.keys()], parcalar); // bağımlılık döngüsü varsa hata verir
  return {
    id: cfg.id ?? cfg.glb, ad: cfg.ad, alt: cfg.alt ?? "gerçek model", kaynak: cfg.kaynak, hedef: [0, 0, 0], uzak: cfg.uzak ?? 22, parcalar,
    sabit: () => { const s = hazirla(kok.clone(true), cfg.malzeme); silinecek.forEach(n => s.getObjectByName(n)?.removeFromParent()); return s; },
  };
}

export async function modelleriYukle(dizin = "models/", yuklendi = () => {}) {
  let liste; try { liste = await json(dizin + "index.json"); } catch { return { silahlar: [], hatalar: [], yok: true }; } // models/ yoksa sessizce atla
  const silahlar = [], hatalar = [];
  for (const dosya of liste) { try { const s = await kur(await json(dizin + dosya), dizin); silahlar.push(s); yuklendi(s); } catch (e) { /\(404\)/.test(e.message) ? console.warn("Model tanımı yok, atlandı:", e.message) : hatalar.push(`${dosya}: ${e.message}`); } }
  return { silahlar, hatalar };
}
