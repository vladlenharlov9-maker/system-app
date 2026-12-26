SYSTEM 4.25 — STATS SCREEN UPDATE

Based on SYSTEM 4.24. Adds a dedicated responsive RPG-style Stats screen with:
- Five player attributes, including Discipline
- Additional parameters: Health, Attack, Defense, Speed
- Live player name, level, rank, XP and XP progress bar
- Character artwork, purple aura, gold/purple angular UI
- Back navigation to Player Overview

Preserves the existing localStorage key: systemData.
Preserves all existing app modules and files.

Before updating, export a JSON backup from the Achievements section.
Upload the contents of system_work to the repository root, replacing existing files.
Keep the same GitHub Pages URL and do not clear Safari website data.


SYSTEM 4.26 mobile layout correction: fixes stats-screen column proportions, header/emblem spacing, prevents labels from wrapping, keeps the full-height character art aligned with the right-side panels, and uses title case for additional parameters. Existing data key remains systemData.


SYSTEM 4.29 — Stats reference match. Restores the wider character column, keeps all five attribute labels on one line, adjusts the header/emblem and refines progress/info spacing for iPhone. Preserves `systemData` and existing navigation.

SYSTEM 4.32 — Skills artwork and iPhone layout correction.
- Replaces the five placeholder symbols with dedicated purple/gold illustrations for Strength, Endurance, Agility, Intellect and Discipline.
- Expands the Skills screen to the available mobile viewport and prevents labels from breaking mid-word or overlapping.
- Pre-caches all five new illustrations in the updated service worker.
- Keeps the existing `systemData` localStorage key and all prior sections.

Before updating, export a JSON backup from the app. Upload the contents of `system_work` to the repository root, replacing existing files. Keep the same GitHub Pages URL and do not clear Safari website data.


SYSTEM 4.33 — Exact approved skills illustrations.
- Uses the five artwork crops directly from the approved full Skills reference image; no replacement icon set.
- Fixes mobile branch title wrapping so long labels stay inside their own column.
- Keeps the Skills panel full-width on narrow phone screens and pre-caches the five art files.
- Preserves the existing `systemData` key and all prior sections.

Before updating, export a JSON backup from the app. Upload the contents of `system_work` to the repository root, replacing existing files. Keep the same GitHub Pages URL and do not clear Safari website data.


SYSTEM 4.34 — Goals screen and personal goal tracking.
- Replaces the Goals placeholder in Player Overview with the approved Black Bulls black/gold/purple design and character artwork cropped directly from the accepted Goals mockup.
- Adds personal goal creation with title, description, optional due date, and editable/reorderable checklist stages.
- Calculates completion progress from checked stages and automatically archives a goal when all stages are completed.
- Adds editing, deletion, restoring completed goals, and a completed-goals history.
- Stores goals in the existing `systemData` localStorage object; existing data is retained.
- Pre-caches the two Goals illustrations in Service Worker cache `system-cache-4.34`.

Before updating, export a JSON backup from the app. Upload the contents of `system_work` to the repository root, replacing existing files. Keep the same GitHub Pages URL and do not clear Safari website data.


SYSTEM 4.35 — Rank screen and boss trials.
- Adds the Rank screen with weekly, monthly, and main boss cards.
- Bosses require three attacks; weekly and monthly trials refresh on their calendar periods.
- The main boss unlocks after both recurring trials are defeated; defeating it advances the stored rank.
- Adds optional automatic attacks for the currently selected boss, battle journal, and reward log.
- Persists rank progress and boss state in the existing `systemData` record.
- Pre-caches boss artwork in Service Worker cache `system-cache-4.35`.


SYSTEM 4.37: Removed the BOSSES card from the Training hub. Boss trials remain available in the Rank section. The remaining five training categories are displayed with the final Meditation tile centered.
