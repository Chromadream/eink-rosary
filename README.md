# Rosary

A minimal rosary for phones and e-ink readers. One prayer per screen, in English
and Indonesian. After the first visit it works fully offline.

## Use

- The start screen sets the language and the mysteries, with those of the day already
  chosen. It appears whenever no rosary is in progress.
- Tap the prayer or **Next** to move on, **Back** to return. Your place is saved.
- Keys: Right/Left arrows, Space, and Page Up/Page Down. Page keys show the rest
  of a long prayer before moving on. A line above the buttons means there is more
  text below.
- **Settings:** theme, and two separate switches for the words of the prayers and
  the words of the Hail Mary. **Start again** returns to the start screen, to change
  the language or the mysteries. Your place is then lost.
- On an e-ink device, choose the **E-ink** theme. Browsers cannot detect e-ink.

## Develop

Needs Node 22.12 or later, and Google Chrome for the browser tests.

```sh
npm install
npm run dev
npm test            # unit tests
npm run test:e2e    # builds, then tests in Chrome
npm run build       # static site in dist/
```

Host `dist/` on any static server, in any folder. Offline use needs HTTPS
(`localhost` also works).

Every push to `main` is tested, then deployed to GitHub Pages at
<https://chromadream.github.io/eink-rosary/>.

## Structure

- `src/core/`: prayer order, mysteries by day, saved data. No DOM, no text.
- `src/locales/`: one file per language, loaded only when active.
- `src/themes/`: one stylesheet per theme, loaded only when active.
- `src/ui/`: screens. Settings and the bead indicator load on demand.

The service worker caches all of these in the background, so switching works
offline. The app looks for a new version when it is opened or
returned to, and applies it on the start screen, never in the middle of a rosary.

### Add a language

1. Copy `src/locales/en.ts` and translate it. `form` sets the order of prayers
   and can differ between languages.
2. Add an entry to `LOCALES` in `src/locales/index.ts`.

### Add a theme

1. Add a stylesheet to `src/themes/` that sets the same variables as `light.css`.
2. Add an entry to `THEMES` in `src/themes/index.ts`. Set `beads: false` to leave
   out the bead indicator.

The unit tests check every registered language and theme.

## Prayer texts

Each text has its source noted next to it in `src/locales/`. The Indonesian texts
are the wording in general use, which has no clear attribution. They were copied
from eKatolik, with *Terpujilah* added after every *Kemuliaan*.
