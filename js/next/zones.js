// The places before Japan, from Nepal to the sea road: where each begins and ends, from where it can be seen, and which file builds it.
import { sm, clamp } from './route.js';
const ramp = (a, b, x) => sm(clamp((x - a) / (b - a), 0, 1)), hill = (a, b, c, d, x) => ramp(a, b, x) * (1 - ramp(c, d, x));
// see: the stretch of road from which the place may be drawn (clouds, the tunnel and the bridge hide the changes). sheet: which sign sheet it paints on.
export const ROAD = [
  { id: 'nepal', t0: -700, t1: -520, see: [-999, -338], sheet: 'np', say: 'Raising the Himalaya', file: './zones/nepal.js' },
  { id: 'lalitpur', t0: -520, t1: -360, see: [-640, -338], sheet: 'np', say: 'Laying the bricks of Lalitpur', file: './zones/lalitpur.js' },
  { id: 'sky', t0: -360, t1: -250, see: [-400, -246], sheet: 'np', say: 'Floating the clouds', file: './zones/sky.js' },
  { id: 'texas', t0: -250, t1: -70, see: [-264, 20], sheet: 'us', say: 'Growing the bluebonnets', file: './zones/texas.js' },
  { id: 'bridge', t0: -70, t1: 22, see: [-235, 70], sheet: 'us', say: 'Hanging the bridge', file: './zones/bridge.js' },
  { id: 'newyork', t0: 22, t1: 188, see: [-90, 200], sheet: 'us', say: 'Hailing the yellow cabs', file: './zones/newyork.js' },
  { id: 'searoad', t0: 188, t1: 338, see: [150, 375], sheet: 'us', say: 'Digging under the ocean', file: './zones/searoad.js' },
];
/** What the sky, the sea and the road do at road position t before Japan. From 338 on only `pano` and `sea` count. */
export function env(t) {
  return {
    pano: t < -257 ? 'nepal' : t < 208 ? 'usa' : 'japan', // which mountains and skyline are painted on the sky; each swap is hidden
    sea: t > -118, // the flat sea at height 0
    wet: .62 * hill(26, 38, 184, 192, t), // New York after the rain
    open: hill(226, 238, 316, 330, t), // how much the sea mirrors what stands in it (sea road)
    city: hill(-165, -80, 184, 196, t), tall: 7.5 + 9.5 * ramp(-165, 20, t), // the New York skyline on the horizon, and how many degrees high it stands
    tun: hill(186, 198, 222, 236, t), // inside the tunnel
    cl: .9 * hill(-632, -604, -530, -512, t) + hill(-238, -214, -92, -72, t), // shade of drifting clouds on the land
  };
}
