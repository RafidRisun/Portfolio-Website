import * as T from "three";

// The orbit supplies the room pose each frame. Blend from that pose to the
// subject's local axes, so resizing and reversing the flight use the same path.
export function focusView(camera: T.OrthographicCamera, target: T.Vector3,
  subject: { plane: T.Object3D; width: number; height: number },
  reducedMotion: MediaQueryList, framing: number | "cover" | "cover-circle", widthFraction?: number) {
  const fullscreen = typeof framing !== "number";
  const center = subject.plane.getWorldPosition(new T.Vector3());
  const orientation = subject.plane.getWorldQuaternion(new T.Quaternion());
  const start = new T.Euler(), end = new T.Euler().setFromQuaternion(orientation, "YXZ");
  const right = new T.Vector3(1, 0, 0).applyQuaternion(orientation);
  const down = new T.Vector3(0, -1, 0).applyQuaternion(orientation);
  const size = subject.plane.getWorldScale(new T.Vector3());
  size.x *= subject.width;
  size.y *= subject.height;
  const aim = new T.Vector3(), point = new T.Vector3();
  const u = new T.Vector3(), v = new T.Vector3();
  let dialog: HTMLDialogElement | null = null;
  let progress = 0;
  let returning = false;
  let pixelsPerUnit = 1;

  return {
    facing: end.y,
    open(element: HTMLDialogElement) {
      dialog = element;
      returning = false;
      element.showModal();
    },
    close() {
      returning = true;
    },
    update(dt: number, w: number, h: number) {
      if (!dialog) return 0;
      const duration = reducedMotion.matches ? 600 : returning ? 1450 : 1700;
      progress = T.MathUtils.clamp(progress + (returning ? -dt : dt) / duration, 0, 1);
      const t = T.MathUtils.smoothstep(progress, 0, 1);
      const span = camera.top - camera.bottom;
      const from = span / camera.zoom;
      // To clear all four corners, a round mirror must span the viewport
      // diagonal. A rectangular monitor only needs to cover both axes.
      if (fullscreen) {
        const cover = framing === "cover-circle" ? Math.hypot : Math.max;
        pixelsPerUnit = cover(w / size.x, h / size.y) * 1.025;
      } else {
        pixelsPerUnit = Math.min(w * (widthFraction ?? (w < 650 ? 0.92 : 0.86)) / size.x, h * framing / size.y);
      }
      // Exponential magnification keeps the apparent zoom speed even. Bring
      // the aim in faster so the subject stays in shot as the view narrows.
      const scale = Math.pow(h / (pixelsPerUnit * from), t);
      camera.zoom /= scale;
      aim.copy(center).lerp(target, (1 - t) * scale);
      // Interpolate the two angles separately to keep the horizon level
      // even when approaching an object from behind.
      start.setFromQuaternion(camera.quaternion, "YXZ");
      const yaw = end.y - start.y;
      camera.rotation.set(T.MathUtils.lerp(start.x, end.x, t),
        start.y + Math.atan2(Math.sin(yaw), Math.cos(yaw)) * t, 0, "YXZ");
      camera.position.set(0, 0, camera.position.distanceTo(target)).applyQuaternion(camera.quaternion).add(aim);
      return progress;
    },
    project(w: number, h: number) {
      if (!dialog) return;
      if (returning && progress === 0) {
        dialog.close();
        dialog = null;
        return;
      }
      dialog.toggleAttribute("data-arrived", progress === 1);
      const style = dialog.style;
      if (fullscreen) {
        style.opacity = String(T.MathUtils.smoothstep(progress, 0.80, 0.99));
        return;
      }
      // Only the object content follows the camera. Navigation stays at the
      // top of the viewport, outside this projected coordinate system.
      point.copy(center).project(camera);
      const scale = h * camera.zoom / (camera.top - camera.bottom) / pixelsPerUnit;
      u.copy(right).transformDirection(camera.matrixWorldInverse).multiplyScalar(scale);
      v.copy(down).transformDirection(camera.matrixWorldInverse).multiplyScalar(scale);
      style.setProperty("--surface-width", size.x * pixelsPerUnit + "px");
      style.setProperty("--surface-height", size.y * pixelsPerUnit + "px");
      style.setProperty("--surface-transform", `matrix(${u.x},${-u.y},${v.x},${-v.y},${point.x * w / 2},${-point.y * h / 2})`);
      style.opacity = String(T.MathUtils.smoothstep(progress, 0.54, 0.9));
    },
  };
}
