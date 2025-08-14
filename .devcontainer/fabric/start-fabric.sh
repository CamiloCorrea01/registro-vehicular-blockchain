#!/bin/bash
set -ex # La 'x' hace que bash imprima cada comando antes de ejecutarlo. Esto es CRUCIAL para la depuración.

# Definición de variables
FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}
FABRIC_SAMPLES_DIR="/workspace/fabric-samples"
CUSTOM_CHAINCODE_DIR="/workspace/blockchain/fabric/chaincode/propietarioPrivate"

echo "--- Iniciando configuración de Fabric dentro de Docker ---"

# --- PASO 1: Limpieza de la Red de Prueba y Docker ---
echo "✅ Iniciando fase de limpieza."

echo "Verificando si la carpeta de 'fabric-samples' existe para su eliminación..."
if [ -d "$FABRIC_SAMPLES_DIR" ]; then
    echo "-> Se encontró el directorio '$FABRIC_SAMPLES_DIR'. Procediendo a eliminarlo."
    rm -rf "$FABRIC_SAMPLES_DIR"
    echo "-> Directorio 'fabric-samples' eliminado."
else
    echo "-> El directorio '$FABRIC_SAMPLES_DIR' no existe. Saltando la eliminación."
fi

echo "✅ Limpieza de directorios completada."

# --- PASO 2: Clonación y Descarga de Hyperledger Fabric Samples ---
echo "✅ Iniciando clonación del repositorio de 'fabric-samples'."
if ! git clone https://github.com/hyperledger/fabric-samples.git "$FABRIC_SAMPLES_DIR"; then
    echo "--- ERROR: Fallo al clonar el repositorio de 'fabric-samples'. Revisa tu conexión a Internet o el URL del repositorio. ---"
    exit 1
fi
echo "✅ Clonación completa."

echo "✅ Navegando al directorio de 'fabric-samples' para descargar binarios."
if ! cd "$FABRIC_SAMPLES_DIR"; then
    echo "--- ERROR: No se pudo cambiar al directorio '$FABRIC_SAMPLES_DIR'. El script se detiene. ---"
    exit 1
fi

echo "✅ Descargando el script de instalación de Fabric si es necesario."
if [ ! -f "install-fabric.sh" ]; then
    echo "-> El script no existe. Descargándolo ahora."
    curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh
    chmod +x install-fabric.sh
    echo "-> Script de instalación descargado y permisos actualizados."
fi

echo "✅ Ejecutando la instalación de binarios y Docker (versiones: ${FABRIC_VERSION} y ${FABRIC_CA_VERSION})."
if ! ./install-fabric.sh -f ${FABRIC_VERSION} -c ${FABRIC_CA_VERSION} binary docker; then
    echo "--- ERROR: Fallo en la descarga e instalación de binarios y Docker. Revisa los logs de 'install-fabric.sh' para más detalles. ---"
    exit 1
fi
echo "✅ Binarios de Fabric y imágenes de Docker descargadas."

# --- PASO 3: Levantar la red de Fabric y crear el canal ---
echo "✅ Navegando a la red de prueba para levantarla."
if ! cd "$FABRIC_SAMPLES_DIR/test-network"; then
    echo "--- ERROR: No se pudo cambiar al directorio 'test-network'. El script se detiene. ---"
    exit 1
fi

echo "✅ Limpiando cualquier red Fabric previa (network.sh down)."
./network.sh down || true

echo "✅ Levantando la red Fabric y creando el canal 'mychannel'."
if ! ./network.sh up createChannel -ca -i; then
    echo "--- ERROR: Fallo al levantar la red de Fabric. Revisa los logs detalladamente para más información. ---"
    exit 1
fi
echo "✅ La red de Fabric y el canal 'mychannel' se han levantado exitosamente."

# --- NUEVO: Esperar a que Fabric esté operativo ---
echo "⏳ Esperando a que Fabric esté listo para recibir conexiones..."
MAX_RETRIES=20
RETRY_COUNT=0
until docker exec cli peer channel list &>/dev/null; do
    sleep 3
    RETRY_COUNT=$((RETRY_COUNT+1))
    echo "Intento $RETRY_COUNT de $MAX_RETRIES..."
    if [ "$RETRY_COUNT" -ge "$MAX_RETRIES" ]; then
        echo "❌ Fabric no se levantó a tiempo."
        docker logs peer0.org1.example.com
        exit 1
    fi
done
echo "✅ Fabric está operativo."

# --- PASO 4: Desplegar los chaincodes ---
echo "✅ Desplegando el contrato básico 'basic'."
if ! ./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-go -ccv 1.0 -ccs 1 -ccw true; then
    echo "--- ERROR: Fallo al desplegar el chaincode 'basic'. Revisa los logs. ---"
    exit 1
fi
echo "✅ Chaincode 'basic' desplegado exitosamente."

echo "✅ Ejecutando el script de despliegue del contrato 'propietarioPrivate'."
if [ -d "$CUSTOM_CHAINCODE_DIR" ]; then
    if ! cd "$CUSTOM_CHAINCODE_DIR"; then
        echo "--- ERROR: No se pudo cambiar al directorio '$CUSTOM_CHAINCODE_DIR'. El script se detiene. ---"
        exit 1
    fi
    bash -x deploy_chaincode.sh
else
    echo "--- ADVERTENCIA: El directorio del chaincode personalizado no existe ($CUSTOM_CHAINCODE_DIR). Saltando el despliegue. ---"
fi

# --- PASO 5: Verificación y finalización ---
echo "✅ Verificando contenedores de Docker de Fabric:"
docker ps -a
echo "✅ --- Configuración y despliegue de Fabric completado exitosamente ---"

# Mantener el contenedor activo.
tail -f /dev/null