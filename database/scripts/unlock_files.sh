#!/bin/bash
# UNLOCK DATABASE (Read/Write)
# Erlaubt Bearbeitung.

echo "🔓 Unlocking Database Files (Read/Write)..."
chmod 644 ../*.md ../*.json
echo "✅ Done. Files are editable."
echo "Remember to lock again after editing!"
