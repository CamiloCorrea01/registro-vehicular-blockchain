#!/bin/bash
set -euo pipefail

CHANNEL_NAME="mi-canal"

# Rutas absolutas dentro del contenedor
FABRIC_CFG_PATH=/etc/hyperledger/fabric/fabric-custom
CRYPTO_DIR=/etc/hyperledger/fabric/fabric/crypto-config
FABRIC_DIR=/etc/hyperledger/fabric/fabric

export FABRIC_CFG_PATH
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_MSPCONFIGPATH="/etc/hyperledger/fabric/fabric/crypto-config/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp"
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO_DIR/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
# export CORE_PEER_MSPCONFIGPATH=$CRYPTO_DIR/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=peer0.org1.example.com:7051

echo "📦 Generando channel.tx..."
configtxgen -profile TwoOrgsChannel \
    -outputCreateChannelTx $FABRIC_DIR/channel.tx \
    -channelID "$CHANNEL_NAME" \
    -configPath $FABRIC_CFG_PATH

echo "📦 Generando Org1MSPanchors.tx..."
configtxgen -profile TwoOrgsChannel \
    -outputAnchorPeersUpdate $FABRIC_DIR/Org1MSPanchors.tx \
    -channelID "$CHANNEL_NAME" \
    -asOrg Org1MSP \
    -configPath $FABRIC_CFG_PATH

echo "📁 Creando canal '$CHANNEL_NAME'..."
peer channel create -o orderer.example.com:7050 \
    -c "$CHANNEL_NAME" \
    -f $FABRIC_DIR/channel.tx \
    --outputBlock $FABRIC_DIR/channel.block \
    --tls --cafile $CRYPTO_DIR/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

echo "➡️ Uniéndose al canal '$CHANNEL_NAME'..."
peer channel join -b $FABRIC_DIR/channel.block

echo "➡️ Actualizando el anchor peer..."
peer channel update -o orderer.example.com:7050 \
    -c "$CHANNEL_NAME" \
    -f $FABRIC_DIR/Org1MSPanchors.tx \
    --tls --cafile $CRYPTO_DIR/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

echo "✅ Canal '$CHANNEL_NAME' creado y configurado"