# Bir martalik: uslub.css dagi «eski kitob» (bej, jigarrang, qog'oz) ranglarini Apple uslubidagi neytral oq-kulrangga o'tkazadi.
# Brend urg'usi (to'yingan terrakota), semantik ranglar (yashil, qizil, ko'k, oltin) saqlanadi.
# Ishlatish: python3 asboblar/neytral-palitra.py uslub.css && python3 asboblar/tun-rejimi.py uslub.css
import re, sys, colorsys
p = sys.argv[1]
s = open(p, encoding="utf8").read()
BOSH, OXIR = "/* ===== TUN REJIMI (avto: asboblar/tun-rejimi.py) ===== */", "/* ===== /TUN REJIMI ===== */"
if BOSH in s: s = s[:s.index(BOSH)] + s[s.index(OXIR) + len(OXIR):]
s = re.sub(r"var\(--t[bcm]-[0-9a-f]+(?:-\d+)?, (#[0-9A-Fa-f]+|rgba?\([^)]*\))\)", r"\1", s)

def rgb(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def hls(c): return colorsys.rgb_to_hls(*(x / 255 for x in c))
def kulrang(l, s_=0.03):  # biroz sovuq neytral (Apple kulranglari kabi)
    return tuple(round(x * 255) for x in colorsys.hls_to_rgb(240 / 360, max(0, min(1, l)), s_))

def iliqmi(c):
    h, l, s_ = hls(c)
    hd = h * 360
    if s_ < 0.18: return True                          # deyarli kulrang
    if 15 <= hd <= 60 and l > 0.85: return True        # qog'oz, krem (to'yingan bo'lsa ham)
    if 15 <= hd <= 60 and s_ < 0.55 and l > 0.62: return True   # bej
    if 15 <= hd <= 50 and s_ < 0.65 and l < 0.40: return True   # to'q jigarrang siyoh
    if 15 <= hd <= 50 and s_ < 0.45: return True       # jigarrang-kulrang (chegara, bezak)
    return False

def neytral(c, kat):
    h, l, s_ = hls(c)
    if kat == "b":     # fon: ochiqlar → oq / #F5F5F7 / kulrang plashka
        if l >= 0.80: return kulrang(0.955 + (l - 0.80) * 0.225, 0.05)
        if l >= 0.55: return kulrang(0.86 + (l - 0.55) * 0.3)
        return kulrang(l * 0.75)
    if kat == "c":     # chegara: ingichka och kulrang
        if l >= 0.55: return kulrang(0.86 + (l - 0.55) * 0.15)
        return kulrang(l * 0.8)
    # matn
    if l < 0.32: return kulrang(0.12)
    if l < 0.62: return kulrang(0.43)
    return kulrang(l)

KAT = [(re.compile(r"^(background(-color|-image)?)$"), "b"),
       (re.compile(r"^(border(-(top|right|bottom|left))?(-color)?|outline(-color)?|text-decoration-color|column-rule(-color)?)$"), "c"),
       (re.compile(r"^(color|fill|stroke|caret-color|-webkit-text-fill-color|accent-color)$"), "m"),
       (re.compile(r"^(box-shadow|text-shadow|filter)$"), "s")]
RANG = re.compile(r"#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)")
soni = 0
def almash(val, kat):
    def r(m):
        global soni
        t = m.group(0)
        if t.startswith("#"): c, a = rgb(t), None
        else:
            n = [x.strip() for x in t[t.index("(") + 1:-1].split(",")]
            c, a = tuple(int(x) for x in n[:3]), (n[3] if len(n) > 3 else None)
        if kat == "s":   # soyalar: iliq jigarrang → qora, yumshoqroq
            h, l, s_ = hls(c)
            if l < 0.4 and a is not None: soni += 1; return "rgba(0,0,0,%s)" % round(float(a) * 0.55, 3)
            if not iliqmi(c): return t
            y = kulrang(l)
        else:
            if not iliqmi(c): return t
            y = neytral(c, kat)
        soni += 1
        return ("#%02X%02X%02X" % y) if a is None else "rgba(%d,%d,%d,%s)" % (*y, a)
    return RANG.sub(r, val)
DEKL = re.compile(r"(?<=[{;\s])([a-z-]+)(\s*:\s*)([^;{}]+?)(?=\s*[;}])")
def dekl(m):
    prop, sep, val = m.groups()
    for rx, kat in KAT:
        if rx.match(prop): return prop + sep + almash(val, kat)
    return m.group(0)
i = s.index(":root {"); j = s.index("}", i) + 1
s = s[:j] + DEKL.sub(dekl, s[j:])
# Asosiy o'zgaruvchilar
ROOT = {"--fon": "#F5F5F7", "--qogoz": "#FFFFFF", "--qora": "#1D1D1F", "--kulrang": "#6E6E73", "--teri": "#A9512C",
        "--teri-toq": "#86391B", "--zaytun": "#2F6F4E", "--zaytun-och": "#E4F2EA", "--qizil-och": "#FBE9E1", "--chegara": "#E3E3E8"}
blok = s[i:j]
for k, v in ROOT.items(): blok = re.sub(r"(%s:\s*)#[0-9A-Fa-f]+" % re.escape(k), r"\g<1>" + v, blok)
s = s[:i] + blok + s[j:]
open(p, "w", encoding="utf8").write(s.rstrip() + "\n")
print("almashtirilgan ranglar:", soni)
