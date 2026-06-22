# Training Lessons - 1.500 DISG-Trainingsszenarien

## Mission
125 Einwaende x 4 DISG-Typen x 3 Schwierigkeitsgrade = **1.500 Trainingsszenarien**
Fuer das gamifizierte Sales Training System (Workwear Management B2B)

## Ordnerstruktur

```
training-lessons/
├── 01_Preis_ROI/           (#001-#020, 240 Szenarien)
├── 02_Bedarf_Status_Quo/   (#021-#042, 264 Szenarien)
├── 03_Timing_Prioritaeten/ (#043-#061, 228 Szenarien)
├── 04_Autoritaet_Entscheidung/ (#062-#074, 156 Szenarien)
├── 05_Wettbewerb_Vergleich/    (#075-#086, 144 Szenarien)
├── 06_Implementierung_Prozess/ (#087-#101, 180 Szenarien)
├── 07_Vertrauen_Risiko/    (#102-#112, 132 Szenarien)
├── 08_Stakeholder_Politik/  (#113-#118, 72 Szenarien)
├── 09_Timing_Details/       (#119-#123, 60 Szenarien)
├── 10_Workwear_Spezifisch/  (#124-#125, 24 Szenarien)
```

## Dateiformat

Jede Datei: `P{NNN}_{einwand_kurz}.json`
z.B. `P001_zu_teuer.json` enthaelt 12 Szenarien (4 DISG x 3 Level)

## Schwierigkeitsgrade

| Level | Beschreibung | XP |
|-------|-------------|-----|
| **beginner** | Kunde aeussert Einwand direkt und klar. Einfache Situation. | 10 |
| **advanced** | Einwand kommt verklausuliert oder kombiniert mit zweitem Einwand. Realistischer Kontext. | 15 |
| **expert** | Hochkomplexe Situation: Mehrere Stakeholder, emotionaler Druck, versteckter Einwand hinter Vorwand. | 25 |

## Szenario-Schema (JSON)

```json
{
  "objection_id": "P001",
  "objection_text": "Das ist zu teuer.",
  "category": "Preis & ROI",
  "scenarios": [
    {
      "id": "P001_D_beginner",
      "disg_type": "D",
      "difficulty": "beginner",
      "xp": 10,
      "context": "Erstgespraech mit Geschaeftsfuehrer eines mittelstaendischen Bauunternehmens (85 MA). Sie praesentieren das Workwear-Management-System.",
      "customer_says": "Zu teuer. Punkt. Was noch?",
      "customer_behavior": ["Direkter Augenkontakt", "Lehnt sich zurueck", "Verschraenkte Arme", "Schnelles Sprechtempo"],
      "hidden_psychology": "60% Verhandlungstest, 40% will Kontrolle behalten",
      "correct_approach": {
        "module": "Modul 21: Investment-Frame",
        "strategy": "Akzeptanz + ROI-Reframe + Qualifizierung",
        "sample_response": "Verstehe. Gut so. Kurze Frage: Geht es Ihnen um den niedrigsten Preis oder das beste Ergebnis fuer Ihr Unternehmen?",
        "key_techniques": ["Qualifizierung", "Perspektivwechsel", "Boomerang"]
      },
      "wrong_responses": [
        {
          "text": "Ich kann Ihnen 10% Rabatt anbieten.",
          "why_wrong": "Entwertet Produkt sofort. D-Typ verliert Respekt."
        },
        {
          "text": "Aber wir haben so viele Features...",
          "why_wrong": "D-Typen hassen Feature-Listen. Wollen Ergebnisse."
        },
        {
          "text": "Lassen Sie mich das mit meinem Chef besprechen.",
          "why_wrong": "Zeigt Unsicherheit. D-Typ will mit Entscheidern reden."
        }
      ],
      "success_signals": ["Fragt nach ROI-Details", "Lehnt sich vor", "Will konkrete Zahlen"],
      "fail_signals": ["Beendet Gespraech", "Schaut auf Uhr", "Sagt 'Schicken Sie Unterlagen'"],
      "scoring": {
        "framework_adherence": 40,
        "disg_adaptation": 30,
        "roi_quantification": 20,
        "closing_technique": 10
      }
    }
  ]
}
```

## DISG-Kommunikationsregeln

| Typ | Tempo | Fokus | Vermeiden | Sprache |
|-----|-------|-------|-----------|---------|
| D | Schnell, direkt | Ergebnis, ROI, Kontrolle | Details, Emotionen | "Bottom Line:", "Resultat:" |
| I | Warm, enthusiastisch | Vision, Team, Status | Zahlen-Overload | "Stell dir vor...", "Wow-Faktor" |
| S | Bedaechtig, sicher | Sicherheit, Prozess, Team | Druck, Deadlines | "Gemeinsam...", "Schritt fuer Schritt" |
| G | Analytisch, praezise | Daten, Logik, Beweis | Vage Aussagen | "Die Daten zeigen...", "Prozess:" |

## Status
- Generiert: 2026-02-13
- Quelle: MASTER_OBJECTION_DATABASE_125_COMPLETE.md
- Format: JSON (kompatibel mit training-module/data.js)
