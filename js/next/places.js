// The stops along the road, in the order you meet them: where the scooter parks and where the camera stands.
// park: [t, s]; view: t, s (metres right of the centre), up, yaw (degrees right of the road), pitch, fov.
import { at, head } from './route.js';
export const PLACES = [
  { id: 'home', park: [-471.5, -2.6], view: { t: -479, s: .8, up: 2.0, yaw: -38, pitch: 10, fov: 56 } }, // Nepal: Lalitpur
  { id: 'experience', park: [-403, 2], view: { t: -411, s: -.8, up: 2.0, yaw: 35, pitch: 8, fov: 56 } }, // Nepal: all three jobs were in Kathmandu
  { id: 'education', park: [-129.4, 1.6], view: { t: -137, s: -3.2, up: 2.2, yaw: 50, pitch: 8, fov: 56 } }, // Texas
  { id: 'goal', park: [112, -.6], view: { t: 99, s: 1.6, up: 1.9, yaw: -14, pitch: 10, fov: 58 } }, // New York
  { id: 'research', park: [399.9, -1], view: { t: 396, s: 1.2, up: 1.9, yaw: -52, pitch: 7, fov: 56 } }, // Japan from here on
  { id: 'tollbooth', park: [443.4, -.9], view: { t: 437, s: 0, up: 1.9, yaw: 0, pitch: 5, fov: 50 } },
  { id: 'blackout', park: [497, -.6], view: { t: 488.4, s: .6, up: 1.9, yaw: -3, pitch: 6, fov: 55 } },
  { id: 'earlier', park: [550.2, -.4], view: { t: 543, s: 1, up: 1.8, yaw: -24, pitch: 3, fov: 54 } },
  { id: 'stack', park: [910.6, -2.2], view: { t: 908, s: 2.4, up: 1.8, yaw: -72, pitch: 5, fov: 54 } },
  { id: 'contact', park: [1089.5, -1.2], view: { t: 1083, s: .6, up: 1.8, yaw: -25, pitch: 8, fov: 58 } },
];
/** Camera position, look point and right-hand direction of a view. */
export function viewOf({ t, s = 0, up = 1.8, yaw = 0, pitch = 0, fov = 50 }) {
  const p = at(t, s, up), h = head(t) + yaw * Math.PI / 180, e = pitch * Math.PI / 180; return { p, l: [p[0] + Math.sin(h) * Math.cos(e) * 20, p[1] + Math.sin(e) * 20, p[2] - Math.cos(h) * Math.cos(e) * 20], f: fov, r: [Math.cos(h), 0, Math.sin(h)] };
}
for (const p of PLACES) p.cam = viewOf(p.view);
/** Places along the road kept free for the boards, walls and flags that gallery.js builds. Two of them hold a small drawing. t, s: middle of the thing, w: its width along the road, h: its top above the road. */
export const SPOTS = [
  { id: 'trail', t: -603, s: -6.4, w: 5, h: 3.2, pics: [] }, // prayer flags, Nepal hills
  { id: 'river', t: -556, s: 5.8, w: 2.8, h: 2.6, pics: [] }, // a trail board
  { id: 'studio', t: -494, s: 4.3, w: 3, h: 2.8, pics: ['stupa'] }, // a photo studio's window full of old portraits, Lalitpur
  { id: 'potter', t: -433, s: -4.3, w: 2, h: 2.6, pics: [] }, // plates at the potter's stall
  { id: 'dancehall', t: -184, s: 6.6, w: 2.2, h: 2.8, pics: ['guitar'] }, // a notice board in Texas
  { id: 'campus', t: -112, s: 6.8, w: 2.2, h: 2.6, pics: [] }, // the board in front of the school
  { id: 'shelter', t: 92, s: 8.4, w: 3.4, h: 2.7, pics: [] }, // a bus shelter
  { id: 'hoarding', t: 152, s: -9, w: 5, h: 2.6, pics: [] }, // bills on a building-site fence
  { id: 'rest', t: 288, s: 4.9, w: 3, h: 2.8, pics: [] }, // a small rest stop by the sea
  { id: 'lanterns', t: 474, s: 3.5, w: 1.6, h: 2.6, pics: [] }, // a notice board in the lantern town
  { id: 'underpass', t: 959.5, s: 0, w: 9, h: 3, pics: [] }, // posters under the railway
];
