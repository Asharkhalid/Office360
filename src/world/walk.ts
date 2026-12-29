import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { furnish } from '../office/furniture';
import { buildHouse, loft, mirrors, cornerRoom, outdoorPlaces, rooms, STREET, type Room } from '../office/plan';
import { tour } from '../tour.config';
import { Builder } from './builder';
import { createDoors, type SwingDoor } from './doors';
import { Person } from './person';
import { Physics } from './physics';

const EYES = 1.6;
const NEAR_DOOR = 1.7;
/** How far the visitor can look down and up. 1.57 is straight. */
const LOOK_DOWN = -1.45;
const LOOK_UP = 1.45;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export interface WalkEvents {
  place(name: string): void;
  door(text: string | null): void;
  moved(x: number, y: number, z: number, heading: number): void;
  view(ownEyes: boolean): void;
  message(text: string): void;
}

export interface Input {
  forward: number;
  side: number;
  turn: number;
  /** 1 looks up, -1 looks down. */
  look: number;
  run: boolean;
}

export class Walk {
  readonly input: Input = { forward: 0, side: 0, turn: 0, look: 0, run: false };
  ownEyes = false;
  /** Where the person stands. y is the height of the feet. */
  readonly position = { x: tour.start.x, y: STREET, z: tour.start.z };
  heading = (tour.start.direction * Math.PI) / 180;
  pitch = -0.2;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(62, 1, 0.05, 160);
  private sun = new THREE.DirectionalLight('#fff1da', 2.6);
  private person = new Person();
  readonly doors: SwingDoor[] = createDoors();
  private physics!: Physics;
  private velocity = new THREE.Vector2();
  private fall = 0;
  private shownY = this.position.y;
  private distance = 3.2;
  private nearDoor: SwingDoor | null = null;
  private last = 0;
  private started = false;
  private motion: { heading: number } | null = null;

