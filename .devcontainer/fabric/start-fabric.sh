#!/bin/bash

set -e

echo "🚀 Iniciando red de Hyperledger Fabric..."

cd /workspace/fabric-samples/test-network

./network.sh up createChannel -ca

# Esperar un poco por la generación de archivos
sleep 5

# Ruta del archivo de conexión
SOURCE=/workspace/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json

# Ruta de destino (la carpeta esperada por el backend)
DEST=/app/backend/blockchain/fabric

# Crear carpeta si no existe
mkdir -p "$DEST"

# Copiar archivo de conexión
cp "$SOURCE" "$DEST"

echo "✅ Archivo de conexión copiado a: $DEST"
