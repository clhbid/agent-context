#!/usr/bin/env bash
# Fails when the skills CLI leaves a skill folder out of its listing: it skips a skill it can't read
# and still exits 0. NO_COLOR because the CLI colours each name when CI is set.
set -euo pipefail

listing=$(NO_COLOR=1 npx skills add . --list)
echo "$listing"

status=0
for folder in skills/*/; do
  skill=$(basename "$folder")
  if ! grep -qxE "[^ ]* +$skill" <<<"$listing"; then
    echo "::error file=skills/$skill/SKILL.md::the skills CLI doesn't list $skill"
    status=1
  fi
done
exit $status
