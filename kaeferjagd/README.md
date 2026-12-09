# Käferjagd

Eigenständiges Labyrinth-Arcadespiel in einer einzigen HTML-Datei (Canvas 2D, Vanilla JavaScript,
ohne Bibliotheken und ohne Build-Schritt). Zum Starten `index.html` im Browser öffnen
(funktioniert auch direkt per `file://`).

Mampfi frisst sich durch drei wechselnde Labyrinthe, vier Käfer jagen ihn. Die Käfer-KI arbeitet nach
dem genretypischen Zielkachel-Prinzip mit Scatter-, Chase-, Frightened- und Eaten-Modus.

## Steuerung

| Aktion | Eingabe |
|---|---|
| Bewegen | Pfeiltasten · WASD · Wischen · Steuerkreuz (Touch) |
| Start / Weiter | Enter · Leertaste · Tippen/Klick |
| Pause | P · Esc |
| Ton an/aus | M |
| KI-Ansicht | I oder F2 |
| Steuerkreuz an/aus | Schalter „PAD“ unten links (nur Touch) |

Nach 12 Sekunden auf dem Titelbild startet eine Demo, die der Autopilot spielt.

## Die Käfer

| Käfer | Rolle | Zielkachel im Chase-Modus | Scatter-Ecke |
|---|---|---|---|
| Rasko (rot) | Jäger | Mampfis aktuelle Kachel; wird schneller, wenn wenige Samen übrig sind | oben rechts |
| Pina (pink) | Lauerer | 4 Kacheln vor Mampfi in Blickrichtung | oben links |
| Tiko (türkis) | Taktiker | P = 2 Kacheln vor Mampfi; Ziel = P + (P − Rasko) | unten rechts |
| Olli (orange) | Zauderer | > 8 Kacheln entfernt: Mampfi, sonst eigene Ecke | unten links |

Jeder Käfer legt eine Kachel im Voraus fest, wo er an der nächsten Kreuzung abbiegt: die Richtung mit
der kleinsten Luftlinie zum Ziel, nie eine 180°-Wende (außer beim Moduswechsel). Die Augen zeigen
diese geplante Richtung. Verängstigte Käfer wählen zufällig, gefressene laufen als Augen ins Nest
zurück. Die KI-Ansicht (I) zeichnet Zielkacheln, Ziellinien, Tikos Drehpunkt, Ollis 8-Kachel-Radius,
die geplanten Abzweigungen sowie Modus und Timer ein.

## Mechaniken

- **Ecken abschneiden:** Querrichtungen werden bis 0,4 Kacheln vor oder nach einer Kreuzung angenommen
- **Fress-Stopp:** 1 Frame Halt je Samen, 3 Frames je Kraftbeere
- Scatter/Chase-Zeitplan je Level, pausiert während der Verängstigung
- Kraftbeere: Kombo 200 / 400 / 800 / 1.600 Punkte, Käfer blinken vor Ablauf
- Drei Labyrinthe (Mondgarten, Blütenhof, Moosgrotte, eines mit zwei Tunneln), Wechsel nach Level 2, 5 und 9
- Zwischenszenen nach Level 2, 5 und 9 (danach alle 4 Level)
- Bonusfrüchte nach 70 und 170 Samen, Extraleben bei 10.000 Punkten
- Partikel, Schatten, Sirene wird mit dem Fortschritt höher und schneller
- Highscore im `localStorage`, Vibration auf Mobilgeräten

## Balancing

`tools/balance.js` spielt mit dem Autopiloten komplette Partien und wertet pro Level aus.
Der Autopilot simuliert für jede mögliche Richtung 3 Sekunden voraus, mit Kopien der Käfer und
deren echter KI. Bei der Wegwahl entscheidet er leicht zufällig, damit nicht jede Partie identisch
abläuft. Stand nach dem Abgleich (30 Partien, je 3 Leben):

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Tode pro Versuch | 0,43 | 0,41 | 0,64 | 0,72 | 0,91 | 0,73 | 0,73 |

Der Autopilot erreicht im Median Level 5 bis 6. Ab Level 8 sind die Stichproben zu klein für Aussagen.
Ein Bot spielt anders als ein Mensch. Die Zahlen zeigen deshalb vor allem, dass die Schwierigkeit
gleichmäßig steigt, nicht wie schwer das Spiel für Menschen ist.

## Code-Aufbau

| Datei / Abschnitt | Inhalt |
|---|---|
| `index.html` 1–2 | Konstanten, Labyrinthe (Tile-Maps), Hilfsfunktionen |
| `index.html` 3 | Audio (Web Audio API, eigene Melodien) |
| `index.html` 4–5 | Rasterbewegung, Mampfi inkl. Ecken abschneiden |
| `index.html` 6 | Käfer und KI (`chaseTarget`, `decide`, `onCenter`) |
| `index.html` 7–8 | Autopilot (Demo/Balancing), Partikel |
| `index.html` 9 | Game: Zustandsautomat, Level-Parameter, Punkte, Kollisionen |
| `index.html` 10–11 | Darstellung, KI-Ansicht, Zwischenszenen, Eingabe, Game-Loop |
| `tools/balance.js` | Balancing-Statistik: `node kaeferjagd/tools/balance.js [Partien] [maxLevel]` |
| `tools/smoke-test.js` | Rauchtest: `node kaeferjagd/tools/smoke-test.js` |

Beide Skripte brauchen Playwright mit Chromium.
