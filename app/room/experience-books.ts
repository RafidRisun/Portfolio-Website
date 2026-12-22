import * as T from "three";
import { bindings, bookHeight, booksPerShelf, rolesOnShelf, shelfCount, type Experience } from "../experience";
import { box, brass, canvasMap, group, oak, oval, panel } from "./model";

// The foil title and tooling are part of the binding, even during the camera move.
function spine(job: Experience, slot: number, index: number) {
  return canvasMap(1536, 180, c => {
    c.fillStyle = bindings[slot].color;
    c.fillRect(0, 0, 1536, 180);
    const cloth = c.createLinearGradient(0, 0, 0, 180);
    for (const [stop, color] of [
      [0, "#16061699"], [0.06, "#ffecc45c"], [0.16, "#fff6d327"],
      [0.53, "#ffffff00"], [0.83, "#16081833"], [0.95, "#250c1466"], [1, "#140812d9"],
    ] as const) cloth.addColorStop(stop, color);
    c.fillStyle = cloth;
    c.fillRect(0, 0, 1536, 180);
    c.fillStyle = "#fff3c80b";
    for (let x = 0; x < 1536; x += 4) c.fillRect(x, 0, 1, 180);
    for (let y = 0; y < 180; y += 4) c.fillRect(0, y, 1536, 1);

    const gold = c.createLinearGradient(0, 0, 0, 180);
    gold.addColorStop(0, "#b98442");
    gold.addColorStop(0.3, "#ffdf99");
    gold.addColorStop(0.65, "#f5c779");
    gold.addColorStop(1, "#ae7233");
    c.strokeStyle = c.fillStyle = gold;
    for (const x of [40, 1496]) {
      c.fillRect(x - 11, 0, 6, 180);
      c.fillRect(x + 5, 0, 6, 180);
    }
    for (const x of [205, 1120]) {
      c.fillRect(x - 2, 36, 4, 108);
      c.fillRect(x - 9, 70, 18, 40);
    }
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(73, 36, 107, 108, 32);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 62px Georgia, serif";
    c.fillText(String(index + 1).padStart(2, "0"), 126, 94, 94);
    const years = job.period.match(/\b(\d{4}|present|current|now)\b/gi);
    c.font = "bold 57px Georgia, serif";
    c.fillText(years ? [...new Set(years)].join(" – ") : job.period, 1305, 94, 318);

    c.fillStyle = "#fff3d0";
    c.shadowColor = "#130b13a1";
    c.shadowOffsetY = 3;
    c.shadowBlur = 3;
    const name = job.company.split(" -- ")[0];
    c.font = "bold 81px Georgia, serif";
    const words = name.split(/\s+/);
    if (c.measureText(name).width < 1040 || words.length < 2) {
      c.fillText(name, 662, 94, 850);
    } else {
      // Balance a long organisation name across two lines on the same spine.
      const lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
      const length = (pair: string[]) => Math.max(...pair.map(line => c.measureText(line).width));
      const best = lines.sort((a, b) => length(a) - length(b))[0];
      c.font = "bold 67px Georgia, serif";
      best.forEach((line, i) => c.fillText(line, 662, 59 + i * 68, 857));
    }
  });
}

function shelfTrim(cabinet: T.Group) {
  // Recessed wood behind the display copies, lit from the front of the shelf.
  const map = canvasMap(768, 420, c => {
    const light = c.createLinearGradient(0, 0, 0, 420);
    light.addColorStop(0, "#3b1c15");
    light.addColorStop(0.22, "#844628");
    light.addColorStop(0.6, "#53271b");
    light.addColorStop(1, "#26130e");
    c.fillStyle = light;
    c.fillRect(0, 0, 768, 420);
    for (let i = 0; i < 240; i++) {
      const y = i * 1.8;
      c.strokeStyle = i % 3 ? "#ffc57b0a" : "#370d0e19";
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(310, y + 8 * Math.sin(i), 560, y + 6 * Math.cos(i / 10), 768, y);
      c.stroke();
    }
  });
  const backing = new T.MeshBasicMaterial({ map });
  panel(cabinet, backing, 0.03, 0.664, 0.14, 0.569, 0.307);
  for (const [y, h] of [[0.851, 0.073], [0.484, 0.054]]) {
    box(cabinet, oak, 0.03, y, 0.27, 0.615, h, 0.04, 0.005);
    for (const x of [-0.255, 0.315]) oval(cabinet, brass, x, y, 0.29, 0.0045);
  }
  return backing;
}

