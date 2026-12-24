import fs from "fs";
import path from "path";

const outDir = path.join(process.cwd(), "public", "demo");
fs.mkdirSync(outDir, { recursive: true });

function makeAvatarSvg(initials, accent, accent2, motif) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <radialGradient id="g1" cx="30%" cy="22%" r="85%">
      <stop offset="0%" stop-color="${accent2}" stop-opacity="0.9"/>
      <stop offset="42%" stop-color="${accent}" stop-opacity="0.65"/>
      <stop offset="78%" stop-color="#141418"/>
      <stop offset="100%" stop-color="#070709"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#g1)"/>
  <circle cx="200" cy="200" r="165" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.5"/>
  <circle cx="200" cy="200" r="132" fill="none" stroke="${accent2}" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="10 6"/>
  ${motif}
  <text x="200" y="220" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="88" font-weight="900" letter-spacing="6">${initials}</text>
  <text x="200" y="352" text-anchor="middle" fill="#D4D4DC" font-family="monospace" font-size="12" letter-spacing="4">UNDERTRACKER // DEMO</text>
</svg>`;
}

function makeCardBgSvg(title, accent, accent2, bars) {
  const barElements = bars
    .map(
      (h, i) =>
        `<rect x="${36 + i * 32}" y="${480 - h}" width="16" height="${h}" rx="2" fill="${i % 2 === 0 ? accent2 : "#2f2f38"}" opacity="${i % 2 === 0 ? 0.72 : 0.45}"/>`
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560" width="900" height="560">
  <defs>
    <radialGradient id="bgGlow" cx="76%" cy="24%" r="72%">
      <stop offset="0%" stop-color="${accent2}" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="${accent}" stop-opacity="0.45"/>
      <stop offset="80%" stop-color="#121216"/>
      <stop offset="100%" stop-color="#08080a"/>
    </radialGradient>
    <linearGradient id="stripe" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="900" height="560" fill="url(#bgGlow)"/>
  <circle cx="670" cy="145" r="240" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.5"/>
  <circle cx="670" cy="145" r="175" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.22"/>
  <path d="M0 320 L900 120 L900 560 L0 560 Z" fill="url(#stripe)"/>
  ${barElements}
  <text x="44" y="88" fill="#ffffff" opacity="0.18" font-family="system-ui, sans-serif" font-size="68" font-weight="900" letter-spacing="10">${title}</text>
</svg>`;
}

function makeReleaseCoverSvg(title, subtitle, accent, accent2, shape) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640">
  <defs>
    <radialGradient id="cov" cx="32%" cy="28%" r="82%">
      <stop offset="0%" stop-color="${accent2}" stop-opacity="0.92"/>
      <stop offset="46%" stop-color="${accent}" stop-opacity="0.58"/>
      <stop offset="82%" stop-color="#131317"/>
      <stop offset="100%" stop-color="#070709"/>
    </radialGradient>
  </defs>
  <rect width="640" height="640" fill="url(#cov)"/>
  <rect x="24" y="24" width="592" height="592" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
  <line x1="24" y1="96" x2="616" y2="96" stroke="#ffffff" stroke-opacity="0.14"/>
  <line x1="24" y1="464" x2="616" y2="464" stroke="#ffffff" stroke-opacity="0.14"/>
  ${shape}
  <text x="48" y="68" fill="#FFFFFF" opacity="0.72" font-family="monospace" font-size="14" font-weight="700" letter-spacing="5">UNDERTRACKER // DEMO EDITION</text>
  <text x="48" y="524" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="900" letter-spacing="2">${title}</text>
  <text x="48" y="564" fill="#D4D4DC" font-family="monospace" font-size="16" letter-spacing="4">${subtitle}</text>
</svg>`;
}

