const WA = "https://wa.me/94777778410";
const ZONE = "Asia/Colombo";

// Standard sunrise equation for the restaurant's spot on the beach; good to about a minute.
function sunsetAt(day) {
  const lat = 6.865, lng = 79.859, rad = Math.PI / 180;
  const noon = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), 12);
  const n = Math.round(noon / 864e5 + 2440587.5 - 2451545);
  const jStar = n - lng / 360;
  const m = (357.5291 + 0.98560028 * jStar) % 360;
  const c = 1.9148 * Math.sin(m * rad) + 0.02 * Math.sin(2 * m * rad) + 0.0003 * Math.sin(3 * m * rad);
  const lambda = (m + c + 282.9372) % 360;
  const transit = 2451545 + jStar + 0.0053 * Math.sin(m * rad) - 0.0069 * Math.sin(2 * lambda * rad);
  const dec = Math.asin(Math.sin(lambda * rad) * Math.sin(23.4397 * rad));
  const hour = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec)));
  return new Date((transit + hour / (2 * Math.PI) - 2440587.5) * 864e5);
}

const clock = (d) => d.toLocaleTimeString("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).toLowerCase();
const dayName = (d) => d.toLocaleDateString("en-GB", { timeZone: ZONE, weekday: "short", day: "numeric", month: "short" });
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: ZONE });

const tonight = clock(sunsetAt(new Date()));
document.querySelectorAll("[data-sunset-time]").forEach((el) => { el.textContent = tonight; });

