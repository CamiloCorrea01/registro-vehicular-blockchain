#!/bin/bash
set -e

# Versiones por defecto, puedes ajustarlas si es necesario.
FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}

echo "--- Iniciando configuración de Fabric en entorno local ---"

# --- PASO 1: Limpieza de Hyperledger Fabric Samples ---
# Esto garantiza que cualquier instalación anterior no interfiera.
if [ -d "fabric-setup" ]; then
    echo "Eliminando la carpeta 'fabric-setup' y sus contenidos para una instalación limpia..."
    sudo rm -rf fabric-setup
fi

echo "Clonando el repositorio 'hyperledger/fabric-samples.git'..."
mkdir -p fabric-setup
git clone https://github.com/hyperledger/fabric-samples.git fabric-setup/fabric-samples
echo "Clonación completa."

# --- PASO 2: Limpiar y descargar binarios de Fabric ---
# Navegar a la carpeta de la red de prueba para ejecutar el comando de limpieza.
echo "Navegando a la red de prueba para limpiar cualquier ejecución anterior..."
cd fabric-setup/fabric-samples/test-network

# Detener y eliminar contenedores y artefactos para una instalación limpia.
# El comando 'down' también limpiará los archivos criptográficos.
./network.sh down || true

# Volver a la carpeta principal de 'fabric-samples' para la instalación.
echo "Navegando a la carpeta de Fabric Samples para la instalación de binarios..."
cd ..

# Descargar el script de instalación si no existe.
if [ ! -f "install-fabric.sh" ]; then
    echo "Descargando script de instalación de Fabric..."
    curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh && chmod +x install-fabric.sh
fi

# Ejecutar la instalación de los binarios.
echo "Ejecutando la instalación de binarios de Fabric y Fabric-CA (versiones: ${FABRIC_VERSION} y ${FABRIC_CA_VERSION})..."
./install-fabric.sh -f ${FABRIC_VERSION} -c ${FABRIC_CA_VERSION} binary || true

# --- PASO 3: Levantar la red de Fabric y crear el canal ---
echo "Navegando a la red de prueba para levantarla..."
cd test-network

echo "Levantando la red Fabric y creando el canal..."
./network.sh up createChannel -ca

# --- PASO 4: Desplegar los chaincodes ---
echo "Desplegando el contrato básico 'basic'..."
./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-go -ccv 1.0 -ccs 1 -ccw true

echo "Ejecutando el script de despliegue del contrato 'propietarioPrivate'..."
# La ruta se asume desde el directorio 'test-network'
cd ../../blockchain/fabric/chaincode/propietarioPrivate
bash -x deploy_chaincode.sh

# --- PASO 5: Verificación y finalización ---
echo "Verificando contenedores de Docker de Fabric:"
docker ps -a
echo "--- Configuración y despliegue de Fabric completado ---"
