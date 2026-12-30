import * as THREE from 'three';

/** Every surface in the office. `size` is how many metres one copy of the pattern covers. */
interface MaterialSpec {
  color: string;
  size?: number;
  draw?: (c: CanvasRenderingContext2D, s: number) => void;
  opacity?: number;
  image?: string;
}

let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (a: number, b: number) => a + random() * (b - a);

function speckle(c: CanvasRenderingContext2D, s: number, count: number, alpha: number, max = 3) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = random() > 0.5 ? `rgba(255,255,255,${alpha * random()})` : `rgba(0,0,0,${alpha * random()})`;
    const r = between(0.5, max);
    c.fillRect(random() * s, random() * s, r, r);
  }
}

/** Soft patches, for old plaster and concrete. */
function patches(c: CanvasRenderingContext2D, s: number, count: number, alpha: number) {
  for (let i = 0; i < count; i++) {
    const x = random() * s;
    const y = random() * s;
    const r = between(s * 0.04, s * 0.2);
    const tone = random() > 0.5 ? '255,255,255' : '0,0,0';
    for (const [dx, dy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) {
      const g = c.createRadialGradient(x + dx!, y + dy!, 0, x + dx!, y + dy!, r);
      g.addColorStop(0, `rgba(${tone},${alpha})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      c.fillStyle = g;
      c.fillRect(x + dx! - r, y + dy! - r, r * 2, r * 2);
    }
  }
}

/** Marble slabs. Each slab has veins in its own direction, like the real floor. */
function marble(base: string, vein: string, joint: string, slabs: number, amount: number) {
  return (c: CanvasRenderingContext2D, s: number) => {
    const w = s / slabs;
    for (let i = 0; i < slabs; i++) {
      for (let j = 0; j < slabs; j++) {
        c.save();
        c.beginPath();
        c.rect(i * w, j * w, w, w);
        c.clip();
        c.fillStyle = base;
        c.fillRect(i * w, j * w, w, w);
        c.translate((i + 0.5) * w, (j + 0.5) * w);
        c.rotate(((i + j) % 2 ? 1 : -1) * between(0.5, 0.9));
        for (let k = 0; k < amount; k++) {
          let x = -w;
          let y = between(-w, w);
          c.strokeStyle = vein;
          c.globalAlpha = between(0.05, 0.5);
          c.lineWidth = between(0.6, 5);
          c.beginPath();
          c.moveTo(x, y);
          while (x < w) {
            x += between(8, 26);
            y += between(-7, 7);
            c.lineTo(x, y);
          }
          c.stroke();
        }
        c.restore();
      }
    }
    c.strokeStyle = joint;
    c.lineWidth = 1.5;
    for (let i = 0; i < slabs; i++) {
      c.strokeRect(i * w, -5, w, s + 10);
      c.strokeRect(-5, i * w, s + 10, w);
    }
  };
}

function bricks(face: string[], mortar: string, columns: number, rows: number, gap: number) {
  return (c: CanvasRenderingContext2D, s: number) => {
    c.fillStyle = mortar;
    c.fillRect(0, 0, s, s);
    const w = s / columns;
    const h = s / rows;
    for (let r = 0; r < rows; r++) {
      const tones = Array.from({ length: columns }, () => face[Math.floor(random() * face.length)]!);
      for (let i = -1; i < columns; i++) {
        c.fillStyle = tones[(i + columns) % columns]!;
        c.fillRect((i + (r % 2) / 2) * w + gap / 2, r * h + gap / 2, w - gap, h - gap);
      }
    }
    speckle(c, s, 2600, 0.16);
  };
}

function wood(base: string, grain: string, planks: number) {
  return (c: CanvasRenderingContext2D, s: number) => {
    c.fillStyle = base;
    c.fillRect(0, 0, s, s);
    const h = s / planks;
    for (let p = 0; p < planks; p++) {
      c.fillStyle = `rgba(0,0,0,${between(0, 0.16)})`;
      c.fillRect(0, p * h, s, h);
      for (let i = 0; i < 260 / planks; i++) {
        c.strokeStyle = grain;
        c.globalAlpha = between(0.05, 0.4);
        c.lineWidth = between(0.5, 2.4);
        const y = p * h + random() * h;
        c.beginPath();
        c.moveTo(0, y);
        c.bezierCurveTo(s * 0.3, y + between(-5, 5), s * 0.6, y + between(-5, 5), s, y);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  };
}

function flat(base: string, spots: number, cloud: number) {
  return (c: CanvasRenderingContext2D, s: number) => {
    c.fillStyle = base;
    c.fillRect(0, 0, s, s);
    patches(c, s, 40, cloud);
    speckle(c, s, spots, 0.14);
  };
}

/** Cement plaster, spread by hand: long soft stripes from side to side. */
function trowelled(base: string) {
  return (c: CanvasRenderingContext2D, s: number) => {
    flat(base, 2500, 0.05)(c, s);
    for (let i = 0; i < 420; i++) {
      const [x, y, r] = [random() * s, random() * s, between(s * 0.05, s * 0.2)];
      const tone = random() > 0.5 ? '255,248,236' : '60,50,40';
      const alpha = 0.055 * random();
      const flatness = between(0.05, 0.16);
      for (const [dx, dy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]] as const) {
        c.save();
        c.translate(x + dx, y + dy);
        c.scale(1, flatness);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(${tone},${alpha})`);
        g.addColorStop(1, `rgba(${tone},0)`);
        c.fillStyle = g;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      }
    }
  };
}

