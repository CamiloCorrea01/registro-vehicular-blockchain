#!/bin/bash
set -e

# =========================
# CONFIGURACIÓN DE FABRIC
# =========================
FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}
INSTALL_SCRIPT_URL="https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh"

# Detectar la raíz del proyecto dinámicamente (donde está este script)
PROJECT_ROOT="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
WORK_DIR="$PROJECT_ROOT/fabric-setup"
FABRIC_SAMPLES_DIR="$WORK_DIR/fabric-samples"
NETWORK_DIR="$FABRIC_SAMPLES_DIR/test-network"

echo "============================"
echo "🚀 Iniciando red Hyperledger Fabric"
echo "============================"

# --- Paso 1: Preparar directorios ---
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"
cd "$WORK_DIR"

# --- Paso 2: Descargar instalador y binarios ---
curl -sSLO "$INSTALL_SCRIPT_URL"
chmod +x install-fabric.sh
./install-fabric.sh --fabric-version ${FABRIC_VERSION} --ca-version ${FABRIC_CA_VERSION} binary samples docker

# --- Paso 3: Iniciar red y canal ---
cd "$NETWORK_DIR"
./network.sh down || true
./network.sh up createChannel -c mychannel -ca

# --- Paso 4: Desplegar tu chaincode propietarioPrivate ---
CHAINCODE_DIR="$PROJECT_ROOT/blockchain/fabric/chaincode/propietarioPrivate"
echo "📦 Desplegando chaincode propietarioPrivate desde: $CHAINCODE_DIR"

rm -f "$CHAINCODE_DIR"/*.tar.gz || true
./network.sh deployCC -ccn propietario -ccp "$CHAINCODE_DIR" -ccl go

echo "✅ Red Fabric lista con chaincode propietarioPrivate"


# =========================
# CONFIGURACIÓN DE ETHEREUM
# =========================
echo "============================"
echo "🚀 Iniciando red Ethereum (Hardhat)"
echo "============================"

cd "$PROJECT_ROOT/blockchain/ethereum"
npm install

# Arranca Hardhat en segundo plano
npx hardhat node > hardhat.log 2>&1 &
PID=$!
echo $PID > hardhat.pid

# Esperar a que puerto 8545 esté abierto
echo "⏳ Esperando a que Hardhat levante en 127.0.0.1:8545..."
until curl -s http://127.0.0.1:8545 >/dev/null 2>&1; do
  sleep 2
  echo "Esperando..."
done
echo "✅ Hardhat node levantado."

# Guardar la private key de la primera cuenta en archivo
FIRST_KEY=$(grep -A1 "Private Keys" hardhat.log | tail -n1 | tr -d '[:space:]')
echo "$FIRST_KEY" > ../private_key.txt

# Desplegar contrato y capturar dirección
DEPLOY_OUTPUT=$(npx hardhat run scripts/deploy.js --network localhost)
echo "$DEPLOY_OUTPUT" | tee deploy.log

CONTRACT_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oE "0x[a-fA-F0-9]{40}" | head -n1)
echo "$CONTRACT_ADDRESS" > ../contract_address.txt

echo "✅ Ethereum Hardhat listo y contrato desplegado en $CONTRACT_ADDRESS"

# ACTUALIZAR .ENV DE BACKEND
# =========================
echo "============================"
echo "⚙️  Actualizando archivo .env de backend"
echo "============================"

BACKEND_ENV="$PROJECT_ROOT/backend/.env"

# Función para actualizar o añadir variables
update_env_var() {
  local key=$1
  local value=$2
  if grep -q "^$key=" "$BACKEND_ENV"; then
    # Si ya existe, lo reemplazamos
    sed -i "s|^$key=.*|$key=$value|" "$BACKEND_ENV"
  else
    # Si no existe, lo añadimos
    echo "$key=$value" >> "$BACKEND_ENV"
  fi
}

update_env_var "USE_BLOCKCHAIN_MOCKS" "false"
update_env_var "ETHEREUM_CONTRACT_ADDRESS" "0x5FbDB2315678afecb367f032d93F642f64180aa3"
update_env_var "ETHEREUM_NODE_URL" "http://localhost:8545"
update_env_var "ETHEREUM_PRIVATE_KEY" "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
update_env_var "FABRIC_GATEWAY_PEER_TLS_ROOT_CERT_PATH" "/home/correafuentes_cristian/registro-vehicular-blockchain/fabric-setup/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt"
update_env_var "FABRIC_CHAINCODE_NAME" "propietario"

echo "✅ backend/.env actualizado con variables dinámicas de Ethereum y Fabric"