import os
import re
import csv

working_dir = "/Users/sven/Documents/03 KI/SALES_TRAINING/Workwear"
output_dir = os.path.join(working_dir, "Uebersicht")
output_csv = os.path.join(output_dir, "WORKWEAR_MASTER_TABELLE.csv")
output_md = os.path.join(output_dir, "WORKWEAR_MASTER_TABELLE.md")

if not os.path.exists(output_dir):
    os.makedirs(output_dir)

def clean_text(text):
    if not text: return ""
    text = text.replace("**", "").replace("*", "")
    text = text.replace("\n", " <br> ").replace("\r", "")
    text = text.replace("|", "-") # No pipes in markdown table content
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def parse_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    filename = os.path.basename(filepath)
    file_id_match = re.search(r'(P\d+)', filename)
    file_id = file_id_match.group(1) if file_id_match else "???"

    data = {"Dateiname": filename, "ID": file_id}

    # Header Info
    title_match = re.search(r'^#\s*#?' + file_id + r':\s*"?([^"\n]+)"?', content, re.MULTILINE)
    if not title_match: title_match = re.search(r'^#\s*#?P\d+:\s*"?([^"\n]+)"?', content, re.MULTILINE)
    data["Titel"] = clean_text(title_match.group(1)) if title_match else ""

    cat_match = re.search(r'Kategorie:\*\*\s*(.*)', content)
    data["Kategorie"] = clean_text(cat_match.group(1)) if cat_match else ""

    freq_match = re.search(r'Häufigkeit:\*\*\s*(.*)', content)
    data["Häufigkeit"] = clean_text(freq_match.group(1)) if freq_match else ""

    # DISG Matrix
    disg_types = ['D', 'I', 'S', 'G']
    for dtype in disg_types:
        row_pattern = r'\|\s*\**' + dtype + r'\**\s*\|(.*?)\|'
        row_match = re.search(row_pattern, content)
        if row_match:
            cols = row_match.group(1).split('|')
            if len(cols) >= 4:
                data[f"DISG_{dtype}_Wortlaut"] = clean_text(cols[0])
                data[f"DISG_{dtype}_Tonfall"] = clean_text(cols[1])
                data[f"DISG_{dtype}_Koerper"] = clean_text(cols[2])
                data[f"DISG_{dtype}_Intent"] = clean_text(cols[3])
                data[f"DISG_{dtype}_Content"] = f"Wortlaut: {clean_text(cols[0])} <br> Intent: {clean_text(cols[3])}"
            else:
                data[f"DISG_{dtype}_Content"] = clean_text(row_match.group(1))
        else:
             section_match = re.search(r'###.*?' + dtype + r'.*?\n(.*?)(?=\n###|\n---)', content, re.DOTALL)
             if section_match:
                 data[f"DISG_{dtype}_Content"] = clean_text(section_match.group(1))

    # Psychology
    psych_match = re.search(r'## Psychologische (Absicht|Analyse).*?\n(.*?)\n##', content, re.DOTALL)
    data["Psychologie_Detail"] = clean_text(psych_match.group(2)) if psych_match else ""

    # Critical Mistakes
    mistakes_match = re.search(r'## (KRITISCHE FEHLER|Kognitive Verzerrungen).*?\n(.*?)\n##', content, re.DOTALL)
    data["Kritische_Fehler"] = clean_text(mistakes_match.group(2)) if mistakes_match else ""

    # Response Framework
    steps = [1, 2, 3, 4, 5, 6, 7]
    for step in steps:
        # Match both "**Schritt X" and "### Schritt X"
        step_regex = r'(?:\*{2}|#{3})\s*Schritt ' + str(step) + r'[^\n]*\**\s*(?:\(([^)]+)\))?:?\s*\n(.*?)(?=\n\n|\n(?:\*{2}|#{3})\s*Schritt|\n##)'
        step_match = re.search(step_regex, content, re.DOTALL)
        if step_match:
            step_title = step_match.group(1) if step_match.group(1) else ""
            step_content = clean_text(step_match.group(2))
            data[f"Step_{step}"] = f"**{step_title}**: {step_content}"
        else:
            data[f"Step_{step}"] = ""
    
    # Specific Techniques
    tech_match = re.search(r'## Spezifische Techniken.*?\n(.*?)\n##', content, re.DOTALL)
    data["Techniken"] = clean_text(tech_match.group(1)) if tech_match else ""

    # Workwear Argument / ROI Calculation fallback
    arg_match = re.search(r'## (Workwear-Spezifisches Argument|ROI-Kalkulation).*?\n(.*?)\n##', content, re.DOTALL)
    data["Workwear_Argument"] = clean_text(arg_match.group(2)) if arg_match else ""

    # Power Satz
    power_match = re.search(r'\*\*Power-Satz:?\*\*\s*"?([^"\n]+)"?', content)
    data["Power_Satz"] = clean_text(power_match.group(1)) if power_match else ""

    return data

files = sorted([f for f in os.listdir(working_dir) if f.startswith("P") and f.endswith(".md") and "TEMPLATE" not in f])
all_data = []

# Define columns (Simplified for MD to keep it somewhat readable, generic for CSV)
# CSV gets everything
csv_columns = [
    "Dateiname", "ID", "Titel", "Kategorie", "Häufigkeit", "Power_Satz",
    "DISG_D_Content", "DISG_I_Content", "DISG_S_Content", "DISG_G_Content",
    "Psychologie_Detail", "Kritische_Fehler",
    "Step_1", "Step_2", "Step_3", "Step_4", "Step_5", "Step_6", "Step_7",
    "Techniken", "Workwear_Argument"
]

for file in files:
    try:
        row_data = parse_file(os.path.join(working_dir, file))
        # Fill missing
        for col in csv_columns:
            if col not in row_data: row_data[col] = ""
        all_data.append(row_data)
    except Exception as e:
        print(f"Skipping {file} due to error: {e}")

# Write CSV
with open(output_csv, 'w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=csv_columns, delimiter=';')
    writer.writeheader()
    writer.writerows(all_data)

# Write Markdown
md_content = "# Master-Tabelle Workwear Einwände\n\n| ID | Titel | Kategorie | Power-Satz | DISG (Auswahl) | Response (Schritt 1) | Workwear-Argument |\n|---|---|---|---|---|---|---|\n"

for row in all_data:
    # Creating a simplified view for MD because 30 columns break rendering
    disg_summary = f"D: {row['DISG_D_Content'][:50]}..." 
    response_summary = f"{row['Step_1'][:100]}..."
    
    line = f"| [{row['ID']}](../{row['Dateiname']}) | {row['Titel']} | {row['Kategorie']} | {row['Power_Satz']} | {disg_summary} | {response_summary} | {row['Workwear_Argument'][:50]}... |"
    md_content += line + "\n"

with open(output_md, 'w', encoding='utf-8') as f:
    f.write(md_content)

print(f"Generated {output_csv} and {output_md}")
