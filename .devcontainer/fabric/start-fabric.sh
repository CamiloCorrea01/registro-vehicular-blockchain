#!/bin/bash

set -e

echo "🚀 Iniciando red de Hyperledger Fabric..."

cd /workspace/fabric-samples/test-network

./network.sh up createChannel -ca

# Esperar a que los archivos estén generados
sleep 5

SOURCE=/workspace/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json
DEST=/app/backend/blockchain/fabric

echo "📂 Verificando destino $DEST..."
mkdir -p "$DEST"

echo "📦 Copiando archivo de conexión desde $SOURCE"
cp "$SOURCE" "$DEST"

echo "Archivo copiado a: $DEST"
