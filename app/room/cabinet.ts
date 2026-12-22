import * as T from "three";
import { box, brass, canvasMap, cloth, cylinder, group, ink, ivory, line, oak, oval, paint, panel, pi, rod, walnut } from "./model";
import { fishSchool } from "./goldfish";
import { books, plant, uprightBooks } from "./objects";
import { experienceShelf } from "./experience-books";

function aquarium(parent: T.Group) {
  const tank = group(parent, "Aquarium", -0.489, 0.918, 0);
  box(tank, "#263843", 0, 0.023, 0, 0.896, 0.046, 0.476, 0.016);
  const water = canvasMap(768, 512, c => {
    const gradient = c.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#99fbea");
    gradient.addColorStop(0.25, "#31baba");
    gradient.addColorStop(1, "#075169");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 768, 512);
    // Soft light shafts from the aquarium lamp, fading into deeper water.
    const light = c.createLinearGradient(0, 0, 0, 365);
    light.addColorStop(0, "#efffff4a");
    light.addColorStop(1, "#bfffff00");
    c.fillStyle = light;
    for (const [x, size] of [[119, 46], [184, 12], [316, 95], [446, 26], [656, 75]]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + size, 0);
      c.lineTo(x + size * 1.4 - 110, 365);
      c.lineTo(x - 185, 365);
      c.fill();
    }
  });
  const back = new T.MeshBasicMaterial({ map: water, side: T.DoubleSide });
  panel(tank, back, 0, 0.324, -0.214, 0.851, 0.565);
  const tint = new T.MeshBasicMaterial({ color: "#5ce0e4", transparent: true, opacity: 0.18, depthWrite: false });
  box(tank, tint, 0, 0.321, 0, 0.854, 0.548, 0.435).renderOrder = 1;
  box(tank, new T.MeshBasicMaterial({ color: "#6de3de", transparent: true, opacity: 0.48, depthWrite: false }),
    0, 0.592, 0, 0.853, 0.009, 0.435);
  const rim = "#b3f0e8";
  for (const s of [-1, 1]) {
    for (const z of [-0.222, 0.222]) box(tank, rim, s * 0.43, 0.343, z, 0.012, 0.612, 0.012);
    box(tank, rim, 0, 0.647, s * 0.222, 0.872, 0.013, 0.016);
    box(tank, rim, s * 0.43, 0.647, 0, 0.016, 0.013, 0.439);
  }
  box(tank, "#c69862", 0, 0.069, 0, 0.849, 0.048, 0.429);
  for (let i = 0; i < 41; i++) {
    const x = Math.sin(12.1 * i) * 0.372;
    const z = Math.sin(2.4 * i) * 0.166;
    oval(tank, ["#fac47d", "#a57e63", "#fce1a2", "#71837d"][i % 4], x, 0.094, z, 0.045, 0.017 + i % 5 * 0.005, 0.038);
  }
  for (let i = 0; i < 17; i++) {
    const x = i % 2 ? -0.278 : 0.278;
    const length = 0.14 + (i % 7) * 0.041;
    const dx = Math.sin(i * 5) * 0.048;
    cloth(tank, ["#a1d744", "#268b53", "#5ec75d"][i % 3], 4, 10, (u, v) => [
      x + dx * (1 + v) + (u - 0.5) * 0.057 * Math.sin(pi * v) + 0.021 * Math.sin(6 * v + i),
      0.09 + length * v, -0.092 + 0.096 * Math.sin(i * 2 + u),
    ]);
  }
  const swim = fishSchool(tank);
  const light = new T.PointLight("#72ffec", 0.374, 1.34);
  light.position.set(0, 0.478, 0.018);
  tank.add(light);
  rod(tank, ink, [-0.335, 0.126, -0.223], [-0.335, 0.717, -0.223], 0.016);
  rod(tank, ink, [-0.335, 0.717, -0.223], [-0.335, 0.717, 0], 0.016);
  box(tank, ink, -0.085, 0.705, 0, 0.669, 0.028, 0.089, 0.011);
  box(tank, new T.MeshBasicMaterial({ color: "#ecffff" }), -0.085, 0.686, 0, 0.641, 0.011, 0.084);
  const plane = group(tank, "Aquarium and plaque", 0, 0.207, 0.24);
  return { tank, plane, swim, width: 0.896, height: 1.03 };
}

