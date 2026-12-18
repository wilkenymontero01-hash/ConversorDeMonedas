# 💱 Conversor de Monedas

Conversor de monedas con tipos de cambio reales de [mindicador.cl](https://mindicador.cl), gráfico histórico propio, indicadores del día e historial de conversiones.

👉 **Ver en vivo:** https://wilkenymontero01-hash.github.io/ConversorDeMonedas/

## ✨ Qué incluye

- Conversión entre **CLP, USD, EUR, UF, UTM y Bitcoin** (en cualquier dirección, con botón para intercambiar).
- Conversión en vivo mientras escribes, con lectura de montos como `100.000`, `1.234,56` o `1234.56`.
- Gráfico de línea en **SVG hecho a mano** (sin Chart.js): 7, 15 o 30 días, cruz y valor al pasar el mouse, mínimo, máximo y variación.
- Tarjetas con los indicadores del día; al tocarlas se selecciona la moneda.
- Historial de conversiones guardado en el navegador (`localStorage`).
- **Manejo de errores**: tiempo máximo de espera, mensajes claros y modo sin conexión con los últimos datos guardados.
- Tema claro/oscuro recordado, diseño responsive y `prefers-reduced-motion`.

## 🛠️ Tecnologías

HTML5 · CSS3 (variables, grid, `color-mix`) · JavaScript (módulos ES, `fetch`, `async/await`, `AbortController`, `Intl`) · SVG

Sin frameworks ni dependencias externas: se abre directamente desde GitHub Pages.

## 📂 Estructura

```text
index.html
assets/
├── css/style.css
└── js/
    ├── app.js       # interfaz, estado y eventos
    ├── api.js       # fetch a mindicador.cl, caché y cálculo de valores
    └── grafico.js   # gráfico SVG sin librerías
```

## ▶️ Probarlo en tu computador

Como usa módulos de JavaScript, ábrelo con un servidor local (no con doble click):

```bash
python3 -m http.server 8000
# luego entra a http://localhost:8000
```

## 📝 Notas

- Se usa la API pública `https://mindicador.cl/api` (valor del día) y `https://mindicador.cl/api/{indicador}` (serie histórica).
- El bitcoin viene expresado en dólares; se convierte a pesos usando el dólar del día.

## 👩‍💻 Autora

**Wilkeny Montero** · [GitHub](https://github.com/wilkenymontero01-hash) · [LinkedIn](https://www.linkedin.com/in/wilkeny-montero-per%C3%A9z-9281b6388)
