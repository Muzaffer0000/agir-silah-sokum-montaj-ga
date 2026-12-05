// Silah verisi: her parça ayrı 3D nesne. Süre/alet/bağımlılık değerleri örnektir (gerçek teknik kılavuz değildir).
// Gerçek bir .glb model eklemek için: modelin düğüm (node) adını parçaya `dugum: "Ad"` olarak yaz ve silaha `glb: "models/x.glb"` ekle.
import * as THREE from "three";

export const ALET_RENK = { el: "#6fcf7a", "zımba": "#f0b93c", tornavida: "#5aa5f0", anahtar: "#eb5f5f" };
const C = { celik: 0x8a94a3, koyu: 0x3a4049, pirinc: 0xc9a24a, ahsap: 0x7a5434, zeytin: 0x56664b, kirmizi: 0xb84848 };

const mt = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: o.m ?? 0.85, roughness: o.r ?? 0.38, transparent: o.a !== undefined, opacity: o.a ?? 1, depthWrite: o.a === undefined });
const mesh = (g, c, o) => { const m = new THREE.Mesh(g, mt(c, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const grp = (...ms) => { const g = new THREE.Group(); g.add(...ms); return g; };
const kutu = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const silX = (r, l, c, o, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, l, 32).rotateZ(Math.PI / 2), c, o);
const silY = (r, l, c, o, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, l, 32), c, o);
const silZ = (r, l, c, o) => mesh(new THREE.CylinderGeometry(r, r, l, 24).rotateX(Math.PI / 2), c, o);

class Helis extends THREE.Curve {
  constructor(l, r, n) { super(); this.l = l; this.r = r; this.n = n; }
  getPoint(t, h = new THREE.Vector3()) { const a = t * this.n * 2 * Math.PI; return h.set((t - 0.5) * this.l, Math.cos(a) * this.r, Math.sin(a) * this.r); }
}
const yay = (l, r, n, c) => mesh(new THREE.TubeGeometry(new Helis(l, r, n), n * 16, 0.06, 8, false), c, { m: 0.9, r: 0.3 });

function bacak(pivot, dir, len, r, c) {
  const d = new THREE.Vector3(...dir).normalize(), m = silY(r, len, c);
  m.position.copy(new THREE.Vector3(...pivot).addScaledVector(d, len / 2));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return m;
}

// ---------- 1) Ağır makineli tüfek (M2 tipi, genel) ----------
const hmg = {
  id: "hmg", ad: "Ağır Makineli Tüfek", alt: "M2 tipi, tripodlu", hedef: [2.2, 0, 0], uzak: 19,
  sabit: () => grp(
    mesh(new THREE.BoxGeometry(3.6, 1.8, 1.7), C.koyu, { a: 0.22, m: 0.2, r: 0.6 }),
    ...[0, 120, 240].map(a => bacak([0.8, -1.5, 0], [Math.cos(a * Math.PI / 180) * 0.6, -0.85, Math.sin(a * Math.PI / 180) * 0.6], 3.4, 0.07, C.koyu))),
  parcalar: [
    { ad: "Besleme kapağı", sure: 4, alet: "el", engel: [], pos: [0.2, 1.3, 0], ex: [0, 3.2, 0], yap: () => kutu(2.2, 0.5, 1.5, C.zeytin) },
    { ad: "Besleme tablası", sure: 5, alet: "el", engel: [0], pos: [0.2, 0.98, 0], ex: [0.8, 2.0, 0], yap: () => kutu(2, 0.16, 1.3, C.celik) },
    { ad: "Kilit pimi", sure: 6, alet: "zımba", engel: [0], pos: [-2.2, 1.0, 0], ex: [-0.6, 2.6, 0], yap: () => silY(0.1, 1.0, C.pirinc) },
    { ad: "Arka kapak", sure: 5, alet: "el", engel: [2], pos: [-2.2, 0, 0], ex: [-1.6, 0.8, -2.8], yap: () => kutu(0.8, 1.6, 1.4, C.celik) },
    { ad: "Sürgü grubu", sure: 8, alet: "el", engel: [3], pos: [0, 0.1, 0], ex: [-0.6, 1.2, 3.0], yap: () => grp(silX(0.26, 2.6, C.celik), at(kutu(0.5, 0.5, 0.5, C.koyu), 1.0, 0, 0)) },
    { ad: "Tetik mekanizması", sure: 9, alet: "tornavida", engel: [3], pos: [-0.6, -1.3, 0], ex: [-1.2, -1.8, -2.6], yap: () => grp(kutu(1, 0.9, 0.9, C.koyu), at(kutu(0.15, 0.4, 0.25, C.kirmizi), 0.2, -0.6, 0)) },
    { ad: "Geri tepme yayı", sure: 7, alet: "el", engel: [4], pos: [-3.3, 0.1, 0], ex: [-1, 2.6, 2.2], yap: () => yay(1.6, 0.22, 9, C.pirinc) },
    { ad: "Namlu kilit somunu", sure: 12, alet: "anahtar", engel: [0], pos: [2.05, 0.1, 0], ex: [1.2, 1.0, -3.0], yap: () => silX(0.55, 0.5, C.koyu) },
    { ad: "Namlu", sure: 15, alet: "anahtar", engel: [7, 4], pos: [4.9, 0.1, 0], ex: [1.6, 0.6, 3.4], yap: () => grp(silX(0.28, 5.5, C.celik), ...[-2, -1, 0, 1, 2].map(i => at(silX(0.36, 0.12, C.koyu), i * 0.9, 0, 0))) },
    { ad: "Gaz tüpü", sure: 8, alet: "anahtar", engel: [8], pos: [4.6, -0.5, 0], ex: [0.8, -1.6, 2.8], yap: () => silX(0.1, 4, C.celik) },
    { ad: "Dipçik / tabanlık", sure: 6, alet: "tornavida", engel: [5], pos: [-4.9, -0.1, 0], ex: [-2.4, -1.4, 0], yap: () => grp(kutu(1.4, 1.4, 1.2, C.ahsap, { m: 0.1, r: 0.7 }), at(kutu(0.15, 1.5, 1.3, C.koyu), -0.75, 0, 0)) },
    { ad: "Tripod bağlantısı", sure: 10, alet: "anahtar", engel: [], pos: [0.8, -1.15, 0], ex: [0.6, -2.8, 1.8], yap: () => kutu(1.2, 0.5, 1.0, C.koyu) },
    { ad: "Alev gizleyici", sure: 5, alet: "anahtar", engel: [8], pos: [8.05, 0.1, 0], ex: [2.4, 1.8, 2.2], yap: () => grp(silX(0.4, 0.8, C.koyu), ...[-0.25, 0, 0.25].map(i => at(silX(0.42, 0.06, C.celik), i, 0, 0))) },
    { ad: "Emniyet kolu", sure: 4, alet: "zımba", engel: [5], pos: [-0.9, -0.6, 0.95], ex: [0.2, -0.5, 1.8], yap: () => grp(silZ(0.1, 0.5, C.kirmizi), at(silY(0.16, 0.12, C.kirmizi), 0, 0, 0.3)) },
  ],
};

// ---------- 2) Su soğutmalı makineli tüfek (Maxim tipi, genel) ----------
const mmg = {
  id: "mmg", ad: "Su Soğutmalı Makineli Tüfek", alt: "Maxim tipi, kızaklı", hedef: [1.6, 0.4, 0], uzak: 17,
  sabit: () => grp(
    at(mesh(new THREE.BoxGeometry(2.6, 1.4, 1.1), C.koyu, { a: 0.25, m: 0.2, r: 0.6 }), -1.2, 0.3, 0),
    at(kutu(5.6, 0.2, 1.8, C.koyu), 0.6, -0.8, 0),
    ...[-1.2, 2.4].map(x => at(silZ(0.7, 0.18, C.koyu), x, -0.7, 1.05)), ...[-1.2, 2.4].map(x => at(silZ(0.7, 0.18, C.koyu), x, -0.7, -1.05))),
  parcalar: [
    { ad: "Su doldurma kapağı", sure: 3, alet: "el", engel: [], pos: [2.8, 1.28, 0], ex: [0, 2.8, 0], yap: () => grp(silY(0.22, 0.3, C.pirinc), at(silY(0.08, 0.3, C.pirinc), 0, 0.25, 0)) },
    { ad: "Şerit besleme kapağı", sure: 4, alet: "el", engel: [], pos: [-1.2, 1.45, 0], ex: [-0.5, 3.2, 0], yap: () => kutu(2.4, 0.35, 1.2, C.zeytin) },
    { ad: "Besleme grubu", sure: 5, alet: "el", engel: [1], pos: [-1.2, 1.1, 0], ex: [-0.4, 1.9, 2.4], yap: () => kutu(1.6, 0.2, 0.9, C.celik) },
    { ad: "Yan plaka", sure: 6, alet: "tornavida", engel: [], pos: [-1.2, 0.3, 0.62], ex: [0, 0, 3.2], yap: () => kutu(2.4, 1.3, 0.12, C.celik) },
    { ad: "Kilit grubu", sure: 9, alet: "el", engel: [3], pos: [-1.2, 0.2, 0], ex: [-1, 1.2, 2.4], yap: () => grp(kutu(1.4, 0.8, 0.8, C.koyu), at(silX(0.15, 1.0, C.pirinc), 0, 0.2, 0.3)) },
    { ad: "Geri tepme yayı", sure: 7, alet: "el", engel: [4], pos: [-3.1, 0.3, 0], ex: [-1, 2.6, 1.2], yap: () => yay(1.4, 0.22, 8, C.pirinc) },
    { ad: "Su gömleği", sure: 12, alet: "anahtar", engel: [0], pos: [2.3, 0.3, 0], ex: [1.0, 0.2, -3.6], yap: () => silX(0.78, 3.8, C.celik, { a: 0.55, m: 0.5 }) },
    { ad: "Namlu", sure: 14, alet: "anahtar", engel: [6, 4], pos: [2.9, 0.3, 0], ex: [1.8, 1.6, 3.0], yap: () => silX(0.24, 5.4, C.celik) },
    { ad: "Namlu ağzı", sure: 5, alet: "anahtar", engel: [7], pos: [5.9, 0.3, 0], ex: [3.0, -0.4, 2.4], yap: () => silX(0.4, 0.6, C.koyu) },
    { ad: "Tutamak", sure: 7, alet: "tornavida", engel: [5, 10], pos: [-3.9, 0.35, 0], ex: [-2.5, -0.4, 0], yap: () => grp(kutu(0.6, 1.0, 1.3, C.koyu), at(silZ(0.1, 1.5, C.koyu), 0, 0.3, 0)) },
    { ad: "Tetik düğmesi", sure: 3, alet: "el", engel: [], pos: [-3.9, 1.05, 0], ex: [-0.4, 2.0, 0], yap: () => kutu(0.35, 0.3, 0.5, C.kirmizi) },
  ],
};

// ---------- 3) Havan ----------
const havan = {
  id: "havan", ad: "Havan", alt: "Namlu ağzından atışlı, bipodlu", hedef: [0, 3.2, 0], uzak: 15,
  sabit: () => new THREE.Group(),
  parcalar: [
    { ad: "Nişangah", sure: 3, alet: "el", engel: [], pos: [0.75, 5.1, 0], ex: [2.2, 1.6, 0], yap: () => grp(kutu(0.5, 0.35, 0.3, C.koyu), at(silZ(0.1, 0.5, C.celik), 0.1, 0.25, 0)) },
    { ad: "Bipod", sure: 8, alet: "anahtar", engel: [], pos: [0, 0, 0], ex: [2.8, 0, 0], yap: () => grp(...[1, -1].map(s => { const m = silY(0.07, 3.3, C.koyu); m.position.set(0, 1.5, s * 0.7); m.rotation.x = s * 0.437; return m; })) },
    { ad: "Bipod kelepçesi", sure: 6, alet: "tornavida", engel: [1], pos: [0, 3.0, 0], ex: [-2.8, 1.0, 0], yap: () => mesh(new THREE.TorusGeometry(0.5, 0.09, 12, 32).rotateX(Math.PI / 2), C.koyu) },
    { ad: "Namlu", sure: 14, alet: "anahtar", engel: [0, 2], pos: [0, 3.4, 0], ex: [0, 3.4, 0], yap: () => grp(silY(0.42, 4.6, C.celik), ...[-1.5, 0, 1.5].map(y => at(silY(0.48, 0.1, C.koyu), 0, y, 0))) },
    { ad: "Atış pimi", sure: 5, alet: "zımba", engel: [5], pos: [0, 0.78, 0], ex: [-2.6, 0.6, 2.0], yap: () => silY(0.08, 0.9, C.pirinc) },
    { ad: "Kuyruk tapası", sure: 9, alet: "anahtar", engel: [3], pos: [0, 0.62, 0], ex: [-3, 1.2, 0], yap: () => grp(silY(0.5, 0.75, C.koyu, { a: 0.6 }), at(mesh(new THREE.SphereGeometry(0.5, 24, 16), C.koyu, { a: 0.6 }), 0, -0.4, 0)) },
    { ad: "Taban plakası", sure: 7, alet: "el", engel: [4, 5], pos: [0, 0.13, 0], ex: [3.0, 0.4, 3.0], yap: () => kutu(2.6, 0.25, 2.6, C.koyu) },
  ],
};

// ---------- 4) Omuzdan atışlı roketatar ----------
const roketatar = {
  id: "roketatar", ad: "Roketatar", alt: "Geri tepmesiz, omuzdan atışlı", hedef: [0, 0, 0], uzak: 15,
  sabit: () => new THREE.Group(),
  parcalar: [
    { ad: "Ana tüp", sure: 14, alet: "anahtar", engel: [1, 3, 4, 6, 7], pos: [0, 0, 0], ex: [0, 0.4, -3.4], yap: () => silX(0.5, 6, C.zeytin, { a: 0.35, m: 0.4 }) },
    { ad: "Ateşleme mekanizması", sure: 6, alet: "zımba", engel: [2], pos: [0.2, -0.75, 0], ex: [0.8, -1.6, -2.8], yap: () => kutu(0.9, 0.7, 0.5, C.koyu) },
    { ad: "Tetik sapı", sure: 4, alet: "el", engel: [], pos: [0.2, -1.5, 0], ex: [-0.4, -2.0, 2.8], yap: () => kutu(0.4, 1.1, 0.4, C.ahsap, { m: 0.1, r: 0.7 }) },
    { ad: "Nişangah", sure: 4, alet: "tornavida", engel: [], pos: [0.9, 0.85, 0], ex: [1.2, 2.2, 0], yap: () => grp(kutu(0.6, 0.5, 0.3, C.celik), at(silX(0.12, 0.4, C.koyu), 0.45, 0, 0)) },
    { ad: "Omuz dayanağı", sure: 3, alet: "el", engel: [], pos: [-1.4, -0.8, 0], ex: [-2.2, -1.6, 0], yap: () => kutu(0.5, 1.0, 0.4, C.ahsap, { m: 0.1, r: 0.7 }) },
    { ad: "Arka nozul", sure: 10, alet: "anahtar", engel: [], pos: [-3.4, 0, 0], ex: [-2.6, 0.4, 0], yap: () => silX(0.5, 0.8, C.koyu, {}, 0.95) },
    { ad: "Yanma odası", sure: 6, alet: "el", engel: [5], pos: [-2.2, 0, 0], ex: [-2, 1.6, 2.6], yap: () => silX(0.4, 1.6, C.pirinc) },
    { ad: "Ön kapak", sure: 5, alet: "anahtar", engel: [], pos: [3.25, 0, 0], ex: [2.6, 0.6, 0], yap: () => silX(0.6, 0.5, C.celik) },
  ],
};

export const SILAHLAR = [hmg, mmg, havan, roketatar];
