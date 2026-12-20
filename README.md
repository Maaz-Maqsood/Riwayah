# Riwayah

Riwayah is an Android-first mobile app for exploring hadith collections and reading narrations. It uses the Jamiul Ilm API to find books, editions, chapters, and hadith, with a reader designed for comfortable use on a phone.

## Features

- **Browse collections:** Explore available books and editions, then open a book by chapter instead of loading every hadith at once.
- **Search and read:** Search hadith and open individual narrations in a focused reader. Move between the previous and next hadith, with the current position and total count displayed.
- **Search across collections:** Enter a hadith number on the home screen to look it up across all available collections at once. Results use the selected language when available, show full narration text on expansion, and report any collections that could not be reached.
- **Compare translations:** Open a hadith and expand its translation comparison to view the same narration in other available editions of that collection.
- **Choose a language:** Use the shared language selector while browsing and reading.
- **Save and share:** Save hadith directly into one or more persistent folders. The Saved tab opens folder-specific reading lists rather than showing an unorganized list; copy and share narrations from their detail pages.
- **Read offline:** Download an edition to the device and access downloaded editions from the Downloads section. Edition data, app settings, and saved hadith are stored locally with SQLite.
- **Personalize the display:** Open Settings from the top bar to choose one of seven color themes, including a pure black-and-white high-contrast palette; select from six text sizes that scale throughout the app; choose fonts for Arabic, Urdu, English, and Hindi. The English font also styles the app interface, while language-specific choices apply to matching text. Show or hide hadith grades and reduce animations. Preferences are saved locally. Existing Amiri and Beaconhouse Nastaliq fonts remain the Arabic and Urdu defaults.
- **Back up and restore:** Export app settings, saved hadith, and saved-folder organization to a portable JSON backup, or restore from a selected backup file. Restore merges saved entries and applies backed-up settings; downloaded editions are not included or changed.
- **About and contact:** Read about Riwayah and its developer, and contact support from the About tab in the bottom navigation.
- **See the Hijri date:** The home card shows the current Islamic date from AlAdhan. Its Gregorian/Hijri date pair is cached locally so it remains available offline and advances with the calendar day; offline month transitions use the tabular Hijri calendar until the next online refresh. Adjust it by up to two days in Settings to match local moon sighting; the correction is saved on the device.
- **Keep your data:** Saved hadith, settings, and downloaded editions are stored in the app's local SQLite database and remain available after closing and reopening the app.
- **Navigate consistently:** Use the shared app navigation to move between the library, reader, saved hadith, and downloads.

## Run the app locally

Requirements: Node.js and npm. Install the project dependencies and start the Expo development server:

```bash
npm install
npx expo start
```

Use the Expo CLI prompts to open the app on a connected device, emulator, or development client.

## Build an Android APK

The `preview` EAS build profile is configured to produce an APK. Sign in to EAS, then run:

```bash
npx eas-cli build --platform android --profile preview
```

When the cloud build finishes, download the APK from the build page or the link printed by EAS.

## Data and technology

Riwayah is built with Expo, React Native, and TypeScript. Online collection and narration data comes from the Jamiul Ilm API, and the homepage Hijri date is refreshed from AlAdhan and cached locally for offline use. All API requests time out after 15 seconds. Once downloaded, an edition can be read from local storage without fetching its contents again.

## Fonts and licenses

The bundled font files and their SIL Open Font License notices are in `assets/fonts/` and `assets/fonts/licenses/`. The licensed font families include Gulzar, Lato, Merriweather, Mukta, Noto Naskh Arabic, Noto Nastaliq Urdu, Noto Sans Devanagari, and Scheherazade New.
