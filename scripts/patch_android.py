from pathlib import Path

manifest_path = Path("android/app/src/main/AndroidManifest.xml")
if manifest_path.exists():
    manifest = manifest_path.read_text(encoding="utf-8")
    permissions = """    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
"""
    if "android.permission.POST_NOTIFICATIONS" not in manifest and "<manifest" in manifest:
        pos = manifest.find(">", manifest.find("<manifest")) + 1
        if pos > 0:
            manifest = manifest[:pos] + "\n" + permissions + manifest[pos:]

    receivers = """        <receiver
            android:name="com.hasnain.areesha.ReminderReceiver"
            android:enabled="true"
            android:exported="false">
            <intent-filter>
                <action android:name="com.hasnain.areesha.REMINDER" />
            </intent-filter>
        </receiver>
        <receiver
            android:name="com.hasnain.areesha.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>
"""
    if "com.hasnain.areesha.ReminderReceiver" not in manifest and "</application>" in manifest:
        manifest = manifest.replace("</application>", receivers + "</application>", 1)

    manifest_path.write_text(manifest, encoding="utf-8")

kotlin_target_dir = Path("android/app/src/main/java/com/hasnain/areesha")
kotlin_target_dir.mkdir(parents=True, exist_ok=True)
for kt_name in ["MainActivity.kt", "ReminderPlugin.kt", "BootReceiver.kt"]:
    candidates = [Path("native/android") / kt_name, Path(kt_name)]
    src = next((p for p in candidates if p.exists()), None)
    if src is not None:
        (kotlin_target_dir / kt_name).write_text(src.read_text(encoding="utf-8"), encoding="utf-8")

gradle_path = Path("android/app/build.gradle")
if gradle_path.exists():
    gradle = gradle_path.read_text(encoding="utf-8")
    dep = 'implementation "androidx.core:core-ktx:1.15.0"'
    if dep not in gradle and "dependencies {" in gradle:
        gradle = gradle.replace("dependencies {", "dependencies {\n    " + dep, 1)
        gradle_path.write_text(gradle, encoding="utf-8")
        
