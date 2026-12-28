#!/usr/bin/env python3
"""Bouwt de Franse en Engelse versie van atelier/ uit de Nederlandse bron.

Gebruik:  python3 atelier/_i18n/build.py
- atelier/index.html is de bron (NL). Het script zet daarin ook het SEO-blok en de taalkeuze.
- Het schrijft atelier/fr/index.html en atelier/en/index.html.
- Het stopt met een fout als er Nederlandse tekst zonder vertaling is (voeg die toe in vertalingen.py).

SEO: canonical, hreflang en JSON-LD wijzen naar het echte domein (SITE). Zolang de site een ontwerp
op github.io is, blijft noindex staan; bij de livegang: zie _livegang/LEESMIJ.md.
"""
import html, json, os, re, sys
sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
ATELIER = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from vertalingen import T, KEEP  # noqa: E402

SITE = "https://www.denisdegloire.be"
LANGS = {
    "nl": {"html": "nl-BE", "og": "nl_BE", "dir": "", "path": "/"},
    "fr": {"html": "fr-BE", "og": "fr_BE", "dir": "fr", "path": "/fr/"},
    "en": {"html": "en", "og": "en_GB", "dir": "en", "path": "/en/"},
}
IDX = {"fr": 0, "en": 1}

SEO = {
    "nl": {
        "title": "Denis De Gloire · abstract schilder in Waregem",
        "desc": "Abstract schilder Denis De Gloire: drippings en geometrische werken. Atelier en galerij in Waregem, open zaterdag en zondag 14–18 uur. Ook werken op maat.",
        "job": "Abstract schilder",
        "person": "Belgisch abstract schilder uit Waregem, bekend om zijn drippings in de traditie van Jackson Pollock en zijn geometrische icon grids. Zelfgeleerd; meer dan tweeduizend doeken verkocht, zonder galerie.",
        "gallery": "Atelier en galerij van abstract schilder Denis De Gloire in Waregem: drippings en geometrische werken, ook in opdracht.",
        "img_alt": "Denis De Gloire zittend in zijn atelier, omringd door doeken",
        "wa": "Hallo Denis, ik heb interesse in een werk op maat.",
    },
    "fr": {
        "title": "Denis De Gloire · peintre abstrait à Waregem",
        "desc": "Le peintre abstrait Denis De Gloire : drippings et œuvres géométriques. Atelier et galerie à Waregem (Belgique), ouverts le samedi et le dimanche de 14 h à 18 h. Œuvres sur mesure.",
        "job": "Peintre abstrait",
        "person": "Peintre abstrait belge de Waregem, connu pour ses drippings dans la lignée de Jackson Pollock et ses icon grids géométriques. Autodidacte ; plus de deux mille toiles vendues, sans galerie.",
        "gallery": "Atelier et galerie du peintre abstrait Denis De Gloire à Waregem : drippings et œuvres géométriques, aussi sur commande.",
        "img_alt": "Denis De Gloire assis dans son atelier, entouré de toiles",
        "wa": "Bonjour Denis, je suis intéressé(e) par une œuvre sur mesure.",
    },
    "en": {
        "title": "Denis De Gloire · abstract painter in Waregem, Belgium",
        "desc": "Abstract painter Denis De Gloire: drip paintings and geometric works. Studio and gallery in Waregem, Belgium, open Saturday and Sunday 2–6 pm. Commissions welcome.",
        "job": "Abstract painter",
        "person": "Belgian abstract painter from Waregem, known for his drip paintings in the tradition of Jackson Pollock and his geometric icon grids. Self-taught; more than two thousand canvases sold without a gallery.",
        "gallery": "Studio and gallery of abstract painter Denis De Gloire in Waregem, Belgium: drip paintings and geometric works, also on commission.",
        "img_alt": "Denis De Gloire seated in his studio, surrounded by canvases",
        "wa": "Hello Denis, I am interested in a commissioned work.",
    },
}
WORK_ALT = {  # patronen voor de beschrijving van elk werk
    "fr": [(r"^(.*), dripping schilderij van Denis De Gloire, (.*)$", r"\1, dripping de Denis De Gloire, \2"),
           (r"^(.*), geometrisch schilderij van Denis De Gloire, (.*)$", r"\1, œuvre géométrique de Denis De Gloire, \2"),
           (r"^(.*), schilderij van Denis De Gloire uit (\d{4}), (.*)$", r"\1, tableau de Denis De Gloire (\2), \3")],
    "en": [(r"^(.*), dripping schilderij van Denis De Gloire, (.*)$", r"\1, drip painting by Denis De Gloire, \2"),
           (r"^(.*), geometrisch schilderij van Denis De Gloire, (.*)$", r"\1, geometric painting by Denis De Gloire, \2"),
           (r"^(.*), schilderij van Denis De Gloire uit (\d{4}), (.*)$", r"\1, painting by Denis De Gloire, \2, \3")],
}
NUM = {  # "3 van 20", "44 werken"
    "fr": [(r"^(\d+) van (\d+)$", r"\1 sur \2"), (r"^(\d+) werken$", r"\1 œuvres")],
    "en": [(r"^(\d+) van (\d+)$", r"\1 of \2"), (r"^(\d+) werken$", r"\1 works")],
}
ATTRS = ("alt", "aria-label", "title", "content", "data-alt")
SIZE = re.compile(r"^\d+ × \d+ cm$")


