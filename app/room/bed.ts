import * as T from "three";
import { box, brass, cloth, cylinder, group, honey, ivory, line, mesh, oak, oval, paint, panel, pi, ring, rod, walnut, type XYZ } from "./model";
import { floral, sky } from "./patterns";

export function windowUnit(parent: T.Group) {
  const unit = group(parent, "Window", 3.574, 0, 0.04);
  box(unit, honey, 0, 1.335, 0, 1.495, 1.49, 0.072, 0.011);
  const day = sky(false), night = sky(true);
  const glass = new T.MeshBasicMaterial({ map: day });
  panel(unit, glass, 0, 1.335, 0.038, 1.408, 1.407);
  for (const x of [-0.68, 0, 0.68]) box(unit, ivory, x, 1.335, 0.052, 0.04, 1.42, 0.055);
  for (let i = 0; i < 6; i++) box(unit, ivory, 0, 0.654 + i * 0.273, 0.054, 1.405, 0.017, 0.023);
  box(unit, oak, 0, 0.608, 0.065, 1.52, 0.063, 0.192, 0.013);
  for (const s of [-1, 1]) {
    const fabric = (u: number, v: number): XYZ => {
      const pleat = 9 * pi * u;
      const fold = Math.cos(pleat + v * v * 0.75);
      const open = Math.sin(pi * v * 0.83);
      return [s * (0.78 - u * (0.505 - open * 0.178)),
        2.09 - 1.653 * v + 0.021 * v * fold,
        0.158 + 0.044 * fold + open * 0.018 + 0.025 * u];
    };
    cloth(unit, "#be8352", 66, 26, fabric);
    for (const end of [0.948, 0.97]) {
      const trim = Array.from({ length: 49 }, (_, i) => fabric(i / 48, end));
      line(unit, "#ebc27e", 0.009, ...trim);
    }
    const edge = Array.from({ length: 19 }, (_, i) => fabric(1, i / 18));
    line(unit, "#e4b474", 0.014, ...edge);
  }
  box(unit, walnut, 0, 2.124, 0.112, 1.617, 0.112, 0.273, 0.016);
  box(unit, oak, 0, 2.14, 0.125, 1.64, 0.115, 0.267, 0.012);
  box(unit, honey, 0, 2.196, 0.12, 1.65, 0.023, 0.272, 0.009);

  const ac = group(unit, "Air conditioner", 0.024, 2.421, 0.079);
  box(ac, "#fffaf0", 0, 0, 0, 1.244, 0.325, 0.269, 0.053);
  box(ac, "#46404a", 0, -0.101, 0.119, 1.109, 0.074, 0.04, 0.015);
  box(ac, "#eee8dc", 0, -0.121, 0.151, 1.063, 0.019, 0.079, 0.006).rotation.x = 0.43;
  box(ac, "#948476", 0, 0.011, 0.135, 0.116, 0.019, 0.004);
  oval(ac, new T.MeshBasicMaterial({ color: "#6cde87" }), 0.482, -0.026, 0.135, 0.011);
  line(unit, ivory, 0.014, [-0.55, 2.37, 0.015], [-0.905, 2.322, 0.008], [-1.146, 2.436, 0.008]);
  box(unit, ivory, -1.177, 2.431, 0.008, 0.129, 0.128, 0.054, 0.013);
  const light = new T.PointLight("#edf8ff", 0.72, 2.55);
  light.position.set(0, 1.55, 0.386);
  unit.add(light);
  return {
    glass,
    nightMode(dark: boolean) {
      glass.map = dark ? night : day;
      light.color.set(dark ? "#819cff" : "#edf8ff");
      light.intensity = dark ? 0.57 : 0.72;
    },
    dispose() { day.dispose(); night.dispose(); },
  };
}

function pillow(parent: T.Group, x: number, y: number, z: number, angle: number, flowers: boolean) {
  const pillow = group(parent, "Pillow", x, y, z, angle);
  pillow.rotation.x = 0.21;
  const geometry = new T.SphereGeometry(1, 40, 30);
  const pos = geometry.attributes.position;
  const puff = (a: number) => Math.sign(a) * Math.pow(Math.abs(a), 0.52);
  for (let i = 0; i < pos.count; i++) {
    const u = puff(pos.getX(i)), v = puff(pos.getZ(i)), lift = puff(pos.getY(i));
    pos.setXYZ(i, 0.334 * u * (1 + v * v * 0.07),
      0.135 * lift + 0.009 * (u * u + v * v), 0.238 * v * (1 + u * u * 0.064));
    geometry.attributes.uv.setXY(i, u * (0.303 - Math.abs(lift) * 0.073), v * (0.15 - Math.abs(lift) * 0.049));
  }
  geometry.computeVertexNormals();
  mesh(pillow, geometry, flowers ? floral() : paint("#fff6e6"));
  const piping: XYZ[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = puff(Math.cos(i * pi / 20)), v = puff(Math.sin(i * pi / 20));
    piping.push([0.335 * u * (1 + v * v * 0.07), 0.009 * (u * u + v * v), 0.24 * v * (1 + u * u * 0.064)]);
  }
  line(pillow, flowers ? "#cc8f7c" : "#e4cdb5", 0.007, ...piping);
}

