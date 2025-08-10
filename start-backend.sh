#!/bin/bash

# Esperar a que el servicio de Ethereum esté disponible y el contrato desplegado
echo "Esperando a que Ethereum esté listo y el contrato desplegado..."
# nc -z verifica si el puerto está abierto. docker logs lee la salida del contenedor.
until nc -z ethereum 8545; do
    sleep 1
done
echo "Ethereum está listo."
echo "Esperando a que el contrato se despliegue..."
# La logica para extraer la clave privada y la direccion del contrato se mantienen igual
PRIVATE_KEY=$(docker logs registro-vehicular-blockchain-ethereum-1 2>&1 | grep "Private Key:" | head -n 1 | awk '{print $3}')

# Extraer la dirección del contrato de los logs de Ethereum
CONTRACT_ADDRESS=$(docker logs registro-vehicular-blockchain-ethereum-1 2>&1 | grep "Contrato address:" | head -n 1 | awk '{print $3}')

# Exportar las claves como variables de entorno
export ETHEREUM_PRIVATE_KEY=$PRIVATE_KEY
export ETHEREUM_CONTRACT_ADDRESS=$CONTRACT_ADDRESS

echo "Clave privada de Ethereum obtenida: $ETHEREUM_PRIVATE_KEY"
echo "Dirección del contrato de Ethereum obtenida: $ETHEREUM_CONTRACT_ADDRESS"

# --- Líneas agregadas para iniciar la aplicación Node.js ---
# Navega a la carpeta del backend para que 'npm start' funcione correctamente.
echo "Navegando al directorio del backend..."
cd /workspace/backend
echo "Iniciando la aplicación backend..."
# El comando 'exec' reemplaza el proceso de shell actual con el de Node.js,
# lo que es una buena práctica en Docker.
exec npm start
