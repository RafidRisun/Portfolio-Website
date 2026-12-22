import * as T from "three";
import { box, brass, cylinder, group, honey, ink, ivory, line, oak, oval, pi, ring, rod, walnut } from "./model";

const covers = ["#284b64", "#da6538", "#f1b74d", "#6b8c84", "#9e3d30", "#487c8c", "#f3dfb4", "#614765"];

export function books(parent: T.Group, x: number, y: number, z: number, count: number, offset = 0) {
  for (let i = 0; i < count; i++) {
    const cover = covers[(i + offset) % covers.length];
    const book = group(parent, "Book", x, y + 0.023 + 0.048 * i, z, 0.12 * Math.sin(i * 4 + offset));
    const w = 0.32 - (i % 3) * 0.025;
    box(book, "#ffebc7", 0, 0, 0, w - 0.012, 0.036, 0.219);
    for (const sign of [-1, 1]) box(book, cover, 0, sign * 0.02, 0, w, 0.008, 0.23);
    box(book, cover, 0, 0, 0.11, w, 0.046, 0.014, 0.005);
    box(book, "#f4d598", 0.02, 0, 0.118, w * 0.44, 0.008, 0.002);
  }
}

export function uprightBooks(parent: T.Group, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const h = 0.24 + 0.023 * (i % 4);
    const xx = x + i * 0.058;
    box(parent, covers[(i * 3) % covers.length], xx, y + h / 2, z, 0.055, h, 0.19, 0.004);
    for (const dy of [0.03, 0.049, h - 0.037]) box(parent, "#edcb8a", xx, y + dy, z + 0.096, 0.042, 0.009, 0.003);
  }
}

export function plant(parent: T.Group, x: number, y: number, z: number, size: number, pot = ivory) {
  const p = group(parent, "Plant", x, y, z);
  p.scale.setScalar(size);
  cylinder(p, pot, 0, 0.102, 0, 0.124, 0.2, 0.09);
  cylinder(p, pot, 0, 0.18, 0, 0.134, 0.04);
  cylinder(p, walnut, 0, 0.201, 0, 0.11, 0.005);
  for (let i = 0; i < 15; i++) {
    const branch = group(p, "Leaf", 0, 0.196, 0, i * 2.4);
    const length = 0.32 - (i % 4) * 0.03;
    const blade = oval(branch, ["#518145", "#779538", "#356348", "#98ad4e"][i % 4],
      0.12, length * 0.68, 0, 0.028, length / 2, 0.062);
    blade.rotation.z = -0.22 - (i % 4) * 0.36;
    rod(branch, "#566e37", [0, 0, 0], [0.12, length * 0.68, 0], 0.009);
  }
}

export function drawers(parent: T.Group, x: number, y: number, z: number, w: number, h: number, n: number) {
  for (let i = 0; i < n; i++) {
    const yy = y + h / n * (i + 0.5);
    box(parent, oak, x, yy, z, w - 0.025, h / n - 0.012, 0.038, 0.009);
    box(parent, "#ab6235", x, yy, z + 0.022, w - 0.059, h / n - 0.046, 0.012, 0.005);
    oval(parent, walnut, x, yy, z + 0.035, 0.049, 0.026, 0.014);
    oval(parent, brass, x, yy + 0.005, z + 0.042, 0.046, 0.025, 0.019);
  }
}

export function chair(parent: T.Group, x: number, z: number, rotation: number, dark = false) {
  const chair = group(parent, "Office chair", x, 0, z, rotation);
  const frame = dark ? "#302933" : "#fff9ea";
  const seat = dark ? "#262437" : "#999895";
  const rim = dark ? "#494557" : "#e6e4dc";
  for (let i = 0; i < 5; i++) {
    const leg = group(chair, "Caster", 0, 0, 0, i * pi * 0.4);
    rod(leg, frame, [0, 0.15, 0], [0, 0.09, 0.31], 0.022, 0.041);
    rod(leg, ink, [-0.032, 0.05, 0.31], [0.032, 0.05, 0.31], 0.048);
    rod(leg, rim, [-0.034, 0.05, 0.31], [0.034, 0.05, 0.31], 0.023);
  }
  cylinder(chair, ink, 0, 0.23, 0, 0.045, 0.27);
  cylinder(chair, rim, 0, 0.32, 0, 0.032, 0.19);
  box(chair, frame, 0, 0.414, 0, 0.5, 0.082, 0.5, 0.04);
  box(chair, seat, 0, 0.478, 0, 0.54, 0.113, 0.526, 0.055);
  for (const s of [-1, 1]) {
    line(chair, frame, 0.023, [s * 0.226, 0.413, 0], [s * 0.32, 0.47, 0],
      [s * 0.32, 0.656, 0.014]);
    box(chair, frame, s * 0.32, 0.681, -0.012, 0.083, 0.046, 0.295, 0.02);
  }
  const back = group(chair, "Chair back", 0, 0.49, 0.242);
  back.rotation.x = 0.15;
  box(back, frame, 0, 0.247, 0, 0.567, 0.542, 0.092, 0.045);
  for (const s of [-1, 1]) {
    box(back, seat, 0, 0.26, 0.039 * s, 0.511, 0.461, 0.034, 0.015);
    for (let j = 0; j < 22; j++) {
      box(back, dark ? "#363042" : "#bcbcba", 0, 0.05 + 0.02 * j, 0.056 * s, 0.494, 0.007, 0.003);
    }
  }
  line(back, frame, 0.031, [-0.25, 0.29, 0.054], [-0.18, 0.194, 0.082],
    [0, 0.17, 0.098], [0.18, 0.194, 0.082], [0.25, 0.29, 0.054]);
  box(back, frame, 0, 0.08, 0.085, 0.085, 0.195, 0.061, 0.021);
  if (!dark) {
    box(back, frame, 0, 0.536, 0.052, 0.061, 0.235, 0.042, 0.018);
    box(back, frame, 0, 0.65, 0.012, 0.352, 0.201, 0.094, 0.044);
    for (const s of [-1, 1]) box(back, seat, 0, 0.65, 0.052 * s, 0.285, 0.133, 0.023, 0.011);
    box(back, frame, 0, 0.605, 0.076, 0.047, 0.144, 0.037, 0.011);
  }
  return chair;
}

export function clock(parent: T.Group, x: number, y: number) {
  const g = group(parent, "Wall clock", x, y, 0.064);
  rod(g, ink, [0, 0, -0.05], [0, 0, 0], 0.237);
  ring(g, walnut, 0, 0, -0.02, 0.226, 0.018);
  oval(g, "#f4b534", 0, 0, 0.002, 0.094, 0.094, 0.004);
  for (let i = 0; i < 12; i++) {
    const tick = group(g, "Tick");
    tick.rotation.z = pi * i / 6;
    box(tick, ivory, 0, 0.196, 0.004, i % 3 ? 0.01 : 0.018, 0.03, 0.008);
  }
  const hour = group(g, "Hour hand");
  const minute = group(g, "Minute hand");
  box(hour, ivory, 0, 0.057, 0.011, 0.017, 0.122, 0.009, 0.003).castShadow = false;
  box(minute, ivory, 0, 0.081, 0.02, 0.012, 0.17, 0.008, 0.003).castShadow = false;
  oval(g, honey, 0, 0, 0.022, 0.016);
  return (time: Date) => {
    const minutes = time.getMinutes();
    minute.rotation.z = -minutes * pi / 30;
    hour.rotation.z = -(time.getHours() % 12 + minutes / 60) * pi / 6;
  };
}