/** Curved red roof tiles, row over row. */
function roofTiles(c: CanvasRenderingContext2D, s: number) {
  c.fillStyle = '#7d3138';
  c.fillRect(0, 0, s, s);
  const n = 6;
  const w = s / n;
  for (let r = -1; r <= n; r++) {
    for (let i = -1; i <= n; i++) {
      c.fillStyle = ['#a8474c', '#b0525a', '#9c4046'][Math.abs(i * 2 + r) % 3]!;
      c.beginPath();
      c.ellipse((i + 0.5 + (Math.abs(r) % 2) / 2) * w, r * w + w * 0.3, w * 0.46, w * 0.82, 0, 0, Math.PI);
      c.fill();
    }
  }
  speckle(c, s, 1500, 0.1);
}

function tiles(base: string, joint: string, n: number, extra?: (c: CanvasRenderingContext2D, s: number) => void) {
  return (c: CanvasRenderingContext2D, s: number) => {
    flat(base, 2500, 0.04)(c, s);
    extra?.(c, s);
    c.strokeStyle = joint;
    c.lineWidth = 3;
    const w = s / n;
    for (let i = 0; i <= n; i++) {
      c.beginPath();
      c.moveTo(i * w, 0);
      c.lineTo(i * w, s);
      c.moveTo(0, i * w);
      c.lineTo(s, i * w);
      c.stroke();
    }
  };
}

/** Wide tiles (60 x 30 cm) that look like cloth. */
function linenTiles(colour: string, joint: string) {
  return (c: CanvasRenderingContext2D, s: number) => {
    c.fillStyle = colour;
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';
      const [x, y, length] = [random() * s, random() * s, between(20, 90)];
      if (i % 4 < 2) c.fillRect(x, y, length, 1.5);
      else c.fillRect(x, y, 1.5, length);
    }
    c.fillStyle = joint;
    for (const x of [0, s / 2]) c.fillRect(x, 0, 2, s);
    for (let i = 0; i < 4; i++) c.fillRect(0, (i / 4) * s, s, 2);
  };
}

