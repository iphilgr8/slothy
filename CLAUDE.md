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
- Veröffentlichung: GitHub-Repo, automatisch deployt über Cloudflare Workers (HTTPS nötig für PWA)
- Mobile-first, Zielgerät Android mit Chrome, Hochformat
- Oberfläche auf Deutsch

## Funktionen Version 1

### 1. Übungsbibliothek
- ca. 30 vorgefertigte Bodyweight-Übungen für die Haltung: Rücken- und Core-Kräftigung,
  Mobilisation, Dehnen
- je Übung: Name, Kategorie, Art (Dauer in Sekunden ODER Wiederholungen), kurze Anleitung (2–3 Sätze), Bild: Figuren-Icon, eigenes Foto (Galerie/Kamera) oder keins
- Löschen per Wischen nach links oder in der Detail-Ansicht, jeweils mit „Rückgängig“
- Icons als SVG in einem einheitlichen, verspielten Stil
- eigene Übungen hinzufügen, bearbeiten, löschen

### 2. Trainingspläne
- eigene Trainings aus Übungen zusammenstellen und Reihenfolge ändern
- Übungen sind zeitbasiert (z. B. 45 s Plank) oder nach Wiederholungen (Trainingsmodus: „Fertig“-Button statt Countdown)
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
- 5 Illustrationen (Level 1–5) als SVG, fertig in `src/assets/slothy/slothy-level-N.svg`
  - Level 1: Handy-Buckel · 2: Verspannt · 3: Wird wach · 4: Fit · 5: Superstar
- Level steigt durch Training und sinkt langsam bei mehreren Tagen Pause
- Startwerte (später anpassbar): Fitnesspunkte 0–100, abgeschlossenes Training +8,
  ab dem 2. Tag ohne Training −5 pro Tag, Level = min(5, Punkte / 20 abgerundet + 1)
- Farben der Bilder (für einheitliche Icons): Braun #A47E5C, Dunkelbraun #5B4130,
  Creme #F4E6D0, Grün #2F6B4F, Koralle #F06A4A, Gelb #F2B544, Blau #6E8FB8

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
- `npm run icons` – PNG-App-Icons aus `public/icon.svg` neu erzeugen (nach Änderung am Icon)
- `npm run qr` – QR-Code der Handy-Adresse (im Terminal + `qr.png`), nach jedem Start zeigen
- GitHub: https://github.com/iphilgr8/slothy (Branch `main`), nach jedem fertigen Schritt committen und pushen
- Online (Cloudflare Workers, baut automatisch bei jedem Merge in `main`): https://slothy.slothy.workers.dev
- Versionsnummer: `APP_VERSION` in `src/version.ts` bei JEDER Veröffentlichung in `main` um 1 erhöhen und dem Nutzer nennen („Version 16 ist online“); sichtbar auf `/fortschritt` unter Einstellungen
- Code liegt in `src/`: Seiten in `src/pages/`, Bausteine in `src/components/`, Farben/Schrift in `src/index.css`
- Daten: Typen + mitgelieferte Übungen in `src/data/`, lokaler Speicher (zustand + persist/localStorage) in `src/store/`; IDs mitgelieferter Übungen nie ändern
- Übungs-Icons: Figuren-Posen in `src/components/ExerciseIcon.tsx` (64×64, Slothy-Farben)
- Design-System: UI-Bausteine in `src/components/ui/` (Button, Card, Chip, Stepper …), UI-Icons in `src/components/icons.tsx`, Testseite unter `/design` – neue Oberflächen immer aus diesen Bausteinen bauen

## Zusammenarbeit
- Selbstständig arbeiten, nur das Wichtigste fragen; Entscheidungen kurz in der Zusammenfassung nennen
- Ich bin Einsteiger: wenn ich etwas tun muss, knapp aber genau sagen was (welches Fenster, welcher Befehl, was anklicken)
- Von dir aus Hinweise geben, wie ich dir die Arbeit leichter machen kann
- Ich teste meist am Handy: nach jedem Schritt sagen, wie ich es ansehen kann (lokal: QR-Code, online: Cloudflare-Link)

## Aktueller Stand (zuletzt aktualisiert: 14.12.2026, Version 16)
Am Ende jeder Sitzung hier festhalten, was fertig ist und was als Nächstes kommt.

**Fertig**
- Projektgerüst, Design-System (`/design`), PWA, Deploy auf Cloudflare Workers (07.12.2026 von Netlify umgezogen, Netlify war nur Demo und ist gelöscht)
- Slothy-Maskottchen Level 1–5 als SVG
- 1. Übungsbibliothek: 43 Übungen mit Icons (davon 11 Pilates aus einem YouTube-Video, Training `w-pilates`, wird per Store-Migration v2 bei bestehenden Nutzern ergänzt), Suche, Filter, eigene Übungen (Dauer oder Wiederholungen, eigenes Foto), Wischen zum Löschen mit Rückgängig
- 2. Trainingspläne: Liste mit 3 Startplänen (`src/data/workouts.ts`, Store `src/store/workouts.ts`), Editor unter `/trainings/:id` bzw. `/trainings/neu` (Name, Pause, Runden, Reihenfolge per Drag & Drop am Griff mit dnd-kit, Dauer/Wdh. je Übung, Übungen per Mehrfachauswahl hinzufügen), Wischen zum Löschen
- 3. Trainingsmodus `/training/:id` (`src/pages/TrainingPage.tsx`, ohne Navigation): 5 s Bereit machen, Countdown-Ring, Pausen-Timer, Vorschau, Pause/Weiter/Überspringen, Wdh.-Übungen mit „Fertig“, Töne per Web Audio (`src/lib/sound.ts`) + Vibration, Wake Lock (`src/hooks/useWakeLock.ts`), Beenden mit Rückfrage, Erfolgs-Screen mit Slothy, Konfetti und Level-Fortschritt
- Erledigte Trainings werden gespeichert (`src/store/history.ts`); Punkte-/Level-Berechnung nach den Regeln oben in `src/lib/level.ts`
- Animationen (Bibliothek `motion`, Federn in `src/lib/motion.ts`): Seitenwechsel, gleitende Navigations-Pille, Bottom Sheets zum Wegwischen nach unten, Listen mit Einblenden/Nachrücken (`components/ui/AnimatedList.tsx`), federnde Buttons (CSS-Utility `press`/`press-soft`), wegwischbare Toasts
- Feinschliff: runder Plus-Button (`components/ui/Fab.tsx`) statt Text-Button, Filterleiste ohne Scrollbalken (`no-scrollbar`), Icons Dauer (Uhr) / Wiederholungen (Kreispfeile) im gleichen Stil und größer

