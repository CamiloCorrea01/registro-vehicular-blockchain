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

# --- PASO 2: Esperar a que Fabric CA esté healthy ---
FABRIC_CA_CONTAINERS=("registro-vehicular-blockchain-ca_org1-1" "registro-vehicular-blockchain-ca_org2-1" "registro-vehicular-blockchain-ca_orderer-1")

echo "⏳ Esperando a que los contenedores de Fabric CA estén saludables..."
for CA in "${FABRIC_CA_CONTAINERS[@]}"; do
    until [ "$(docker inspect -f '{{.State.Health.Status}}' $CA 2>/dev/null)" == "healthy" ]; do
        echo "Contenedor $CA aún no está healthy, esperando..."
        sleep 2
    done
    echo "✅ $CA está healthy"
done

# --- PASO 3: Esperar a que los archivos de configuración de Fabric estén listos ---
FABRIC_KEY_FILE="/app/blockchain/fabric/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/admin_key.pem"

echo "⏳ Esperando a que los archivos de configuración de Fabric estén listos..."
until [ -f "$FABRIC_KEY_FILE" ]; do
    echo "Archivos de configuración de Fabric no encontrados, reintentando..."
    sleep 2
done
echo "✅ Archivos de configuración de Fabric encontrados."

# --- PASO 4: Esperar a que los archivos de configuración de Ethereum estén listos ---
ETH_PRIVATE_KEY_FILE="/app/blockchain/ethereum/private_key.txt"
ETH_CONTRACT_ADDR_FILE="/app/blockchain/ethereum/contract_address.txt"

echo "⏳ Esperando a que los archivos de configuración de Ethereum estén listos..."
until [ -f "$ETH_PRIVATE_KEY_FILE" ] && [ -f "$ETH_CONTRACT_ADDR_FILE" ]; do
    echo "Archivos de configuración de Ethereum no encontrados, reintentando..."
    sleep 2
done
echo "✅ Archivos de configuración de Ethereum encontrados."

# --- PASO 5: Cargar variables de entorno ---
export ETHEREUM_PRIVATE_KEY=$(cat $ETH_PRIVATE_KEY_FILE)
export ETHEREUM_CONTRACT_ADDRESS=$(cat $ETH_CONTRACT_ADDR_FILE)

echo "🔑 Clave privada de Ethereum: $ETHEREUM_PRIVATE_KEY"
echo "📜 Dirección del contrato de Ethereum: $ETHEREUM_CONTRACT_ADDRESS"

# --- PASO 6: Instalar dependencias y levantar backend ---
echo "📦 Instalando dependencias de backend (si es necesario)..."
npm install

echo "⚡ Iniciando backend..."
exec npm start
