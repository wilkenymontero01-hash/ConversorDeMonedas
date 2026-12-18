import { MONEDAS, obtenerIndicadores, obtenerSerie, valorEnCLP } from "./api.js";
import { dibujar } from "./grafico.js";

const $ = (s) => document.querySelector(s);
const est = { monto: 100000, de: "CLP", a: "USD", dias: 30, ind: null, serie: [], enVivo: true };

const el = {
  monto: $("#monto"), de: $("#de"), a: $("#a"), swap: $("#swap"), error: $("#error"),
  rOrigen: $("#r-origen"), rValor: $("#r-valor"), rTasa: $("#r-tasa"),
  copiar: $("#copiar"), guardar: $("#guardar"), rapidos: $("#rapidos"),
  estado: $("#estado"), aviso: $("#aviso"), tema: $("#tema"),
  grafico: $("#grafico"), grafSub: $("#graf-sub"), stats: $("#stats"), rango: $("#rango"),
  tiles: $("#tiles"), historial: $("#historial"), vacio: $("#vacio"), limpiar: $("#limpiar"),
};

/* ---------- Formato y lectura de números ---------- */
const nf = (dec, max = dec) => new Intl.NumberFormat("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: max });

function formatear(valor, clave) {
  const m = MONEDAS[clave];
  if (clave === "BTC") return nf(valor < 1 ? 6 : 4).format(valor);
  if (clave === "UF") return nf(valor < 100 ? 4 : 2).format(valor);
  return nf(m.dec).format(valor);
}
/** Tasas: si es menor que 1 se muestran cifras significativas para no ver «0,00». */
const fmtTasa = (v, clave) => (v >= 1 ? formatear(v, clave) : new Intl.NumberFormat("es-CL", { maximumSignificantDigits: 4 }).format(v));
/** Monto escrito por la persona: sin decimales de más. */
const fmtMonto = (v, clave) => new Intl.NumberFormat("es-CL", { maximumFractionDigits: clave === "BTC" ? 8 : 2 }).format(v);
const conSimbolo = (valor, clave, monto = false) => {
  if (monto) { const s = MONEDAS[clave].simbolo; return clave === "CLP" || clave === "USD" ? `${s}${fmtMonto(valor, clave)}` : `${fmtMonto(valor, clave)} ${s}`; }
  const s = MONEDAS[clave].simbolo;
  return clave === "CLP" || clave === "USD" ? `${s}${formatear(valor, clave)}` : `${formatear(valor, clave)} ${s}`;
};

/** Acepta «100.000», «100000», «1.234,56» y «1234.56». */
function leerMonto(txt) {
  let t = String(txt).replace(/\s|\$/g, "");
  if (!t) return NaN;
  if (t.includes(",") && t.includes(".")) t = t.replace(/\./g, "").replace(",", ".");
  else if (t.includes(",")) t = t.replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  return Number(t);
}

/* ---------- Conversión ---------- */
function convertir() {
  const { monto, de, a, ind } = est;
  const origen = valorEnCLP(de, ind), destino = valorEnCLP(a, ind);
  const tasa = origen / destino;
  return { resultado: monto * tasa, tasa };
}

function pintarResultado() {
  const monto = leerMonto(el.monto.value);
  el.error.hidden = true;
  if (!Number.isFinite(monto) || monto <= 0) {
    el.error.textContent = "Ingresa un monto mayor que cero.";
    el.error.hidden = false;
    el.rOrigen.textContent = "—"; el.rValor.textContent = "—"; el.rTasa.textContent = "—";
    el.copiar.disabled = el.guardar.disabled = true;
    return null;
  }
  est.monto = monto;
  if (!est.ind) return null;
  const { resultado, tasa } = convertir();
  el.rOrigen.textContent = `${conSimbolo(monto, est.de, true)} (${est.de}) equivalen a`;
  el.rValor.textContent = conSimbolo(resultado, est.a);
  el.rValor.dataset.codigo = est.a;
  el.rTasa.textContent = `1 ${est.de} = ${fmtTasa(tasa, est.a)} ${est.a}  ·  1 ${est.a} = ${fmtTasa(1 / tasa, est.de)} ${est.de}`;
  el.copiar.disabled = el.guardar.disabled = false;
  el.rValor.classList.remove("pop"); void el.rValor.offsetWidth; el.rValor.classList.add("pop");
  return { monto, resultado };
}

/* ---------- Gráfico ---------- */
const focoGrafico = () => (est.a !== "CLP" ? est.a : est.de !== "CLP" ? est.de : "USD");
let pedidoGrafico = 0;

async function actualizarGrafico() {
  const foco = focoGrafico(), mon = MONEDAS[foco], mi = ++pedidoGrafico;
  el.grafico.innerHTML = '<p class="sub vacio-g">Cargando historial…</p>';
  try {
    const { serie } = await obtenerSerie(mon.codigo);
    if (mi !== pedidoGrafico) return; // llegó otra petición más nueva
    est.serie = serie;
    pintarGrafico();
  } catch (e) {
    if (mi !== pedidoGrafico) return;
    el.grafico.innerHTML = `<p class="error vacio-g">No se pudo cargar el historial: ${e.message}</p>`;
    el.stats.innerHTML = ""; el.grafSub.textContent = "—";
  }
}

function pintarGrafico() {
  const foco = focoGrafico();
  const unidad = foco === "BTC" ? "USD" : "CLP";
  const datos = est.serie.slice(-est.dias);
  const fmtValor = (v, corto) => {
    const pref = unidad === "USD" ? "US$" : "$";
    const dec = corto ? (v >= 1000 ? 0 : 1) : (foco === "UTM" || foco === "BTC" ? 0 : 2);
    return `${pref}${nf(dec).format(v)}`;
  };
  const fmtFecha = (f, corto) => f.toLocaleDateString("es-CL", corto ? { day: "numeric", month: "short" } : { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  el.grafSub.textContent = `Valor de 1 ${foco} en ${unidad} · últimos ${datos.length} registros`;
  dibujar(el.grafico, datos, { fmtValor, fmtFecha });

  if (datos.length < 2) { el.stats.innerHTML = ""; return; }
  const v = datos.map((d) => d.valor);
  const ult = v.at(-1), ini = v[0], min = Math.min(...v), max = Math.max(...v);
  const varp = ((ult - ini) / ini) * 100;
  const cls = varp > 0 ? "sube" : varp < 0 ? "baja" : "";
  const flecha = varp > 0 ? "▲" : varp < 0 ? "▼" : "•";
  el.stats.innerHTML = `
    <div><dt>Último</dt><dd>${fmtValor(ult)}</dd></div>
    <div><dt>Mínimo</dt><dd>${fmtValor(min)}</dd></div>
    <div><dt>Máximo</dt><dd>${fmtValor(max)}</dd></div>
    <div><dt>Variación</dt><dd class="${cls}">${flecha} ${nf(2).format(Math.abs(varp))}%</dd></div>`;
}

/* ---------- Indicadores del día ---------- */
function pintarTiles() {
  el.tiles.innerHTML = "";
  for (const clave of Object.keys(MONEDAS).filter((c) => c !== "CLP")) {
    const m = MONEDAS[clave];
    let texto;
    try { texto = "$" + nf(clave === "UF" ? 2 : clave === "BTC" ? 0 : 2).format(valorEnCLP(clave, est.ind)); }
    catch { texto = "—"; }
    const b = document.createElement("button");
    b.type = "button"; b.className = "tile" + (est.a === clave || est.de === clave ? " on" : "");
    b.innerHTML = `<small>${clave}</small><b>${texto}</b><span>${m.nombre}</span>`;
    b.addEventListener("click", () => { est.de = "CLP"; est.a = clave; sincronizarSelects(); actualizar(); });
    el.tiles.append(b);
  }
}

/* ---------- Historial guardado ---------- */
const HK = "cm:historial";
const leerHist = () => { try { return JSON.parse(localStorage.getItem(HK)) || []; } catch { return []; } };
const escribirHist = (h) => { try { localStorage.setItem(HK, JSON.stringify(h.slice(0, 8))); } catch { /* ignorar */ } };

function pintarHistorial() {
  const h = leerHist();
  el.historial.innerHTML = "";
  el.vacio.hidden = h.length > 0; el.limpiar.hidden = h.length === 0;
  h.forEach((i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span><b>${conSimbolo(i.monto, i.de, true)}</b> → <b>${conSimbolo(i.res, i.a)}</b></span><small>${new Date(i.fecha).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" })}</small>`;
    b.addEventListener("click", () => {
      est.de = i.de; est.a = i.a; el.monto.value = nf(0, 6).format(i.monto);
      sincronizarSelects(); actualizar(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
    li.append(b); el.historial.append(li);
  });
}

/* ---------- Estado, avisos y arranque ---------- */
function pintarEstado(fecha) {
  const f = new Date(fecha).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
  el.estado.className = "estado " + (est.enVivo ? "vivo" : "off");
  el.estado.textContent = est.enVivo ? `En vivo · ${f}` : `Sin conexión · datos del ${f}`;
}

function sincronizarSelects() { el.de.value = est.de; el.a.value = est.a; }

function actualizar({ grafico = true } = {}) {
  if (!est.ind) return;
  pintarResultado();
  pintarTiles();
  if (grafico) actualizarGrafico();
}

async function cargar() {
  el.estado.className = "estado"; el.estado.textContent = "Cargando…";
  el.aviso.hidden = true;
  try {
    const r = await obtenerIndicadores();
    est.ind = r.datos; est.enVivo = r.enVivo;
    pintarEstado(r.fecha);
    if (!r.enVivo) mostrarAviso(`${r.error.message} Se usan los últimos valores guardados en este dispositivo.`);
    actualizar();
  } catch (e) {
    est.ind = null;
    el.estado.className = "estado off"; el.estado.textContent = "Sin datos";
    mostrarAviso(`No se pudieron obtener los tipos de cambio. ${e.message}`);
    el.grafico.innerHTML = ""; el.tiles.innerHTML = "";
  }
}

function mostrarAviso(texto) {
  el.aviso.hidden = false;
  el.aviso.innerHTML = `<span></span><button type="button" class="btn sm">Reintentar</button>`;
  el.aviso.firstChild.textContent = texto;
  el.aviso.querySelector("button").addEventListener("click", cargar);
}

/* ---------- Eventos ---------- */
for (const [clave, m] of Object.entries(MONEDAS)) {
  for (const sel of [el.de, el.a]) sel.append(new Option(clave === m.corto ? clave : `${clave} · ${m.corto}`, clave));
}
sincronizarSelects();

[10000, 50000, 100000, 500000, 1000000].forEach((v) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = nf(0).format(v);
  b.addEventListener("click", () => { el.monto.value = nf(0).format(v); actualizar({ grafico: false }); });
  el.rapidos.append(b);
});

el.monto.addEventListener("input", () => actualizar({ grafico: false }));
el.monto.addEventListener("blur", () => { const v = leerMonto(el.monto.value); if (v > 0) el.monto.value = nf(0, 6).format(v); });
el.monto.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); el.guardar.click(); } });

el.de.addEventListener("change", () => { est.de = el.de.value; actualizar(); });
el.a.addEventListener("change", () => { est.a = el.a.value; actualizar(); });
el.swap.addEventListener("click", () => {
  [est.de, est.a] = [est.a, est.de]; sincronizarSelects();
  el.swap.classList.toggle("giro"); actualizar();
});

el.rango.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-d]"); if (!b) return;
  est.dias = Number(b.dataset.d);
  el.rango.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  if (est.serie.length) pintarGrafico();
});

