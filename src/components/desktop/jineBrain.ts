import { games, gear, links, mains, music, peaks, profile, ranks } from '../../content/profile'

/* JINE's brain: a keyword bot with personality. Every fact comes from
 * src/content/profile.ts, so updating your content updates the bot too.
 * It never makes facts up: if it doesn't know, it says so (cutely). */

export type Msg = { from: 'bot' | 'me'; text?: string; sticker?: string }

export const greeting: Msg[] = [
  { from: 'bot', text: 'hiii ♡' },
  { from: 'bot', text: 'this is nonika’s bot btw. the real one is in ranked rn (do not disturb)' },
  { from: 'bot', text: 'ask me about my rank, mains, setup, games or socials' },
]

export const quick = ['rank?', 'mains?', 'setup?', 'games?', 'socials', 'solo queue?', 'who are u']

const stickers = ['(｡•̀ᴗ-)✧', '(〃▽〃)', '( ˘ ³˘)♡', '(╥﹏╥)', 'ヽ(・∀・)ﾉ', '(¬_¬")', '(っ˘ω˘ς )']
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const say = (...lines: string[]): Msg[] => lines.map((text) => ({ from: 'bot', text }))
const sticker = (s: string): Msg => ({ from: 'bot', sticker: s })

/* ── helpers built from your content ─────────────────── */
const allPicks = mains.flatMap((m) => m.picks.map((p) => ({ pick: p, game: m.game })))
const mainsOf = (game: string) => mains.find((m) => m.game === game)?.picks ?? []
const rankOf = (short: string) => ranks.find((r) => r.short === short)?.rank
const top = peaks[0]
const mice = gear.filter((g) => g.type === 'mouse').map((g) => g.name)
const keyboards = gear.filter((g) => g.type === 'keyboard').map((g) => g.name)
const audio = gear.filter((g) => g.type !== 'mouse' && g.type !== 'keyboard').map((g) => g.name)
const linkOf = (kind: string) => links.find((l) => l.kind === kind)
const show = (l?: { url: string }) => (l ? l.url.replace('mailto:', '') : '')
const sample = <T,>(a: readonly T[], n: number) => [...a].sort(() => Math.random() - 0.5).slice(0, n)
const list = (a: readonly string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] ?? '')

/* normalise chat-speak so matching is easier */
function normalise(input: string) {
  return (
    ' ' +
    input
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9#.\s]/g, ' ')
      .replace(/\bur\b/g, 'your')
      .replace(/\bu\b/g, 'you')
      .replace(/\b(wat|wut|wht)\b/g, 'what')
      .replace(/\bpls|plz\b/g, 'please')
      .replace(/\s+/g, ' ') +
    ' '
  )
}
const has = (t: string, re: RegExp) => re.test(t)

/* ── intents ─────────────────────────────────────────── */
type Intent = { id: string; test: (t: string) => boolean; reply: (t: string) => Msg[] }

