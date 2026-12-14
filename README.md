# Areesha – Daily Reminders

A mobile-first daily routine and reminder app with a native Android notification bridge.

## Included
- 9 preset categories: Fajr, Zuhr, Asr, Maghrib, Isha, Gym, Madarsa/Hifz, Wake Up, Sleep
- The 7 selected notification messages for each category
- Four color themes: Warm Sand, Soft Sage, Clay & Cream, Dusty Blue
- Prayer times are manually configured
- Daily or selected weekday schedules
- Custom reminders
- Notification history screen, sound/vibration preferences
- Export/import JSON backup
- Rounded UI, page transitions, animated cards and modal sheets
- Native Android AlarmManager exact alarms and boot restoration receiver

## Build APK on GitHub
1. Create a GitHub repository.
2. Upload the contents of this ZIP to the repository root (not the ZIP itself).
3. Open **Actions** and run **Build Areesha Android APK**, or push to `main`.
4. Open the completed workflow run and download the **Areesha-APK** artifact.
5. Install the APK on your Android phone and allow notification/exact-alarm permissions.

The workflow creates the Capacitor Android project and copies in the native Kotlin reminder implementation.

## App icon
Put your square icon image at `assets/icon.png` before building. The GitHub workflow generates Android launcher icon resources from this image. If you leave it out, Android keeps its default launcher icon.

## Important Android behavior
- Android 13+ requires notification permission.
- Android 12+ may require the user to allow exact alarms in system settings.
- Some manufacturers apply extra battery restrictions. If notifications are delayed, allow Areesha to run in the background / disable battery optimization for the app.
- The app must be opened once after installation to save schedules and initialize notification channels.
- Times are intentionally blank until configured by the user.
