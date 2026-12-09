# Käferjagd

Eigenständiges Labyrinth-Arcadespiel in einer einzigen HTML-Datei (Canvas 2D, Vanilla JavaScript,
ohne Bibliotheken und ohne Build-Schritt). Zum Starten `index.html` im Browser öffnen
(funktioniert auch direkt per `file://`).

Mampfi frisst sich durch ein eigenes Labyrinth, vier Käfer jagen ihn. Die Käfer-KI arbeitet nach dem
genretypischen Zielkachel-Prinzip mit Scatter-, Chase-, Frightened- und Eaten-Modus.

## Steuerung

| Aktion | Tasten |
|---|---|
| Bewegen | Pfeiltasten · WASD · Wischen (Touch) |
| Start | Enter · Leertaste · Tippen/Klick |
| Pause | P · Esc |
| Ton an/aus | M |

## Die Käfer

| Käfer | Rolle | Zielkachel im Chase-Modus | Scatter-Ecke |
|---|---|---|---|
| Rasko (rot) | Jäger | Mampfis aktuelle Kachel | oben rechts |
| Pina (pink) | Lauerer | 4 Kacheln vor Mampfi in Blickrichtung | oben links |
| Tiko (türkis) | Taktiker | P = 2 Kacheln vor Mampfi; Ziel = P + (P − Rasko) | unten rechts |
| Olli (orange) | Zauderer | > 8 Kacheln entfernt: Mampfi, sonst eigene Ecke | unten links |

Regeln für alle: An jeder Kachelmitte wählt ein Käfer die Richtung, deren nächste Kachel die kleinste
Luftlinie zum Ziel hat. Er dreht nie um 180°, außer beim Moduswechsel. Verängstigte Käfer wählen
zufällig. Gefressene Käfer laufen als Augen zum Nest zurück und starten neu.

## Mechaniken

- Scatter/Chase-Zeitplan je Level, pausiert während der Verängstigung
- Kraftbeere: Käfer werden blau, Kombo 200 / 400 / 800 / 1.600 Punkte, blinken vor Ablauf
- Freilassung aus dem Nest über einen Samen-Zähler, plus Leerlauf-Timer
- „Eile“-Modus: Rasko wird schneller, wenn nur noch wenige Samen übrig sind
- Tunnel links/rechts (Käfer laufen dort langsamer)
- Bonusfrüchte nach 70 und 170 Samen, Extraleben bei 10.000 Punkten
- Levelsystem mit steigendem Tempo und kürzerer Verängstigung
- Highscore im `localStorage`, Sound per Web Audio API (synthetisch)

## Code-Aufbau (`index.html`)

| Abschnitt | Inhalt |
|---|---|
| 1 | Konstanten, Tile-Map des Labyrinths |
| 2–3 | Hilfsfunktionen, Audio |
| 4 | Gemeinsame Rasterbewegung (Einrasten in Kachelmitten, Tunnel) |
| 5 | Mampfi (Spieler) |
| 6 | Käfer und KI (`chaseTarget`, `chooseDirection`) |
| 7 | Game: Zustandsautomat, Level-Parameter, Punkte, Kollisionen |
| 8–9 | Darstellung, Eingabe, Game-Loop mit festem 60-Hz-Zeitschritt |
