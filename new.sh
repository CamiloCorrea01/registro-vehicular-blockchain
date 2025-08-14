#!/bin/bash
set -e

# 📌 Variables de versión
export FABRIC_VERSION=2.5.5
export FABRIC_CA_VERSION=1.5.9

# 📌 Detectar carpeta fabric-samples automáticamente
FABRIC_SAMPLES_DIR=$(find /home /workspaces $HOME -type d -name "fabric-samples" 2>/dev/null | head -n 1)

# 📌 Si no existe, descargarla en $HOME
if [ -z "$FABRIC_SAMPLES_DIR" ]; then
  FABRIC_SAMPLES_DIR="$HOME/fabric-samples"
  echo "❌ No se encontró la carpeta fabric-samples. Descargando..."
  curl -sSL https://bit.ly/2ysbOFE | bash -s -- $FABRIC_VERSION $FABRIC_CA_VERSION
fi

NETWORK_DIR="$FABRIC_SAMPLES_DIR/test-network"
CHAINCODE_DIR="$FABRIC_SAMPLES_DIR/asset-transfer-basic/chaincode-go"

# 📌 Verificar rutas
if [ ! -d "$NETWORK_DIR" ]; then
  echo "❌ No se encontró test-network en $NETWORK_DIR"
  exit 1
fi
if [ ! -d "$CHAINCODE_DIR" ]; then
  echo "❌ No se encontró chaincode-go en $CHAINCODE_DIR"
  exit 1
fi

cd "$NETWORK_DIR"

# 📌 Limpiar red previa
echo "🧹 Eliminando red anterior..."
./network.sh down

# 📌 Instalar binarios e imágenes correctas
echo "⬇️ Instalando binarios e imágenes Fabric $FABRIC_VERSION..."
../install-fabric.sh binary docker

# 📌 Levantar red y crear canal
echo "🚀 Levantando red Fabric y creando canal..."
./network.sh up createChannel -c mychannel -ca

# 📌 Desplegar chaincode básico (fix VCS Go)
echo "📦 Desplegando chaincode básico..."
export GOFLAGS="-buildvcs=false"
./network.sh deployCC -ccn basic -ccp "$CHAINCODE_DIR" -ccl go

# 📌 Verificar canales
echo "✅ Verificando canales en peer0.org1..."
docker exec peer0.org1.example.com peer channel list

echo "🎯 Red Fabric lista en canal 'mychannel'."
echo "👉 Para interactuar: docker exec -it cli bash"
