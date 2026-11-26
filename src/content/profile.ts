/* ─────────────────────────────────────────────────────────────
 *  nonika.exe — all editable content lives in this one file.
 *
 *  • Text: change any string below.
 *  • Images: drop files into /public/images/... and point to them
 *    here. Anything left as `null` shows a decorated placeholder.
 *  • Sources: Konect (konect.gg/nonika), guns.lol (guns.lol/nonika1)
 *    and your Discord profile. Nothing here is invented.
 * ───────────────────────────────────────────────────────────── */

export const profile = {
  displayName: 'nonika',
  handle: '.nonika',
  tagline: 'in the sea | asher’s neko',
  status: { emoji: '🪷', text: 'i’ll teach you how to swim' },
  /** Bio line shared by Konect and guns.lol */
  bioJp: '私の痛みは絶え間なく鋭く、誰にとっても世界が良くなることを望んではいません。',
  /** Lines shown in the bio, under the badges */
  about: ['fullstack QA engineer | software dev'],
  /** Link shown in the bio under the about line */
  bioLink: { label: 'ig: n0nika1', url: 'https://instagram.com/n0nika1' },
  /** Starting value of the heart counter (Discord shows 143) */
  hearts: 143,

  /** Your profile pictures from guns.lol and Konect (in /public/images/profile/) */
  avatar: '/images/profile/guns-pfp.webp' as string | null,
  /**
   * Images for the Y2K window collage on the banner (5 slots). Slots left
   * as null show decorative windows instead.
   */
  collage: [
    { src: '/images/header/ame-chan.webp', title: 'ame.png' },
    { src: '/images/header/kangel.webp', title: 'kangel.png' },
    null,
    null,
    null,
  ] as ({ src: string; title: string } | null)[],
}

export type Link = { label: string; url: string; kind: 'konect' | 'guns' | 'soundcloud' | 'twitch' | 'mail' | 'instagram' | 'spotify' }

export const links: Link[] = [
  { label: 'konect.gg/nonika', url: 'https://konect.gg/nonika', kind: 'konect' },
  { label: 'guns.lol/nonika1', url: 'https://guns.lol/nonika1', kind: 'guns' },
  { label: 'soundcloud/n0nika', url: 'https://soundcloud.com/n0nika', kind: 'soundcloud' },
  { label: 'twitch/nonika666', url: 'https://twitch.tv/nonika666', kind: 'twitch' },
  { label: 'rorika@waifu.club', url: 'mailto:rorika@waifu.club', kind: 'mail' },
  { label: 'instagram/n0nika1', url: 'https://instagram.com/n0nika1', kind: 'instagram' },
  { label: 'spotify', url: 'https://open.spotify.com/user/51czgzdpsqe3pi35tj6spjknx', kind: 'spotify' },
]

/** Ranks exactly as listed on Konect */
export const ranks = [
  { game: 'League of Legends', short: 'LoL', rank: 'Challenger', tone: 'challenger' },
  { game: 'VALORANT', short: 'VAL', rank: 'Diamond 2', tone: 'diamond' },
  { game: 'Counter-Strike 2', short: 'CS2', rank: 'Trash', tone: 'trash' },
  { game: 'Needy Streamer Overload', short: 'NSO', rank: '𝔑𝔶𝔪𝔭𝔥𝔬𝔪𝔞𝔫𝔦𝔞', tone: 'nso' },
] as const

/** Konect tier list — everything here is S tier */
export const mains = [
  { game: 'League of Legends', picks: ['Twitch', 'Seraphine', 'Syndra', 'Nami', 'Hwei', 'Orianna'] },
  { game: 'VALORANT', picks: ['Killjoy', 'Reyna'] },
  { game: 'Overwatch', picks: ['Widowmaker', 'Sojourn'] },
  { game: 'Paladins', picks: ['Seris'] },
]

/**
 * Game collection (the games from your Discord that you like).
 * `tag` is the short label on the tile; `hue` sets its colour (0–360).
 */
export const games = [
  { name: 'Z.A.T.O.', tag: 'ZATO', hue: 330 },
  { name: 'milk outside a bag of milk outside a bag of milk', tag: 'MILK', hue: 200 },
  { name: 'POSTAL 2', tag: 'P2', hue: 25 },
  { name: 'Grand Theft Auto: San Andreas', tag: 'SA', hue: 40 },
  { name: 'Danganronpa 2: Goodbye Despair', tag: 'DR2', hue: 345 },
  { name: 'POSTAL 4: No Regerts', tag: 'P4', hue: 15 },
  { name: 'UNDERTALE', tag: 'UT', hue: 0 },
  { name: 'OMORI', tag: 'OMO', hue: 260 },
  { name: 'NEEDY STREAMER OVERLOAD', tag: 'NSO', hue: 310 },
  { name: 'Analogue: A Hate Story', tag: 'AHS', hue: 280 },
  { name: 'Psycho Chomp Gold', tag: 'PCG', hue: 50 },
  { name: 'Tiny Bunny', tag: 'TB', hue: 190 },
  { name: 'Love Angel Syndrome', tag: 'LAS', hue: 300 },
]

/**
 * Scrolling text bar at the top. Swap in your favourite NEEDY STREAMER
 * OVERLOAD lines here.
 */
export const marquee = [
  'NEEDY STREAMER OVERLOAD ♡',
  'goal: 1,000,000 followers',
  'stream time, ame-chan',
  'don’t forget your meds',
  'stress ↑ · affection ↑',
  'check your JINE',
  'internet angel KAngel is live',
  'type “swim” anywhere ♡',
]

