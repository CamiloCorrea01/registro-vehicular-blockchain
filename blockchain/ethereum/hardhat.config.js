require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20", // Asegúrate de que coincida con la pragma del contrato
  networks: {
    ganache: {
      url: "http://127.0.0.1:8545", // Puerto de Ganache CLI en Gitpod
      accounts: [
        // ¡ADVERTENCIA! NUNCA uses claves privadas reales en producción.
        // Usa una de las claves privadas de las cuentas que Ganache CLI te muestra al iniciar.
        // Esta es una clave privada comúnmente usada por la primera cuenta de Ganache por defecto para desarrollo.
        // Si tu Ganache genera otra, reemplázala.
        "0xac0974bec39a17e36ba4a6b4d238ff944bac478cbed5efcae784d7bf4f2ff80bd" 
      ]
    }
  }
};