- 4. Fortschritt `/fortschritt`: Kacheln (Serie, beste Serie, Trainings, Minuten), Monatskalender mit Trainingstagen (blättern), Verlauf der letzten 20 Trainings, Eintrag wegwischen mit Rückgängig
- 5./6. Startseite `/`: Tageszeit-Gruß, Serien-Anzeige, Slothy im aktuellen Level mit Sprechblase (Kommentare je nach Stand in `src/lib/stats.ts`, beim Antippen hüpft er und sagt etwas anderes), Level-Karte (`components/LevelCard.tsx`), Vorschlag zum Starten (zuletzt gemachtes Training)
- Version 1 ist damit komplett. Die Design-Testseite `/design` ist nur noch per Adresse erreichbar.

- Daten sichern/laden auf `/fortschritt` (`src/lib/backup.ts`, `components/BackupCard.tsx`): JSON-Datei mit Übungen, Trainings und Verlauf; Laden ersetzt alles nach Rückfrage

- Training aus Video (`components/workouts/ImportSheet.tsx`, Button „Aus Video-Liste anlegen“ auf `/trainings`): a) Video-Link + eigener Gemini-Schlüssel des Nutzers (`src/lib/gemini.ts`, Schlüssel nur lokal in `src/store/settings.ts`, nicht im Backup), b) ohne KI: Kapitel/Liste einfügen (`src/lib/importList.ts`, erkennt Zeitstempel, „45 s“, „12x“, Pausen, Runden, ordnet vorhandenen Übungen zu inkl. englischer Namen). PWA-Teilen-Ziel: aus der YouTube-App „Teilen → Slothy“ öffnet den Import
- Video-Ausschnitte je Übung: `Exercise.video` {id, start, end} (YouTube, nur Verweis), abspielbar per `components/exercises/VideoClip.tsx` (youtube-nocookie, lädt erst beim Antippen) in Übungs-Detail, Training-Editor und Übungsauswahl. KI-Import setzt start/end automatisch. Echte Standbilder aus dem Video gehen nicht (bräuchte Server + Video-Download)
- Lesbarkeit: Übungsnamen werden nicht mehr abgeschnitten; im Training-Editor Namen antippen = Anleitung + Video aufklappen, in der Übungsauswahl (i)-Knopf; im Trainingsmodus Anleitung antippen = ganzer Text
- Trainingsziel (`src/store/goal.ts`, `src/lib/goal.ts`, `components/goal/`): auf der Startseite ein Training als Ziel wählen, dazu Wochentage + Uhrzeit; Karte „Mein Ziel“ mit Wochenfortschritt und Start-Knopf, Slothy kommentiert das Ziel. Erinnerung ohne Server: Benachrichtigung über den Service Worker (`public/reminder-sw.js`, per Periodic Background Sync – Zeitpunkt bestimmt Android, nur installierte App) und Link „In Google Kalender eintragen“ (wiederkehrender Termin, minutengenau). Ziel ist in der Sicherung enthalten.

- Version 15 (Verbesserungen V1–V9): Übung neu starten (Knopf links neben Pause), Links/Rechts-Übungen (`Exercise.sides`, Dauer/Wdh. je Seite, im Training links → 5 s Seitenwechsel → rechts, `src/lib/session.ts`), Slothy als eingebettetes SVG mit einzeln animierten Teilen (Klassen `sl-head`, `sl-eyes`, `sl-arm-l/-r`, `sl-body`, `sl-happy`/`sl-sad`/`sl-stress` in den SVGs, Bewegungen in `index.css`; `mood` normal/happy/cheer), Jubel nach jeder Übung und auf dem Erfolgs-Screen (immer fröhlich, auch Level 1), Plus-Button per Portal (hüpfte beim Seitenwechsel), Sprachansage (`src/lib/speech.ts`, an/aus im Training und in den Einstellungen), Pause +10 s und Vorschau der nächsten Übung, Vibration in den letzten 3 s, Dunkelmodus Hell/Auto/Dunkel (`src/lib/theme.ts`, Farben unter `html.dark` in `index.css`; Flächen heißen `bg-card` statt `bg-white`)

**Als Nächstes**
- danach Feedback vom Handy einarbeiten; später Version 2 (Push-Erinnerungen)

**Offen**
- Ideen: Level-Up-Konfetti auch auf der Startseite, Erinnerung per lokaler Benachrichtigung
- Testen am PC: `npm run build`, dann `npx vite preview`; Klicktests mit playwright-core + Edge (nicht im Projekt installiert)