/** START → Shut down prints one of these, base64-encoded */
export const lastWords = [
  'the angel has fallen',
  'she never logged off',
  'the stream never ended',
  'do not look for me in the sea',
  '1,000,000 followers. 0 friends.',
]

/** Gaming setup — Konect "Gear" list */
export const gear = [
  { type: 'mouse', name: 'Razer Viper Mini' },
  { type: 'mouse', name: 'Glorious Model O 2' },
  { type: 'mouse', name: 'ATK VXE Dragonfly R1 Pro' },
  { type: 'keyboard', name: 'ATTACK SHARK X68 MAX HE' },
  { type: 'keyboard', name: 'FURYCUBE M68HE' },
  { type: 'keyboard', name: 'Epomaker Akko World Tour – Tokyo' },
  { type: 'in-ear monitor', name: 'MOONDROP CHU II' },
  { type: 'in-ear monitor', name: 'GK Kunten' },
  { type: 'true wireless', name: 'MOONDROP Space Travel 2 Ultra' },
] as const

/**
 * Music widget. Drop an audio file you have the rights to into
 * /public/audio/ and set `src`. With src = null the widget shows the
 * track info and links to your SoundCloud instead.
 */
export const music = {
  title: 'Keep on Dancing',
  artist: 'spooky',
  src: null as string | null, // e.g. '/audio/keep-on-dancing.mp3'
  /** Cover image for the music panel, e.g. '/images/music/ame-chan.png' */
  art: '/images/music/ame-chan.webp' as string | null,
  fallbackUrl: 'https://soundcloud.com/n0nika',
}

/* ── League of Legends achievements ──────────────────────────── */

export type Shot = {
  file: string // file name in /public/images/lol/{full,thumb}/ without extension
  caption: string
  account?: string
  detail?: string
  featured?: boolean
}

/** Peak LP per server (Ranked Solo/Duo) */
export const peaks = [
  { server: 'SEA', lp: 873, tier: 'Challenger' },
  { server: 'Vietnam', lp: 629, tier: 'Master' },
  { server: 'Taiwan', lp: 348, tier: 'Master' },
] as const

/** Shown first, in the "oops corner" */
export const unlucky: Shot[] = [
  { file: 'unlucky', caption: 'Diamond I, 99 LP', detail: 'W:23 L:15 · +24 LP' },
  { file: 'unlucky1', caption: 'Grandmaster, 490 LP', detail: '+22 LP' },
]

/** Webcam photos (pixelated, ~176×132) in /public/images/profile/ */
export const webcam = [
  '/images/profile/cam-1.png',
  '/images/profile/cam-2.png',
  '/images/profile/cam-3.png',
  '/images/profile/cam-4.png',
]

/** `folder` is the name shown on the desktop folder and in the explorer */
export const achievements: { tier: 'Challenger' | 'Grandmaster' | 'Master'; folder: string; blurb: string; shots: Shot[] }[] = [
  {
    tier: 'Challenger',
    folder: ':3',
    blurb: 'Ranked Solo/Duo, on more than one account.',
    shots: [
      { file: 'lolportfoliohighlight', caption: 'Promoted to Challenger', account: 'coffee', featured: true },
      { file: 'lolportfolio10', caption: 'Promoted to Challenger', account: 'nonika #spp' },
      { file: 'lolportfolio4', caption: 'Solo/Duo Challenger', account: 'nonika', detail: '89 W · 564 LP · Flex Emerald I · last season Challenger' },
      { file: 'lolportfolio5', caption: 'Solo/Duo Challenger', account: 'nonika', detail: 'title: The Lady of Luminosity' },
      { file: 'lolportfolio8', caption: 'Solo/Duo Challenger', account: 'nonika', detail: 'title: The Starry-Eyed Songstress' },
      { file: 'lolportfolio9', caption: 'Solo/Duo Challenger', account: 'nonika', detail: 'title: Support Diff' },
      { file: 'lolportfolio14', caption: 'Challenger (Solo/Duo)', account: 'honeythief #doe', detail: 'Platinum challenges · 10,775 pts' },
      { file: 'lolportfolio15', caption: 'Solo/Duo Challenger', account: 'honeythief', detail: 'Honor level 3 · mastery score 381' },
      { file: 'lolportfolio16', caption: 'Solo/Duo Challenger', account: 'honeythief', detail: 'Honor level 3 · mastery score 381' },
    ],
  },
  {
    tier: 'Grandmaster',
    folder: '>_<',
    blurb: 'The climb before the climb.',
    shots: [
      { file: 'lolportfolio7', caption: 'Promoted to Grandmaster', account: 'nonika sp #777' },
      { file: 'lolportfolio11', caption: 'Promoted to Grandmaster', account: 'nonika sp #777' },
      { file: 'lolportfolio13', caption: 'Promoted to Grandmaster', account: 'nonika sp #777' },
      { file: 'lolportfolio17', caption: 'Promoted to Grandmaster', account: 'coffee' },
      { file: 'lolportfolio12', caption: 'Solo/Duo Grandmaster', account: 'nonika', detail: '72 W · 495 LP · Flex Emerald IV' },
    ],
  },
  {
    tier: 'Master',
    folder: '^w^',
    blurb: '(not a lot of screenshots deserving for low masta XD)',
    shots: [
      { file: 'vietnammaster1', caption: 'Promoted to Master', account: 'nonika1 #love' },
      { file: 'lolportfolio6', caption: 'Solo/Duo Master', account: 'kawaii ang…', detail: '39 W · 108 LP' },
    ],
  },
]
