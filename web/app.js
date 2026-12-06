import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SILAHLAR, ALET_RENK } from "./weapons.js";
import { ga, planla } from "./ga.js";
import { modelleriYukle } from "./yukleyici.js";

const $ = s => document.querySelector(s);
const ease = k => k * k * (3 - 2 * k);

// ---------- sahne ----------
const cv = $("#cv");
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1117);
scene.fog = new THREE.Fog(0x0e1117, 40, 90);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const controls = new OrbitControls(camera, cv);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 4; controls.maxDistance = 70;
const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
gunes.position.set(8, 16, 10); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
gunes.shadow.bias = -0.0004;
scene.add(gunes, new THREE.HemisphereLight(0x8ea4c8, 0x1a1d24, 0.5));
// ---------- ortam: atölye masası ----------
const ortam = new THREE.Group(); scene.add(ortam);
const doku = (w, h, ciz, tekrar) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (tekrar) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...tekrar); } return t; };
const ahsapDoku = doku(512, 256, (x, w, h) => { x.fillStyle = "#8c5b34"; x.fillRect(0, 0, w, h); for (let i = 0; i < 280; i++) { const y = Math.random() * h; x.strokeStyle = `rgba(${Math.random() < 0.5 ? "55,30,12" : "200,150,100"},${Math.random() * 0.16})`; x.lineWidth = 0.5 + Math.random() * 2; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(150, y + (Math.random() - 0.5) * 14, 350, y + (Math.random() - 0.5) * 14, w, y + (Math.random() - 0.5) * 6); x.stroke(); } });
const matDoku = doku(512, 512, (x, w, h) => { x.fillStyle = "#1c2529"; x.fillRect(0, 0, w, h); x.strokeStyle = "#2c3b40"; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); } x.strokeStyle = "#3a4d53"; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }, [14, 9]);
const panoDoku = doku(256, 256, (x, w, h) => { x.fillStyle = "#1a1f27"; x.fillRect(0, 0, w, h); x.fillStyle = "#0e1217"; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) { x.beginPath(); x.arc(i, j, 2.2, 0, 7); x.fill(); } }, [10, 5]);
const kutuMesh = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
// ust: masa üstü yüksekliği, zon: tepsinin en uzak z'si
function masaKur(ust, zon) {
  ortam.clear();
  const z0 = -8, z1 = Math.max(zon + 3, 14), derin = z1 - z0, zc = (z0 + z1) / 2, en = 36;
  const celik = new THREE.MeshStandardMaterial({ color: 0x2b3038, metalness: 0.7, roughness: 0.45 });
  ortam.add(kutuMesh(en, 0.8, derin, new THREE.MeshStandardMaterial({ map: ahsapDoku, roughness: 0.55 }), 0, ust - 0.4, zc));
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(en - 5, derin - 3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: matDoku, roughness: 0.9 }));
  mat.position.set(0, ust + 0.01, zc); mat.receiveShadow = true; ortam.add(mat);
  for (const sx of [-1, 1]) for (const sz of [z0 + 1, z1 - 1]) ortam.add(kutuMesh(1, 9, 1, celik, sx * (en / 2 - 1.2), ust - 5.2, sz));
  ortam.add(kutuMesh(en - 3, 0.5, 0.5, celik, 0, ust - 3, z0 + 1), kutuMesh(en - 3, 0.5, 0.5, celik, 0, ust - 3, z1 - 1));
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x12161d, roughness: 0.92 }));
  zemin.position.y = ust - 9.7; zemin.receiveShadow = true; ortam.add(zemin);
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(120, 36), new THREE.MeshStandardMaterial({ map: panoDoku, roughness: 0.9 }));
  duvar.position.set(0, ust + 8, z0 - 6); ortam.add(duvar);
}
let masaY = 0, kh, olc, kadraj = { zon: 10, yarim: 8 };

function boyut() {
  const r = $("#sahne").getBoundingClientRect();
  renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  const g = $("#gantt"), d = devicePixelRatio; g.width = g.clientWidth * d; g.height = g.clientHeight * d;
}
new ResizeObserver(boyut).observe($("#sahne")); addEventListener("resize", boyut);