function blanket(parent: T.Group) {
  const fold = (u: number, v: number): XYZ => {
    const t = u * 2 - 1;
    const overhang = Math.max(0, Math.abs(t) - 0.76) / 0.24;
    const wave = Math.sin(14 * u + v * 3) + 0.63 * Math.sin(35 * u - v * 2.5);
    const edge = Math.max(0, v - 0.82) / 0.18;
    return [
      t - Math.sign(t) * (0.191 - 0.013 * wave) * Math.pow(overhang, 1.26),
      0.694 + 0.017 * wave - 0.31 * overhang ** 1.5 - 0.103 * edge ** 1.45
        + 0.048 * Math.exp(-((v - 0.15) ** 2) * 190),
      1.528 + v * 0.922 + 0.053 * Math.sin(5 * u + 1) * (1 - v) + wave * 0.009 - edge * edge * 0.079,
    ];
  };
  cloth(parent, "#e19936", 86, 39, fold);
  for (const v of [0, 0.163, 0.211, 0.903, 0.945, 1]) {
    const seam = Array.from({ length: 76 }, (_, i) => fold(i / 75, v));
    line(parent, v === 0 || v === 1 ? "#c37625" : "#ffcf76", v === 0 ? 0.023 : 0.009, ...seam);
  }
  for (const u of [0, 1]) {
    const trim = Array.from({ length: 27 }, (_, i) => fold(u, i / 26));
    line(parent, "#ca792a", 0.011, ...trim);
  }
}

export function bed(parent: T.Group) {
  const bed = group(parent, "Bed", 3.574, 0, 0.174);
  for (const x of [-0.712, 0.712]) {
    for (const z of [0.096, 2.223]) box(bed, walnut, x, 0.168, z, 0.114, 0.336, 0.114, 0.012);
    box(bed, oak, x, 0.59, 0.052, 0.105, 0.885, 0.093, 0.018);
    oval(bed, honey, x, 1.06, 0.052, 0.071, 0.088, 0.071);
  }
  box(bed, walnut, 0, 0.286, 1.175, 1.555, 0.221, 2.33, 0.032);
  box(bed, oak, 0, 0.35, 1.175, 1.587, 0.092, 2.353, 0.021);
  box(bed, honey, 0, 0.36, 1.175, 1.595, 0.023, 2.361, 0.009);
  box(bed, oak, 0, 0.66, 0.054, 1.445, 0.674, 0.092, 0.032);
  oval(bed, oak, 0, 0.931, 0.054, 0.706, 0.265, 0.059);
  line(bed, honey, 0.038, [-0.714, 0.97, 0.089], [-0.49, 1.038, 0.089],
    [0, 1.185, 0.089], [0.49, 1.038, 0.089], [0.714, 0.97, 0.089]);
  for (const x of [-0.184, 0, 0.184]) {
    ring(bed, honey, x, 1.052, 0.114, 0.075, 0.019);
    oval(bed, brass, x, 1.052, 0.121, 0.031);
  }
  for (let i = -5; i <= 5; i++) rod(bed, honey, [i * 0.115, 0.53, 0.108], [i * 0.115, 0.957, 0.108], 0.013);
  const mattress = box(bed, floral(), 0, 0.508, 1.226, 1.516, 0.297, 2.243, 0.092);
  // RoundedBoxGeometry fits the same image to each face. Scale UVs on
  // the short sides so the flowers stay the same size all around the bed.
  const uv = mattress.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i * 6 / uv.count);
    if (face === 2 || face === 3) continue;
    uv.setXY(i, uv.getX(i) * (face < 2 ? 1.48 : 1), uv.getY(i) * 0.139);
  }
  pillow(bed, -0.339, 0.797, 0.453, -0.097, false);
  pillow(bed, 0.356, 0.783, 0.449, 0.079, true);
  blanket(bed);
  const shirt = group(bed, "Folded shirt", -0.268, 0.691, 1.272, 0.354);
  box(shirt, "#799abe", 0, 0, 0, 0.366, 0.071, 0.415, 0.036);
  box(shirt, "#92b4d4", 0, 0.042, 0, 0.359, 0.036, 0.407, 0.018);
  ring(shirt, "#6491bc", 0, 0.067, -0.127, 0.071, 0.018).rotation.x = pi / 2;
  for (const s of [-1, 1]) {
    box(shirt, "#adcbe3", s * 0.047, 0.082, -0.099, 0.059, 0.022, 0.118, 0.006).rotation.y = s * 0.56;
  }
  for (let i = 0; i < 3; i++) cylinder(shirt, ivory, 0, 0.067, i * 0.071, 0.009, 0.012);
  return bed;
}
