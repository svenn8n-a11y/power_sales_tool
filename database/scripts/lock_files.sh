#!/bin/bash
# LOCK DATABASE (Read-Only)
# Verhindert versehentliches Löschen oder Überschreiben.

echo "🔒 Locking Database Files (Read-Only)..."
chmod 444 ../*.md ../*.json
echo "✅ Done. Files are now protected."
echo "Use './unlock_files.sh' to edit."
