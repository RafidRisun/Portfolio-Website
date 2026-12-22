import * as T from "three";
import { box, brass, cylinder, group, honey, ink, ivory, line, oak, oval, panel, pi, ring, rod, walnut } from "./model";
import { books, chair, drawers, plant } from "./objects";
import { display, poster } from "./patterns";

function computer(parent: T.Group) {
  const pc = group(parent, "Tower", 0.81, 0, -0.124);
  box(pc, ivory, 0, 0.303, 0, 0.339, 0.605, 0.447, 0.028);
  box(pc, ink, 0, 0.303, 0.225, 0.295, 0.55, 0.012, 0.006);
  const light = new T.MeshBasicMaterial({ color: "#8de7fa" });
  for (const y of [0.158, 0.413]) {
    ring(pc, light, 0, y, 0.238, 0.102, 0.01);
    oval(pc, "#537893", 0, y, 0.238, 0.028, 0.028, 0.009);
    for (let i = 0; i < 7; i++) {
      const blade = group(pc, "Fan blade", 0, y, 0.237);
      blade.rotation.z = 2 * pi * i / 7;
      oval(blade, "#3d5369", 0, 0.059, 0, 0.018, 0.038, 0.006).rotation.z = 0.55;
    }
  }
  box(pc, light, 0.083, 0.55, 0.237, 0.043, 0.009, 0.006);
  box(pc, ink, 0, 0.607, 0, 0.247, 0.008, 0.33);
  for (let i = 0; i < 9; i++) box(pc, "#595463", 0, 0.612, i * 0.034 - 0.14, 0.215, 0.003, 0.012);
  for (const [i, x, y] of [[0, -0.107, 0.516], [1, -0.023, 0.55], [2, -0.111, 0.418]]) {
    const note = group(pc, "Sticky note", x, y, 0.26);
    note.rotation.z = i === 0 ? -0.08 : 0.09;
    note.rotation.x = -0.16;
    box(note, ["#ffce3e", "#ffe05e", "#ff9166"][i], 0, 0, 0, 0.095, 0.101, 0.004);
    for (let j = 0; j < 3; j++) box(note, oak, -0.006, 0.024 - 0.017 * j, 0.003, j === 2 ? 0.04 : 0.06, 0.004, 0.001);
  }
}

function keyboard(parent: T.Group, x: number, y: number, z: number, scale: number) {
  const keys = group(parent, "Keyboard", x, y, z);
  keys.scale.setScalar(scale);
  box(keys, ink, 0, 0, 0, 0.527, 0.024, 0.184, 0.009);
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 14; j++) {
      if (i === 4 && j > 3 && j < 10) continue;
      const color = j === 0 || j === 13 ? "#ed875f" : i === 4 || i === 0 ? "#aaa6ae" : "#ece4dc";
      box(keys, color, -0.232 + 0.0355 * j, 0.016, -0.064 + 0.032 * i, 0.03, 0.014, 0.025);
    }
  }
  box(keys, ivory, 0, 0.016, 0.064, 0.203, 0.014, 0.025);
}

function screens(parent: T.Group) {
  const monitor = group(parent, "Monitor", -0.133, 0, -0.197);
  cylinder(monitor, ink, 0, 0.018, 0, 0.152, 0.036);
  box(monitor, ink, 0, 0.21, 0, 0.074, 0.4, 0.077, 0.01);
  const bezel = group(monitor, "Screen", 0, 0.408, 0.045);
  bezel.rotation.x = -0.117;
  box(bezel, "#191824", 0, 0, 0, 0.964, 0.562, 0.058, 0.019);
  const width = 0.914, height = 0.508;
  const plane = panel(bezel, display(), 0, 0.006, 0.03, width, height);
  box(bezel, "#ccc5c1", 0, -0.264, 0.03, 0.055, 0.006, 0.003);

  const laptop = group(parent, "Laptop", -0.717, 0.028, 0.125, 0.37);
  box(laptop, "#555460", 0, 0, 0, 0.514, 0.028, 0.33, 0.013);
  keyboard(laptop, 0, 0.021, -0.049, 0.88);
  box(laptop, "#777480", 0, 0.015, 0.095, 0.16, 0.004, 0.087);
  const lid = group(laptop, "Laptop screen", 0, 0, -0.146);
  lid.rotation.x = -0.276;
  box(lid, ink, 0, 0.158, 0, 0.516, 0.32, 0.025, 0.01);
  panel(lid, display(true), 0, 0.162, 0.014, 0.482, 0.271);
  return { monitor, plane, width, height };
}