// ---------- durum ----------
let W, kok, grplar, tum, meshler, bagli, L; // L: parça ilerlemesi 0 (yerinde) .. 1 (dışarıda)
let sira, plan, mod = "izle", t = 0, oynat = true, hiz = 6, hover = -1;
let D; // "sen dene" durumu
let etiketler = []; const v3 = new THREE.Vector3();
const sonuclar = []; // silah başına GA sonucu (varsayılan parametre)
const ceza = () => +$("#pCeza").value;
const param = () => ({ pop: +$("#pPop").value, nesil: +$("#pNesil").value, mut: +$("#pMut").value, elit: +$("#pElit").value, ceza: ceza(), seed: +$("#pSeed").value });

function kur(i) {
  if (kok) scene.remove(kok);
  W = SILAHLAR[i]; kok = new THREE.Group(); scene.add(kok); kok.add(W.sabit());
  grplar = []; tum = []; meshler = [];
  W.parcalar.forEach((P, j) => {
    const g = P.yap(); g.position.set(...P.pos); kok.add(g); grplar.push(g);
    const ms = []; g.traverse(o => { if (o.isMesh) { o.userData.p = j; ms.push(o); tum.push(o); } }); meshler.push(ms);
  });
  bagli = W.parcalar.map(() => []); W.parcalar.forEach((P, j) => P.engel.forEach(e => bagli[e].push(j)));
  L = W.parcalar.map(() => 0);
  $("#etiketler").replaceChildren(...(etiketler = W.parcalar.map(P => Object.assign(document.createElement("div"), { className: "etiket", innerHTML: `<i></i><span>${P.ad}</span>` }))));
  kok.updateMatrixWorld(true);
  kh = new THREE.Box3().setFromObject(kok); masaY = kh.min.y - 0.06; // silah en alt noktasıyla masaya oturur
  olc = grplar.map(g => { const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()); return { s: b.getSize(new THREE.Vector3()), dx: c.x - g.position.x, dz: c.z - g.position.z, dy: g.position.y - b.min.y }; });
  gaCalistir(); kameraSifirla(); denemeSifirla();
  document.querySelectorAll(".kart").forEach((k, n) => k.classList.toggle("on", n === i));
}
function kameraSifirla() {
  // masa üstündeki silah + parça tepsisi kadraja sığacak mesafe
  const zm = (kadraj.zon - 3) / 2, dik = 1.1 * Math.max(kadraj.yarim / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect), (kadraj.zon + 4) / 1.6, 12);
  controls.target.set(0, masaY + 1.5, zm);
  camera.position.set(dik * 0.28, masaY + 1.5 + dik * 0.55, zm + dik * 0.82); controls.update();
}

// ---------- genetik algoritma ----------
let gaYonetilen = 0;
// çıkarılan parçalar masanın ön tarafında, söküm sırasına göre sıralanır; hedef = parça grubunun dinlenme konumu
function yerlestir() {
  const GEN = 28, BOS = 0.8, satirlar = []; let satir = null, cx = -GEN / 2, yarimGen = 5;
  for (const p of sira) {
    const b = W.parcalar[p].buyut ?? 1, w = olc[p].s.x * b, d = olc[p].s.z * b;
    if (!satir || (cx + w > GEN / 2 && cx > -GEN / 2)) { satir = { oge: [], d: 0, sol: cx = -GEN / 2, sag: 0 }; satirlar.push(satir); }
    satir.oge.push({ p, x: cx + w / 2, b }); satir.d = Math.max(satir.d, d); cx += w + BOS; satir.sag = cx - BOS;
  }
  let z = Math.max(kh.max.z, 0) + 3, zon = z;
  for (const s of satirlar) {
    const zc = z + s.d / 2, kay = (s.sol + s.sag) / 2; // satır ortalanır
    yarimGen = Math.max(yarimGen, (s.sag - s.sol) / 2);
    for (const o of s.oge) W.parcalar[o.p].hedef = [o.x - kay - olc[o.p].dx * o.b, masaY + olc[o.p].dy * o.b + 0.03, zc - olc[o.p].dz * o.b];
    z += s.d + BOS; zon = z;
  }
  kadraj = { zon, yarim: yarimGen + 1.5 }; masaKur(masaY, zon);
}

