#!/bin/bash
set -euo pipefail

# === Variables de entorno para Org1 ===
export CORE_PEER_LOCALMSPID=Org1MSP
export CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=peer0.org1.example.com:7051
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export ORDERER_CA=/opt/gopath/src/github.com/hyperledger/fabric/peer/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

CHANNEL_NAME="mychannel"

echo "🔎 Obteniendo información del canal..."
INFO=$(peer channel getinfo -c $CHANNEL_NAME)
HEIGHT=$(echo $INFO | jq -r .height)
LAST_BLOCK=$((HEIGHT - 1))

echo "📦 Blockchain height: $HEIGHT (último bloque: $LAST_BLOCK)"

# === Obtener y decodificar el último bloque ===
peer channel fetch $LAST_BLOCK last.block -o orderer.example.com:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  -c $CHANNEL_NAME --tls --cafile $ORDERER_CA > /dev/null

# === Mostrar datos claros ===
echo -e "\n📝 Transacciones en el bloque $LAST_BLOCK:\n"
configtxlator proto_decode --type common.Block --input last.block | jq -r '
  .data.data[].payload.data.actions[].payload.action.proposal_response_payload.extension.results.ns_rwset[]
  | select(.namespace != "_lifecycle" and .namespace != "lscc")
  | .rwset.writes[]
  | "Key: \(.key)\nValue(Base64): \(.value)\nDecodificado: \(.value | @base64d)\n---"
'
