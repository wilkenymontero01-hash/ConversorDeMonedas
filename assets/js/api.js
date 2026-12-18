// Acceso a la API pública de mindicador.cl, con tiempo máximo y caché local.
const BASE = "https://mindicador.cl/api";

export const MONEDAS = {
  CLP: { corto: "Peso",    codigo: null,      nombre: "Peso chileno",              simbolo: "$",   dec: 0 },
  USD: { corto: "Dólar",   codigo: "dolar",   nombre: "Dólar estadounidense",      simbolo: "US$", dec: 2 },
  EUR: { corto: "Euro",    codigo: "euro",    nombre: "Euro",                      simbolo: "€",   dec: 2 },
  UF:  { corto: "UF",      codigo: "uf",      nombre: "Unidad de Fomento",         simbolo: "UF",  dec: 4 },
  UTM: { corto: "UTM",     codigo: "utm",     nombre: "Unidad Tributaria Mensual", simbolo: "UTM", dec: 2 },
  BTC: { corto: "Bitcoin", codigo: "bitcoin", nombre: "Bitcoin",                   simbolo: "₿",   dec: 6 },
};

async function pedir(url, ms = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`La API respondió con error ${r.status}.`);
    return await r.json();
  } catch (e) {
    if (e.name === "AbortError") throw new Error("La API tardó demasiado en responder.");
    if (e instanceof TypeError) throw new Error("No hay conexión con la API.");
    throw e;
  } finally {
    clearTimeout(t);
  }
}

const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } };

/** Valores de hoy de todos los indicadores. Devuelve { datos, enVivo, fecha }. */
export async function obtenerIndicadores() {
  try {
    const datos = await pedir(BASE);
    const fecha = Date.now();
    guardar("cm:ind", { datos, fecha });
    return { datos, enVivo: true, fecha };
  } catch (error) {
    const c = leer("cm:ind");
    if (c) return { datos: c.datos, enVivo: false, fecha: c.fecha, error };
    throw error;
  }
}

/** Serie histórica (más antigua primero) de un indicador. */
export async function obtenerSerie(codigo) {
  try {
    const d = await pedir(`${BASE}/${codigo}`);
    const serie = (d.serie || [])
      .map((p) => ({ fecha: new Date(p.fecha), valor: Number(p.valor) }))
      .filter((p) => Number.isFinite(p.valor))
      .sort((x, y) => x.fecha - y.fecha);
    guardar(`cm:serie:${codigo}`, serie);
    return { serie, enVivo: true };
  } catch (error) {
    const c = leer(`cm:serie:${codigo}`);
    if (c) return { serie: c.map((p) => ({ fecha: new Date(p.fecha), valor: p.valor })), enVivo: false, error };
    throw error;
  }
}

/** Cuántos pesos chilenos vale 1 unidad de la moneda. */
export function valorEnCLP(clave, ind) {
  if (clave === "CLP") return 1;
  const m = MONEDAS[clave];
  const v = ind?.[m.codigo]?.valor;
  if (!Number.isFinite(v)) throw new Error(`No hay valor para ${clave}.`);
  // El bitcoin viene expresado en dólares: se pasa a pesos con el dólar del día.
  if (clave === "BTC") return v * valorEnCLP("USD", ind);
  return v;
}
