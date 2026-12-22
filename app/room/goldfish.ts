import * as T from "three";
import { group, oval, paint, pi, ring, type XYZ } from "./model";

// Each loop passes through the food at waypoint 2, then turns in depth
// and returns to the same spot and heading as in the wide view.
const routes: XYZ[][] = [
  [[-0.108, 0.401, 0.068], [0.02, 0.427, 0.068], [0.152, 0.461, 0.068],
    [0.264, 0.473, 0.068], [0.282, 0.389, -0.045], [0.11, 0.37, -0.09],
    [-0.09, 0.47, -0.064], [-0.218, 0.427, 0.068]],
  [[0.16, 0.278, 0.09], [0.102, 0.315, 0.09], [0.023, 0.373, 0.09],
    [-0.07, 0.415, 0.09], [-0.124, 0.34, -0.014], [0.025, 0.23, -0.045],
    [0.199, 0.217, 0.012], [0.26, 0.315, 0.09]],
  [[-0.26, 0.199, 0.123], [-0.227, 0.23, 0.123], [-0.199, 0.299, 0.123],
    [-0.17, 0.372, 0.123], [-0.098, 0.31, 0.139], [-0.057, 0.212, 0.105],
    [-0.195, 0.202, -0.011], [-0.313, 0.23, 0.123]],
];

function goldfish(tank: T.Group, i: number) {
  const fish = group(tank, "Goldfish");
  const body = paint(["#ff7926", "#fff2c7", "#ffb32f"][i], { emissive: ["#cd520c", "#b89e6d", "#d38818"][i] });
  const fin = paint(["#ffab22", "#ff6723", "#fa6020"][i], { emissive: i ? "#b93a0a" : "#c8810e" });
  const cream = paint("#fff6dd", { emissive: "#aa9b79" });
  const tail = group(fish, "Tail", -0.061);
  oval(fish, body, 0, 0, 0, 0.08, 0.048, 0.032);
  oval(fish, i === 1 ? fin : cream, 0.029, i === 1 ? 0.023 : -0.024, 0, 0.047, 0.023, 0.027);
  oval(fish, fin, -0.011, 0.043, 0, 0.034, 0.012, 0.009).rotation.z = -0.29;
  for (const side of [-1, 1]) {
    oval(tail, fin, -0.033, side * 0.019, 0, 0.045, 0.018, 0.011).rotation.z = -side * 0.62;
    oval(fish, fin, -0.012, -0.013, 0.032 * side, 0.025, 0.011, 0.006).rotation.z = 0.45;
    oval(fish, cream, 0.047, 0.008, 0.025 * side, 0.014);
    oval(fish, "#17172b", 0.05, 0.009, 0.032 * side, 0.011);
    oval(fish, cream, 0.053, 0.013, 0.042 * side, 0.0032);
  }
  const size = [1, 0.91, 0.77][i];
  fish.scale.setScalar(size);
  const loop = new T.CatmullRomCurve3(routes[i].map(p => new T.Vector3(...p)), true);
  const tangent = new T.Vector3();
  const bite = 2 / routes[i].length;
  const mouth = loop.getPoint(bite).addScaledVector(loop.getTangent(bite), size * 0.08);
  const food = group(tank, "Fish food");
  const flake = paint("#ba5223", { emissive: "#812005" });
  oval(food, flake, 0, 0, 0, 0.009, 0.008, 0.008);
  oval(food, fin, 0.013, 0.012, 0, 0.006);
  oval(food, flake, -0.012, 0.025, 0, 0.005);
  const ripple = ring(tank, new T.MeshBasicMaterial({ color: "#defffd", transparent: true, depthWrite: false }),
    mouth.x, 0.601, mouth.z, 0.047, 0.003);
  ripple.rotation.x = -pi / 2 + 0.15;
  ripple.castShadow = false;
  for (const part of [fish, food]) part.traverse(child => { child.castShadow = false; });

  return (elapsed: number, reduced: boolean) => {
    const time = elapsed - i * 0.34;
    const duration = (reduced ? 3 : 5.6) + i * 0.35;
    const t = T.MathUtils.clamp(time / duration, 0, 1);
    // Ease into and out of the loop without slowing at the bite.
    const phase = t - 0.5 * Math.sin(t * 2 * pi) / (2 * pi);
    const travel = reduced ? bite * Math.sin(pi * t) ** 2 : phase;
    loop.getPoint(travel, fish.position);
    loop.getTangent(travel, tangent);
    fish.rotation.set(0, Math.atan2(-tangent.z, tangent.x), Math.asin(tangent.y), "YXZ");
    const kick = Math.sin(pi * t);
    tail.rotation.y = Math.sin(time * 13) * kick * (reduced ? 0.14 : 0.57);

    const drop = T.MathUtils.clamp(reduced ? 2 * t : phase / bite, 0, 1);
    food.visible = time > 0 && drop < 1;
    const sink = T.MathUtils.clamp((drop - 0.08) / 0.92, 0, 1);
    const drift = 0.017 * Math.sin(sink * 2 * pi);
    const y = drop < 0.08 ? 0.67 - 0.075 * (drop / 0.08) ** 2 : T.MathUtils.lerp(0.595, mouth.y, sink);
    food.position.set(mouth.x + drift, y, mouth.z);
    food.scale.setScalar(1 - T.MathUtils.smoothstep(drop, 0.89, 1));
    ripple.visible = drop > 0.08 && sink < 0.3;
    ripple.scale.setScalar(0.25 + sink * 3);
    ripple.material.opacity = 1 - T.MathUtils.smoothstep(sink, 0, 0.3);
    return t < 1;
  };
}

export function fishSchool(tank: T.Group) {
  const swim = routes.map((_, i) => goldfish(tank, i));
  const bubbles = Array.from({ length: 12 }, (_, i) => {
    const material = new T.MeshBasicMaterial({ color: "#cafffa", transparent: true, opacity: 0.72, depthWrite: false });
    const bubble = ring(tank, material, 0, 0, 0.134, 0.008 + (i % 3) * 0.004, 0.0016);
    bubble.castShadow = false;
    return bubble;
  });
  function update(seconds: number, reduced: boolean) {
    let moving = false;
    for (const animate of swim) if (animate(seconds, reduced)) moving = true;
    bubbles.forEach((bubble, i) => {
      const t = (i / bubbles.length + (reduced ? 0 : seconds / 4)) % 1;
      bubble.position.x = 0.29 + Math.sin(i * 4.5 + t * 6) * 0.039;
      bubble.position.y = 0.146 + t * 0.423;
      bubble.scale.setScalar(Math.min(1, t * 8, (1 - t) * 9));
    });
    return moving;
  }
  update(0, false);
  return update;
}
