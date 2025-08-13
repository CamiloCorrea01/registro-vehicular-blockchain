#!/bin/bash
set -e

FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}

echo "--- Iniciando configuración de Fabric dentro de Docker ---"

# --- PASO 1: Limpieza y Clonación de Hyperledger Fabric Samples ---
# Usamos una ruta absoluta para evitar errores.
FABRIC_SAMPLES_DIR="/workspace/fabric-samples"

# Verificamos si la carpeta 'fabric-samples' existe y la eliminamos para una instalación limpia.
# if [ -d "$FABRIC_SAMPLES_DIR" ]; then
#     echo "Eliminando la carpeta 'fabric-samples' y sus contenidos para una instalación limpia..."
#     sudo rm -rf /workspace/fabric-samples
# fi

echo "Clonando el repositorio 'hyperledger/fabric-samples.git'..."
git clone https://github.com/hyperledger/fabric-samples.git "$FABRIC_SAMPLES_DIR"
echo "Clonación completa."

# --- PASO 2: Descargar binarios de Fabric ---
cd "$FABRIC_SAMPLES_DIR"

# Descargar el script de instalación si no existe.
if [ ! -f "install-fabric.sh" ]; then
    echo "Descargando script de instalación de Fabric..."
    curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh && chmod +x install-fabric.sh
fi

# Ejecutar la instalación de los binarios y las imágenes de Docker.
echo "Ejecutando la instalación de Fabric y Fabric-CA (versiones: ${FABRIC_VERSION} y ${FABRIC_CA_VERSION})..."
./install-fabric.sh -f ${FABRIC_VERSION} -c ${FABRIC_CA_VERSION} binary docker || true

# --- PASO 3: Levantar la red de Fabric y crear el canal ---
echo "Navegando a la red de prueba para levantarla..."
cd "$FABRIC_SAMPLES_DIR/test-network"

echo "Descargando la red Fabric si hay alguna..."
./network.sh down || true

echo "Levantando la red Fabric y creando el canal..."
./network.sh up createChannel -ca

# --- PASO 4: Desplegar los chaincodes ---
echo "Desplegando el contrato básico 'basic'..."
./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-go -ccv 1.0 -ccs 1 -ccw true

echo "Ejecutando el script de despliegue del contrato 'propietarioPrivate'..."
# Asegúrate de que esta ruta sea correcta para tu proyecto.
CUSTOM_CHAINCODE_DIR="/workspace/blockchain/fabric/chaincode/propietarioPrivate"
cd "$CUSTOM_CHAINCODE_DIR"
bash -x deploy_chaincode.sh

# --- PASO 5: Verificación y finalización ---
echo "Verificando contenedores de Docker de Fabric:"
docker ps -a
echo "--- Configuración y despliegue de Fabric completado ---"

# Mantener el contenedor activo.
tail -f /dev/null
