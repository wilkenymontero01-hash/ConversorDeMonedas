// Gráfico de línea en SVG, sin librerías. Con área, ejes, cruz y etiqueta al pasar el mouse.
const NS = "http://www.w3.org/2000/svg";
const el = (n, a = {}) => {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, a[k]);
  return e;
};

export function dibujar(contenedor, puntos, { fmtValor, fmtFecha }) {
  contenedor.innerHTML = "";
  if (puntos.length < 2) {
    contenedor.innerHTML = '<p class="sub vacio-g">No hay suficientes datos para mostrar el gráfico.</p>';
    return;
  }

  const W = Math.max(300, Math.round(contenedor.clientWidth || 640)), H = W < 480 ? 250 : 300, m = { t: 16, r: 12, b: 30, l: W < 480 ? 54 : 62 };
  const vals = puntos.map((p) => p.valor);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.12;
  min -= pad; max += pad;

  const x = (i) => m.l + (i / (puntos.length - 1)) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - (v - min) / (max - min)) * (H - m.t - m.b);

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Gráfico de línea del historial" });
  const defs = el("defs");
  const g = el("linearGradient", { id: "areaG", x1: 0, y1: 0, x2: 0, y2: 1 });
  g.append(el("stop", { offset: "0%", "stop-color": "var(--acento)", "stop-opacity": ".35" }),
           el("stop", { offset: "100%", "stop-color": "var(--acento)", "stop-opacity": "0" }));
  defs.append(g); svg.append(defs);

  // Líneas guía y etiquetas del eje Y
  for (let i = 0; i < 4; i++) {
    const v = min + ((max - min) * i) / 3;
    const yy = y(v);
    svg.append(el("line", { x1: m.l, x2: W - m.r, y1: yy, y2: yy, class: "guia" }));
    const t = el("text", { x: m.l - 8, y: yy + 4, class: "eje", "text-anchor": "end" });
    t.textContent = fmtValor(v, true);
    svg.append(t);
  }
  // Etiquetas del eje X (primera, central y última)
  [0, Math.floor((puntos.length - 1) / 2), puntos.length - 1].forEach((i, k) => {
    const t = el("text", { x: x(i), y: H - 8, class: "eje", "text-anchor": k === 0 ? "start" : k === 2 ? "end" : "middle" });
    t.textContent = fmtFecha(puntos[i].fecha, true);
    svg.append(t);
  });

  const linea = puntos.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(" ");
  svg.append(el("path", { d: `${linea} L${x(puntos.length - 1)},${H - m.b} L${x(0)},${H - m.b} Z`, fill: "url(#areaG)" }));
  const trazo = el("path", { d: linea, class: "linea" });
  svg.append(trazo);

  const cruz = el("line", { class: "cruz", y1: m.t, y2: H - m.b, visibility: "hidden" });
  const punto = el("circle", { r: 5, class: "punto", visibility: "hidden" });
  svg.append(cruz, punto);

  const tip = document.createElement("div");
  tip.className = "tip"; tip.hidden = true;
  contenedor.append(svg, tip);

  function mover(ev) {
    const r = svg.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(puntos.length - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (puntos.length - 1))));
    const p = puntos[i];
    cruz.setAttribute("x1", x(i)); cruz.setAttribute("x2", x(i));
    punto.setAttribute("cx", x(i)); punto.setAttribute("cy", y(p.valor));
    cruz.setAttribute("visibility", "visible"); punto.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<b>${fmtValor(p.valor)}</b><span>${fmtFecha(p.fecha)}</span>`;
    const left = (x(i) / W) * r.width;
    tip.style.left = `${Math.max(48, Math.min(r.width - 48, left))}px`;
    tip.style.top = `${(y(p.valor) / H) * r.height - 12}px`;
  }
  function salir() {
    cruz.setAttribute("visibility", "hidden"); punto.setAttribute("visibility", "hidden"); tip.hidden = true;
  }
  svg.addEventListener("pointermove", mover);
  svg.addEventListener("pointerdown", mover);
  svg.addEventListener("pointerleave", salir);

  // Animación de trazo al aparecer
  const len = trazo.getTotalLength ? trazo.getTotalLength() : 0;
  if (len && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    trazo.style.strokeDasharray = len; trazo.style.strokeDashoffset = len;
    trazo.getBoundingClientRect();
    trazo.style.transition = "stroke-dashoffset .9s ease"; trazo.style.strokeDashoffset = 0;
  }
}
