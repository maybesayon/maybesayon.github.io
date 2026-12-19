// The sky and the light from Nepal to the sea road, by road position t. Japan's own keys start at 335 in route.js.
// zen/mid/hor sky; glow near the sun; cloud lit/mid/shade/rim; far/near mountains; mx cloud light 0 noon .. 1 sunset; az, el the sun (degrees);
// L light and SU, SD shade multipliers (up, down); fog distance; night = how strongly lamps burn; k = strength of the sun and its shadows.
const R = (t, o) => ({ t, ...o }), DAY = { star: 0, moon: 0, night: 0, k: 1 };
// inside a cloud: everything white, so the change of country cannot be seen
const CLOUD = { zen: 0xe4edf8, mid: 0xeef4fb, hor: 0xf6f8fb, glow: 0xffffff, cL: 0xffffff, cM: 0xf4f7fc, cS: 0xe6ecf6, cR: 0xffffff, rF: 0xeef3fa, rN: 0xe9eff8, mx: 0, L: [1.06, 1.05, 1.02], SU: [.86, .89, .98], SD: [.80, .82, .92], fog: 15, gl: .2, sat: 1.0, ...DAY, k: .25 };
const MORNING = { zen: 0x2a66c4, mid: 0x5fa4e6, hor: 0xfce6c4, glow: 0xffdf9e, cL: 0xfff1e6, cM: 0xd6def0, cS: 0xa0b6e2, cR: 0xffffff, rF: 0x9cade0, rN: 0x769a7c, mx: .25, L: [1.16, 1.05, .86], SU: [.56, .62, .90], SD: [.54, .50, .68], gl: .6, sat: 1.07, ...DAY };
const ABOVE = { zen: 0x1c58c0, mid: 0x4f9fe8, hor: 0xd8eefb, glow: 0xfff3d0, cL: 0xffffff, cM: 0xdbe7f8, cS: 0x93aedd, cR: 0xffffff, rF: 0xa9c2e6, rN: 0x7ba2c0, mx: .05, L: [1.12, 1.07, .97], SU: [.62, .68, .94], SD: [.60, .62, .80], gl: .45, sat: 1.06, ...DAY };
const NOON = { zen: 0x1b5cc4, mid: 0x4c9ce8, hor: 0xc9ecf8, glow: 0xfff2cc, cL: 0xfffdf6, cM: 0xd2e1f6, cS: 0x8aa6d8, cR: 0xffffff, rF: 0x9dbede, rN: 0x7fa486, mx: 0, L: [1.13, 1.06, .92], SU: [.58, .63, .88], SD: [.56, .52, .64], gl: .35, sat: 1.07, ...DAY };
const GOLD = { zen: 0x3a5cae, mid: 0xb59ac0, hor: 0xffcf82, glow: 0xffc062, cL: 0xffe2a8, cM: 0xf3ac8e, cS: 0x8f7cba, cR: 0xfff3cc, rF: 0xc9a0b0, rN: 0x9a7aa0, mx: .95, L: [1.22, .94, .64], SU: [.57, .52, .78], SD: [.60, .46, .59], gl: 1, sat: 1.09, star: 0, moon: 0, night: .5, k: 1 };
export const WEST = [
  R(-700, { ...MORNING, az: 64, el: 22, fog: 900 }),
  R(-560, { ...MORNING, az: 60, el: 26, fog: 800 }),
  R(-460, { ...MORNING, hor: 0xf4ead2, mx: .15, az: 52, el: 34, fog: 520, L: [1.15, 1.05, .89] }),
  R(-372, { ...MORNING, hor: 0xe6eef4, mx: .1, az: 46, el: 38, fog: 360 }),
  R(-350, { ...CLOUD, az: 42, el: 40 }),
  R(-340, { ...CLOUD, az: 40, el: 42 }),
  R(-324, { ...ABOVE, az: 36, el: 44, fog: 1200 }),
  R(-278, { ...ABOVE, az: 20, el: 50, fog: 1200 }),
  R(-262, { ...CLOUD, az: 8, el: 54 }),
  R(-252, { ...CLOUD, az: -10, el: 56 }),
  R(-234, { ...NOON, az: -34, el: 56, fog: 900 }),
  R(-160, { ...NOON, az: -39, el: 49.5, fog: 800 }),
  // from here the skyline stands in the haze. It takes its shade from rN, so that must be blue-lavender, not the green of the tree lines
  R(-122, { ...NOON, hor: 0xd2e3f7, rN: 0x93a4d0, az: -42, el: 46, fog: 760 }),
  R(-70, { ...NOON, mid: 0x84b2de, hor: 0xf6e8c4, glow: 0xffe2a2, cL: 0xfff2d4, cM: 0xead0cc, cS: 0x929ed2, rN: 0x9b9cc8, mx: .55, az: -40, el: 30, fog: 620, gl: .8, night: .05 }),
  R(0, { ...GOLD, az: -35.5, el: 13, fog: 520, night: .35 }),
  R(40, { ...GOLD, az: -34.4, el: 9.5, fog: 400 }),
  R(180, { ...GOLD, az: -34.4, el: 8.5, fog: 360, night: .6 }),
  R(236, { ...GOLD, az: -37, el: 10, fog: 520, night: .35 }),
  R(290, { ...GOLD, az: -38, el: 9.5, fog: 460, night: .4 }),
];
