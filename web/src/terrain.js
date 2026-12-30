// Fond cartographique autonome. Un repère local, limité à la maquette de Sousse,
// permet de conserver le même placement au zoom et sans fournisseur de tuiles.
export const point = (lon, lat) => [((lon - 10.425) / 0.305) * 1000, ((35.928 - lat) / 0.197) * 505];
function noise(n) {
  let k = n;
  return () => (k = (Math.imul(1664525, k) + 1013904223) >>> 0) / 4294967296;
}
const path = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export function landscape() {
  const rng = noise(424);
  let fields = '',
    blocks = '',
    contours = '',
    shrubs = '',
    tracks = '';
  for (let j = 0; j < 270; j++) {
    const x = rng() * 850 - 35,
      y = rng() * 545 - 50,
      s = rng() * 60 + 14;
    fields += `<rect x="${x}" y="${y}" width="${s}" height="${s * rng() + 19}" rx="3" fill="${['#ebeddc', '#e3ecd7', '#e9ede3', '#dae8ce', '#f6f3e8', '#dde9d7'][j % 6]}" transform="rotate(${Math.round(rng() * 70 - 35)} ${x} ${y})"/>`;
  }
  for (let i = 0; i < 45; i++) {
    contours += path(`M-10 ${i * 13 - 55}q70 -55 110 1t110 15t150 40t143 -5t160 -65`, '#aaa782', 0.82);
  }
  for (let i = 0; i < 100; i++) {
    let x = rng() * 680,
      y = rng() * 550;
    tracks += path(
      `M${x} ${y} l${rng() * 120 - 45} -65 l-41 -56 l${rng() * 100} -70 l${rng() * 110 - 80} -94`,
      '#fdfcf6',
      2.3,
    );
  }
  for (const [cx, cy, rx, ry, angle] of [
    [535, 90, 66, 54, 24],
    [595, 157, 83, 46, -31],
    [473, 118, 53, 50, -30],
    [590, 239, 128, 92, 22],
    [660, 298, 112, 60, -32],
    [668, 356, 75, 74, -40],
    [348, 399, 98, 71, -15],
    [202, 136, 68, 44, 30],
    [489, 246, 88, 56, -9],
    [305, 215, 51, 42, 23],
    [756, 420, 74, 75, 23],
  ]) {
    blocks += `<g transform="translate(${cx},${cy}) rotate(${angle})">`;
    for (let y = -ry; y < ry; y += 12) {
      for (let x = -rx; x < rx; x += 19) {
        if ((x / rx) ** 2 + (y / ry) ** 2 > rng() * 0.28 + 0.8) continue;
        blocks += `<rect x="${x}" y="${y}" width="16" height="9" rx="1.7" fill="${rng() > 0.9 ? '#c7deb8' : rng() > 0.65 ? '#dcded7' : '#e7e7e1'}" stroke="#fff" stroke-width=".6"/>`;
      }
    }
    blocks += '</g>';
  }
  const land =
    'M-10 -10H560 C547 40 594 79 623 118 Q660 178 694 199 L704 220 L731 226 L732 234 L701 233 Q717 271 727 302 C730 345 776 380 815 362 Q840 358 890 401 Q940 442 1010 438 V525 H-10Z';
  let roads = [
    'M86 -12Q142 43 151 85T229 193Q271 225 260 294L198 512',
    'M390 -10Q388 56 435 128 Q511 192 523 265C530 326 470 354 415 358Q326 370 297 413L208 515',
    'M103 524Q184 408 350 410T561 281L693 219',
    'M-4 270C123 284 182 250 302 220S498 234 575 213L695 221',
    'M273 -5L327 58Q351 95 388 110L515 152L670 205',
    'M489 -25C507 72 575 75 624 154L667 222L688 310Q691 398 794 413T954 524',
    'M447 508Q511 478 518 390L512 339Q554 289 600 309T697 334',
    'M-25 348L137 365L228 406L339 374L422 313L477 221L583 170',
    'M274 519Q361 465 423 464T598 417L685 373',
    'M408 -10L264 86L172 158L111 250L-8 263',
    'M220 132Q280 78 345 122L425 166Q530 212 545 236L598 255L665 276L707 303',
  ];
  let streams = [
    'M-5 99Q66 85 86 116T161 125Q184 100 226 138T299 148T359 119Q391 108 435 121T517 94T588 81',
    'M-10 223Q66 247 137 202T230 211T297 244T366 214Q391 205 436 231T510 247T580 237Q613 221 661 253T721 261',
    'M-5 436Q44 381 97 390T172 369Q209 345 249 384T333 395Q375 373 409 375T496 340T590 334Q622 349 679 322T743 336',
    'M5 314Q52 285 91 306T171 273T252 237',
    'M264 550Q324 497 382 491T459 437T552 402T675 438T795 409T882 390',
    'M96 -10Q133 43 162 24T201 52T223 136',
    'M313 270Q371 272 381 318T437 370',
  ];
  const routes = roads
    .map(
      (d, i) =>
        path(d, i < 3 ? '#dbb37c' : '#d3d2c8', i < 3 ? 6.2 : 4.5) +
        path(d, i < 3 ? '#ffdf9b' : 'white', i < 3 ? 4.3 : 3.4),
    )
    .join('');
  const water = streams
    .map((d, i) => path(d, '#a4d8e7', i < 3 ? 5 : 2.5) + path(d, '#70bbd4', i < 3 ? 1.6 : 1))
    .join('');
  const labels = [
    [147, 84, 'KALÂA KEBIRA'],
    [404, 75, 'AKOUDA'],
    [599, 90, 'HAMMAM SOUSSE'],
    [640, 219, 'Sousse', 21],
    [527, 193, 'SAHLOUL'],
    [373, 453, 'M’SAKEN', 14],
    [747, 384, 'SIDI ABDELHAMID'],
    [344, 163, 'KALÂA SEGHIRA'],
    [457, 311, 'MESSADINE'],
    [93, 312, 'OUED LAYA'],
  ];
  const towns = labels
    .map(
      ([x, y, t, size = 11]) =>
        `<text x="${x}" y="${y}" text-anchor="middle" paint-order="stroke" stroke="#fafafa" stroke-width="3" font-size="${size}" letter-spacing="${size > 14 ? 0 : 1.3}" font-weight="700" fill="${size > 14 ? '#374960' : '#596b72'}">${t}</text>`,
    )
    .join('');
  const signs = [
    [129, 60, 'A1'],
    [235, 341, 'A1'],
    [401, 365, 'P1'],
    [457, 131, 'P1'],
    [583, 273, 'C82'],
    [269, 220, 'P12'],
    [761, 413, 'P1'],
  ]
    .map(
      ([x, y, t]) =>
        `<g transform="translate(${x},${y})"><rect x="-13" y="-8" width="26" height="16" fill="${t === 'A1' ? '#83ad86' : '#fff3d0'}" stroke="white" rx="4"/><text text-anchor="middle" font-size="10" font-weight="700" y="3.6" fill="${t === 'A1' ? 'white' : '#a28149'}">${t}</text></g>`,
    )
    .join('');
  return `<svg class="geo" viewBox="0 0 1000 505" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sea" x2=".9" y2="1"><stop stop-color="#c6ecf6"/><stop offset="1" stop-color="#9bd3ee"/></linearGradient><clipPath id="shore"><path d="${land}"/></clipPath></defs>
 <rect width="1000" height="505" fill="url(#sea)"/>${path(land, '#d7f4f5', 43)}${path(land, '#f2f8f4', 10)}
 <g clip-path="url(#shore)"><rect width="1000" height="505" fill="#f1f1e6"/><g opacity=".7">${fields}</g><g opacity=".22" class="relief">${contours}</g>${tracks}${blocks}${routes}${water}${signs}</g>${towns}
 <text transform="translate(807,154) rotate(33)" text-anchor="middle" font-size="17" font-weight="500" font-style="italic" letter-spacing="3" fill="#488cae">Méditerranée</text></svg>`;
}
