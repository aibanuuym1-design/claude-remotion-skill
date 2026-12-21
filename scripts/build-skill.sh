#!/bin/sh
# Rebuild the .skill archives (Claude Desktop install artifacts) from the skill
# folders. Run after ANY edit to a skill. Optional arg: one skill folder name.
set -e
cd "$(dirname "$0")/.."
for s in ${1:-remotion-motion-graphics reels-glass-cards}; do
  rm -f "$s.skill"
  zip -qr "$s.skill" "$s" -x "*.DS_Store"
  echo "rebuilt $s.skill:"
  unzip -l "$s.skill"
done
