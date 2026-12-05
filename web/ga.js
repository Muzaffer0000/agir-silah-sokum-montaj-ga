// Elitizmli genetik algoritma: parça söküm sırası. Kromozom = öncelik listesi, sıra her zaman geçerli (engeller gözetilir).
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function sirala(genler, P) {
  const kalan = [...genler], cikan = new Set(), sira = [];
  while (kalan.length) {
    const i = kalan.findIndex(g => P[g].engel.every(e => cikan.has(e)));
    if (i < 0) throw new Error("Bağımlılık döngüsü var");
    const [g] = kalan.splice(i, 1); cikan.add(g); sira.push(g);
  }
  return sira;
}

export function maliyet(sira, P, ceza) {
  let t = 0, a = "el";
  for (const p of sira) { if (P[p].alet !== a) { t += ceza; a = P[p].alet; } t += P[p].sure; }
  return t;
}
// söküm + montaj (montaj = ters sıra, alet "el" ile başlar)
export const toplam = (sira, P, ceza) => maliyet(sira, P, ceza) + maliyet([...sira].reverse(), P, ceza);

export function ga(P, { pop = 60, nesil = 120, elit = 4, mut = 0.2, ceza = 8, seed = 1 } = {}) {
  const r = rng(seed), N = P.length;
  const perm = () => { const a = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const f = g => toplam(sirala(g, P), P, ceza);
  let rastgele = Infinity;
  for (let i = 0; i < pop * nesil; i++) rastgele = Math.min(rastgele, f(perm()));
  let pp = Array.from({ length: pop }, () => { const g = perm(); return { g, f: f(g) }; });
  const hist = [];
  const tur = () => { let b = null; for (let i = 0; i < 3; i++) { const c = pp[Math.floor(r() * pp.length)]; if (!b || c.f < b.f) b = c; } return b; };
  const caprazla = (a, b) => { // order crossover
    let i = Math.floor(r() * N), j = Math.floor(r() * N); if (i > j) [i, j] = [j, i];
    const orta = a.slice(i, j), kalan = b.filter(g => !orta.includes(g));
    return [...kalan.slice(0, i), ...orta, ...kalan.slice(i)];
  };
  for (let n = 0; n < nesil; n++) {
    pp.sort((x, y) => x.f - y.f); hist.push(pp[0].f);
    const yeni = pp.slice(0, elit); // elitizm
    while (yeni.length < pop) {
      const c = caprazla(tur().g, tur().g);
      if (r() < mut) { const x = Math.floor(r() * N), y = Math.floor(r() * N); [c[x], c[y]] = [c[y], c[x]]; }
      yeni.push({ g: c, f: f(c) });
    }
    pp = yeni;
  }
  pp.sort((x, y) => x.f - y.f); hist.push(pp[0].f);
  return { sira: sirala(pp[0].g, P), maliyet: pp[0].f, hist, rastgele };
}

// zaman çizelgesi: söküm sonra montaj; D = alet değiştirme, S = söküm, M = montaj
export function planla(sira, P, ceza) {
  const zaman = {}, OL = []; let t = 0;
  const faz = (s, tur) => {
    let a = "el";
    for (const p of s) {
      const al = P[p].alet;
      if (al !== a) { OL.push({ bas: t, bit: t + ceza, tur: "D", alet: [a, al] }); t += ceza; a = al; }
      const d = P[p].sure; (zaman[p] ??= []).push(t, t + d); OL.push({ bas: t, bit: t + d, tur, p, alet: al }); t += d;
    }
  };
  faz(sira, "S"); const SOKUM = t; faz([...sira].reverse(), "M");
  return { OL, zaman, SOKUM, TOPLAM: t };
}
