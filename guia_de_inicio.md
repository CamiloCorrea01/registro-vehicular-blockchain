<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/43a0ac1b-f82f-4cdb-bd25-394195104123" /># Guía de inicio rápido para el proyecto de registro vehicular en Blockchain

**Nota:** - Antes de hacer las operaciones la base de datos de mongo tiene que estar limpia de transacciones
          - Elimnar carpeta fabric de raiz y wallet de backend
          - Usar archivo selenium para operaciones guardadas

Esta guía para configurar y ejecutar el proyecto de registro vehicular en blockchain. 
---

### 1. Preparación y configuración inicial
``` sudo chown -R $USER:$USER ~/registro-vehicular-blockchain/fabric-setup ```

``` ./network-start.sh ```

2. Configuración del Backend

```cd backend```
```npm install fabric-ca-client```
```node enrollAdmin.js```
```node registerUser.js```
```node importNetworkAdmin.js```
|npm start|

3. Consulta de datos en Blockchain
3.1. Consultar el contrato desplegado en Ethereum
Nota: Al desplegar el contrato de nuevo, actualizar la nueva dirección del contrato en el código. Si no, simplemente cambiar el VIN a consultar.

- Ejecutar el script para consulta de bloques por vin de ethereum con salida de formato bien especificada

|cd backend/ethereum|
|npx hardhat run scripts/query.js --network localhost|

3.2. Consultar bloques en Hyperledger Fabric


|docker exec -it cli bash|

- Una vez dentro del contenedor


|peer channel getinfo -c mychannel|

- respuesta: "height":10 -> se refiere a la cantidad de bloques.

ver bloque especifico:

|peer channel fetch <#bloque> last.block -o orderer.example.com:7050 --ordererTLSHostnameOverride orderer.example.com -c mychannel --tls --cafile $ORDERER_CA|

Ejemplo:

|peer channel fetch 9 last.block -o orderer.example.com:7050 --ordererTLSHostnameOverride orderer.example.com -c mychannel --tls --cafile $ORDERER_CA|
