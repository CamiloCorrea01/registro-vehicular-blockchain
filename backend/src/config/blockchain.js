// backend/src/config/blockchain.js
require('dotenv').config();
const { ethers } = require('ethers'); // ethers no tiene dependencias nativas tan problemáticas
const path = require('path'); 
const fs = require('fs');


// --- BANDERA DE MOCKS ---
const USE_MOCKS = process.env.USE_BLOCKCHAIN_MOCKS === 'true'; // Bandera para usar mocks

// --- REQUIRES CONDICIONALES PARA LIBRERÍAS DE BLOCKCHAIN REALES ---
let Gateway;
let Wallets;
if (!USE_MOCKS) {
    try {
        // Solo intenta cargar fabric-network si NO estamos en modo mock
        ({ Gateway, Wallets } = require('fabric-network'));
    } catch (error) {
        console.error("❌ Error: fabric-network no pudo ser cargado. Asegúrate de tenerlo instalado y un entorno compatible para la conexión real.");
        console.error("Si no puedes levantar Fabric localmente, asegúrate de que USE_BLOCKCHAIN_MOCKS=true en tu .env");
        throw error; // Esto seguirá fallando si el require falla y USE_MOCKS es false
    }
}

// Variables para instancias reales (si USE_MOCKS es false)
let ethereumProvider;
let ethereumSigner;
let publicVehicleContractReal;
let fabricGatewayReal;
let fabricNetworkReal;
let propietarioPrivateChaincodeReal;

// Importar servicios MOCK (siempre los necesitamos cargados para que get* los pueda devolver)
const ethereumServiceMock = require('../services/ethereumService.mock');
const fabricServiceMock = require('../services/fabricService.mock');


const connectEthereum = async () => {
    if (USE_MOCKS) {
        console.log('🚧 Usando MOCKS para conexión a Ethereum. El contrato no se instanciará realmente.');
        return null;
    }

    try {
        ethereumProvider = new ethers.providers.JsonRpcProvider(process.env.ETHEREUM_NODE_URL);
        ethereumSigner = new ethers.Wallet(process.env.ETHEREUM_PRIVATE_KEY, ethereumProvider);
        publicVehicleContractReal = new ethers.Contract(ethereumContractAddress, ethereumContractABI, ethereumSigner);
        console.log('✅ Conexión a Ethereum establecida y contrato instanciado.');
        return publicVehicleContractReal;
    } catch (error) {
        console.error('❌ Error al conectar con Ethereum:', error);
        throw error;
    }
};

const connectFabric = async () => {
    if (USE_MOCKS) {
        console.log('🚧 Usando MOCKS para conexión a Hyperledger Fabric. El chaincode no se instanciará realmente.');
        return null;
    }

    // --- CÓDIGO DE CONEXIÓN REAL DE FABRIC (SOLO SI !USE_MOCKS) ---
    try {
        if (!Gateway || !Wallets) { // Doble verificación para evitar errores si el require falló arriba
            throw new Error("Las librerías de Fabric no están disponibles para la conexión real.");
        }

        const ccpPath = path.resolve(__dirname, '../../blockchain/fabric/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json');
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        const walletPath = path.join(__dirname, '../../', process.env.FABRIC_WALLET_PATH);
        const wallet = await Wallets.newFileSystemWallet(walletPath); // <-- AHORA Wallets ESTÁ DEFINIDO AQUÍ

        const identity = await wallet.get(process.env.FABRIC_USER_ID);
        if (!identity) {
            console.log(`An identity for the user "${process.env.FABRIC_USER_ID}" does not exist in the wallet`);
            throw new Error('Fabric user identity not found in wallet');
        }

        fabricGatewayReal = new Gateway(); // <-- AHORA Gateway ESTÁ DEFINIDO AQUÍ
        await fabricGatewayReal.connect(ccp, {
            wallet,
            identity: process.env.FABRIC_USER_ID,
            discovery: { enabled: true, asLocalhost: true }
        });

        fabricNetworkReal = await fabricGatewayReal.getNetwork(process.env.FABRIC_CHANNEL_NAME);
        propietarioPrivateChaincodeReal = fabricNetworkReal.getContract(process.env.FABRIC_CHAINCODE_NAME);

        console.log('✅ Conexión a Hyperledger Fabric establecida y chaincode instanciado.');
        return propietarioPrivateChaincodeReal;
    } catch (error) {
        console.error('❌ Error al conectar con Hyperledger Fabric:', error);
        throw error;
    }
};

// --- MODIFICACIONES EN GETTERS ---
const getEthereumContract = () => {
    if (USE_MOCKS) return ethereumServiceMock;
    return publicVehicleContractReal;
};
const getFabricChaincode = () => {
    if (USE_MOCKS) return fabricServiceMock;
    return propietarioPrivateChaincodeReal;
};
const getFabricGateway = () => fabricGatewayReal;

module.exports = {
    connectEthereum,
    connectFabric,
    getEthereumContract,
    getFabricChaincode,
    getFabricGateway,
    USE_MOCKS
};

// Carga el ABI y la dirección del contrato Ethereum (puede estar aquí abajo o arriba, da igual)
// Asegúrate de que esta sección se ejecute siempre, ya que el archivo JSON no es una dependencia nativa
let ethereumContractAddress;
let ethereumContractABI;
try {
    const publicContractJsonPath = path.resolve(__dirname, '../../contracts/RegistroVehicularPublico.json');
    const publicContractJson = JSON.parse(fs.readFileSync(publicContractJsonPath, 'utf8'));
    ethereumContractAddress = process.env.ETHEREUM_CONTRACT_ADDRESS || publicContractJson.address; // Fallback a JSON si no está en .env
    ethereumContractABI = publicContractJson.abi;
} catch (error) {
    console.error("❌ Error al cargar el JSON del contrato de Ethereum:", error.message);
    // Es posible que quieras que esto sea un error crítico si la aplicación no puede funcionar sin el ABI
    // Por ahora, solo lo logeamos si estamos en modo mock, sino, lanzamos error si la app intenta conectarse
    if (!USE_MOCKS) throw error;
}