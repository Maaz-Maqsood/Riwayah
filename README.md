<div align="center">
  <img src="assets/icon.png" alt="Riwayah app icon" width="128" />
  <h1>Riwayah</h1>
  <p><strong>Wisdom for every day.</strong></p>
  <p>A calm, personal space to explore hadith, read at your pace, and reflect in the language that feels like home.</p>
  <p>
    <a href="https://expo.dev"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-4630EB?logo=expo&logoColor=white"></a>
    <a href="https://reactnative.dev"><img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-20232A?logo=react&logoColor=61DAFB"></a>
    <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white">
    <img alt="Android" src="https://img.shields.io/badge/Android-3DDC84?logo=android&logoColor=white">
  </p>
  <p>
    <a href="#highlights">Highlights</a> ·
    <a href="#offline-by-choice">Offline by choice</a> ·
    <a href="#get-started">Get started</a> ·
    <a href="#build-an-android-apk">Build</a>
  </p>
</div>

---

## A thoughtful way to read

Riwayah is a mobile hadith library built around focused reading. Browse available collections, find narrations, compare translations, and make the reading experience your own.

## Highlights

| Discover | Read | Make it yours |
| --- | --- | --- |
| Browse books, editions, and chapters. Search by hadith number across available collections. | Read in a focused view, move between narrations, and compare translations from other editions. | Choose from seven themes, six text sizes, and language-specific fonts. Adjust the Hijri date, hide grades, or reduce motion. |

### Keep what matters close

- **Save and share.** Organize narrations into folders, then share them as text or a designed image.
- **Back up your library.** Export or restore saved narrations, folders, and app preferences as JSON.
- **Know the date.** See the Hijri date on the home screen. It is cached on-device and remains visible offline.
- **Read in your language.** Choose available editions and personalize Arabic, Urdu, English, and Hindi fonts.

## Offline by choice

An edition that has not been downloaded is fetched when you open it for reading, but is **not saved as an offline copy automatically**. To keep it available without a connection, choose **Download** in the Downloads section.

| Data | How Riwayah handles it |
| --- | --- |
| Online edition | Loaded for the current reading session; not persisted as an offline copy automatically. |
| Downloaded edition | Stored locally only after you choose **Download**. |
| Saved narrations and preferences | Stored on-device in SQLite. |
| Hijri date | Cached locally, refreshed online when available, and shown offline. |

## Get started

### Requirements

- Node.js and npm
- A device, emulator, or development client supported by Expo

### Run the app

```bash
npm install
npx expo start
```

Hadith image sharing uses native view capture, which is not included in Expo Go. Build and install a development client before testing that feature:

```bash
npx expo run:android
```

Then start the app with `npx expo start` and open it in the development client.

### Useful checks

```bash
npm run lint
npx tsc --noEmit
```

## Build an Android APK

The `preview` EAS profile produces an installable APK:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Sign in to EAS when prompted, then download the finished APK from the build page.

## Under the hood

- **App:** Expo, React Native, and TypeScript
- **Hadith data:** [Jamiul Ilm Hadith API](https://jamiulilm.com/api/hadith-api)
- **Hijri date:** [AlAdhan API](https://api.aladhan.com)
- **Local storage:** Expo SQLite
- **Request timeout:** 15 seconds

Downloaded editions, saved narrations, folders, settings, and the Hijri date cache are stored in the app's local SQLite database. Backups include saved narrations, folders, and settings; downloaded editions are kept separate and are not included in a backup.

## Fonts and licenses

Bundled font files are in [`assets/fonts/`](assets/fonts/), with their SIL Open Font License notices in [`assets/fonts/licenses/`](assets/fonts/licenses/). Included families: Amiri, Beaconhouse Nastaliq, Gulzar, Lato, Merriweather, Mukta, Noto Naskh Arabic, Noto Nastaliq Urdu, Noto Sans Devanagari, and Scheherazade New.
