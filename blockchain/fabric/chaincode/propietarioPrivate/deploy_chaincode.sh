#!/bin/bash

# Este script asume que la red de Fabric ya está levantada y el canal 'mychannel' creado.

set -eo pipefail # Salir inmediatamente si un comando falla

# --- Variables de Configuración ---
CHANNEL_NAME="mychannel"
CHAINCODE_NAME="propietarioPrivate"
CHAINCODE_VERSION="1.0"
CHAINCODE_LANG="golang" # o "javascript", "typescript"
# CHAINCODE_PATH es el path RELATIVO desde el directorio donde se ejecuta el comando peer (test-network)
# hasta el directorio del chaincode. NO USADO EN ESTA VERSIÓN, MANTENIDO PARA REFERENCIA.
# CHAINCODE_PATH="../../registro-vehicular-blockchain/blockchain/fabric/chaincode/propietarioPrivate"
# CHAINCODE_SOURCE_DIR es la ruta ABSOLUTA al directorio del chaincode.
CHAINCODE_SOURCE_DIR="/workspace/registro-vehicular-blockchain/blockchain/fabric/chaincode/propietarioPrivate"

echo "===== Desplegando Chaincode Fabric: ${CHAINCODE_NAME} ====="

# --- Preparación del Entorno ---
# Nos aseguramos de estar en el directorio test-network para ejecutar los comandos peer.
cd /workspace/fabric-setup/fabric-samples/test-network || { echo "Error: No se pudo navegar a /workspace/fabric-setup/fabric-samples/test-network"; exit 1; }
echo "$(pwd)"
echo "Navegado a /workspace/fabric-setup/fabric-samples/test-network para operaciones de peer."

