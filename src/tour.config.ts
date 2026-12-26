/** Texts, links and start position. The building itself is in `src/office/`. */
export const tour = {
  site: {
    businessName: 'Inventstarts',
    pageTitle: 'Inventstarts | Walk through our office',
    description: 'Walk through the Inventstarts software development office in 3D. Open the doors and visit every room.',
    /** The public address of the tour, such as https://example.com/tour/. Needed for the picture in shared links. */
    url: '',
    socialImage: 'social.jpg',
  },

  welcome: {
    title: 'Walk through our office',
    text: 'Start in the street, open the gate and go inside. Walk where you like, open the doors and visit every room.',
    startLabel: 'Start walking',
  },

  contact: {
    label: 'Contact us',
    url: 'https://inventstarts.com/',
  },

  /** Where the visit starts, in metres, and the direction in degrees (0 is north, towards the office). */
  start: { x: 9, z: 25.6, direction: -8 },

  /** Metres per second. */
  walkSpeed: 1.9,
  runSpeed: 3.6,
};