export function experienceShelf(cabinet: T.Group) {
  const backing = shelfTrim(cabinet);
  const tint = new T.Color();
  const width = 0.54, height = 0.31;
  const plane = group(cabinet, "Work experience", 0.03, 0.51 + height / 2, 0.218);
  const pitch = height * bookHeight;
  // Keep only the current stack and its neighbour while scrolling.
  const rowCount = shelfCount > 1 ? 2 : 1;
  const volumes = Array.from({ length: booksPerShelf * rowCount }, (_, slot) => {
    const i = slot % booksPerShelf;
    const book = group(plane, "Hardback");
    const { color, offset } = bindings[i];
    const w = width * bindings[i].width;
    book.position.x = width * offset;
    box(book, "#f9deae", 0, 0, -0.138, w - 0.012, pitch - 0.009, 0.25, 0.002);
    for (const side of [-1, 1]) {
      box(book, color, 0, (pitch - 0.005) * side / 2, -0.14, w, 0.005, 0.272, 0.002);
    }
    box(book, color, 0, 0, -0.011, w, pitch, 0.022, 0.005);
    const label = new T.MeshBasicMaterial();
    panel(book, label, 0, 0, 0.0002, w - 0.004, pitch - 0.003);
    return { book, label, lift: 0, page: -1, offset: 0 };
  });
  let position = -1, highlighted = -1;
  let reader: { index: number; dialog: HTMLDialogElement; returned?: () => void } | null = null;
  let progress = 0;
  function showPage(next: number) {
    if (position === next) return false;
    position = next;
    highlighted = -1;
    for (let page = Math.floor(position); page < Math.floor(position) + rowCount; page++) {
      const entries = rolesOnShelf(page);
      for (let i = 0; i < booksPerShelf; i++) {
        const volume = volumes[(page % rowCount) * booksPerShelf + i];
        const { book, label } = volume;
        const job = entries[i];
        book.visible = !!job && Math.abs(position - page) < 1;
        volume.offset = (position - page - 0.5) * height + (entries.length - i - 0.5) * pitch;
        if (!book.visible || volume.page === page) continue;
        volume.page = page;
        book.name = job.company;
        label.map?.dispose();
        label.map = spine(job, i, page * booksPerShelf + i);
        label.needsUpdate = true;
      }
    }
    return true;
  }
  showPage(0);
  return {
    plane, width, height, showPage,
    focusBook(index: number, dialog: HTMLDialogElement, returned?: () => void) {
      const changed = showPage(Math.floor(index / booksPerShelf));
      reader = { index, dialog, returned };
      highlighted = index;
      return changed;
    },
    zoomBook(camera: T.OrthographicCamera, dt: number, w: number, h: number, reduced: boolean) {
      if (!reader) return false;
      const { index, dialog, returned } = reader;
      const step = returned ? -dt / 760 : dt / 900;
      progress = reduced ? (returned ? 0 : 1) : T.MathUtils.clamp(progress + step, 0, 1);
      const t = T.MathUtils.smoothstep(progress, 0, 1);
      const volume = volumes[index % volumes.length];
      const x = volume.book.position.x, y = volume.offset;
      // The camera already faces the shelf. Track the chosen spine as it
      // moves to the centre, using the same projection for the open pages.
      const zoom = 1 + 1.35 * t;
      const pan = 1 - (1 - t) / zoom;
      const pixels = h * camera.zoom / (camera.top - camera.bottom);
      camera.translateX(x * pan);
      camera.translateY(y * pan);
      camera.zoom *= zoom;
      const startWidth = pixels * width * bindings[index % booksPerShelf].width;
      const scaleX = T.MathUtils.lerp(startWidth / w, 1, t);
      const scaleY = T.MathUtils.lerp(pixels * pitch / h, 1, t);
      const shift = pixels * (1 - t);
      const style = dialog.style;
      style.setProperty("--book-transform", t === 1 ? "none" :
        `translate3d(${x * shift}px, ${-y * shift}px, 0) scale(${scaleX}, ${scaleY})`);
      style.setProperty("--book-opacity", String(T.MathUtils.smoothstep(progress, 0.08, 0.32)));
      style.setProperty("--book-turn", `${-180 * T.MathUtils.smoothstep(progress, 0.22, 0.96)}deg`);
      style.setProperty("--book-ink", String(T.MathUtils.smoothstep(progress, 0.48, 0.92)));
      if (returned && progress === 0) {
        reader = null;
        highlighted = -1;
        returned();
      }
      return progress > 0 && progress < 1;
    },
    clipRows(renderer: T.WebGLRenderer) {
      if (rowCount === 1) return;
      // Clip the moving books at the wooden rails, including their shadows.
      renderer.localClippingEnabled = true;
      const y = plane.getWorldPosition(new T.Vector3()).y;
      const bounds = [new T.Plane(new T.Vector3(0, 1, 0), height / 2 - y),
        new T.Plane(new T.Vector3(0, -1, 0), height / 2 + y)];
      plane.traverse(part => {
        if (part instanceof T.Mesh) {
          part.material.clippingPlanes = bounds;
          part.material.clipShadows = true;
        }
      });
    },
    highlight(index: number) { highlighted = index; },
    nightMode(dark: boolean) {
      backing.color.set(dark ? "#896c8d" : "#ffffff");
      tint.set(dark ? "#dbd9ff" : "#ffffff");
    },
    update(dt: number, reduced: boolean) {
      let moving = false;
      volumes.forEach((volume, i) => {
        const { book, label } = volume;
        const goal = highlighted >= 0 && volume.page * booksPerShelf + i % booksPerShelf === highlighted ? 1 : 0;
        const lift = T.MathUtils.damp(volume.lift, goal, 17, dt / 1000);
        volume.lift = reduced || Math.abs(lift - goal) < 0.002 ? goal : lift;
        book.position.y = volume.offset;
        book.position.z = volume.lift * 0.074;
        // An orthographic view hides depth, so show a slight tilt and brighten the foil.
        book.rotation.x = -volume.lift * 0.048;
        book.scale.x = 1 + volume.lift * 0.016;
        label.color.copy(tint).multiplyScalar(1 + 0.45 * volume.lift);
        moving ||= volume.lift !== goal;
      });
      return moving;
    },
  };
}
