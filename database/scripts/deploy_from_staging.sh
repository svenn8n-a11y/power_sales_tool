#!/bin/bash
# DEPLOYMENT SCRIPT (Staging -> Production)
# Kopiert Daten aus der "Werkstatt" (GitHub_Collaboration) in den "Tresor" (Database).

STAGING_DIR="../../GitHub_Collaboration/output"
TARGET_DIR=".." # Relative to scripts/ folder

echo "🚀 Starting Deployment: Staging -> Production"

# 1. Unlock Target (Temporarily)
./unlock_files.sh

# 2. Sync Files (Markdown & Templates)
# We copy P*.md files and the Index
echo "📦 Syncing Markdown Files..."
rsync -av "$STAGING_DIR"/batch_*/P*.md "$TARGET_DIR"/
rsync -av "$STAGING_DIR"/GLOBAL_INDEX.md "$TARGET_DIR"/

# 3. Generate new JSON Database
echo "⚙️ Re-generating JSON Database..."
python3 "$TARGET_DIR"/structure_generator.py

# 4. Lock Target again
./lock_files.sh

echo "✅ Deployment Complete. Production is updated and locked."
