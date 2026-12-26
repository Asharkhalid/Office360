import * as THREE from 'three';

const paint = (color: string) => new THREE.MeshLambertMaterial({ color });

interface Limb {
  upper: THREE.Group;
  lower: THREE.Group;
}

/** The visitor: a simple person with legs, feet and arms that move while walking. Looks to -z. */
export class Person {
  readonly group = new THREE.Group();
  private body = new THREE.Group();
  private head = new THREE.Group();
  private legs: Limb[] = [];
  private arms: Limb[] = [];
  private shadow: THREE.Mesh;
  private phase = 0;
  private stride = 0;
  private reach = 0;
  private time = 0;

  constructor() {
    const skin = paint('#b98058');
    const shirt = paint('#2f6f8f');
    const collar = paint('#24566f');
    const trousers = paint('#2c313b');
    const shoe = paint('#51301d');
    const sole = paint('#17130f');
    const hair = paint('#1d1714');
    const add = (to: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      to.add(mesh);
      return mesh;
    };

    this.group.add(this.body);
    // Chest, waist and neck
    const chest = add(this.body, new THREE.CapsuleGeometry(0.17, 0.3, 6, 20), shirt, 0, 1.2);
    chest.scale.set(1.2, 1, 0.68);
    const waist = add(this.body, new THREE.CapsuleGeometry(0.15, 0.1, 6, 20), trousers, 0, 0.94);
    waist.scale.set(1.08, 1, 0.74);
    add(this.body, new THREE.CylinderGeometry(0.163, 0.163, 0.035, 24), sole, 0, 1.0).scale.z = 0.72;
    add(this.body, new THREE.CylinderGeometry(0.052, 0.06, 0.12, 14), skin, 0, 1.49);
    const ring = add(this.body, new THREE.TorusGeometry(0.064, 0.02, 10, 24), collar, 0, 1.475);
    ring.rotation.x = Math.PI / 2;

    this.head.position.y = 1.53;
    this.body.add(this.head);
    add(this.head, new THREE.SphereGeometry(0.105, 24, 18), skin, 0, 0.1).scale.set(0.9, 1.2, 1);
    add(this.head, new THREE.SphereGeometry(0.113, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, 0, 0.128, 0.012).scale.set(0.93, 1.08, 1);
    add(this.head, new THREE.SphereGeometry(0.1, 20, 14), hair, 0, 0.1, 0.03).scale.set(0.92, 1, 0.92);
    add(this.head, new THREE.SphereGeometry(0.018, 10, 8), skin, 0, 0.085, -0.108);
    for (const side of [-1, 1]) {
      add(this.head, new THREE.SphereGeometry(0.022, 10, 8), skin, side * 0.097, 0.09, 0.005).scale.set(0.5, 1.2, 0.8);
      add(this.head, new THREE.SphereGeometry(0.011, 8, 8), sole, side * 0.036, 0.115, -0.094);
    }

    for (const side of [-1, 1]) {
      const leg = limb(side * 0.092, 0.92, 0.43);
      add(leg.upper, new THREE.CapsuleGeometry(0.08, 0.33, 6, 14), trousers, 0, -0.2);
      add(leg.lower, new THREE.CapsuleGeometry(0.06, 0.32, 6, 14), trousers, 0, -0.2);
      const foot = add(leg.lower, new THREE.CapsuleGeometry(0.047, 0.16, 6, 14), shoe, 0, -0.425, -0.055);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1.02, 1, 1);
      add(leg.lower, new THREE.BoxGeometry(0.094, 0.022, 0.255), sole, 0, -0.474, -0.055);
      this.body.add(leg.upper);
      this.legs.push(leg);

      const arm = limb(side * 0.212, 1.375, 0.27);
      add(arm.upper, new THREE.CapsuleGeometry(0.056, 0.22, 8, 16), shirt, 0, -0.12);
      add(arm.lower, new THREE.CapsuleGeometry(0.046, 0.2, 8, 16), shirt, 0, -0.1);
      add(arm.lower, new THREE.CapsuleGeometry(0.036, 0.06, 6, 12), skin, 0, -0.27);
      arm.upper.rotation.z = side * 0.1;
      this.body.add(arm.upper);
      this.arms.push(arm);
    }

    // A soft shadow under the feet, because the lamps do not make one.
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const c = canvas.getContext('2d')!;
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,.5)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.012;
    this.shadow.renderOrder = 1;
    this.group.add(this.shadow);
  }

  /** From the person's own eyes the head is hidden, but the body, legs and feet stay visible. */
  setOwnEyes(on: boolean): void {
    this.head.visible = !on;
  }

  reachOut(): void {
    this.reach = 1;
  }

  /** `speed` is in metres per second. It is negative when walking backwards. */
  update(dt: number, speed: number, still: boolean): void {
    this.time += dt;
    const wanted = Math.min(1, Math.abs(speed) / 1.7);
    this.stride += (wanted - this.stride) * Math.min(1, dt * 9);
    this.phase += dt * speed * 4.4;
    const s = this.stride;
    this.reach = Math.max(0, this.reach - dt * 1.6);
    const lift = Math.sin(Math.min(1, this.reach * 1.2) * Math.PI);

    this.legs.forEach((leg, i) => {
      const p = this.phase + i * Math.PI;
      leg.upper.rotation.x = Math.sin(p) * 0.5 * s;
      // The knee bends while the foot is in the air.
      leg.lower.rotation.x = -(Math.max(0, Math.cos(p)) * 0.95 + 0.06) * s;
    });
    this.arms.forEach((arm, i) => {
      const p = this.phase + (1 - i) * Math.PI;
      arm.upper.rotation.x = Math.sin(p) * 0.42 * s;
      arm.lower.rotation.x = 0.16 + 0.3 * s;
      if (i === 1 && lift > 0) {
        arm.upper.rotation.x += (1.15 - arm.upper.rotation.x) * lift;
        arm.lower.rotation.x += (0.35 - arm.lower.rotation.x) * lift;
      }
    });
    this.body.position.y = -0.03 * s + Math.abs(Math.cos(this.phase)) * 0.035 * s;
    this.body.rotation.y = Math.sin(this.phase) * 0.05 * s;
    this.body.rotation.x = -0.035 * s * Math.sign(speed || 1);
    if (!still) this.head.rotation.x = Math.sin(this.time * 1.1) * 0.012;
  }
}

function limb(x: number, y: number, length: number): Limb {
  const upper = new THREE.Group();
  upper.position.set(x, y, 0);
  const lower = new THREE.Group();
  lower.position.y = -length;
  upper.add(lower);
  return { upper, lower };
}
