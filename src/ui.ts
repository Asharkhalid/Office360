import { h, icon } from './dom';
import { doors, doorTurn, hallCorners, kitchenEntrance, outdoorPlaces, rooms } from './office/plan';
import { tour } from './tour.config';

export interface UiActions {
  start(): void;
  useDoor(): void;
  toggleView(): void;
  toggleMotion(): void;
  /** Left/right and forward/back, from -1 to 1. */
  joystick(x: number, y: number): void;
}

const SVG = 'http://www.w3.org/2000/svg';
const svg = (name: string, attributes: Record<string, string | number>, text?: string) => {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text) element.textContent = text;
  return element;
};

export class Ui {
  readonly stage = h('div', { class: 'stage', tabindex: '0', role: 'application', 'aria-label': '3D office. Use the arrow keys to walk and turn, and E to open or close a door.' });
  private place = h('div', { class: 'place', 'aria-live': 'polite' });
  private doorButton = h('button', { class: 'door-button', type: 'button', hidden: true });
  private viewButton: HTMLButtonElement;
  private motionButton: HTMLButtonElement;
  private mapButton: HTMLButtonElement;
  private map = h('section', { class: 'map', 'aria-label': 'Map', hidden: true });
  private mapHere: SVGElement | null = null;
  private mapLevel = '';
  private controls = h('div', { class: 'controls', hidden: true });
  private welcome: HTMLElement;
  private startButton: HTMLButtonElement;
  private loadingBar = h('span', { class: 'bar' });
  private toastBox = h('div', { class: 'toast', role: 'status', hidden: true });
  private toastTimer = 0;
  private root: HTMLElement;

