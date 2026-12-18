# Leia’s Birthday Bingo 🎉

A single-page human bingo game for Leia’s birthday, styled in cocoa brown + pastel yellow. Each player gets a **3×3 card with 9 different prompts**, randomly picked from a pool of 25 and shuffled for their device. To claim a tile, you snap (or upload) a selfie with someone who fits that prompt and add their name. Get **three in a row** — row, column or diagonal — and head to the front!

![Leia’s Birthday Bingo preview](docs/preview.png)

## Run it

Requires [Bun](https://bun.sh).

```bash
bun install
bun run dev        # local dev server at http://localhost:5173
```

Production build + local server:

```bash
bun run build
bun run start      # serves dist/ at http://localhost:3000
```

Other scripts:

```bash
bun run typecheck  # TypeScript check
bun run preview    # Vite preview of dist/
```

The app is fully static after `bun run build` — the `dist/` folder can be dropped on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, etc.).

## Put it on GitHub

This folder is already a Git repository with an initial commit on `main`.

1. Create a new **empty** repository on [github.com/new](https://github.com/new) (no README, no .gitignore, no license — this project already has them). For example, name it `leias-birthday-bingo`.
2. Connect this folder to it and push:

```bash
git remote add origin https://github.com/<your-username>/leias-birthday-bingo.git
git branch -M main
git push -u origin main
```

### Automatic GitHub Pages deploy

The repo includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the app and publishes `dist/` on every push to `main`.

After your first push:

1. Open the repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. The workflow runs automatically (or trigger it from the **Actions** tab → **Deploy to GitHub Pages** → **Run workflow**).
4. Your game will be live at `https://<your-username>.github.io/leias-birthday-bingo/`.

Vite is configured with `base: './'`, so the same build works both at a GitHub Pages project URL and at a custom domain. HTTPS on GitHub Pages also means the live in-browser front camera works on phones.

## How the game works

1. **Each person opens the page** — their device deals a random card of 9 different prompts from the 25-prompt list. No logins, no lobby, no host dashboard.
2. **Tap a tile** to open the selfie sheet.
   - “Open camera” uses the device’s front camera (`getUserMedia`) with a preview and shutter.
   - “Upload photo” opens the phone’s camera/photo library (via a file input) or a desktop file picker as a fallback.
3. **Add the person’s name and claim the tile.** The selfie and name appear on the card, like the reference poster.
4. **Get 3 in a row** to trigger the BINGO celebration (confetti + overlay) and a persistent “Three in a row — head to the front!” ribbon. The host/crowd decides who got there first; the app is a personal card, not a centralized scoreboard.
5. **Tap a claimed tile** to view it, change the selfie or name, or remove it from the card.
6. **“New card”** deals 9 fresh random prompts. If you already have selfies saved, it asks for confirmation first and then clears the card.
7. **“How to play”** opens the rules sheet, including mini 3×3 winning-line diagrams.

The current card (prompts, selfies, names, progress) is saved in the browser’s IndexedDB, so refreshing or closing the tab keeps it. Nothing is uploaded to a server. Selfies are compressed to JPEG data URLs on the device before storage.

## The prompts

All 25 prompts live in [`src/shared/prompts.ts`](src/shared/prompts.ts). The game picks 9 of them at random (without repeats) for each new card. Bingo lines for the 3×3 board live in [`src/shared/bingo.ts`](src/shared/bingo.ts).

To reuse the game for a different birthday person:

1. Change `BIRTHDAY_NAME` (and the title/tagline) in [`src/config.ts`](src/config.ts).
2. Replace “Leia” throughout the prompts in `src/shared/prompts.ts`.
3. Update the bubble lettering in `src/components/BirthdayLogo.tsx` and the favicon in `public/favicon.svg` if desired.

## Project structure

```
.github/workflows/deploy.yml  GitHub Pages build + deploy workflow
docs/preview.png              README preview screenshot
index.html                    page shell + meta
server.ts                     tiny Bun static server for dist/ (production)
vite.config.ts                Vite + React config (relative base for GitHub Pages)
public/favicon.svg            pastel bubble favicon
src/
  App.tsx                  the single page: logo, heading, 3×3 board, BINGO! footer, modals
  styles.css               full brown + pastel-yellow design system
  config.ts                birthday person name + tagline (“an icebreaker for Leia’s big day”)
  hooks/useCard.ts         card state, random dealing, bingo detection, IndexedDB persistence
  lib/
    storage.ts             IndexedDB store with localStorage fallback
    image.ts               photo resize/compress + webcam frame capture
    utils.ts               small helpers
  shared/
    prompts.ts             the 25 prompts
    bingo.ts               3×3 winning lines, random board logic
    types.ts               shared types
  components/
    BirthdayLogo.tsx       vector logo lockup (speech bubble, bow, swing tag)
    Backdrop.tsx           fixed cocoa wrapping-paper + sparkles backdrop
    Tile.tsx               empty/claimed poster tile
    ClaimModal.tsx         camera/upload + name form, edit and remove
    HowToPlay.tsx          rules sheet with winning-line diagrams
    BingoOverlay.tsx       confetti celebration overlay
    Modal.tsx              accessible dialog shell (focus trap, Esc, scroll lock)
```

## Notes on cameras & phones

- Live in-browser camera (`getUserMedia`) requires a **secure context**: `http://localhost` is fine on a laptop, and any HTTPS deployment is fine on phones.
- On plain HTTP over a LAN (e.g. `http://192.168.x.x`), browsers block `getUserMedia`; the sheet explains this and falls back to **Upload photo**, which still opens the phone’s native camera/photo picker.
- Each phone gets its own random card, stored on that phone. To play again, tap **New card**.

## Design

- **Palette:** cocoa brown (`#2f1b11` → `#72513b` backdrop, `#4c2e1e` / `#3a2116` tiles and buttons) with pastel yellow (`#f7de97`, `#fceab8`, `#fff4d6`) borders, lettering, cards and confetti.
- **Type:** [Fraunces Variable](https://fonts.google.com/specimen/Fraunces) (display italic) + [Plus Jakarta Sans Variable](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (UI), bundled locally via `@fontsource-variable`.
- **Icons:** [Lucide](https://lucide.dev/).
- **Confetti:** [canvas-confetti](https://www.npmjs.com/package/canvas-confetti), disabled when the user prefers reduced motion.
- The 3×3 poster cards, pastel borders, speech-bubble logo, little swing tag, scattered sparkles/dots and big italic **BINGO!** at the bottom are all a nod to the original “well hello!” human bingo reference.
