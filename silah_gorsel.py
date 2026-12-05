"""silah_ga.py'nin bulduğu sırayı pygame ile canlandırır.
Kontroller: SPACE duraklat | R baştan | YUKARI/AŞAĞI hız | zaman çizelgesine tıkla: atla | ESC çıkış
Test: python silah_gorsel.py --shot 70   (o saniyedeki kareyi ekran.png'ye kaydeder)"""
import math, random, sys
import pygame
import silah_ga as G

random.seed(1)
SIRA = G.ga()
W, H = 1280, 730
OFF = (212, 200)  # silah çizim başlangıcı
RENK = {"el": (110, 200, 120), "zımba": (240, 185, 60), "tornavida": (90, 165, 240), "anahtar": (235, 95, 95)}
FAZ_RENK = {"S": (255, 150, 70), "M": (90, 175, 255), "D": (240, 200, 70)}
FAZ_AD = {"S": "SÖKÜM", "M": "MONTAJ", "D": "ALET DEĞİŞİMİ"}

# parça görünümü: (x, y, w, h, renk, tür) - silah koordinatlarında (yandan görünüş)
STIL = [
    (325, -52, 120, 36, (92, 108, 90), "box"),    # 0 besleme kapağı
    (335, -14, 100, 14, (125, 128, 135), "box"),  # 1 besleme tablası
    (252, 10, 14, 64, (200, 160, 70), "pin"),     # 2 kilit pimi
    (196, 4, 70, 88, (82, 92, 100), "box"),       # 3 arka kapak
    (282, 34, 150, 26, (150, 156, 165), "cyl"),   # 4 sürgü
    (298, 95, 70, 62, (62, 66, 74), "box"),       # 5 tetik
    (122, 34, 70, 26, (205, 165, 75), "spring"),  # 6 yay
    (446, 22, 34, 62, (95, 100, 110), "box"),     # 7 namlu kilit somunu
    (480, 38, 300, 28, (115, 122, 132), "cyl"),   # 8 namlu
    (484, 72, 190, 12, (140, 146, 155), "cyl"),   # 9 gaz tüpü
    (8, 12, 108, 74, (110, 78, 50), "box"),       # 10 dipçik
    (410, 96, 74, 56, (58, 62, 70), "box"),       # 11 tripod bağlantısı
    (780, 30, 76, 44, (80, 85, 95), "muzzle"),    # 12 alev gizleyici
    (366, 98, 26, 30, (170, 70, 70), "box"),      # 13 emniyet kolu
]
assert len(STIL) == G.N

# ---- zaman çizelgesi ----
zaman, OL = {}, []  # OL: (bas, bit, tur, parca, alet)  tur S/M/D; D için alet=(eski, yeni)

def planla(sira, tur, t):
    arac = "el"
    for p in sira:
        a = G.PARCALAR[p][2]
        if a != arac:
            OL.append((t, t + G.ALET_DEGISTIR, "D", None, (arac, a))); t += G.ALET_DEGISTIR; arac = a
        d = G.PARCALAR[p][1]
        zaman.setdefault(p, []).extend([t, t + d]); OL.append((t, t + d, tur, p, a)); t += d
    return t

SOKUM = planla(SIRA, "S", 0)
TOPLAM = planla(SIRA[::-1], "M", SOKUM)
SLOT = {p: k for k, p in enumerate(SIRA)}

# ---- çizim yardımcıları ----
def metal(w, h, base, r=6):
    s = pygame.Surface((w, h), pygame.SRCALPHA)
    for y in range(h):
        t = y / max(h - 1, 1)
        k = 1.28 - abs(t - 0.28) * 1.25 - (0.18 if t > 0.8 else 0)
        pygame.draw.line(s, tuple(max(0, min(255, int(v * k))) for v in base), (0, y), (w, y))
    m = pygame.Surface((w, h), pygame.SRCALPHA)
    pygame.draw.rect(m, (255, 255, 255, 255), (0, 0, w, h), border_radius=r)
    s.blit(m, (0, 0), special_flags=pygame.BLEND_RGBA_MIN)
    pygame.draw.rect(s, (14, 14, 18), (0, 0, w, h), 2, border_radius=r)
    return s