function gaCalistir() {
  const s = ga(W.parcalar, param());
  sira = s.sira; plan = planla(sira, W.parcalar, ceza()); t = 0;
  const fark = Math.round((1 - plan.TOPLAM / s.rastgele) * 100);
  $("#istat").innerHTML = `Toplam <b>${plan.TOPLAM} sn</b> · söküm ${plan.SOKUM} + montaj ${plan.TOPLAM - plan.SOKUM}` + (fark > 0 ? ` · rastgele aramadan <b>%${fark}</b> hızlı` : "");
  etiketler.forEach((el, p) => { el.firstChild.textContent = sira.indexOf(p) + 1; });
  sonuclar[SILAHLAR.indexOf(W)] = plan.TOPLAM;
  yerlestir(); grafikCiz(s.hist); adimListesi(); kartGuncelle();
}
let sonHist; $("#gaPanel").addEventListener("toggle", () => sonHist && grafikCiz(sonHist));
function grafikCiz(h) {
  sonHist = h; if (!$("#gaPanel").open) return;
  const c = $("#chart"), d = devicePixelRatio; c.width = c.clientWidth * d; c.height = c.clientHeight * d;
  const x = c.getContext("2d"); x.scale(d, d); const w = c.clientWidth, hh = c.clientHeight, mn = Math.min(...h) - 4, mx = Math.max(...h) + 4;
  x.strokeStyle = "#262d3b"; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, hh * i / 4); x.lineTo(w, hh * i / 4); x.stroke(); }
  x.strokeStyle = "#ff9a4d"; x.lineWidth = 2; x.beginPath();
  h.forEach((v, i) => { const px = 8 + (w - 16) * i / (h.length - 1), py = 8 + (hh - 22) * (1 - (mx - v) / (mx - mn)) ; i ? x.lineTo(px, py) : x.moveTo(px, py); });
  x.stroke(); x.fillStyle = "#8b94a8"; x.font = "11px Segoe UI"; x.fillText("nesil → en iyi süre (sn)", 8, hh - 4);
  x.fillText(String(h[h.length - 1]), w - 30, 14);
}
function adimListesi() {
  $("#adimlar").innerHTML = sira.map(p => { const P = W.parcalar[p]; return `<li data-p="${p}"><i style="background:${ALET_RENK[P.alet]}"></i>${P.ad}<em>${P.alet} · ${P.sure} sn</em></li>`; }).join("");
}
function kartGuncelle() {
  $("#silahlar").innerHTML = SILAHLAR.map((s, i) => `<button class="kart ${s === W ? "on" : ""}" data-i="${i}"><b>${s.ad}</b><span>${s.parcalar.length} parça${sonuclar[i] ? ` · ${sonuclar[i]} sn` : ""}</span></button>`).join("");
}

