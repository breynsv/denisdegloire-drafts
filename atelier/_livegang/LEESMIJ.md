## Summary
Bestanden voor de livegang van www.denisdegloire.be. Ze doen niets zolang de site een ontwerp op github.io is.

## Bij de livegang
1. Zet `robots.txt`, `sitemap.xml` en `llms.txt` uit deze map in de root van de live site (de robots.txt van de drafts blokkeert alles en moet zo blijven).
2. Haal in `atelier/index.html` de regel `<meta name="robots" content="noindex,nofollow">` weg en draai `python3 atelier/_i18n/build.py`, zodat FR en EN mee veranderen.
3. Controleer dat de paden kloppen: canonical, hreflang, og:image en JSON-LD wijzen naar `https://www.denisdegloire.be/`, `/fr/` en `/en/`, en naar `/assets/elian/hero-atelier-2400.jpg`. Staat de site anders opgebouwd, pas dan `SITE` en `LANGS` in `atelier/_i18n/build.py` aan.
4. 301-redirects van de oude Wix-URL's (zie de audit, `strategie/STRATEGIE.md`).
5. Search Console: domein toevoegen, sitemap indienen, hreflang-rapport nakijken. Rich Results Test op de drie talen.

## Nog te doen voor SEO/GEO (inhoud, niet techniek)
- Prijs-FAQ in gewone tekst ("Wat kost een schilderij?"), vraagt prijsklassen van Denis.
- Wikidata-item en een Wikipedia-pagina; daarna toevoegen aan `sameAs` in `build.py`.
- Vermeldingen op Visit Waregem, uitinvlaanderen.be, artsite.be.

## Favicon
`favicon.ico` uit deze map ook in de root van de live site zetten (browsers vragen /favicon.ico op).
