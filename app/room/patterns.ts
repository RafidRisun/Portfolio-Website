import * as T from "three";
import { canvasMap, paint, pi } from "./model";

function ellipse(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
  fill: string, angle = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, 2 * pi);
  c.fill();
}

function path(c: CanvasRenderingContext2D, d: string, fill: string) {
  c.fillStyle = fill;
  c.fill(new Path2D(d));
}

export function poster(boxer: boolean) {
  const map = canvasMap(320, 600, c => {
    const dark = "#191827", paper = "#fff0ca", red = "#ee5136";
    c.fillStyle = boxer ? dark : paper;
    c.fillRect(0, 0, 320, 600);
    if (boxer) {
      ellipse(c, 160, 230, 149, 149, "#4d516d");
      path(c, "M58 421 L76 295 Q89 237 152 205 L150 148 L250 140 L219 238 Q288 246 308 421", "#af6146");
      path(c, "M121 107 Q150 58 242 106 L232 165 L207 214 L182 216 L151 191 Z", "#eeab77");
      path(c, "M112 132 Q100 42 180 44 Q268 38 247 125 L229 131 L222 104 L165 99 L150 137 Z M139 129 L191 139 L159 148 M228 134 L197 138 L218 145 M189 144 L187 173 L202 169 M165 185 L204 180 L186 195 M96 342 L164 279 L220 322 L232 417 L88 417", dark);
      for (const [x, y, a] of [[72, 235, -0.45], [255, 273, 0.3]]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        ellipse(c, 0, 0, 53, 70, "#af2c24");
        ellipse(c, -9, -16, 42, 49, red);
        ellipse(c, -21, -34, 21, 13, "#ff9861");
        c.fillStyle = paper;
        c.fillRect(-36, 55, 76, 30);
        c.restore();
      }
    } else {
      ellipse(c, 150, 191, 134, 134, "#ffba62");
      path(c, "M-5 425 L20 344 Q35 303 115 282 L159 212 L232 197 L239 270 Q309 286 328 348 L342 490 L-8 490Z", dark);
      path(c, "M97 115 Q109 65 193 80 Q268 96 234 193 L217 218 L193 261 Q168 300 125 265 L93 237 L85 199 L67 186 L92 160 Z", dark);
      path(c, "M99 139 L124 122 L173 121 L149 134 L195 129 L166 148 L191 168 L224 148 L213 193 L191 187 L170 218 L131 215 L95 205 L84 196 L107 184 L115 161 L100 175 L88 171 L111 153Z M102 218 Q141 237 173 219 Q145 257 119 242 Z M116 255 L153 258 L137 272 Z", paper);
      path(c, "M108 155 Q136 137 155 154 L128 151 L118 161 M120 166 L153 161 L137 169 M116 175 L118 190 L96 195 L120 199 L134 190 M117 212 L151 205 L176 211 L148 210", dark);
      path(c, "M97 119 Q125 64 210 97 L191 108 L168 96 L139 110 L129 103 M112 282 L149 337 L167 304 L206 277 L179 323 L157 366 Z", paper);
    }
    c.fillStyle = dark;
    c.fillRect(0, 419, 320, 181);
    c.textAlign = "center";
    c.fillStyle = boxer ? paper : red;
    c.font = "900 61px Arial";
    c.fillText(boxer ? "MUHAMMAD" : "NELSON", 160, 480, 280);
    c.font = "900 76px Arial";
    c.fillText(boxer ? "ALI" : "MANDELA", 160, 545, 284);
    c.font = "bold 16px Arial";
    c.fillStyle = boxer ? red : paper;
    c.fillText(boxer ? "THE KING OF THE RING" : "THE UNCONQUERABLE SOUL", 160, 578);
  });
  return paint("#ffffff", { map });
}

export function display(code = false) {
  const density = code ? 1 : 2;
  const map = canvasMap(640 * density, 360 * density, c => {
    c.scale(density, density);
    if (code) {
      c.fillStyle = "#1d1a32";
      c.fillRect(0, 0, 640, 360);
      c.fillStyle = "#37304e";
      c.fillRect(0, 0, 153, 359);
      c.fillRect(0, 0, 640, 23);
      const colors = ["#f689a9", "#75d6ff", "#fbba70", "#b3e2b3", "#fff1fa"];
      for (let i = 0; i < 15; i++) {
        c.fillStyle = "#afa9c8";
        c.fillRect(20 + 12 * (i % 3), 40 + i * 19, 44 + 25 * (i % 4), 5);
        let x = 197 + 20 * Math.abs(4 - (i % 8));
        for (let j = 0; j <= (i * 3) % 5; j++) {
          c.fillStyle = colors[(i + j) % colors.length];
          const w = 25 + 18 * ((i + 2 * j) % 3);
          c.fillRect(x, 40 + i * 20, w, 8);
          x += w + 9;
        }
      }
      return;
    }
    const sky = c.createLinearGradient(0, 0, 0, 320);
    sky.addColorStop(0, "#282253");
    sky.addColorStop(0.42, "#9251a3");
    sky.addColorStop(0.65, "#fc8297");
    sky.addColorStop(0.82, "#ffbf80");
    c.fillStyle = sky;
    c.fillRect(0, 0, 640, 360);
    for (let i = 1; i < 90; i++) {
      c.fillStyle = "#fff4ee";
      c.fillRect((i * 181) % 640, (i * i * 13) % 160, i % 5, i % 5);
    }
    ellipse(c, 366, 186, 62, 62, "#ffe5a3");
    path(c, "M0 108 L72 174 L140 151 L227 215 L261 196 L348 238 L423 218 L514 145 L591 194 L640 179 V360 H0", "#794481");
    path(c, "M0 159 L101 193 L170 255 L232 239 L296 270 L383 264 L452 229 L542 243 L640 128 V360 H0", "#422d6a");
    path(c, "M0 219 L190 301 L256 301 L370 335 L590 245 L640 188 V360 H0", "#221d49");
    for (let i = 0; i < 44; i++) {
      const x = (i * 53) % 640, y = 178 + 0.45 * Math.min(x, 640 - x) + (i * 17) % 84;
      path(c, `M${x} ${y} l-24 94 h48 Z`, "#201a40");
    }
  });
  return new T.MeshBasicMaterial({ map });
}

