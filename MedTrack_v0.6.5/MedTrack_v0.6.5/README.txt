MedTrack v0.6.3 — Item editing fix
Fixed an incorrectly escaped expiry-date validation pattern that prevented saving item edits when an expiry date was present. Complete all edit prompts to save; Cancel discards changes. Storage key and appearance preferences unchanged.

MedTrack v0.6.2 modular prototype

WHAT'S NEW
- Expandable prescription section on each inventory item.
- Prescription records include verified instructions, schedule type (Fixed / PRN), start/end dates, source, verifier and verification date.
- Saving a changed prescription creates a new version and keeps the previous version for reference.
- Dashboard warnings: out of stock, low stock, expiring soon (within 30 days), and expired.
- Per-item low-stock thresholds and an optional expiry date.
- Existing stock movement history, search, sorting, custom units and decimal quantities are retained.

INSTALL / MIGRATION
1. Keep your v0.4 folder as a backup. Do not overwrite or delete it.
2. Extract this ZIP into a NEW folder.
3. Open the extracted folder in VS Code.
4. Start it using Live Server. Do not double-click index.html; JavaScript modules need a local web server.
5. To see existing inventory, use the same browser profile and same Live Server origin (same address and port) as v0.4. The storage key "medtrack-v02" is deliberately unchanged.
6. Test with fictional data first.

HOW TO USE
- Add Item: set an optional low-stock threshold (default 5) and optional expiry date.
- Edit: change the item's name, quantity, unit, threshold or expiry date.
- Prescription details: expand the section on an item, enter the verified record, and save. Each later save creates a new version.
- Previous prescription versions can be viewed from the button shown after a record has been updated.

IMPORTANT LIMITATIONS
- Data remains in this browser's localStorage. There is no login, cloud sync, or multi-device sharing yet.
- This is a prototype, not a medication decision tool. It does not calculate doses, recommend medication use, or automatically deduct stock from prescription instructions.
- Prescription information must be transcribed and checked by a responsible adult/caregiver against the current authoritative prescription or label. Do not rely on a photo or this app to identify medicine or determine instructions.
- Expiry alerts depend on the date entered by the user. This version tracks one expiry date per inventory item, not separate expiry dates for different batches.
- Low-stock warnings use a manually configured threshold; there is no usage forecasting yet.
- Use fictional test data during development. Do not enter real medication or personal health information into this prototype.
- Keep a separate backup of important data. localStorage can be cleared by the browser and is not a cloud backup.

DATA COMPATIBILITY
- Existing v0.4 items are migrated when loaded. Missing thresholds default to 5; missing expiry dates become blank; prescription fields start empty.
- Existing storage key "medtrack-v02" is retained to preserve the same-browser inventory.


V0.5.1 PRESCRIPTION FORM IMPROVEMENTS
- The prescription section now clearly says whether a record exists.
- The add/edit form is collapsed until opened.
- Instructions, schedule, dates and adult verification are explained in plain language.
- Previous versions are shown in an expandable history section instead of a long alert.
- Existing prescription records and the localStorage key are preserved.

V0.6 VISUAL REDESIGN
- Dashboard, Inventory, History and Settings navigation.
- Pastel light/dark themes; separate medtrack-theme preference.
- Dashboard counts items and warning types instead of adding unlike units.
- Inventory category/status filters and compact cards; existing prescription forms retained.
- Combined stock history for current items; deleted items retain the existing deletion behavior.
- Optional JSON backup export in Settings (no import interface yet).
- Existing storage key, schema and stock/prescription modules unchanged.
- Existing prompt-based editing and stock movements remain in this release.


v0.6.2 validation patch
- Optional fixed schedule requires both a positive decimal amount and unit, or neither.
- Amount must be at most 1,000,000,000,000 and 40 characters. This is a technical input limit, not a medical safety limit. Scientific notation is not accepted.
- Invalid existing schedules are flagged, with original values and history preserved. Correct them against the verified label.
- PRN hides and clears structured schedule fields when saving, as before.
- Storage key and inventory schema remain unchanged.