def url(lang):
    return SITE + LANGS[lang]["path"]


def seo_block(lang):
    s = SEO[lang]
    img = SITE + "/assets/elian/hero-atelier-2400.jpg"
    alts = "".join(f'<link rel="alternate" hreflang="{LANGS[l]["html"]}" href="{url(l)}">' for l in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="{url("nl")}">'
    og_alt = "".join(f'<meta property="og:locale:alternate" content="{LANGS[l]["og"]}">' for l in LANGS if l != lang)
    graph = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "Denis De Gloire",
             "inLanguage": [LANGS[l]["html"] for l in LANGS], "publisher": {"@id": SITE + "/#person"}},
            {"@type": "WebPage", "@id": url(lang) + "#webpage", "url": url(lang), "name": s["title"],
             "description": s["desc"], "inLanguage": LANGS[lang]["html"], "isPartOf": {"@id": SITE + "/#website"},
             "about": {"@id": SITE + "/#person"}, "primaryImageOfPage": img},
            {"@type": "Person", "@id": SITE + "/#person", "name": "Denis De Gloire", "jobTitle": s["job"],
             "description": s["person"], "image": img, "url": url(lang), "nationality": "BE",
             "birthPlace": {"@type": "Place", "name": "Waregem"},
             "knowsAbout": ["Drip painting", "Abstract painting", "Geometric abstraction", "Jackson Pollock"],
             "workLocation": {"@id": SITE + "/#gallery"},
             "sameAs": ["https://www.instagram.com/denisdegloire/", "https://www.facebook.com/p/Denis-de-Gloire-1650999518/"]},
            {"@type": "ArtGallery", "@id": SITE + "/#gallery", "name": "Denis De Gloire Schilderijen",
             "description": s["gallery"], "url": url(lang), "image": img, "telephone": "+32495508927",
             "email": "colcon@skynet.be", "founder": {"@id": SITE + "/#person"},
             "address": {"@type": "PostalAddress", "streetAddress": "Stormestraat 120", "postalCode": "8790",
                         "addressLocality": "Waregem", "addressRegion": "West-Vlaanderen", "addressCountry": "BE"},
             "geo": {"@type": "GeoCoordinates", "latitude": 50.8855033, "longitude": 3.4273819},
             "hasMap": "https://www.google.com/maps?q=Stormestraat+120,+8790+Waregem",
             "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Saturday", "Sunday"],
                                            "opens": "14:00", "closes": "18:00"}],
             "sameAs": ["https://www.instagram.com/denisdegloire/", "https://www.facebook.com/p/Denis-de-Gloire-1650999518/"]},
        ],
    }
    ld = json.dumps(graph, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return ("<!-- seo:start (gemaakt door _i18n/build.py; niet met de hand aanpassen) -->"
            f'<meta name="description" content="{html.escape(s["desc"])}">'
            f'<link rel="canonical" href="{url(lang)}">{alts}'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="Denis De Gloire">'
            f'<meta property="og:title" content="{html.escape(s["title"])}"><meta property="og:description" content="{html.escape(s["desc"])}">'
            f'<meta property="og:url" content="{url(lang)}"><meta property="og:image" content="{img}">'
            f'<meta property="og:image:width" content="2400"><meta property="og:image:height" content="1600">'
            f'<meta property="og:image:alt" content="{html.escape(s["img_alt"])}">'
            f'<meta property="og:locale" content="{LANGS[lang]["og"]}">{og_alt}'
            f'<meta name="twitter:card" content="summary_large_image">'
            f'<script type="application/ld+json">{ld}</script>'
            "<!-- seo:end -->")


def lang_links(lang):
    """Taalkeuze: NL / FR / EN, de huidige taal gemarkeerd."""
    rel = {"nl": {"nl": "./", "fr": "fr/", "en": "en/"},
           "fr": {"nl": "../", "fr": "./", "en": "../en/"},
           "en": {"nl": "../", "fr": "../fr/", "en": "./"}}[lang]
    out = []
    for l in LANGS:
        cur = ' aria-current="page"' if l == lang else ""
        out.append(f'<a class="lang" href="{rel[l]}" hreflang="{LANGS[l]["html"]}" lang="{LANGS[l]["html"]}"{cur}>{l.upper()}</a>')
    return '<span class="nav-langs">' + "".join(out) + "</span>"


def put_seo_and_langs(s, lang):
    s = re.sub(r'<meta name="description" content="[^"]*">', "", s)
    s = re.sub(r"<!-- seo:start.*?<!-- seo:end -->", "", s, flags=re.S)
    s = re.sub(r"(<title>[^<]*</title>)", lambda m: m.group(1) + seo_block(lang), s, count=1)
    s = re.sub(r'<span class="nav-langs">.*?</span>', "", s)
    # in de pil-navigatie en in het uitklapmenu op gsm, telkens na "Contact"
    s = re.sub(r'(<nav class="nav-(?:pill|drop)"[^>]*>.*?)(</nav>)', lambda m: m.group(1) + lang_links(lang) + m.group(2), s, flags=re.S)
    s = re.sub(r'<span class="nav-cur"[^>]*>[^<]*</span>', "", s)
    s = s.replace("<summary>Menu</summary>", f'<summary>Menu<span class="nav-cur" aria-hidden="true">{lang.upper()}</span></summary>', 1)
    s = re.sub(r'<html lang="[^"]*"', f'<html lang="{LANGS[lang]["html"]}"', s, count=1)
    return s


def work_titles(s):
    return {html.unescape(t).strip() for t in re.findall(r'<span class="tt">([^<]*)</span>', s)}


def translate_str(t, lang, titles, missing):
    key = t.strip().replace("\u00a0", " ")
    if not key or not re.search(r"[A-Za-zÀ-ÿ]{2}", key):
        return t
    if key in T:
        new = T[key][IDX[lang]]
    elif key in KEEP or key in titles or SIZE.match(key):
        return t
    else:
        for pat, rep in WORK_ALT[lang] + NUM[lang]:
            if re.match(pat, key):
                new = re.sub(pat, rep, key)
                break
        else:
            missing.add(key)
            return t
    if lang == "fr":  # Franse typografie: harde spatie voor ; : ? ! » en na «, zodat die nooit alleen op een regel belanden
        new = re.sub(r" ([;:?!»])", "\u00a0\\1", new).replace("« ", "«\u00a0")
    new = re.sub(r"(\d) (h|pm|am)\b", "\\1\u00a0\\2", new)  # "14 h", "6 pm" nooit afbreken
    lead = t[: len(t) - len(t.lstrip())]
    trail = t[len(t.rstrip()):]
    return lead + new + trail


def translate(s, lang):
    titles = work_titles(s)
    missing = set()
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->|<div lang="en">.*?</div>)', s, flags=re.S)
    for i, p in enumerate(parts):
        if i % 2:  # script, style, commentaar en Engelstalige tekst (lang="en"): niet vertalen
            continue
        p = re.sub(r">([^<>]+)<", lambda m: ">" + html.escape(translate_str(html.unescape(m.group(1)), lang, titles, missing), quote=False) + "<", p)
        p = re.sub(r'\b(%s)="([^"]*)"' % "|".join(ATTRS),
                   lambda m: f'{m.group(1)}="{html.escape(translate_str(html.unescape(m.group(2)), lang, titles, missing))}"', p)
        parts[i] = p
    s = "".join(parts)
    wa_nl = "Hallo%20Denis%2C%20ik%20heb%20interesse%20in%20een%20werk%20op%20maat."
    from urllib.parse import quote
    s = s.replace(wa_nl, quote(SEO[lang]["wa"]))
    s = re.sub(r"assets/kaart-google-(desktop|mobiel)(@2x)?\.webp", lambda m: f"assets/kaart-google-{m.group(1)}-{lang}{m.group(2) or ''}.webp", s)  # kaartbeeld in de eigen taal
    return s, missing


