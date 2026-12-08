#!/bin/bash
# The builder's "Client sees" line runs the SAME workout rules as the app and the website.
# Rebuild after any change to ~/WorkoutTracker/src/rules, and never edit src/shared/appRules.js by hand.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
cd "${1:-$HOME/WorkoutTracker}" && node scripts/build-builder-rules.mjs "$here/src/shared/appRules.js"
