import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Metres. The desk wall runs along X, the door wall along Z.
export const width = 4.42, depth = 3.84, height = 2.68;
export const oak = "#99542f", walnut = "#65341f", honey = "#c27c45";
export const brass = "#e3ad5a", ivory = "#fff6df", ink = "#282634";
export const pi = Math.PI;
export type XYZ = [number, number, number];
export type Surface = string | T.Material;

export function group(parent: T.Object3D, name: string, x = 0, y = 0, z = 0, turn = 0) {
  const part = new T.Group();
  part.name = name;
  part.position.set(x, y, z);
  part.rotation.y = turn;
  parent.add(part);
  return part;
}

export function paint(color: string, options: T.MeshStandardMaterialParameters = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.79, ...options });
}

export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, surface: Surface,
  x = 0, y = 0, z = 0) {
  const material = typeof surface === "string" ? paint(surface) : surface;
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = object.receiveShadow = !material.transparent;
  parent.add(object);
  return object;
}

export function box(parent: T.Object3D, surface: Surface, x: number, y: number, z: number,
  w: number, h: number, d: number, radius = 0) {
  const geo = radius > 0
    ? new RoundedBoxGeometry(w, h, d, radius > 0.035 ? 3 : 1, radius)
    : new T.BoxGeometry(w, h, d);
  return mesh(parent, geo, surface, x, y, z);
}

export function oval(parent: T.Object3D, surface: Surface, x: number, y: number, z: number,
  rx: number, ry = rx, rz = rx) {
  return mesh(parent, new T.SphereGeometry(1, 16, 10).scale(rx, ry, rz), surface, x, y, z);
}

export function cylinder(parent: T.Object3D, surface: Surface, x: number, y: number, z: number,
  radius: number, h: number, bottom = radius, sides = 24) {
  return mesh(parent, new T.CylinderGeometry(radius, bottom, h, sides), surface, x, y, z);
}

export function rod(parent: T.Object3D, surface: Surface, from: XYZ, to: XYZ, radius: number,
  bottom = radius) {
  const start = new T.Vector3(...from);
  const axis = new T.Vector3(...to).sub(start);
  const center = start.addScaledVector(axis, 0.5);
  const stick = cylinder(parent, surface, center.x, center.y, center.z, radius, axis.length(), bottom, 12);
  stick.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  return stick;
}

export function line(parent: T.Object3D, surface: Surface, radius: number, ...points: XYZ[]) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return mesh(parent, new T.TubeGeometry(path, points.length * 4, radius, 7), surface);
}

export function ring(parent: T.Object3D, surface: Surface, x: number, y: number, z: number,
  radius: number, thickness: number) {
  return mesh(parent, new T.TorusGeometry(radius, thickness, 8, 40), surface, x, y, z);
}

export function cloth(parent: T.Object3D, surface: Surface, cols: number, rows: number,
  sample: (u: number, v: number) => XYZ) {
  const geometry = new T.PlaneGeometry(1, 1, cols, rows);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setXYZ(i, ...sample(i % (cols + 1) / cols, Math.floor(i / (cols + 1)) / rows));
  }
  geometry.computeVertexNormals();
  const fabric = mesh(parent, geometry, surface);
  fabric.material.side = T.DoubleSide;
  return fabric;
}

export function canvasMap(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function panel(parent: T.Object3D, material: T.Material, x: number, y: number, z: number,
  w: number, h: number) {
  const panel = mesh(parent, new T.PlaneGeometry(w, h), material, x, y, z);
  panel.castShadow = false;
  return panel;
}

// Flatten plain painted parts within each assembly, preserving the named object
// for picking and keeping textured surfaces and lights separate.
export function batch(root: T.Group) {
  for (const child of root.children.slice()) {
    if (child instanceof T.Group) batch(child);
  }
  const parts: T.BufferGeometry[] = [];
  for (const part of root.children.slice()) {
    if (!(part instanceof T.Mesh) || !part.castShadow || !part.receiveShadow) continue;
    const m = part.material;
    if (!(m instanceof T.MeshStandardMaterial) || m.map || m.transparent || m.side !== T.FrontSide
      || m.emissive.getHex() || m.metalness || m.roughness !== 0.79) continue;
    part.updateMatrix();
    const geo = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    geo.applyMatrix4(part.matrix);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) m.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(geo);
    root.remove(part);
    if (geo !== part.geometry) part.geometry.dispose();
    m.dispose();
  }
  if (parts.length) {
    mesh(root, mergeGeometries(parts), paint("#ffffff", { vertexColors: true }));
    parts.forEach(part => part.dispose());
  }
}
