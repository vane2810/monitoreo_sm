// === IMPORTAR FIREBASE ===
import { initializeApp }
    from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import { getDatabase, ref, onValue }
    from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

// === CONFIGURACIÓN DE FIREBASE ===
const firebaseConfig = {
    apiKey: "AIzaSyC-3k-HHk2Xi7p4HsdJGD5ZqGSdl2RUgoU",
    authDomain: "monitoreolluviassm.firebaseapp.com",
    databaseURL: "https://monitoreolluviassm-default-rtdb.firebaseio.com",
    projectId: "monitoreolluviassm",
    storageBucket: "monitoreolluviassm.firebasestorage.app",
    messagingSenderId: "1091329145668",
    appId: "1:1091329145668:web:1f62a00c116c4d5075f511"
};

// === INICIALIZAR FIREBASE ===
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// === Función para enviar ALERTAS a Telegram ===
function enviarAlertaTelegram(texto) {
    const url = `https://api.telegram.org/bot8237174569:AAG9iNTD5zdo42dluWGnKuYEdA2uCfLw7ww/sendMessage`;

    const params = {
        chat_id: "-1003389898141",
        text: texto,
        parse_mode: "Markdown"
    };

    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    })
        .then(res => res.json())
        .then(data => console.log("Alerta enviada a Telegram:", data))
        .catch(err => console.error("Error al enviar alerta:", err));
}

// === Variable global para evitar spam de alertas ===
let alertaEnviada = false;

// === REFERENCIA AL ÚLTIMO DATO ===
const refMonitoreo = ref(db, "registros/actual");

// === ESCUCHAR CAMBIOS EN TIEMPO REAL ===
onValue(refMonitoreo, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    // Actualizar tarjetas
    document.getElementById("tempValor").textContent = data.temperatura + " °C";
    document.getElementById("humValor").textContent = data.humedad + " %";
    document.getElementById("nivelValor").textContent = data.nivelAgua + " cm";

    // ELEMENTOS ESTADO PRINCIPAL
    const banner = document.getElementById("estadoBanner");
    const icono = document.getElementById("estadoIcono");
    const titulo = document.getElementById("estadoTitulo");
    const descripcion = document.getElementById("estadoDescripcion");

    const nivel = data.nivelAgua;

    // === Variable global del último estado ===
    let ultimoEstado = "normal";

    // === ALERTA ROJA (≥40 cm) ===
    if (nivel >= 40) {
        banner.style.background = "#ff2e2e";
        icono.textContent = "🚨";
        titulo.textContent = "Riesgo de Inundación";
        descripcion.textContent = "El nivel del agua es crítico. Activar alertas.";

        if (ultimoEstado !== "critico") {
            enviarAlertaTelegram(
                `🚨 *ALERTA CRÍTICA*\nEl nivel del agua ha alcanzado *${nivel} cm*. Existe riesgo de *inundación*.\n\n🔗 Ver monitoreo:\nhttps://monitoreolluviassm.vercel.app/`
            );
            ultimoEstado = "critico";
        }
    }
    // === PRECAUCIÓN (20–39 cm) ===
    else if (nivel >= 20) {
        banner.style.background = "#ffae00";
        icono.textContent = "⚠️";
        titulo.textContent = "Nivel Elevado";
        descripcion.textContent = "El nivel del agua está aumentando. Mantener vigilancia.";

        if (ultimoEstado !== "precaucion") {
            enviarAlertaTelegram(
                `⚠️ *PRECAUCIÓN*\nEl nivel del agua alcanzó *${nivel} cm*. Se recomienda vigilancia continua.\n\n🔗 Ver monitoreo:\nhttps://monitoreolluviassm.vercel.app/`
            );
            ultimoEstado = "precaucion";
        }
    }
    // === NORMAL (<20 cm) ===
    else {
        banner.style.background = "#30c56f";
        icono.textContent = "✅";
        titulo.textContent = "Condiciones Normales";
        descripcion.textContent = "El nivel del agua es bajo.";

        if (ultimoEstado !== "normal") {
            enviarAlertaTelegram(
                `☑️ *Nivel Normal*\nEl agua volvió a niveles seguros (*${nivel} cm*).\n\n🔗 Ver monitoreo:\nhttps://monitoreolluviassm.vercel.app/`
            );
            ultimoEstado = "normal";
        }
    }


    // === ALERTAS DETALLADAS ===
    const alertaNivel = document.getElementById("alertaNivel");
    const alertaHumedad = document.getElementById("alertaHumedad");
    const alertaTemp = document.getElementById("alertaTemp");

    // NIVEL DE AGUA DETALLADO
    if (nivel < 20) {
        alertaNivel.textContent = "Nivel Normal";
        alertaNivel.style.color = "#30c56f";
    }
    else if (nivel < 40) {
        alertaNivel.textContent = "Nivel Elevado – Precaución";
        alertaNivel.style.color = "#ffae00";
    }
    else if (nivel < 60) {
        alertaNivel.textContent = "Alerta Roja – Riesgo de Inundación";
        alertaNivel.style.color = "#ff2e2e";
    }
    else if (nivel < 80) {
        alertaNivel.textContent = "Muy Alto – Riesgo Inminente";
        alertaNivel.style.color = "#cc0000";
    }
    else {
        alertaNivel.textContent = "CRÍTICO – Busque Refugio";
        alertaNivel.style.color = "#d42e2eff";
    }

    // HUMEDAD DETALLADA
    const hum = data.humedad;

    if (hum < 30) {
        alertaHumedad.textContent = "Humedad Baja";
        alertaHumedad.style.color = "#30c56f";
    }
    else if (hum < 70) {
        alertaHumedad.textContent = "Humedad Normal";
        alertaHumedad.style.color = "#0077ff";
    }
    else if (hum < 85) {
        alertaHumedad.textContent = "Humedad Alta";
        alertaHumedad.style.color = "#ffae00";
    }
    else {
        alertaHumedad.textContent = "Muy Alta – Riesgo de Daños";
        alertaHumedad.style.color = "#ff2e2e";
    }

    // TEMPERATURA DETALLADA
    const temp = data.temperatura;

    if (temp <= 18) {
        alertaTemp.textContent = "Temperatura Baja";
        alertaTemp.style.color = "#0077ff";
    }
    else if (temp <= 30) {
        alertaTemp.textContent = "Temperatura Normal";
        alertaTemp.style.color = "#30c56f";
    }
    else if (temp <= 34) {
        alertaTemp.textContent = "Temperatura Alta";
        alertaTemp.style.color = "#ffae00";
    }
    else if (temp <= 37) {
        alertaTemp.textContent = "Muy Alta – Precaución";
        alertaTemp.style.color = "#ff6600";
    }
    else {
        alertaTemp.textContent = "CRÍTICA – Peligro de Golpe de Calor";
        alertaTemp.style.color = "#ff2e2e";
    }
});


