import * as T from "three";
import { roomOrbit } from "./orbit";
import { roomPicking } from "./picking";
import { hoverOutline } from "./outline";
import { roomLighting } from "./lighting";
import type { Section } from "../components/section-dialog";
import { focusView } from "./focus";
import { sectionButtons } from "./section-button";
import { canvasMap, depth, height, panel, pi, width } from "./model";
import { buildRoom } from "./room";
import { cutaway } from "./cutaway";

// An orthographic depth buffer has a constant world distance per pixel. Sample
// neighbours in view space to soften the joins between furniture and walls.
function contactShading(renderer: T.WebGLRenderer) {
  const outline = hoverOutline(renderer);
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 4, depthTexture: new T.DepthTexture(1, 1), colorSpace: T.SRGBColorSpace,
  });
  const motion = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1), colorSpace: T.SRGBColorSpace,
  });
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const shader = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.ConstantAlphaFactor, blendDst: T.OneMinusConstantAlphaFactor,
    uniforms: {
      ...outline.uniforms,
      colorMap: { value: target.texture },
      depthMap: { value: target.depthTexture },
      resolution: { value: new T.Vector2() },
      pixel: { value: 0 },
      range: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D colorMap, depthMap;
      uniform sampler2D silhouette;
      uniform float outlineStrength;
      uniform vec2 cssPixel;
      uniform vec2 resolution;
      uniform float pixel, range;
      float z(vec2 delta) { return texture2D(depthMap, vUv + delta / resolution).r; }
      float slope(vec2 dir, float center) {
        float a = z(-dir) - center, b = center - z(dir);
        return (abs(a) < abs(b) ? a : b) * range / pixel;
      }
      void main() {
        vec4 color = texture2D(colorMap, vUv);
        float d = z(vec2(0.));
        if (d < 0.9999) {
          vec3 n = normalize(vec3(-slope(vec2(1.,0.),d),-slope(vec2(0.,1.),d),1.));
          float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(0.06711,0.00583))));
          float ao = 0.;
          for (int i=0; i<36; i++) {
            float t = (float(i) + 0.5) / 36.;
            float a = float(i) * 2.399963 + 6.283 * noise;
            vec2 offset = round((1.5 + 0.315 * t*t / pixel) * vec2(cos(a), sin(a)));
            vec3 v = vec3(offset * pixel, (d - z(offset)) * range);
            float l = length(v);
            ao += max(dot(v,n)/l - 0.065, 0.) * max(1. - l*2.8, 0.);
          }
          color.rgb *= exp(-vec3(2.3, 2.92, 3.34) * ao / 36.);
        }
        if (outlineStrength > 0.) {
          float inside = texture2D(silhouette, vUv).r;
          float edge = 0., glow = 0.;
          for (int i = 0; i < 8; i++) {
            float a = float(i) * 0.785398;
            vec2 stepUV = vec2(cos(a), sin(a)) * cssPixel;
            edge = max(edge, texture2D(silhouette, vUv + 1.65 * stepUV).r);
            glow += texture2D(silhouette, vUv + 3.4 * stepUV).r;
            glow += 0.5 * texture2D(silhouette, vUv + 6.2 * stepUV).r;
          }
          float strength = outlineStrength * (1. - inside);
          color.rgb += vec3(1., 0.53, 0.18) * glow * strength * 0.038;
          color.rgb = mix(color.rgb, vec3(1., 0.86, 0.56), edge * strength * 0.88);
        }
        // Work in straight alpha for the transfer to sRGB. In particular the
        // translucent shadow around the plinth should stay dark at its edges.
        gl_FragColor = vec4(color.rgb / max(color.a, 0.001), color.a);
        #include <colorspace_fragment>
        gl_FragColor.rgb *= color.a;
      }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shader);
  return {
    highlight: outline.update,
    draw(scene: T.Scene, view: T.OrthographicCamera, moving: boolean, opacity = 1) {
      const size = renderer.getDrawingBufferSize(shader.uniforms.resolution.value);
      const buffer = moving ? motion : target;
      if (moving) size.multiplyScalar(Math.min(1, 1080 / Math.max(size.x, size.y))).round();
      buffer.setSize(size.x, size.y);
      shader.uniforms.colorMap.value = buffer.texture;
      shader.uniforms.depthMap.value = buffer.depthTexture;
      shader.uniforms.pixel.value = (view.top - view.bottom) / view.zoom / size.y;
      shader.uniforms.range.value = view.far - view.near;
      renderer.setRenderTarget(buffer);
      renderer.render(scene, view);
      outline.draw(scene, view, buffer);
      // Composite the complete wall (including its shadows and furnishings)
      // over the shared view without exposing internal geometry.
      renderer.setRenderTarget(null);
      renderer.autoClear = opacity === 1;
      shader.blendAlpha = opacity;
      renderer.render(quad, camera);
      renderer.autoClear = true;
    },
    dispose() {
      outline.dispose();
      motion.dispose();
      target.dispose();
      quad.geometry.dispose();
      shader.dispose();
    },
  };
}