def yap(i):
    x, y, w, h, renk, tur = STIL[i]
    if tur == "spring":
        s = pygame.Surface((w, h), pygame.SRCALPHA)
        pts = [(int(j * w / 10), 3 if j % 2 == 0 else h - 3) for j in range(11)]
        pygame.draw.lines(s, renk, False, pts, 5); pygame.draw.lines(s, (255, 235, 170), False, pts, 1)
        return s
    s = metal(w, h, renk, 4 if tur in ("pin", "cyl") else 7)
    if tur == "cyl":
        for xx in range(14, w - 6, 22): pygame.draw.line(s, (40, 44, 50), (xx, 4), (xx, h - 4), 1)
    if tur == "muzzle":
        for xx in range(10, w - 6, 12): pygame.draw.line(s, (10, 10, 12), (xx, 7), (xx, h - 7), 3)
    if tur == "box":
        for cx, cy in ((6, 6), (w - 7, 6), (6, h - 7), (w - 7, h - 7)): pygame.draw.circle(s, (205, 205, 212), (cx, cy), 2)
    return s

def ikon(ekran, alet, cx, cy):
    gri, koyu = (205, 205, 215), (30, 30, 36)
    if alet == "el":
        pygame.draw.circle(ekran, koyu, (cx, cy + 6), 11)
        for i in range(4): pygame.draw.rect(ekran, koyu, (cx - 11 + i * 6, cy - 13, 5, 16), border_radius=2)
    elif alet == "zımba":
        pygame.draw.line(ekran, koyu, (cx - 14, cy + 14), (cx + 8, cy - 8), 7); pygame.draw.line(ekran, koyu, (cx + 8, cy - 8), (cx + 15, cy - 15), 2)
    elif alet == "tornavida":
        pygame.draw.line(ekran, koyu, (cx - 15, cy + 15), (cx - 5, cy + 5), 11); pygame.draw.line(ekran, koyu, (cx - 5, cy + 5), (cx + 14, cy - 14), 4)
    else:
        pygame.draw.line(ekran, koyu, (cx - 13, cy + 13), (cx + 5, cy - 5), 8); pygame.draw.circle(ekran, koyu, (cx + 9, cy - 9), 10)
        pygame.draw.circle(ekran, gri, (cx + 13, cy - 13), 5)

def ease(k): return k * k * (3 - 2 * k)

def merkez_home(p):
    x, y, w, h, *_ = STIL[p]; return OFF[0] + x + w / 2, OFF[1] + y + h / 2

