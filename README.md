# Local Brain

**Website** [localbrain.adnannaous.chatgpt.site](https://localbrain.adnannaous.chatgpt.site)

## Native apps and mobile web

The same workspace UI is bundled with Rust and Tauri 2 for Windows, macOS, Android and iOS. Its IndexedDB workspace lives in the native app. Use the complete ZIP backup and restore actions to transfer canvases and originals between the website and the app. The native build runs without an account or a network connection for local files and editing. Linked sites and video embeds require a network connection.

On Android and iPhone, add the website to the Home Screen for an app window without browser tabs or the address bar. The canvas background extends to the screen edges. The system status and gesture areas remain managed by the OS.

The **Native builds** workflow checks the web build and creates Windows and macOS installers, a debug APK for Android, and an iOS simulator app from the same source. After a successful main-branch build, a new app version is published as one GitHub pre-release with all platform downloads. The live website is published through its hosting project. Windows and macOS builds use unsigned or ad-hoc signing. An installable iPhone release requires Apple signing and a provisioning profile.

For a local build, install Node 24, pnpm, Rust and the [platform prerequisites](https://v2.tauri.app/start/prerequisites/), then run `pnpm install --frozen-lockfile`.

| Platform | Build |
| --- | --- |
| Windows and macOS | `npx --yes --package @tauri-apps/cli@2.13.0 tauri build` |
| Android | Use SDK 36 and NDK 28.2.13676358. Run `npx --yes --package @tauri-apps/cli@2.13.0 tauri android init`, `node scripts/prepare-android.mjs`, and `npx --yes --package @tauri-apps/cli@2.13.0 tauri android build --debug --apk --target aarch64`. |
| iOS | On macOS, run `npx --yes --package @tauri-apps/cli@2.13.0 tauri ios init`, then `npx --yes --package @tauri-apps/cli@2.13.0 tauri ios build --debug --target aarch64-sim`. |
| Bundled UI only | `node node_modules/vite/bin/vite.js build --config vite.native.config.ts` |

## Share canvas context with an agent

Open **Files, export and backups**, then **Share with an agent**. Copy the displayed Markdown or download it for a client that accepts files. On a compatible browser, **Share with browser agent** exposes a read-only WebMCP tool for the displayed snapshot until sharing stops or the panel closes. The snapshot includes visible text, code, equations, reference links and connections between the included blocks.


A continuous workspace for drawing, documents, notes, code, equations, links and workflows. Pure white and AMOLED black themes; a compact menu and ruled home library.

## Current workspace

- 100 brush presets with smooth filled vector ink and pen pressure. Area erasing splits strokes, with whole-stroke mode and undo. Object layers, grouping, multiple selection, backgrounds and tags.
- 90 bundled font families, bold, italic and underline. 150 templates including diary entries. Fonts are locally served with license notices.
- PDF, Word, PowerPoint, Excel and text previews open on the canvas. Nearby document pages render on demand. Office previews preserve content but complex formatting can differ; spreadsheets show cached values.
- One Upload files action for documents, editable code, inert HTML, images, audio, video and downloadable attachments up to 200 MiB. Large originals use bounded multipart upload.
- Scientific calculator in an isolated worker: degree/radian trigonometry, complex numbers, matrices, statistics, functions and root plots. Workflows export Mermaid and do not execute external services.
- IndexedDB autosave with small localStorage fallback; authenticated cloud records and originals are owner scoped. Revision conflicts keep both copies. Password protected complete ZIP backup uses AES-256.
- Two-finger pinch/pan, keyboard zoom, Space drag, duplication, undo/redo, and clean view. The bottom status bar is removed.

## Run and verify

Use `pnpm install`, then `node scripts/run-framework.mjs dev` or `node scripts/run-framework.mjs build`.

Run `node tests/verify.mjs`, `node tests/selection-verify.mjs`, `node tests/documents-verify.mjs`, `node tests/canvas-verify.mjs`, `node tests/sync-verify.mjs`, `node tests/refinements-verify.mjs`, `node tests/multipart-verify.mjs`, and `node node_modules/typescript/bin/tsc --noEmit`.

Browser checks cover the home library, templates, ink/erasing, fonts, calculator, audio, inert HTML, encrypted backup/restore, mobile layout and an actual 200 MiB video surviving reload. Stress fixtures cover 200 PDF pages, 50 slides and 100,000 spreadsheet rows. Multipart tests verify all 200 MiB using a streaming R2 adapter. Physical Wacom/phone behavior and two authenticated devices remain separate validation limits.

## Hosting and privacy

React/Vinext on Sites with D1 board JSON and owner-scoped R2 originals. The audience is public; personal cloud records require sign-in. Identity comes from trusted platform headers. Writes enforce origin, ownership, size, signature and schema checks. Imported HTML and code are never executed.

Visual exports include drawing and styled block content; complete backups retain original documents/media and editable workspace data. Standalone SVG font names may fall back on a machine lacking the chosen font. Deleted original assets remain available for undo/duplicate recovery.

No third-party runtime API key is required. The Sites helpers synchronize source and publish deployment archives. Migration `0001_storage_quotas.sql` adds owner allocation records without changing existing boards or deleting originals.

## Personal workflow update

The canvas rail contains Move, Pan, Write, Draw, Erase and Layers. The menu includes a searchable/downloadable shortcut guide and Made by Adnan Naous credit. Copy/cut/paste, selection grouping, quick menu actions and canvas navigation work with keyboard shortcuts while native text/media controls keep their normal input.

Drawing adds named layers with visibility, locking, opacity, blend modes, duplication, reordering and clearing. Area erasing uses the active layer. Pressure response, stabilization, line/rectangle/ellipse guides and pen-only navigation are adjustable. Wacom pen eraser and barrel buttons use standard Pointer Events; hardware and driver behavior still need physical verification.

Writing adds headings, lists, tasks, tables, safe links, alignment, word counts and find/replace. Utilities include Pomodoro, web search, unit conversion and study tools. Photo extraction is retired; previous extracted text remains recoverable.

Local saves include bounded recovery copies and an optional browser-approved Local Brain Personal folder with retained originals, latest workspace metadata and hourly session snapshots. Restore adds copies without replacing current boards. Browser Back returns to Home after exiting editors; pending device writes request the browser's leave warning. No browser can guarantee writes after a forced shutdown: maintain folder or complete ZIP backups.


## Tools and export update

The menu has square tool tiles, search, Attach / Tools / Workspace sections, pinned shortcuts, fit-board/fit-page and full-screen controls. Library rows have a delete action with confirmation. All controls are solid; old saved transparency and blur settings are ignored. The canvas remains pure white or black.

Voice recorder, scientific calculator, focus timer, stopwatch, unit converter, web search and local photo OCR can stay on the board. Drag their header, lock their position, collapse them or open a readable tool view beside code. Expressions, calculation history, memory and timer state are saved with the workspace.

Notes has a page navigator; each page contains text/tasks, code, equations and tables. Slash commands, Markdown selection formatting, fenced code, toggles, safe previews and find/replace are available. Canvas objects only appear there after Copy to Notes. Legacy dedicated note/journal workspaces migrate to the notes surface; canvas work remains separate. Notes can be copied back to the canvas.

Board settings add A4, worksheet, slide and drawing-ratio guides plus custom sizes. PNG and SVG export the whole canvas as one file, or a chosen page at its actual aspect. Raster exports scale within 16 megapixels and 8,192 pixels per side; a very large board becomes a readable-at-zoom overview rather than hundreds of zipped images. PDF is one multipage file. DOCX contains editable text/tables and image snapshots; XLSX retains worksheet formulas and board content; PPTX has editable text/tables and slide layouts. These are focused editors/exporters, not complete implementations of Office or Notion.

Brushes now have distinct ink, chisel, graphite, chalk, spray, wash, dots and ribbon tip geometry, with spacing, scatter, grain, angle, thinning and flow. Custom brushes persist locally and in complete backups, and each stroke keeps a settings snapshot. Hardware pressure comes from standard pen Pointer Events; mouse/finger input has a constant fallback. Brush sound is synthesized paper friction with pressure/speed variation, not recordings or physical haptics; it has mute and volume controls. Native Krita/Photoshop brush-file import and full pigment mixing are not implemented.

Cloud uploads enforce atomic per-owner limits of 20 GiB, 4,000 retained originals and eight active reservations. Legacy originals are counted and kept. Multipart state lives in token-bound D1 records; begin is idempotent, parts identify the upload generation, and successful abort/expiry cleanup releases reservations. Failed cleanup keeps its allocation for retry. Device copies remain available after quota or network errors. `tests/storage-quota-verify.mjs` uses real SQLite; multipart tests stream 200 MiB through R2 adapters. Live gateway authentication and external service lifecycle behavior still require deployment/device evidence.

Voice recording uses browser MediaRecorder after an explicit microphone action, with pause/resume, stop, discard, and a 15-minute limit. Audio originals are kept in IndexedDB, included in backups, and synced through the existing owner-scoped asset API. Microphone tracks stop on close; captured audio saves to its original board even if navigation changes. Save failures retain a downloadable recording. The Casio-inspired keypad keeps calculation, advanced, graph and history modes separate to avoid scrolling for normal calculations.

## One canvas workspace

Home opens every saved canvas, including retained notebook content. The application has one editing surface with Freeform, Document, Worksheet and Flow layouts. Changing layout keeps the underlying objects and can be undone. Old page IDs, text and original attachments remain available on the canvas and in backups.

Writing uses a rich text editor with headings, selection formatting, lists, checklists, links, code blocks, tables, find/replace, undo/redo, Markdown source and print/PDF. Rich formatting persists through closing and reload. Word export keeps editable rich blocks and tables; visual exports flatten writing and drawings. All interface controls use square white/black states, and the unsolicited workspace-ready toast is removed.

Tools has one scrollable discovery menu. Calculators, timers and other utilities run in a single canvas object. Controls can be pulled, styled and pinned; widgets resize in both dimensions and X removes pinned tools too. Click outside a menu to dismiss it. Zoom and Fit are in canvas navigation. New canvases start near the viewport and grow by small increments; image exports fit content unless full canvas is explicitly selected.

Files offers automatic file selection and PNG, PDF, SVG, DOCX, XLSX, PPTX, Markdown, text, CSV, Mermaid and editable ZIP backups. Settings has visible Favorite and Reminder completed switches. Flow ports support drag connections and tap-to-connect.

Regression coverage: tests/one-canvas-verify.mjs, tests/one-canvas.browser.cjs, tests/home-scroll.browser.cjs, tests/physical-tools.browser.cjs and tests/touch-controls.browser.cjs. Browser checks use real mouse events and emulated native touch on desktop, phone and tablet viewports; physical Wacom, Apple Pencil and device-specific acceptance are not established by emulation.

## Direct canvas editing and movable tool panels

Writing, sticky notes, code and equations edit inside the canvas. Advanced explicitly opens the larger editor. Core tool panels (Write, Code, Math, Draw, Erase, Move, Pan and Layers) can move, pin, resize and retain custom colors. The old full-width navigation bar is replaced by Quick controls above Files, including zoom, layouts, fit/fullscreen and Hide everything. Quick controls can also stay on the canvas.

Home actions have equal height, search spans the library, and each canvas card opens from its full area while Favorite, tags and Delete remain separate. Pinned shortcuts are icons with accessible labels. Default panels follow the canvas theme; custom colors keep matching contrast. Tools includes image import, a tally counter, dice/random choice and a guided breathing break. Dragging code/text onto an image attaches the block, preserving its content and original image.

Tests/freedom.browser.cjs covers direct editing, native touch tool pulling, code overlays on images, panel pinning, compact Quick controls, whole-card opening, dark code, counter state and reload at desktop, phone and tablet sizes. Advanced writing/export, Home scrolling and existing physical-tool regressions remain separate checks. Physical Wacom and Apple Pencil behavior still requires actual devices.
