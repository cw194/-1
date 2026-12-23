# +1 by Caro Daur

Die [Boutique](https://plus-one-boutique.onrender.com/) und das [Markenbuch](https://plus-one-boutique.onrender.com/konzept) sind eine öffentliche Designvorschau. Die Bilder sind KI-Entwürfe und 3D-Visualisierungen. Die Seite verarbeitet keine Bestellungen oder Zahlungen.

## Zwei Trios

| Set | Produkte | Sleeve | Film |
|---|---|---|---|
| [The Match Trio](https://plus-one-boutique.onrender.com/#match) | Cream Blush, Peptide Lip Serum, Sculpt Lip Pen | Bordeaux, Ice, Safari, Liquid Silver, Noir, After Hours | [46 s](https://plus-one-boutique.onrender.com/?film=match) |
| [The Match Point](https://plus-one-boutique.onrender.com/#sport) | Fresh Roll, Sleek Stick, Skin Scent | Aero, Rally, Glide, Club, Sorbet, Chrome | [24 s](https://plus-one-boutique.onrender.com/?film=sport) |

Jedes Set enthält drei magnetisch verbundene Produkte und einen Sleeve nach Wahl. Die [Verpackungsansichten](https://plus-one-boutique.onrender.com/#boxes) zeigen die Boxen mit Bordeaux und Club. Auf der Rückseite beider Trios rastet der schmale Pen an den beiden anderen Komponenten ein. Im Beauty-Film ist die Montage zu sehen. Der Sport-Film zeigt die sechs Sport-Varianten.

Die MP4-Dateien unter `public/assets/the-match.mp4` und `public/assets/match-point.mp4` enthalten H.264 in 720 × 1280 und AAC-Stereo. Die Boutique lädt das Video beim Öffnen des Players. Die Webseite unterstützt Byte-Bereiche für die Wiedergabe.

## Beauty On the Run

Der [KI-Kampagnenfilm](https://plus-one-boutique.onrender.com/?film=campaign) begleitet Caro in 34 Sekunden vom Gym ins Café und weiter in den Club. Das Poster und die vier Standbilder stammen aus dem Film. Die Webfassung hat 720 × 1280 Pixel, H.264 und AAC-Stereoton. Der Hochformatfilm startet über die Kopfzeile oder das Poster im [Kampagnenbereich](https://plus-one-boutique.onrender.com/#campaign). Der direkte Link öffnet den Player pausiert.

Film und Poster liegen unter `public/assets/run-to-club.mp4` und `public/assets/run-to-club.webp`. Der [MP4-Download](https://plus-one-boutique.onrender.com/assets/run-to-club.mp4?download=1) verwendet den Parameter `?download=1`. Damit liefert der Server die Datei als Anhang aus.

Unter dem Poster stehen zwei KI-generierte Kurzfilme mit je sieben Sekunden. Die Direktlinks öffnen den gleichen Player wie der Kampagnenfilm.

- [Sport · The Match Point](https://plus-one-boutique.onrender.com/?film=club) mit dem Sleeve Club. Die Dateien heißen `club-sport.mp4` und `club-sport.webp`.
- [Beauty · The Match Trio](https://plus-one-boutique.onrender.com/?film=bordeaux) mit dem Sleeve Bordeaux. Die Dateien heißen `club-beauty.mp4` und `club-beauty.webp`.

## Lokal starten

Node.js 22 oder 24 genügt. Die Anwendung benötigt keine zusätzlichen Pakete.

```sh
npm test
npm start
```

Der Dienst lauscht auf `0.0.0.0` und dem von der Umgebung gesetzten `PORT`. Lokal ist der Standardport 10000.

- [Boutique](http://localhost:10000/) und [Markenbuch](http://localhost:10000/konzept)
- Auswahl teilen über [Beauty in Liquid Silver](http://localhost:10000/?product=match&finish=Liquid%20Silver) oder [Sport in Club](http://localhost:10000/?product=sport&finish=Club)
- Die technische Prüfung erfolgt über [/healthz](http://localhost:10000/healthz).

## Render

Der bestehende Node-Webservice `plus-one-boutique` in Frankfurt wird aus `main` veröffentlicht. `render.yaml` dokumentiert die Konfiguration. Die Git-Verbindung des Service nutzen, um eine doppelte Installation zu vermeiden.

| Einstellung | Wert |
|---|---|
| Build | `node --check server.mjs` |
| Start | `npm start` |
| Health check | `/healthz` |

## Inhalte und Auswahl

- `public/app.js` enthält beide Sets, Beschreibungen, Varianten, Filmzuordnung und deutsche und englische Texte. Änderungen an Varianten erfordern dieselben Bezeichnungen in `server.mjs`, Tests und Markenbuch.
- `public/konzept.html` zeigt das deutschsprachige Markenbuch mit Verpackungen, Kampagnenplan und verlinkter Recherche.
- `public/assets/` enthält lokale Bilder, Filme und Schriften. Die Schriftlizenzen stehen in `licenses/`. Die Vorschau ist öffentlich. `noindex` ist kein Zugriffsschutz.
- Browser speichern die Tasche unter `plusone-trios-v1` und die Sprache unter `plusone-language`. Alte Einzelartikel werden nicht übernommen. Die Datenschutzfunktion löscht auch den früheren Schlüssel `plusone-bag`. Die Auswahl lässt sich als Textdatei herunterladen.

## Optionale Gästeliste

Die Gästeliste ist standardmäßig deaktiviert. Die Anwendung verschickt keine E-Mail. Vor einer Aktivierung die realen Betreiber-, Kontakt- und Datenschutzinformationen ergänzen und den Prozess für Einwilligung, Löschung und E-Mail-Versand festlegen.

1. Für einen Dienst mit einer Instanz einen persistenten Datenträger außerhalb des öffentlichen Ordners einbinden, beispielsweise unter `/var/data`.
2. `DATA_DIR=/var/data` und `WAITLIST_ENABLED=true` setzen.
3. Über `GET /api/config` und eine Testanmeldung prüfen. `POST /api/waitlist` akzeptiert JSON mit `email`, `consent: true` und optional `items`. Eine Auswahl enthält pro Eintrag genau `id`, `finish` und `quantity` von 1 bis 99.
4. Die erste Anmeldung je normalisierter E-Mail-Adresse liegt unter `$DATA_DIR/waitlist/` im JSON-Format. Die Dateien enthalten die Adresse im Klartext und sind nur serverseitig verfügbar. Keine echten Anmeldungen, Schlüssel oder Sicherungen in Git speichern.
