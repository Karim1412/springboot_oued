import * as T from 'three';

const { sin, cos, PI, min, max } = Math,
  TAU = PI * 2;
const clamp = T.MathUtils.clamp;
const cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(1),
  crown = new T.IcosahedronGeometry(1),
  globe = new T.IcosahedronGeometry(1, 1);
const pole = new T.CylinderGeometry(1, 1, 1, 10),
  cone = new T.CylinderGeometry(0.18, 1, 1, 8);
const white = 0xfff7e6,
  teal = 0x087a87,
  orange = 0xff6224;
const point = (x, y, z) => new T.Vector3(x, y, z);
const matrix = new T.Matrix4(),
  quaternion = new T.Quaternion();
const paint = new T.Color();

// Décor fixe regroupé par matériau. Les arbres et les pierres ne nécessitent
// ainsi ni objet à animer individuellement, ni appel de rendu par élément.
class Batch {
  constructor() {
    this.xyz = [];
    this.rgb = [];
  }
  vertex(v, color) {
    this.xyz.push(...v);
    this.rgb.push(...paint.set(color).toArray());
  }
  tri(a, b, c, color) {
    this.vertex(a, color);
    this.vertex(b, color);
    this.vertex(c, color);
  }
  quad(a, b, c, d, color) {
    this.tri(a, b, c, color);
    this.tri(a, c, d, color);
  }
  shape(geometry, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    matrix.compose(point(x, y, z), quaternion.setFromEuler(new T.Euler(rx, ry, rz)), point(w, h, d));
    const position = geometry.getAttribute('position'),
      idx = geometry.index;
    const v = point(0, 0, 0);
    const tint = paint.set(color);
    for (let j = 0; j < (idx?.count ?? position.count); j++) {
      v.fromBufferAttribute(position, idx ? idx.getX(j) : j).applyMatrix4(matrix);
      this.xyz.push(v.x, v.y, v.z);
      this.rgb.push(tint.r, tint.g, tint.b);
    }
  }
  box(...args) {
    this.shape(cube, ...args);
  }
  rock(...args) {
    this.shape(stone, ...args);
  }
  rod(...args) {
    this.shape(pole, ...args);
  }
  mesh(material, shadows = true) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3));
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = shadows;
    return mesh;
  }
}
function randomSequence() {
  let seed = 1547;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Trois arches en pierre de taille. Chaque claveau est un prisme trapézoïdal.
function bridge(b) {
  for (const center of [-4.4, 0, 4.4]) {
    const edge = (angle, r, z) => [center + r * cos(angle), 0.79 + r * sin(angle), z];
    const count = 17;
    for (let i = 0; i < count; i++) {
      const start = (i * PI) / count,
        end = ((i + 1) * PI) / count;
      const a = edge(start, 1.79, 1),
        d = edge(end, 1.79, 1);
      const section = new T.Shape();
      section.moveTo(...a.slice(0, 2));
      section.lineTo(a[0], 3.03);
      section.lineTo(d[0], 3.03);
      section.lineTo(...d.slice(0, 2));
      section.closePath();
      const slab = new T.ExtrudeGeometry(section, { depth: 2, bevelEnabled: false });
      b.shape(slab, 0xe0ad76, 0, 0, -1, 1, 1, 1);
      slab.dispose();
      const c = [0xffdfa2, 0xf7c283, 0xfad498, 0xf3bd7d][i % 4];
      for (const side of [1, -1]) {
        const z = side * 1.045;
        b.quad(edge(start, 1.78, z), edge(start, 2.02, z), edge(end, 2.02, z), edge(end, 1.78, z), c);
      }
    }
    b.box(0xffe4af, center, 2.73, 0, 0.34, 0.45, 2.18);
  }
  for (const x of [-6.6, -2.2, 2.2, 6.6]) {
    b.box(0xc18856, x, 0.14, 0, 0.83, 1.32, 2);
    b.box(0xeeb478, x, 0.57, 0, 0.94, 0.38, 2.13);
    b.box(0xffd999, x, 0.81, 0, 1.04, 0.14, 2.28);
    for (const side of [-1, 1]) {
      b.box(0xf8bf7a, x, 1.83, 0.99 * side, 0.32, 2, 0.21);
      b.box(0x9d633d, x, 2.94, 1.05 * side, 0.46, 0.16, 0.26);
      b.box(0xffdfab, x, 3.32, 0.99 * side, 0.39, 0.46, 0.34);
      b.box(0xf4af69, x, 3.58, 0.99 * side, 0.47, 0.089, 0.39);
    }
  }
  b.box(0x64727b, 0, 3.06, 0, 42, 0.12, 2.06);
  for (let i = -15; i <= 15; i++) b.box(white, i * 1.25, 3.124, 0, 0.63, 0.012, 0.057);
  for (const z of [-1, 1]) {
    b.box(0xb47143, 0, 2.946, z, 37, 0.13, 0.18);
    b.box(0xffe2ac, 0, 3.063, z, 37, 0.125, 0.35);
    b.box(0xf3b26e, 0, 3.25, z, 37, 0.23, 0.19);
    b.box(0xffdfa5, 0, 3.397, z, 37, 0.075, 0.24);
    for (const x of [-7.7, 7.7]) {
      b.rod(0x35555b, x, 3.99, z, 0.038, 1.74, 0.038);
      b.box(0x35555b, x, 4.83, z * 0.82, 0.07, 0.07, 0.48);
      b.box(0xffebb0, x, 4.775, z * 0.67, 0.18, 0.072, 0.36);
    }
  }
}

// Les palmes sont formées de deux rangées de folioles inclinées.
function palm(b, x, y, z, h, rng) {
  const tip = [x + 0.1 * h, y + h, z];
  b.rod(0x915736, x + 0.05 * h, y + 0.48 * h, z, h * 0.029, h * 1.02, h * 0.029, 0, 0, -0.1);
  for (let i = 0; i < 8; i++)
    b.rod(0xb17648, x + h * i * 0.012, y + h * i * 0.12, z, 0.034 * h, 0.029 * h, 0.034 * h, 0, 0, -0.1);
  b.rock(0x89612e, ...tip, 0.064 * h, 0.12 * h, 0.064 * h);
  for (let i = 0; i < 13; i++) {
    const angle = 2.4 * i,
      dx = cos(angle),
      dz = sin(angle);
    const radius = (0.43 + rng() * 0.13) * h;
    const slope = 0.24 + (i % 4) * 0.18;
    const u = (k, w = 0, drop = 0) => [
      tip[0] + radius * (dx * k - dz * w),
      tip[1] + radius * (slope * k * 2 - 1.27 * k * k - drop),
      tip[2] + radius * (dz * k + dx * w),
    ];
    const green = [0x41844b, 0x80ad41, 0x13684a, 0x60a44d][i % 4];
    for (let j = 0; j < 8; j++) {
      const l = j / 8,
        r = (j + 1) / 8,
        w = 0.145 * (0.4 + sin(l * PI) * 0.6);
      for (const side of [-1, 1]) {
        b.quad(u(l), u(r), u(r + 0.044, w * 0.7 * side, w * 0.45), u(l + 0.075, w * side, w * 0.47), green);
      }
    }
  }
}
function cypress(b, x, y, z, h, rng) {
  b.rod(0x845033, x, y + 0.2 * h, z, 0.07, 0.45 * h, 0.07);
  b.rock(
    rng() > 0.5 ? 0x237057 : 0x2c8253,
    x,
    y + h * 0.61,
    z,
    0.146 * h,
    0.52 * h,
    0.14 * h,
    0,
    rng(),
    0.05,
  );
}
function village(b, rng) {
  function house(x, y, z, w, h, d, tint) {
    b.box(tint, x, y + h / 2, z, w, h, d);
    b.box(0xfff1cb, x, y + h, z, w + 0.08, 0.1, d + 0.08);
    b.box(0xeab874, x, y + h - 0.09, z, 0.97 * w, 0.08, d + 0.025);
    const front = z + d / 2 + 0.014;
    for (let i = -1; i <= 1; i++) {
      const xx = x + w * 0.288 * i;
      b.box(i === 0 ? teal : 0x255675, xx, y + h - 0.49, front, 0.21, 0.36, 0.035);
      b.box(0x4ebcd2, xx, y + h - 0.292, front, 0.285, 0.052, 0.1);
    }
    for (const side of [-1, 1])
      for (const t of [-1, 1]) {
        b.box(teal, x + (w * 0.5 + 0.005) * side, y + h - 0.5, z + t * d * 0.2, 0.032, 0.37, 0.23);
      }
    if (h > 1.75) {
      b.box(0x077d97, x, y + 0.54, front, 0.41, 1.08, 0.03);
      b.rod(0x087894, x, y + 1.06, front, 0.206, 0.034, 0.205, PI / 2);
    }
    if (rng() < 0.55) b.box(0xfbdfb5, x + 0.22 * w, y + h + 0.17, z, 0.27, 0.32, 0.33);
  }
  const colors = [0xfffbee, 0xffeed6, 0xe9ede2, 0xffdeb2, 0xfff9e8];
  for (let j = 0; j < 4; j++) {
    const z = -6 - j * 2.6,
      base = 1.55 + j * 0.71;
    for (let i = 0; i < 7; i++) {
      const x = -5.85 - i * 2.31 + rng() * 0.59 + j * 0.07;
      house(
        x,
        base,
        z + rng() * 0.4,
        1.82 + rng() * 0.63,
        1.55 + rng() * 1.14,
        1.84,
        colors[(i * 2 + j) % 5],
      );
      if (i % 3 === 1) cypress(b, x + 0.89, base, z + 1.24, 2 + rng() * 1.9, rng);
    }
  }
  // Quai en pierre, sous les façades qui donnent sur le cours d’eau.
  b.box(0xd2aa72, -6.19, 0.87, -10.21, 4.51, 1.63, 11.17);
  b.box(0xf1ce86, -6.19, 1.71, -10.21, 4.57, 0.17, 11.21);
  for (let i = 0; i < 5; i++) b.box(0xe7bd7d, -3.85 + i * 0.14, 1.62 - 0.14 * i, -7.04, 0.22, 0.179, 1.79);
  // Petit dôme côtier et tour à lanternon.
  const x = -7.12,
    z = -10.32;
  b.box(white, x, 5.32, z, 2.9, 1.37, 2.38);
  b.rod(0xf2ce96, x, 6.01, z, 1.06, 0.33, 1.06);
  b.shape(globe, 0x09a4b5, x, 6.16, z, 1.02, 0.88, 1.02);
  b.rod(0xffb425, x, 7.08, z, 0.04, 0.36, 0.04);
  b.rock(0xffd051, x, 7.22, z, 0.097, 0.097, 0.097);
  const tx = x - 2.13;
  b.box(white, tx, 5.86, z, 0.96, 4.5, 0.96);
  for (const j of [-1, 0, 1]) {
    b.box(0x206578, tx + 0.275 * j, 7.46, z + 0.485, 0.13, 0.48, 0.028);
    b.box(0x206578, tx + 0.485, 7.46, z + 0.275 * j, 0.028, 0.48, 0.13);
  }
  b.box(0xe1aa64, tx, 7.97, z, 1.21, 0.12, 1.2);
  b.box(white, tx, 8.09, z, 1.26, 0.16, 1.26);
  b.box(0xfff8de, tx, 8.42, z, 0.59, 0.6, 0.59);
  b.shape(globe, 0x17a0af, tx, 8.76, z, 0.456, 0.372, 0.456);
  b.rod(0xe5972f, tx, 9.26, z, 0.028, 0.42, 0.028);
  for (let i = 0; i < 9; i++) {
    const z = -9 - rng() * 7;
    house(5 + i * 1.86, 1.94, z, 2.27, 1.49 + rng() * 1.05, 1.73, colors[i % 5]);
  }
}

function banks(b, rng) {
  for (const side of [-1, 1]) {
    const shore = (z) =>
      side * (5.13 + 1.04 * cos(z * 0.51) + 0.41 * sin(z * 0.91 + side)) + 1.45 * sin(z * 0.13);
    // Talus en gradins au bord du lit, puis terrasses qui portent le village.
    function section(z) {
      const x = shore(z);
      const height = 1.17 + 0.12 * sin(z * 0.8 + side);
      const top = absRoad(z);
      return [
        [x - side * 0.75, -0.65, z],
        [x, 0.66, z],
        [x + side * 0.48, height, z],
        [x + side * 1.14, height + 0.23, z],
        [x + side * 2.8, top, z],
        [side * 27, top - 0.14, z],
      ];
    }
    function absRoad(z) {
      if (Math.abs(z) < 1.2) return 2.91;
      if (z < -4 && side < 0) return min(4.48, 1.71 + (-z - 5) * 0.27);
      if (z < -4) return 2.31;
      return 1.99 + 0.16 * cos(z);
    }
    let prev = section(-30);
    for (let z = -29; z <= 24; z++) {
      const next = section(z);
      const colors = [0xbb7448, 0xecaf68, 0xf8cf80, 0xaec257, 0x92ba62];
      for (let j = 0; j < 5; j++) b.quad(prev[j], prev[j + 1], next[j + 1], next[j], colors[j]);
      prev = next;
      if (Math.abs(z) < 1.4 || z > 13) continue;
      const x = shore(z);
      for (let i = 0; i < 5; i++) {
        const size = 0.078 + 0.375 * rng();
        b.rock(
          i % 2 ? 0xd3975e : 0xffd18a,
          x + side * (rng() * 1.51 - 0.64),
          0.66 + rng() * 0.18,
          z + rng(),
          size * 1.29,
          size * 0.8,
          size,
          0,
          rng() * 5,
        );
        const green = [0x5da74a, 0x368350, 0x82b543, 0xa1bd45, 0x0b7660][i];
        const r = 0.26 + rng() * 0.58;
        b.rock(
          green,
          x + side * (1.21 + 2.95 * rng()),
          1.69 + rng() * 0.29,
          z + rng(),
          r,
          r * 0.88,
          r * 0.92,
          0,
          rng() * 4,
        );
      }
      if (z < -1 && rng() < 0.43) cypress(b, x + side * (1.27 + rng()), 1.3, z, 2.41 + rng() * 2.6, rng);
    }
    for (let i = 0; i < 23; i++) {
      const x = side * (6 + rng() * 9),
        z = -15 + rng() * 12;
      b.rock(i % 2 ? 0x599950 : 0x47965a, x, 1.99, z, 1.43, 0.61 + rng() * 1.54, 1.19);
    }
  }
  for (const [x, y, z, h] of [
    [-6.84, 1.76, 4.9, 4.12],
    [-8.35, 1.8, 3.57, 5.07],
    [-5.72, 1.22, 5.9, 2.83],
    [7.46, 1.6, 4.6, 4.71],
    [9.78, 1.4, 4.9, 3.13],
    [6.23, 1.37, -4.6, 4.34],
    [-5.03, 1.32, -4, 3.46],
  ])
    palm(b, x, y, z, h, rng);
  for (const [x, z, h] of [
    [8, -3, 3.81],
    [9.16, -2.8, 3.08],
    [10, -3.5, 4.12],
    [-10, -3, 3],
    [-5.8, 3, 2.65],
    [5.42, 5.5, 2.35],
  ])
    cypress(b, x, 1.52, z, h, rng);
  // Échelle limnimétrique et borne de mesure au bord de l'eau.
  const x = 4.25,
    z = 3.26;
  b.rod(0x394948, x, 1.47, z, 0.073, 3.15, 0.073);
  for (let j = 0; j < 16; j++) {
    b.box(j % 2 ? 0xfff9dc : 0xf24f21, x, 0.18 + j * 0.17, z + 0.068, 0.19, 0.17, 0.066);
  }
  b.box(0xffb32d, x, 3, z, 0.37, 0.39, 0.36);
  b.box(0x22485c, x, 3.23, z, 0.6, 0.049, 0.47, 0.14);
  b.rod(0x294359, x + 0.125, 3.47, z, 0.017, 0.59, 0.017);
}

function mountains(b, rng) {
  // Crêtes décalées et brume pour conserver la profondeur lors de la rotation.
  for (let layer = 0; layer < 3; layer++) {
    const radius = 26 + layer * 13;
    const colors = [0x70b6b1, 0x69b0c2, 0x6da7c7];
    let previous;
    for (let j = 0; j <= 129; j++) {
      const a = (j - 64) * 0.033,
        x = radius * sin(a),
        z = -radius * cos(a);
      const height =
        3.84 + 1.57 * sin(5 * a + layer * 1.64) + 0.71 * sin(12 * a - 2.6) + 0.47 * rng() + layer * 3.83;
      const ridge = [
        [x, height, z],
        [x * 0.83, height * 0.48 + 2.04 * rng(), z * 0.83],
        [x * 0.69, -1, z * 0.69],
      ];
      if (previous)
        for (let k = 0; k < 2; k++)
          b.quad(previous[k], previous[k + 1], ridge[k + 1], ridge[k], colors[layer]);
      previous = ridge;
    }
  }
}
function car(material, bodyColor) {
  const b = new Batch();
  b.box(bodyColor, 0, 0.22, 0, 1.12, 0.239, 0.52);
  b.box(0x173e52, -0.06, 0.39, 0, 0.65, 0.194, 0.46);
  b.box(bodyColor, -0.06, 0.5, 0, 0.695, 0.051, 0.51);
  b.box(bodyColor, -0.12, 0.396, 0, 0.049, 0.21, 0.48);
  b.box(white, 0.556, 0.222, 0, 0.027, 0.09, 0.46);
  b.box(0xca3d22, -0.559, 0.25, 0, 0.027, 0.067, 0.465);
  for (const x of [-0.36, 0.36])
    for (const z of [-0.243, 0.243]) {
      b.rod(0x223443, x, 0.127, z, 0.114, 0.076, 0.114, PI / 2);
      b.rod(0xc3dde3, x, 0.126, z, 0.055, 0.082, 0.055, PI / 2);
    }
  return b.mesh(material, false);
}
function barrier(material) {
  const b = new Batch();
  for (const x of [-6.18, 6.18]) {
    b.box(0xeb4525, x, 3.52, 0, 0.14, 0.18, 1.93);
    for (let j = -3; j <= 3; j++) b.box(white, x, 3.52, j * 0.27, 0.15, 0.179, 0.141);
    for (const z of [-0.72, 0.72]) b.rod(0x392e33, x, 3.33, z, 0.073, 0.42, 0.073);
  }
  return b.mesh(material, false);
}

function rotorcraft(material) {
  // Le fuselage, les patins et les rotors ont des pivots distincts.
  const craft = new T.Group(),
    b = new Batch(),
    glass = 0x164968;
  b.shape(globe, orange, -0.25, 0, 0, 1.14, 0.668, 0.63);
  b.shape(globe, glass, -0.79, 0.09, 0, 0.74, 0.52, 0.572);
  b.box(white, -0.35, -0.31, 0, 1.58, 0.15, 1.171);
  b.box(orange, -0.25, -0.093, 0, 0.145, 0.81, 1.24);
  b.box(glass, 0.09, 0.097, 0, 0.39, 0.4, 1.203);
  b.box(white, 0.31, 0.52, 0, 0.98, 0.329, 0.65);
  b.rod(0x2b4353, 0, 0.752, 0, 0.1, 0.41, 0.1);
  b.shape(cone, orange, 1.65, 0.118, 0, 0.284, 2.75, 0.284, 0, 0, -1.43);
  b.box(orange, 2.91, 0.483, 0, 0.268, 0.953, 0.168, 0, 0, -0.34);
  b.box(white, 3.01, 0.794, 0, 0.28, 0.181, 0.175, 0, 0, -0.34);
  b.box(orange, 2.52, 0.291, 0, 0.35, 0.067, 1.04);
  for (const z of [-0.488, 0.488]) {
    b.rod(0x213e50, -0.37, -0.895, z, 0.045, 2.02, 0.045, 0, 0, PI / 2);
    for (const x of [-0.86, 0.242]) b.rod(0x203a42, x, -0.666, z, 0.037, 0.47, 0.037, 0, 0, 0.196);
    b.rod(0x213e50, -1.48, -0.831, z, 0.042, 0.293, 0.042, 0, 0, 1.025);
  }
  const blades = new Batch(),
    tail = new Batch();
  for (let i = 0; i < 2; i++) {
    blades.box(0x324350, 0, 0, 0, 4.5, 0.036, 0.137, 0, (i * PI) / 2);
    tail.box(0x183547, 0, 0, 0, 0.846, 0.069, 0.039, 0, 0, (i * PI) / 2);
  }
  const rotor = blades.mesh(material, false),
    fan = tail.mesh(material, false);
  rotor.position.y = 0.951;
  fan.position.set(2.969, 0.601, 0.157);
  craft.add(b.mesh(material, false), rotor, fan);
  craft.scale.setScalar(0.74);
  return { craft, rotor, fan };
}

function rescueBoat(material) {
  const b = new Batch(),
    rubber = 0x182e39;
  const hull = new T.Shape();
  hull.moveTo(-0.99, -0.445);
  hull.lineTo(0.55, -0.445);
  hull.lineTo(1.11, -0.22);
  hull.lineTo(1.11, 0.22);
  hull.lineTo(0.55, 0.445);
  hull.lineTo(-0.99, 0.445);
  hull.closePath();
  const floor = new T.ExtrudeGeometry(hull, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.021,
  });
  b.shape(floor, rubber, 0, -0.053, 0, 1, 1, 1, -PI / 2);
  floor.dispose();
  b.box(0x61777a, -0.085, 0.132, 0, 1.62, 0.05, 0.62);
  // Flotteurs du canot et bandes de visibilité.
  for (const z of [-0.405, 0.405]) {
    b.rod(orange, -0.245, 0.2, z, 0.142, 1.67, 0.142, 0, 0, PI / 2);
    b.rock(orange, -1.063, 0.2, z, 0.135, 0.144, 0.143);
    b.rock(orange, 0.58, 0.2, z, 0.145, 0.145, 0.145);
    b.rod(orange, 0.84, 0.232, 0.77 * z, 0.142, 0.563, 0.142, 0, Math.sign(z) * 0.342, 1.676);
    b.rock(orange, 1.095, 0.26, 0.55 * z, 0.144, 0.143, 0.141);
    for (const x of [-0.775, 0.384]) {
      b.rod(white, x, 0.2, z, 0.145, 0.092, 0.145, 0, 0, PI / 2);
      b.rod(rubber, x - 0.07, 0.2, z, 0.146, 0.037, 0.146, 0, 0, PI / 2);
    }
    b.rod(rubber, -0.802, 0.611, z * 0.74, 0.023, 0.77, 0.023);
  }
  b.rod(orange, 1.107, 0.262, 0, 0.14, 0.455, 0.14, PI / 2);
  b.rod(rubber, -0.8, 0.983, 0, 0.027, 0.633, 0.027, PI / 2);
  b.box(orange, -0.797, 1.036, 0, 0.106, 0.059, 0.51);
  b.box(0xffef78, -0.788, 1.105, 0, 0.106, 0.093, 0.15);
  b.rod(rubber, -0.803, 1.191, -0.23, 0.013, 0.451, 0.013);
  b.box(0x192d41, -1.122, 0.296, 0, 0.273, 0.524, 0.328);
  b.box(white, -1.126, 0.481, 0, 0.278, 0.068, 0.336);
  b.box(white, 0.242, 0.351, 0, 0.29, 0.43, 0.484);
  b.box(0x294f62, 0.316, 0.653, 0, 0.066, 0.264, 0.491, 0, 0, 0.237);
  b.box(0x2e3d43, -0.333, 0.279, 0, 0.243, 0.256, 0.542);
  b.box(white, -0.333, 0.421, 0, 0.252, 0.088, 0.548);
  b.box(orange, 0.808, 0.251, 0, 0.21, 0.19, 0.395);
  const boat = b.mesh(material, false);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 28),
    new T.MeshBasicMaterial({ color: 0x00515b, transparent: true, opacity: 0.49, depthWrite: false }),
  );
  shadow.rotation.x = -PI / 2;
  shadow.scale.set(1.44, 0.69, 1);
  const group = new T.Group();
  group.add(boat, shadow);
  return { group, boat, shadow };
}

