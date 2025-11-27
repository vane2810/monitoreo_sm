import serial
import requests
import time
import datetime

# === CONFIGURACIÓN DEL PUERTO SERIAL ===
ARDUINO_PORT = "COM3"   # Cambiar si usas otro puerto
BAUD_RATE = 9600

# === URL DE FIREBASE ===
FIREBASE_URL = "https://monitoreolluviassm-default-rtdb.firebaseio.com/"

# === CONECTAR AL ARDUINO ===
print("Conectando al Arduino en COM3 ...")

arduino = serial.Serial(ARDUINO_PORT, BAUD_RATE, timeout=2)
time.sleep(2)

print("Conexión establecida. Leyendo datos...\n")

def enviar_firebase(ruta, datos):
    """Envía datos al nodo indicado de Firebase usando PATCH."""
    try:
        res = requests.patch(f"{FIREBASE_URL}{ruta}.json", json=datos)
        if res.status_code == 200:
            print(f"✓ Datos enviados a /{ruta}")
        else:
            print("Error al enviar:", res.text)
    except Exception as e:
        print("Excepción:", e)

while True:
    linea = arduino.readline().decode(errors="ignore").strip()

    if linea == "":
        continue

    print("Recibido:", linea)

    # === DETECTAR LECTURAS FINALES DEL ARDUINO ===
    if "Temperatura:" in linea:
        temp = float(linea.split(":")[1].replace("°C", "").strip())
    if "Humedad:" in linea:
        hum = float(linea.split(":")[1].replace("%", "").strip())
    if "Nivel de agua:" in linea:
        nivel = float(linea.split(":")[1].replace("%", "").strip())

        # Ya tenemos las tres lecturas → enviar a Firebase
        datos = {
            "temperatura": temp,
            "humedad": hum,
            "nivelAgua": nivel
        }

        print("\nPaquete listo:", datos)

        # === 1. ENVIAR A /registros/actual ===
        enviar_firebase("registros/actual", datos)

        # === 2. ENVIAR AL HISTORIAL ===
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
        enviar_firebase(f"registros/historial/{timestamp}", datos)

        print()