export const MATERIALS = {
  marble: { color: '#e4e6e4', size: 2.4, draw: marble('#e2e4e2', '#59656b', '#b7bcbb', 4, 26) },
  marbleDark: { color: '#5d6266', size: 2.4, draw: marble('#575c61', '#a3a9ae', '#3d4145', 4, 26) },
  stairMarble: { color: '#dcdfdd', size: 1.3, draw: marble('#dfe2e0', '#66737a', '#dfe2e0', 1, 34) },
  paint: { color: '#eff0ef' },
  ceiling: { color: '#f4f4f2' },
  skirting: { color: '#17191c' },
  plaster: { color: '#a9a8a1', size: 3, draw: trowelled('#a9a8a1') },
  cement: { color: '#aaa196', size: 3, draw: trowelled('#aba297') },
  cementDark: { color: '#978d82', size: 3, draw: trowelled('#988e83') },
  cementLine: { color: '#6f675e' },
  groove: { color: '#655d54' },
  redTile: { color: '#a8474c', size: 1.5, draw: roofTiles },
  curtainGreen: { color: '#2c9a58', size: 0.6, draw: (c, s) => {
    for (let x = 0; x < s; x++) {
      const fold = Math.sin((x / s) * Math.PI * 8) * 0.5 + Math.sin((x / s) * Math.PI * 14) * 0.3;
      c.fillStyle = `hsl(146 56% ${35 + fold * 9}%)`;
      c.fillRect(x, 0, 1, s);
    }
  } },
  glassDark: { color: '#3f7a70' },
  gravel: { color: '#6d7175', size: 0.5, draw: flat('#6d7175', 14000, 0.05) },
  // What is visible through the tall window at the stairs: sky, trees, the pole and its wires
  windowView: { color: '#dfe8e4', size: 1, draw: (c, s) => {
    const sky = c.createLinearGradient(0, 0, 0, s);
    sky.addColorStop(0, '#f1f5f3');
    sky.addColorStop(0.6, '#dbe7e1');
    c.fillStyle = sky;
    c.fillRect(0, 0, s, s);
    c.filter = 'blur(2px)';
    for (let i = 0; i < 2200; i++) {
      const x = random() * s;
      const y = s * 0.5 + Math.abs(x / s - 0.6) * -60 + random() ** 0.7 * s * 0.55;
      c.fillStyle = `hsl(${between(90, 130)} ${between(12, 24)}% ${between(48, 74)}%)`;
      c.beginPath();
      // The window is much taller than wide, so the leaves are drawn flat.
      c.ellipse(x, y, between(6, 22), between(2, 6.5), 0, 0, 7);
      c.fill();
    }
    c.fillStyle = '#c3c4b4';
    c.fillRect(s * 0.62, s * 0.36, s * 0.07, s * 0.64);
    c.filter = 'none';
    c.strokeStyle = 'rgba(40,50,48,.6)';
    c.lineWidth = 2;
    for (const [a, b] of [[0.2, 0.42], [0.34, 0.4], [0.62, 0.46], [0.7, 0.5]] as const) {
      c.beginPath();
      c.moveTo(0, a * s);
      c.quadraticCurveTo(s * 0.4, (a + b) * 0.55 * s, s, b * s);
      c.stroke();
    }
  } },
  rust: { color: '#6d5040' },
  plasterGreen: { color: '#a9b4a2', size: 3, draw: trowelled('#abb6a4') },
  plasterCream: { color: '#d3c6a8', size: 3, draw: flat('#cfc3a8', 3000, 0.07) },
  whiteWall: { color: '#e9ebee', size: 3, draw: flat('#e7e9ec', 800, 0.03) },
  brick: { color: '#a55a41', size: 1.2, draw: bricks(['#a8563c', '#b5654a', '#974c36', '#ad6047', '#c07a5d'], '#b3a08d', 5, 14, 5) },
  brickPale: { color: '#c9b98d', size: 1.2, draw: bricks(['#cdbd8f', '#d8caa0', '#bfae80'], '#a2946f', 5, 14, 5) },
  paver: { color: '#b0a49d', size: 1.6, draw: bricks(['#b9aea8', '#a89c96', '#c0b3ab', '#b39c92'], '#87796f', 7, 14, 4) },
  paverRed: { color: '#b08478', size: 1, draw: bricks(['#b58a7e', '#a87a6e', '#bd9488'], '#87706a', 4, 8, 4) },
  crazy: {
    color: '#a9a097',
    size: 2,
    draw: (c, s) => {
      c.fillStyle = '#77736d';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 520; i++) {
        c.fillStyle = ['#b9b3a8', '#a89a8e', '#b58f80', '#9aa097', '#c4bfb3'][Math.floor(random() * 5)]!;
        const x = random() * s;
        const y = random() * s;
        c.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + between(-0.3, 0.3);
          const r = between(14, 34);
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
        c.strokeStyle = '#77736d';
        c.lineWidth = 3;
        c.stroke();
      }
    },
  },
  concrete: { color: '#b3ada3', size: 4, draw: flat('#b1aaa0', 5000, 0.08) },
  hexPaver: {
    color: '#b5aa9b',
    size: 0.9,
    draw: (c, s) => {
      flat('#b5aa9b', 4000, 0.06)(c, s);
      c.strokeStyle = '#8b8073';
      c.lineWidth = 4;
      // Six-sided stones: 4 across and 4 down, so the pattern repeats without a seam.
      const w = s / 4;
      const h = s / 4;
      for (let row = -1; row <= 4; row++) {
        for (let i = -1; i <= 4; i++) {
          const x = (i + (row & 1 ? 0.5 : 0)) * w;
          const y = row * h;
          c.beginPath();
          c.moveTo(x, y + h * 0.33);
          c.lineTo(x + w / 2, y);
          c.lineTo(x + w, y + h * 0.33);
          c.lineTo(x + w, y + h);
          c.stroke();
        }
      }
    },
  },
  street: { color: '#a08d7b', size: 2, draw: bricks(['#a3907e', '#97836f', '#ab9a88'], '#8a7866', 9, 18, 3) },
  soil: { color: '#7c5f47', size: 2, draw: flat('#7b5f48', 9000, 0.1) },
  grass: {
    color: '#5c8a37',
    size: 2,
    draw: (c, s) => {
      c.fillStyle = '#4d7a2c';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 9000; i++) {
        c.strokeStyle = `hsl(${between(84, 104)} ${between(38, 60)}% ${between(20, 44)}%)`;
        const x = random() * s;
        const y = random() * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + between(-4, 4), y - between(3, 10));
        c.stroke();
      }
    },
  },
  leaf: {
    color: '#3f6a2b',
    size: 0.8,
    draw: (c, s) => {
      c.fillStyle = '#2f5420';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 1500; i++) {
        c.fillStyle = `hsl(${between(84, 112)} ${between(28, 50)}% ${between(15, 40)}%)`;
        c.beginPath();
        c.ellipse(random() * s, random() * s, between(6, 16), between(3, 7), random() * 3, 0, 7);
        c.fill();
      }
    },
  },
  bark: { color: '#6b5846', size: 0.8, draw: wood('#6b5846', '#2e241a', 4) },
  flower: { color: '#f08a1c' },
  tableWood: { color: '#a27c55', size: 1.6, draw: wood('#a67f57', '#4b331d', 6) },
  darkWood: { color: '#5a4030', size: 1.2, draw: wood('#5f4433', '#22150d', 5) },
  shelfWood: { color: '#cb9c63', size: 1.2, draw: wood('#cc9e66', '#94683a', 3) },
  pine: { color: '#dcb98d', size: 1, draw: wood('#dfbd92', '#ab7c4c', 4) },
  tileGrey: { color: '#87888a', size: 1.2, draw: linenTiles('#87888a', '#a9aaab') },
  tileGreyLight: { color: '#bdbdba', size: 1.2, draw: linenTiles('#bdbdba', '#a3a3a0') },
  // Dark ovals and flowers between two rows of small flowers. One row is 0.3 m high, so it fits twice.
  tileBand: {
    color: '#c9c8c5',
    size: 0.6,
    draw: (c, s) => {
      c.fillStyle = '#cfcfcd';
      c.fillRect(0, 0, s, s);
      const h = s / 2;
      const flower = (x: number, y: number, r: number, petals: number) => {
        for (let k = 0; k < petals; k++) {
          const a = (k / petals) * Math.PI * 2;
          c.beginPath();
          c.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45, r * 0.2, a, 0, 7);
          c.fill();
        }
      };
      for (const top of [0, h]) {
        for (const y of [top + h * 0.075, top + h * 0.925]) {
          c.fillStyle = '#a4a4a8';
          c.fillRect(0, y - h * 0.07, s, h * 0.14);
          c.fillStyle = '#3d3d44';
          for (let i = 0; i < 12; i++) flower(((i + 0.5) / 12) * s, y, h * 0.06, 8);
        }
        const middle = top + h / 2;
        // The oval goes over the edge of the picture, so the pattern repeats without a seam.
        for (const x of [0, s]) {
          c.beginPath();
          c.ellipse(x, middle, s * 0.35, h * 0.24, 0, 0, 7);
          c.fillStyle = '#8b8b8e';
          c.fill();
          c.strokeStyle = '#3d3d44';
          c.lineWidth = 7;
          c.stroke();
          c.fillStyle = '#3d3d44';
          for (let i = -3; i <= 3; i++) flower(x + i * s * 0.085, middle, h * 0.045, 4);
        }
        c.save();
        c.translate(s / 2, middle);
        c.scale(0.8, 1);
        c.fillStyle = '#3d3d44';
        flower(0, 0, h * 0.38, 4);
        c.rotate(Math.PI / 4);
        c.fillRect(-h * 0.2, -h * 0.2, h * 0.4, h * 0.4);
        c.fillStyle = '#d9d9d7';
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) flower(x * h * 0.095, y * h * 0.095, h * 0.085, 8);
        c.restore();
      }
    },
  },
  tileWhite: {
    color: '#dfe0ea',
    size: 0.9,
    draw: (c, s) => {
      c.fillStyle = '#e3e3ec';
      c.fillRect(0, 0, s, s);
      const n = 6;
      const w = s / n;
      for (let i = -1; i <= n; i++) {
        for (let j = 0; j <= n * 2; j++) {
          const x = (i + (j % 2) / 2) * w;
          const y = (j * w) / 2;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + w / 2, y - w / 2);
          c.lineTo(x + w, y);
          c.lineTo(x + w / 2, y + w / 2);
          c.closePath();
          c.fillStyle = j % 3 ? '#eceaf2' : '#c9c8d6';
          c.fill();
          c.strokeStyle = '#a5a3b5';
          c.lineWidth = 3;
          c.stroke();
        }
      }
    },
  },
  tileFloral: {
    color: '#2b2531',
    size: 0.9,
    draw: tiles('#29232f', '#4a4252', 3, (c, s) => {
      for (let i = 0; i < 26; i++) {
        const x = random() * s;
        const y = random() * s;
        c.strokeStyle = '#a27f4c';
        c.lineWidth = 3;
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.ellipse(x + Math.cos(k * 1.26) * 10, y + Math.sin(k * 1.26) * 10, 9, 4, k * 1.26, 0, 7);
          c.stroke();
        }
      }
    }),
  },
  band: {
    color: '#777',
    size: 0.18,
    draw: (c, s) => {
      c.fillStyle = '#d9d8d2';
      c.fillRect(0, 0, s, s);
      c.fillStyle = '#25272a';
      c.fillRect(0, 0, s, s * 0.14);
      c.fillRect(0, s * 0.86, s, s * 0.14);
      c.beginPath();
      c.moveTo(s * 0.04, s * 0.5);
      c.lineTo(s * 0.4, s * 0.2);
      c.lineTo(s * 0.96, s * 0.5);
      c.lineTo(s * 0.6, s * 0.8);
      c.fill();
    },
  },
  bandBlack: { color: '#24272b' },
  bronze: { color: '#7d7056' },
  steel: { color: '#9da3a8' },
  darkSteel: { color: '#4b5257' },
  black: { color: '#1b1d20' },
  softBlack: { color: '#2b2d31' },
  navyChair: { color: '#26315e' },
  doorBlack: { color: '#20262d' },
  doorGreen: { color: '#7fa79c' },
  whiteTop: { color: '#f1f1ee' },
  white: { color: '#f3f4f4' },
  ceramic: { color: '#f7f7f5' },
  pink: { color: '#d9a9a6' },
  towel: { color: '#9d5b51', size: 0.2, draw: tiles('#9d5b51', '#84483f', 4) },
  sofa: { color: '#938c84', size: 1, draw: flat('#958e86', 9000, 0.03) },
  carton: { color: '#c19265', size: 1, draw: flat('#c19265', 1500, 0.05) },
  curtain: { color: '#a89871', size: 0.24, draw: tiles('#b0a079', '#5f5338', 4) },
  blind: { color: '#a99f91' },
  water: { color: '#a9d3dc', opacity: 0.6 },
  granite: { color: '#74777a', size: 0.6, draw: flat('#74777a', 9000, 0.03) },
  red: { color: '#b0232a' },
  tableBlue: { color: '#2b4a9b' },
  green: { color: '#1f9a72' },
  lime: { color: '#9acb2f' },
  clay: { color: '#c0a184' },
  copper: { color: '#b0704c' },
  orange: { color: '#e5692a' },
  yellow: { color: '#dba52b' },
  rubber: { color: '#26272a' },
  solar: {
    color: '#25324c',
    size: 1,
    draw: (c, s) => {
      c.fillStyle = '#22304b';
      c.fillRect(0, 0, s, s);
      c.strokeStyle = '#8793a8';
      for (let i = 0; i <= 8; i++) {
        c.lineWidth = i % 4 ? 1.5 : 5;
        c.beginPath();
        c.moveTo((i / 8) * s, 0);
        c.lineTo((i / 8) * s, s);
        c.moveTo(0, (i / 8) * s);
        c.lineTo(s, (i / 8) * s);
        c.stroke();
      }
    },
  },
  glassGreen: { color: '#2f9a57', opacity: 0.5 },
  glassClear: { color: '#dbe9e6', opacity: 0.16 },
  glassFrost: { color: '#e4ece9', opacity: 0.72 },
  glassFloral: { color: '#5d757b', opacity: 0.93, size: 0.5, draw: (c, s) => {
    c.fillStyle = '#3e4b52';
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      c.fillStyle = ['#7fa1a8', '#a39a8c', '#5d7a83'][i % 3]!;
      const x = random() * s;
      const y = random() * s;
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.arc(x + Math.cos(k * 1.26) * 15, y + Math.sin(k * 1.26) * 15, 11, 0, 7);
        c.fill();
      }
    }
  } },
  sheetMetal: { color: '#9aa3a4', size: 1, draw: (c, s) => {
    flat('#98a2a3', 7000, 0.1)(c, s);
    c.fillStyle = 'rgba(40,50,55,.45)';
    for (let i = 0; i < 4; i++) c.fillRect((i / 4) * s, 0, 8, s);
  } },
  screen: { color: '#0d1015' },
  lamp: { color: '#ffffff' },
  'gate-small': { color: '#fff', image: 'gate-small' },
  'gate-large': { color: '#fff', image: 'gate-large' },
  'front-door': { color: '#fff', image: 'front-door' },
  calligraphy: { color: '#fff', image: 'calligraphy' },
  banner: { color: '#fff', image: 'banner' },
  'power-panel': { color: '#fff', image: 'power-panel' },
  'power-boxes': { color: '#fff', image: 'power-boxes' },
  heater: { color: '#fff', image: 'heater' },
  'poster-learn': { color: '#fff', image: 'poster-learn' },
  'poster-believe': { color: '#fff', image: 'poster-believe' },
  'poster-focus': { color: '#fff', image: 'poster-focus' },
  'poster-future': { color: '#fff', image: 'poster-future' },
  'portrait-1': { color: '#fff', image: 'portrait-1' },
  'portrait-2': { color: '#fff', image: 'portrait-2' },
} satisfies Record<string, MaterialSpec>;

