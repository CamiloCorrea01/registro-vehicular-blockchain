#!/bin/bash
set -ex

# --- VARIABLES ---
FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}
FABRIC_SAMPLES_DIR="/workspace/fabric-samples"
CUSTOM_CHAINCODE_DIR="/workspace/blockchain/fabric/chaincode/propietarioPrivate"

echo "--- Iniciando configuración de Fabric dentro de Docker ---"

# --- PASO 1: Limpieza de la red y directorios ---
echo "✅ Limpieza inicial"
if [ -d "$FABRIC_SAMPLES_DIR" ]; then
    echo "-> Eliminando '$FABRIC_SAMPLES_DIR'"
    rm -rf "$FABRIC_SAMPLES_DIR"
fi

# --- PASO 2: Clonar fabric-samples y descargar binarios ---
echo "✅ Clonando fabric-samples..."
git clone https://github.com/hyperledger/fabric-samples.git "$FABRIC_SAMPLES_DIR"
cd "$FABRIC_SAMPLES_DIR"

if [ ! -f "install-fabric.sh" ]; then
    curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh
    chmod +x install-fabric.sh
fi

echo "✅ Instalando binarios de Fabric..."
./install-fabric.sh -f ${FABRIC_VERSION} -c ${FABRIC_CA_VERSION} binary docker

# --- PASO 3: Esperar que los CAs estén listos (detectando nombres reales de contenedor) ---

# Definir máximo de reintentos
MAX_RETRIES=50
RETRIES=0

for CA in "${CA_SERVICES[@]}"; do
    CONTAINER_NAME=$(docker ps --format '{{.Names}}' | grep "$CA")
    echo "⏳ Esperando que $CONTAINER_NAME esté listo en el puerto $CA_PORT..."

    until docker exec "$CONTAINER_NAME" bash -c "nc -z localhost $CA_PORT" || [ $RETRIES -ge $MAX_RETRIES ]; do
        RETRIES=$((RETRIES+1))
        sleep 2
    done

    if [ $RETRIES -ge $MAX_RETRIES ]; then
        echo "❌ El CA $CONTAINER_NAME no respondió en el puerto $CA_PORT"
        exit 1
    fi

    echo "✅ $CONTAINER_NAME listo en el puerto $CA_PORT"
done


# --- PASO 4: Levantar red de prueba y crear canal ---
cd "$FABRIC_SAMPLES_DIR/test-network"
./network.sh down || true
./network.sh up createChannel -ca -i

# --- PASO 5: Desplegar chaincode en modo CCAAS ---
echo "✅ Desplegando chaincode 'propietarioPrivate' en modo CCAAS..."
if [ -d "$CUSTOM_CHAINCODE_DIR" ]; then
    ./network.sh deployCCAAS -ccn propietarioPrivate -ccp ../blockchain/fabric/chaincode/propietarioPrivate
else
    echo "--- ADVERTENCIA: No se encontró '$CUSTOM_CHAINCODE_DIR'. Saltando despliegue. ---"
fi

# --- PASO 6: Esperar que el chaincode esté listo ---
CHAINCODE_CONTAINER=$(docker ps --format '{{.Names}}' | grep propietarioPrivate || true)
if [ -n "$CHAINCODE_CONTAINER" ]; then
    echo "⏳ Esperando que el chaincode $CHAINCODE_CONTAINER esté listo..."
    until docker exec "$CHAINCODE_CONTAINER" ls /chaincode.jar &>/dev/null; do
        sleep 2
    done
    echo "✅ Chaincode listo"
else
    echo "⚠️ No se detectó contenedor de chaincode. Verifica el despliegue CCAAS"
fi

# --- PASO 7: Mostrar contenedores Docker ---
echo "✅ Contenedores de Fabric:"
docker ps -a

# Mantener contenedor activo para debugging (opcional)
tail -f /dev/null
