#!/usr/bin/env bash
set -e
npm install
npm run build
npx cap add android
mkdir -p android/app/src/main/java/com/hasnain/areesha
cp native/android/*.kt android/app/src/main/java/com/hasnain/areesha/
python3 -m pip install --quiet Pillow
python3 scripts/patch_android.py
python3 scripts/generate_icons.py
npx cap sync android
