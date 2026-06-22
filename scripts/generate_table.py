import os
import re

# Definiere Pfade
working_dir = "/Users/sven/Documents/03 KI/SALES_TRAINING/Workwear"
output_dir = os.path.join(working_dir, "Uebersicht")
output_file = os.path.join(output_dir, "ALLE_EINWAENDE_TABELLE.md")

# Stelle sicher, dass der Ausgabeordner existiert
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

def parse_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        filename = os.path.basename(filepath)
        # Extrahiere ID (P001 etc.)
        file_id_match = re.search(r'(P\d+)', filename)
        file_id = file_id_match.group(1) if file_id_match else "???"
        
        # Link zum Original-File erstellen (relativ)
        file_link = f"[{file_id}](../{filename})"

        # Extrahiere Titel
        # Suche nach Zeilen, die mit # P... oder # #P... beginnen
        title_match = re.search(r'^#\s*#?P\d+:\s*"?([^"\n]+)"?', content, re.MULTILINE)
        if not title_match:
             title_match = re.search(r'^#\s*"?([^"\n]+)"?', content, re.MULTILINE)
        title = title_match.group(1).strip() if title_match else "Titel nicht gefunden"

        # Extrahiere Kategorie
        category_match = re.search(r'\*\*Kategorie:\*\*\s*(.*)', content)
        category = category_match.group(1).strip() if category_match else "-"

        # Extrahiere Power-Satz
        power_match = re.search(r'\*\*Power-Satz:\*\*\s*"(.*?)"', content)
        if not power_match:
            power_match = re.search(r'\*\*Power-Satz\*\*:\s*"(.*?)"', content)
        
        power_satz = power_match.group(1).strip() if power_match else "-"

        # Bereinige Pipes in den Texten, damit die Tabelle nicht kaputt geht
        title = title.replace("|", "-")
        category = category.replace("|", "-")
        power_satz = power_satz.replace("|", "-")

        return f"| {file_link} | {title} | {category} | {power_satz} |"
    except Exception as e:
        print(f"Fehler bei Datei {filepath}: {e}")
        return f"| {filename} | Fehler | - | - |"

# Tabellen-Kopf
markdown_table = "# Übersicht aller Workwear-Einwände\n\n| ID (Link) | Einwand | Kategorie | Power-Satz (Lösungskern) |\n|---|---|---|---|\n"

# Alle .md Dateien finden
files = sorted([f for f in os.listdir(working_dir) if f.startswith("P") and f.endswith(".md") and "TEMPLATE" not in f])

# Durchlaufen und parsen
count = 0
for file in files:
    row = parse_file(os.path.join(working_dir, file))
    markdown_table += row + "\n"
    count += 1

# Schreiben
with open(output_file, 'w', encoding='utf-8') as f:
    f.write(markdown_table)

print(f"Tabelle mit {count} Einwänden erfolgreich erstellt: {output_file}")
