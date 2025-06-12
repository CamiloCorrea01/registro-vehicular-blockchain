#!/bin/bash

# Entorno y nombres
CHANNEL_NAME="mychannel"
CHAINCODE_NAME="propietarioPrivate"
CHAINCODE_VERSION="1.0"
CHAINCODE_PATH="./fabric/chaincode/${CHAINCODE_NAME}" # Ajusta según tu estructura

# Asegúrate de que los binarios de Fabric estén en el PATH
export PATH=$PATH:/workspace/fabric-setup/fabric-samples/bin
export FABRIC_CFG_PATH=/workspace/fabric-setup/fabric-samples/config # Para leer core.yaml

echo "===== Desplegando Chaincode Fabric: ${CHAINCODE_NAME} ====="

# Navegar al directorio de la red de pruebas para usar los scripts de configuración
cd /workspace/fabric-setup/fabric-samples/test-network || { echo "Error: No se encontró el directorio test-network"; exit 1; }

# Paso 1: Empaquetar el Chaincode
echo "Empaquetando chaincode..."
peer lifecycle chaincode package ${CHAINCODE_NAME}.tar.gz \
  --path ${CHAINCODE_PATH} \
  --lang golang \
  --label ${CHAINCODE_NAME}_${CHAINCODE_VERSION}

if [ $? -ne 0 ]; then echo "Error al empaquetar el chaincode"; exit 1; fi
echo "Chaincode empaquetado."

# Paso 2: Instalar el Chaincode en el Peer de Org1
# Configurar variables de entorno para Org1
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

echo "Instalando chaincode en peer0.org1..."
peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
if [ $? -ne 0 ]; then echo "Error al instalar el chaincode en peer0.org1"; exit 1; fi
echo "Chaincode instalado en peer0.org1."

# Obtener el ID del paquete instalado (necesario para aprobar y confirmar)
PACKAGE_ID=$(peer lifecycle chaincode queryinstalled --output json | jq -r '.installed_chaincodes[] | select(.label=="'${CHAINCODE_NAME}'_'${CHAINCODE_VERSION}'") | .package_id')
echo "Package ID: ${PACKAGE_ID}"

# Paso 3: Aprobar la Definición del Chaincode para Org1
echo "Aprobando definición de chaincode para Org1..."
peer lifecycle chaincode approveformyorg -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID ${CHANNEL_NAME} \
  --name ${CHAINCODE_NAME} \
  --version ${CHAINCODE_VERSION} \
  --package-id ${PACKAGE_ID} \
  --sequence 1 \
  --tls --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

if [ $? -ne 0 ]; then echo "Error al aprobar la definición del chaincode para Org1"; exit 1; fi
echo "Definición aprobada por Org1."

# Paso 4: Confirmar la Definición del Chaincode en el Canal
# Nota: si tienes múltiples organizaciones, necesitarías que cada una apruebe antes de confirmar.
# Para un MVP con un solo peer, esto es suficiente.
echo "Confirmando definición de chaincode en el canal ${CHANNEL_NAME}..."
peer lifecycle chaincode commitFN -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID ${CHANNEL_NAME} \
  --name ${CHAINCODE_NAME} \
  --version ${CHAINCODE_VERSION} \
  --sequence 1 \
  --tls --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem \
  --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

if [ $? -ne 0 ]; then echo "Error al confirmar la definición del chaincode"; exit 1; fi
echo "Chaincode ${CHAINCODE_NAME} desplegado y confirmado en el canal ${CHANNEL_NAME}."

# Paso 5: Invocar InitLedger (si existe y es necesario)
# Esto puede o no ser necesario dependiendo de si InitLedger inicializa datos.
# En tu caso, InitLedger no hace nada, así que este paso es opcional.
echo "Invocando InitLedger (opcional)..."
peer chaincode invoke -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --tls --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem \
  -C ${CHANNEL_NAME} -n ${CHAINCODE_NAME} \
  --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
  -c '{"Args":["InitLedger"]}'
if [ $? -ne 0 ]; then echo "Advertencia: Error al invocar InitLedger, puede que no sea un problema si no inicializa datos."; fi
echo "Chaincode ${CHAINCODE_NAME} listo para usar."

# Volver al directorio raíz del proyecto
cd /workspace/registro-vehicular-blockchain
