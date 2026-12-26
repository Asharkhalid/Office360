import '@fontsource-variable/schibsted-grotesk/wght.css';
import * as THREE from 'three';
import './style.css';
import { Ui } from './ui';
import { Walk } from './world/walk';

const touch = matchMedia('(pointer: coarse)').matches;
let walk: Walk | undefined;
let motionOn = false;
const stick = { x: 0, y: 0 };
const keys = new Set<string>();

const ui = new Ui(document.getElementById('app')!, {
  start: () => walk?.start(),
  useDoor: () => walk?.useDoor(),
  toggleView: () => walk?.toggleView(),
  toggleMotion: () => void toggleMotion(),
  joystick: (x, y) => {
    Object.assign(stick, { x, y });
    updateInput();
  },
});

function updateInput(): void {
  if (!walk) return;
  const on = (...names: string[]) => (names.some((name) => keys.has(name)) ? 1 : 0);
  walk.input.forward = on('arrowup', 'w') - on('arrowdown', 's') - stick.y;
  walk.input.side = on('d') - on('a');
  // The stick turns to the side, so one thumb is enough to walk anywhere.
  walk.input.turn = on('arrowright') - on('arrowleft') + stick.x * 0.85;
  walk.input.look = on('pageup') - on('pagedown');
  walk.input.run = keys.has('shift') || stick.y < -0.97;
}

const MOVES = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'shift', 'pageup', 'pagedown'];
addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (MOVES.includes(key)) {
    keys.add(key);
    if (key.startsWith('arrow') || key.startsWith('page')) event.preventDefault();
    updateInput();
  } else if (key === 'e' && !event.repeat) walk?.useDoor();
  else if (key === 'v' && !event.repeat) walk?.toggleView();
  else if (key === 'm' && !event.repeat) ui.toggleMap();
});
addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
  updateInput();
});
addEventListener('blur', () => {
  keys.clear();
  updateInput();
});

/** Drag to look around. A short click or tap on a door uses it. */
function listenToDrag(target: HTMLElement): void {
  let id = -1;
  let x = 0;
  let y = 0;
  let travelled = 0;
  target.addEventListener('pointerdown', (event) => {
    if (id !== -1 || event.button > 0) return;
    [id, x, y, travelled] = [event.pointerId, event.clientX, event.clientY, 0];
    target.setPointerCapture(id);
    target.classList.add('is-dragging');
  });
  target.addEventListener('pointermove', (event) => {
    if (event.pointerId !== id) return;
    const [dx, dy] = [event.clientX - x, event.clientY - y];
    [x, y] = [event.clientX, event.clientY];
    travelled += Math.abs(dx) + Math.abs(dy);
    const scale = 2.6 / Math.min(innerWidth, 1100);
    walk?.look(dx * scale, dy * scale);
  });
  const end = (event: PointerEvent) => {
    if (event.pointerId !== id) return;
    id = -1;
    target.classList.remove('is-dragging');
    if (event.type === 'pointerup' && travelled < 8) walk?.useDoorAt(event.clientX, event.clientY);
  };
  target.addEventListener('pointerup', end);
  target.addEventListener('pointercancel', end);
  target.addEventListener('wheel', (event) => {
    event.preventDefault();
    // Some browsers count in lines, others in pixels.
    const size = event.deltaMode ? 33 : 1;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) walk?.look(-event.deltaX * size * 0.002, 0);
    else walk?.scroll(-event.deltaY * size * 0.0022);
  }, { passive: false });
}

type AskPermission = { requestPermission?: () => Promise<string> };

async function toggleMotion(): Promise<void> {
  if (motionOn) {
    motionOn = false;
    removeEventListener('deviceorientation', onOrientation);
    walk?.setMotion(null);
    ui.showMotion(false);
    return;
  }
  try {
    const ask = (DeviceOrientationEvent as unknown as AskPermission).requestPermission;
    if (ask && (await ask.call(DeviceOrientationEvent)) !== 'granted') throw new Error('denied');
  } catch {
    ui.toast('Motion control is not allowed. You can still drag to look around.');
    return;
  }
  motionOn = true;
  addEventListener('deviceorientation', onOrientation);
  ui.showMotion(true);
  ui.toast('Motion control is on. Turn your phone to look around.');
}

const phoneToCamera = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);
function onOrientation(event: DeviceOrientationEvent): void {
  if (event.alpha === null || event.beta === null || event.gamma === null) return;
  const rad = THREE.MathUtils.degToRad;
  const turned = rad(screen.orientation?.angle ?? 0);
  const q = new THREE.Quaternion()
    .setFromEuler(new THREE.Euler(rad(event.beta), rad(event.alpha), -rad(event.gamma), 'YXZ'))
    .multiply(phoneToCamera)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -turned));
  const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
  walk?.setMotion({ heading: -e.y, pitch: e.x });
}

async function begin(): Promise<void> {
  try {
    walk = new Walk(ui.stage, {
      place: (name) => ui.setPlace(name),
      door: (text) => ui.setDoor(text, !touch),
      moved: (x, y, z, heading) => ui.updateMap(x, y, z, heading),
      view: (ownEyes) => ui.setView(ownEyes),
      message: (text) => ui.toast(text),
    });
  } catch (error) {
    console.error(error);
    ui.problem('This device cannot show the 3D office', 'The tour needs WebGL. Try another browser, or turn on hardware acceleration in the browser settings.');
    return;
  }
  walk.canvas.addEventListener('webglcontextlost', () => ui.problem('The 3D office stopped', 'The graphics of this device stopped working. Please try again.'));
  try {
    await walk.build((part) => ui.progress(part));
  } catch (error) {
    console.error(error);
    ui.problem('The office could not be loaded', 'Something went wrong. Please try again.');
    return;
  }
  listenToDrag(ui.stage);
  if (touch && 'DeviceOrientationEvent' in window) ui.showMotion(false);
  if (import.meta.env.DEV) Object.assign(window, { walk });
  ui.ready();
}

void begin();
