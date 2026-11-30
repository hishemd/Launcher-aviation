# Flight Deck — Aviation Launcher

مشغّل شاشة رئيسية (Android Home Launcher) بطابع **قمرة طائرة** مع طقس METAR حيّ ومستشعرات الأفق.

## المزايا

- واجهة PFD: أفق اصطناعي، شريط سرعة/ارتفاع، اتجاه، مقياس ميل
- سحب على الأفق لتعديل الميل/اللف يدوياً
- وضع DEMO عند عدم تفعيل المستشعرات + زر **ENABLE GYRO**
- طقس METAR من [aviationweather.gov](https://aviationweather.gov) (ICAO مثل OEJN / OERK / HECA)
- فئات الرحلة: VFR / MVFR / IFR / LIFR
- درج التطبيقات + اختصارات CALL / MAP / MSG / MENU
- مؤشر بطارية ووقود محاكى
- مسجّل كـ **HOME launcher** (يمكن اختياره كشاشة رئيسية)

## البناء

```bash
cd AviationLauncher
./gradlew assembleDebug
```

الملف الناتج:

`app/build/outputs/apk/debug/app-debug.apk`

## التثبيت

1. فعّل «مصادر غير معروفة» إن لزم
2. ثبّت الـ APK
3. اضغط زر **Home** → اختر **Flight Deck** كمشغّل افتراضي

## الأذونات

- الإنترنت (METAR)
- الموقع (سرعة أرضية / ارتفاع تقريبي)
- قراءة قائمة التطبيقات (درج APPS)

## الحزمة

`com.hishemd.avi1launcher` — الإصدار 2.0.0