function groundShadow(scene: T.Scene) {
  const map = canvasMap(512, 512, c => {
    c.fillStyle = "#32180e";
    c.shadowColor = "#361908";
    for (const radius of [51, 17]) {
      c.shadowBlur = radius;
      c.beginPath();
      c.roundRect(83, 83, 346, 346, 12);
      c.fill();
    }
  });
  function shadow(x: number, y: number, z: number, w: number, d: number, opacity: number) {
    const surface = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity });
    const plane = panel(scene, surface, x, y, z, w * 1.48, d * 1.48);
    plane.rotation.x = -pi / 2;
    return plane;
  }
  shadow(-0.045, -0.296, -0.029, width + 0.16, depth + 0.16, 0.51);
  const bed = shadow(1.34, 0.003, -0.57, 1.46, 2.152, 0.45);
  const desk = shadow(-0.66, 0.003, -1.42, 2.074, 0.79, 0.44);
  const bookcase = shadow(-1.884, 0.003, 0.51, 0.51, 1.84, 0.4);
  const seat = shadow(-0.735, 0.019, -0.526, 0.493, 0.506, 0.25);
  return { bed, seat, desk, bookcase };
}

export function mountRoom(canvas: HTMLCanvasElement, labels: HTMLElement, onReady: () => void,
  onSelect: (name: Section) => void, onNightChange: (dark: boolean) => void,
  onFeedingChange: (feeding: boolean) => void) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const shading = contactShading(renderer);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 32);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const orbit = roomOrbit(canvas, camera, requestDraw, reducedMotion);

  const room = buildRoom(scene);
  scene.updateMatrixWorld();
  const picking = roomPicking(canvas, labels, scene, camera, {
    Projects: room.screen.monitor,
    Experience: room.bookshelf,
    "About Me": room.mirror,
    Contact: room.printOutput.printer,
    Hobbies: room.fishTank.tank,
  }, onSelect, requestDraw);
  room.shelf.clipRows(renderer);
  const floorShadows = groundShadow(scene);
  const views = {
    Projects: focusView(camera, orbit.target, room.screen, reducedMotion, "cover"),
    Experience: focusView(camera, orbit.target, room.shelf, reducedMotion, 0.62),
    "About Me": focusView(camera, orbit.target, { plane: room.mirror, width: 1, height: 1 }, reducedMotion, "cover-circle"),
    Contact: focusView(camera, orbit.target, room.printOutput, reducedMotion, 0.91, 0.87),
    Hobbies: focusView(camera, orbit.target, room.fishTank, reducedMotion, 0.84, 0.92),
  };
  let section: keyof typeof views = "Projects";
  const fill = new T.HemisphereLight();
  const sun = new T.DirectionalLight();
  sun.position.set(5.2, 7, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3.85, right: 3.85, top: 4.2, bottom: -3.5, near: 0.1, far: 16 });
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00035;
  sun.shadow.radius = 9;
  const rim = new T.DirectionalLight();
  rim.position.set(-1, 3, -4);
  const bounce = new T.PointLight("#ff9443", 0, 3.7);
  bounce.position.set(-1.047, 1.74, -0.947);
  scene.add(fill, sun, rim, bounce);

  function nightMode(dark: boolean) {
    fill.color.set(dark ? "#8b9fea" : "#f7fbff");
    fill.groundColor.set(dark ? "#a37ea3" : "#e7ebe6");
    fill.intensity = dark ? 0.81 : 1.51;
    sun.color.set(dark ? "#8dadff" : "#fffef9");
    sun.intensity = dark ? 0.57 : 1.98;
    rim.color.set(dark ? "#b598ff" : "#ecf6ff");
    rim.intensity = dark ? 0.46 : 0.38;
    bounce.intensity = dark ? 1.04 : 0;
    room.nightMode(dark);
  }

  const walls = cutaway(room);
  const buttons = sectionButtons(scene, labels, requestDraw);
  let frame = 0;
  let last = 0;
  let entrance = 0;
  let ready = false;
  let feedStart: number | null = null;
  let feedPending = false;
  function feedFish() {
    if (section !== "Hobbies" || feedPending || feedStart !== null) return;
    feedPending = true;
    onFeedingChange(true);
    requestDraw();
  }
  const diagonal = Math.hypot(width + 0.33, depth + 0.33);
  // Keep a shadow map for each side of the current dissolve.
  const shadows = [sun.shadow, sun.shadow.clone()];
  const masks = [-1, -1];
  function renderSide(mask: number, layer: number, moving: boolean, opacity = 1, clear = false) {
    walls.show(mask);
    room.seat.visible = floorShadows.seat.visible = !clear;
    room.bed.visible = floorShadows.bed.visible = !clear || !["Experience", "Contact", "Hobbies"].includes(section);
    const facingMirror = clear && section === "About Me";
    room.desk.visible = floorShadows.desk.visible = !facingMirror;
    room.bookcase.visible = floorShadows.bookcase.visible = !facingMirror;
    room.dresserItems.visible = !facingMirror;
    const shadowMask = mask | (clear ? 16 : 0) | (room.bed.visible ? 0 : 32) | (facingMirror ? 64 : 0);
    sun.shadow = shadows[layer];
    renderer.shadowMap.needsUpdate = masks[layer] !== shadowMask;
    masks[layer] = shadowMask;
    shading.draw(scene, camera, moving, opacity);
  }
  function draw(now: number) {
    frame = 0;
    const dt = Math.min(38, Math.max(1, now - last));
    last = now;
    const { tilt, yaw, moving: rotating } = orbit.update(dt);
    // Keep the floor and wall tops in frame when tilting towards a plan view.
    const vertical = Math.sin(tilt) * (height + 0.32) + Math.cos(tilt) * diagonal;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = w / h;
    const span = Math.max(6.94, vertical * 1.128, diagonal * 1.18 / ratio);
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.right = span / 2 * ratio;
    camera.left = -camera.right;
    const focus = views[section];
    const progress = focus.update(dt, w, h);
    const zoomingBook = section === "Experience" && room.shelf.zoomBook(camera, dt, w, h, reducedMotion.matches);
    const moving = rotating || zoomingBook || (progress > 0 && progress < 1);
    picking.setMoving(moving);
    const glowing = shading.highlight(picking.hovered, dt, reducedMotion.matches || moving);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const { index, rise } = walls.at(yaw);
    // Any visible object can be opened from either side. For a rear view,
    // dissolve to the closest corner facing it before clearing the foreground.
    const delta = focus.facing - yaw;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const fromBehind = Math.abs(turn) > pi / 2;
    const wallAngle = yaw + (turn - Math.sign(turn) * pi / 4) * T.MathUtils.smoothstep(progress, 0.12, 0.6);
    const { shared, pair, opacity } = walls.at(wallAngle);
    entrance = reducedMotion.matches ? 1 : Math.min(1, entrance + (ready ? dt / 490 : 0));
    const keyHeight = rise * T.MathUtils.smoothstep(entrance, 0, 1) * (1 - T.MathUtils.smoothstep(progress, 0, 0.2));
    const animating = buttons.update(camera, index, keyHeight, dt);
    focus.project(w, h);
    const lifting = room.shelf.update(dt, reducedMotion.matches);
    if (feedPending && progress === 1) {
      feedPending = false;
      feedStart = now;
    }
    if (feedStart !== null) {
      const swimming = room.fishTank.swim((now - feedStart) / 1000, reducedMotion.matches);
      if (!swimming) {
        feedStart = null;
        onFeedingChange(false);
      }
    }
    // Fade the furniture and its shadows before it blocks the subject.
    const clear = fromBehind ? T.MathUtils.smoothstep(progress, 0.6, 0.79) : T.MathUtils.smoothstep(progress, 0.32, 0.55);
    if (clear > 0 && opacity === 1) {
      renderSide(pair, 0, moving, 1, true);
      if (clear < 1) renderSide(pair, 1, moving, 1 - clear);
    } else {
      if (opacity < 1) renderSide(shared, 0, moving);
      if (opacity > 0) renderSide(pair, 1, moving, opacity);
    }
    if (moving || animating || lifting || glowing || entrance < 1 || feedStart !== null) requestDraw();
    if (!ready) {
      ready = true;
      onReady();
    }
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(Math.max(window.devicePixelRatio, 1.35), 2, 1920 / Math.max(w, h));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    requestDraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  let night: boolean | undefined;
  const lighting = roomLighting((time, dark) => {
    room.setClock(time);
    if (night !== dark) {
      night = dark;
      nightMode(dark);
      onNightChange(dark);
    }
    requestDraw();
  });
  resize();
  return {
    zoom: orbit.zoom,
    reset: orbit.reset,
    turn: orbit.turn,
    feedFish,
    setLighting: lighting.setMode,
    openView(name: keyof typeof views, dialog: HTMLDialogElement) {
      picking.cancel();
      section = name;
      orbit.setLocked(true);
      views[section].open(dialog);
      if (name === "Hobbies") feedFish();
      requestDraw();
    },
    closeView() {
      feedPending = false;
      views[section].close();
      room.shelf.highlight(-1);
      requestDraw();
    },
    highlightBook(index: number) {
      room.shelf.highlight(index);
      requestDraw();
    },
    focusBook(index: number, dialog: HTMLDialogElement, returned?: () => void) {
      if (room.shelf.focusBook(index, dialog, returned)) masks.fill(-1);
      requestDraw();
    },
    showShelf(page: number) {
      if (room.shelf.showPage(page) && Number.isInteger(page)) masks.fill(-1);
      requestDraw();
    },
    resumeOrbit() {
      if (section === "Hobbies") {
        feedStart = null;
        onFeedingChange(false);
        room.fishTank.swim(0, reducedMotion.matches);
        requestDraw();
      }
      orbit.setLocked(false);
      if (room.shelf.showPage(0)) masks.fill(-1);
      requestDraw();
    },
    dispose() {
      observer.disconnect();
      lighting.dispose();
      picking.dispose();
      orbit.dispose();
      buttons.dispose();
      cancelAnimationFrame(frame);
      room.window.dispose();
      scene.traverse(object => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose();
          object.material.map?.dispose();
          object.material.dispose();
        }
      });
      shadows.forEach(shadow => shadow.dispose());
      shading.dispose();
      renderer.dispose();
    },
  };
}
