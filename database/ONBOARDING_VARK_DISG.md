# 🧙‍♂️ Der "Sprechende Hut": VARK & DISG Analyse

Um den Nutzer perfekt einzustellen, nutzen wir 12 Fragen (6 für Lerntyp, 6 für Persönlichkeit).

## Teil 1: Wie lernst du? (VARK)
*Ziel: Content-Format anpassen.*

**1. Du hast ein neues technisches Gerät. Was machst du?**
- [V] Ich schaue mir die Bilder/Skizzen in der Anleitung an.
- [R] Ich lese die detaillierte Beschreibung.
- [K] Ich drücke alle Knöpfe und probiere es aus.
- [A] Ich frage jemanden, wie es funktioniert.

**2. Du willst einem Kollegen den Weg zum Kunden erklären...**
- [V] Du zeichnest eine Skizze.
- [R] Du schreibst die Adressen und Abbiegungen auf.
- [K] Du gehst es mit ihm gedanklich durch ("Da wo wir immer essen...").
- [A] Du erzählst es ihm einfach.

... (4 weitere Fragen)

## Teil 2: Wie tickst du? (DISG)
*Ziel: Trainings-Stil anpassen (z.B. Wettbewerb vs. Sicherheit).*

**7. Was nervt dich im Meeting am meisten?**
- [D] Wenn wir Zeit verschwenden und nicht zum Punkt kommen.
- [I] Wenn die Stimmung schlecht ist und keiner lacht.
- [S] Wenn es Streit gibt und wir uns nicht einigen.
- [G] Wenn Entscheidungen ohne Fakten getroffen werden.

**8. Dein perfekter Verkaufstag...**
- [D] Ich habe 3 Abschlüsse gemacht und den Rekord gebrochen.
- [I] Ich hatte super Gespräche und habe das Netzwerk erweitert.
- [S] Ich konnte einem schwierigen Kunden wirklich helfen.
- [G] Ich habe meine Pipeline sauber geplant und alle Aufgaben erledigt.

... (4 weitere Fragen)

## 📊 Auswertung & Speicherung
Das System berechnet:
1.  **Dominanter Lerntyp:** z.B. "Visuell" -> App zeit ab jetzt Diagramme.
2.  **Dominanter DISG-Typ:** z.B. "Rot (D)" -> App nutzt "Challenge"-Sprache ("Schlag den Highscore!").
    - *Hinweis:* Ein "S" Typ bekommt eher "Sammle sicher Punkte"-Sprache.

## 🛠️ Datenbank-Update
Wir müssen `profiles` erweitern:
`disg_primary` (VARCHAR)
`disg_scores` (JSONB)
