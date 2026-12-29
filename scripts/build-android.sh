#!/usr/bin/env bash
# Used by the Build APK workflow. Makes a release APK for the processors in ABIS.
set -euo pipefail

# Each build needs a higher number, or Android refuses the update.
node -e "
  const fs = require('fs');
  const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
  app.expo.android.versionCode = Number(process.env.GITHUB_RUN_NUMBER || 1);
  fs.writeFileSync('app.json', JSON.stringify(app, null, 2));
"
npx expo prebuild --platform android --no-install

cd android
if ! ./gradlew assembleRelease --no-daemon --console=plain "-PreactNativeArchitectures=$ABIS" > ../gradle.log 2>&1; then
  # Shown on the run's page, so the reason is easy to find.
  grep -E '^e: |error:|What went wrong|^> |FAILED' ../gradle.log | head -8 | cut -c1-400 | sed 's/^/::error::/' || true
  tail -80 ../gradle.log
  exit 1
fi
tail -5 ../gradle.log
