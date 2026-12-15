# Bir martalik: interfeys matnlari boshidagi bezak emojilarni olib tashlaydi ("🏆 Eng zo'rlari" → "Eng zo'rlari").
# Tarjima kalitlari va qiymatlari ham bir xil tozalanadi (js/tarjima.js), shuning uchun t() moslik saqlanadi.
# Tipografik belgilar (✓ ✗ ★ ♥ → va h.k.) tegilmaydi. Ishlatish: python3 asboblar/emojisiz.py js/*.js
import re, sys
E = r"(?:[\U0001F300-\U0001FAFF☀-⛿✀-➿⭐⬆↔-↪⏩-⏺⌚⌛](?:️|‍[\U0001F300-\U0001FAFF☀-➿])*️?)"
QOLSIN = set("✓✗✕★♥♡❝❞✎→←↗☰✦⚑✔↪↕")
BOSH = re.compile(r"""(["'`])(""" + E + r""")[  ]+""")
jami = 0
for f in sys.argv[1:]:
    if f.endswith("belgilar.js"): continue
    s = open(f, encoding="utf8").read()
    n = [0]
    def r(m):
        if m.group(2)[0] in QOLSIN: return m.group(0)
        n[0] += 1; return m.group(1)
    s2 = BOSH.sub(r, s)
    if n[0]: open(f, "w", encoding="utf8").write(s2); print(f, n[0]); jami += n[0]
print("jami:", jami)
