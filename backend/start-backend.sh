#!/bin/bash

# Aborta inmediatamente si un comando falla.
set -e

# --- PASO 1: Esperar a que los servicios de blockchain estén disponibles ---

# Esperar a que Ethereum esté listo en el puerto 8545 (del servicio 'ethereum')
# Se corrige el puerto de espera a 8545 para que coincida con la configuración de Hardhat.
echo "Esperando a que Ethereum esté listo en el puerto 8545..."
until nc -z ethereum 8545; do
    echo "Ethereum no está disponible, reintentando..."
    sleep 2
done
echo "Ethereum está listo."

# Esperar a que Fabric esté disponible en el puerto 7051 (del servicio 'fabric-setup')
echo "Esperando a que Fabric esté listo..."
until nc -z fabric-setup 7054; do
    echo "Fabric no está disponible, reintentando..."
    sleep 2
done
echo "Fabric está listo."

# --- PASO 2: Esperar a que los archivos de configuración se generen ---

# El script esperará activamente a que existan los archivos de claves antes de continuar.
echo "Esperando los archivos de configuración de Ethereum..."
until [ -f "/app/blockchain/ethereum/private_key.txt" ] && [ -f "/app/blockchain/ethereum/contract_address.txt" ]; do
    echo "Archivos de configuración de Ethereum no encontrados, reintentando..."
    sleep 2
done
echo "Archivos de configuración de Ethereum encontrados."

# Esperamos que los archivos de Fabric se generen en la ruta correcta.
echo "Esperando los archivos de configuración de Fabric..."
until [ -f "/app/blockchain/fabric/organizations/peer/admin_key.pem" ]; do
    echo "Archivos de configuración de Fabric no encontrados, reintentando..."
    sleep 2
done
echo "Archivos de configuración de Fabric encontrados."

# --- PASO 3: Cargar las variables de entorno desde los archivos ---

echo "Cargando claves y direcciones desde los archivos..."
export ETHEREUM_PRIVATE_KEY=$(cat /app/blockchain/ethereum/private_key.txt)
export ETHEREUM_CONTRACT_ADDRESS=$(cat /app/blockchain/ethereum/contract_address.txt)

echo "Clave privada de Ethereum obtenida: $ETHEREUM_PRIVATE_KEY"
echo "Dirección del contrato de Ethereum obtenida: $ETHEREUM_CONTRACT_ADDRESS"

# --- PASO 4: Instalar dependencias e iniciar el backend ---

echo "Iniciando aplicación backend..."
exec npm start
