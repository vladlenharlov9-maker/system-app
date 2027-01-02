# SYSTEM 4.55 — Button & Navigation Hotfix

## Critical fixes
- Fixed initial render crash caused by updating optional `debt` and `savings` summary elements that are not present in the dashboard DOM.
- Removed a stale navigation call to the deleted manual boss-attack handler. Rank progression remains task-based; there are no manual attacks.
- Bumped the PWA service-worker cache namespace to `system-cache-4.55` so devices fetch the corrected app files.

## Preserved features
- Sunday-only weekly challenge and last-Sunday monthly challenge.
- Main boss unlock after both calendar challenges are completed.
- Manual exercise input, progress saving, and 100% completion marks.
- Running, schedule, discipline, learning, finances, tasks, penalties, achievements and trading modules from SYSTEM 4.54.
- Existing `systemData` storage key and `systemTestResetVersion` marker are unchanged; this update does not reset progress again.

## Install
Export a JSON backup first. Upload all archive contents to the GitHub Pages repository root, replacing existing files. Keep the same site URL and do not clear Safari website data. After deployment, fully close and reopen the app.
