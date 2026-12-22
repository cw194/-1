# +1 Beauty by Caro Daur

Die zweisprachige Boutique und das deutschsprachige Markenbuch sind eine öffentliche Designvorschau. Die Kampagnenmotive und Produktbilder sind KI-Entwürfe. Originalporträts sind im Projekt nicht enthalten. Die Preise und Rezepturen sind Vorschläge. Der Shop verarbeitet keine Käufe, Zahlungen oder Versandaufträge.

## Drop 01 · Beauty on the run.

- The Match kostet 55 €. Ein Creme-Blush und ein getönter Peptid-Lippenbalsam bilden zusammen ein Duo. Drei Blushtöne und vier Lippenfarben ergeben zwölf Kombinationen. Links zu früheren Einzelartikeln öffnen das Duo.
- Lip Pen für 22 € gibt es in drei Konturtönen. Wake Me Up Cream für 42 € kommt im kompakten 30-ml-Pumpspender mit klarer Schutzkappe. Soft Bronze für 36 € gibt es in vier Farbtiefen von Light bis Deep.
- Fold Duo, Fold Pen, Fold Cream und Fold Compact gibt es in Ice, Bordeaux und Ink. Fold Compact bietet zusätzlich Butter. Tint Pocket und Cuff sind alternative Hüllen für The Match.
- The Claw besteht aus zwei gekreuzten Acetatbändern mit einer abnehmbaren Lederschlaufe für den Taschenhenkel. Die Pocket Brush beinhaltet eine bündige Kappe und einen Metall-Sleeve ohne Anhängerring. Dazu kommen The Clip und die passende Lederschlaufe The Loop. The Clip wird ausschließlich separat angeboten.
- The Fold Set kostet 99 €, The Bronze Set 55 € und The Lip Set 69 €. The Full Set enthält alle vier Kosmetikprodukte für 139 €. The Wardrobe für 319 € ergänzt sie um vier Fold-Hüllen in einer gemeinsamen Farbe und die Pocket Brush. Die Einzelpreise ergeben zusammen 365 €.
- `/#accessories`, `/#sets` und `/konzept#accessoires` führen zur jeweiligen Auswahl. Beispiele für direkte Produktlinks sind `/?product=wardrobe&finish=Ink`, `/?product=tint&finish=Havana` und `/?product=claw&finish=Havana`.

## +1 Sport

Der Produktfilm „The Match Point“ lässt sich über den Einstieg, [Sport](https://plus-one-boutique.onrender.com/#sport) und [das Markenbuch](https://plus-one-boutique.onrender.com/konzept#sport) starten. Die 24 Sekunden lange MP4-Datei mit H.264 und AAC liegt unter `public/assets/match-point.mp4`. Der Server unterstützt einzelne Byte-Bereiche für die Videowiedergabe. Die vier zusätzlichen KI-Motive verteilen sich auf die Sportserie und die Abendkampagne. Das Sport-Trio ist ein Kampagnenentwurf und gehört nicht zu den bestellbaren Sets.

## Lokal starten

Node.js 22 oder 24 genügt. Die Anwendung benötigt keine zusätzlichen Pakete.

```sh
npm test
npm start
```

Der Dienst lauscht auf `0.0.0.0` und dem von der Umgebung gesetzten `PORT`. Lokal ist der Standardport 10000.

- Die Boutique öffnet unter [localhost:10000](http://localhost:10000/).
- Das Markenbuch steht unter [/konzept](http://localhost:10000/konzept).
- Ein geteilter Look öffnet direkt die Farbauswahl, etwa [Suede × Satin](http://localhost:10000/?product=match&cheek=Suede&lip=Satin).
- Die technische Prüfung erfolgt über [/healthz](http://localhost:10000/healthz).

## Render

Das Repository enthält eine `render.yaml` für einen Node-Webservice in Frankfurt im Free-Tarif. Für einen bereits angelegten Webservice die bestehende Git-Verbindung verwenden. Ein zusätzlicher Blueprint würde einen zweiten Dienst anlegen.

| Einstellung | Wert |
|---|---|
| Branch | main |
| Runtime | Node |
| Build | `node --check server.mjs` |
| Start | `npm start` |
| Health check | `/healthz` |
| Region | Frankfurt |

Für eine Neuinstallation [Render Web Service](https://dashboard.render.com/web/new) öffnen und das Repository auswählen. Render vergibt den Port. Ein kostenloser Dienst kann nach einer inaktiven Phase beim ersten Aufruf eine Startzeit benötigen.

## Inhalte

- `public/app.js` enthält Preise, Farben, Kampagnen und deutsche sowie englische Texte. Bei Preisänderungen auch die Set-Ersparnis, die Schaltflächen und das Markenbuch prüfen.
- `public/konzept.html` enthält Sortiment, CI, Kampagnenplan und die verlinkte Recherche.
- `public/assets/` enthält lokale Bilder und Schriften. Die Schriftlizenzen stehen in `licenses/`.
- Die Vorschau ist öffentlich abrufbar. Die Suchmaschinenanweisung noindex ist kein Zugriffsschutz. Keine internen Daten in öffentliche Dateien eintragen.

## Daten und optionale Gästeliste

Die Anwendung speichert die Farbauswahl in der Tasche und die gewählte Sprache lokal im Browser. Über den Bereich Datenschutz kann beides entfernt werden. Die Auswahl lässt sich als Textdatei herunterladen. Die E-Mail-Gästeliste ist standardmäßig ausgeschaltet. Es wird keine E-Mail verschickt.

Für eine spätere Aktivierung zuerst die tatsächlichen Betreiber-, Kontakt- und Datenschutzinformationen ergänzen und den Prozess für Einwilligung, Löschung und E-Mail-Versand festlegen. Ein kostenpflichtiger persistenter Datenträger oder eine andere dauerhafte Datenhaltung ist für echte Anmeldungen auf Render erforderlich. Ein einzelner Dienst mit einer Instanz und gemountetem Datenträger kann die integrierte Dateilösung verwenden.

1. Einen persistenten Datenträger unter `/var/data` einbinden.
2. `DATA_DIR=/var/data` und `WAITLIST_ENABLED=true` für den Service setzen.
3. Die erste Anmeldung je normalisierter E-Mail-Adresse wird unter `$DATA_DIR/waitlist/` als JSON abgelegt. Dateien enthalten die Adresse im Klartext und sind nur serverseitig verfügbar. Keine echten Anmeldungen, Schlüssel oder Sicherungen in Git speichern.
4. Über `GET /api/config` und eine eigene Testanmeldung die Konfiguration prüfen. `POST /api/waitlist` akzeptiert JSON mit `email`, `consent: true` und optional `items`. Kontaktaufnahme und Bezahlvorgänge sind separate Aufgaben.

[Webservices](https://render.com/docs/web-services) · [Kostenloser Tarif](https://render.com/docs/free) · [Datenträger](https://render.com/docs/disks)
