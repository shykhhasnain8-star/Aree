AREE — Android phone build bundle

WHAT THIS IS
- Your AREE V3 interface, bundled as a Capacitor Android app source.
- Your supplied black-and-white logo included at www/assets/aree-logo.png.
- GitHub Actions workflow that generates the Android project and builds a DEBUG APK.

BUILD FROM AN ANDROID PHONE
1. Create a new public or private GitHub repository named AREE.
2. Extract this ZIP on your phone.
3. Upload the CONTENTS of this folder to the repository root (make sure .github/workflows/android.yml is included).
4. Open the repository's Actions tab.
5. Select "Build AREE Android APK" and tap "Run workflow".
6. When it succeeds, open the workflow run, scroll to Artifacts, and download AREE-debug-APK.
7. Extract the downloaded artifact ZIP and install app-debug.apk.

IMPORTANT FEATURE STATUS
This is a working starting Android wrapper build, NOT the fully native feature-complete app.
The HTML preview currently stores much of its data in browser localStorage. The following native work is NOT implemented yet:
- Android notification scheduling connected to the reminder settings
- encrypted gallery storage and Android biometric authentication
- reliable background audio service and lock-screen controls
- Google Drive sign-in and backup
- migration to a native database and robust backup/restore

The APK build workflow does not magically implement those features. Do not store sensitive photos or secrets in this preview build.
Package ID: com.aree.personal
App name: AREE
