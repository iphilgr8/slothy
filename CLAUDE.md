# Slothy – Projektbeschreibung

## Idee
Slothy ist eine verspielte Web-App (PWA) für Haltungs- und Heimtraining am Android-Handy.
Ein Faultier-Maskottchen zeigt mit Level 0–10, wie fleißig man trainiert: von krumm und
verspannt bis aufrecht und topfit.

## Nutzer
- Ich und ein paar Freunde, jeder am eigenen Handy
- Keine Konten, kein Server: alle Daten bleiben lokal im Browser des jeweiligen Handys

## Technik
- Vite + React + TypeScript
- vite-plugin-pwa (auf dem Home-Bildschirm installierbar, offline nutzbar)
- Daten: lokal im Browser (z. B. Zustand mit persist-Middleware oder IndexedDB)
- Styling: Tailwind CSS
- Veröffentlichung: GitHub-Repo, automatisch deployt über Netlify oder Vercel (HTTPS nötig für PWA)
- Mobile-first, Zielgerät Android mit Chrome, Hochformat
- Oberfläche auf Deutsch

## Funktionen Version 1

### 1. Übungsbibliothek
- ca. 30 vorgefertigte Bodyweight-Übungen für die Haltung: Rücken- und Core-Kräftigung,
  Mobilisation, Dehnen
- je Übung: Name, Kategorie, Standarddauer in Sekunden, kurze Anleitung (2–3 Sätze), Icon
- Icons als SVG in einem einheitlichen, verspielten Stil
- eigene Übungen hinzufügen, bearbeiten, löschen

### 2. Trainingspläne
- eigene Trainings aus Übungen zusammenstellen und Reihenfolge ändern
- jede Übung ist zeitbasiert (z. B. 45 s Plank, 90 s Dehnen)
- Pause zwischen den Übungen einstellbar
- Zirkel: Anzahl der Runden einstellbar

### 3. Trainingsmodus
- großer Countdown-Timer mit Icon und Name der aktuellen Übung
- Vorschau auf die nächste Übung, eigener Pausen-Timer
- Buttons: Pause / Weiter / Überspringen
- Ton und Vibration beim Wechsel
- Bildschirm bleibt an (Screen Wake Lock API)
- am Ende ein kleiner Erfolgs-Screen mit Slothy

### 4. Fortschritt
- Streak: Tage in Folge mit Training
- Kalender mit erledigten Trainings
- Verlauf der letzten Trainings

### 5. Maskottchen Slothy
- 11 Illustrationen (Level 0–10) als SVG im selben Stil wie die Icons
  - Level 0: krummer Rücken, Schmerzen, grummelig
  - Level 5: schon aufrechter, motiviert
  - Level 10: kerzengerade, fit, strahlend
- Level steigt durch Training und sinkt langsam bei mehreren Tagen Pause
- Startwerte (später anpassbar): Fitnesspunkte 0–100, abgeschlossenes Training +8,
  ab dem 2. Tag ohne Training −5 pro Tag, Level = Punkte / 10

### 6. Erinnerung beim Öffnen
- Slothy kommentiert den Stand, z. B. „Du warst 2 Tage weg – mein Rücken!“
  oder „3 Tage am Stück, ich fühl mich schon größer!“

## Design
- modern, clean und verspielt
- weiche, abgerundete Formen, viel Weißraum
- Farbwelt: Waldgrün, Creme, warmes Braun, ein fröhlicher Akzent
- freundliche, runde Schrift
- kleine Animationen (Slothy bewegt sich, Konfetti bei Level-Up)
- Icons, Maskottchen und Oberfläche wirken wie aus einem Guss

## Später (Version 2)
- echte Push-Nachrichten als Trainings- und Haltungs-Erinnerung (Web Push mit kleinem Server)

## Arbeitsweise
- Schritt für Schritt bauen, nach jedem Schritt im Browser testbar
- Befehle und Änderungen kurz und verständlich erklären
- Vor größeren Änderungen kurz den Plan zeigen

## Entwicklung
- `npm run dev` – Entwicklungsserver, auch im WLAN erreichbar (für Tests am Handy)
- `npm run build` – Typprüfung + fertige Version in `dist/`
- Code liegt in `src/`: Seiten in `src/pages/`, Bausteine in `src/components/`, Farben/Schrift in `src/index.css`
