# nonika.exe ♡

A decorated gaming profile: a Discord-style profile card in a gothic lace frame,
draggable NSO-style windows, a Windows-style taskbar, a `ranked.exe` app with the
League of Legends achievements, JINE, a Task Manager, and a pink pixel cat.

Built with Vite + React + TypeScript. Static site, deploys to Vercel as-is.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
npm run preview  # serve the production build
```

## Edit the content

Everything you'd want to change is in **`src/content/profile.ts`**:

| What | Where |
|---|---|
| name, handle, tagline, status bubble, bio, heart count | `profile` |
| avatar + banner collage photos | `profile.avatar`, `profile.collage` (null slots show decorative windows) |
| links | `links` |
| ranks (from Konect) | `ranks` |
| S-tier mains per game | `mains` |
| game collection | `games` (add your other games here) |
| gear | `gear` |
| music widget | `music` (set `src` to an audio file in `public/audio/` to make it play) |
| peak LP per server | `peaks` |
| League screenshots | `unlucky` (shown first) and `achievements` (Challenger → Grandmaster → Master) |

### Adding a League screenshot

1. Export it as WebP twice: a full size (≤1600px wide) into `public/images/lol/full/`
   and a small one (≤640px) into `public/images/lol/thumb/`, both with the same name.
2. Add `{ file: 'the-name-without-extension', caption: '…', account: '…' }` to the
   right tier in `achievements`.

### Webcam photos

`public/images/profile/cam-1.png` and `cam-2.png` are pixelated versions of the
Konect and guns.lol profile pictures, shown with crisp pixel scaling. Replace them
with any small (~176×132) image to change the stream.

## Structure

```
src/
  content/profile.ts        all editable content
  components/
    card/                   profile card (crest, lace, collage, avatar, music…)
    windows/                draggable windows + their panels (ranks, mains, setup…)
    shell/                  taskbar, START menu wiring, the ranked.exe app window
    desktop/                ranked.exe contents (webcam, peak LP, explorer, viewer), JINE, Task Manager
    hero/                   desktop icons, stickers, decorations, the pixel cat
    ambient/                splash, background, marquee, sparkle cursor, easter eggs
tools/pixelcat.py           draws the cat sprite sheet
public/
  decor/                    lace, bow and pattern SVGs
  images/profile/           profile pictures
  images/lol/{full,thumb}/  League screenshots
```

## The cat

A pink pixel cat lives on the taskbar (`src/components/hero/PinkCat.tsx`). She naps,
wakes up and stretches, licks her paw and wanders a little.

- **click** her → she meows (click too much and she hisses and sulks)
- **rub** the cursor over her (or long-press on a phone) → she purrs
- **drag** her → "bring me down plz"; **throw** her → "ouchie T^T"
- **drop** her on an icon, the profile card, a sticker or a window and she stays up there
- **🐟** in the taskbar drops a treat she walks over to and eats
- after 10pm she sleeps in a nightcap

Her sprites are drawn by `python3 tools/pixelcat.py` (needs Pillow + NumPy), which
writes `tools/pixelcat-out/cat.png`; copy it to `public/images/cat/pixelcat.png`.
The meow/purr/hiss are made in the browser; drop a real recording at
`public/sounds/meow.mp3` to use that instead.

## Easter eggs

- type **swim** anywhere
- click the avatar five times
- try **Edit Profile**
- START → Shut down…

## Deploy on Vercel

Import the folder as a project (or `npx vercel` from inside it). Vercel detects
Vite automatically: build command `npm run build`, output directory `dist`.
If this folder lives inside a bigger repo, set the project's **Root Directory**
to `nonika`.
