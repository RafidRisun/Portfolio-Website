import * as T from "three";
import type { Section } from "../components/portfolio-dialog";

export function roomPicking(canvas: HTMLCanvasElement, labels: HTMLElement, scene: T.Scene,
  camera: T.OrthographicCamera, targets: Record<Section, T.Group>, open: (section: Section) => void,
  invalidate: () => void) {
  const ray = new T.Raycaster();
  const point = new T.Vector2();
  const projected = new T.Box3();
  const meshes: T.Mesh[] = [];
  const names = new Map<T.Object3D, Section>();
  const bounds = (Object.keys(targets) as Section[]).map(name => {
    const target = targets[name];
    target.traverse(part => names.set(part, name));
    return { name, box: new T.Box3().setFromObject(target) };
  });

  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    point.set(2 * (x - rect.left) / rect.width - 1, 1 - 2 * (y - rect.top) / rect.height);
    ray.setFromCamera(point, camera);
    if (!bounds.some(({ box }) => ray.ray.intersectsBox(box))) return;

    // Test the nearest visible surface, including furniture in front of a target.
    // Raycaster alone also hits children of the cutaway's hidden walls.
    meshes.length = 0;
    scene.traverseVisible(part => { if (part instanceof T.Mesh) meshes.push(part); });
    const [hit] = ray.intersectObjects(meshes, false);
    return hit && names.get(hit.object);
  }

  let press: { x: number; y: number; tolerance: number; name: Section } | undefined;
  let hover: { x: number; y: number } | undefined;
  let selected: T.Group | null = null;
  let moving = false;
  let frame = 0;

  function highlight(group: T.Group | null) {
    if (group === selected) return;
    selected = group;
    invalidate();
  }
  function clearHint() {
    highlight(null);
    canvas.style.cursor = "";
    delete labels.dataset.hint;
  }
  function updateHint() {
    frame = 0;
    if (!hover || moving) return;
    const name = pick(hover.x, hover.y);
    if (!name) return clearHint();
    highlight(targets[name]);
    canvas.style.cursor = "pointer";
    labels.dataset.hint = name;
    // Anchor the hint above the silhouette so it doesn't cover the outline.
    const { box } = bounds.find(item => item.name === name)!;
    projected.copy(box).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
    const x = (projected.min.x + projected.max.x) / 2;
    labels.style.setProperty("--hint-x", (1 + x) * canvas.clientWidth / 2 + "px");
    labels.style.setProperty("--hint-y", (1 - projected.max.y) * canvas.clientHeight / 2 + "px");
  }
  function leave() {
    hover = undefined;
    clearHint();
  }
  function down(event: PointerEvent) {
    leave();
    press = undefined;
    if (!event.isPrimary || event.button !== 0) return;
    const { clientX: x, clientY: y } = event;
    const name = pick(x, y);
    if (name) press = { x, y, name, tolerance: event.pointerType === "touch" ? 10 : 5 };
  }
  function moved(event: MouseEvent) {
    return press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > press.tolerance;
  }
  function move(event: PointerEvent) {
    if (moved(event)) press = undefined;
    if (event.buttons || event.pointerType === "touch") return;
    hover = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(updateHint);
  }
  // Wait for the browser's click. Opening a modal on pointerup sends the
  // subsequent tap to its backdrop, immediately closing it on phones.
  function click(event: MouseEvent) {
    if (press && !moved(event) && pick(event.clientX, event.clientY) === press.name) {
      open(press.name);
    }
    press = undefined;
  }
  function cancel() {
    press = undefined;
    leave();
  }

  const events = new AbortController();
  const { signal } = events;
  canvas.addEventListener("pointerdown", down, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  canvas.addEventListener("click", click, { signal });
  canvas.addEventListener("pointercancel", cancel, { signal });
  canvas.addEventListener("pointerleave", leave, { signal });
  canvas.addEventListener("wheel", cancel, { signal });
  canvas.addEventListener("keydown", cancel, { signal });
  window.addEventListener("blur", cancel, { signal });
  window.addEventListener("resize", cancel, { signal });
  return {
    get hovered() { return selected; },
    setMoving(active: boolean) {
      if (active === moving) return;
      moving = active;
      if (moving) clearHint();
      // The camera can finish a turn under a stationary pointer.
      else if (hover && !frame) frame = requestAnimationFrame(updateHint);
    },
    cancel,
    dispose() {
      events.abort();
      cancelAnimationFrame(frame);
      cancel();
    },
  };
}
