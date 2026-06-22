# 🔄 Workflow-Guide: Werkstatt vs. Tresor

Um sicher zu arbeiten, trennen wir **Entwicklung** und **Nutzung**.

## 1. Die zwei Umgebungen

| Umgebung | Ordner | Funktion | Status |
| :--- | :--- | :--- | :--- |
| **🛠️ Werkstatt (Staging)** | `GitHub_Collaboration/output` | Hier wird gearbeitet, editiert, generiert. | **Offen** (Work in Progress) |
| **💎 Tresor (Production)** | `Database/` | Hier liegen die fertigen, sauberen Daten für das Tool. | **Geschützt** (Read-Only) |

---

## 2. Der Arbeits-Prozess

### Schritt A: Arbeiten (in der Werkstatt)
Sie (oder die AI) bearbeiten Texte, fügen neue Einwände hinzu oder korrigieren Fehler **ausschließlich** im Ordner `GitHub_Collaboration`.
Dort kann nichts "kaputt" gehen, da es nur die Arbeitskopie ist.

### Schritt B: Prüfen
Sie schauen sich die Änderungen in der Werkstatt an. Sind Sie zufrieden?

### Schritt C: Veröffentlichen (Deployment)
Wenn alles passt, aktualisieren wir den Tresor mit einem einzigen Befehl.

1. Terminal öffnen: `cd Database/scripts`
2. Befehl starten: `./deploy_from_staging.sh`

**Das Skript macht automatisch:**
1.  🔓 Öffnet den Tresor (Unlock).
2.  📦 Kopiert die neuen Dateien herüber.
3.  ⚙️ Generiert die Datenbank (`objections.json`) neu.
4.  🔒 Verschließt den Tresor wieder (Lock).

---
*So bleibt Ihre "Live-Datenbank" immer sauber, funktionierend und sicher.*
