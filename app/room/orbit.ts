import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const quarter = Math.PI / 2;
const diagonal = quarter / 2;
const polar = Math.acos(1 / Math.sqrt(3));
const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const nearest = (angle: number) => Math.floor(angle / quarter) * quarter + diagonal;

// OrbitControls tracks the pointer, while the displayed camera moves through
// intermediate angles even when a swipe delivers a whole turn in one event.
export function roomOrbit(canvas: HTMLCanvasElement, camera: T.OrthographicCamera,
  invalidate: () => void, reducedMotion: MediaQueryList) {
  const input = camera.clone();
  const controls = new OrbitControls(input, canvas);
  controls.enablePan = false;
  controls.minPolarAngle = 0.53;
  controls.maxPolarAngle = 1.34;
  controls.rotateSpeed = 0.54;
  controls.zoomSpeed = 0.85;
  controls.minZoom = 0.74;
  controls.maxZoom = 3;
  controls.target.set(0, 1.1, 0);
  let yaw = diagonal, tilt = polar;
  let dragging = false;
  let snap: { yaw: number; tilt: number; turn: number; pitch: number; elapsed: number; duration: number } | null = null;

  function syncInput(angle: number, inclination: number) {
    input.position.setFromSphericalCoords(12, inclination, angle).add(controls.target);
    controls.update();
  }
  syncInput(yaw, tilt);

  function settle(angle: number, inclination = polar) {
    const turn = shortest(angle - yaw);
    const pitch = inclination - tilt;
    const distance = Math.max(Math.abs(turn), Math.abs(pitch));
    // Even a short correction gets a visible glide after the pointer lifts.
    const duration = reducedMotion.matches ? 480 : 980 + 320 * Math.min(distance, quarter);
    snap = distance > 0.0001
      ? { yaw, tilt, turn, pitch, elapsed: 0, duration }
      : null;
    syncInput(angle, inclination);
    invalidate();
  }
  function startDrag() {
    if (!controls.enabled || dragging) return;
    dragging = true;
    snap = null;
    syncInput(yaw, tilt);
  }
  function endDrag() {
    if (!dragging) return; // Wheel zoom also sends an OrbitControls end event.
    dragging = false;
    settle(nearest(controls.getAzimuthalAngle()));
  }
  function zoom(factor: number) {
    input.zoom = T.MathUtils.clamp(input.zoom * factor, controls.minZoom, controls.maxZoom);
    invalidate();
  }
  function reset() {
    input.zoom = 1;
    settle(diagonal);
  }
  function turn(direction: -1 | 1) {
    if (controls.enabled) settle(nearest(controls.getAzimuthalAngle()) + direction * quarter);
  }
  function keydown(event: KeyboardEvent) {
    if (!controls.enabled || event.ctrlKey || event.metaKey || event.altKey) return;
    const angle = nearest(controls.getAzimuthalAngle());
    switch (event.key) {
      case "ArrowLeft": turn(-1); break;
      case "ArrowRight": turn(1); break;
      case "ArrowUp": settle(angle, Math.max(controls.minPolarAngle, controls.getPolarAngle() - 0.1)); break;
      case "ArrowDown": settle(angle, Math.min(controls.maxPolarAngle, controls.getPolarAngle() + 0.1)); break;
      case "+": case "=": zoom(1.2); break;
      case "-": zoom(1 / 1.2); break;
      case "Home": reset(); break;
      default: return;
    }
    event.preventDefault();
  }
  canvas.addEventListener("pointerdown", startDrag);
  canvas.addEventListener("keydown", keydown);
  controls.addEventListener("end", endDrag);
  controls.addEventListener("change", invalidate);
  return {
    zoom, reset, turn,
    target: controls.target,
    setLocked(locked: boolean) {
      controls.enabled = !locked;
      if (locked) {
        dragging = false;
        settle(nearest(yaw));
      }
    },
    update(dt: number) {
      let moving = false;
      if (snap) {
        snap.elapsed += dt;
        const t = T.MathUtils.smoothstep(snap.elapsed, 0, snap.duration);
        yaw = snap.yaw + snap.turn * t;
        tilt = snap.tilt + snap.pitch * t;
        if (t === 1) snap = null;
        moving = !!snap;
      } else if (dragging) {
        const delta = shortest(controls.getAzimuthalAngle() - yaw);
        const limit = reducedMotion.matches ? Math.PI : Math.min(0.105, dt * 0.005);
        yaw += T.MathUtils.clamp(delta, -limit, limit);
        tilt = controls.getPolarAngle();
        moving = Math.abs(delta) > limit;
      }
      camera.zoom = input.zoom;
      camera.position.setFromSphericalCoords(12, tilt, yaw).add(controls.target);
      camera.lookAt(controls.target);
      camera.updateMatrixWorld();
      return { tilt, yaw, moving };
    },
    dispose() {
      controls.dispose();
      canvas.removeEventListener("pointerdown", startDrag);
      canvas.removeEventListener("keydown", keydown);
    },
  };
}
