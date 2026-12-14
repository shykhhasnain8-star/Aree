#!/usr/bin/env bash
set -e

npm install
npm run build
npx cap add android

mkdir -p android/app/src/main/java/com/hasnain/areesha
for kt_file in MainActivity.kt ReminderPlugin.kt BootReceiver.kt; do
  if [ -f "native/android/$kt_file" ]; then
    cp "native/android/$kt_file" "android/app/src/main/java/com/hasnain/areesha/$kt_file"
  elif [ -f "$kt_file" ]; then
    cp "$kt_file" "android/app/src/main/java/com/hasnain/areesha/$kt_file"
  fi
done

python3 -m pip install --quiet Pillow
npx cap sync android
python3 scripts/patch_android.py
python3 scripts/generate_icons.py
