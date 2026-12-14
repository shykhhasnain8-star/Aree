from PIL import Image
from pathlib import Path

source = Path("assets/icon.png")
if not source.exists():
    print("No assets/icon.png found; keeping the default launcher icon.")
    raise SystemExit(0)

img = Image.open(source).convert("RGBA")
sizes = {"mipmap-mdpi":48, "mipmap-hdpi":72, "mipmap-xhdpi":96, "mipmap-xxhdpi":144, "mipmap-xxxhdpi":192}
res = Path("android/app/src/main/res")
for folder, size in sizes.items():
    target = res / folder
    target.mkdir(parents=True, exist_ok=True)
    icon = img.copy()
    icon.thumbnail((int(size*.82), int(size*.82)), Image.Resampling.LANCZOS)
    square = Image.new("RGBA", (size, size), (242,235,221,255))
    square.alpha_composite(icon, ((size-icon.width)//2, (size-icon.height)//2))
    square.save(target/"ic_launcher.png")
    fg = Image.new("RGBA", (size, size), (0,0,0,0))
    fg.alpha_composite(icon, ((size-icon.width)//2, (size-icon.height)//2))
    fg.save(target/"ic_launcher_foreground.png")

xml = res / "mipmap-anydpi-v26"
xml.mkdir(parents=True, exist_ok=True)
(xml/"ic_launcher.xml").write_text('''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>''')
colors = res / "values"
colors.mkdir(parents=True, exist_ok=True)
(colors/"ic_launcher_background.xml").write_text('''<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#F2EBDD</color></resources>''')
print("Generated launcher icons from assets/icon.png")
