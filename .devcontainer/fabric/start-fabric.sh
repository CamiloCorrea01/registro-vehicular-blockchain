#!/bin/bash
set -e

FABRIC_VERSION=${FABRIC_VERSION:-2.4.9}
FABRIC_CA_VERSION=${FABRIC_CA_VERSION:-1.5.9}

echo "--- Instalando Fabric samples y binarios ---"
mkdir -p /workspace/fabric-setup
cd /workspace/fabric-setup

if [ ! -d "fabric-samples" ]; then
  git clone https://github.com/hyperledger/fabric-samples.git
fi

cd fabric-samples

# Descargar install-fabric.sh usando wget (más fiable en Alpine)
wget -q -O install-fabric.sh https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh
chmod +x install-fabric.sh

# Ejecutar la instalación (binary + docker) con versiones si no están ya presentes
./install-fabric.sh -f ${FABRIC_VERSION} -c ${FABRIC_CA_VERSION} binary docker

echo "--- Levantando red de Fabric ---"
cd test-network
./network.sh down || true
./network.sh up -s

echo "--- Fabric lista ---"
tail -f /dev/null
