# SOKRAT — Chapters in Stone

Static, bilingual (English + Arabic RTL) modeling portfolio. Plain HTML / CSS / vanilla JS — no build step, no dependencies. GitHub Pages ready.

```
index.html        English page (/)
ar/index.html     Arabic page (/ar/) — separately art-directed, same CSS/JS
css/style.css     all styles (mobile-first; EN + AR)
js/main.js        intro, scroll transitions, contact sheet, lightbox, video
assets/           img (responsive WebP), fonts (self-hosted woff2), video, og-image
```

## Deploy on GitHub Pages
1. Create a repo (e.g. `sokrat-portfolio`), upload everything in this folder (keep `.nojekyll`).
2. Settings → Pages → Deploy from branch → `main` / root.
3. Replace `https://YOUR-USERNAME.github.io/sokrat-portfolio/` with your real URL in: `index.html`, `ar/index.html` (canonical, hreflang, og:url, og:image, JSON-LD), `sitemap.xml`, `robots.txt`. (Find & replace across the folder.)
4. Using a custom domain or a user-site repo? Then the URL has no `/sokrat-portfolio/` part — everything else is already relative.

## Confirmed details
- Weight 63 kg, shoe size 45 EU, UGC sample: vertical 9:16, ~33 s, Arabic audio.

## Cinematic intro (video reel)
- First visit per session shows a full-screen edited reel made from original clips of the model, muted and looping, with the SOKRAT letters rising from a mask and an ENTER button. It stays until the visitor presses ENTER (or Esc). No audio, no libraries.
- Files: `assets/video/intro-desktop.mp4` (1600x900, three vertical 9:16 panels, centre dominant, sides dimmed and time-shifted) and `assets/video/intro-mobile.mp4` (720x1280). Posters: `assets/img/intro-desktop-poster.jpg`, `assets/img/intro-mobile-poster.jpg`. Both reels are 11.4 s and loop seamlessly (the last crossfade blends into the first frame).
- The `<video>` is created by JS only when needed, so returning visitors in the same session download nothing. If motion is reduced, data-saver is on, autoplay is blocked or the video fails, the poster is shown instead and ENTER works the same.
- Portrait tablets and ultra-wide screens use `object-fit: contain` so the footage is never stretched or over-cropped.
- Source clips and exact time ranges are listed in `assets/video/INTRO-EDIT.md`.
- Keyboard/screen-reader: modal dialog, page behind is `inert`, focus moves to `main` on entry. Skipped on language switch, on `#hash` links and after entering once (`sessionStorage sk-intro`).

## Motion / life
- Hero: slow background "breathing", pointer depth (name vs. photo move in opposite directions on desktop), pauses when off-screen. A slim marquee band follows the hero. Collage photos drift with gentle scroll parallax; the UGC phone floats. Everything is off under `prefers-reduced-motion`.

## Language toggle
- `index.html` (EN) and `ar/index.html` (AR) share `css/` and `js/`. The header button swaps languages in place and restores the current section and scroll offset (via `sessionStorage`), with a short fade.

## Image display
- Photos are never cropped to fit: full-bleed stages use a blurred backdrop plus a `contain` foreground, grids use natural 2:3 cards, and the statue and rooftop frames use `contain` in the contact sheet.

## Editing
- Contact: search `aboodyda35@gmail.com` and `sokrat_66`.
- Palette & fonts: CSS variables at the top of `css/style.css`. UGC red `#C8321D` is used only in the UGC section.
- Motion: stages (`.stage`) are driven by one scroll loop in `main.js`; everything respects `prefers-reduced-motion`. The intro (1.2 s, skippable) runs once per browser session.
- Photos are the original files, only resized/compressed (WebP). The hero uses a pixel-aligned cut-out of the same photo (`hero-cut-*.webp`) so the name sits behind the model — nothing is retouched.

## UGC preview (added in the review pass)
When the UGC phone scrolls into view, the first ~6 s of the sample (the talk-to-camera hook) loops **silently** as a live preview. Clicking play restarts the video from 0:00 with the original Arabic audio. Skipped under `prefers-reduced-motion` and Save-Data (the poster stays). The video file loads only when the section is visible.

## Forced dark mode (mobile browsers)
Some Android browsers (Samsung Internet, Chrome "Auto Dark Mode") invert light sections. The site declares `color-scheme: light dark` (meta + CSS) so the browser treats the page as already dark-aware and does not auto-invert it; with no dark styles defined, the page renders identically in both modes (verified by pixel diff in Chromium). Not tested on a real Samsung device.

## Mobile rendering load (review pass)
To avoid GPU/tile glitches on mid-range phones: CSS `blur()` filters were replaced by tiny pre-blurred images (`assets/img/bl-*.webp`, ~2 KB total), the animated `brightness()` filter became an overlay, `backdrop-filter` was removed from the header buttons, 3D transforms on reveal elements became 2D, and the hero/phone ambient animations run on desktop only.

## Image readiness (review pass 3)
Photos are no longer left to lazy-load on scroll: after the intro (or right away if skipped) the remaining lazy images are promoted to eager three at a time, in page order (skipped on Save-Data / 2G). A blurred backdrop (`.bl`) only fades in once its sharp photo has loaded and decoded, so a blur-only rectangle is never shown.

## Build check
`version.txt` and `?debug` (e.g. `.../sokrat-portfolio/?debug`) show the build of html / css / js and whether the blur layer is the new one. If it says MISMATCH, the repo holds files from different builds — upload the whole ZIP contents again. CSS/JS URLs carry `?v=BUILD` so browsers never mix cached versions.

## UGC player (root-cause fix)
Cause of the mobile flicker: the silent-preview feature added a `prev` class to `.phone`, which collided with an existing `.prev{display:none}` rule (contact-sheet preview). On narrow screens the phone became `display:none`, the IntersectionObserver saw it leave the viewport, removed the class, saw it return, re-added it… ~150 toggles per second. The preview was removed (no unexpected autoplay). The player is now an explicit, event-driven state machine (idle / loading / playing / error): the play overlay stays until the `playing` event, a failed `play()` or media error restores the button and shows a retry message, the observer only pauses (never resumes), `ended` returns to the poster for replay, the float animation is off while playing, and init is guarded against duplicate listeners. Add `?debug` to log player events in the console.