export type Mat = keyof typeof MATERIALS;

const specs: Record<Mat, MaterialSpec> = MATERIALS;
const maps = new Map<Mat, THREE.Texture>();
const loader = new THREE.TextureLoader();

export const patternSize = (mat: Mat): number => specs[mat].size ?? 1;
export const isPicture = (mat: Mat): boolean => !!specs[mat].image;
export const isSeeThrough = (mat: Mat): boolean => (specs[mat].opacity ?? 1) < 0.9;

function mapOf(mat: Mat): THREE.Texture | null {
  const spec = specs[mat];
  if (!spec.draw && !spec.image) return null;
  let map = maps.get(mat);
  if (!map) {
    if (spec.image) {
      map = loader.load(`textures/${spec.image}.jpg`);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 512;
      spec.draw!(canvas.getContext('2d')!, 512);
      map = new THREE.CanvasTexture(canvas);
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
    }
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    maps.set(mat, map);
  }
  return map;
}

/** `baked` surfaces already have their light stored in the corners. The others use the sun and sky. */
export function createMaterial(mat: Mat, baked: boolean): THREE.Material {
  const spec = specs[mat];
  const map = mapOf(mat);
  const options = {
    color: map ? '#ffffff' : spec.color,
    map,
    transparent: spec.opacity !== undefined,
    opacity: spec.opacity ?? 1,
    depthWrite: spec.opacity === undefined || spec.opacity >= 0.9,
  };
  return baked
    ? new THREE.MeshBasicMaterial({ ...options, vertexColors: true })
    : new THREE.MeshLambertMaterial(options);
}
