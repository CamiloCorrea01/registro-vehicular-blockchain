# Guía de inicio rápido para el proyecto de registro vehicular en Blockchain

**Nota** 
- Antes de hacer las operaciones la base de datos de mongo tiene que estar limpia de transacciones
- Elimnar carpeta fabric de raiz y wallet de backend
- Al levantar el proyecto en servidores externos o servicios web, validar y permitir el acceso publico a puertos para funcionamiento de la Dapp.
- Usar archivo selenium para operaciones guardadas
- Al levantar en otro entorno cambiar las rutas de los .env para Backend y Frontend para autorizar y evitar bloque CORS.

Esta guía para configurar y ejecutar el proyecto de registro vehicular en blockchain. 
---

### 1. Preparación y configuración inicial
- ``` sudo chown -R $USER:$USER ~/registro-vehicular-blockchain/fabric-setup ```

- ``` ./network-start.sh ```

**2. Configuración del Backend**

- ```cd backend```
- ```npm install --silent```
- ```npm install fabric-ca-client --silent```
- ```node enrollAdmin.js```
- ```node registerUser.js```
- ```node importNetworkAdmin.js```
- ```npm start```

**3. Configuración del Frontend**

Lo idel es abrir otra consola, para iniciar el frontend, nos ubicamos en la carpeta Raiz.

- ```cd frontend```
- ```npm install --silent```
  
Ejecutamos como desarrollador

- ```npm run dev```
  
**4. Consulta de datos en Blockchain**
**4.1. Consultar el contrato desplegado en Ethereum**
Nota: Al desplegar el contrato de nuevo, actualizar la nueva dirección del contrato en el código. Si no, simplemente cambiar el VIN a consultar.

  *Ejecutar el script para consulta de bloques por vin de ethereum con salida de formato bien especificada

- ```cd blockchain/ethereum```
- ```npx hardhat run scripts/query.js --network localhost```

**4.2. Consultar bloques en Hyperledger Fabric**

- ```docker exec -it cli bash```

  *Una vez dentro del contenedor
  
- ```peer channel getinfo -c mychannel```

  *Respuesta: "height":10 -> se refiere a la cantidad de bloques.

  *Ver bloque especifico:

- ```peer channel fetch <#bloque> last.block -o orderer.example.com:7050 --ordererTLSHostnameOverride orderer.example.com -c mychannel --tls --cafile $ORDERER_CA```

  *Ejemplo con el ultimo bloque:

- ```peer channel fetch 9 last.block -o orderer.example.com:7050 --ordererTLSHostnameOverride orderer.example.com -c mychannel --tls --cafile $ORDERER_CA```
