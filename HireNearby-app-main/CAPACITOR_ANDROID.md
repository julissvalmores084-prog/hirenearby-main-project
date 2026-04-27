# HireNearby — Capacitor Android APK (copy-paste guide)

**App name:** HireNearby  
**Package / App ID:** `com.hirenearby.app`  
**Web build output:** `dist` (Vite)

---

## 1) One-time: install dependencies

From the project root (`HireNearbyfinal` folder):

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/geolocation @capacitor/push-notifications @capacitor/local-notifications @capacitor/camera --save
```

If Android platform is not added yet:

```bash
npm run build
npx cap add android
```

---

## 2) `capacitor.config.json` (project root)

File: `capacitor.config.json`

```json
{
  "appId": "com.hirenearby.app",
  "appName": "HireNearby",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  }
}
```

---

## 3) Sync web build → Android

Every time you change frontend code:

```bash
npm run cap:sync
```

Or step by step:

```bash
npm run build
npx cap copy
npx cap sync
```

---

## 4) Open in Android Studio

```bash
npx cap open android
```

Or:

```bash
npm run cap:open:android
```

---

## 5) Build APK in Android Studio

1. **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. When finished, click **locate** in the notification.

**Debug APK path (typical):**

```
android/app/build/outputs/apk/debug/app-debug.apk
```

**Release APK** (after signing config): usually under:

```
android/app/build/outputs/apk/release/
```

---

## 6) AndroidManifest permissions

File: `android/app/src/main/AndroidManifest.xml`  

Included permissions: **Internet**, **fine/coarse location**, **notifications**, **camera**, **media/storage (scoped)**, **vibrate**.  
See the file in the repo for the full block.

---

## 7) JavaScript: geolocation & push (already wired)

- Startup init: `src/capacitor/nativeInit.ts` (imported from `src/main.tsx`)
- Re-exports for your screens: `Geolocation`, `PushNotifications`, `Camera` from the same module.

**Geolocation (Capacitor):**

```ts
import { Geolocation } from '@capacitor/geolocation';

const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
console.log(pos.coords.latitude, pos.coords.longitude);
```

**Push notifications:**  
On Android, **FCM** requires **Firebase** project + `google-services.json` in `android/app/`. Until then, registration may log a warning; local notifications still work via `@capacitor/local-notifications` if you add code for them.

---

## 8) Camera / file upload

- **HTML `<input type="file">`** (ID verification, profile pictures) works in the WebView with the manifest permissions above.
- **Native camera / gallery:** use `@capacitor/camera` (`Camera.getPhoto`) — see [Capacitor Camera](https://capacitorjs.com/docs/apis/camera).

---

## 9) Push notifications — production checklist

1. Create a Firebase project and add an Android app with package `com.hirenearby.app`.
2. Download `google-services.json` → place in `android/app/`.
3. Apply Firebase Gradle steps from Capacitor Push Notifications docs.
4. Run `npm run cap:sync` and rebuild the APK.

---

## 10) npm scripts (already in `package.json`)

| Script | Command |
|--------|---------|
| Build + sync | `npm run cap:sync` |
| Build + copy only | `npm run cap:copy` |
| Open Android Studio | `npm run cap:open:android` |
