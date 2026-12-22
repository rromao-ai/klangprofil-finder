# Klangprofil Finder

Werkzeug für die Kopfhörer Beratung bei HiFi-Profis Darmstadt. Läuft komplett im Browser, Maße und eigene Musik werden nirgends hochgeladen.

* `index.html` und die Dateien daneben sind die fertige Seite (GitHub Pages).
* `quelle/` enthält den Code. Zum Bauen die Datendateien `sortiment.js`, `profile.json`, `koepfe.json`, `qrcode.js`, `opra.png` und die beiden SVG Bilder neben `build.py` legen und `python3 build.py <Zielordner>` starten.

## Daten und Lizenzen

* Klangprofile: [OPRA](https://github.com/opra-project/OPRA), CC BY-SA 4.0, gekürzt und umgerechnet. `profile.json` und `sortiment.js` stehen unter derselben Lizenz.
* Kopfmessungen: [HUTUBS](https://doi.org/10.14279/depositonce-8487), Fabian Brinkmann und andere, TU Berlin, CC BY 4.0, gekürzt, geglättet und links und rechts gemittelt.
* Schrift: Barlow, SIL Open Font License 1.1, siehe `schrift/LICENSE.txt`.
* QR Code: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), Kazuhiko Arase, MIT Lizenz.
