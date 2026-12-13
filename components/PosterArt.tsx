// رسومات الملصقات مرسومة بالكود (SVG)، فلا تحتاج إلى صور أو إنترنت.

const stars = (color: string) =>
  [[30, 40], [88, 22], [140, 66], [210, 30], [268, 74], [52, 120], [246, 140], [180, 108], [20, 190], [282, 210]].map(
    ([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.4 : 1.4} fill={color} />,
  );

const art: Record<string, React.ReactNode> = {
  moon: (
    <>
      <rect width="300" height="400" fill="#1d2b53" />
      {stars("#f3e9d2")}
      <circle cx="236" cy="86" r="30" fill="#3f8fa8" />
      <path d="M236 56a30 30 0 0 1 0 60a42 42 0 0 0 0-60Z" fill="#cfe3dc" />
      <path d="M206 106Q140 130 128 168" stroke="#f3e9d2" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round" fill="none" />
      <circle cx="150" cy="460" r="220" fill="#f3e9d2" />
      <ellipse cx="80" cy="330" rx="34" ry="11" fill="#d8c8a4" />
      <ellipse cx="228" cy="352" rx="44" ry="14" fill="#d8c8a4" />
      <ellipse cx="136" cy="378" rx="22" ry="7" fill="#d8c8a4" />
      <g transform="rotate(-28 130 190)">
        <path d="M104 178h52v46h-52Z" fill="#cfd8dc" />
        <path d="M104 178 122 146h16l18 32Z" fill="#e4572e" />
        <path d="M118 224h24l10 18h-44Z" fill="#e4572e" />
        <path d="M128 186h22v30h-22Z" fill="#1d2b53" />
        <path d="M104 190h52" stroke="#1d2b53" strokeWidth="2" />
      </g>
    </>
  ),
  mars: (
    <>
      <rect width="300" height="400" fill="#f2b872" />
      <circle cx="62" cy="62" r="20" fill="#fbe6bd" />
      <path d="M0 250V120C50 70 90 130 140 84S250 60 300 110V250Z" fill="#d9713c" />
      <path d="M0 260V176C60 140 100 190 160 156S260 150 300 180V260Z" fill="#c2502e" />
      <circle cx="186" cy="152" r="46" fill="#f2b872" />
      <circle cx="186" cy="152" r="18" fill="#5b1f1a" />
      <path d="M0 400V250C80 226 190 262 300 236V400Z" fill="#8e2f22" />
      <path d="M0 400V318C90 286 210 330 300 300V400Z" fill="#5b1f1a" />
      <path d="M112 286h92l-14-16h-64Z" fill="#fbe6bd" />
      <path d="M106 262h52l-8 12h-36ZM166 262h50l-8 12h-34Z" fill="#26466b" />
      <path d="M176 264v-38M166 220h24v10h-24Z" stroke="#fbe6bd" strokeWidth="5" fill="#fbe6bd" />
      <path d="M118 300 134 284H182L198 300" stroke="#fbe6bd" strokeWidth="5" fill="none" />
      {[116, 158, 200].map((x) => (
        <g key={x}>
          <circle cx={x} cy="304" r="13" fill="#26466b" />
          <circle cx={x} cy="304" r="5" fill="#fbe6bd" />
        </g>
      ))}
    </>
  ),
  voyager: (
    <>
      <rect width="300" height="400" fill="#0b4f5c" />
      {stars("#dcefeb")}
      <circle cx="300" cy="400" r="176" fill="#f0c99a" />
      <path d="M136 340q80-22 164-12M124 374q90-22 176-8M160 296q70-18 140-8" stroke="#c4623f" strokeWidth="12" fill="none" />
      <ellipse cx="226" cy="352" rx="28" ry="13" fill="#b5432a" />
      <circle cx="54" cy="318" r="15" fill="#f6d365" />
      <g transform="rotate(-20 140 160)">
        <path d="M86 150q54 64 108 0Z" fill="#fff" />
        <path d="M140 150v-30M124 150l16-30 16 30" stroke="#fff" strokeWidth="3" fill="none" />
        <path d="M116 182h48v22h-48Z" fill="#f6d365" />
        <path d="M164 192h92M116 194H36" stroke="#dcefeb" strokeWidth="4" />
        <path d="M36 184h22v20H36Z" fill="#dcefeb" />
        <circle cx="140" cy="193" r="7" fill="#c4623f" />
      </g>
    </>
  ),
  saturn: (
    <>
      <rect width="300" height="400" fill="#e0a12b" />
      <circle cx="206" cy="128" r="92" fill="#f7dfa0" />
      <path d="M118 104q88 26 176 0M114 134q92 28 184 0M124 166q82 24 164 0" stroke="#d98a2b" strokeWidth="9" fill="none" />
      {[0, 22, 44].map((d, i) => (
        <path
          key={d}
          d={`M-40 ${250 + d}Q150 ${196 + d * 1.4} 340 ${110 + d * 1.6}`}
          stroke={["#7b3b1d", "#a8562a", "#7b3b1d"][i]}
          strokeWidth={[12, 7, 4][i]}
          fill="none"
        />
      ))}
      <g transform="rotate(24 96 318)">
        <path d="M78 296h36v62H78Z" fill="#2b1a17" />
        <path d="M54 296q42-42 84 0Z" fill="#fff3df" />
        <path d="M96 276v-18" stroke="#2b1a17" strokeWidth="4" />
        <circle cx="96" cy="256" r="5" fill="#2b1a17" />
        <path d="M114 316h64M78 340H40" stroke="#2b1a17" strokeWidth="5" />
        <circle cx="66" cy="322" r="13" fill="#c2502e" />
        <path d="M84 358h24l6 14H78Z" fill="#7b3b1d" />
      </g>
    </>
  ),
  blackhole: (
    <>
      <rect width="300" height="400" fill="#3a1638" />
      {stars("#f7cfa5")}
      <ellipse cx="150" cy="200" rx="190" ry="44" fill="#f0622d" transform="rotate(-14 150 200)" />
      <circle cx="150" cy="196" r="104" fill="#f0622d" />
      <circle cx="150" cy="196" r="94" fill="#ffb547" />
      <circle cx="150" cy="196" r="80" fill="#12060f" />
      <path d="M-34 246Q150 262 334 154Q300 210 150 244T-34 246Z" fill="#ffb547" />
      <path d="M0 400V372Q150 340 300 372V400Z" fill="#12060f" />
      {[60, 150, 240].map((x) => (
        <g key={x}>
          <path d={`M${x - 24} 322q24 30 48 0Z`} fill="#fff3df" />
          <path d={`M${x} 336v28M${x - 10} 366h20M${x} 322v-12`} stroke="#fff3df" strokeWidth="4" />
        </g>
      ))}
    </>
  ),
  tale: (
    <>
      <rect width="300" height="400" fill="#1d2b53" />
      {stars("#f3e9d2")}
      <path d="M60 296 20 60Q150 10 280 60L240 296Z" fill="#31467c" />
      <circle cx="150" cy="120" r="44" fill="#f6d365" />
      <circle cx="168" cy="108" r="38" fill="#31467c" />
      <path d="M70 214l10-22 10 22 22 10-22 10-10 22-10-22-22-10ZM214 190l7-16 7 16 16 7-16 7-7 16-7-16-16-7Z" fill="#f3e9d2" />
      <path d="M0 400V346Q150 316 300 346V400Z" fill="#2f8f83" />
      <path d="M30 300Q96 274 150 306Q204 274 270 300V356Q204 332 150 364Q96 332 30 356Z" fill="#c23d17" />
      <path d="M40 290Q98 264 150 298V350Q98 320 40 344ZM260 290Q202 264 150 298V350Q202 320 260 344Z" fill="#fbf6e8" />
      <path d="M58 300q40-12 76 8M58 316q40-12 76 8M242 300q-40-12-76 8M242 316q-40-12-76 8" stroke="#1d2b53" strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  custom: (
    <>
      <rect width="300" height="400" fill="#14213a" />
      {stars("#dfe8e5")}
      <circle cx="228" cy="104" r="46" fill="#2f8f83" />
      <path d="M0 400V330Q150 270 300 330V400Z" fill="#dfe8e5" />
      <path d="M44 300Q120 290 150 200" stroke="#dfe8e5" strokeWidth="4" strokeDasharray="4 12" strokeLinecap="round" fill="none" />
      <path d="M150 108q30 34 18 88h-36q-12-54 18-88Z" fill="#e4572e" />
      <circle cx="150" cy="154" r="10" fill="#dfe8e5" />
      <path d="M132 176l-16 28 18-6M168 176l16 28-18-6" fill="#e4572e" />
    </>
  ),
};

export function PosterArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {art[id] ?? art.custom}
    </svg>
  );
}