def slot_merkez(k): return 30 + 174 * (k % 7) + 87 + 0, 478 + 92 * (k // 7)

def slot_olcek(p):
    w, h = STIL[p][2], STIL[p][3]; return min(0.62, 150 / w, 52 / h)

def durum(p, now):
    """(merkez x, y, ölçek, ilerleme 0..1, hareketli mi)"""
    a, b, c, d = zaman[p]
    if now < a: lin, mov = 0, False
    elif now < b: lin, mov = (now - a) / (b - a), True
    elif now < c: lin, mov = 1, False
    elif now < d: lin, mov = 1 - (now - c) / (d - c), True
    else: lin, mov = 0, False
    e = ease(lin)
    (x0, y0), (x1, y1) = merkez_home(p), slot_merkez(SLOT[p])
    y1 -= 12
    s1 = slot_olcek(p)
    kal = math.sin(math.pi * lin) * 42 if mov else 0
    return x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - kal, 1 + (s1 - 1) * e, e, mov

def aktif_olay(now):
    for o in OL:
        if o[0] <= now < o[1]: return o
    return None

def main(shot=None):
    pygame.init()
    ekran = pygame.display.set_mode((W, H))
    pygame.display.set_caption("Ağır Silah Söküm/Montaj Simülasyonu - Genetik Algoritma")
    fn = lambda n, b=False: pygame.font.SysFont("segoeui,arial", n, b)
    f12, f14, f16, f22, f30 = fn(12), fn(14), fn(16, True), fn(22, True), fn(30, True)
    SURF = [yap(i) for i in range(G.N)]
    # arka plan
    bg = pygame.Surface((W, H))
    for y in range(H): pygame.draw.line(bg, (20 + y // 30, 23 + y // 28, 31 + y // 22), (0, y), (W, y))
    for x in range(0, W, 40): pygame.draw.line(bg, (30, 34, 44), (x, 120), (x, 400), 1)
    for y in range(120, 401, 40): pygame.draw.line(bg, (30, 34, 44), (0, y), (W, y), 1)
    pygame.draw.rect(bg, (16, 18, 24), (20, 412, W - 40, 222), border_radius=14)
    pygame.draw.rect(bg, (58, 64, 78), (20, 412, W - 40, 222), 2, border_radius=14)
    bg.blit(f14.render("PARÇA TEPSİSİ  (çıkarılma sırasına göre)", True, (140, 148, 165)), (36, 418))
    for k in range(G.N):
        cx, cy = slot_merkez(k)
        pygame.draw.rect(bg, (28, 32, 42), (cx - 82, cy - 40, 164, 82), border_radius=8)
        pygame.draw.rect(bg, (52, 58, 72), (cx - 82, cy - 40, 164, 82), 1, border_radius=8)
        bg.blit(f12.render(f"{k + 1}. {G.PARCALAR[SIRA[k]][0]}", True, (95, 102, 120)), (cx - 78, cy + 26))
    # sabit gövde (receiver) + boşluk
    gov = metal(175, 95, (66, 74, 68), 8)
    pygame.draw.rect(gov, (16, 18, 20), (12, 30, 150, 34), border_radius=4)
    bg.blit(gov, (OFF[0] + 270, OFF[1]))
    bg.blit(f14.render("SİLAH  (monte konum)", True, (140, 148, 165)), (36, 124))

    saat = pygame.time.Clock()
    now, hiz, dur = float(shot or 0), 6.0, shot is not None
    parcacik, landed = [], set()
    KT = {(p, "S"): zaman[p][1] for p in range(G.N)} | {(p, "M"): zaman[p][3] for p in range(G.N)}
    kare = 0
    while True:
        dt = min(saat.tick(60) / 1000, 0.05)
        for e in pygame.event.get():
            if e.type == pygame.QUIT or (e.type == pygame.KEYDOWN and e.key == pygame.K_ESCAPE): return
            if e.type == pygame.KEYDOWN:
                if e.key == pygame.K_SPACE: dur = not dur
                if e.key == pygame.K_r: now = 0.0; parcacik.clear()
                if e.key == pygame.K_UP: hiz = min(hiz * 1.5, 60)
                if e.key == pygame.K_DOWN: hiz = max(hiz / 1.5, 0.5)
            if e.type == pygame.MOUSEBUTTONDOWN and 30 <= e.pos[0] <= 1250 and 638 <= e.pos[1] <= 690:
                now = (e.pos[0] - 30) / 1220 * TOPLAM; parcacik.clear()
        if not dur: now = min(now + dt * hiz, TOPLAM)

        # iniş parçacıkları
        landed = {k for k in landed if KT[k] <= now}
        for k, tm in KT.items():
            if now >= tm and k not in landed:
                landed.add(k)
                if now - tm < 3:
                    p = k[0]; cx, cy = (slot_merkez(SLOT[p]) if k[1] == "S" else merkez_home(p))
                    for _ in range(16):
                        a = random.uniform(0, 2 * math.pi); v = random.uniform(40, 170)
                        parcacik.append([cx, cy, math.cos(a) * v, math.sin(a) * v - 60, random.uniform(0.4, 0.9), RENK[G.PARCALAR[p][2]]])
        for q in parcacik: q[0] += q[2] * dt; q[1] += q[3] * dt; q[3] += 420 * dt; q[4] -= dt
        parcacik = [q for q in parcacik if q[4] > 0]

        ekran.blit(bg, (0, 0))
        olay = aktif_olay(now)
        ap = olay[3] if olay and olay[2] != "D" else None
        # HUD
        ekran.blit(f30.render("Ağır Silah Söküm / Montaj Simülasyonu", True, (235, 238, 245)), (30, 14))
        if now >= TOPLAM: ad, rk = "TAMAMLANDI", (110, 210, 130)
        elif olay: ad, rk = FAZ_AD[olay[2]], FAZ_RENK[olay[2]]
        else: ad, rk = "", (200, 200, 200)
        ekran.blit(f22.render(ad, True, rk), (30, 56))
        ekran.blit(f16.render(f"{now:5.0f} / {TOPLAM} sn      söküm {SOKUM} sn · montaj {TOPLAM - SOKUM} sn      hız x{hiz:.1f}", True, (170, 178, 195)), (230, 61))
        pygame.draw.rect(ekran, (40, 45, 58), (30, 96, 700, 8), border_radius=4)
        pygame.draw.rect(ekran, rk, (30, 96, int(700 * now / TOPLAM), 8), border_radius=4)

        # parçalar
        liste = sorted(range(G.N), key=lambda p: p == ap)
        for p in liste:
            cx, cy, s, e, mov = durum(p, now)
            w, h = STIL[p][2], STIL[p][3]
            sw, sh = max(4, int(w * s)), max(4, int(h * s))
            if e > 0.02:  # gölge
                gl = pygame.Surface((sw, 10), pygame.SRCALPHA); pygame.draw.ellipse(gl, (0, 0, 0, int(90 * e)), (0, 0, sw, 10))
                ekran.blit(gl, (cx - sw / 2, cy + sh / 2 + 4 + (42 if mov else 0)))
            if p == ap:  # parlama
                alet = G.PARCALAR[p][2]; pu = 0.5 + 0.5 * math.sin(now * 3.0)
                gs = pygame.Surface((sw + 24, sh + 24), pygame.SRCALPHA)
                pygame.draw.rect(gs, (*RENK[alet], int(60 + 70 * pu)), (0, 0, sw + 24, sh + 24), border_radius=14)
                ekran.blit(gs, (cx - sw / 2 - 12, cy - sh / 2 - 12))
            im = pygame.transform.smoothscale(SURF[p], (sw, sh)) if (sw, sh) != (w, h) else SURF[p]
            ekran.blit(im, (cx - sw / 2, cy - sh / 2))
            if p == ap:
                pygame.draw.rect(ekran, (255, 255, 255), (cx - sw / 2 - 2, cy - sh / 2 - 2, sw + 4, sh + 4), 2, border_radius=8)
                t = f"{G.PARCALAR[p][0]}  ·  {G.PARCALAR[p][2]}  ·  kalan {olay[1] - now:.0f} sn"
                tr = f14.render(t, True, (15, 15, 18)); tw = tr.get_width() + 16
                tx = max(10, min(W - tw - 10, cx - tw / 2)); ty = max(112, cy - sh / 2 - 38)
                pygame.draw.rect(ekran, RENK[G.PARCALAR[p][2]], (tx, ty, tw, 24), border_radius=6)
                ekran.blit(tr, (tx + 8, ty + 3))
        for q in parcacik:
            k = max(0, q[4] / 0.9)
            pygame.draw.circle(ekran, tuple(int(c * k) for c in q[5]), (int(q[0]), int(q[1])), 3)

        # alet paneli
        pygame.draw.rect(ekran, (28, 32, 42), (860, 14, 390, 84), border_radius=12)
        pygame.draw.rect(ekran, (58, 64, 78), (860, 14, 390, 84), 2, border_radius=12)
        if olay and olay[2] == "D":
            eski, yeni = olay[4]; kk = (now - olay[0]) / (olay[1] - olay[0])
            pygame.draw.circle(ekran, RENK[yeni], (910, 56), 30)
            ikon(ekran, yeni, 910, 56)
            pygame.draw.arc(ekran, (255, 255, 255), (876, 22, 68, 68), math.pi / 2, math.pi / 2 + 2 * math.pi * kk, 4)
            ekran.blit(f16.render("ALET DEĞİŞİYOR", True, FAZ_RENK["D"]), (960, 28))
            ekran.blit(f22.render(f"{eski} → {yeni}", True, (235, 238, 245)), (960, 54))
        else:
            alet = G.PARCALAR[ap][2] if ap is not None else "el"
            pygame.draw.circle(ekran, RENK[alet], (910, 56), 30); ikon(ekran, alet, 910, 56)
            ekran.blit(f16.render("KULLANILAN ALET", True, (150, 158, 175)), (960, 28))
            ekran.blit(f22.render(alet, True, RENK[alet]), (960, 54))

        # gantt
        ekran.blit(f12.render("ZAMAN ÇİZELGESİ  (tıkla: atla)", True, (140, 148, 165)), (30, 638))
        for bas, bit, tur, p, alet in OL:
            x0, x1 = 30 + 1220 * bas / TOPLAM, 30 + 1220 * bit / TOPLAM
            c = (70, 74, 86) if tur == "D" else RENK[alet]
            pygame.draw.rect(ekran, c, (x0, 658, max(1, x1 - x0 - 1), 24), border_radius=3)
        sx = 30 + 1220 * SOKUM / TOPLAM
        pygame.draw.line(ekran, (255, 255, 255), (sx, 652), (sx, 690), 2)
        ekran.blit(f12.render("SÖKÜM", True, (255, 255, 255)), (34, 692)); ekran.blit(f12.render("MONTAJ", True, (255, 255, 255)), (36 + 1220 * SOKUM / TOPLAM, 692))
        px = 30 + 1220 * now / TOPLAM
        pygame.draw.line(ekran, (255, 255, 255), (px, 650), (px, 686), 3)
        ekran.blit(f12.render("SPACE duraklat · R baştan · ↑↓ hız · ESC çıkış", True, (110, 118, 135)), (W - 330, 710))
        pygame.display.flip()
        kare += 1
        if shot is not None and kare >= 2:
            pygame.image.save(ekran, "ekran.png"); return

if __name__ == "__main__":
    main(float(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[1] == "--shot" else None)
