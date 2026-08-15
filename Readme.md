# 💱 Conversor de Monedas

Aplicación web que permite convertir montos en pesos chilenos (CLP) a diferentes monedas utilizando datos actualizados desde la API de **mindicador.cl**.

El proyecto fue desarrollado como parte de una prueba práctica de JavaScript, aplicando consumo de APIs, manipulación del DOM, manejo de errores con `try...catch` y visualización de datos mediante Chart.js.

---

## 🚀 Funcionalidades

* 💰 Ingreso de un monto en pesos chilenos.
* 💵 Conversión a dólar estadounidense.
* 💶 Conversión a euro.
* 🔄 Obtención de los tipos de cambio mediante la API de mindicador.cl.
* 📊 Visualización del historial del tipo de cambio mediante un gráfico.
* ⚠️ Validación de datos ingresados.
* ❌ Manejo de errores mediante `try...catch`.
* 📱 Diseño responsive para computadores, tablets y celulares.

---

## 🛠️ Tecnologías utilizadas

* HTML5
* CSS3
* JavaScript
* Bootstrap
* Chart.js
* API mindicador.cl

---

## 📂 Estructura del proyecto

```text
conversor-de-monedas/
│
├── index.html
│
└── assets/
    │
    ├── css/
    │   └── style.css
    │
    └── js/
        └── script.js
```

---

## 🔌 API utilizada

El proyecto utiliza la API pública de **mindicador.cl** para obtener los valores actuales e históricos de diferentes monedas.

Se consultan principalmente:

* Dólar estadounidense
* Euro

Los datos son obtenidos mediante `fetch()` desde JavaScript.

---

## 📊 Gráfico

Para representar visualmente el historial del tipo de cambio se utiliza **Chart.js**.

El gráfico muestra los últimos registros disponibles para la moneda seleccionada.

---

## ⚙️ Manejo de errores

La consulta a la API se realiza utilizando `try...catch`.

En caso de que ocurra un problema durante la consulta, el mensaje de error se muestra directamente en el DOM para informar al usuario.

Ejemplo:

```javascript
try {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("No se pudo obtener la información.");
    }

    const data = await response.json();

} catch (error) {

    resultado.innerHTML = `
        <p class="text-danger">
            Error: ${error.message}
        </p>
    `;
}



Ver pagina aqui: https://wilkenymontero01-hash.github.io/ConversorDeMonedas/


## 👩‍💻 Autora

**Wilkeny Montero**

Proyecto desarrollado como parte del aprendizaje de JavaScript y consumo de APIs.


