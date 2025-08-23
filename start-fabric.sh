#!/bin/bash
set -euo pipefail

FABRIC_VERSION="${FABRIC_VERSION:-2.5.13}"
FABRIC_CA_VERSION="${CA_VERSION:-1.5.9}"
INSTALL_SCRIPT_URL="https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh"

FABRIC_HOME="$PWD/fabric"
FABRIC_BIN_DIR="$FABRIC_HOME/bin"
CRYPTO_DIR="$PWD/crypto-config"
CRYPTO_CONFIG_FILE="$PWD/crypto-config.yaml"
CONFIGTX_DIR="$FABRIC_HOME/configtx"
CONFIGTX_FILE="$CONFIGTX_DIR/configtx.yaml"
GENESIS_BLOCK="$FABRIC_HOME/genesis.block"

echo "🚀 Preparando generación de certificados y genesis para Fabric"

# ================================
# Usar archivos custom
# ================================
if [ -f "$PWD/fabric-custom/configtx.yaml" ]; then
    echo "📄 Usando configtx.yaml personalizado..."
    mkdir -p "$CONFIGTX_DIR"
    cp "$PWD/fabric-custom/configtx.yaml" "$CONFIGTX_FILE"
fi

if [ -f "$PWD/fabric-custom/crypto-config.yaml" ]; then
    echo "📄 Usando crypto-config.yaml personalizado..."
    cp "$PWD/fabric-custom/crypto-config.yaml" "$CRYPTO_CONFIG_FILE"
fi

# ================================
# Limpiar artefactos previos
# ================================
echo "🧹 Limpiando artefactos previos..."
sudo rm -rf "$FABRIC_HOME/production" "$CRYPTO_DIR" ./fabric/ca || true
sudo rm -f "$GENESIS_BLOCK" || true
mkdir -p "$FABRIC_HOME" "$CONFIGTX_DIR"

# ================================
# Descargar binarios
# ================================
cd "$FABRIC_HOME"
if [ ! -f "$FABRIC_BIN_DIR/cryptogen" ] || [ ! -f "$FABRIC_BIN_DIR/configtxgen" ]; then
    echo "⬇️ Descargando binarios de Fabric..."
    curl -sSLO "$INSTALL_SCRIPT_URL"
    chmod +x install-fabric.sh
    ./install-fabric.sh --fabric-version "${FABRIC_VERSION}" --ca-version "${FABRIC_CA_VERSION}" binary
    rm -f install-fabric.sh
fi
export PATH="$FABRIC_BIN_DIR:$PATH"

# ================================
# Generar certificados
# ================================
echo "🔐 Generando certificados (cryptogen)..."
cryptogen generate --config="$CRYPTO_CONFIG_FILE" --output="$CRYPTO_DIR"

# ================================
# Generar genesis.block
# ================================
echo "📦 Generando genesis.block (configtxgen)..."
export FABRIC_CFG_PATH="$CONFIGTX_DIR"
configtxgen -profile TwoOrgsOrdererGenesis -channelID system-channel -outputBlock "$GENESIS_BLOCK"

# ================================
# Copiar TLS a fabric-custom
# ================================
echo "📂 Copiando certificados TLS a fabric-custom..."
mkdir -p fabric-custom/orderer/tls fabric-custom/peer0/tls
cp "$CRYPTO_DIR/ordererOrganizations/example.com/orderers/orderer.example.com/tls/"* fabric-custom/orderer/tls/
cp "$CRYPTO_DIR/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/"* fabric-custom/peer0/tls/

echo "✅ MSP generado en: $CRYPTO_DIR"
echo "✅ Genesis en: $GENESIS_BLOCK"
echo "✅ TLS copiado en: fabric-custom/"