function printer(parent: T.Group, wall: T.Group) {
  const p = group(parent, "Printer", 0.605, 0.918, 0.017);
  box(p, ink, 0, 0.149, 0, 0.626, 0.29, 0.4, 0.034);
  box(p, "#443f47", 0, 0.293, 0, 0.624, 0.039, 0.408, 0.016);
  box(p, "#151622", -0.04, 0.101, 0.202, 0.428, 0.109, 0.014, 0.006);
  box(p, "#363441", -0.04, 0.04, 0.223, 0.434, 0.023, 0.105, 0.007);
  box(p, ivory, -0.04, 0.057, 0.229, 0.348, 0.005, 0.099);
  box(p, "#d1cccf", -0.028, 0.222, 0.202, 0.079, 0.016, 0.004);
  box(p, "#35333c", 0, 0.325, -0.168, 0.427, 0.211, 0.038, 0.009).rotation.x = -0.177;
  box(p, ivory, 0, 0.358, -0.149, 0.351, 0.226, 0.016).rotation.x = -0.177;
  for (let i = 0; i < 4; i++) {
    box(p, ["#89808a", "#6a94b3", "#c17288", "#ffce73"][i], 0.196 + 0.023 * i, 0.107, 0.202, 0.014, 0.082, 0.005);
  }
  const socket = group(wall, "Printer socket", 2.013, 0.918, 0.338);
  box(socket, ivory, 0.12, 0.586, -0.301, 0.295, 0.146, 0.046, 0.009);
  for (let i = 0; i < 3; i++) box(socket, "#d4c4b3", 0.03 + 0.087 * i, 0.586, -0.272, 0.043, 0.075, 0.023, 0.006);
  line(socket, ink, 0.008, [0.019, 0.578, -0.263], [-0.07, 0.416, -0.239], [-0.302, 0.06, -0.185]);
  // The sheet bends over the front edge of the tray at the output slot.
  const plane = group(p, "Print output", -0.04, -0.005, 0.281);
  return { printer: p, plane, width: 0.404, height: 0.69 };
}

export function cabinet(parent: T.Group, wall: T.Group) {
  const cabinet = group(parent, "Cabinet", 1.408, 0, 0.321);
  const cab = group(cabinet, "Glass bookcase");
  for (const x of [-0.883, 0.883]) for (const z of [-0.175, 0.175]) {
    cylinder(cab, walnut, x, 0.07, z, 0.069, 0.14, 0.041);
  }
  box(cab, "#46251f", 0, 0.497, -0.227, 1.85, 0.748, 0.047);
  for (const x of [-0.922, 0.922, 0.34, -0.28]) box(cab, walnut, x, 0.497, 0, 0.051, 0.755, 0.481);
  for (const y of [0.139, 0.484, 0.843]) box(cab, walnut, 0, y, 0, 1.885, 0.051, 0.487);
  box(cab, oak, 0, 0.124, 0, 1.93, 0.059, 0.511, 0.013);
  box(cab, oak, 0, 0.885, 0, 1.989, 0.066, 0.56, 0.016);
  for (const x of [-0.606, 0.623]) {
    const w = x > 0.5 ? 0.56 : 0.612;
    for (const s of [-1, 1]) {
      box(cab, oak, x + s * (w / 2 - 0.016), 0.494, 0.246, 0.034, 0.7, 0.043, 0.006);
      box(cab, oak, x, 0.494 + s * 0.321, 0.246, w, 0.053, 0.043, 0.006);
    }
    const glass = paint("#82a3a0", { transparent: true, opacity: 0.24, roughness: 0.24, depthWrite: false });
    panel(cab, glass, x, 0.494, 0.252, w - 0.059, 0.599);
    oval(cab, brass, x + (x > 0.5 ? -1 : 1) * (w / 2 - 0.029), 0.552, 0.273, 0.025);
  }
  books(cab, -0.698, 0.168, 0.103, 6);
  const shelf = experienceShelf(cab);
  books(cab, 0.546, 0.168, 0.096, 5, 2);
  uprightBooks(cab, -0.841, 0.51, 0.11, 9);
  uprightBooks(cab, -0.196, 0.168, 0.11, 8);
  uprightBooks(cab, 0.426, 0.51, 0.11, 7);
  const fishTank = aquarium(cabinet);
  const printOutput = printer(cabinet, wall);
  plant(cabinet, 0.117, 0.923, -0.117, 0.745, "#c96544");
  cylinder(cabinet, "#848ba5", 0.107, 1.021, 0.119, 0.076, 0.191, 0.065);
  for (let i = 0; i < 6; i++) {
    rod(cabinet, [ivory, "#df683c", ink, "#4f7385"][i % 4], [0.107, 0.965, 0.119],
      [0.109 + Math.sin(i * 4) * 0.079, 1.195 + (i % 3) * 0.029, 0.127 + 0.052 * Math.cos(i)], 0.011);
  }
  return { shelf, bookshelf: cab, printOutput, fishTank };
}
