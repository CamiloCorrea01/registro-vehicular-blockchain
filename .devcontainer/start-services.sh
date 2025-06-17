#!/bin/bash
set -e # Salir inmediatamente si un comando falla

SERVICE_NAME=$1

case "$SERVICE_NAME" in
    ethereum)
        echo "--- Iniciando Hardhat Network en modo desarrollo (http://localhost:8545) y desplegando contrato ---"
        cd /workspaces/registro-vehicular-blockchain/blockchain/ethereum
        # Asegurarse de que wait-on esté instalado
        npm install -g wait-on || true
        
        # Iniciar Hardhat Network en segundo plano
        npx hardhat node &
        PID_HARDHAT=$! # Guardar PID del proceso en segundo plano
        echo "Esperando que Hardhat Network esté listo en el puerto 8545..."
        wait-on tcp:127.0.0.1:8545 --timeout 60000 # Espera hasta 60 segundos
        echo "Hardhat Network está listo. Desplegando el contrato Ethereum..."
        npx hardhat run scripts/deploy.js --network localhost
        echo "--- Despliegue de contrato Ethereum completado. Hardhat Network sigue corriendo en segundo plano. ---"
        # Mantener la terminal abierta para ver la salida de Hardhat Network
        # Si la terminal se cierra, el proceso en segundo plano también podría terminar.
        # Una forma de mantener el proceso y la terminal es ejecutar un 'tail -f /dev/null'
        # o simplemente no salir del script. Para Hardhat Network, que imprime constantemente,
        # es mejor dejarlo en primer plano. Si npx hardhat node ya está en segundo plano,
        # quizás solo quieras un `fg` aquí si quieres ver los logs en esta terminal,
        # o si quieres que termine después del deploy, no hagas nada más.
        # Por ahora, simplemente terminaremos el script. El `&` ya lo deja en segundo plano.
        ;;
    fabric)
        echo "--- Levantando y Desplegando Hyperledger Fabric Network y Contratos ---"
        # Recargar .bashrc y gvm para asegurar que las variables de entorno y Go estén configurados
        source ~/.bashrc
        # Si usas gvm y no la feature de Go, asegúrate de cargarlo aquí también
        [[ -s "$HOME/.gvm/scripts/gvm" ]] && source "$HOME/.gvm/scripts/gvm" || true

        echo "Descargando la red Fabric existente si hay alguna..."
        cd /workspaces/fabric-setup/fabric-samples/test-network
        ./network.sh down

        echo "Levantando la red Fabric y creando el canal..."
        ./network.sh up createChannel -ca

        echo "Desplegando el contrato básico 'basic'..."
        ./network.sh deployCC -ccn basic -ccp ../asset-transfer-basic/chaincode-go -ccv 1.0 -ccs 1 -ccw true

        echo "Ejecutando el script de despliegue del contrato 'propietarioPrivate'..."
        # Asegúrate de que la ruta sea correcta
        cd /workspaces/registro-vehicular-blockchain/blockchain/fabric/chaincode/propietarioPrivate
        bash -x deploy_chaincode.sh
        
        echo "Verificando contenedores de Docker de Fabric:"
        docker ps -a
        echo "--- Configuración y despliegue de Fabric completado ---"
        ;;
    backend)
        echo "--- Iniciando el Backend ---"
        cd /workspaces/registro-vehicular-blockchain/backend
        npm install
        npm start
        ;;
    *)
        echo "Uso: bash start-services.sh [ethereum|fabric|backend]"
        exit 1
        ;;
esac
