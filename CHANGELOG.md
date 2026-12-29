# Changelog

## Unreleased

- Replaced the page-turn sound (`page-flip.mp3`) with a new, shorter one made for this project; the previous third-party recording is no longer included. A deployment that serves the default `soundUrl` must upload the new file.
- The page-turn sound now starts with the turn animation instead of after it. A dragged or jumped page still sounds when it lands.

- Fixed type declarations for `moduleResolution: node16` and `nodenext` (#29). Relative imports in the published `.d.ts` files now carry explicit `.js` (or `/index.js`) extensions, so `FlipbookEngine`, `VERSION`, the option types and every entry point (main, core, plugins, React, Vue) resolve instead of silently becoming `any`, and `skipLibCheck: false` no longer fails with TS2834. `check:dist` now fails when a declaration has an extensionless relative import, and the new `check:types` (in CI and before publishing) installs the packed package into a consumer project and type-checks every entry point, including React and Vue, under `nodenext` and `bundler` with `skipLibCheck` off; it fails when an export resolves to `any`.
- Drawing, slice 3 of 3 (the tool panel). With the `drawing` option on, the toolbar gets a Pen button that turns drawing mode on and opens a panel in the reader's theme (light and dark, `--flipbook-*` variables): Highlight or Board pen, colour swatches (`drawing.colors`, default yellow, green, cyan, pink, red and black), opacity 10 to 100 % (highlight starts at 50 %), width (highlight 15 px, pen 3 px), a live preview, an eraser toggle, undo, redo, Clear page with a confirmation step, and close. Every control goes through `setDrawingTool`. The panel is keyboard reachable with labels, takes focus when it opens and gives it back to the Pen button, `Escape` cancels a pending clear and then closes it, and on phone width it is a compact bottom sheet. Texts are in the Turkish and English locales (other locales fall back to English). The page arrows and the toolbar page buttons still turn pages in drawing mode, and a page change flushes pending saves. The default colours changed from the slice 1 list (cyan `#00bcd4`, red `#f44336`) to the list above. New guide `docs/drawing.md` with a provider example for a REST backend; the API reference drawing section and `frameworks.md` are complete.
- Drawing, slice 2 of 3 (the drawing layer; the tool panel is still to come). Every page gets an SVG layer above the image and below hotspots that draws the strokes from the store in normalised page space, with highlights multiplied into the page at their opacity and pens opaque; only the visible spread and its neighbours keep strokes in the DOM. With drawing mode on, one pointer draws (Pointer Events, pointer capture, coalesced events, live preview, simplified on release), the eraser removes a stroke on tap or drag, and page turns, swipes, corner folds, double-tap zoom, text selection, note placement and auto play are off. A second finger drops the stroke and goes to the pinch zoom and pan as before, a touch is ignored while a pen is in use, and Escape leaves drawing mode. New methods `setDrawingTool` and `getDrawingTool` (also in the `drawings` plugin API) and the exported `FlipbookDrawingToolState` type.
- Drawing, slice 1 of 3 (no UI yet, off by default). New options `drawing`, `drawingProvider`, `drawingStorage` and `documentId`; a stroke model with normalised 0..1 points, validation and Ramer-Douglas-Peucker simplification; a `FlipbookDrawingProvider` interface (`load`, `save`, optional `clearPage`, all with an `AbortSignal`); lazy per-page loading, optimistic add and remove with rollback on a failed save, debounced batched saves (about 800 ms, flushed on page change and destroy), undo and redo, and memory or `localStorage` storage when there is no provider. New events `drawingChange`, `drawingError` and `drawingModeChange`, and methods `setDrawingMode`, `isDrawingMode`, `getStrokes`, `addStroke`, `removeStroke`, `clearStrokes`, `undoStroke` and `redoStroke`. Without `drawing` nothing changes. The drawing layer and tool panel follow in the next slices.
- Image tiers, off by default. A page may now carry an optional `large` image next to `normal`, `low` and `thumb`; it falls back to `normal`. The new `imageTiers` option (`true` or `{ zoomThresholds, narrowMaxWidth, select }`) chooses the tier from screen width and zoom with one shared decision for single-page and two-page views: narrow screens show `low` while unzoomed, and `large` loads only on the zoomed page above the upper zoom threshold. The choice is re-applied on a debounced width change or rotation (height-only changes are ignored), and images are swapped only after a pinch gesture has ended. Without `imageTiers` nothing changes. `imageTiers` is accepted by the React and Vue wrappers and by `updateOptions` through the iframe bridge (a `select` function cannot cross the iframe).
- Fixed swiping from a page arrow. A horizontal swipe that starts on the previous or next arrow is now a page swipe and turns the page, as it does on the page itself; before, the touch was treated as a button press and nothing happened. A plain tap still activates the arrow once.
- React and Vue wrappers now forward every public engine event, not only `pageChange`: `init`, `zoomChange`, `thumbsToggle`, `tocToggle`, `singlePageModeChange`, `orientationChange`, `progress`, `error`, `deepLinkChange`, `bookmarkChange`, `noteChange`, `searchChange`, `searchProgress`, `hotspotActivate`, `hotspotOpen`, `hotspotClose`, `annotationActivate` and `annotationChange`. React takes `onError`, `onHotspotOpen` and so on as props (always the latest callback, no re-subscribe per render); Vue emits `error`, `hotspotOpen` and so on, usable as `@error` and `@hotspot-open`. They are not engine options and are not passed to the engine.
- New `PageSource` interface and `pageSource` option. The engine now opens a document URL through a page source (page count and sizes, page images, text, search with highlight rectangles, destroy). The default is the existing PDF.js renderer, so `pdfUrl`, image mode, the `pdfRender*` options, `pdfWorkerSrc` and the browser build behave as before. A custom source can serve pages from a backend. The interface types are exported; the iframe bridge cannot pass a `pageSource`.
- PDF.js is loaded with a dynamic `import()` only when a document URL is opened, so importing the package in Node or during server-side rendering no longer throws `DOMMatrix is not defined`. The browser (IIFE) build still reads the `pdfjsLib` global.

## 1.2.7 - 2026-11-04

- Fixed pinch-out and panning on phones in single-page view. The previous and next arrows sit at mid-height on both edges, which is where two fingers land when a zoomed page is pinched back out. A finger that starts on an arrow belongs to the button, not to the page, so the pinch was ignored and the page stayed zoomed. In two-page view the book sits higher, which is why the same gesture worked there. While the page is zoomed the arrows are now hidden and let touches through; they return at the fit zoom level.
- The version is now readable from the package: every bundle starts with a `FlipbookEngine vX.Y.Z` banner taken from package.json at build time (the source headers used to say `v1.0.0` in every release), and the reader exposes it as `FlipbookEngine.version`, `engine.version` and the `VERSION` export. `npm run check:dist` fails when the bundle does not carry the package version.
- React and Vue wrappers:
  - A re-render no longer re-sends every option. Only changed options reach the engine, so a parent that re-renders on `onPageChange` no longer resets the reader's bookmarks, notes, thumbnail rail or single-page layout back to the props.
  - A new `pages` array with equal contents no longer reloads the whole book (the documented inline `pages={[...]}` did that on every render). A real change in a page or in `pdfUrl` still does, including an in-place edit in Vue.
  - React: `onPageChange` is always the latest callback, not the one from the first render.
  - Vue: engine options now work as plain props (`:allowDownload="false"`, `show-thumbs`), as the README always showed; before, they were ignored. `class`, `style`, `id` and other attributes go to the host element. The `options` object still works and wins over a plain prop.
  - Both refs gain `getCurrentPage()` and `getTotalPages()`, which the documentation already used.
  - Peer ranges now match what the wrappers need: React 16.14 or newer (the build uses `react/jsx-runtime`) and Vue 3.2 or newer (`expose`).
- Documentation and examples:
  - `basic.html` and `dark-theme.html` could not run: they used the browser bundle without loading PDF.js (`pdfjsLib is not defined`) and then called `new FlipbookEngine(...)` where that global is a namespace (the class is `FlipbookEngine.FlipbookEngine`). They now use the ES module build with an import map, like `note-ux.html` and the README. `dark-theme.html`, the README and `theming.md` used CSS variable names that do not exist; they now use the `--flipbook-*` names, and the `cssVariables` example is valid JavaScript.
  - The CSS import is `flipbookengine/styles.css`; `flipbookengine/dist/...` is not exported by the package.
  - `frameworks.md` is rewritten: props, ref methods, what a re-render does, and that the viewer must be loaded on the client only in server-rendering frameworks (PDF.js reads browser globals when it loads).
  - The API reference lists the options, methods and events that were missing (`singleMode`, `autoPlay`, `pdfRender*`, `pdfWorkerSrc`, `onDownload`, `plugins`, `setPages`, `nextPage`, `prevPage`, annotation and plugin methods, `searchChange` and others), fixes a misplaced event payload and a paragraph that was in Turkish.
  - The release checklist describes the real flow (GitHub Release, trusted publishing); CI and the release workflow run `check:dist`.
- Double-tap zoom, wheel, mouse and trackpad behave as before.

## 1.2.6 - 2026-11-03

- Smooth touch pinch-zoom and pan. The point under the fingers now stays under them, adding or lifting a finger no longer jumps, and the gesture runs without rebuilding or re-rasterising the page on every frame:
  - In single-page mode every pinch frame rebuilt the whole page (image, text layer, hotspots), because the page view read the zoom state; it now rebuilds only on a page change and swaps the image to full quality when zoom turns on.
  - The zoom anchor used the parent box centre instead of the zoomed element's own centre, so in single-page mode (and when scrolled) the page drifted away from the fingers. The element's untransformed centre and size are now read once when a finger goes down, never during the move.
  - While fingers are down the zoomed element keeps one composited layer (`will-change: transform`, removed when the gesture ends), so scale steps reuse its texture.
  - Lifting one finger of a pinch keeps panning with the other; putting it back continues the pinch from the current view.
  - A pinch can no longer turn the page: page-flip forgets the first finger when the second lands, and the rest of the gesture is never read as a swipe or a tap.
- The pinch and pan math is a small pure module (`src/core/zoomMath.ts`) with tests. Double-tap zoom, wheel, mouse, trackpad and the public API are unchanged.

## 1.2.5 - 2026-11-03

- Release workflow publishes through npm trusted publishing (OIDC) instead of an access token. No code changes.

## 1.2.4 - 2026-11-03

- CSP: the reader no longer uses `style.cssText` or `style` attributes. Every dynamic style is set per property (`el.style.x`), so the package works under a nonce-only `style-src` without `unsafe-inline` or `unsafe-hashes`. Behaviour is unchanged.
- A test (`tests/csp-safe.test.ts`) fails on `cssText`, `setAttribute("style"` and `style=` in markup strings.
- Fixed pinch-zoom on touch devices: on an already zoomed page the pan offset was not scaled with the zoom ratio, so every pinch step jumped. While zoomed the reader now sets `touch-action: none` so the browser does not pan or zoom the page itself.

## 1.2.3 - 2026-10-28

- Fixed hotspot changes at runtime not showing in double-page layout: `updateOptions({ hotspots })` redrew the single-page view but the spread pages, built once, kept the old hotspots. The hotspot layer now follows the list on every page.
- New `engine.setHotspots(list)`, the same as `updateOptions({ hotspots })`. Removing the open hotspot closes its popup and emits `hotspotClose`.

## 1.2.2 - 2026-10-28

- New `showShare` option (default `true`): `false` hides the Share command in the toolbar and the overflow menu, so a host can offer sharing only to some readers (for example teachers). It can be switched with `updateOptions`; `sharePage()` keeps working for the host.
- New `engine.pointToPage(clientX, clientY)`: returns the visible page under a viewport point and the position on it (`{ pageIndex, x, y }`, 0..1) or `null`, in single and double layout and while zoomed.
- Hotspots take `className` (extra classes on the `.bk-hotspot` button) and `data` (`data-*` attributes); invalid class names and keys are dropped.
- New events `hotspotOpen` and `hotspotClose` (also forwarded through the iframe embed bridge). `hotspotActivate` stays.
- Stable class names for host styling are documented in docs/theming.md.
- Test stability: the React wrapper tests wait for the pages instead of a fixed 100 ms, which failed on a loaded machine and could stop `npm publish`.

## 1.2.1 - 2026-10-27

- Fixed returning from single-page to two-page mode inside hosts whose own stylesheet has a `.bk-book` rule (SmartLearn shelf cards): switching hid the book by rewriting its style attribute, which dropped the inline width page-flip had set, so the host rule shrank the book and page-flip fell back to one small portrait page. The book is now hidden by a class, and its sizing rule is scoped under the sizer.
- Phone toolbar: every command shares the second row in equal widths (40px high), so the row never overflows and the overflow menu (…) stays on screen; with the single-page toggle back in the toolbar the fixed eight-column grid pushed the menu to a hidden third row.

## 1.2.0 - 2026-10-27

1.1.2 was never published; its changes ship in 1.2.0.

- Hotspots can embed YouTube and Vimeo videos: `media: { type: 'embed', src }` takes a watch, share, shorts or embed link, and a YouTube or Vimeo link given as `type: 'video'` is embedded too. Players load lazily from youtube-nocookie.com or Vimeo with do-not-track, in a sandboxed iframe that allows fullscreen but no popups or navigation, so readers stay in the viewer; a `t=` / `start=` time is kept. Other hosts are never framed and show as a link. The popup widens to 420px for a 16:9 player. `resolveEmbedUrl` is exported.
- Fixed returning from single-page mode to the two-page spread: the hidden book measured zero width, the page-flip library fell back to portrait and the viewer stayed at single width on the wrong page. Orientation is reset when leaving single mode, relayout is skipped while the book is hidden and the reader page is re-applied after every relayout.
- Fixed the reader jumping back to an earlier page when entering or leaving fullscreen (or resizing) in single-page mode, caused by the hidden library overwriting the current page.
- The single-page toggle stays in the toolbar instead of the overflow menu.
- Fixed a blank spread after switching from single-page to two-page mode or jumping to a page that was not on screen yet: the lazy loader replaced the rendered PDF page with its empty placeholder. Leaving single-page mode also no longer turns an extra page.
- The notes and search panels are more compact: 300px wide, smaller tabs, add button, note field and list items (touch screens keep 40px targets).
- The note colour palette is on by default (five `DEFAULT_NOTE_COLORS`); pass `noteColors: false` to hide it. Swatches are smaller (20px, 32px on touch).
- Coordinate-note pins default to 10px with a thin 1px accent ring when hovered or active.
- Reopening a document returns to the last page read on this device (`rememberPage`, on by default, keyed by the source URL or a given document key); `startPage` opens at a host-saved page, for example one stored from `pageChange`. Double-page layout shows the spread that contains it. The thumbnail rail now scrolls to the active page.
- Leaf edges beside the open spread: their total thickness follows the page count and each side shows its share of read and unread pages. They scale with resizing and zoom; hide them with `.bk-page-stack { display: none; }`.
- Search highlights sit on the word: boxes cover the ascent and descent from the baseline and use proportional glyph widths. New default style `highlight` paints a semi-transparent marker over the word; `underline` (3px, below the word) and a larger, softer `bubble` remain; all follow `--flipbook-search-highlight`.
- Note colour swatches show their name in a small bubble on hover or focus; without a host label they read "Group 1", "Group 2" (Turkish "1. Grup").
- Security: hotspot and gallery links and the default PDF download only accept relative, http(s), mailto and tel URLs; `javascript:`, `data:` and other schemes are dropped. The download opens with `noopener`. `safeLinkUrl` is exported.
- Fixed a hotspot click also turning the page when the hotspot sits on the right-hand page; the press no longer reaches page-flip.
- Thumbnails are 10% smaller.
- `background.light/dark.image` also accepts CSS gradients and inline SVG markup.
- Form fields (search, note editor, note group selects and rich note editors) show focus with a flat 1px accent border instead of a glow and an outer outline ring.
- The viewer no longer collapses when its host element has no definite height: it has a 390px minimum (`--flipbook-min-height`) and falls back to 80dvh, so it follows the viewport at any browser or OS zoom level.

## 1.1.1 - 2026-10-26

- The 1.1.0 npm tarball was published with a stale `dist` that lacked the 1.1.0 code and types. 1.1.1 ships the same features rebuilt: `prepublishOnly` now cleans and rebuilds `dist` and runs `check:dist`, which fails the publish when the build is missing, older than the sources or lacks the new public names. Screenshots under `docs/screenshots` are no longer packed.

## 1.1.0 - 2026-10-26 (use 1.1.1; its npm package had a stale build)

- Search providers can report indexing progress through an optional fourth `reportProgress({ completed, total })` argument; the engine emits a `searchProgress` event and the search panel shows a progress bar while the search runs.
- Optional `optimisticNotes` mode: page notes and coordinate notes appear immediately, are persisted in order in the background and roll back to the last saved state when the host rejects the save.
- Coordinate-note pins are smaller (14px by default) and sized with the `notePinSize` option or the `--flipbook-note-pin-size` CSS variable.
- Search hits draw one clean mark instead of a strike plus a bubble; `searchHighlightStyle: 'underline' | 'bubble'` (default `underline`).
- Hovering, focusing (or tapping, on touch) a note pin shows the note in a speech-bubble popover; Escape closes it.
- Note colours and groups: `noteColors` (`true` for five defaults), `noteGroups`, `noteGroupProvider`; annotations carry `color` and `groupKey`; palette and group picker in the note editor, group label and filter in the notes panel. Everything stays off when the options are absent.
- Touch and keyboard polish: double-tap zoom, Safari pinch gestures, pan limited to the zoomed page, stale pan offset cleared when pinching back to 1x, arrow keys pan a zoomed page, PageUp/PageDown in the shortcut help, tab roles with arrow keys in the notes panel, Escape closes one layer at a time, pin bubble closes on an outside tap and stays open while the pointer moves into it, haptic tick on long-press note placement, safe-area insets for notched devices, note editor kept above the on-screen keyboard.

## 1.0.3 - 2026-10-24

- Fixed placing coordinate notes on Node 18 and on pages served over plain HTTP, where the browser or runtime has no `crypto.randomUUID`; the viewer now falls back to a generated note id.

## 1.0.2 - 2026-10-24

- Native backend search, page-note and coordinate-annotation providers, including multiple note markers per page and host-owned persistence.
- Optional restricted rich-note editor factory and validated structured-note rendering; native note list, marker popups, edit/delete and failed-save draft retention.
- Responsive native panels and More actions menu, localized keyboard help, focus restoration and gesture isolation for notes, zoom and page navigation.
- Optional backend text-layer provider for image/WebP books, with schema v1 normalized logical-page runs and UTF-16 offsets.
- Bounded current/adjacent-page loading, abort/stale-response isolation, defensive geometry validation and opt-in native text selection.
- Isolated page images from host padding/margins so normalized overlays align with the complete page viewport.
- Select-text command in the native More actions menu; Escape exits selection without hijacking page flipping or note gestures.
- Backend search highlights continue to work independently of a text layer. OCR, persistence and search indexing remain host responsibilities.
- Muted toolbar and More-menu items no longer show a diagonal strike line; they are only dimmed.
- Toolbar play/pause and sound icons now switch by rendering a single icon instead of toggling two hidden ones.
- The bottom toolbar adapts its buttons to the available width.
- PDF mode renders the previous, current and next pages ahead of time (and the facing page in two-page view), so flipping shows pages without a blank flash; zoom reuses the rendered page image.
- Page overlays (text layer, search highlights, hotspots, note placement) are drawn only in single-page view where they belong; page images no longer use native lazy loading.
- The note popover is more compact, with smaller action buttons on mouse devices and touch-sized buttons on touch devices.
- Removed a duplicate region landmark around the viewer for cleaner screen-reader navigation.
- Fixed a type error in PDF page rendering when a rendered page has no image data.

## 1.0.0 - 2026-09-14

- first stable open-source release of the FlipbookEngine viewer
- added framework-agnostic plugin contract with install/uninstall lifecycle, typed events, toolbar buttons, panels, and namespaced APIs
- added independent `flipbookengine/core` and `flipbookengine/plugins/*` entry points for notes, bookmarks, TOC, search, annotations, hotspots, share, and deep links
- added runtime `getToc()/setToc()` APIs and origin-validated iframe TOC read/update commands
- added interactive hotspot overlays with image/video/audio previews, selectable image galleries, and commerce/product links
- added plugin and embed regression coverage; full suite passes 84/84 tests
- documented PDF outline extraction, OCR, analytics, backend rendering, and protected downloads as commercial/backend responsibilities
- breaking change: 0.x releases were alpha/beta and are not compatibility guarantees; applications should validate imports and options against the 1.0 API before upgrading
- 0.8.0 to 1.0.0 migration: documented public entrypoint changes, explicit plugin activation/deactivation, nested TOC/embed APIs, expanded hotspot payloads, and the unchanged image-mode search limitation
- added an origin-validated iframe embed bridge with parent-side command and event helpers
- added opt-in deep links, localized share controls, host-managed bookmarks and notes, and their regression coverage
- added localized notes toolbar/editor; persistence remains with the host application

## 0.8.0 - 2026-09-14

- added precise PDF.js text-match rectangles and logical left/right split-page mapping
- replaced full-page search tint with lightweight text-position highlights
- hardened DOMWise search result rendering so result buttons are not stringified
- unified search and note focus styling with a single thin accent border and glow
- disabled text search in image/WebP page-list mode with localized explanation; download URL handling remains independent
- added localized image-mode messaging and regression coverage

## 0.6.5

- added automatic A3 landscape PDF splitting with configurable auto, single, and split modes
- added source-page-aware lazy rendering for split PDF pages
- added optional light/dark viewer backgrounds and responsive presentation gutters
- enlarged the opt-in thumbnail rail and moved page labels into transparent, high-contrast overlays
- kept thumbnail labels black in both themes and preserved a thin neon selected state
- enabled native mobile scrolling to avoid non-cancelable touchstart interventions
- fixed single-view PDF hydration after switching from spread mode
- added regression coverage for PDF splitting, backgrounds, presentation layout, and PDF hydration

## 0.6.0

- added a localized, theme-aware Table of Contents panel with nested host-provided page entries
- added TOC visibility events, page navigation, normalization, accessibility, and regression tests

## 0.5.4

- restored the modular FlipbookEngine source line after an unreleased post-0.5.3 source regression
- hardened engine lifecycle cleanup, locale API compatibility, and PDF render error propagation
- added regression coverage for the fixes above
- The published 0.5.3 package remains valid; upgrade to 0.5.4 or later for the fixes in this release. The post-tag source regression was not published to npm.

## 0.5.3

- pinned the jsdom test dependency to a Node 18-compatible release so the full CI matrix runs consistently



## 0.5.2

- restored the domwise project acknowledgement in the package README
- kept commercial backend roadmap details separate from the open-source viewer documentation



## 0.5.1

- removed maintainer-only npm publishing instructions from the package README
- clarified the open-source viewer and commercial backend roadmap



## 0.5.0

- added on-demand PDF page rendering with first-page readiness and next-page prefetch
- added bounded per-instance PDF render cache via `pdfRenderCacheSize`
- added React/Vue wrapper, browser E2E, and large-document regression coverage
- added reduced-motion support for JavaScript page turns and CSS transitions
- removed test exception suppression so asynchronous teardown failures surface



## 0.4.0

- externalized PDF.js as an npm dependency with consumer-provided worker configuration
- fixed PDF-only initialization when `pages` is omitted
- isolated engine state and lifecycle cancellation per instance
- aligned framework wrappers, events, options, fullscreen, audio, and download controls
- added progressive image quality loading and bounded PDF rendering with cancellation
- added accessibility semantics, structured PDF progress/error events, and expanded regression tests
- added CI dependency audit, reproducible package verification, and provenance-enabled release workflow

## 0.1.0

- renamed public product identity to FlipbookEngine
- introduced dual-license documentation structure
- prepared package metadata for public distribution
- preserved legacy `BizekaFlipEngine` compatibility alias
- added contribution, security, and trademark policy documents
