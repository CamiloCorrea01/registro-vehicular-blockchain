// backend/src/config/blockchain.js
require('dotenv').config();
const { ethers } = require('ethers');
const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

// Carga el ABI y la dirección del contrato Ethereum
const publicContractJsonPath = path.resolve(__dirname, '../../contracts/RegistroVehicularPublico.json');
// const publicContractJsonPath = path.resolve(__dirname, '../../contracts/RegistroVehicularPublico.json');
const publicContractJson = JSON.parse(fs.readFileSync(publicContractJsonPath, 'utf8'));
const ethereumContractAddress = process.env.ETHEREUM_CONTRACT_ADDRESS; // Obtener de .env
const ethereumContractABI = publicContractJson.abi;

// Configuración para Ethereum
let ethereumProvider;
let ethereumSigner;
let publicVehicleContract;

const connectEthereum = async () => {
    try {
        ethereumProvider = new ethers.providers.JsonRpcProvider(process.env.ETHEREUM_NODE_URL);
        ethereumSigner = new ethers.Wallet(process.env.ETHEREUM_PRIVATE_KEY, ethereumProvider);
        publicVehicleContract = new ethers.Contract(ethereumContractAddress, ethereumContractABI, ethereumSigner);
        console.log('✅ Conexión a Ethereum establecida y contrato instanciado.');
        return publicVehicleContract;
    } catch (error) {
        console.error('❌ Error al conectar con Ethereum:', error);
        throw error; // Propaga el error para que la aplicación no inicie si falla
    }
};

// Configuración para Hyperledger Fabric
let fabricGateway;
let fabricNetwork;
let propietarioPrivateChaincode;

const connectFabric = async () => {
    try {
        const ccpPath = path.resolve(__dirname, '../../blockchain/fabric/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json'); // Ajusta esta ruta a tu archivo connection.json de Fabric
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        const walletPath = path.join(__dirname, '../../', process.env.FABRIC_WALLET_PATH); // La ruta del wallet debe ser relativa a la raíz del backend
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        console.log(`Wallet path: ${walletPath}`);

        // Check to see if we've already enrolled the user.
        const identity = await wallet.get(process.env.FABRIC_USER_ID);
        if (!identity) {
            console.log(`An identity for the user "${process.env.FABRIC_USER_ID}" does not exist in the wallet`);
            console.log('Run the enrollUser.js or registerUser.js application before retrying');
            throw new Error('Fabric user identity not found in wallet');
        }

        fabricGateway = new Gateway();
        await fabricGateway.connect(ccp, {
            wallet,
            identity: process.env.FABRIC_USER_ID,
            discovery: { enabled: true, asLocalhost: true }
        });

        fabricNetwork = await fabricGateway.getNetwork(process.env.FABRIC_CHANNEL_NAME);
        propietarioPrivateChaincode = fabricNetwork.getContract(process.env.FABRIC_CHAINCODE_NAME);

        console.log('✅ Conexión a Hyperledger Fabric establecida y chaincode instanciado.');
        return propietarioPrivateChaincode;
    } catch (error) {
        console.error('❌ Error al conectar con Hyperledger Fabric:', error);
        // No hacemos throw aquí si quieres que la aplicación siga funcionando aunque Fabric falle,
        // pero para MVP es mejor hacer throw para identificar problemas rápido.
        throw error;
    }
};

// Función para obtener las instancias de contrato/chaincode
const getEthereumContract = () => publicVehicleContract;
const getFabricChaincode = () => propietarioPrivateChaincode;
const getFabricGateway = () => fabricGateway; // Necesario para desconectar al cerrar la app

module.exports = {
    connectEthereum,
    connectFabric,
    getEthereumContract,
    getFabricChaincode,
    getFabricGateway
};