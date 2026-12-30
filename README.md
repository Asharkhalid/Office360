# Inventstarts 3D office

A website where visitors walk through the office as a person. They see the person's
body and moving feet, walk anywhere, open and close doors, climb the stairs and go
from room to room. The office is a 3D model, built from the photos in
`public/photos/office/`.

It is built with Vite, TypeScript and [three.js](https://threejs.org/). All packages
are free and open source. No accounts or API keys are needed.

## How to walk

| Action | Computer | Phone |
| --- | --- | --- |
| Walk forward and back | Up and down arrow keys, or W and S | Round stick |
| Turn | Left and right arrow keys, or drag | Round stick to the side, or drag |
| Step sideways | A and D | - |
| Look up and down | Mouse wheel, Page Up and Page Down, or drag | Drag |
| Walk faster | Hold Shift | Push the stick fully forward |
| Open or close a door | E, click the door, or the door button | Tap the door or the door button |
| See through the person's eyes | V, or the "My eyes" button | Eye button |
| Map | M, or the Map button | Map button |

On a computer you can also use the round stick with the mouse.

## Run, build and deploy

You need [Node.js](https://nodejs.org/) 20.9 or newer.

```bash
npm install        # only the first time
npm run dev        # work on the office, usually at http://localhost:5173
npm run build      # make the finished site in the "dist" folder
npm run preview    # look at the finished site, usually at http://localhost:4173
```

To deploy, upload **everything inside `dist`** to any web host. It also works in a
sub-folder. Use an **https** address, because motion control on phones needs it.
Opening `dist/index.html` with a double-click does not work.

The original photos are not published. Only the small pictures in `public/textures/`
are.

## Where to edit

| What | Where |
| --- | --- |
| Texts, contact link, start position, walking speed | `src/tour.config.ts` |
| Rooms, walls, windows, doors, stairs | `src/office/plan.ts` |
| Furniture, garden, street | `src/office/furniture.ts` |
| Outside front of the building, street wall | `src/office/facade.ts` |
| First floor, terrace, solar panels | `src/office/roof.ts` |
| Colours and patterns of floors, walls and wood | `src/world/textures.ts` |
| Colours of the buttons | the top of `src/style.css` |
| Sharing picture (1200 x 630) | `public/social.jpg` |

All sizes are in metres. `x` goes right on the map, `z` goes down on the map and `y`
goes up. The street is at the bottom of the map.

### Change the size of a room

Change `x0`, `z0`, `x1` and `z1` of the room in `rooms`, and move the walls with the
same numbers in `buildHouse`. Furniture and doors have their own positions.

The slanted walls at the end of the main hall (meeting room door, kitchen entrance and
the bent green window) use the corner points above `hallCorners` in the same file.

### Add or move a door

Change the list `doors` in `src/office/plan.ts`. The hole in the wall and the door
frame are made for you:

```ts
{ name: 'side door', style: 'black', x: 5, z: 12, wall: 'z', width: 0.9, height: 2.1, leaves: 1 },
```

`wall` is the direction of the wall: `'x'` runs left to right on the map and `'z'` runs
up and down. `x` or `z` must be exactly on the wall. Add `locked: 'Text'` for a door that
stays closed.

### Add furniture

Use the ready pieces in `src/office/furniture.ts`, for example:

```ts
desk(b, 5.8, 4.47, 0, 1.6, 0.7);   // x, z, turn, width, depth
officeChair(b, 5.8, 5.1, 180);     // x, z, turn
```

`turn` is in degrees: 0 looks to the street, 90 left on the map, 180 away from the
street, and -90 right.

### Change a poster, the gate or the front door

These pictures are cut from the office photos. Replace the file in `public/textures/`,
or change the numbers in `scripts/make-textures.mjs` and run `npm run textures`.

## Show the office in another website

```html
<iframe
  src="https://YOUR-ADDRESS/"
  title="3D walk through the Inventstarts office"
  style="width: 100%; height: 600px; border: 0"
  allow="fullscreen; gyroscope; accelerometer"
  loading="lazy"
></iframe>
```

- `fullscreen` is needed for the fullscreen button.
- `gyroscope` and `accelerometer` are needed for motion control on phones.
- Both websites must use https.
- iPhones do not offer fullscreen for this kind of page, so the button is hidden there.

## Before you go live

- [ ] Walk through the office and check the rooms, sizes and doors. They were estimated
      from photos, without measurements.
- [ ] Decide if the gate, posters and portraits in `public/textures/` may be public.
- [ ] Set `site.url` in `src/tour.config.ts`. Shared links need it to show a picture.
- [ ] Try it on a real iPhone and a real Android phone.
