
const montoInput = document.querySelector("#monto");
const monedaSelect = document.querySelector("#moneda");
const btnConvertir = document.querySelector("#btnConvertir");
const resultado = document.querySelector("#resultado");
const grafico = document.querySelector("#grafico");

let chart;


// Evento del botón
btnConvertir.addEventListener("click", convertirMoneda);


async function convertirMoneda() {

    const monto = Number(montoInput.value);
    const moneda = monedaSelect.value;

    // Validar monto
    if (monto <= 0 || isNaN(monto)) {

        resultado.innerHTML = `
            <p class="text-danger">
                Ingresa un monto válido.
            </p>
        `;

        return;
    }


    // Validar moneda
    if (moneda === "") {

        resultado.innerHTML = `
            <p class="text-danger">
                Selecciona una moneda.
            </p>
        `;

        return;
    }


    try {

        // Obtener los tipos de cambio
        const response = await fetch(
            `https://mindicador.cl/api/${moneda}`
        );


        // Verificar respuesta
        if (!response.ok) {

            throw new Error(
                "No se pudo obtener la información desde la API."
            );

        }


        const data = await response.json();


        // Obtener valor actual
        const valorMoneda = data.serie[0].valor;


        // Calcular conversión
        const conversion = monto / valorMoneda;


        // Mostrar resultado en el DOM
        resultado.innerHTML = `
            <h3 class="h5">
                Resultado
            </h3>

            <p class="fs-4 fw-bold">
                ${conversion.toLocaleString("es-CL", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}
                ${moneda.toUpperCase()}
            </p>

            <p class="text-muted">
                1 ${moneda.toUpperCase()} =
                $${valorMoneda.toLocaleString("es-CL")} CLP
            </p>
        `;


        // Crear gráfico
        crearGrafico(data.serie, moneda);


    } catch (error) {

        // Mostrar error en el DOM
        resultado.innerHTML = `
            <p class="text-danger">
                Error: ${error.message}
            </p>
        `;

        console.error(error);

    }

}


// Función para crear gráfico
function crearGrafico(serie, moneda) {

    // Tomar los últimos 10 valores
    const datos = serie
        .slice(0, 10)
        .reverse();


    // Fechas
    const fechas = datos.map((dato) => {

        const fecha = new Date(dato.fecha);

        return fecha.toLocaleDateString("es-CL");

    });


    // Valores
    const valores = datos.map((dato) => dato.valor);


    // Si ya existe un gráfico, eliminarlo
    if (chart) {
        chart.destroy();
    }


    // Crear gráfico
    chart = new Chart(grafico, {

        type: "line",

        data: {

            labels: fechas,

            datasets: [
                {
                    label: `Valor del ${moneda}`,

                    data: valores,

                    borderWidth: 2,

                    tension: 0.3

                }
            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false

        }

    });

}

