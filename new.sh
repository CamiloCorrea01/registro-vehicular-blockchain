#!/bin/bash
set -e

# --- VARIABLES ---
FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}
INSTALL_SCRIPT_URL="https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh"

# Carpeta de trabajo → dentro de registro-vehicular-blockchain
WORK_DIR="$HOME/registro-vehicular-blockchain/fabric-setup"
FABRIC_SAMPLES_DIR="$WORK_DIR/fabric-samples"
NETWORK_DIR="$FABRIC_SAMPLES_DIR/test-network"

echo "--- Iniciando la configuración de Fabric ---"

# --- Paso 1: Crear y preparar el directorio de trabajo ---
echo "🧹 Limpiando y creando directorio de trabajo en $WORK_DIR..."
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"
cd "$WORK_DIR"

# --- Paso 2: Descargar el script de instalación ---
echo "⬇️ Descargando el script de instalación de Fabric..."
curl -sSLO "$INSTALL_SCRIPT_URL"
chmod +x install-fabric.sh

# --- Paso 3: Ejecutar el script de instalación para obtener todo ---
echo "🚀 Ejecutando el instalador para descargar samples, binarios y Docker..."
./install-fabric.sh --fabric-version ${FABRIC_VERSION} --ca-version ${FABRIC_CA_VERSION} binary samples docker

# --- Paso 4: Verificar las rutas y desplegar la red ---
if [ ! -d "$NETWORK_DIR" ]; then
  echo "❌ Error: La carpeta 'test-network' no se encontró. Falló la descarga."
  exit 1
fi

cd "$NETWORK_DIR"

echo "🧹 Eliminando red anterior..."
./network.sh down || true

echo "🚀 Levantando la red Fabric y creando el canal 'mychannel'..."
./network.sh up createChannel -c mychannel -ca

# --- Paso 5: Desplegar el chaincode ---
CHAINCODE_DIR="$FABRIC_SAMPLES_DIR/asset-transfer-basic/chaincode-go"
echo "📦 Desplegando el chaincode 'basic'..."
./network.sh deployCC -ccn basic -ccp "$CHAINCODE_DIR" -ccl go

# --- Paso 6: Verificación y mensaje final ---
echo "✅ Red Fabric y chaincode 'basic' listos."
echo "🎯 Para interactuar, ve a la carpeta '$NETWORK_DIR' y usa los comandos de Fabric."
echo "👉 Para entrar al CLI del peer: docker exec -it peer0.org1.example.com bash"
