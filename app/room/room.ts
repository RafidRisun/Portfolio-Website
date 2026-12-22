import * as T from "three";
import { batch, box, brass, canvasMap, cylinder, depth, group, height, honey, ivory, line, mesh, oak, oval, paint, panel, pi, ring, rod, walnut, width } from "./model";
import { chair, clock, drawers, plant, uprightBooks } from "./objects";
import { bed, windowUnit } from "./bed";
import { workspace } from "./workspace";
import { cabinet } from "./cabinet";
import { rug } from "./patterns";

function door(parent: T.Group) {
  const g = group(parent, "Door", 3.065, 0, 0.038);
  box(g, walnut, 0, 1.106, 0, 1.212, 2.212, 0.089, 0.014);
  box(g, "#af6940", 0, 1.062, 0.037, 1.02, 2.124, 0.057, 0.011);
  for (const s of [-1, 1]) {
    box(g, oak, s * 0.562, 1.085, 0.067, 0.08, 2.16, 0.084, 0.009);
    box(g, "#8f4927", s * 0.213, 0.462, 0.07, 0.341, 0.655, 0.024, 0.01);
    box(g, honey, s * 0.213, 0.462, 0.082, 0.304, 0.615, 0.023, 0.011);
    box(g, "#af6940", s * 0.213, 0.462, 0.098, 0.268, 0.58, 0.013, 0.006);
    box(g, oak, s * 0.389, 1.34, 0.077, 0.033, 0.801, 0.024, 0.008);
  }
  box(g, oak, 0, 2.167, 0.071, 1.223, 0.094, 0.091, 0.013);
  box(g, honey, 0, 2.212, 0.078, 1.239, 0.022, 0.103, 0.005);
  for (const r of [0.392, 0.324]) {
    line(g, r > 0.35 ? oak : honey, 0.018, [-r, 1.723, 0.074], [-r * 0.68, 1.944, 0.074],
      [0, 2.032, 0.074], [r * 0.68, 1.944, 0.074], [r, 1.723, 0.074]);
  }
  box(g, oak, 0, 1.87, 0.076, 0.036, 0.336, 0.02);
  box(g, walnut, -0.402, 0.944, 0.086, 0.095, 0.196, 0.043, 0.016);
  rod(g, brass, [-0.402, 0.961, 0.094], [-0.402, 0.961, 0.151], 0.03);
  oval(g, brass, -0.402, 0.961, 0.151, 0.061);
  box(g, walnut, 0.072, 1.657, 0.098, 0.593, 0.058, 0.051, 0.011);
  for (let i = 0; i < 2; i++) {
    const coat = group(g, "Hanging jacket", 0.236 - i * 0.326, 1.764, 0.148 + i * 0.076);
    const color = i === 0 ? "#334968" : "#754157";
    const seam = i === 0 ? "#213452" : "#542f49";
    ring(coat, brass, 0, -0.06, 0, 0.042, 0.009);
    line(coat, honey, 0.014, [-0.183, -0.218, 0.02], [0, -0.096, 0.02], [0.183, -0.218, 0.02]);
    const h = 0.837 + i * 0.126;
    box(coat, color, 0, -0.143 - h / 2, 0.057, 0.321, h, 0.181, 0.086).rotation.z = 0.023;
    for (const s of [-1, 1]) {
      const sleeve = group(coat, "Sleeve", s * 0.158, -0.26, 0.095);
      sleeve.rotation.z = s * 0.107;
      sleeve.rotation.x = -0.108;
      box(sleeve, color, 0, -0.216, 0, 0.131, 0.594, 0.155, 0.064);
      box(sleeve, seam, 0, -0.488, 0, 0.122, 0.061, 0.14, 0.026);
      line(coat, seam, 0.01, [s * 0.099, -0.273, 0.149], [s * 0.058, -0.558, 0.151], [s * 0.085, -h - 0.107, 0.136]);
    }
    oval(coat, seam, 0, -0.249, 0.145, 0.14, 0.178, 0.069);
    oval(coat, color, 0, -0.218, 0.158, 0.137, 0.166, 0.066);
  }
}

