// The letter field: thousands of points that write a name in one script, then fly
// letter by letter to the same name in the other script. Plain WebGL, no library.
{
  const AR = {
    "ا": "a", "أ": "ao", "إ": "ie", "آ": "a", "ب": "bp", "ت": "t", "ث": "t", "ج": "gj", "ح": "h", "خ": "k", "د": "d",
    "ذ": "zd", "ر": "r", "ز": "z", "س": "sc", "ش": "s", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "ao", "غ": "g",
    "ف": "fvp", "ق": "qkg", "ك": "kc", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "wou", "ي": "yie", "ى": "aiy",
    "ة": "aht", "ء": "a", "ئ": "eiy", "ؤ": "ou", "پ": "p", "ڤ": "v", "چ": "j",
  };
  const TO_LATIN = {
    "ا": "A", "أ": "A", "إ": "I", "آ": "A", "ب": "B", "ت": "T", "ث": "TH", "ج": "G", "ح": "H", "خ": "KH", "د": "D",
    "ذ": "Z", "ر": "R", "ز": "Z", "س": "S", "ش": "SH", "ص": "S", "ض": "D", "ط": "T", "ظ": "Z", "ع": "A", "غ": "GH",
    "ف": "F", "ق": "Q", "ك": "K", "ل": "L", "م": "M", "ن": "N", "ه": "H", "ى": "A", "ة": "A", "ء": "", "ئ": "E",
    "ؤ": "O", "پ": "P", "ڤ": "V", "چ": "J",
  };
  const TO_ARABIC = [
    ["sh", "ش"], ["ch", "تش"], ["th", "ث"], ["kh", "خ"], ["gh", "غ"], ["ph", "ف"], ["oo", "و"], ["ou", "و"], ["ee", "ي"],
    ["ck", "ك"], ["a", "ا"], ["b", "ب"], ["c", "ك"], ["d", "د"], ["e", ""], ["f", "ف"], ["g", "ج"], ["h", "ه"], ["i", "ي"],
    ["j", "ج"], ["k", "ك"], ["l", "ل"], ["m", "م"], ["n", "ن"], ["o", "و"], ["p", "ب"], ["q", "ق"], ["r", "ر"], ["s", "س"],
    ["t", "ت"], ["u", "و"], ["v", "ف"], ["w", "و"], ["x", "كس"], ["y", "ي"], ["z", "ز"],
  ];
  const KNOWN = {
    "محمد": "MOHAMED", "أحمد": "AHMED", "احمد": "AHMED", "محمود": "MAHMOUD", "مصطفى": "MOSTAFA", "علي": "ALI", "على": "ALI",
    "عمر": "OMAR", "عمرو": "AMR", "سارة": "SARA", "ساره": "SARA", "فاطمة": "FATMA", "فاطمه": "FATMA", "يوسف": "YOUSSEF",
    "نور": "NOUR", "مريم": "MARIAM", "خالد": "KHALED", "حسن": "HASSAN", "حسين": "HUSSEIN", "إبراهيم": "IBRAHIM",
    "ابراهيم": "IBRAHIM", "مهدي": "MAHDI", "مهدى": "MAHDI", "كريم": "KARIM", "طارق": "TAREK", "هدى": "HODA", "منى": "MONA",
    "ياسمين": "YASMIN", "سلمى": "SALMA", "عبدالله": "ABDULLAH", "زياد": "ZIAD",
  };
  const isArabic = s => /[\u0600-\u06ff]/.test(s);

  // A rough spelling in the other script, for the visitor's own name.
  const rewrite = name => name.split(" ").map(word).join(" ");
  function word(name) {
    if (KNOWN[name]) return KNOWN[name];
    if (isArabic(name)) {
      let out = "";
      const s = [...name];
      s.forEach((c, i) => {
        const before = s[i - 1], after = s[i + 1];
        const vowel = x => !x || x === " " || "اأإآويىةع".includes(x);
        if (c === " ") out += " ";
        else if (c === "و") out += !before || before === " " ? "W" : vowel(after) && after && after !== " " ? "W" : "O";
        else if (c === "ي") out += !before || before === " " || (after && "اأو".includes(after)) ? "Y" : "I";
        else {
          out += TO_LATIN[c] ?? "";
          if (!vowel(c) && after && !vowel(after) && before === undefined) out += "A";
        }
      });
      return out;
    }
    const low = name.toLowerCase();
    let out = "";
    for (let i = 0; i < low.length;) {
      const start = i === 0 || low[i - 1] === " ";
      if (low[i] === " ") { out += " "; i++; continue; }
      if (low[i] === "e") { out += start ? "إ" : ""; i++; continue; }
      if (low[i] === low[i + 1] && !"aeou".includes(low[i])) { i++; continue; }
      const hit = TO_ARABIC.find(([k]) => low.startsWith(k, i));
      if (hit) { out += hit[1]; i += hit[0].length; } else i++;
    }
    const known = Object.entries(KNOWN).find(([, v]) => v === name.toUpperCase());
    return known ? known[0] : out;
  }

  // Which letters belong together: groups of [Arabic positions, Latin positions], by edit alignment.
  function align(arabic, latin) {
    const a = [...arabic], l = [...latin.toLowerCase()], n = a.length, m = l.length;
    const D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
    for (let i = 1; i <= n; i++) D[i][0] = i * .7;
    for (let j = 1; j <= m; j++) D[0][j] = j * .6;
    const cost = (i, j) => a[i] === l[j] ? 0 : (AR[a[i]] || "").includes(l[j]) ? 0 : 1.4;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j - 1] + cost(i - 1, j - 1), D[i - 1][j] + .7, D[i][j - 1] + .6);
    const pairs = [];
    for (let i = n, j = m; i || j;) {
      if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(i - 1, j - 1)) < 1e-4) pairs.unshift([--i, --j]);
      else if (j && Math.abs(D[i][j] - D[i][j - 1] - .6) < 1e-4) pairs.unshift([null, --j]);
      else pairs.unshift([--i, null]);
    }
    const groups = [];
    for (const [i, j] of pairs) {
      const last = groups[groups.length - 1];
      if (i !== null && j !== null) groups.push({ ar: [i], la: [j] });
      else if (last) { if (i !== null) last.ar.push(i); else last.la.push(j); }
      else groups.push({ ar: i !== null ? [i] : [], la: j !== null ? [j] : [] });
    }
    if (groups.length > 1 && (!groups[0].ar.length || !groups[0].la.length)) {
      const first = groups.shift();
      groups[0].ar.unshift(...first.ar); groups[0].la.unshift(...first.la);
    }
    return groups;
  }

  const VERT = `
attribute vec2 a; attribute vec2 b; attribute vec4 r; attribute vec3 c0; attribute vec3 c1;
uniform vec2 res; uniform float t; uniform float time; uniform float dpr; uniform float scat; uniform vec2 tilt; uniform vec3 mouse; uniform float grain;
varying vec3 col; varying float al;
float ease(float x){ return x < .5 ? 4.*x*x*x : 1. - pow(-2.*x + 2., 3.) / 2.; }
void main(){
  float p = ease(clamp(t*1.7 - r.x*.7, 0., 1.));
  float s = sin(p*3.14159);
  vec2 d = b - a;
  vec2 q = mix(a, b, p) + vec2(-d.y, d.x)*s*(r.y - .5)*.42;
  q += vec2(sin(time*.9 + r.z*40.), cos(time*.8 + r.w*40.))*(.8 + s*12.);
  q += tilt*(r.w - .35)*46.;
  float sweep = fract(time*.09)*(res.x + res.y*1.6) - res.y*.4;
  float lit = smoothstep(120., 0., abs(q.x + q.y*.45 - sweep));
  q.y -= lit*5.*r.z;
  q += vec2(r.z - .5, r.w - .3)*scat*vec2(res.x*1.1, res.y*1.2);
  vec2 m = q - mouse.xy; float l = max(length(m), 1.);
  q += m/l*mouse.z*smoothstep(150., 0., l)*60.;
  gl_Position = vec4(q/res*vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  float big = pow(r.y, 3.);
  gl_PointSize = dpr*grain*(mix(1.7, 4.4, big) + lit*1.1)*(1. + s*.6);
  col = mix(c0, c1, p)*(1. + lit*.45);
  al = (1. - scat*.8)*mix(.78, 1., r.w);
}`;
  const FRAG = `
precision mediump float; varying vec3 col; varying float al;
void main(){ float d = length(gl_PointCoord - .5)*2.; float k = smoothstep(1., .55, d)*al; if (k < .01) discard; gl_FragColor = vec4(min(col, 1.)*k, k); }`;
  // Marker gold, leaf teal, coral, white, sky; then two quiet ones for the falcon's body and the dust.
  const HUES = [[1, .82, .36], [.27, .9, .82], [1, .6, .5], [.97, 1, 1], [.55, .76, 1], [.36, .56, .66], [.16, .3, .36]];

  class LetterField {
    constructor(canvas, area, { dust = 0, many = 26000, few = 9000 } = {}) {
      this.canvas = canvas; this.area = area;
      this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
      // Without WebGL the same points are drawn on an ordinary canvas, with fewer of them.
      this.flat = gl ? null : canvas.getContext("2d");
      this.ok = !!(gl || this.flat);
      if (!this.ok) return;
      this.gl = gl;
      this.count = gl ? (innerWidth < 700 ? few : many) : (innerWidth < 700 ? 4500 : 9000);
      this.dust = dust; this.tilt = [0, 0]; this.lean = [0, 0]; this.grain = 1; this.hold = null;
      const n = this.count;
      this.a = new Float32Array(n * 2); this.b = new Float32Array(n * 2);
      this.c0 = new Float32Array(n * 3).fill(1); this.c1 = new Float32Array(n * 3).fill(1);
      for (let i = 0; i < n * 3; i++) this.c0[i] = this.c1[i] = HUES[6][i % 3];
      const r = new Float32Array(n * 4).map(Math.random);
      this.r = r;
      if (gl && !this.program(gl)) { this.ok = false; return; }
      this.t = 1; this.scat = 0; this.mouse = [0, 0, 0];
      this.probe = document.createElement("span");
      this.probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:0;top:0;line-height:1;pointer-events:none";
      this.probe.setAttribute("aria-hidden", "true");
      canvas.parentNode.append(this.probe);
      this.pad = document.createElement("canvas");
      this.resize();
      for (let i = 0; i < n; i++) { this.b[i * 2] = Math.random() * this.w; this.b[i * 2 + 1] = this.box.y + Math.random() * this.box.h; }
      this.a.set(this.b);
      this.send("a", "b");
      canvas.parentNode.addEventListener("pointermove", e => {
        const k = canvas.getBoundingClientRect();
        this.mouse = [e.clientX - k.left, e.clientY - k.top, e.pointerType === "touch" ? .7 : 1];
        this.lean = [(e.clientX - k.left) / k.width - .5, (e.clientY - k.top) / k.height - .5];
      });
      canvas.parentNode.addEventListener("pointerleave", () => { this.mouse[2] = 0; this.lean = [0, 0]; });
      let seen = false;
      const watch = new IntersectionObserver(([e]) => {
        const was = seen; seen = e.isIntersecting;
        if (seen && !was) { this.last = performance.now(); this.loop(); }
      });
      watch.observe(canvas);
      this.visible = () => seen && !document.hidden;
      document.addEventListener("visibilitychange", () => { if (this.visible()) { this.last = performance.now(); this.loop(); } });
      this.clock = 0; this.last = performance.now(); this.running = false;
    }

    program(gl) {
      const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      this.u = {};
      for (const k of ["res", "t", "time", "dpr", "scat", "tilt", "mouse", "grain"]) this.u[k] = gl.getUniformLocation(prog, k);
      this.buf = {};
      for (const [k, size] of [["a", 2], ["b", 2], ["r", 4], ["c0", 3], ["c1", 3]]) {
        const loc = gl.getAttribLocation(prog, k), id = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, id); gl.bufferData(gl.ARRAY_BUFFER, this[k], gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        this.buf[k] = id;
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }

    send(...keys) {
      const gl = this.gl;
      if (!gl) return;
      for (const k of keys) { gl.bindBuffer(gl.ARRAY_BUFFER, this.buf[k]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this[k]); }
    }

    resize() {
      const k = this.canvas.getBoundingClientRect();
      this.w = k.width; this.h = k.height;
      this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
      const z = this.area.getBoundingClientRect();
      this.box = { x: z.left - k.left, y: z.top - k.top, w: z.width, h: z.height };
      this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    // Points that fill each letter of a word, one list per letter.
    letters(text) {
      const rtl = isArabic(text), p = this.probe, box = this.box;
      p.style.font = "700 100px Display, sans-serif"; p.dir = rtl ? "rtl" : "ltr"; p.textContent = text;
      const wide = p.getBoundingClientRect().width || 1;
      const size = Math.min(box.w * .97 / wide * 100, box.h * (rtl ? .66 : .8), 330);
      p.style.fontSize = size + "px";
      const from = p.getBoundingClientRect(), node = p.firstChild, W = Math.ceil(from.width) + 8, H = Math.ceil(size * 1.9);
      const spans = [...text].map((_, i) => {
        const g = document.createRange(); g.setStart(node, i); g.setEnd(node, i + 1);
        const q = g.getBoundingClientRect();
        return [q.left - from.left + 4, q.right - from.left + 4];
      });
      const pad = this.pad, x = pad.getContext("2d", { willReadFrequently: true });
      pad.width = W; pad.height = H;
      x.font = `700 ${size}px Display, sans-serif`; x.direction = rtl ? "rtl" : "ltr"; x.textAlign = "left"; x.textBaseline = "alphabetic";
      x.fillText(text, 4, size * 1.25);
      const d = x.getImageData(0, 0, W, H).data, step = Math.max(1, Math.round(size / 90));
      const lists = spans.map(() => []);
      let top = H, bottom = 0;
      for (let yy = 0; yy < H; yy += step) for (let xx = 0; xx < W; xx += step) {
        if (d[(yy * W + xx) * 4 + 3] < 130) continue;
        let best = 0, gap = 1e9;
        spans.forEach(([l, r], i) => { const o = xx < l ? l - xx : xx > r ? xx - r : 0; if (text[i] !== " " && o < gap) { gap = o; best = i; } });
        lists[best].push(xx, yy);
        if (yy < top) top = yy; if (yy > bottom) bottom = yy;
      }
      const ox = box.x + (box.w - W) / 2, oy = box.y + box.h / 2 - (top + bottom) / 2;
      for (const l of lists) for (let i = 0; i < l.length; i += 2) { l[i] += ox + Math.random() * step; l[i + 1] += oy + Math.random() * step; }
      return lists;
    }

    // Move every point to a new place. groups: [{pts:[x,y,...], hue}]
    aim(groups) {
      const n = this.count, e = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
      this.a = this.a.slice(); this.c0 = this.c0.slice(); this.from = this.to = null;
      for (let i = 0; i < n; i++) {
        const p = e(Math.min(1, Math.max(0, this.t * 1.7 - this.r[i * 4] * .7)));
        for (const o of [0, 1]) this.a[i * 2 + o] += (this.b[i * 2 + o] - this.a[i * 2 + o]) * p;
        for (const o of [0, 1, 2]) this.c0[i * 3 + o] += (this.c1[i * 3 + o] - this.c0[i * 3 + o]) * p;
      }
      const next = this.lay(groups);
      this.b = next.pos; this.c1 = next.col; this.hold = null;
      this.t = this.calm ? 1 : 0;
      this.send("a", "b", "c0", "c1");
      this.loop();
    }

    // Give every point a place in the groups, and a few of them a place in the air around.
    lay(groups) {
      groups = groups.filter(g => g.pts.length);
      const n = this.count, pos = new Float32Array(n * 2), col = new Float32Array(n * 3), solid = Math.round(n * (1 - this.dust)), total = groups.reduce((s, g) => s + g.weight, 0);
      let i = 0;
      groups.forEach((g, k) => {
        const end = k === groups.length - 1 ? solid : Math.min(solid, i + Math.round(solid * g.weight / total)), hue = HUES[g.hue % HUES.length], m = g.pts.length / 2;
        for (; i < end; i++) {
          const q = Math.floor(Math.random() * m) * 2;
          pos[i * 2] = g.pts[q]; pos[i * 2 + 1] = g.pts[q + 1];
          col.set(hue, i * 3);
        }
      });
      for (; i < n; i++) {
        pos[i * 2] = this.r[i * 4 + 2] * this.w; pos[i * 2 + 1] = this.r[i * 4 + 3] * this.h;
        col.set(HUES[i % 9 ? 6 : 1], i * 3);
      }
      return { pos, col };
    }

    // Show a moment between two laid-out shapes; scrolling moves along it.
    between(from, to, at) {
      if (this.from !== from || this.to !== to) {
        this.from = from; this.to = to;
        this.a = from.pos; this.c0 = from.col; this.b = to.pos; this.c1 = to.col;
        this.send("a", "b", "c0", "c1");
        this.t = at;
      }
      this.hold = at;
      this.loop();
    }

    // One name in two scripts. side 0 shows the first, 1 the second; the same points write both.
    pair(first, second) {
      const [ar, la] = isArabic(first) ? [first, second] : [second, first];
      const same = isArabic(first) === isArabic(second);
      const A = this.letters(ar), L = this.letters(la);
      const links = same ? [...ar].map((_, i) => ({ ar: [i], la: [Math.min(i, la.length - 1)] })) : align(ar, la);
      const flat = (src, idx) => idx.flatMap(i => src[i]);
      const make = (src, key) => links.map((g, k) => ({ pts: flat(src, g[key]), hue: k % 5, weight: flat(A, g.ar).length + flat(L, g.la).length + 60 }));
      const sides = { [ar]: make(A, "ar"), [la]: make(L, "la") };
      // A letter with nothing on one side borrows its neighbour's place, so no point is left over.
      for (const s of Object.values(sides)) s.forEach((g, k) => { if (!g.pts.length) g.pts = (s[k - 1] || s[k + 1] || g).pts; });
      return [sides[first], sides[second]];
    }

    // The falcon from its own artwork: a bright outline, a quiet body and the teal leaf.
    falcon(img) {
      const { x, y, w, h } = this.box, tall = Math.min(h, w * img.naturalHeight / img.naturalWidth), wide = tall * img.naturalWidth / img.naturalHeight, left = x + (w - wide) / 2, up = y + (h - tall) / 2, k = Math.min(1, 420 / tall), pad = this.pad;
      pad.width = Math.ceil(wide * k); pad.height = Math.ceil(tall * k);
      const c = pad.getContext("2d", { willReadFrequently: true }), W = pad.width, H = pad.height;
      c.drawImage(img, 0, 0, W, H);
      const d = c.getImageData(0, 0, W, H).data, near = 4, kind = (px, py) => {
        if (px < 0 || py < 0 || px >= W || py >= H) return 0;
        const i = (py * W + px) * 4;
        return d[i + 3] < 140 || d[i] + d[i + 1] + d[i + 2] > 600 ? 0 : d[i + 1] > 85 ? 2 : 1;
      };
      const rim = [[], [], []], body = [], leaf = [], edge = [];
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
        const me = kind(xx, yy);
        if (!me) continue;
        const side = [[near, 0], [-near, 0], [0, near], [0, -near]].some(([i, j]) => kind(xx + i, yy + j) !== me), at = [left + (xx + Math.random()) / k, up + (yy + Math.random()) / k];
        if (me === 2) (side ? edge : leaf).push(...at);
        else if (side) rim[Math.random() < .62 ? 0 : Math.random() < .6 ? 1 : 2].push(...at);
        else body.push(...at);
      }
      return [
        { pts: body, hue: 5, weight: 40 }, { pts: rim[0], hue: 3, weight: 24 }, { pts: rim[1], hue: 1, weight: 9 }, { pts: rim[2], hue: 0, weight: 7 },
        { pts: leaf, hue: 1, weight: 11 }, { pts: edge, hue: 3, weight: 3 },
      ];
    }

    paint() {
      const gl = this.gl, u = this.u;
      gl.uniform2f(u.res, this.w, this.h); gl.uniform1f(u.t, this.t); gl.uniform1f(u.time, this.calm ? 0 : this.clock);
      gl.uniform1f(u.dpr, this.dpr); gl.uniform1f(u.scat, this.scat); gl.uniform1f(u.grain, this.grain);
      gl.uniform2f(u.tilt, ...this.tilt);
      gl.uniform3f(u.mouse, ...(this.calm ? [0, 0, 0] : this.mouse));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, this.count);
    }

    paintFlat() {
      const c = this.flat, { a, b, r, c0, c1, t, w, h, dpr, scat } = this, time = this.calm ? 0 : this.clock, [mx, my, pull] = this.calm ? [0, 0, 0] : this.mouse;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      c.globalAlpha = 1 - scat * .75;
      let shade = "";
      for (let i = 0; i < this.count; i++) {
        const j = i * 2, k = i * 3, q = i * 4, x = Math.min(1, Math.max(0, t * 1.7 - r[q] * .7));
        const p = x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, s = Math.sin(p * Math.PI), dx = b[j] - a[j], dy = b[j + 1] - a[j + 1], bend = s * (r[q + 1] - .5) * .42, sway = .7 + s * 12;
        let X = a[j] + dx * p - dy * bend + Math.sin(time * .9 + r[q + 2] * 40) * sway + (r[q + 2] - .5) * scat * w * 1.1;
        let Y = a[j + 1] + dy * p + dx * bend + Math.cos(time * .8 + r[q + 3] * 40) * sway + (r[q + 3] - .35) * scat * h * 1.2;
        if (pull) { const ux = X - mx, uy = Y - my, l = Math.max(1, Math.hypot(ux, uy)); if (l < 130) { const o = (1 - l / 130) * 54 * pull / l; X += ux * o; Y += uy * o; } }
        const lift = 0, mix = o => Math.round((c0[k + o] + (c1[k + o] - c0[k + o]) * p) * (1 - lift) * 255 + lift * 255);
        const ink = `rgb(${mix(0)},${mix(1)},${mix(2)})`, size = 1.7 + r[q + 1] ** 3 * 2.4;
        if (ink !== shade) c.fillStyle = shade = ink;
        c.fillRect(X, Y, size, size);
      }
    }

    loop() {
      if (this.running || !this.ok) return;
      this.running = true;
      const step = now => {
        if (this.visible && !this.visible()) { this.running = false; return; }
        const dt = Math.min(.05, (now - this.last) / 1000 || 0); this.last = now;
        if (!this.paused) this.clock += dt;
        if (this.hold === null) this.t = Math.min(1, this.t + dt / 2.1);
        else this.t += (this.hold - this.t) * Math.min(1, this.calm ? 1 : dt * 7);
        if (!this.calm) for (const o of [0, 1]) this.tilt[o] += (this.lean[o] - this.tilt[o]) * Math.min(1, dt * 3);
        this.gl ? this.paint() : this.paintFlat();
        if (this.calm && (this.hold === null ? this.t >= 1 : true)) { this.running = false; return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  window.LetterField = LetterField;
  window.nameTools = { rewrite, align, isArabic };
}
