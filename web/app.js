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
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.495;
const gunes = new THREE.DirectionalLight(0xffffff, 2.2);
gunes.position.set(8, 16, 10); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
scene.add(gunes, new THREE.HemisphereLight(0x8ea4c8, 0x1a1d24, 0.5));
const zemin = new THREE.Mesh(new THREE.CircleGeometry(60, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x151a22, roughness: 0.95, metalness: 0 }));
zemin.position.y = -4.6; zemin.receiveShadow = true;
const izgara = new THREE.GridHelper(60, 60, 0x2a3242, 0x1d2330); izgara.position.y = -4.59;
scene.add(zemin, izgara);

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
  $("#etiketler").replaceChildren(...(etiketler = W.parcalar.map(P => Object.assign(document.createElement("div"), { className: "etiket", textContent: P.ad }))));
  kameraSifirla(); gaCalistir(); denemeSifirla();
  document.querySelectorAll(".kart").forEach((k, n) => k.classList.toggle("on", n === i));
}
function kameraSifirla() {
  const [x, y, z] = W.hedef; controls.target.set(x, y, z);
  camera.position.set(x + W.uzak * 0.35, y + W.uzak * 0.38, z + W.uzak * 0.85); controls.update();
}

// ---------- genetik algoritma ----------
let gaYonetilen = 0;
function gaCalistir() {
  const s = ga(W.parcalar, param());
  sira = s.sira; plan = planla(sira, W.parcalar, ceza()); t = 0;
  const fark = Math.round((1 - plan.TOPLAM / s.rastgele) * 100);
  $("#istat").innerHTML = `En iyi toplam: <b>${plan.TOPLAM} sn</b> (söküm ${plan.SOKUM} + montaj ${plan.TOPLAM - plan.SOKUM})<br>Rastgele aramanın en iyisi: <b>${s.rastgele} sn</b> · ${fark > 0 ? `<b>%${fark}</b> daha hızlı` : "aynı"}`;
  sonuclar[SILAHLAR.indexOf(W)] = plan.TOPLAM;
  grafikCiz(s.hist); adimListesi(); kartGuncelle();
}
function grafikCiz(h) {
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
  $("#silahlar").innerHTML = SILAHLAR.map((s, i) => `<button class="kart ${s === W ? "on" : ""}" data-i="${i}"><b>${s.ad}</b><span>${s.alt} · ${s.parcalar.length} parça${sonuclar[i] ? ` · en iyi ${sonuclar[i]} sn` : ""}</span></button>`).join("");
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
$("#btnOynat").onclick = () => { oynat = !oynat; $("#btnOynat").textContent = oynat ? "⏸ Duraklat" : "▶ Oynat"; };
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
    g.position.set(P.pos[0] + P.ex[0] * e, P.pos[1] + P.ex[1] * e + Math.sin(Math.PI * L[p]) * 0.9, P.pos[2] + P.ex[2] * e);
    if (mod === "izle") p === ap ? vurgu(p, ALET_RENK[P.alet], 0.5 + 0.3 * Math.sin(now / 160)) : vurgu(p, 0, 0);
    else if (D.ipucu === p && now < D.ipucuBitis) vurgu(p, "#ffe066", 0.5 + 0.4 * Math.sin(now / 120));
    else if (hover === p && !D.bitti) vurgu(p, izinli(p) ? "#4ade80" : "#f87171", 0.45);
    else vurgu(p, 0, 0);
  }
  // 3D etiketler: dışarıdaki parçaların adı yanlarında görünür
  const rc = cv.getBoundingClientRect();
  for (let p = 0; p < N; p++) {
    v3.copy(grplar[p].position).project(camera); const el = etiketler[p];
    const goster = L[p] > 0.6 && v3.z < 1; el.style.display = goster ? "block" : "none";
    if (goster) { el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * rc.width}px,${(-v3.y * 0.5 + 0.5) * rc.height}px) translate(-50%,-160%)`; el.classList.toggle("akt", p === ap); }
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

boyut(); kur(0); dongu();
$("#modelDurum").textContent = "Gerçek modeller yükleniyor… (büyük dosyalar birkaç saniye sürebilir)";
const ek = await modelleriYukle();
$("#modelDurum").textContent = ek.yok ? "Gerçek model bulunamadı: web/models/index.json yok." : "";
$("#krediler").innerHTML = ek.silahlar.filter(s => s.kaynak).map(s => s.kaynak).join("<br>"); SILAHLAR.push(...ek.silahlar); if (ek.hatalar.length) toast("Model yüklenemedi → " + ek.hatalar.join("; "));
// başlangıçta diğer silahların en iyi sürelerini de hesapla
SILAHLAR.forEach((s, i) => { if (!sonuclar[i]) { const r = ga(s.parcalar, param()); sonuclar[i] = planla(r.sira, s.parcalar, ceza()).TOPLAM; } });
kartGuncelle();

// test/hata ayıklama için (konsoldan sim.tikla(i))
window.sim = { tikla, get sira() { return sira; }, get D() { return D; } };