// === CONFIGURACIÓN DE CHART.JS ===
Chart.defaults.color = "#444";
Chart.defaults.borderColor = "#ccc";

// === CREAR GRADIENTES ===
function crearGradiente(ctx, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 350);
    gradient.addColorStop(0, color + "55");
    gradient.addColorStop(1, color + "00");
    return gradient;
}

// VARIABLES PARA GRÁFICOS
let historialNivel = [];
let historialHumedad = [];
let historialTemp = [];
let historialFechas = [];

// CANVAS
const ctxNivel = document.getElementById("graficoNivel").getContext("2d");
const ctxHumedad = document.getElementById("graficoHumedad").getContext("2d");
const ctxTemp = document.getElementById("graficoTemp").getContext("2d");

// GRADIENTES
const gradNivel = crearGradiente(ctxNivel, "#0077ff");
const gradHumedad = crearGradiente(ctxHumedad, "#00c77f");
const gradTemp = crearGradiente(ctxTemp, "#ff5757");

// GRÁFICOS
const graficoNivel = new Chart(ctxNivel, {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Nivel de Agua (cm)",
            data: historialNivel,
            borderColor: "#0077ff",
            backgroundColor: gradNivel,
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6
        }]
    }
});

const graficoHumedad = new Chart(ctxHumedad, {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Humedad (%)",
            data: historialHumedad,
            borderColor: "#00c77f",
            backgroundColor: gradHumedad,
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    }
});

const graficoTemp = new Chart(ctxTemp, {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Temperatura (°C)",
            data: historialTemp,
            borderColor: "#ff5757",
            backgroundColor: gradTemp,
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    }
});

// === HISTORIAL ===
const historialRef = ref(db, "registros/historial");

onValue(historialRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    historialNivel.length = 0;
    historialHumedad.length = 0;
    historialTemp.length = 0;
    historialFechas.length = 0;

    const entradas = Object.entries(data);
    const ultimos10 = entradas.slice(-10);

    ultimos10.forEach(([timestamp, valores]) => {
        const [fecha, horaCruda] = timestamp.split("_");
        const hora = horaCruda.replace(/-/g, ":");
        const fechaISO = `${fecha}T${hora}`;
        const fechaObj = new Date(fechaISO);

        const horaFinal = isNaN(fechaObj)
            ? "—"
            : fechaObj.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

        historialFechas.push(horaFinal);
        historialNivel.push(valores.nivelAgua);
        historialHumedad.push(valores.humedad);
        historialTemp.push(valores.temperatura);
    });

    graficoNivel.update();
    graficoHumedad.update();
    graficoTemp.update();
});
