// The two looks: Aura glass in Promad yellow, which the page opens on, and Toy bricks, behind the toggle. Both began in the style lab.
// `ui` feeds CSS variables; everything else is read by city.js and post.js.
const ui = (paper, ink, soft, line, acc, onAcc, head, btn = ink, onBtn = paper) => ({ paper, ink, soft, line, acc, 'on-acc': onAcc, head, btn, 'on-btn': onBtn });

export const LOOK = {
  id: 'aura', n: 'Aura glass',
    fov: 18, light: [46, 74, 30], power: 2.45, fill: 1.5, shadow: 0.26, plates: false, wall: 'glass', gloss: 0.3, flow: true,
};
export const WAY =
      { n: 'Promad yellow', flow: ['#faff00', '#faff3c', '#a6ecd9', '#fdffc4'], road: '#c9ccc4', edge: '#ffffff', grass: '#f7f9ee', park: '#bcd98a', ink: '#1b1c17', white: '#ffffff', ui: ui('#ffffff', '#1b1c17', '#5f6154', '#e6e8d4', '#faff00', '#1b1c17', '#1b1c17') };

export const TOY = {
  id: 'toy', n: 'Toy bricks',
    fov: 18, light: [46, 74, 30], power: 2.3, fill: 1.55, shadow: 0.3, plates: false, wall: 'brick', gloss: 0.2, flow: true, studs: true, tilt: 0.75,
};
export const TOY_WAY =
      { n: 'Yellow table', flow: ['#ffc61a', '#ffd23a', '#ffbe0a', '#ffd84f'], road: '#7d868f', edge: '#c9ced4', grass: '#3fae57', park: '#59c96f', ink: '#23272d', white: '#f4f5f2', ui: ui('#ffffff', '#2a2410', '#675f45', '#ece6d2', '#1f77d0', '#ffffff', '#2a2410', '#d92b22', '#ffffff') };