const files = {
  "artist-severny-avatar.svg": makeAvatarSvg(
    "СШ",
    "#8B1E2D",
    "#D9384D",
    `<line x1="55" y1="200" x2="345" y2="200" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>`
  ),
  "artist-kairat-avatar.svg": makeAvatarSvg(
    "КВ",
    "#9E1D2F",
    "#E84A5F",
    `<polygon points="200,66 322,298 78,298" fill="none" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2"/>`
  ),
  "artist-mira-avatar.svg": makeAvatarSvg(
    "МН",
    "#8A1F38",
    "#FF5D7A",
    `<circle cx="200" cy="200" r="95" fill="#B52A3A" opacity="0.28"/>`
  ),
  "artist-granit-avatar.svg": makeAvatarSvg(
    "ГП",
    "#6E1420",
    "#C93B4E",
    `<rect x="112" y="112" width="176" height="176" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" transform="rotate(45 200 200)"/>`
  ),
  "artist-taiga-avatar.svg": makeAvatarSvg(
    "808",
    "#8B1E2D",
    "#EB4D63",
    `<path d="M40 235 Q 125 130 200 220 T 360 175" fill="none" stroke="#ffffff" stroke-opacity="0.32" stroke-width="3"/>`
  ),
  "artist-sonya-avatar.svg": makeAvatarSvg(
    "СВ",
    "#7D2234",
    "#DE6478",
    `<circle cx="200" cy="200" r="105" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>`
  ),

  "artist-severny-bg.svg": makeCardBgSvg(
    "SEVERNY",
    "#8B1E2D",
    "#D9384D",
    [70, 140, 110, 220, 160, 270, 190, 130, 240, 175, 115, 200, 150, 95, 185, 135, 90, 160]
  ),
  "artist-kairat-bg.svg": makeCardBgSvg(
    "VEKTOR",
    "#9E1D2F",
    "#E84A5F",
    [100, 180, 250, 150, 280, 200, 160, 110, 225, 290, 190, 140, 235, 165, 105, 195, 145, 115]
  ),
  "artist-mira-bg.svg": makeCardBgSvg(
    "MIRA NOLA",
    "#8A1F38",
    "#FF5D7A",
    [55, 105, 155, 210, 255, 195, 145, 110, 165, 220, 185, 135, 100, 155, 195, 145, 105, 75]
  ),
  "artist-granit-bg.svg": makeCardBgSvg(
    "GRANIT",
    "#6E1420",
    "#C93B4E",
    [150, 215, 180, 260, 235, 190, 275, 205, 170, 245, 215, 160, 205, 235, 180, 145, 190, 135]
  ),
  "artist-taiga-bg.svg": makeCardBgSvg(
    "TAIGA 808",
    "#8B1E2D",
    "#EB4D63",
    [85, 135, 215, 290, 170, 125, 245, 300, 180, 105, 205, 265, 160, 115, 215, 170, 110, 85]
  ),

  "release-beton.svg": makeReleaseCoverSvg(
    "БЕТОН И СИГНАЛЫ",
    "СЕВЕРНЫЙ ШУМ • ALBUM",
    "#8B1E2D",
    "#DF3B52",
    `<circle cx="320" cy="280" r="150" fill="#09090b" fill-opacity="0.45" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
     <circle cx="320" cy="280" r="106" fill="none" stroke="#FF6B7E" stroke-opacity="0.85" stroke-width="5"/>
     <circle cx="320" cy="280" r="34" fill="#09090b" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2"/>`
  ),
  "release-nevskiy.svg": makeReleaseCoverSvg(
    "НЕВСКИЙ ТРАНЗИТ",
    "КАЙРАТ ВЕКТОР • EP",
    "#9E1D2F",
    "#EC4C62",
    `<polygon points="320,130 475,400 165,400" fill="#09090b" fill-opacity="0.35" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="3"/>
     <polygon points="320,185 425,375 215,375" fill="#B52A3A" fill-opacity="0.4" stroke="#FF7B8D" stroke-width="2.5"/>`
  ),
  "release-neon.svg": makeReleaseCoverSvg(
    "КРАСНЫЙ НЕОН",
    "МИРА НОЛА • ALBUM",
    "#8A1F38",
    "#FF5D7A",
    `<circle cx="310" cy="280" r="135" fill="#D93856" fill-opacity="0.35" stroke="#FF859D" stroke-width="2"/>
     <circle cx="360" cy="255" r="98" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2"/>`
  ),
  "release-ruda.svg": makeReleaseCoverSvg(
    "РУДА И ПЛАМЯ",
    "ГРАНИТ И ПЕПЕЛ • ALBUM",
    "#6E1420",
    "#D13B4F",
    `<rect x="195" y="155" width="250" height="250" fill="none" stroke="#FFFFFF" stroke-opacity="0.38" stroke-width="2.5" transform="rotate(15 320 280)"/>
     <rect x="215" y="175" width="210" height="210" fill="#B52A3A" fill-opacity="0.32" stroke="#FF6B7E" stroke-width="2" transform="rotate(-12 320 280)"/>`
  ),
  "release-merzlota.svg": makeReleaseCoverSvg(
    "МЕРЗЛОТА",
    "ТАЙГА 808 • MIXTAPE",
    "#8B1E2D",
    "#EB4D63",
    `<path d="M85 310 Q 200 165 320 285 T 555 235" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="4"/>
     <path d="M85 355 Q 200 210 320 330 T 555 280" fill="none" stroke="#FF6B7E" stroke-opacity="0.85" stroke-width="4"/>`
  ),
  "release-dvor.svg": makeReleaseCoverSvg(
    "СТЕКЛЯННЫЙ ДВОР",
    "СЕВЕРНЫЙ ШУМ • SINGLE",
    "#6F1723",
    "#CF364A",
    `<rect x="180" y="150" width="280" height="260" fill="#09090b" fill-opacity="0.35" stroke="#FF6B7E" stroke-width="2.5"/>
     <line x1="320" y1="150" x2="320" y2="410" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
     <line x1="180" y1="280" x2="460" y2="280" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>`
  ),
  "release-volna.svg": makeReleaseCoverSvg(
    "ТИХАЯ ВОЛНА",
    "СОНЯ ВЕРБА • EP",
    "#7D2234",
    "#E36478",
    `<circle cx="320" cy="280" r="145" fill="none" stroke="#FF8CA0" stroke-opacity="0.5" stroke-width="2"/>
     <circle cx="320" cy="280" r="100" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
     <circle cx="320" cy="280" r="55" fill="none" stroke="#FF8CA0" stroke-opacity="0.7" stroke-width="2"/>`
  ),
};

for (const [filename, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, filename), content, "utf8");
}

console.log(`Generated ${Object.keys(files).length} vivid demo SVG artworks in public/demo/`);
