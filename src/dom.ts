type Props = Record<string, string | boolean | ((event: Event) => void) | undefined>;

/** Creates an element. Text children are always added as plain text, never as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Array<Node | string | null | undefined | false>
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (typeof value === 'function') element.addEventListener(name.slice(2).toLowerCase(), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children) if (child) element.append(child);
  return element;
}

const ICONS = {
  arrow: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
  info: '<path d="M12 11v6"/><circle cx="12" cy="7.2" r=".6" fill="currentColor"/>',
  rooms: '<path d="M4 4h16v16H4zM4 12h7M14 12h6M12 4v5M12 15v5"/>',
  down: '<path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  shrink: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  person: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v6M7.5 11.5 12 9.2l4.5 2.3M12 14l-3.5 6.5M12 14l3.5 6.5"/>',
  motion: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 8.5a7 7 0 0 0 0 7M19.5 8.5a7 7 0 0 1 0 7"/>',
};

export function icon(name: keyof typeof ICONS): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon');
  svg.innerHTML = ICONS[name];
  return svg;
}