def rebase(s):
    """Relatieve paden een map hoger (fr/, en/)."""
    def fix(v):
        if re.match(r"^(https?:|mailto:|tel:|#|/|data:|\.\./|\./)", v) or v == "":
            return v
        return "../" + v
    s = re.sub(r'\b(src|href|poster|data-big|data-glb|data-usdz)="([^"]*)"', lambda m: f'{m.group(1)}="{fix(m.group(2))}"', s)
    s = re.sub(r'\bsrcset="([^"]*)"', lambda m: 'srcset="' + ", ".join(
        " ".join([fix(x.strip().split(" ")[0])] + x.strip().split(" ")[1:]) for x in m.group(1).split(",")) + '"', s)
    return s


def check_nl_untranslated(src, lang, missing):
    if missing:
        print(f"[{lang}] {len(missing)} tekst(en) zonder vertaling; voeg ze toe in _i18n/vertalingen.py:")
        for m in sorted(missing):
            print("   ", m[:140])
        return False
    return True


def main():
    p = os.path.join(ATELIER, "index.html")
    src = open(p, encoding="utf-8").read()
    base = re.sub(r"<!-- seo:start.*?<!-- seo:end -->", "", src, flags=re.S)
    base = re.sub(r'<span class="nav-langs">.*?</span>', "", base)
    base = re.sub(r'<span class="nav-cur"[^>]*>[^<]*</span>', "", base)
    base = re.sub(r'<meta name="description" content="[^"]*">', "", base)
    nl = put_seo_and_langs(base, "nl")
    ok = True
    outs = {}
    for lang in ("fr", "en"):
        t, missing = translate(base, lang)
        ok = check_nl_untranslated(nl, lang, missing) and ok
        t = put_seo_and_langs(t, lang)
        outs[lang] = rebase(t)
    if not ok:
        sys.exit(1)
    if nl != src:
        open(p, "w", encoding="utf-8").write(nl)
    # Variant met de inkleurende hero (versie 7 december): zelfde pagina, andere cover. Alleen NL, voor de keuze van de klant.
    kleur_hero = open(os.path.join(HERE, "hero-kleur.html"), encoding="utf-8").read().split("-->", 1)[1].strip()
    kleur = re.sub(r'(<section class="hero[^>]*>)<div class="cover">.*?(<div class="hero-title">)', lambda m: m.group(1) + kleur_hero + m.group(2), nl, count=1, flags=re.S)
    assert kleur != nl, "hero niet gevonden voor kleur.html"
    open(os.path.join(ATELIER, "kleur.html"), "w", encoding="utf-8").write(kleur)
    for lang, t in outs.items():
        d = os.path.join(ATELIER, LANGS[lang]["dir"])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(t)
    unused = [k for k in T if k not in html.unescape(nl).replace("\u00a0", " ")]
    if unused:
        print(f"Let op: {len(unused)} vertaling(en) niet meer gebruikt op de pagina:")
        for k in unused:
            print("   ", k[:100])
    print("Klaar: atelier/fr/index.html, atelier/en/index.html en atelier/kleur.html")


if __name__ == "__main__":
    main()
