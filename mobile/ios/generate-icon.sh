#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
# Use the actual Kreyvi release icon from the web app, not an imitation.
sips -z 1024 1024 ../../public/kreyvi-install-k6-512.png --out Kreyvi/Assets.xcassets/AppIcon.appiconset/AppIcon.png
