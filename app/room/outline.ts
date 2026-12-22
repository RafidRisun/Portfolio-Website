import * as T from "three";

// Render just the hovered object's silhouette. Comparing it to the room's
// depth buffer keeps the glow off anything between the camera and the object.
export function hoverOutline(renderer: T.WebGLRenderer) {
  const layer = 1;
  const mask = new T.WebGLRenderTarget(1, 1, { format: T.RedFormat, depthBuffer: false });
  const material = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { depthMap: { value: null }, resolution: { value: new T.Vector2() } },
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D depthMap;
      uniform vec2 resolution;
      void main() {
        float depth = texture2D(depthMap, gl_FragCoord.xy / resolution).r;
        if (gl_FragCoord.z > depth + 0.00055) discard;
        gl_FragColor = vec4(1.);
      }`,
  });
  const uniforms = {
    silhouette: { value: mask.texture },
    outlineStrength: { value: 0 },
    cssPixel: { value: new T.Vector2() },
  };
  let selected: T.Group | null = null;
  let fade = 0;

  return {
    uniforms,
    update(target: T.Group | null, dt: number, immediate: boolean) {
      if (target && target !== selected) fade = 0;
      const goal = target ? 1 : 0;
      fade = immediate ? goal : T.MathUtils.clamp(fade + (target ? dt : -dt) / 145, 0, 1);
      const next = target ?? (fade > 0 ? selected : null);
      if (next !== selected) {
        selected?.traverse(part => part.layers.disable(layer));
        next?.traverse(part => part.layers.enable(layer));
        selected = next;
      }
      uniforms.outlineStrength.value = T.MathUtils.smoothstep(fade, 0, 1);
      return fade !== goal;
    },
    draw(scene: T.Scene, view: T.Camera, buffer: T.WebGLRenderTarget) {
      if (!selected) return;
      mask.setSize(buffer.width, buffer.height);
      material.uniforms.depthMap.value = buffer.depthTexture;
      material.uniforms.resolution.value.set(buffer.width, buffer.height);
      uniforms.cssPixel.value.set(1 / renderer.domElement.clientWidth, 1 / renderer.domElement.clientHeight);
      const layers = view.layers.mask;
      const original = scene.overrideMaterial;
      view.layers.set(layer);
      scene.overrideMaterial = material;
      renderer.setRenderTarget(mask);
      renderer.render(scene, view);
      scene.overrideMaterial = original;
      view.layers.mask = layers;
    },
    dispose() {
      material.dispose();
      mask.dispose();
    },
  };
}