// ---------- "sen dene" modu ----------
function denemeSifirla() {
  D = { faz: "S", out: W.parcalar.map(() => false), sure: 0, hata: 0, arac: "el", say: 0, bitti: false, ipucu: -1, ipucuBitis: 0 };
  L = W.parcalar.map(() => 0); $("#sonuc").style.display = "none";
}
function izinli(p) {
  const P = W.parcalar[p];
  return D.faz === "S" ? !D.out[p] && P.engel.every(e => D.out[e]) : D.out[p] && bagli[p].every(q => !D.out[q]);
}
function toast(m, ok) { const e = $("#toast"); e.textContent = m; e.className = "goster" + (ok ? " ok" : ""); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("goster"), 2200); }
function tikla(p) {
  if (D.bitti) return; const P = W.parcalar[p];
  if (!izinli(p)) {
    D.hata++; D.sure += 5;
    const eng = D.faz === "S" ? P.engel.filter(e => !D.out[e]) : bagli[p].filter(q => D.out[q]);
    toast(D.out[p] === (D.faz === "S") ? `${P.ad} zaten ${D.faz === "S" ? "çıkarıldı" : "takılı"}` : `${P.ad}: önce ${D.faz === "S" ? "çıkarılmalı" : "takılmalı"} → ${eng.map(e => W.parcalar[e].ad).join(", ")} (+5 sn)`);
    return;
  }
  if (P.alet !== D.arac) { D.sure += ceza(); toast(`Alet değişti: ${D.arac} → ${P.alet} (+${ceza()} sn)`, true); D.arac = P.alet; }
  D.sure += P.sure; D.out[p] = D.faz === "S"; D.say++;
  if (D.faz === "S" && D.out.every(Boolean)) { D.faz = "M"; D.arac = "el"; D.say = 0; toast("Söküm tamam — şimdi montaj: parçaları tersten tak", true); }
  else if (D.faz === "M" && D.out.every(o => !o)) bitir();
}
function bitir() {
  D.bitti = true; const skor = Math.min(100, Math.round(plan.TOPLAM / D.sure * 100));
  $("#skor").textContent = `%${skor}`;
  $("#skorMetin").innerHTML = `Süren: <b>${D.sure} sn</b> (${D.hata} hata) · Algoritmanın en iyisi: <b>${plan.TOPLAM} sn</b><br>${skor >= 95 ? "Mükemmel, neredeyse optimum!" : skor >= 75 ? "Güzel, biraz daha iyi olabilir." : "Algoritmanın sırasını izleyip tekrar dene."}`;
  $("#sonuc").style.display = "grid";
}

// ---------- etkileşim ----------
const ray = new THREE.Raycaster(), fare = new THREE.Vector2();
function secilen(e) {
  const r = cv.getBoundingClientRect(); fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(fare, camera); const h = ray.intersectObjects(tum, false)[0]; return h ? h.object.userData.p : -1;
}
cv.addEventListener("pointermove", e => {
  hover = secilen(e); const tip = $("#tip");
  if (hover < 0) { tip.style.display = "none"; return; }
  const P = W.parcalar[hover], r = $("#sahne").getBoundingClientRect();
  tip.innerHTML = `<b>${P.ad}</b><br>${P.alet} · ${P.sure} sn${P.engel.length ? `<br>önce: ${P.engel.map(e => W.parcalar[e].ad).join(", ")}` : ""}`;
  Object.assign(tip.style, { display: "block", left: e.clientX - r.left + 14 + "px", top: e.clientY - r.top + 14 + "px" });
});
cv.addEventListener("pointerleave", () => { hover = -1; $("#tip").style.display = "none"; });
let basX, basY; cv.addEventListener("pointerdown", e => { basX = e.clientX; basY = e.clientY; });
cv.addEventListener("pointerup", e => { if (mod === "dene" && Math.hypot(e.clientX - basX, e.clientY - basY) < 5) { const p = secilen(e); if (p >= 0) tikla(p); } });

document.addEventListener("click", e => {
  const k = e.target.closest(".kart"); if (k) kur(+k.dataset.i);
  const m = e.target.closest("[data-mod]"); if (m) { mod = m.dataset.mod; document.body.classList.toggle("modDene", mod === "dene"); document.querySelectorAll("[data-mod]").forEach(b => b.classList.toggle("on", b === m)); t = 0; denemeSifirla(); }
});
$("#btnGA").onclick = () => { gaCalistir(); denemeSifirla(); };
$("#btnOynat").onclick = () => { oynat = !oynat; $("#btnOynat").textContent = oynat ? "⏸" : "▶"; };
$("#btnBasa").onclick = () => { t = 0; };
$("#selHiz").onchange = e => { hiz = +e.target.value; };
$("#zaman").oninput = e => { t = +e.target.value / 1000 * plan.TOPLAM; };
$("#btnKamera").onclick = kameraSifirla;
$("#chkDon").onchange = e => { controls.autoRotate = e.target.checked; controls.autoRotateSpeed = 1.2; };
$("#btnSifirla").onclick = $("#btnTekrar").onclick = denemeSifirla;
$("#btnIpucu").onclick = () => {
  const s = D.faz === "S" ? sira : [...sira].reverse(), p = s.find(q => izinli(q));
  if (p !== undefined) { D.ipucu = p; D.ipucuBitis = performance.now() + 3500; toast(`İpucu: ${W.parcalar[p].ad}`, true); }
};
addEventListener("keydown", e => { if (e.code === "Space" && mod === "izle" && e.target === document.body) { e.preventDefault(); $("#btnOynat").click(); } });
$("#gantt").addEventListener("click", e => { if (mod !== "izle") return; const r = e.target.getBoundingClientRect(); t = (e.clientX - r.left) / r.width * plan.TOPLAM; });

