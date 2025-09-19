#!/bin/bash
set -euo pipefail



CHANNEL_NAME="mychannel"
CHAINCODE_NAME="propietarioPrivate"
CHAINCODE_LABEL="${CHAINCODE_NAME}_1.0"
CHAINCODE_PATH="/etc/hyperledger/fabric/blockchain/fabric/chaincode/${CHAINCODE_NAME}"
CC_PACKAGE_FILE="${CHAINCODE_PATH}.tar.gz"

export FABRIC_CFG_PATH=/etc/hyperledger/fabric/config
# --- Variables de Entorno Clave para el CLI ---
# Estas variables aseguran que el CLI se conecte al peer y al orderer
# usando las rutas correctas y los certificados TLS apropiados.
# La ruta del certificado raíz TLS debe apuntar a la CA de la organización (`tlsca`).
export CORE_PEER_TLS_ROOTCERT_FILE=/etc/hyperledger/fabric/crypto-config/peerOrganizations/org1.example.com/tlsca/tlsca.org1.example.com-cert.pem
export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/crypto-config/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS="peer0.org1.example.com:7051"
export ORDERER_CA=/etc/hyperledger/fabric/crypto-config/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

echo "⚡ Desplegando Chaincode: $CHAINCODE_NAME"

# 1. Empaquetar
echo "Empaquetando chaincode..."
peer lifecycle chaincode package "$CC_PACKAGE_FILE" \
    --path "$CHAINCODE_PATH" \
    --lang golang \
    --label "$CHAINCODE_LABEL"

echo "✅ Paquete generado: $CC_PACKAGE_FILE"

# 2. Instalar
echo "Instalando chaincode en el peer..."
peer lifecycle chaincode install "$CC_PACKAGE_FILE"

echo "✅ Chaincode instalado en $CORE_PEER_ADDRESS"

# === 3. Obtener package ID ===
CC_PACKAGE_ID=$(peer lifecycle chaincode queryinstalled | grep "$CHAINCODE_LABEL" | sed -n "s/^Package ID: //; s/, Label:.*$//p")

if [ -z "$CC_PACKAGE_ID" ]; then
    echo "❌ No se pudo obtener el Package ID"
    exit 1
fi

echo "✅ Package ID: $CC_PACKAGE_ID"

# === 4. Aprobar definición ===
echo "Aprobando definición..."
peer lifecycle chaincode approveformyorg \
    --channelID "$CHANNEL_NAME" \
    --name "$CHAINCODE_NAME" \
    --version "1.0" \
    --package-id "$CC_PACKAGE_ID" \
    --sequence 1 \
    --signature-policy "OR('Org1MSP.member')" \
    --collections-config "${CHAINCODE_PATH}/collections_config.json" \
    --tls --cafile "$ORDERER_CA"

echo "✅ Chaincode aprobado para mi organización"

# === 5. Confirmar compromiso (para asegurar la preparación) ===
echo "Verificando preparación para el commit..."
peer lifecycle chaincode checkcommitreadiness \
    --channelID "$CHANNEL_NAME" \
    --name "$CHAINCODE_NAME" \
    --version "1.0" \
    --sequence 1 \
    --output json \
    --signature-policy "OR('Org1MSP.member')" \
    --collections-config "${CHAINCODE_PATH}/collections_config.json"

echo "✅ Verificación de preparación completada. Debería ver 'true' para Org1MSP."

# === 6. Commit (se hace una vez) ===
echo "Realizando commit..."
peer lifecycle chaincode commit \
    --channelID "$CHANNEL_NAME" \
    --name "$CHAINCODE_NAME" \
    --version "1.0" \
    --sequence 1 \
    --tls \
    --cafile "$ORDERER_CA" \
    --peerAddresses "$CORE_PEER_ADDRESS" --tlsRootCertFiles "$CORE_PEER_TLS_ROOTCERT_FILE" \
    --signature-policy "OR('Org1MSP.member')" \
    --collections-config "${CHAINCODE_PATH}/collections_config.json"

echo "🎉 Chaincode $CHAINCODE_NAME desplegado correctamente en el canal $CHANNEL_NAME"