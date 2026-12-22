import * as T from "three";
import { pi } from "./model";
import type { buildRoom } from "./room";

const quarter = pi / 2;

export function cutaway(room: ReturnType<typeof buildRoom>) {
  const walls = [room.side, room.deskWall, room.entry, room.dressing];
  return {
    show(mask: number) {
      walls.forEach((wall, i) => { wall.visible = !!(mask & (1 << i)); });
    },
    at(yaw: number) {
      const quadrant = T.MathUtils.euclideanModulo(yaw / quarter, 4);
      const index = Math.floor(quadrant);
      const local = quadrant - index;
      const left = 1 << ((index + 1) % 4);
      const right = 1 << ((index + 2) % 4);
      const distance = Math.min(local, 1 - local) * 90;

      // Dissolve to the one shared wall before passing edge-on. The incoming
      // wall then builds from zero. Reversing the drag retraces the exact fade.
      return {
        shared: local < 0.5 ? left : right,
        pair: left | right,
        opacity: T.MathUtils.smoothstep(distance, 0, 35),
        index,
        rise: T.MathUtils.smoothstep(distance, 7, 40),
      };
    },
  };
}
