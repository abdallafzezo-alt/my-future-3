MOSTAQBALAK — CODEMAGIC & ANDROID APK BUILD GUIDE
=================================================

This package is 100% ready for Codemagic (codemagic.yaml) and Android Studio.

INCLUDED FEATURES (100% OFFLINE & SYNCED):
- 5-second cosmic Splash screen + Apple Liquid Glass Dark/Light themes
- Native Language Selection (src/data/languages.ts & OnboardingView) saved locally
- Native Language Motivation & Encouragement (src/data/feedbackMessages.ts & localAssistant.ts)
  spoken natively via Android TextToSpeech (MainActivity.kt AndroidTTS bridge)
- All 5,000 English sentences & 10-language translations bundled offline in assets/www/data/
- 19 offline SVG scene illustrations (SentenceIllustration.tsx)
- All 10 levels unlocked · 3 Hearts header system with 12-hour refill · Infinite Hearts plans

HOW TO BUILD APK ON CODEMAGIC:
1. Upload this ZIP / repository to GitHub (or connect directly in Codemagic).
2. Codemagic will automatically detect `codemagic.yaml` ("Mostaqbalak Android APK").
3. Click "Start new build" -> download `app-release.apk` or `app-debug.apk` from Artifacts!

HOW TO BUILD APK LOCALLY IN ANDROID STUDIO:
1. Open the `android/` folder in Android Studio (JDK 17+ & Android SDK API 35).
2. Run: ./gradlew assembleRelease (or Build -> Build APK(s)).
3. Output: android/app/build/outputs/apk/release/app-release.apk
