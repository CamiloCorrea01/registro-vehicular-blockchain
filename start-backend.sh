#!/bin/bash

# Esperar a que el servicio de Ethereum esté disponible y el contrato desplegado
echo "Esperando a que Ethereum esté listo y el contrato desplegado..."
# nc -z verifica si el puerto está abierto. docker logs lee la salida del contenedor.
until nc -z ethereum 8545 && docker logs registro-vehicular-blockchain-ethereum-1 2>&1 | grep "RegistroVehicularPublico desplegado"; do
  sleep 1
done
echo "Ethereum está listo y el contrato desplegado."

# Extraer la clave privada de los logs de Ethereum
PRIVATE_KEY=$(docker logs registro-vehicular-blockchain-ethereum-1 2>&1 | grep "Private Key:" | head -n 1 | awk '{print $3}')

# Extraer la dirección del contrato de los logs de Ethereum
CONTRACT_ADDRESS=$(docker logs registro-vehicular-blockchain-ethereum-1 2>&1 | grep "Contrato address:" | head -n 1 | awk '{print $3}')

# Exportar las claves como variables de entorno
export ETHEREUM_PRIVATE_KEY=$PRIVATE_KEY
export ETHEREUM_CONTRACT_ADDRESS=$CONTRACT_ADDRESS

echo "Clave privada de Ethereum obtenida: $ETHEREUM_PRIVATE_KEY"
echo "Dirección del contrato de Ethereum obtenida: $ETHEREUM_CONTRACT_ADDRESS"

# Iniciar la aplicación backend
exec npm start