function lamp(parent: T.Group) {
  const lamp = group(parent, "Desk lamp", -0.983, 0, -0.237);
  cylinder(lamp, ink, 0, 0.016, 0, 0.103, 0.033);
  rod(lamp, ink, [0, 0, 0], [-0.069, 0.461, 0], 0.019);
  rod(lamp, ink, [-0.069, 0.461, 0], [0.103, 0.706, 0.032], 0.016);
  oval(lamp, brass, -0.069, 0.461, 0, 0.03);
  const head = group(lamp, "Shade", 0.116, 0.687, 0.037);
  head.rotation.z = 0.52;
  head.rotation.x = -0.32;
  cylinder(head, "#dd7c36", 0, -0.054, 0, 0.057, 0.137, 0.126);
  cylinder(head, new T.MeshBasicMaterial({ color: "#ffffbe" }), 0, -0.124, 0, 0.119, 0.01);
  const bulb = new T.PointLight("#ffac47", 0.55, 1.55);
  bulb.position.set(0.19, 0.454, 0.106);
  lamp.add(bulb);
  return bulb;
}

export function workspace(parent: T.Group, deskWall: T.Group) {
  const desk = group(parent, "Desk", 1.588, 0, 0.51);
  box(desk, walnut, 0, 0.537, -0.35, 2.162, 0.356, 0.052);
  box(desk, walnut, -1.043, 0.369, 0, 0.071, 0.738, 0.76, 0.014);
  box(desk, walnut, 0.792, 0.387, 0, 0.58, 0.66, 0.746, 0.014);
  for (const x of [0.57, 1.01]) for (const z of [-0.32, 0.32]) {
    box(desk, walnut, x, 0.052, z, 0.079, 0.104, 0.079, 0.006);
  }
  drawers(desk, 0.792, 0.075, 0.384, 0.566, 0.625, 3);
  box(desk, walnut, 0, 0.713, 0, 2.224, 0.108, 0.806, 0.021);
  box(desk, oak, 0, 0.784, 0, 2.262, 0.076, 0.844, 0.019);
  box(desk, honey, 0, 0.799, 0.422, 2.21, 0.006, 0.003);
  const top = group(desk, "Desktop", 0, 0.823);
  box(top, "#39303a", -0.145, 0.006, 0.069, 1.737, 0.011, 0.626, 0.005);
  computer(top);
  const screen = screens(top);
  keyboard(top, -0.086, 0.026, 0.218, 1);
  oval(top, "#cdc9c9", 0.339, 0.047, 0.227, 0.048, 0.038, 0.074);
  line(top, ink, 0.006, [0.34, 0.05, 0.184], [0.312, 0.025, 0.062], [0.42, 0.025, -0.17],
    [0.59, 0.034, -0.423]);
  const bulb = lamp(top);
  books(top, 0.88, 0, 0.272, 5, 1);
  cylinder(top, "#577e76", 0.54, 0.077, 0.252, 0.066, 0.144, 0.062);
  cylinder(top, "#432329", 0.54, 0.151, 0.252, 0.056, 0.003);
  ring(top, "#577e76", 0.59, 0.086, 0.252, 0.045, 0.011);
  plant(top, 0.483, 0.011, -0.077, 0.56, "#efb053");
  const seat = chair(parent, 1.48, 1.382, -0.38);

  const wall = group(deskWall, "Prints", 1.39, 1.95, 0.027);
  for (const x of [-0.32, 0.225]) {
    const print = group(wall, x < 0 ? "Nelson Mandela" : "Muhammad Ali", x, x < 0 ? 0.052 : -0.017);
    box(print, "#4b2a21", 0, 0, 0, 0.472, 0.793, 0.032, 0.006);
    panel(print, poster(x > 0), 0, 0, 0.017, 0.442, 0.763);
  }
  const frame = group(wall, "Scorpion specimens", 0.717, -0.148);
  box(frame, walnut, 0, 0, 0, 0.291, 0.494, 0.047, 0.008);
  box(frame, ivory, 0, 0, 0.025, 0.246, 0.446, 0.007);
  for (const y of [-0.1, 0.108]) {
    oval(frame, ink, 0, y, 0.034, 0.023, 0.044, 0.009);
    for (const s of [-1, 1]) {
      line(frame, ink, 0.006, [0, y, 0.034], [s * 0.066, y + 0.041, 0.034], [s * 0.048, y + 0.071, 0.034]);
      for (let j = 0; j < 3; j++) rod(frame, ink, [0, y + j * 0.012, 0.035], [s * 0.052, y - 0.03 + j * 0.017, 0.035], 0.004);
    }
    line(frame, ink, 0.007, [0, y, 0.034], [0, y - 0.07, 0.034], [0.063, y - 0.082, 0.034], [0.071, y - 0.048, 0.034]);
  }
  const light = new T.PointLight("#ac8fff", 0.2, 1.3);
  light.position.set(1.525, 1.31, 0.56);
  desk.add(light);
  return { desk, screen, seat, bulb };
}
