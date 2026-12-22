import * as T from "three";
import { canvasMap, depth, group, paint, panel, pi, width } from "./model";

const thickness = 0.175;
const breadth = 0.87;
const ground = -0.296;

function plate(w: number, d: number, h: number, radius: number, bevel: number) {
  const x = w / 2 - bevel, y = d / 2 - bevel, r = radius - bevel;
  const shape = new T.Shape();
  shape.moveTo(x - r, -y);
  shape.absarc(x - r, -y + r, r, -pi / 2, 0, false);
  shape.absarc(x - r, y - r, r, 0, pi / 2, false);
  shape.absarc(-x + r, y - r, r, pi / 2, pi, false);
  shape.absarc(-x + r, -y + r, r, pi, 1.5 * pi, false);
  shape.closePath();
  return new T.ExtrudeGeometry(shape, {
    depth: h - 2 * bevel, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 3, curveSegments: 8,
  }).rotateX(-pi / 2).translate(0, bevel, 0);
}

// Model the keycap in the room. Native button text sits on its upper face
// so it stays sharp and the entire face works with touch and the keyboard.
export function sectionButtons(scene: T.Scene, labels: HTMLElement, invalidate: () => void) {
  const shadow = canvasMap(512, 192, c => {
    c.shadowBlur = 21;
    c.shadowColor = "#351d13";
    c.fillStyle = "#351d13";
    c.beginPath();
    c.roundRect(38, 30, 436, 132, 43);
    c.fill();
  });
  const root = group(scene, "Section buttons");
  const keys = Array.from(labels.querySelectorAll("button")).map((element, i) => {
    const length = element.textContent === "Experience" ? 3.04 : 2.73;
    const angle = (i + 1) * pi / 2;
    const key = group(root, element.textContent ?? "", 0, ground, 0, angle);
    key.translateZ((i % 2 ? depth : width) / 2 + 0.165 + 0.76);
    const body = group(key, "Cap");
    const green = paint("#389b60", { emissive: "#104328", roughness: 0.63 });
    const base = new T.Mesh(plate(length, breadth, 0.15, 0.228, 0.029),
      paint("#206b47", { emissive: "#08261b" }));
    const rim = new T.Mesh(plate(length - 0.016, breadth - 0.016, 0.049, 0.221, 0.016),
      new T.MeshBasicMaterial({ color: "#fffdf3" }));
    const face = new T.Mesh(plate(length - 0.132, breadth - 0.132, 0.035, 0.166, 0.012), green);
    rim.position.y = 0.116;
    face.position.y = 0.14;
    body.add(base, rim, face);
    const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false });
    const footprint = panel(key, shade, 0, -0.003, 0.02, length * 1.19, breadth * 1.46);
    footprint.rotation.x = -pi / 2;
    const right = new T.Vector3(1, 0, 0).applyQuaternion(key.quaternion);
    const down = new T.Vector3(0, 0, 1).applyQuaternion(key.quaternion);
    return { element, key, body, green, footprint, shade, length, right, down };
  });
  const events = ["pointerover", "pointerout", "pointerdown", "pointerup", "pointercancel", "focusin", "focusout"];
  events.forEach(name => labels.addEventListener(name, invalidate));
  let hover = 0;
  const center = new T.Vector3(), right = new T.Vector3(), down = new T.Vector3();
  return {
    update(camera: T.OrthographicCamera, index: number, rise: number, dt: number) {
      const current = keys[index];
      for (const { key, element } of keys) {
        const visible = key === current.key && rise > 0.001;
        key.visible = visible;
        element.hidden = !visible;
      }
      if (!current.key.visible) {
        hover = 0;
        return false;
      }
      const { element, key, body, green, footprint, shade, length } = current;
      const target = element.matches(":active") ? -1 : element.matches(":hover, :focus-visible") ? 1 : 0;
      hover = T.MathUtils.damp(hover, target, 26, dt / 1000);
      if (Math.abs(target - hover) < 0.02) hover = target;
      green.color.set(hover > 0 ? "#48b876" : "#389b60");
      const scale = 1 - (1 - rise) ** 5;
      const lift = rise * (1 + hover * (hover < 0 ? 0.45 : 0.28));
      body.scale.set(scale, lift, scale);
      footprint.scale.set(scale, scale, 1);
      shade.opacity = rise * 0.44;

      center.copy(key.position);
      center.y += thickness * lift;
      center.project(camera);
      right.copy(current.right).transformDirection(camera.matrixWorldInverse);
      down.copy(current.down).transformDirection(camera.matrixWorldInverse);
      const w = labels.clientWidth, h = labels.clientHeight;
      const unit = scale * h * camera.zoom / (camera.top - camera.bottom);
      element.inert = rise < 0.65;
      element.style.opacity = String(T.MathUtils.smoothstep(rise, 0, 0.35));
      element.style.width = length * unit + "px";
      element.style.height = breadth * unit + "px";
      element.style.fontSize = (index === 1 ? 0.365 : 0.395) * unit + "px";
      element.style.transform = `translate(${(1 + center.x) * w / 2}px, ${(1 - center.y) * h / 2}px)
        translate(-50%, -50%) matrix(${right.x}, ${-right.y}, ${down.x}, ${-down.y}, 0, 0)`;
      return hover !== target;
    },
    dispose() {
      events.forEach(name => labels.removeEventListener(name, invalidate));
    },
  };
}
