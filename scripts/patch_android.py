from pathlib import Path
p=Path("android/app/src/main/AndroidManifest.xml")
s=p.read_text()
permissions='''    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
'''
if "android.permission.POST_NOTIFICATIONS" not in s:
    s=s.replace("<manifest", "<manifest", 1)
    pos=s.find(">", s.find("<manifest"))+1
    s=s[:pos]+"\n"+permissions+s[pos:]
receivers='''        <receiver android:name="com.hasnain.areesha.ReminderReceiver" android:enabled="true" android:exported="false" />
        <receiver android:name="com.hasnain.areesha.BootReceiver" android:enabled="true" android:exported="true">
            <intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter>
        </receiver>
'''
if "ReminderReceiver" not in s:
    s=s.replace("</application>", receivers+"</application>")
p.write_text(s)
# Copy the provided activity implementation over Capacitor's generated activity.
main=Path("android/app/src/main/java/com/hasnain/areesha/MainActivity.kt")
if main.exists():
    main.write_text(Path("native/android/MainActivity.kt").read_text())
else:
    main.parent.mkdir(parents=True, exist_ok=True)
    main.write_text(Path("native/android/MainActivity.kt").read_text())

gradle=Path("android/app/build.gradle")
if gradle.exists():
    g=gradle.read_text()
    dep='implementation "androidx.core:core-ktx:1.15.0"'
    if dep not in g and "dependencies {" in g:
        g=g.replace("dependencies {", "dependencies {\\n    "+dep, 1)
        gradle.write_text(g)