NEW IN v0.6.2 — Make It Yours
Settings > Appearance: presets, custom colours, gradients, rainbow, OLED black, system mode, corner roundness, animations and separate warning colours. Preferences use medtrack-appearance-v1 and medtrack-theme; inventory still uses medtrack-v02. Reset appearance does not reset inventory.
Date fields have a wheel-style scrollable list picker (day/month/year) plus native manual entry. The year list normally spans 1900–2100 and preserves a selected legacy year outside that range. Existing item Edit uses the original text prompts.
Quantity and schedule limits: 1 trillion; inventory retains three decimal places. The schedule amount remains limited to 40 characters. Names 500, units/categories 250, instructions 20,000, source 2,000, verifier 500, stock notes 5,000. Text entry forms display character counters; native prompts do not. Limits are technical, not medical.
Testing: JavaScript syntax and core validation/movement/prescription checks passed. Browser navigation was blocked by the test environment; interactive UI requires manual verification. Fictional test data only.

NEW IN v0.6.3 — Colours in Motion
- Themed item edit, stock movement, history and deletion dialogs; inline errors keep inputs intact. Edit also supports category and the existing date wheel.
- Theme gallery applies a complete derived palette; custom colour wheel, HEX entry, brightness, favourite swatches, named saved themes, individual colour resets and contrast warnings.
- Rainbow colours extend to inventory cards, buttons and navigation. Moving background/header gradients have adjustable duration, optional frosted glass and reduced-motion support.
- Warning colours remain independently configurable, and can be locked across presets. Inventory key and numerical/text limits unchanged.
- Limitations: colour editor supports HEX (not RGB/HSL text inputs), two gradient colours (rainbow is fixed), no theme import/export or undo/redo. No full browser verification: local navigation blocked by test environment. JavaScript syntax checks passed. Fictional data only.

v0.6.4 update
- Collapsible appearance settings and item action menus; full coordinated preset palettes, random preset selection, text size, spacing and inventory layout.
- Gradient angles with 15 degree quick picks, repeating linear/radial/conic/stripes, up to 12 extra colours. Positive integer repetition counts are stored as text; 500 or more render a solid average RGB colour. Animation is optional.
- Local wallpapers and item reference photos in IndexedDB, JPEG/PNG/WebP/GIF/AVIF, maximum 20 MB per file and 40 megapixels. Animated image playback depends on the browser. No OCR. Photos can be enlarged, removed and set as cover. Wallpaper fit and dimming; optional glass blur.
- Text JSON backups contain inventory/history and appearance settings, no image bytes. Full ZIP backups include supported local media, up to 500 MB. Restore accepts prior inventory JSON arrays and this version's own uncompressed ZIP format. Text restore retains existing local image records; full restore replaces them. Export a backup before restoring. Deleting an item does not automatically purge its photo records from local storage; orphaned photos are excluded from export.
- Local browser only. Keep the same origin and browser profile. Prototype for fictional data; no clinical validation.
- Syntax and isolated gradient/ZIP tests, not end-to-end browser verified in this environment.

v0.6.5 — usability and early PWA support
Global search (Ctrl/Cmd+K), clickable contextual help, FAQ, glass opacity 0–100%, outline settings, synchronised header, expandable long item names. Existing data keys unchanged. Warning cards, input fields and editing dialogs retain solid surfaces for readability.
Run with VS Code Live Server as before. For iPad/iPhone installation, deploy the contents of this folder to an HTTPS static host (not the ZIP itself). Open the URL in Safari > Share > Add to Home Screen. On desktop use the browser install menu. Service worker caches application files, not personal data; open online first and wait for Offline app files ready. After an update close all app tabs/windows and reopen to activate the new cache. Browser data belongs to the origin and profile; export a backup and import on the new device. Offline storage can be cleared by the browser or user; backups remain necessary. No login, sync or guaranteed reminders. Fictional test data only.
