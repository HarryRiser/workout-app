# Workout

Minimal offline lift and run tracker, installed on iPhone as a home-screen app.

Install: open https://harryriser.github.io/workout-app/ in Safari, tap Share, then "Add to Home Screen". After the first open it works with no connection. Data is stored on the phone; use Backup (home screen) to save a JSON file to iCloud Drive, and Restore to load one.

When changing files, bump `VERSION` in `sw.js` and `APP_VERSION` in `index.html` together. The page is network-first (3s timeout), so opening the app with signal picks up updates.

Fonts: Inter Display and JetBrains Mono (SIL Open Font License), see `fonts/`.