const form = document.querySelector("[data-book]");
if (form) {
  const preview = form.querySelector("[data-preview]");
  const error = form.querySelector("[data-error]");
  const sunset = document.querySelector("[data-sunset]");
  form.date.min = todayISO();
  form.date.value = todayISO();

  const message = () => {
    const f = form.elements;
    const day = new Date(f.date.value + "T12:00:00");
    const lines = [
      "Hi Pearl Beach Paradise, I'd like to book a table.",
      f.name.value.trim() && `Name: ${f.name.value.trim()}`,
      f.date.value && `Date: ${dayName(day)}`,
      `Time: ${f.time.value}`,
      `Guests: ${f.guests.value}`,
      f.seat.value && `Seating: ${f.seat.value} if possible`,
      f.occasion.value && `It's for ${f.occasion.value}.`,
    ];
    return lines.filter(Boolean).join("\n");
  };

  const evenings = document.querySelector("[data-evenings]");
  if (evenings) {
    const start = new Date(todayISO() + "T12:00:00");
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const [hm] = clock(sunsetAt(d)).split(" ");
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.date = d.toLocaleDateString("en-CA");
      b.style.setProperty("--i", i);
      b.innerHTML = `<span class="ev__day">${i ? d.toLocaleDateString("en-GB", { weekday: "short" }) : "Tonight"}</span>`
        + `<span class="ev__date">${d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>`
        + `<b class="ev__time">${hm}</b>`;
      b.addEventListener("click", (e) => { form.date.value = b.dataset.date; update(e); });
      evenings.append(b);
    }
  }

  let shownDate = form.date.value;
  const update = (e) => {
    preview.textContent = message();
    // Typing happens right beside the bubble; picks often happen out of its sight, so flag those.
    if (e?.type !== "input" && !calm.matches) {
      preview.animate([{ transform: "scale(1.04)", background: "#fff6d8" }, { transform: "none" }], { duration: 500, easing: ease });
    }
    evenings?.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.date === form.date.value));
    if (!form.date.value) return;
    const day = new Date(form.date.value + "T12:00:00");
    const when = form.date.value === todayISO() ? "tonight" : `on ${dayName(day)}`;
    sunset.textContent = `Sunset ${when} is at ${clock(sunsetAt(day))}.`;
    // Later evenings roll in from below, earlier ones from above.
    if (shownDate && form.date.value !== shownDate) {
      const dir = form.date.value > shownDate ? 1 : -1;
      sunset.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: `translateY(${dir * 0.8}em)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: ease });
    }
    shownDate = form.date.value;
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();

  const send = form.querySelector("button[type=submit]");
  const sendLabel = send.innerHTML;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const guests = Number(form.guests.value);
    let problem = "";
    if (!form.name.value.trim()) problem = "Add a name for the booking.";
    else if (!form.date.value || form.date.value < todayISO()) problem = "Pick today or a later date.";
    else if (!(guests >= 1 && guests <= 80)) problem = "Guests should be between 1 and 80. For bigger groups, call us.";
    error.textContent = problem;
    error.hidden = !problem;
    if (problem) {
      const field = !form.name.value.trim() ? form.name : guests >= 1 && guests <= 80 ? form.date : form.guests;
      field.focus({ preventScroll: true });
      if (!calm.matches) send.animate([0, -10, 10, -7, 7, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: "ease-out" });
      return;
    }
    window.open(`${WA}?text=${encodeURIComponent(message())}`, "_blank", "noopener");
    send.classList.add("is-sent");
    send.textContent = "Opened in WhatsApp. Tap send there.";
    clearTimeout(send.reset);
    send.reset = setTimeout(() => { send.classList.remove("is-sent"); send.innerHTML = sendLabel; }, 6000);
  });
}

// Keep the menu's jump bar in step with the course on screen.
const jumps = document.querySelector("[data-jumps]");
if (jumps) {
  const links = new Map([...jumps.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
  let pinnedUntil = 0;
  const mark = (a) => {
    links.forEach((l) => l.removeAttribute("aria-current"));
    a.setAttribute("aria-current", "true");
    jumps.scrollTo({ left: a.offsetLeft - jumps.clientWidth / 2 + a.offsetWidth / 2, behavior: calm.matches ? "auto" : "smooth" });
  };
  // Side-by-side courses cross the band together, so a tapped one stays marked while the page scrolls to it.
  jumps.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) { mark(a); pinnedUntil = Date.now() + 1200; }
  });
  const seen = new IntersectionObserver((entries) => {
    if (Date.now() < pinnedUntil) return;
    const hit = entries.find((e) => e.isIntersecting);
    if (hit) mark(links.get(hit.target.id));
  }, { rootMargin: "-30% 0px -65% 0px" });
  links.forEach((_, id) => seen.observe(document.getElementById(id)));
}

// Hero photo comes alive: the sea between horizon and rail swells, the clouds drift.
// Regions are photo UV (y up) measured on img/fb-sunset.webp: horizon 0.45, rail top 0.40,
// pillar x 0.59 to 0.81, bottles bottom left. Anything outside them stays still.
const waves = document.querySelector("[data-waves]");
if (waves && !calm.matches) {
  const img = waves.querySelector("img");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  const frag = `
precision mediump float;
uniform sampler2D uPhoto;
uniform vec2 uRes, uImg;
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }
float box(vec2 uv, float x0, float x1, float y1) { return step(x0, uv.x) * step(uv.x, x1) * step(uv.y, y1); }
void main() {
  // same crop as the CSS: object-fit cover, object-position 50% 60%
  float sa = uRes.x / uRes.y, ia = uImg.x / uImg.y;
  vec2 uv = vUv;
  if (sa < ia) { float s = sa / ia; uv.x = (1.0 - s) * 0.5 + uv.x * s; }
  else { float s = ia / sa; uv.y = (1.0 - s) * 0.4 + uv.y * s; }

  float pillar = 1.0 - smoothstep(0.585, 0.6, uv.x) * smoothstep(0.825, 0.81, uv.x);
  float bottles = 1.0 - max(box(uv, 0.01, 0.165, 0.43), max(box(uv, 0.135, 0.3, 0.46), box(uv, 0.175, 0.255, 0.53)));
  float keep = pillar * bottles;

  float sea = smoothstep(0.403, 0.411, uv.y) * smoothstep(0.452, 0.445, uv.y) * keep;
  float near = smoothstep(0.45, 0.40, uv.y);
  vec2 d = vec2(0.0);
  d.y += sea * sin(uv.y * 900.0 + uTime * 1.6 + sin(uv.x * 40.0 + uTime * 0.6) * 1.5) * 0.0009 * (0.4 + near);
  d.x += sea * sin(uv.y * 520.0 - uTime * 1.1) * 0.0006;

  // sky below the awning, which slopes down to the right; right of the pillar it hangs lower
  float top = uv.x > 0.8 ? 0.62 : 0.86 - 0.17 * uv.x;
  float sky = smoothstep(0.47, 0.5, uv.y) * smoothstep(top, top - 0.05, uv.y) * keep;
  vec2 q = vec2(uv.x * 2.4, uv.y * 3.2);
  d += sky * (vec2(fbm(q + uTime * 0.03), fbm(q + 7.3 - uTime * 0.025)) - 0.5) * 0.006;

  vec3 col = texture2D(uPhoto, uv + d).rgb;
  // glitter on the sun's path across the water
  float glint = smoothstep(0.8, 1.0, noise(vec2(uv.x * 180.0 - uTime * 0.5, uv.y * 800.0 + uTime * 1.3)));
  col += sea * glint * vec3(0.5, 0.38, 0.16) * (1.0 - smoothstep(0.02, 0.12, abs(uv.x - 0.53)));
  gl_FragColor = vec4(col, 1.0);
}`;
  const vert = "attribute vec2 p; varying vec2 vUv; void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";

  const shader = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  };

  const start = () => {
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    // the photo is not a power of two, so WebGL 1 needs clamped edges and no mipmaps
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    gl.uniform2f(gl.getUniformLocation(prog, "uImg"), img.naturalWidth, img.naturalHeight);

    const fit = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    new ResizeObserver(fit).observe(canvas);

    let onScreen = true;
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(canvas);
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!onScreen || document.hidden) return;
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.classList.add("is-live");
    };
    requestAnimationFrame(frame);
  };

  // No WebGL just leaves the still photo, which is already the full picture.
  if (gl) {
    waves.append(canvas);
    img.decode().then(start).catch((err) => { canvas.remove(); console.error("hero waves:", err); });
  }
}
