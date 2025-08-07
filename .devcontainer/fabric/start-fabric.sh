#!/bin/bash

# --- PASO 1: Descargar los binarios y las imágenes de Docker de Fabric ---
echo "--- Descargando Hyperledger Fabric ---"

# Navega al directorio donde se guardarán los archivos de Fabric
cd /workspace/registro-vehicular-blockchain/.devcontainer/fabric

# Asegura que el directorio fabric-samples esté vacío para evitar conflictos
if [ -d "fabric-samples" ]; then
    rm -rf fabric-samples
fi

# Descarga el script de instalación oficial
curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh
chmod +x install-fabric.sh

# Ejecuta el script para descargar todo lo necesario
./install-fabric.sh -f 2.5.12 -c 1.5.15 binary docker samples

# --- PASO 2: Levantar la red de prueba ---
echo "--- Levantando la red de prueba de Fabric ---"
cd fabric-samples/test-network

# Exporta el PATH para que network.sh encuentre los binarios
export PATH=$PWD/../bin:$PATH

# Levanta la red
./network.sh up -s

echo "✅ La red de Hyperledger Fabric está lista.