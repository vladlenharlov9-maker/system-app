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


SYSTEM 4.28 — Stats reference match. Restores the wider character column, keeps all five attribute labels on one line, adjusts the header/emblem and refines progress/info spacing for iPhone. Preserves `systemData` and existing navigation.
