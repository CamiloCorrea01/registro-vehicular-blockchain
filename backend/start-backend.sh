#!/bin/bash
set -e
set -o pipefail

echo "🚀 Iniciando backend..."

# --- PASO 1: Esperar a que Ethereum esté listo ---
ETHEREUM_HOST="ethereum"
ETHEREUM_PORT=8545

echo "⏳ Esperando a que Ethereum esté listo en $ETHEREUM_HOST:$ETHEREUM_PORT..."
until nc -z $ETHEREUM_HOST $ETHEREUM_PORT; do
    echo "Ethereum no está disponible, reintentando..."
    sleep 2
done
echo "✅ Ethereum está listo."

# --- PASO 2: Esperar a que los archivos de configuración de Fabric estén listos ---
# La ruta del keystore de Fabric para la Org1 Admin.
FABRIC_KEY_DIR="/app/fabric/crypto-config/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/"

echo "⏳ Esperando a que los archivos de configuración de Fabric estén listos..."
# Usar `find` para encontrar el archivo con un nombre aleatorio
until find "$FABRIC_KEY_DIR" -type f -name "*_sk" | grep -q .; do
    echo "Archivos de configuración de Fabric no encontrados, reintentando..."
    sleep 2
done
echo "✅ Archivos de configuración de Fabric encontrados."

# Establecer la variable de entorno para la clave privada
export FABRIC_PRIVATE_KEY_PATH=$(find "$FABRIC_KEY_DIR" -type f -name "*_sk" | head -n 1)

# --- PASO 3: ... (El resto del script sin cambios) ---
ETH_PRIVATE_KEY_FILE="/app/blockchain/ethereum/private_key.txt"
ETH_CONTRACT_ADDR_FILE="/app/blockchain/ethereum/contract_address.txt"

echo "⏳ Esperando a que los archivos de configuración de Ethereum estén listos..."
until [ -f "$ETH_PRIVATE_KEY_FILE" ] && [ -f "$ETH_CONTRACT_ADDR_FILE" ]; do
    echo "Archivos de configuración de Ethereum no encontrados, reintentando..."
    sleep 2
done
echo "✅ Archivos de configuración de Ethereum encontrados."

# --- PASO 4: Cargar variables de entorno ---
export ETHEREUM_PRIVATE_KEY=$(cat $ETH_PRIVATE_KEY_FILE)
export ETHEREUM_CONTRACT_ADDRESS=$(cat $ETH_CONTRACT_ADDR_FILE)
export CORE_PEER_TLS_ROOTCERT_FILE="/app/fabric/crypto-config/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt"
export CORE_PEER_ADDRESS="peer0.org1.example.com:7051"
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_MSPCONFIGPATH="/app/fabric/crypto-config/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp"
export ORDERER_CA="/app/fabric/crypto-config/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

echo "🔑 Clave privada de Ethereum: $ETHEREUM_PRIVATE_KEY"
echo "📜 Dirección del contrato de Ethereum: $ETHEREUM_CONTRACT_ADDRESS"

# --- PASO 5: Instalar dependencias y levantar backend ---
echo "📦 Instalando dependencias de backend (si es necesario)..."
npm install

echo "⚡ Iniciando backend..."
exec npm start