// ---------- çizim ----------
const aktifOlay = tt => plan.OL.find(o => tt >= o.bas && tt < o.bit);
function gantt(simdi) {
  const c = $("#gantt"), x = c.getContext("2d"), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  for (const o of plan.OL) {
    x.globalAlpha = mod === "izle" ? 1 : 0.35; x.fillStyle = o.tur === "D" ? "#464b5c" : ALET_RENK[o.alet];
    x.fillRect(w * o.bas / plan.TOPLAM, h * 0.3, Math.max(1, w * (o.bit - o.bas) / plan.TOPLAM - 1), h * 0.55);
  }
  x.globalAlpha = 1; x.fillStyle = "#8b94a8"; x.font = `${11 * devicePixelRatio}px Segoe UI`;
  x.fillText("SÖKÜM", 4, h * 0.2); x.fillText("MONTAJ", w * plan.SOKUM / plan.TOPLAM + 4, h * 0.2);
  x.fillStyle = "#fff"; x.fillRect(w * plan.SOKUM / plan.TOPLAM - 1, 0, 2, h);
  if (mod === "izle") x.fillRect(w * simdi / plan.TOPLAM - 1.5, 0, 3, h);
}
function vurgu(p, renk, siddet) { for (const m of meshler[p]) { if (!m.material.emissive) continue; m.material.emissive.set(renk); m.material.emissiveIntensity = siddet; } }

