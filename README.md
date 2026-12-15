# +1 Beauty · Drop 01

Zweisprachige Boutique für The Match und Soft Bronze mit einem deutschsprachigen Markenbuch. Vier Kampagnenmotive orientieren sich an den freigegebenen Porträtvorlagen. Die Originalfotos sind nicht Teil des Projekts. Die Seite dient als öffentliche Designvorschau. Die Motive mit Caro Daur sind KI-generierte Kampagnenentwürfe. Die Packshots sind Konzeptbilder. Es gibt keinen Verkauf, keine Bezahlung und keinen Versand.

## Angebot

- The Match kostet 55 € und enthält immer Cheek Balm, Pocket Lip und Clip. Drei Wangenfarben und vier Lippenfarben ergeben zwölf frei kombinierbare Duos. Links zu früheren Einzelartikeln öffnen die Farbauswahl des Duos. Die Vorschau ignoriert alte Einzelsticks in der Tasche.
- Soft Bronze kostet 36 € und bietet vier Farbtiefen von Light bis Deep. Der Parameter `?product=bronze&shade=Tan` öffnet Tan direkt.
- Zum Duo passen Fold Duo, Cuff, Tint und The Loop. Für den Bronzer gibt es Fold Compact und Pocket Brush. Alle sechs Accessoires sind separat verfügbar.
- The Fold Set kombiniert Duo und Fold Duo für 99 €. The Bronze Set kombiniert Soft Bronze mit der Pocket Brush für 55 €.
- Die Links `/#accessories` und `/konzept#accessoires` führen zur jeweiligen Auswahl. Der Server akzeptiert für die optionale Gästeliste ausschließlich Angebote aus diesem Sortiment.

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