const intents: Intent[] = [
  {
    id: 'private',
    test: (t) => has(t, /\b(real name|how old|your age|age\b|where do you live|where are you from|address|phone|number|school|irl name|face reveal)\b/),
    reply: () => [...say('that’s classified ████'), sticker('(¬_¬")')],
  },
  {
    id: 'asher',
    test: (t) => has(t, /\basher\b/),
    reply: () => [...say('asher? ♡'), ...say('that’s all you get')],
  },
  { id: 'instagram', test: (t) => has(t, /\b(insta|instagram|ig)\b/), reply: () => say(`ig → ${show(linkOf('instagram'))}`) },
  {
    id: 'other-socials',
    test: (t) => has(t, /\b(tiktok|tik tok|twitter|x\.com|discord|youtube|yt|snap|snapchat|facebook|fb)\b/),
    reply: () => say(pick(['not on there sorry (・・?)', 'nope, not on that one']), `i’m on ig tho → ${show(linkOf('instagram'))} ♡`),
  },
  {
    id: 'twitch',
    test: (t) => has(t, /\b(stream|streaming|streamer|live|twitch tv|twitch channel|twitch link|your twitch)\b/),
    reply: () => say(`twitch → ${show(linkOf('twitch'))}`),
  },
  { id: 'spotify', test: (t) => has(t, /\b(spotify|playlist|playlists)\b/), reply: () => say(`spotify → ${show(linkOf('spotify'))}`) },
  { id: 'soundcloud', test: (t) => has(t, /\b(soundcloud|sc)\b/), reply: () => say(`soundcloud → ${show(linkOf('soundcloud'))}`) },
  { id: 'email', test: (t) => has(t, /\b(email|e mail|mail|contact)\b/), reply: () => say(`email → ${show(linkOf('mail'))}`) },
  { id: 'konect', test: (t) => has(t, /\bkonect\b/), reply: () => say(`konect → ${show(linkOf('konect'))}`) },
  { id: 'guns', test: (t) => has(t, /\bguns\b/), reply: () => say(`guns.lol → ${show(linkOf('guns'))}`) },
  {
    id: 'socials',
    test: (t) => has(t, /\b(link|links|social|socials|where can i find|follow you)\b/),
    reply: () =>
      say(
        'where to find me ♡',
        `ig → ${show(linkOf('instagram'))}`,
        `twitch → ${show(linkOf('twitch'))}`,
        'also on soundcloud, spotify, konect & guns.lol. ask and i’ll drop the link (｡•̀ᴗ-)✧',
      ),
  },
  {
    id: 'duo',
    test: (t) => has(t, /\b(duo|play with me|play together|add me|lets play|can i play|carry me)\b/),
    reply: () => [...say('duo slot is taken'), sticker('(╥﹏╥)'), ...say('duo with me instead (asher only)')],
  },
  {
    id: 'solo',
    test: (t) => has(t, /\b(solo|soloq|solo queue|solo q)\b/),
    reply: () => [...say('I HATE SOLO QUEUE'), sticker('(╥﹏╥)'), ...say('duo with me instead (asher only)')],
  },
  {
    id: 'champion',
    test: (t) => allPicks.some((p) => t.includes(` ${p.pick.toLowerCase()} `)),
    reply: (t) => {
      const hits = allPicks.filter((p) => t.includes(` ${p.pick.toLowerCase()} `))
      return say(
        ...hits.map((h) =>
          h.game === 'League of Legends'
            ? pick([`${h.pick}? S tier. obviously ♡`, `${h.pick}!! one of my babies ♡`, `${h.pick}? main material (｡•̀ᴗ-)✧`])
            : `${h.pick}? yes, my ${h.game} pick ♡`,
        ),
      )
    },
  },
  {
    id: 'unknown-champ',
    test: (t) => has(t, /\b(do you play|you play|you main|do you main|play) [a-z]+/) && !games.some((g) => t.includes(g.name.toLowerCase())),
    reply: (t) => {
      const name = (t.match(/\b(?:do you play|you play|you main|do you main|play) ([a-z]+)/) ?? [])[1] ?? 'that'
      if (['league', 'lol', 'valorant', 'val', 'overwatch', 'ow', 'paladins', 'cs', 'cs2', 'games', 'what', 'anything'].includes(name)) return []
      return say(pick([`${name}? not on my S tier list (・・?)`, `${name}?? never heard of her`, `${name}? nah. i stick to my S tiers`]), `my league babies: ${list(mainsOf('League of Legends'))}`)
    },
  },
  {
    id: 'val',
    test: (t) => has(t, /\b(val|valorant)\b/),
    reply: () => say(`${rankOf('VAL')?.toLowerCase()} in valorant ♡`, `i play ${list(mainsOf('VALORANT'))}. the duality`),
  },
  { id: 'cs', test: (t) => has(t, /\b(cs|cs2|csgo|counter strike|counterstrike)\b/), reply: () => say('cs2 rank: trash.', 'we don’t talk about it') },
  { id: 'ow', test: (t) => has(t, /\b(ow|overwatch|ow2)\b/), reply: () => say(`overwatch? ${list(mainsOf('Overwatch'))} (・ω<)`, 'headshots only') },
  { id: 'paladins', test: (t) => has(t, /\bpaladins\b/), reply: () => say(`paladins? ${list(mainsOf('Paladins'))} ♡`, 'don’t judge') },
  {
    id: 'server',
    test: (t) => has(t, /\b(vietnam|vn|taiwan|tw|server|servers|region)\b/) || (has(t, / sea /) && has(t, /\b(rank|lp|peak|server|elo)\b/)),
    reply: (t) => {
      const want = peaks.filter((p) => t.includes(` ${p.server.toLowerCase()} `) || (p.server === 'Vietnam' && / vn /.test(t)) || (p.server === 'Taiwan' && / tw /.test(t)))
      const ps = want.length ? want : peaks
      return say(...ps.map((p) => `${p.server.toLowerCase()}: ${p.lp} LP ${p.tier.toLowerCase()}${p.tier === 'Challenger' ? ' ♡' : ''}`))
    },
  },
  {
    id: 'good',
    test: (t) => has(t, /\b(are you good|is she good|any good|good at|how good|skilled|pro)\b/),
    reply: () => [...say(`peak ${top.lp} LP ${top.tier} on ${top.server}. on more than one account.`), ...say('you tell me'), sticker('(｡•̀ᴗ-)✧')],
  },
  {
    id: 'accounts',
    test: (t) => has(t, /\b(account|accounts|smurf|smurfs|alt|alts|ign|username|riot id)\b/),
    reply: () => [...say('a few ;)', 'receipts are in the :3 >_< ^w^ folders')],
  },
  {
    id: 'rank',
    test: (t) => has(t, /\b(rank|ranks|ranked|elo|lp|peak|challenger|chall|gm|grandmaster|master|tier|league|league of legends)\b/),
    reply: () => [
      ...say(
        pick([`peaked ${top.lp} LP ${top.tier.toLowerCase()} on ${top.server} ♡`, `${top.tier.toLowerCase()}. ${top.lp} LP on ${top.server}. no big deal`]),
        `also ${peaks
          .slice(1)
          .map((p) => `${p.tier.toLowerCase()} on ${p.server.toLowerCase()}`)
          .join(' and ')}`,
        'receipts are in the :3 >_< ^w^ folders',
      ),
      sticker('(｡•̀ᴗ-)✧'),
    ],
  },
  {
    id: 'mains',
    test: (t) => has(t, /\b(main|mains|champ|champs|champion|champions|pick|picks|role|support|supp|who do you play)\b/),
    reply: () =>
      say(
        `my league babies: ${list(mainsOf('League of Legends'))} ♡`,
        'support diff is real',
        'i play val, overwatch & paladins too. ask me about those',
      ),
  },
  { id: 'mouse', test: (t) => has(t, /\b(mouse|mice)\b/), reply: () => say(`${list(mice)} ♡`, `yes that’s ${mice.length} mice`) },
  { id: 'keyboard', test: (t) => has(t, /\b(keyboard|keyboards|kb)\b/), reply: () => say(`${list(keyboards)}`, `${keyboards.length} keyboards is a normal amount. don’t look at me like that`) },
  { id: 'audio', test: (t) => has(t, /\b(iem|iems|earphones|earbuds|headphones|headset|audio|buds)\b/), reply: () => say(`${list(audio)} ♡`, 'gotta hear those footsteps') },
  {
    id: 'setup',
    test: (t) => has(t, /\b(setup|gear|peripheral|peripherals|pc|equipment)\b/),
    reply: () =>
      say(
        `${mice.length} mice, ${keyboards.length} keyboards and ${audio.length} iems/earbuds ♡`,
        `${keyboards.length} keyboards is a normal amount. don’t look at me like that`,
        'ask about my mouse, keyboard or iems for the full list. full setup’s in setup/ too',
      ),
  },
  {
    id: 'one-game',
    test: (t) => games.some((g) => t.includes(g.name.toLowerCase()) || t.includes(` ${g.tag.toLowerCase()} `)),
    reply: (t) => {
      const g = games.filter((g) => t.includes(g.name.toLowerCase()) || t.includes(` ${g.tag.toLowerCase()} `))
      return say(...g.map((x) => pick([`${x.name}? yes!! love it ♡`, `${x.name}!! good taste (｡•̀ᴗ-)✧`, `${x.name}? it’s in my collection ♡`])))
    },
  },
  { id: 'nso', test: (t) => has(t, /\b(nso|needy|ame|amechan|kangel|angel)\b/), reply: () => [...say('NEEDY STREAMER OVERLOAD ♡', 'goal: 1,000,000 followers'), sticker('( ˘ ³˘)♡')] },
  {
    id: 'games',
    test: (t) => has(t, /\b(game|games|playing|collection|favorite|favourite|fav)\b/),
    reply: () => {
      const few = sample(
        games.filter((g) => g.name.length < 32),
        3,
      ).map((g) => g.name)
      return say(`${games.length} games in my collection rn ♡`, `some faves: ${list(few)}`, 'the rest are in games.lnk (｡•̀ᴗ-)✧')
    },
  },
  { id: 'music', test: (t) => has(t, /\b(music|song|songs|listening|listen)\b/), reply: () => say(`on repeat: ${music.title} by ${music.artist}`, `more on my spotify → ${show(linkOf('spotify'))}`) },
  { id: 'job', test: (t) => has(t, /\b(job|work|qa|dev|developer|engineer|code|coding|software|tester|testing)\b/), reply: () => say(`irl: ${profile.about.join(' + ')}`, 'i break things professionally') },
  { id: 'swim', test: (t) => has(t, /\b(swim|swimming|ocean|in the sea)\b/) || t.trim() === 'sea', reply: () => say(`${profile.status.emoji} ${profile.status.text}`) },
  {
    id: 'how',
    test: (t) => has(t, /\b(how are you|how r you|hows it going|wyd|what are you doing|what you doing|whatcha doing|sup)\b/),
    reply: () => say(pick(['in ranked rn. do not disturb', 'queueing. as always', 'surviving solo queue (barely)'])),
  },
  { id: 'love', test: (t) => has(t, /\b(love|ily|cute|pretty|kawaii|marry|beautiful|gorgeous|cutie)\b/), reply: () => [sticker('(〃▽〃)'), ...say('stop it…', '…don’t stop actually')] },
  { id: 'thanks', test: (t) => has(t, /\b(thanks|thank you|ty|thx|tysm)\b/), reply: () => [...say('ofc ♡')] },
  {
    id: 'help',
    test: (t) => has(t, /\b(help|what can you do|what can i ask|commands|options)\b/),
    reply: () => say('you can ask me about:', 'my rank & peak LP · mains · setup (mouse, keyboard, iems) · games · music · socials'),
  },
  { id: 'site', test: (t) => has(t, /\b(site|website|page|made this|who made)\b/), reply: () => say('decorated by nonika ♡', 'click around, there’s secrets') },
  { id: 'bot', test: (t) => has(t, /\b(who|bot|real|human|ai)\b/), reply: () => say('i’m nonika’s bot ♡', 'i only know what’s on this page. the real nonika is in ranked') },
  { id: 'bye', test: (t) => has(t, /\b(bye|gn|goodnight|good night|cya|later|ttyl)\b/), reply: () => [...say('byeee'), sticker('(っ˘ω˘ς )')] },
  { id: 'hi', test: (t) => has(t, /\b(hi+|hello|hey+|yo|hai|helo|hii+|heyy+)\b/), reply: () => say(pick(['hiii ♡', 'hey hey', 'yo (｡•̀ᴗ-)✧']), 'what do u wanna know?') },
  { id: 'sticker', test: (t) => has(t, /\b(sticker|stickers)\b/), reply: () => [sticker(pick(stickers))] },
  { id: 'yes', test: (t) => /^ (yes|yeah|yea|ya|ok|okay|k|cool|nice|lol|lmao|haha+|xd) $/.test(t), reply: () => [sticker(pick(['ヽ(・∀・)ﾉ', '(｡•̀ᴗ-)✧']))] },
]

