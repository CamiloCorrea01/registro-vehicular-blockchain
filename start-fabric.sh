#!/bin/bash
set -euo pipefail

# ------------------------
# Variables
# ------------------------
FABRIC_VERSION="${FABRIC_VERSION:-2.5.13}"
FABRIC_CA_VERSION="${CA_VERSION:-1.5.9}"
INSTALL_SCRIPT_URL="https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh"

FABRIC_HOME="$PWD/fabric"
FABRIC_BIN_DIR="$FABRIC_HOME/bin"
CRYPTO_DIR="$FABRIC_HOME/crypto-config"
CRYPTO_CONFIG_FILE="$PWD/fabric-custom/crypto-config.yaml"
CONFIGTX_DIR="$PWD/fabric-custom"
CONFIGTX_FILE="$FABRIC_HOME/fabric-custom/configtx.yaml"
GENESIS_BLOCK="$FABRIC_HOME/genesis.block"

echo "🚀 Preparando generación de certificados y genesis para Fabric"

# ------------------------
# Limpiar artefactos previos
# ------------------------
echo "🧹 Limpiando artefactos previos..."
rm -rf "$FABRIC_HOME/production" "$CRYPTO_DIR" ./fabric/ca || true
rm -f "$GENESIS_BLOCK" || true
mkdir -p "$FABRIC_HOME" "$CONFIGTX_DIR"

# ------------------------
# Descargar binarios
# ------------------------
cd "$FABRIC_HOME"
if [ ! -f "$FABRIC_BIN_DIR/cryptogen" ] || [ ! -f "$FABRIC_BIN_DIR/configtxgen" ]; then
    echo "⬇️ Descargando binarios de Fabric..."
    curl -sSLO "$INSTALL_SCRIPT_URL"
    chmod +x install-fabric.sh
    ./install-fabric.sh --fabric-version "${FABRIC_VERSION}" --ca-version "${FABRIC_CA_VERSION}" binary
    rm -f install-fabric.sh
fi
export PATH="$FABRIC_BIN_DIR:$PATH"

# ------------------------
# Generar certificados
# ------------------------
echo "🔐 Generando certificados (cryptogen)..."
cryptogen generate --config="$CRYPTO_CONFIG_FILE" --output="$CRYPTO_DIR"

# ------------------------
# Generar genesis.block
# ------------------------
echo "📦 Generando genesis.block (configtxgen)..."
# Aseguramos que la ruta de configtxgen es correcta
export FABRIC_CFG_PATH="$CONFIGTX_DIR"
# CORRECCIÓN: Usamos cd para movernos al directorio base antes de ejecutar configtxgen
cd "$PWD/.."
configtxgen -profile TwoOrgsOrdererGenesis -channelID system-channel -outputBlock "$GENESIS_BLOCK"

echo "✅ MSP generado en: $CRYPTO_DIR"
echo "✅ Genesis en: $GENESIS_BLOCK"