  constructor(app: HTMLElement, private actions: UiActions) {
    const button = (label: string, symbol: Parameters<typeof icon>[0], onclick: () => void) => {
      const element = h('button', { class: 'tool', type: 'button', 'aria-label': label, title: label, onclick }) as HTMLButtonElement;
      element.append(icon(symbol));
      return element;
    };
    this.viewButton = h('button', { class: 'tool wide', type: 'button', onclick: () => actions.toggleView() }, icon('person'), h('span', {}, 'My eyes'));
    this.mapButton = h('button', { class: 'tool wide', type: 'button', 'aria-expanded': 'false', onclick: () => this.toggleMap() }, icon('rooms'), h('span', {}, 'Map'));
    this.motionButton = button('Motion control', 'motion', () => actions.toggleMotion());
    this.motionButton.hidden = true;
    const full = button('Fullscreen', 'expand', () => void this.toggleFullscreen());
    full.hidden = !document.fullscreenEnabled;
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      full.replaceChildren(icon(on ? 'shrink' : 'expand'));
      full.setAttribute('aria-label', on ? 'Leave fullscreen' : 'Fullscreen');
      full.title = on ? 'Leave fullscreen' : 'Fullscreen';
    });
    this.doorButton.addEventListener('click', () => actions.useDoor());

    this.controls.append(this.joystick(), h('div', { class: 'tools' }, this.viewButton, this.mapButton, this.motionButton, full), this.doorButton);

    this.startButton = h('button', { class: 'primary', type: 'button', disabled: true, onclick: () => this.begin() }, 'Loading…') as HTMLButtonElement;
    const key = (...names: string[]) => names.map((name) => h('kbd', {}, name));
    this.welcome = h(
      'main', { class: 'welcome' },
      h('p', { class: 'brand' }, tour.site.businessName),
      h('h1', {}, tour.welcome.title),
      h('p', {}, tour.welcome.text),
      this.startButton,
      h('div', { class: 'progress', 'aria-hidden': 'true' }, this.loadingBar),
      h('ul', { class: 'help for-mouse' },
        h('li', {}, h('span', {}, ...key('↑', '↓')), 'Walk forward and back'),
        h('li', {}, h('span', {}, ...key('←', '→')), 'Turn, or drag the picture'),
        h('li', {}, h('span', {}, ...key('Scroll')), 'Look up and down'),
        h('li', {}, h('span', {}, ...key('E')), 'Open or close a door'),
        h('li', {}, h('span', {}, ...key('Shift')), 'Hold to walk faster')),
      h('ul', { class: 'help for-touch' },
        h('li', {}, 'Move the round stick to walk.'),
        h('li', {}, 'Drag the picture to look around, up and down.'),
        h('li', {}, 'Tap the door button to open or close a door.')),
    );
    this.root = h(
      'div', { class: 'tour' },
      this.stage,
      h('header', { class: 'topbar' },
        h('div', { class: 'title' }, h('strong', {}, tour.site.businessName), this.place),
        h('a', { class: 'contact', href: tour.contact.url, target: '_blank', rel: 'noopener' }, tour.contact.label)),
      this.controls, this.map, this.toastBox, this.welcome,
    );
    app.append(this.root);
  }

  private begin(): void {
    this.welcome.hidden = true;
    this.controls.hidden = false;
    this.root.classList.add('is-started');
    this.stage.focus({ preventScroll: true });
    this.actions.start();
  }

  progress(part: number): void {
    this.loadingBar.style.width = `${Math.round(part * 100)}%`;
  }

  ready(): void {
    this.progress(1);
    this.root.classList.add('is-ready');
    this.startButton.disabled = false;
    this.startButton.textContent = tour.welcome.startLabel;
  }

  /** Shows a message that replaces the start card. */
  problem(title: string, text: string): void {
    this.controls.hidden = true;
    this.map.hidden = true;
    this.welcome.hidden = false;
    this.welcome.replaceChildren(
      h('h1', {}, title), h('p', { role: 'alert' }, text),
      h('button', { class: 'primary', type: 'button', onclick: () => location.reload() }, 'Try again'),
    );
  }

  setPlace(name: string): void {
    if (this.place.textContent !== name) this.place.textContent = name;
  }

  setDoor(text: string | null, withKey: boolean): void {
    this.doorButton.hidden = !text;
    const label = text ?? '';
    if (this.doorButton.dataset.label === label) return;
    this.doorButton.dataset.label = label;
    this.doorButton.replaceChildren(label, ...(withKey && label ? [h('kbd', {}, 'E')] : []));
  }

  setView(ownEyes: boolean): void {
    this.viewButton.replaceChildren(icon(ownEyes ? 'person' : 'eye'), h('span', {}, ownEyes ? 'See the person' : 'My eyes'));
  }

  showMotion(on: boolean): void {
    this.motionButton.hidden = false;
    this.motionButton.setAttribute('aria-pressed', String(on));
  }

  toast(text: string): void {
    this.toastBox.textContent = text;
    this.toastBox.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => (this.toastBox.hidden = true), 4200);
  }

  private async toggleFullscreen(): Promise<void> {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      this.toast('Fullscreen is not allowed here.');
    }
  }

  toggleMap(): void {
    this.map.hidden = !this.map.hidden;
    this.mapButton.setAttribute('aria-expanded', String(!this.map.hidden));
  }

  /** Moves the dot on the map. `heading` is in radians. */
  updateMap(x: number, y: number, z: number, heading: number): void {
    if (this.map.hidden) return;
    const level = y > 6.4 ? 'Roof' : y > 2.6 ? 'Upper floor' : 'Ground floor';
    if (level !== this.mapLevel) this.drawMap(level);
    this.mapHere?.setAttribute('transform', `translate(${x} ${z}) rotate(${(heading * 180) / Math.PI})`);
  }

  private drawMap(level: string): void {
    this.mapLevel = level;
    const ground = level === 'Ground floor';
    const base = ground ? 0 : level === 'Roof' ? 7.2 : 3.6;
    const drawing = svg('svg', { viewBox: ground ? '-7.2 -1.8 24.2 29.2' : '-4.7 -1.9 21.6 21.7', role: 'img', 'aria-label': `${level}. The dot shows where you are.` });
    const label = (name: string, x0: number, z0: number, x1: number, z1: number, cls: string, shift = 0) => {
      drawing.append(svg('rect', { x: x0, y: z0, width: x1 - x0, height: z1 - z0, class: cls }));
      // Short name in small rooms
      if (x1 - x0 < 3.05) name = name.replace('Washroom', 'WC');
      const words = x1 - x0 < name.length * 0.54 ? name.split(' ') : [name];
      words.forEach((word, i) => drawing.append(svg('text', { x: (x0 + x1) / 2 + shift, y: (z0 + z1) / 2 + (i - (words.length - 1) / 2) * 0.8 + 0.27, class: x1 - x0 < 3.05 ? 'small' : '' }, word)));
    };
    for (const p of outdoorPlaces) {
      // The terrace has two parts, but only one name on the map.
      const second = p.name === 'Terrace' && p.z0 !== 0;
      if (p.y !== base) continue;
      if (p.name === 'Street') label(p.name, -6.8, 20.2, 16.4, 27.2, 'out');
      else if (p.name === 'Garden') label(p.name, -6.6, 15, 7.4, 20.2, 'out');
      else if (p.name !== 'Front Porch' || p.z0 === 15) label(second ? '' : p.name, p.x0, p.z0, p.x1, p.z1, 'out');
      else label('Gym', p.x0, p.z0, p.x1, p.z1, 'out');
    }
    for (const r of rooms) if (r.y === base && r.id !== 'main-hall-end') label(r.name, r.x0, r.z0, r.x1, r.z1, 'room', r.id === 'main-hall' ? -2 : 0);
    // The slanted corners of the main hall
    if (ground) {
      const [meeting, kitchen, window] = hallCorners;
      const path = (cls: string, points: (readonly [number, number])[]) => drawing.append(svg('polyline', { class: cls, points: points.map((p) => p.join(',')).join(' ') }));
      const [a, c] = [meeting![0], meeting![1]];
      const end = rooms.find((r) => r.id === 'main-hall-end')!;
      const walls = [window![2], kitchen![0], kitchen![1], [kitchen![1][0], end.z0], [a[0], end.z0], a, c] as const;
      path('hall', [...walls, [c[0], c[1] + 0.1], [0.1, c[1] + 0.1], [0.1, window![2][1]]]);
      path('wall', [...walls]);
    }
    const gap = (x: number, z: number, w: number, turn: number) => drawing.append(svg('rect', { class: 'gap', x: x - w / 2, y: z - 0.13, width: w, height: 0.26, transform: `rotate(${turn} ${x} ${z})` }));
    const cabinDoor = doors.find((d) => d.slide)!;
    for (const d of doors) {
      if ((d.y ?? 0) > base + 0.1 || (d.y ?? 0) < base - 0.2) continue;
      gap(d.x, d.z, d.width, doorTurn(d));
    }
    if (ground) {
      // The open kitchen entrance, the open way between the halls, and the cabin
      gap(kitchenEntrance.x, kitchenEntrance.z, kitchenEntrance.width, kitchenEntrance.turn);
      gap(8, 9.3, 5.8, 0);
      label('Cabin', 7.3, 4, 11, 6.6, 'glass');
      label('Store', 11, 4, 16.2, 8.6, 'out');
      gap(cabinDoor.x, cabinDoor.z, cabinDoor.width, 0);
    }
    this.mapHere = svg('g', { class: 'here' });
    this.mapHere.append(svg('path', { d: 'M0 -1.5 L0.75 0.1 L-0.75 0.1 Z' }), svg('circle', { r: 0.55 }));
    drawing.append(this.mapHere);
    this.map.replaceChildren(h('h2', {}, level), drawing as unknown as Node);
  }

  private joystick(): HTMLElement {
    const knob = h('span', { class: 'knob' }, icon('arrow'));
    const pad = h('div', { class: 'stick', 'aria-hidden': 'true' }, knob);
    let pointer = -1;
    const move = (event: PointerEvent) => {
      const box = pad.getBoundingClientRect();
      const reach = box.width * 0.36;
      let x = (event.clientX - box.left - box.width / 2) / reach;
      let y = (event.clientY - box.top - box.height / 2) / reach;
      const length = Math.hypot(x, y);
      if (length > 1) [x, y] = [x / length, y / length];
      knob.style.translate = `${x * reach}px ${y * reach}px`;
      const dead = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
      this.actions.joystick(dead(x), dead(y));
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = -1;
      knob.style.translate = '';
      this.actions.joystick(0, 0);
    };
    pad.addEventListener('pointerdown', (event) => {
      if (pointer !== -1) return;
      pointer = event.pointerId;
      pad.setPointerCapture(pointer);
      event.preventDefault();
      move(event);
    });
    pad.addEventListener('pointermove', (event) => event.pointerId === pointer && move(event));
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    pad.addEventListener('lostpointercapture', end);
    return pad;
  }
}