function flooring(parent: T.Group) {
  const floor = group(parent, "Tiled floor");
  box(floor, "#91502e", width / 2, -0.177, depth / 2, width + 0.317, 0.223, depth + 0.317, 0.048);
  box(floor, "#d59255", width / 2, -0.1, depth / 2, width + 0.333, 0.135, depth + 0.333, 0.031);
  const tiles = group(floor, "Porcelain");
  box(tiles, "#c5aa8c", width / 2, -0.045, depth / 2, width + 0.31, 0.045, depth + 0.31, 0.016);
  const w = (width + 0.3) / 8, d = (depth + 0.3) / 7;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) {
    const color = ["#efddbf", "#f2e1c4", "#f4e4ca", "#f3e1c9"][(i * 7 + j * 3) % 4];
    box(tiles, color, (i + 0.5) * w - 0.15, -0.016, (j + 0.5) * d - 0.15, w - 0.005, 0.033, d - 0.005, 0.005);
  }
  const mat = group(floor, "Woven rug", 1.869, 0.008, 2.256);
  box(mat, "#a94b34", 0, 0, 0, 1.756, 0.016, 2.04, 0.008);
  panel(mat, rug(), 0, 0.009, 0, 1.753, 2.037).rotation.x = -pi / 2;
  for (let i = 0; i < 63; i++) for (const s of [-1, 1]) {
    box(mat, "#ffdcad", i * 0.027 - 0.837, 0, 1.051 * s, 0.016, 0.008, 0.078 + 0.014 * Math.sin(i)).rotation.y = 0.12 * Math.sin(i);
  }
  for (const s of [-1, 1]) {
    const sandal = group(floor, "Slipper", 3.344 + s * 0.106, 0.024, 2.907 + s * 0.038, -0.48 + s * 0.16);
    box(sandal, "#3f536d", 0, 0, 0, 0.148, 0.037, 0.311, 0.018);
    box(sandal, "#7087a3", 0, 0.024, 0, 0.142, 0.023, 0.302, 0.011);
    line(sandal, "#354760", 0.048, [-0.037, 0.035, -0.074], [0, 0.057, -0.076], [0.037, 0.035, -0.074]);
  }
  return tiles;
}

function wall(parent: T.Group, w: number, plaster: T.Material, trim: T.Material) {
  box(parent, plaster, w / 2, height / 2, -0.075, w + 0.296, height, 0.15, 0.015);
  box(parent, trim, w / 2, height, -0.075, w + 0.309, 0.036, 0.163, 0.011);
  box(parent, "#b5825c", w / 2, 0.069, 0.014, w, 0.138, 0.028, 0.009);
  box(parent, "#daaa78", w / 2, 0.14, 0.017, w, 0.021, 0.039, 0.006);
}

function reverseWall(parent: T.Group, glass: T.Material) {
  const wardrobe = group(parent, "Wardrobe", 0.899, 0, 0.267);
  box(wardrobe, walnut, 0, 1.104, 0, 1.56, 2.208, 0.471, 0.022);
  for (const s of [-1, 1]) {
    box(wardrobe, oak, s * 0.379, 1.107, 0.24, 0.742, 2.114, 0.049, 0.012);
    for (const [y, h] of [[0.374, 0.492], [1.371, 1.363]]) {
      box(wardrobe, walnut, s * 0.379, y, 0.268, 0.568, h, 0.016, 0.006);
      box(wardrobe, "#98512e", s * 0.379, y, 0.277, 0.533, h - 0.041, 0.021, 0.008);
    }
    cylinder(wardrobe, brass, s * 0.056, 1.171, 0.312, 0.018, 0.164);
  }
  box(wardrobe, oak, 0, 2.205, 0, 1.62, 0.076, 0.538, 0.011);
  const dresser = group(parent, "Dressing table", 3.131, 0, 0.254);
  box(dresser, walnut, 0, 0.387, 0, 1.439, 0.679, 0.44, 0.021);
  box(dresser, oak, 0, 0.751, 0, 1.505, 0.075, 0.514, 0.013);
  drawers(dresser, 0, 0.074, 0.222, 1.397, 0.62, 3);
  const mirror = group(dresser, "Mirror", 0.134, 1.328, -0.078);
  cylinder(mirror, oak, 0, 0, -0.07, 0.549, 0.096, 0.549, 96).rotation.x = pi / 2;
  const polished = new T.MeshBasicMaterial({ map: canvasMap(128, 128, c => {
    const gradient = c.createLinearGradient(0, 0, 128, 128);
    gradient.addColorStop(0, "#8ca7b6");
    gradient.addColorStop(0.45, "#f4fffc");
    gradient.addColorStop(0.47, "#cddfe4");
    gradient.addColorStop(1, "#82979e");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
  }) });
  cylinder(mirror, polished, 0, 0, -0.009, 0.506, 0.015, 0.506, 52).rotation.x = pi / 2;
  mesh(mirror, new T.TorusGeometry(0.515, 0.019, 12, 96), honey, 0, 0, -0.007);
  mesh(mirror, new T.TorusGeometry(0.501, 0.004, 8, 96), brass, 0, 0, 0.007);
  box(dresser, walnut, -0.534, 1.257, -0.113, 0.321, 0.985, 0.121, 0.009);
  for (let i = 0; i < 3; i++) {
    box(dresser, oak, -0.531, 0.805 + i * 0.305, -0.043, 0.341, 0.038, 0.171);
    uprightBooks(dresser, -0.631, 0.825 + i * 0.305, -0.025, 3);
  }
  const dresserItems = group(dresser, "Dresser plant and bottles");
  plant(dresserItems, 0.524, 0.787, 0.072, 0.812, "#d87858");
  for (let i = 0; i < 4; i++) {
    const x = -0.376 + i * 0.087;
    cylinder(dresserItems, ["#7394bb", "#ffc58d", "#bd7370", ivory][i], x, 0.868, 0.134, 0.036, 0.162);
    cylinder(dresserItems, brass, x, 0.963, 0.134, 0.021, 0.032);
  }
  box(parent, oak, 3.086, 2.25, 0.025, 1.66, 0.58, 0.051);
  panel(parent, glass, 3.086, 2.25, 0.053, 1.556, 0.507);
  for (let i = -2; i <= 2; i++) box(parent, ivory, 3.086, 2.25 + i * 0.097, 0.06, 1.555, 0.019, 0.033);
  box(parent, ivory, 3.086, 2.25, 0.057, 0.04, 0.507, 0.048);
  chair(parent, 2.018, 0.552, pi - 0.308, true);
  return { mirror, dresserItems, polished };
}

