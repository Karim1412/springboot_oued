// Paysage du bassin. La surface change de hauteur selon la valeur affichée.
export function valley(id = 'v', level = 124, storm = false) {
  const hue = (type, a, b) =>
    `<linearGradient id="${id}${type}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rect = (x, y, w, h, color, rx = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${rx}"/>`;
  const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const water = 222 - Math.min(54, level / 4.5);
  const buildings = Array.from({ length: 16 }, (_, i) => {
    const x = 253 + i * 15,
      y = 91 + Math.floor(i * 1.6) + ((i * 11) % 18);
    return (
      rect(x, y, 23, 32, '#fff6dc') +
      rect(x + 15, y, 8, 32, '#c2cbac') +
      rect(x - 1, y - 2, 25, 3, '#ffe6c3') +
      rect(x + 5, y + 5, 4, 8, '#4c9898') +
      rect(x + 10, y + 16, 4, 9, '#4c9898')
    );
  }).join('');
  const cypress = (x, y, z) =>
    `<g transform="translate(${x} ${y}) scale(${z})">${rect(-1, -8, 3, 8, '#48594c')}${p('M0 -65Q-20 -2 0 -5Q17 -12 0 -65', '#216a58')}${p('M0 -65Q-12 -13 0 -8Z', '#699e60')}</g>`;
  const palm = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${p('M-5 0Q-1 -41 -7 -85L-4 -85Q1 -60 4 0', '#765631')}<g transform="translate(-6 -82)">${[-88, -52, -20, 10, 55, 93, 125, 151, 185].map((a, i) => `<path transform="rotate(${a}) scale(${0.74 + (i % 3) * 0.22})" d="M0 0Q25 -27 49 7Q37 -2 28 -1L24 -5L25 -1L18 -3L15 -7L15 -3Z" fill="${['#116050', '#2e7956', '#69994c'][i % 3]}"/>`).join('')}</g></g>`;
  const arch = (i) =>
    `<g transform="translate(${i * 116 + 9} 0)">${p('M0 235V181A50 50 0 0 1 100 181V235H89V184A45 45 0 0 0 0 184Z', '#ac8055')}<path d="M-5 188V181A55 55 0 0 1 105 181V200" stroke="#ffdf9b" stroke-width="7" fill="none" stroke-dasharray="11 1"/></g>`;
  let stars = '';
  for (let i = 0; i < 50; i++)
    stars += rect(
      30 + ((i * 113) % 510),
      water + 4 + ((i * 23) % (268 - Math.floor(water))),
      8 + ((i * 7) % 58),
      (i % 2) + 1,
      i % 5 ? '#b0e6d8' : '#fff8c4',
      2,
    );
  return `<svg class="valley" viewBox="0 0 600 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
 ${hue('sky', storm ? '#627e9a' : '#87d6f4', storm ? '#d6e5eb' : '#fff3ce')}${hue('water', '#78cbbf', '#038e9f')}
 <mask id="${id}arches"><rect width="600" height="270" fill="white"/>${[0, 1, 2, 3, 4].map((i) => p(`M${i * 116 + 9} 248v-67a50 50 0 0 1 100 0v67Z`, 'black')).join('')}</mask>
 </defs>${rect(0, 0, 600, 150, `url(#${id}sky)`)}
 <circle cx="424" cy="55" r="41" fill="#fff1b6" opacity=".35"/><circle cx="424" cy="55" r="32" fill="#fff3bc"/>
 ${p('M22 49Q28 39 64 38Q95 11 119 37Q156 35 169 49M152 65Q184 44 209 56Q220 50 236 65M455 33Q504 7 522 27Q545 22 565 33', '#fffbe9')}
 ${p('M0 57L84 41L107 54L142 50L212 89L301 71L360 94L453 70L522 82L586 48L600 60V146H0', '#a0c9c1')}
 ${p('M0 85Q54 66 104 88T217 97Q275 73 341 105L465 93Q526 74 600 72V200H0', '#79b8a6')}
 ${p('M0 60L61 81L130 88L217 117Q286 95 380 123L510 101L600 93V246H0', '#418e78')}
 ${buildings}${rect(346, 61, 15, 47, '#fff7df')}${rect(356, 61, 6, 47, '#b2ba97')}${rect(344, 60, 20, 4, '#f2ca81')}${rect(348, 51, 11, 9, '#fff8e0')}${p('M348 51Q353 37 359 51M365 95Q376 61 392 95', '#2b8e9e')}
 ${[70, 92, 110, 126, 170, 202, 228, 246, 293, 479, 495, 517, 535].map((x, i) => cypress(x, 127, 0.35 + (i % 4) * 0.16)).join('')}
 ${p('M0 121Q46 98 124 114T227 119T374 119T496 110L600 119V250H0', '#36785c')}
 ${rect(0, 142, 600, 130, `url(#${id}water)`)}
 <g mask="url(#${id}arches)">${rect(0, 118, 600, 125, '#e3ad70')}${rect(0, 122, 600, 6, '#c69666')}${rect(0, 198, 600, 50, '#b7865f')}</g>
 ${[0, 1, 2, 3, 4].map(arch).join('')}${rect(0, 113, 600, 7, '#f9d39a')}${rect(0, 110, 600, 3, '#ae835a')}
 <path d="M0 110H600" stroke="#f9d39a" stroke-width="9" stroke-dasharray="3 6"/>
 ${rect(0, water, 600, 118, `url(#${id}water)`)}<g class="ripples" opacity=".74">${stars}</g>
 ${p('M0 116L60 122L88 166L191 193L238 215L154 221L200 242L150 270H0M600 92L547 125L511 162L437 185L404 206L520 211L451 227L386 232L318 270H600', '#81a857')}
 ${p('M0 146L58 127L119 178L204 198L241 216L170 210L110 192L0 201M600 137L561 155L549 177L488 196L403 206L479 183L509 164L544 140', '#bac16b')}
 ${p('M0 144L93 163L147 200L95 220L185 231L207 250L191 270H0M600 135L567 149L564 192L506 209L467 242L395 242L324 270H600', '#24735a')}
 ${palm(97, 171, 1.15)}${palm(50, 160, 0.82)}${palm(536, 181, 1.38)}${palm(478, 192, 0.71)}
 ${[12, 27, 128, 580, 564, 606].map((x, i) => cypress(x, 191, 0.9 + (i % 3) * 0.43)).join('')}
 ${p('M0 177Q54 141 86 186Q134 156 164 214Q229 230 239 270H0M600 171Q542 175 522 216Q477 185 443 239L391 247L347 270H600', '#075b50')}
 ${p('M0 226Q82 179 104 237Q159 211 215 270H0M600 214Q564 194 511 244Q461 224 431 270H600', '#124b47')}
 <path d="M253 42q9 -3 15 4q3 -7 12 -8 M282 27q8 -3 13 3q2 -6 11 -7 M230 26q6 -2 11 3q3 -5 9 -6" fill="none" stroke="#326d73" stroke-width="2"/>
 ${storm ? `<rect width="600" height="270" fill="#27476d" opacity=".18"/><g class="rain">${Array.from({ length: 125 }, (_, i) => `<path stroke="#fff" opacity=".6" d="M${(i * 53) % 618} ${((i * 77) % 330) - 45}l-6 16"/>`).join('')}</g>` : ''}
 </svg>`;
}
