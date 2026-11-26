/* Original gothic crest for the top of the card: bat wings, two hearts
 * (one stitched shut), a bow and a pearl chain. */
const heart = 'M0 -8 C -6 -20 -24 -16 -22 -2 C -20 10 -4 18 0 24 C 4 18 20 10 22 -2 C 24 -16 6 -20 0 -8 Z'
const wing =
  'M150 66 C128 32 84 18 22 30 C40 38 46 46 44 56 C56 50 66 54 68 64 C78 57 90 59 94 70 C104 62 118 64 126 74 C134 68 144 70 150 76 Z'
const bow =
  'M0 0 C-9 -11 -19 -9 -18 0 C-17 9 -8 9 0 0 Z M0 0 C9 -11 19 -9 18 0 C17 9 8 9 0 0 Z M-2 2 L-8 16 L-4 14 L-3 18 L0 3 Z M2 2 L8 16 L4 14 L3 18 L0 3 Z'

export function Crest() {
  const pearls = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const x = 108 + t * 104
    const y = 84 + Math.sin(t * Math.PI) * 9
    return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.2 : 2.2} />
  })
  return (
    <svg className="crest" viewBox="0 0 320 124" aria-hidden>
      <g stroke="#efe8f5" strokeWidth="2" strokeLinejoin="round" fill="#120b16">
        <path d={wing} />
        <path d={wing} transform="translate(320 0) scale(-1 1)" />
        {/* wing ribs */}
        <g fill="none" strokeWidth="1.2" opacity=".75">
          <path d="M146 68 C120 46 80 34 40 34" />
          <path d="M146 68 C120 50 96 46 70 50" />
          <path d="M174 68 C200 46 240 34 280 34" />
          <path d="M174 68 C200 50 224 46 250 50" />
        </g>
      </g>
      <g fill="#efe8f5" stroke="#120b16" strokeWidth="1.2">{pearls}</g>
      {/* left heart with a little heart window */}
      <g transform="translate(140 64)" stroke="#efe8f5" strokeWidth="2.2" fill="#120b16">
        <path d={heart} />
        <path d={heart} transform="translate(0 2) scale(.38)" fill="#f6cfe6" stroke="none" />
      </g>
      {/* right heart, stitched with an X */}
      <g transform="translate(180 64)" stroke="#efe8f5" strokeWidth="2.2" fill="#120b16">
        <path d={heart} />
        <g strokeWidth="3" strokeLinecap="round">
          <path d="M-7 -4 L7 10 M7 -4 L-7 10" />
        </g>
      </g>
      {/* stitches joining the hearts */}
      <g stroke="#efe8f5" strokeWidth="1.6" strokeLinecap="round">
        <path d="M156 52 L164 58 M156 60 L164 54 M156 68 L164 74 M156 76 L164 70" />
      </g>
      {/* bow on top */}
      <g transform="translate(160 24)" stroke="#120b16" strokeWidth="1.6" fill="#fbf9fd" strokeLinejoin="round">
        <path d={bow} />
        <ellipse cx="0" cy="1" rx="3.6" ry="4.4" />
      </g>
      {/* side bows */}
      <g stroke="#120b16" strokeWidth="1.4" fill="#fbf9fd" strokeLinejoin="round">
        <path d={bow} transform="translate(58 90) scale(.7) rotate(-14)" />
        <path d={bow} transform="translate(262 90) scale(.7) rotate(14)" />
      </g>
    </svg>
  )
}