function atmosphere(scene, mat, rng) {
  const clouds = [];
  for (const [x, y, z, k] of [
    [-17, 11, -16, 1.55],
    [-4.7, 10.35, -19, 0.88],
    [11, 9.03, -11, 1.22],
    [24, 12, -21, 2.31],
  ]) {
    const b = new Batch();
    for (let i = -3; i <= 3; i++) {
      const radius = (1.2 - Math.abs(i) * 0.235) * (0.65 + rng() * 0.6);
      b.shape(globe, 0xfffefa, i * 0.76, radius * 0.57, 0, radius * 1.84, radius, radius);
    }
    const cloud = b.mesh(mat, false);
    cloud.position.set(x, y, z);
    cloud.scale.set(k, 0.72 * k, k);
    clouds.push({ cloud, x });
    scene.add(cloud);
  }
  const sun = new T.Mesh(
    new T.CircleGeometry(2.32, 56),
    new T.MeshBasicMaterial({ color: 0xffe9ad, fog: false }),
  );
  sun.position.set(4.15, 10.5, -29);
  scene.add(sun);
  return { clouds, sun };
}

// L'écoulement suit l'axe Z. Le reflet des arches est calculé dans le plan
// du pont pour éviter une seconde passe de rendu sur les petits écrans.
function river() {
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, storm: { value: 0 } },
    vertexShader: `
      uniform float time,storm;
      varying vec3 p;
      void main() {
        p=(modelMatrix*vec4(position,1.)).xyz;
        p.y += (.024+.048*storm)*(sin(p.x*3.4+p.z*2.92-time*2.)*.43+sin(p.z*5.1+p.x*1.37-time*3.1));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float time,storm;
      varying vec3 p;
      void main(){
        vec2 uv = p.xz;
        float t=time*(1.+storm*.65);
        float wave=sin(uv.y*19.-t*4.3+sin(uv.x*4.+t)*.81);
        float wave2=sin(uv.y*26.+uv.x*1.9-t*5.14+cos(uv.x*2.81-.4*t));
        float ripple=wave*.66+wave2*.55+sin(uv.x*4.5+uv.y*9.-t*1.6)*.5;
        vec3 col=mix(vec3(.012,.26,.353),vec3(.038,.69,.58),smoothstep(-2.,10.,uv.y));
        col+=vec3(.06,.117,.12)*smoothstep(1.1,5.,abs(p.x)+.34*ripple);
        vec3 viewRay=normalize(p-cameraPosition);
        float dist=max(0.,(p.z-1.)/max(.1,-viewRay.z));
        float rx=p.x+viewRay.x*dist+.205*ripple;
        float ry=p.y-viewRay.y*dist+.26*ripple;
        float dx=mod(rx+2.2,4.4)-2.2;
        float arch=length(vec2(dx,max(0.,ry-.79)));
        float reflected=smoothstep(1.76,1.85,arch)*(1.-smoothstep(3.3,3.5,ry));
        float shade=1.-smoothstep(1.08,1.42,abs(p.z+.18)+.06*ripple);
        col=mix(col,vec3(.043,.237,.266),reflected*.56*step(.02,dist));
        col*=1.-.48*shade;
        float width=1.3+sin(uv.y*1.28+t*.5)*.38;
        float reflection=1.-smoothstep(.0,width,abs(p.x+.37-.52*ripple));
        col+=ripple*.016+reflection*.058*(1.-shade);
        col*=vec3(.97,.91,.99);
        float fleck=smoothstep(1.25,1.405,ripple)+.48*smoothstep(.89,1.02,wave*wave2);
        col=mix(col,vec3(.04,.22,.273)+ripple*.031,storm*.74);
        col=mix(col,vec3(.94,.996,.95),min(1.,fleck)*(.77+.31*reflection-.38*storm)*(1.-shade*.69));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const plane = new T.PlaneGeometry(34, 48, 85, 146);
  plane.rotateX(-PI / 2);
  return new T.Mesh(plane, material);
}
function showers(rng) {
  const lines = new Float32Array(6 * 650);
  for (let i = 0; i < lines.length; i += 6) {
    const x = (rng() - 0.5) * 25,
      y = rng() * 16,
      z = (rng() - 0.49) * 20;
    lines.set([x, y, z, x + 0.057, y + 0.23, z], i);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(lines, 3));
  return new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ color: 0xd4fafa, transparent: true, opacity: 0.58, depthWrite: false }),
  );
}

export function createBasin(canvas, context) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  // Seuls les éléments fixes projettent une ombre sur les berges.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.35, 148);
  const rng = randomSequence(),
    fog = new T.Fog(0xc5edf3, 22, 69);
  scene.fog = fog;
  const sky = new T.HemisphereLight(0xe8f8ff, 0xffe4b8, 1.92);
  const key = new T.DirectionalLight(0xffefcb, 2.27);
  key.position.set(-12, 18, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.026;
  key.shadow.bias = -0.00051;
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 16, bottom: -16, near: 1, far: 52 });
  key.shadow.camera.updateProjectionMatrix();
  scene.add(sky, key);
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const fixed = new Batch(),
    back = new Batch();
  bridge(fixed);
  banks(fixed, rng);
  village(fixed, rng);
  mountains(back, rng);
  const hills = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const cloudMat = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x797b7b, side: T.DoubleSide });
  scene.add(fixed.mesh(material), back.mesh(hills, false));
  const water = river(),
    rain = showers(rng);
  const vessel = rescueBoat(material);
  scene.add(vessel.group);
  const cars = [car(material, 0xf04c26), car(material, 0xfff8dd), car(material, 0x1e94cd)];
  const block = barrier(material);
  const { craft, rotor, fan } = rotorcraft(material);
  const { clouds, sun } = atmosphere(scene, cloudMat, rng);
  scene.add(water, rain, ...cars, block, craft);

  let host,
    full = false,
    paused = false,
    visible = false,
    raf,
    stamp = 0,
    time = 0;
  let zoom = 1,
    yaw = 0,
    pitch = 0,
    drag = null,
    aspect = 1;
  let targetWater = 0,
    targetRain = 0,
    weather = 0,
    closed = false;
  const blue = new T.Color(0xc5edf3),
    grey = new T.Color(0x869ead);
  function view() {
    // Préserver le pont dans le cadrage des vignettes très larges.
    const angle = 0.218 + yaw + (full ? 0 : 0.052 * sin(0.21 * time));
    const tilt = clamp(0.187 + pitch + 0.009 * sin(time * 0.37), 0.066, 0.57);
    const radius = 17.6;
    const elevation = 3.24 + min(0.33, max(0, (aspect - 1.55) * 0.62));
    camera.fov = (2 * Math.atan(clamp(10.55 / (aspect * radius), 0.238, 0.49) / zoom) * 180) / PI;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(
      radius * sin(angle) * cos(tilt),
      elevation + radius * sin(tilt),
      radius * cos(angle) * cos(tilt),
    );
    camera.lookAt(0, elevation, 0);
    sun.quaternion.copy(camera.quaternion);
  }

  function animate(dt) {
    time += dt;
    const step = paused ? 1 : 1 - Math.exp(-dt * 1.95);
    water.position.y += (targetWater - water.position.y) * step;
    weather += (targetRain - weather) * step;
    water.material.uniforms.time.value = time;
    water.material.uniforms.storm.value = weather;
    fog.color.lerpColors(blue, grey, weather);
    fog.near = 22 - weather * 7;
    fog.far = 69 - weather * 20;
    key.intensity = 2.27 - 1.43 * weather;
    sky.intensity = 1.92 - 0.54 * weather;
    hills.color.setScalar(1 - 0.63 * weather);
    cloudMat.emissive.setScalar(0.205 - 0.18 * weather);
    sun.visible = weather < 0.42;
    clouds.forEach(({ cloud, x }, i) => {
      cloud.position.x = x + 2.75 * sin(0.11 * time + i);
    });
    rain.visible = weather > 0.04;
    if (rain.visible) {
      rain.material.opacity = 0.65 * weather;
      const attribute = rain.geometry.getAttribute('position');
      for (let i = 0; i < attribute.count; i += 2) {
        let x = attribute.getX(i) - dt * 1.9,
          y = attribute.getY(i) - dt * 8.1;
        if (y < -0.15) {
          y += 16;
          x += 3.75;
        }
        attribute.setXY(i, x, y);
        attribute.setXY(i + 1, x + 0.057, y + 0.23);
      }
      attribute.needsUpdate = true;
    }
    block.visible = closed;
    cars.forEach((car, i) => {
      car.visible = !closed;
      const side = i === 1 ? -1 : 1;
      car.position.set(side * (((time * (2.32 + 0.28 * i) + i * 8.6 + 9.1) % 32) - 16), 3.126, 0.42 * side);
      car.rotation.y = side < 0 ? PI : 0;
    });
    // Patrouille elliptique : la proue suit la tangente à la trajectoire.
    const a = time * 0.211 + 0.84;
    craft.position.set(
      6.65 * cos(a) - 0.32,
      6.61 + 0.26 * sin(time * 1.24) + 0.31 * cos(a),
      -4.28 - 2.56 * sin(a),
    );
    craft.rotation.set(
      0.067 * cos(a),
      Math.atan2(-2.56 * cos(a), 6.65 * sin(a)),
      0.045 * sin(time * 1.37) + 0.078,
    );
    rotor.rotation.y = time * 22.4;
    fan.rotation.z = -time * 29;
    // Canot au mouillage. Le tangage et le roulis augmentent avec le clapot.
    const swell = 1 + 1.4 * weather;
    vessel.group.position.set(
      -0.37 + 0.24 * sin(0.54 * time),
      water.position.y,
      5.72 + 0.29 * sin(0.7 * time),
    );
    vessel.group.rotation.y = -0.46 + 0.17 * sin(0.48 * time);
    vessel.shadow.position.y = 0.025 + 0.024 * weather;
    vessel.boat.position.y = 0.027 * swell * sin(time * 2.3);
    vessel.boat.rotation.set(0.032 * swell * sin(2.1 * time), 0, 0.038 * swell * cos(time * 2.32));
    view();
    renderer.render(scene, camera);
  }
  function frame(now) {
    raf = null;
    if (!host || paused || !visible || document.hidden) return;
    if (now - stamp >= 32) {
      const dt = min(0.11, (now - stamp) * 0.001);
      stamp = now;
      animate(dt);
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (!host || document.hidden || !visible) return;
    stamp = performance.now();
    // Regrouper les événements de glissement et de redimensionnement dans une image.
    if (paused) {
      raf = requestAnimationFrame(() => {
        raf = null;
        if (host && visible) animate(0);
      });
    } else {
      animate(0);
      raf = requestAnimationFrame(frame);
    }
  }
  function resize() {
    if (!host) return;
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    aspect = width / height;
    const scale = min(devicePixelRatio, 1.65, Math.sqrt(1200000 / (width * height)));
    const w = Math.round(width * scale),
      h = Math.round(height * scale);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    wake();
  }
  const observer = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry]) => {
    if (entry.target !== host || visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    wake();
  });
  document.addEventListener('visibilitychange', wake);
  function detach() {
    observer.disconnect();
    viewport.disconnect();
    host = null;
    drag = null;
    wake();
  }
  function reset() {
    yaw = pitch = 0;
    zoom = 1;
    wake();
  }
  function turn(horizontal, vertical) {
    yaw = clamp(yaw + horizontal, -0.87, 0.48);
    pitch = clamp(pitch + vertical, -0.1, 0.36);
    wake();
  }
  function zoomBy(factor) {
    zoom = clamp(zoom * factor, 0.86, 1.95);
    wake();
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (!full || drag || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = event;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    turn((drag.clientX - event.clientX) * 0.003, (event.clientY - drag.clientY) * 0.002);
    drag = event;
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
  });
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (!full || event.ctrlKey) return;
      event.preventDefault();
      zoomBy(event.deltaY > 0 ? 0.93 : 1.075);
    },
    { passive: false },
  );
  return {
    detach,
    reset,
    turn,
    zoom: zoomBy,
    pause(value) {
      paused = value;
      wake();
    },
    attach(node, options) {
      const wasDetached = !host;
      const wasFull = full;
      ({ full, paused, closed } = options);
      targetWater = clamp(options.level * 0.0107 - 0.18, 0.06, 2.85);
      targetRain = options.storm ? 1 : 0;
      node.classList.toggle('wet', options.storm);
      if (wasDetached || paused || options.welcome) {
        water.position.y = targetWater;
        weather = targetRain;
      }
      if (node !== host) {
        detach();
        host = node;
        visible = true;
        if (wasFull !== full) {
          yaw = pitch = 0;
          zoom = 1;
        }
        observer.observe(host);
        viewport.observe(host);
        resize();
      } else wake();
    },
  };
}