let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => est.serie.length && pintarGrafico(), 150); });

el.copiar.addEventListener("click", async () => {
  const txt = el.rValor.textContent;
  try { await navigator.clipboard.writeText(txt); }
  catch { const t = document.createElement("textarea"); t.value = txt; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
  el.copiar.textContent = "¡Copiado!"; setTimeout(() => (el.copiar.textContent = "Copiar resultado"), 1500);
});

el.guardar.addEventListener("click", () => {
  const r = pintarResultado(); if (!r) return;
  escribirHist([{ monto: r.monto, de: est.de, a: est.a, res: r.resultado, fecha: Date.now() }, ...leerHist()]);
  pintarHistorial();
});
el.limpiar.addEventListener("click", () => { escribirHist([]); pintarHistorial(); });

/* Tema claro / oscuro recordado */
const aplicarTema = (t) => { document.documentElement.dataset.tema = t; el.tema.textContent = t === "claro" ? "☾" : "☀"; try { localStorage.setItem("cm:tema", t); } catch { /* ignorar */ } };
el.tema.addEventListener("click", () => aplicarTema(document.documentElement.dataset.tema === "claro" ? "oscuro" : "claro"));
{
  let t = null; try { t = localStorage.getItem("cm:tema"); } catch { /* ignorar */ }
  const t0 = t || (matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro");
  document.documentElement.dataset.tema = t0; el.tema.textContent = t0 === "claro" ? "☾" : "☀";
}

pintarHistorial();
cargar();
