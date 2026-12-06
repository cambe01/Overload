# Overload – offline gym tracker for iPhone

A Home Screen web app. After you install it once, it runs fully offline. All data stays on the phone (in the app's local storage).

## Install on your iPhone (one time)
Offline mode needs the app to be served over HTTPS once. Free option:

1. Create a GitHub repo (e.g. `overload`) and upload every file in this folder.
2. Repo **Settings → Pages → Deploy from branch → main / root**. You get a URL like `https://<you>.github.io/overload/`.
3. On the iPhone, open that URL in **Safari** → Share → **Add to Home Screen**.
4. Open it from the Home Screen icon once while online. After that it works with no internet.

## Updating the app (without losing your data)
1. **Export a backup first** (Settings → Export backup). Cheap insurance.
2. Change the files, bump `CACHE` in `sw.js` (e.g. `overload-v3`), and push to the **same URL**. Your data is tied to that URL, so don't rename the repo or move the folder.
3. Open the app while online. It loads the new version straight away.

Rules that keep your history safe:
- `KEY` in `index.html` (`overload.v1`) must **never** change. That's where the data lives.
- If the data layout changes, bump `SCHEMA` and teach `migrate()` how to upgrade old data. `migrate()` runs on the phone's saved data **and** on every imported backup, so old backup files always still import.
- Before upgrading old saved data, the app keeps an untouched copy under `overload.v1.pre-v<N>`.

## Backups
Settings → Export backup → save to Files/iCloud. The home screen nags you if you haven't backed up in 14 days.

Import gives you two choices:
- **Merge**: keeps everything on the phone and adds any workouts from the file that aren't there yet. Importing the same file twice is harmless.
- **Replace**: swaps the phone's data for the file. A copy of the old data is kept under `overload.v1.before-import`.

Data is lost if you delete the Home Screen app, so keep a recent backup.
