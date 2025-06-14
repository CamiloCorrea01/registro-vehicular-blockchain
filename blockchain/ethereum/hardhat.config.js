require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config({ path: require('path').resolve(__dirname, '../../backend/.env') });

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20", // Asegúrate que esta sea tu versión exacta
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: true
    }
  },
  networks: {
    // Hardhat Network es la red por defecto y no necesita configuración explícita aquí
    // a menos que quieras personalizarla.
    // Las siguientes configuraciones son para redes externas como Sepolia.
    sepolia: {
      url: process.env.ETHEREUM_NODE_URL || "",
      accounts: process.env.OWNER_PRIVATE_KEY !== undefined ? [process.env.OWNER_PRIVATE_KEY] : [],
      chainId: 11155111
    },
    localhost: {
      url: "http://127.0.0.1:8545", // Esto se usaría si tuvieras un Ganache-cli o un nodo local corriendo
      // Hardhat proporciona cuentas predeterminadas para localhost/Hardhat Network si no las especificas
      // accounts: [`0xac0974bec39a17e36ba4a6b4d238ff944bac478cbb621e06dff007f0f624fd84`]
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};