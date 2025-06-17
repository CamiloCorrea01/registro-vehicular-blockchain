#!/bin/bash
set -e # Salir inmediatamente si un comando falla

echo "--- Iniciando script de setup para Codespaces ---"

# --- PASO 1: Configurando Node.js y NPM (ya debería venir con la feature) ---
echo "Verificando versiones de Node.js y NPM..."
node -v
npm -v

# --- PASO 2: Instalando Hardhat y dependencias de Ethereum (globales y del proyecto) ---
echo "--- Instalando Hardhat y Ganache CLI globalmente ---"
npm install -g hardhat
npm install -g ganache-cli

echo "--- Instalando dependencias de Hardhat en el proyecto ---"
cd /workspaces/registro-vehicular-blockchain/blockchain/ethereum
npm install
cd /workspaces/registro-vehicular-blockchain

# --- PASO 2.5: Configurando la versión de Go ---
# Ya la configuramos con la feature de devcontainer.json, pero si necesitas GVM y una versión específica no en la feature:
# echo "--- Configurando la versión de Go (usando gvm si es necesario) ---"
# if [ ! -d "$HOME/.gvm" ]; then
#     echo "Instalando gvm..."
#     bash < <(curl -s -S -L https://raw.githubusercontent.com/moovweb/gvm/master/binscripts/gvm-installer)
# fi
# source "$HOME/.gvm/scripts/gvm" || true # Cargar gvm, no fallar si falla
# if ! gvm use go1.21 --default &>/dev/null; then # Intentar usar, si falla, instalar
#     echo "Instalando Go 1.21..."
#     gvm install go1.21 -B
#     gvm use go1.21 --default
# fi
echo "Versión de Go después de la configuración de feature:"
go version

# --- PASO 3: Configurando Hyperledger Fabric ---
echo "--- Configurando Hyperledger Fabric ---"
mkdir -p /workspaces/fabric-setup # Codespaces usa /workspaces por defecto
cd /workspaces/fabric-setup
if [ ! -d "fabric-samples" ]; then
  echo "Clonando fabric-samples..."
  git clone https://github.com/hyperledger/fabric-samples.git
else
  echo "fabric-samples ya existe, saltando clonación."
fi

cd fabric-samples
# Las variables FABRIC_VERSION y FABRIC_CA_VERSION vienen del devcontainer.json como variables de entorno
echo "Descargando binarios de Fabric ${FABRIC_VERSION} y CA ${FABRIC_CA_VERSION}..."
curl -sSLO https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh && chmod +x install-fabric.sh
./install-fabric.sh -f "${FABRIC_VERSION}" -c "${FABRIC_CA_VERSION}" binary docker

# --- PASO 4: Verificando binarios de Fabric y PATH ---
echo "--- Verificando binarios de Fabric ---"
ls -l bin/
# Añadir Fabric bin a PATH (para futuras sesiones, o si se necesitan inmediatamente aquí)
echo 'export PATH=$PATH:/workspaces/fabric-setup/fabric-samples/bin' >> ~/.bashrc
# Source bashrc para que PATH esté disponible inmediatamente en este script si se necesita más tarde.
source ~/.bashrc

echo "--- Setup inicial de Codespace completado ---"

# Volver a la raíz del repositorio
cd /workspaces/registro-vehicular-blockchain