  constructor(private stage: HTMLElement, private events: WalkEvents) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    stage.append(this.renderer.domElement);
    this.camera.rotation.order = 'YXZ';
    new ResizeObserver(() => this.resize()).observe(stage);
    this.resize();
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  async build(progress: (part: number) => void): Promise<void> {
    const { scene, sun } = this;
    scene.background = sky();
    scene.fog = new THREE.Fog('#d9dcdc', 45, 140);
    scene.add(new THREE.HemisphereLight('#f3f6fa', '#a59c90', 2.1));
    sun.position.set(2, 26, 42);
    sun.target.position.set(7, 0, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -20, near: 5, far: 80 });
    sun.shadow.normalBias = 0.05;
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);

    const builder = new Builder([loft, ...rooms]);
    buildHouse(builder);
    furnish(builder);
    await builder.finish(scene, progress);
    // The end of the street
    builder.block({ x0: -13, x1: 27, y0: -1, y1: 6, z0: 28.4, z1: 29 });
    this.physics = new Physics(builder.colliders, () => [...builder.slants, ...this.leaves]);
    for (const door of this.doors) scene.add(door.group);
    scene.add(this.person.group);
    this.hangMirrors();

    this.updateCamera(1);
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(scene, this.camera);
    this.events.view(this.ownEyes);
    this.renderer.setAnimationLoop((time) => this.frame(time));
  }

  private mirrors: Reflector[] = [];

  private hangMirrors(): void {
    for (const m of mirrors) {
      const mirror = new Reflector(new THREE.PlaneGeometry(m.width, m.height), { textureWidth: 512, textureHeight: 512, color: 0x7f7f7f });
      const turn = (-m.turn * Math.PI) / 180;
      mirror.position.set(m.x + Math.sin(turn) * 0.03, m.y, m.z + Math.cos(turn) * 0.03);
      mirror.rotation.y = turn;
      // With "My eyes" the head is hidden, but in the mirror the whole person is visible.
      const draw = mirror.onBeforeRender;
      mirror.onBeforeRender = (...args) => {
        this.person.setOwnEyes(false);
        draw.apply(mirror, args);
        this.person.setOwnEyes(this.ownEyes);
      };
      this.mirrors.push(mirror);
      this.scene.add(mirror);
    }
  }

  private get leaves() {
    return this.doors.flatMap((door) => door.hinges.map((hinge) => hinge.leaf));
  }

  start(): void {
    this.started = true;
  }

  look(dx: number, dy: number): void {
    if (this.motion) return;
    this.heading -= dx;
    this.glide = 0;
    this.pitch = clamp(this.pitch + dy, LOOK_DOWN, LOOK_UP);
  }

  /** Looks up or down with the mouse wheel. The view glides, because a wheel moves in big steps. */
  scroll(dy: number): void {
    if (this.motion) return;
    this.glide = clamp(this.pitch + this.glide + dy, LOOK_DOWN, LOOK_UP) - this.pitch;
  }

  private glide = 0;

  toggleView(): void {
    this.ownEyes = !this.ownEyes;
    this.events.view(this.ownEyes);
  }

  /** Opens or closes the door next to the person. */
  useDoor(door = this.nearDoor): void {
    if (!door) return;
    if (door.distanceTo(this.position.x, this.position.z) > 3 || Math.abs(door.y - this.position.y) > 1.5 || !this.canReach(door)) {
      this.events.message('Walk closer to use this door.');
      return;
    }
    this.person.reachOut();
    if (door.spec.locked) {
      this.events.message(door.spec.locked);
      return;
    }
    if (door.isOpen && door.isBlockedBy(this.position.x, this.position.z)) {
      this.events.message('Step out of the doorway to close the door.');
      return;
    }
    door.toggle(this.position.x, this.position.z);
    this.nearDoor = null;
  }

  /** False if a wall is between the person and the door. */
  private canReach(door: SwingDoor): boolean {
    const { x, y, z } = this.position;
    const most = Math.max(0, door.spec.width / 2 - 0.15);
    // The nearest point of the doorway, a little before the door itself
    const { along, dx, dz } = door.place(x, z);
    const near = clamp(along, -most, most);
    const way = new THREE.Vector3(door.spec.x + dx * near - x, 0, door.spec.z + dz * near - z);
    const length = way.length();
    if (length < 0.35) return true;
    way.setLength(length - 0.1);
    const eye = new THREE.Vector3(x, y + 1.4, z);
    return !this.physics.boxes.some((b) => b.y1 - b.y0 > 1.5 && rayHits(b, eye, way));
  }

  /** Uses the door under the mouse or finger. */
  useDoorAt(clientX: number, clientY: number): void {
    const box = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), this.camera);
    ray.far = 9;
    const hit = ray.intersectObjects(this.doors.map((door) => door.group))[0];
    const door = hit?.object.userData.door as SwingDoor | undefined;
    if (!hit || !door) return;
    // Not through walls
    const o = ray.ray.origin;
    const d = ray.ray.direction.clone().multiplyScalar(hit.distance - 0.3);
    if (hit.distance > 0.3 && this.physics.boxes.some((b) => b.y1 - b.y0 > 2 && rayHits(b, o, d))) return;
    this.useDoor(door);
  }

  setMotion(angles: { heading: number; pitch: number } | null): void {
    if (!angles) {
      this.motion = null;
      return;
    }
    // The first reading keeps the direction in which the person already looks.
    this.motion ??= { heading: this.heading - angles.heading };
    this.heading = this.motion.heading + angles.heading;
    this.pitch = clamp(angles.pitch, LOOK_DOWN, LOOK_UP);
  }

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.stage;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * this.quality);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 74 : 62;
    this.camera.updateProjectionMatrix();
  }

  private quality = 1;
  private slow = 0;

  /** Slow computers and phones get fewer pixels, so that walking stays smooth. */
  private watchSpeed(dt: number): void {
    this.slow = dt > 0.034 ? this.slow + dt : Math.max(0, this.slow - dt * 2);
    if (this.slow > 1.5 && this.quality > 0.5) {
      this.quality -= 0.2;
      this.slow = 0;
      this.resize();
    }
  }

  private frame(time: number): void {
    const real = (time - this.last) / 1000;
    this.last = time;
    if (real <= 0 || real > 1) return;
    if (this.started && document.visibilityState === 'visible') this.watchSpeed(real);
    let dt = Math.min(real, 0.25);
    let doorsMoved = false;
    // Small steps, so that nobody can pass through a wall on a slow computer.
    while (dt > 0) {
      const step = Math.min(dt, 1 / 60);
      dt -= step;
      for (const door of this.doors) doorsMoved = door.update(step) || doorsMoved;
      this.step(step);
    }
    this.updateCamera(real);
    this.updateSurroundings();
    // The sun shadow only changes when something moves outside or a door moves.
    if (doorsMoved || (this.velocity.length() > 0.05 && !this.room)) this.renderer.shadowMap.needsUpdate = true;
    // A mirror draws the room a second time, so it only works when somebody is near.
    for (const m of this.mirrors) m.visible = m.position.distanceTo(this.camera.position) < 4;
    this.renderer.render(this.scene, this.camera);
  }

  private step(dt: number): void {
    const { input, position } = this;
    if (!this.started) {
      this.person.update(dt, 0, reducedMotion.matches);
      return;
    }
    if (!this.motion) {
      this.heading += input.turn * dt * 1.9;
      const part = this.glide * (reducedMotion.matches ? 1 : Math.min(1, dt * 12));
      this.glide -= part;
      this.pitch = clamp(this.pitch + part + input.look * dt * 1.2, LOOK_DOWN, LOOK_UP);
    }
    const length = Math.max(1, Math.hypot(input.forward, input.side));
    const speed = input.run ? tour.runSpeed : tour.walkSpeed;
    const forward = (input.forward / length) * speed * (input.forward < 0 ? 0.75 : 1);
    const side = (input.side / length) * speed * 0.8;
    const [sin, cos] = [Math.sin(this.heading), Math.cos(this.heading)];
    const wanted = new THREE.Vector2(sin * forward + cos * side, -cos * forward + sin * side);
    this.velocity.lerp(wanted, Math.min(1, dt * 10));
    if (this.velocity.length() < 0.01) this.velocity.set(0, 0);

    const before = { x: position.x, z: position.z };
    position.x += this.velocity.x * dt;
    position.z += this.velocity.y * dt;
    this.physics.resolve(position, position.y);
    // A wall or closed door stops the person, so nobody slides forward when the door opens.
    const real = new THREE.Vector2(position.x - before.x, position.z - before.z).divideScalar(dt);
    if (real.length() < this.velocity.length()) this.velocity.copy(real);

    const ground = this.physics.groundAt(position.x, position.z, position.y);
    if (ground >= position.y - 0.45) {
      position.y = ground;
      this.fall = 0;
    } else {
      this.fall += 9.8 * dt;
      position.y = Math.max(ground, position.y - this.fall * dt);
    }
    if (position.y < -4) Object.assign(position, { x: tour.start.x, y: STREET, z: tour.start.z });
    this.shownY += (position.y - this.shownY) * Math.min(1, dt * 14);

    // The feet only move as fast as the person really moves, so nobody runs on the spot at a wall.
    const moved = Math.hypot(position.x - before.x, position.z - before.z) / dt;
    const backwards = (position.x - before.x) * sin - (position.z - before.z) * cos < -0.002 * dt * 60 && input.forward < 0;
    this.person.update(dt, backwards ? -moved : moved, reducedMotion.matches);
  }

  private updateCamera(dt: number): void {
    const { position, camera, person, heading, pitch } = this;
    const y = this.shownY;
    person.group.position.set(position.x, y, position.z);
    person.group.rotation.y = -heading;
    camera.rotation.y = -heading;
    camera.rotation.x = pitch;
    const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
    if (this.ownEyes) {
      person.group.visible = true;
      person.setOwnEyes(true);
      const bob = reducedMotion.matches ? 0 : Math.sin(this.last / 105) * 0.012 * Math.min(1, this.velocity.length() / 1.5);
      // The eyes are in front of the body, so that looking down shows the feet.
      const lean = 0.07 + Math.max(0, -pitch) * 0.05;
      camera.position.set(position.x + sin * lean, y + EYES + bob, position.z - cos * lean);
      return;
    }
    // Behind the person, but never behind a wall.
    const from = { x: position.x, y: y + 1.55, z: position.z };
    const back = 3.2;
    const over = 0.28;
    // Looking up at the ceiling, the camera stays behind the person and does not go under them.
    const orbit = Math.min(pitch, 0.1);
    const flat = Math.cos(orbit) * back;
    const [dx, dy, dz] = [-sin * flat + cos * over, -Math.sin(orbit) * back + 0.12, cos * flat + sin * over];
    const free = this.physics.clearView(from.x, from.y, from.z, dx, dy, dz) * back;
    this.distance = free < this.distance ? free : this.distance + (free - this.distance) * Math.min(1, dt * 4);
    const k = this.distance / back;
    camera.position.set(from.x + dx * k, from.y + dy * k, from.z + dz * k);
    person.setOwnEyes(false);
    // With no space behind the person, look past them.
    person.group.visible = this.distance > 0.55;
  }

  private room: Room | undefined;

  private updateSurroundings(): void {
    const { x, y, z } = this.position;
    this.room = (y < 2.9 ? cornerRoom(x, z) : undefined) ?? rooms.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && y > r.y - 0.4 && y < r.y + 2.9);
    const place = this.room ?? outdoorPlaces.find((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && Math.abs(y - p.y) < 1);
    if (place) this.events.place(place.name);
    this.events.moved(x, y, z, this.heading);

    let best: SwingDoor | null = null;
    let score = Infinity;
    for (const door of this.doors) {
      if (Math.abs(door.y - y) > 1) continue;
      const distance = door.distanceTo(x, z);
      if (distance > NEAR_DOOR || !this.canReach(door)) continue;
      const facing = Math.sin(this.heading) * (door.spec.x - x) - Math.cos(this.heading) * (door.spec.z - z);
      if (distance + (facing < -0.1 ? 1.2 : 0) >= NEAR_DOOR + 0.3) continue;
      // Of two doors next to each other, take the one that the person looks at.
      const s = distance + 1 - facing / Math.max(0.01, Math.hypot(door.spec.x - x, door.spec.z - z));
      if (s < score) [best, score] = [door, s];
    }
    this.nearDoor = best;
    this.events.door(best ? `${best.isOpen ? 'Close' : 'Open'} the ${best.spec.name}` : null);
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function rayHits(b: { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number }, o: THREE.Vector3, d: THREE.Vector3): boolean {
  const box = new THREE.Box3(new THREE.Vector3(b.x0, b.y0, b.z0), new THREE.Vector3(b.x1, b.y1, b.z1));
  const length = d.length();
  const hit = new THREE.Ray(o, d.clone().normalize()).intersectBox(box, new THREE.Vector3());
  return !!hit && hit.distanceTo(o) < length;
}

function sky(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#7fa9cf');
  g.addColorStop(0.36, '#b9cfde');
  g.addColorStop(0.5, '#e6e3da');
  g.addColorStop(1, '#c9c5bb');
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
