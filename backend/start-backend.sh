#!/bin/bash

set -e

# Esperar a que Ethereum esté disponible
echo "Esperando a que Ethereum esté listo..."
until nc -z ethereum 8545; do
    sleep 1
done
echo "Ethereum está listo."

# TODO: Este método con docker logs no funcionará dentro del contenedor
#       porque no tienes el binario docker ahí. Lo ideal es obtener estos datos por RPC.
echo "Obteniendo datos de contrato (este paso debe adaptarse a RPC en producción)..."
PRIVATE_KEY=""
CONTRACT_ADDRESS=""

# Si aún así quieres dejarlo temporalmente:
# PRIVATE_KEY=$(grep -m 1 "Private Key:" /tmp/ethereum.log | awk '{print $3}')
# CONTRACT_ADDRESS=$(grep -m 1 "Contrato address:" /tmp/ethereum.log | awk '{print $3}')

export ETHEREUM_PRIVATE_KEY=$PRIVATE_KEY
export ETHEREUM_CONTRACT_ADDRESS=$CONTRACT_ADDRESS

echo "Clave privada de Ethereum obtenida: $ETHEREUM_PRIVATE_KEY"
echo "Dirección del contrato de Ethereum obtenida: $ETHEREUM_CONTRACT_ADDRESS"

# Navegar al directorio del backend
cd /workspace/backend


# Instalar dependencias si faltan
if [ ! -d "node_modules" ] || [ ! -f "node_modules/dotenv/package.json" ]; then
    echo "Instalando dependencias de backend..."
    npm install
fi

# Iniciar backend
echo "Iniciando aplicación backend..."
exec npm start