# Configuramos las variables de entorno para el peer CLI
export FABRIC_CFG_PATH="/workspace/fabric-setup/fabric-samples/config"
export CORE_PEER_TLS_ENABLED=true
export ORDERER_CA=${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Limpiando la directiva 'toolchain' en go.mod si existe
if [ -f "${CHAINCODE_SOURCE_DIR}/go.mod" ]; then
    echo "Limpiando la directiva 'toolchain' en go.mod..."
    # Usamos cd temporal para operar sobre go.mod de forma segura
    (cd "${CHAINCODE_SOURCE_DIR}" && sed -i '/^go /s/ go[0-9.]*$/ /' go.mod)
    if [ $? -ne 0 ]; then echo "Error al limpiar go.mod"; exit 1; fi
fi

# --- Paso 1: Empaquetar el Chaincode ---
echo "Empaquetando chaincode..."
# Cambiar temporalmente al directorio del chaincode para que 'go list' funcione correctamente
(cd "${CHAINCODE_SOURCE_DIR}" && \
  peer lifecycle chaincode package ${CHAINCODE_NAME}.tar.gz \
    --path . \
    --lang ${CHAINCODE_LANG} \
    --label ${CHAINCODE_NAME}_${CHAINCODE_VERSION}) || { echo "Error al empaquetar el chaincode"; exit 1; }

echo "Chaincode empaquetado."
# Mover el paquete de chaincode al directorio actual (test-network)
mv "${CHAINCODE_SOURCE_DIR}/${CHAINCODE_NAME}.tar.gz" . || { echo "Error al mover el paquete de chaincode"; exit 1; }

# --- Paso 2: Instalar el Chaincode en los Pares ---

# Instalar en peer0.org1
echo "Instalando chaincode en peer0.org1..."
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

INSTALL_OUTPUT=$(peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz 2>&1) || { echo "Error al instalar el chaincode en peer0.org1"; exit 1; }
echo "$INSTALL_OUTPUT"
echo "Chaincode instalado en peer0.org1."

PACKAGE_ID=$(echo "$INSTALL_OUTPUT" | grep "Chaincode code package identifier:" | awk '{print $NF}')
if [ -z "$PACKAGE_ID" ]; then echo "Error: No se pudo obtener el Package ID del peer0.org1 después de la instalación"; exit 1; fi
echo "Package ID capturado: ${PACKAGE_ID}"

# Instalar en peer0.org2
echo "Instalando chaincode en peer0.org2..."
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz || { echo "Error al instalar el chaincode en peer0.org2"; exit 1; }
echo "Chaincode instalado en peer0.org2."

# --- Paso 3: Aprobar la Definición del Chaincode para cada Organización ---

# Aprobar para Org1
echo "Aprobando definición de chaincode para Org1..."
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

peer lifecycle chaincode approveformyorg -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID "${CHANNEL_NAME}" \
  --name "${CHAINCODE_NAME}" \
  --version "${CHAINCODE_VERSION}" \
  --package-id "${PACKAGE_ID}" \
  --sequence 1 \
  --tls --cafile "${ORDERER_CA}" \
  --collections-config "${CHAINCODE_SOURCE_DIR}/collections_config.json" \
  --signature-policy "OR('Org1MSP.member','Org2MSP.member')" || { echo "Error al aprobar la definición por Org1"; exit 1; }
echo "Definición aprobada por Org1."

# Aprobar para Org2
echo "Aprobando definición de chaincode para Org2..."
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

peer lifecycle chaincode approveformyorg -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID "${CHANNEL_NAME}" \
  --name "${CHAINCODE_NAME}" \
  --version "${CHAINCODE_VERSION}" \
  --package-id "${PACKAGE_ID}" \
  --sequence 1 \
  --tls --cafile "${ORDERER_CA}" \
  --collections-config "${CHAINCODE_SOURCE_DIR}/collections_config.json" \
  --signature-policy "OR('Org1MSP.member','Org2MSP.member')" || { echo "Error al aprobar la definición por Org2"; exit 1; }
echo "Definición aprobada por Org2."

# --- Paso Opcional: Verificar la preparación para la confirmación ---
echo "Verificando preparación para la confirmación..."
# Podemos usar los credenciales de Org1 para esta consulta
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

peer lifecycle chaincode checkcommitreadiness \
  --channelID "${CHANNEL_NAME}" \
  --name "${CHAINCODE_NAME}" \
  --version "${CHAINCODE_VERSION}" \
  --sequence 1 \
  --signature-policy "OR('Org1MSP.member','Org2MSP.member')" \
  --collections-config "${CHAINCODE_SOURCE_DIR}/collections_config.json" \
  --output json || { echo "Error al verificar la preparación para la confirmación"; exit 1; }
echo "Verificación de preparación completada. Debería ver 'true' para Org1MSP y Org2MSP."

# --- Paso 4: Confirmar la Definición del Chaincode en el Canal ---
echo "Confirmando definición de chaincode en el canal ${CHANNEL_NAME}..."
# Usaremos los credenciales de Org1 para el commit
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

peer lifecycle chaincode commit -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID "${CHANNEL_NAME}" \
  --name "${CHAINCODE_NAME}" \
  --version "${CHAINCODE_VERSION}" \
  --sequence 1 \
  --tls --cafile "${ORDERER_CA}" \
  --peerAddresses localhost:7051 --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" \
  --peerAddresses localhost:9051 --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt" \
  --collections-config "${CHAINCODE_SOURCE_DIR}/collections_config.json" \
  --signature-policy "OR('Org1MSP.member','Org2MSP.member')" || { echo "Error al confirmar la definición del chaincode"; exit 1; }

echo "Esperando confirmación de commit..."
sleep 5 # Aumentado a 5 segundos para asegurar que el ordenador procese

echo "Chaincode ${CHAINCODE_NAME} desplegado y confirmado en el canal ${CHANNEL_NAME}."

# --- Paso Final: Verificar que el Chaincode esté Commited ---
echo "Verificando el estado de 'committed' del chaincode..."
peer lifecycle chaincode querycommitted \
  --channelID "${CHANNEL_NAME}" \
  --name "${CHAINCODE_NAME}" \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" || { echo "Error al verificar el estado 'committed' del chaincode"; exit 1; }

echo "Chaincode ${CHAINCODE_NAME} ha sido exitosamente desplegado y está listo para ser invocado."