const saat = new THREE.Clock(); let sonHud = "";
function dongu() {
  requestAnimationFrame(dongu);
  if (!W) { renderer.render(scene, camera); return; } // henüz model yüklenmedi
  const dt = Math.min(saat.getDelta(), 0.05), now = performance.now(), N = W.parcalar.length;
  let ap = -1, olay = null;
  if (mod === "izle") {
    if (oynat) t = Math.min(t + dt * hiz, plan.TOPLAM);
    olay = aktifOlay(t); if (olay && olay.tur !== "D") ap = olay.p;
    for (let p = 0; p < N; p++) { const [a, b, c, d] = plan.zaman[p]; L[p] = t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0; }
    $("#zaman").value = Math.round(t / plan.TOPLAM * 1000);
  } else {
    for (let p = 0; p < N; p++) { const hedef = D.out[p] ? 1 : 0; L[p] += Math.sign(hedef - L[p]) * Math.min(Math.abs(hedef - L[p]), dt / 1.0); }
  }
  for (let p = 0; p < N; p++) {
    const P = W.parcalar[p], e = ease(L[p]), g = grplar[p];
    if (P.buyut) g.scale.setScalar(1 + (P.buyut - 1) * e); // çok küçük parçalar patlayınca büyür
    const h = P.hedef ?? [P.pos[0] + P.ex[0], P.pos[1] + P.ex[1], P.pos[2] + P.ex[2]];
    g.position.set(P.pos[0] + (h[0] - P.pos[0]) * e, P.pos[1] + (h[1] - P.pos[1]) * e + Math.sin(Math.PI * L[p]) * 2.2, P.pos[2] + (h[2] - P.pos[2]) * e);
    if (mod === "izle") p === ap ? vurgu(p, ALET_RENK[P.alet], 0.5 + 0.3 * Math.sin(now / 160)) : vurgu(p, 0, 0);
    else if (D.ipucu === p && now < D.ipucuBitis) vurgu(p, "#ffe066", 0.5 + 0.4 * Math.sin(now / 120));
    else if (hover === p && !D.bitti) vurgu(p, izinli(p) ? "#4ade80" : "#f87171", 0.45);
    else vurgu(p, 0, 0);
  }
  // 3D etiketler: dışarıdaki parçaların adı yanlarında görünür
  const rc = cv.getBoundingClientRect();
  for (let p = 0; p < N; p++) {
    v3.copy(grplar[p].position).project(camera); const el = etiketler[p];
    const goster = (L[p] > 0.6 || p === ap || p === hover) && v3.z < 1; el.style.display = goster ? "flex" : "none";
    if (goster) { el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * rc.width}px,${(-v3.y * 0.5 + 0.5) * rc.height}px) translate(-50%,-160%)`; el.classList.toggle("akt", p === ap); el.classList.toggle("ust", p === hover); }
  }
  // HUD
  let faz, alt, alet = "el";
  if (mod === "izle") {
    if (t >= plan.TOPLAM) { faz = "TAMAMLANDI"; alt = `Toplam ${plan.TOPLAM} sn`; }
    else if (olay?.tur === "D") { faz = "ALET DEĞİŞİYOR"; alt = `${olay.alet[0]} → ${olay.alet[1]}`; alet = olay.alet[1]; }
    else if (olay) { faz = olay.tur === "S" ? "SÖKÜM" : "MONTAJ"; alt = `${W.parcalar[olay.p].ad} · kalan ${Math.ceil(olay.bit - t)} sn`; alet = olay.alet; }
    else { faz = "—"; alt = ""; }
    alt = `${Math.round(t)} / ${plan.TOPLAM} sn · ${alt}`;
  } else {
    faz = D.faz === "S" ? "SÖKÜM — sen" : "MONTAJ — sen"; alt = `süre ${D.sure} sn · hata ${D.hata} · ${D.say}/${W.parcalar.length} parça`; alet = D.arac;
  }
  const hud = faz + alt + alet; if (hud !== sonHud) {
    sonHud = hud; $("#hudFaz").textContent = faz; $("#hudAlt").textContent = alt; $("#aletAd").textContent = alet; $("#alet i").style.background = ALET_RENK[alet];
    document.querySelectorAll("#adimlar li").forEach(li => { const p = +li.dataset.p; li.classList.toggle("akt", p === ap); li.classList.toggle("bitti", mod === "izle" ? t >= plan.zaman[p][1] && t < plan.zaman[p][2] : D.out[p]); });
  }
  gantt(t); controls.update(); renderer.render(scene, camera);
}

// Yalnızca gerçek modeller listelenir; her model yüklenir yüklenmez kartı çıkar. Model yoksa örnek silahlara dönülür.
boyut(); dongu();
const ORNEK = [...SILAHLAR]; SILAHLAR.length = 0;
$("#modelDurum").textContent = "Gerçek modeller yükleniyor… (büyük dosyalar birkaç saniye sürebilir)";
const krediler = [];
const ek = await modelleriYukle("models/", s => {
  SILAHLAR.push(s); if (s.kaynak) krediler.push(s.kaynak); $("#krediler").innerHTML = krediler.join("<br>");
  if (SILAHLAR.length === 1) kur(0);
  else { const i = SILAHLAR.length - 1, r = ga(s.parcalar, param()); sonuclar[i] = planla(r.sira, s.parcalar, ceza()).TOPLAM; kartGuncelle(); }
});
$("#modelDurum").textContent = "";
if (!SILAHLAR.length) { SILAHLAR.push(...ORNEK); kur(0); $("#modelDurum").textContent = "Gerçek model bulunamadı (web/models/). Örnek silahlar gösteriliyor."; }
if (ek.hatalar.length) toast("Model yüklenemedi → " + ek.hatalar.join("; "));