/* topics that the same message can also mention (e.g. "rank and mains?") */
const COMBINABLE = new Set(['rank', 'mains', 'setup', 'mouse', 'keyboard', 'audio', 'games', 'socials', 'music', 'job'])

let last = ''

export function reply(input: string): Msg[] {
  const t = normalise(input)
  // first topic that has an answer, plus one related topic if asked together ("rank and setup?")
  const answered = intents
    .filter((i) => i.test(t))
    .map((i) => ({ id: i.id, msgs: i.reply(t) }))
    .filter((a) => a.msgs.length)
  const chosen = answered.slice(0, 1)
  const second = answered.find((a, i) => i > 0 && COMBINABLE.has(a.id) && COMBINABLE.has(chosen[0]?.id ?? ''))
  if (second) chosen.push(second)

  const out = chosen.flatMap((c) => c.msgs)
  if (out.length) {
    const id = chosen.map((c) => c.id).join('+')
    if (id === last && id !== 'hi' && id !== 'sticker') out.unshift({ from: 'bot', text: 'again?? ok' })
    last = id
    return out
  }
  last = ''
  // didn't understand: say so, and point at what it does know
  const question = /\?|\b(what|who|where|when|why|how|do|does|can|is|are)\b/.test(t)
  return question
    ? say(pick(['hmm idk that one (・・?)', 'that one’s not in my notes…', 'no idea tbh (・・?)']), 'ask me about my rank, mains, setup, games or socials')
    : say(pick(['huh?? (・・?)', '…', 'sorry i was queueing. what was that?']), 'try “rank”, “mains”, “setup”, “games” or “socials”')
}
