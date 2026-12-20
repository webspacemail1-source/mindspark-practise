const toggle = document.querySelector("button");
const links = document.querySelectorAll("nav a");
function menu(open) {
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Close" : "Menu";
}
toggle.onclick = () => menu(toggle.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (event) => {
  if (event.target !== toggle) menu(false);
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    toggle.getAttribute("aria-expanded") === "true"
  ) {
    menu(false);
    toggle.focus();
  }
});
const sections = document.querySelectorAll("section");
function highlight() {
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 110) current = index;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    current = sections.length - 1;
  links.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
addEventListener("scroll", highlight);
highlight();

// Draw a flowing surface from rows of light. Keep the left edge clear for text.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let visible = true,
  frame,
  last = -100;
function draw(time) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const mobile = w <= 700;
  const scale = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(w * scale) ||
    canvas.height !== Math.round(h * scale)
  ) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  ctx.clearRect(0, 0, w, h);
  const start = mobile ? -w * 0.15 : w * 0.3;
  const width = w - start;
  const t = time * 0.00042;
  ctx.globalCompositeOperation = "lighter";
  for (let row = 0; row < 90; row++) {
    const v = row / 90;
    const light = Math.pow(Math.cos(v * 7.5), 8);
    ctx.fillStyle = row % 5 === 0 ? "#58cfff" : "#186aff";
    ctx.strokeStyle = "#1265ff";
    ctx.beginPath();
    for (let col = 0; col <= 200; col++) {
      const u = col / 200;
      const x = start + u * width;
      const y =
        h *
        (0.51 +
          0.12 * Math.sin(7 * u + v * 3 + t) +
          0.19 * Math.sin(9 * u - 4.4 + v * 3.7 + 0.48 * Math.sin(t)) +
          0.08 * Math.cos(12 * u + v * 5 - t) +
          0.24 * (v - 0.5));
      ctx.lineTo(x, y);
      ctx.globalAlpha = Math.min(1, u * u * 6) * (0.28 + 0.65 * light);
      const size = (0.8 + v * 1.6 + light * 0.8) * (mobile ? 0.65 : 1);
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 0.025 + 0.08 * light;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  const fade = ctx.createLinearGradient(start, 0, start + width * 0.37, 0);
  fade.addColorStop(0, "#030919");
  fade.addColorStop(1, "#03091900");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);
}
function animate(now) {
  if (now - last >= 33) {
    draw(now);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}
function refresh() {
  cancelAnimationFrame(frame);
  if (!visible) return;
  draw(reduced.matches ? 0 : performance.now());
  if (!reduced.matches) frame = requestAnimationFrame(animate);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(canvas);
new ResizeObserver(refresh).observe(canvas);
reduced.addEventListener("change", refresh);
