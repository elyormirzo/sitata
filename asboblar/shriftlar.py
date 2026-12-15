# Bir martalik: uslub.css da interfeys shriftini var(--sans) ga, iqtibos matnlarini var(--serif) ga o'tkazadi, UI dagi kursivni olib tashlaydi.
import re, sys
p = sys.argv[1]; s = open(p, encoding="utf8").read()
SERIF = {".karta blockquote", ".oyin-karta blockquote", ".iqtibos-karta blockquote", ".post-matn", ".oquvchi-matn", ".oquvchi-matn .fb2-sarlavha",
         ".panel-iqtibos", ".jang-iqtibos", ".xulosa-iqtibos", ".yashirin-iqtibos", ".kitobcha-gap", ".kartochka-javob p", ".jang-savol-katta",
         ".adabiyot-savol p", ".kartochka-savol", ".jonli-solishtir"}
def blok(m):
    sel, ich = m.group(1), m.group(2)
    nom = sel.strip().split("\n")[-1].strip()
    serif = nom in SERIF
    def f(mm):
        v = mm.group(2)
        if "Lora" in v or "Inter" in v:
            if not serif: v = re.sub(r"\bitalic\s+", "", v)
        v = v.replace("Lora, Georgia, serif", "var(--serif)" if serif else "var(--sans)")
        v = v.replace("Inter, system-ui, sans-serif", "var(--sans)")
        return mm.group(1) + v
    ich = re.sub(r"(font(?:-family)?\s*:\s*)([^;}]+)", f, ich)
    return sel + "{" + ich + "}"
s = re.sub(r"([^{}]+)\{([^{}]*)\}", blok, s)
open(p, "w", encoding="utf8").write(s)
print("qolgan Lora:", s.count("Lora"), " Inter:", s.count("Inter,"), " Playfair:", s.count("Playfair"))
