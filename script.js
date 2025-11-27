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

// último dato guardado
const refMonitoreo = ref(db, "registros/actual");

// === ESCUCHAR CAMBIOS EN TIEMPO REAL ===
onValue(refMonitoreo, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    // Actualizar tarjetas
    document.getElementById("tempValor").textContent = data.temperatura + " °C";
    document.getElementById("humValor").textContent = data.humedad + " %";
    document.getElementById("nivelValor").textContent = data.nivelAgua + " cm";

    // === ESTADO DE ALERTA PRINCIPAL ===
    const banner = document.getElementById("estadoBanner");
    const icono = document.getElementById("estadoIcono");
    const titulo = document.getElementById("estadoTitulo");
    const descripcion = document.getElementById("estadoDescripcion");

    if (data.nivelAgua >= 40) {
        banner.style.background = "#ff2e2e";
        icono.textContent = "🚨";
        titulo.textContent = "Riesgo de Inundación";
        descripcion.textContent = "El nivel del agua es crítico. Activar alertas.";
    }
    else if (data.nivelAgua >= 20) {
        banner.style.background = "#ffae00";
        icono.textContent = "⚠️";
        titulo.textContent = "Nivel Elevado";
        descripcion.textContent = "El nivel del agua está aumentando. Mantener vigilancia.";
    }
    else {
        banner.style.background = "#30c56f";
        icono.textContent = "✅";
        titulo.textContent = "Condiciones Normales";
        descripcion.textContent = "El nivel del agua es bajo y no presenta riesgo.";
    }

    // ------------------------------------------------
    //   🟦 ALERTAS DETALLADAS PARA CADA PARÁMETRO
    // ------------------------------------------------

    // ==========================
    //  ALERTAS DETALLADAS
    // ==========================

    // --- Elementos HTML ---
    const alertaNivel = document.getElementById("alertaNivel");
    const alertaHumedad = document.getElementById("alertaHumedad");
    const alertaTemp = document.getElementById("alertaTemp");

    // ----------------------
    // 🔵 NIVEL DE AGUA
    // ----------------------
    const nivel = data.nivelAgua;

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

    // ----------------------
    // 💧 HUMEDAD
    // ----------------------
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

    // ----------------------
    // 🌡 TEMPERATURA
    // ----------------------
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
Chart.defaults.borderColor = "#777";

// === VARIABLES PARA GRÁFICOS ===
let historialNivel = [];
let historialHumedad = [];
let historialTemp = [];
let historialFechas = [];

// === CREAR GRÁFICOS ===
const graficoNivel = new Chart(document.getElementById("graficoNivel"), {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Nivel de Agua (%)",
            data: historialNivel,
            borderColor: "#0077ff",
            borderWidth: 2,
            fill: false
        }]
    }
});

const graficoHumedad = new Chart(document.getElementById("graficoHumedad"), {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Humedad (%)",
            data: historialHumedad,
            borderColor: "#00c77f",
            borderWidth: 2,
            fill: false
        }]
    }
});

const graficoTemp = new Chart(document.getElementById("graficoTemp"), {
    type: "line",
    data: {
        labels: historialFechas,
        datasets: [{
            label: "Temperatura (°C)",
            data: historialTemp,
            borderColor: "#ff5757",
            borderWidth: 2,
            fill: false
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

    Object.keys(data).forEach(key => {
        historialFechas.push(key.replace("_", " "));
        historialNivel.push(data[key].nivelAgua);
        historialHumedad.push(data[key].humedad);
        historialTemp.push(data[key].temperatura);
    });

    graficoNivel.update();
    graficoHumedad.update();
    graficoTemp.update();
});

// === FUNCIÓN DE ENVÍO A TELEGRAM ===
function enviar_telegram() {
    const mensaje = "Este es un mensaje de prueba para Telegram";  // Asegúrate de que solo se declare una vez

    const url = `https://api.telegram.org/bot8237174569:AAG9iNTD5zdo42dluWGnKuYEdA2uCfLw7ww/sendMessage`;  // Asegúrate de que este es el token correcto.
    const params = {
        chat_id: "-1003389898141",  // Asegúrate de que este es el chat_id correcto (debe ser tu ID o el del grupo).
        text: mensaje,
    };

    fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
    })
    .then(response => response.json()) // Convertir la respuesta en formato JSON
    .then(data => {
        console.log("Mensaje enviado a Telegram:", data); // Ver la respuesta completa
    })
    .catch(error => {
        console.error("Error al enviar el mensaje a Telegram:", error);
    });
}

// Llamada a la función para probar el envío
enviar_telegram();