export function floral() {
  const map = canvasMap(256, 256, c => {
    c.fillStyle = "#fff2e2";
    c.fillRect(0, 0, 256, 256);
    for (const [x, y, a] of [[55, 63, 0.4], [180, 174, -0.7], [194, 40, 1], [50, 198, -2]]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      if (a >= 1 || a < -1) c.scale(0.48, 0.48);
      path(c, "M1 47 Q8 -2 -24 -32 Q13 -9 3 48", "#915745");
      ellipse(c, 14, 13, 6, 16, "#ab7659", 0.8);
      ellipse(c, -7, 24, 7, 15, "#788166", -0.8);
      ellipse(c, 6, -9, 6, 14, "#868461", 0.5);
      for (let j = 0; j < 5; j++) {
        ellipse(c, -19 + 11 * Math.sin(j * 1.26), -23 + 11 * Math.cos(j * 1.26), 9, 10, "#bf5151");
      }
      ellipse(c, -19, -23, 7, 7, "#efad6a");
      ellipse(c, 27, -6, 6, 7, "#dc726b");
      ellipse(c, -24, 13, 5, 5, "#ed9674");
      c.restore();
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(6, 9);
  return paint("#ffffff", { map });
}

export function rug() {
  const map = canvasMap(768, 896, c => {
    const colors = ["#b05338", "#e29060", "#f2bb85", "#a94731", "#ba543a"];
    [0, 12, 24, 30, 68, 76, 87].forEach((pad, i) => {
      c.fillStyle = colors[i % colors.length];
      c.fillRect(pad, pad, 768 - pad * 2, 896 - pad * 2);
    });
    function diamond(x: number, y: number, r: number, color: string) {
      c.fillStyle = color;
      c.save();
      c.translate(x, y);
      c.rotate(pi / 4);
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    for (let i = 0; i < 18; i++) {
      for (const s of [50, 718]) diamond(s, 52 + i * 46.5, 9, "#e7a56e");
      for (const s of [50, 846]) diamond(96 + i * 36, s, 7, "#f8bd89");
    }
    for (let i = -2; i <= 2; i++) {
      for (let j = -3; j <= 3; j++) {
        const x = 384 + i * 115, y = 448 + j * 104;
        diamond(x, y, 20, "#efac75");
        diamond(x, y, 12, "#b2553b");
      }
    }
    [174, 166, 139, 126, 91, 76, 52, 27].forEach((r, i) => {
      diamond(384, 448, r, colors[(i + 2) % 5]);
    });
    for (let y = 0; y < 896; y += 3) {
      c.fillStyle = "rgba(255,240,206,0.16)";
      c.fillRect(0, y, 768, 1);
    }
  });
  return paint("#ffffff", { map });
}

export function sky(night: boolean) {
  const map = canvasMap(512, 512, c => {
    const sky = c.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, night ? "#182855" : "#8edafc");
    sky.addColorStop(0.75, night ? "#806199" : "#fff5c6");
    c.fillStyle = sky;
    c.fillRect(0, 0, 512, 512);
    if (night) {
      for (let i = 0; i < 50; i++) ellipse(c, (i * 179) % 512, (i * 13) % 312, 2, 2, "#fff9fe");
      ellipse(c, 312, 79, 34, 34, "#fff1bd");
    } else {
      for (let i = 0; i < 12; i++) ellipse(c, (i * 54) % 512, 105 + Math.sin(i) * 11, 51, 17, "#fffbeb");
    }
    for (let i = 0; i < 20; i++) {
      c.fillStyle = night ? "#313359" : "#f6d9b1";
      c.fillRect(i * 28, 213 + (i * 113) % 126, 29, 320);
      ellipse(c, i * 32, 396 + Math.sin(i * 2) * 46, 70, 88, night ? "#192846" : "#b9ce83");
    }
  });
  return map;
}
