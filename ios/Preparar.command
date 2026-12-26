#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v xcodegen >/dev/null || { echo 'Instala XcodeGen con brew install xcodegen'; exit 1; }
cp project.yml generated.yml
if test -f Kreyvi/GoogleService-Info.plist; then
 test "$(/usr/libexec/PlistBuddy -c 'Print :BUNDLE_ID' Kreyvi/GoogleService-Info.plist)" = com.kreyviapp.ios || exit 1
 test "$(/usr/libexec/PlistBuddy -c 'Print :PROJECT_ID' Kreyvi/GoogleService-Info.plist)" = kreyvi || exit 1
 echo '    entitlements:
      path: Kreyvi.entitlements
      properties:
        aps-environment: development' >> generated.yml
fi
xcodegen generate --spec generated.yml
open Kreyvi.xcodeproj