export function buildRoom(scene: T.Scene) {
  const room = group(scene, "Bedroom", -width / 2, 0, -depth / 2);
  const tiles = flooring(room);
  const deskWall = group(room, "Desk wall");
  const entry = group(room, "Door wall", 0, 0, depth, pi / 2);
  const dressing = group(room, "Dressing wall", width, 0, depth, pi);
  const side = group(room, "Bed wall", width, 0, 0, -pi / 2);
  const plaster = paint("#ffffff", { roughness: 0.93 });
  const sides = plaster.clone();
  const trim = plaster.clone();
  wall(deskWall, width, plaster, trim);
  wall(entry, depth, sides, trim);
  wall(dressing, width, plaster, trim);
  wall(side, depth, sides, trim);
  door(entry);
  const setClock = clock(entry, 1.817, 1.975);
  const bookcase = group(room, "Aquarium corner", 0, 0, depth, pi / 2);
  const { shelf, bookshelf, printOutput, fishTank } = cabinet(bookcase, entry);
  plant(room, 0.336, 0, 3.585, 1.468, "#ca6844");
  const { desk, screen, seat, bulb } = workspace(room, deskWall);
  const mattress = bed(room);
  const window = windowUnit(deskWall);
  const { mirror, dresserItems, polished } = reverseWall(dressing, window.glass);
  batch(room);
  function nightMode(dark: boolean) {
    plaster.color.set(dark ? "#ffe7c6" : "#ffffff");
    sides.color.set(dark ? "#f5d6b0" : "#ffffff");
    trim.color.set(dark ? "#ffedce" : "#ffffff");
    polished.color.set(dark ? "#8493c1" : "#ffffff");
    // Soft daylight reflected back onto the white walls, including the shaded pair.
    plaster.emissive.set(dark ? "#000000" : "#74797c");
    sides.emissive.set(dark ? "#000000" : "#606568");
    tiles.traverse(part => {
      if (part instanceof T.Mesh) {
        if (dark) part.material.color.set("#ffffff");
        else part.material.color.setRGB(0.85, 0.98, 1.24);
      }
    });
    bulb.intensity = dark ? 0.55 : 0.16;
    bulb.color.set(dark ? "#ffac47" : "#fff0c9");
    window.nightMode(dark);
    shelf.nightMode(dark);
  }
  return { deskWall, entry, dressing, side, window, desk, screen, seat, shelf, bookshelf, bookcase, printOutput,
    mirror, dresserItems, fishTank, setClock, nightMode, bed: mattress };
}
