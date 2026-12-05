"""Ağır silah söküm/montaj sırası simülasyonu - elitizmli genetik algoritma.
Parça listesi genel/örnek bir ağır makineli tüfektir; kendi silahına göre PARCALAR'ı değiştir."""
import random

# (ad, süre sn, alet, önce çıkarılması gereken parçaların indeksleri)
PARCALAR = [
    ("Besleme kapağı",        4, "el",        []),
    ("Besleme tablası",       5, "el",        [0]),
    ("Arka kapak kilit pimi", 6, "zımba",     [0]),
    ("Arka kapak",            5, "el",        [2]),
    ("Sürgü grubu",           8, "el",        [3]),
    ("Tetik mekanizması",     9, "tornavida", [3]),
    ("Geri tepme yayı",       7, "el",        [4]),
    ("Namlu kilit somunu",   12, "anahtar",   [0]),
    ("Namlu",                15, "anahtar",   [7, 4]),
    ("Gaz tüpü",              8, "anahtar",   [8]),
    ("Dipçik/tabanlık",       6, "tornavida", [5]),
    ("Tripod bağlantısı",    10, "anahtar",   []),
    ("Alev gizleyici",        5, "anahtar",   [8]),
    ("Emniyet kolu",          4, "zımba",     [5]),
]
ALET_DEGISTIR = 8      # alet değiştirme cezası (sn)
POP, NESIL, ELIT, MUT = 60, 120, 4, 0.2
N = len(PARCALAR)


def sirala(genler):
    """Kromozomu öncelik listesi sayar; engeli kalkmış ilk parçayı çıkarır -> sıra hep geçerli."""
    kalan, cikan, sira = list(genler), set(), []
    while kalan:
        g = next(g for g in kalan if all(e in cikan for e in PARCALAR[g][3]))
        kalan.remove(g); cikan.add(g); sira.append(g)
    return sira


def maliyet(sira):
    t, arac = 0, "el"
    for p in sira:
        if PARCALAR[p][2] != arac:
            t += ALET_DEGISTIR; arac = PARCALAR[p][2]
        t += PARCALAR[p][1]
    return t


def caprazla(a, b):  # order crossover
    i, j = sorted(random.sample(range(N), 2))
    orta = a[i:j]
    kalan = [g for g in b if g not in orta]
    return kalan[:i] + orta + kalan[i:]


def turnuva(pop):
    return min(random.sample(pop, 3), key=lambda k: maliyet(sirala(k)))


def ga():
    pop = [random.sample(range(N), N) for _ in range(POP)]
    for n in range(NESIL):
        pop.sort(key=lambda k: maliyet(sirala(k)))
        if n % 20 == 0:
            print(f"nesil {n:3d}  en iyi söküm süresi: {maliyet(sirala(pop[0]))} sn")
        yeni = pop[:ELIT]  # elitizm: en iyiler aynen geçer
        while len(yeni) < POP:
            c = caprazla(turnuva(pop), turnuva(pop))
            if random.random() < MUT:
                x, y = random.sample(range(N), 2); c[x], c[y] = c[y], c[x]
            yeni.append(c)
        pop = yeni
    return sirala(min(pop, key=lambda k: maliyet(sirala(k))))


if __name__ == "__main__":
    random.seed(1)
    rastgele = min(maliyet(sirala(random.sample(range(N), N))) for _ in range(POP * NESIL))
    sira = ga()
    # geçerlilik kontrolü: her parça, engellerinden sonra çıkıyor
    assert all(set(PARCALAR[p][3]) <= set(sira[:k]) for k, p in enumerate(sira))

    t = 0
    print("\n=== SÖKÜM ===")
    arac = "el"
    for p in sira:
        if PARCALAR[p][2] != arac:
            t += ALET_DEGISTIR; arac = PARCALAR[p][2]; print(f"  [{t:3d} sn] alet -> {arac}")
        t += PARCALAR[p][1]; print(f"  [{t:3d} sn] çıkar: {PARCALAR[p][0]}")
    sokum = t
    print("\n=== MONTAJ (ters sıra) ===")
    arac = "el"
    for p in reversed(sira):
        if PARCALAR[p][2] != arac:
            t += ALET_DEGISTIR; arac = PARCALAR[p][2]; print(f"  [{t:3d} sn] alet -> {arac}")
        t += PARCALAR[p][1]; print(f"  [{t:3d} sn] tak:   {PARCALAR[p][0]}")
    print(f"\nSöküm {sokum} sn | toplam (söküm+montaj) {t} sn | rastgele aramanın en iyisi (söküm) {rastgele} sn")
