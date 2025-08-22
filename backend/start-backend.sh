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
# Este archivo es generado por el script de Fabric.
FABRIC_KEY_FILE="/app/blockchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/admin_key.pem"

echo "⏳ Esperando a que los archivos de configuración de Fabric estén listos..."
# El bucle espera hasta que el archivo de la clave privada de admin se genere y sea accesible.
until [ -f "$FABRIC_KEY_FILE" ]; do
    echo "Archivos de configuración de Fabric no encontrados, reintentando..."
    sleep 2
done
echo "✅ Archivos de configuración de Fabric encontrados."

# --- PASO 3: Esperar a que los archivos de configuración de Ethereum estén listos ---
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

echo "🔑 Clave privada de Ethereum: $ETHEREUM_PRIVATE_KEY"
echo "📜 Dirección del contrato de Ethereum: $ETHEREUM_CONTRACT_ADDRESS"

# --- PASO 5: Instalar dependencias y levantar backend ---
echo "📦 Instalando dependencias de backend (si es necesario)..."
npm install

echo "⚡ Iniciando backend..."
exec npm start
