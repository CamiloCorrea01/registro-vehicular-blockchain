#!/bin/bash

set -e

echo "🚀 Iniciando red Hyperledger Fabric..."

# Clonar fabric-samples si no existe
if [ ! -d "/workspace/fabric-samples" ]; then
  git clone https://github.com/hyperledger/fabric-samples.git /workspace/fabric-samples
fi

cd /workspace/fabric-samples/test-network

# Agregar PATH para encontrar binarios
export PATH="/workspace/fabric-bin/bin:$PATH"

# Iniciar la red de prueba
./network.sh up -s

echo "✅ Red Fabric levantada con éxito."
