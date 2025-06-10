require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20", // Asegúrate de que coincida con la pragma del contrato
    settings: {
      optimizer: {
        enabled: true, // Habilita el optimizador
        runs: 200,    // Puedes ajustar este número, 200 es un buen valor inicial
      },
      viaIR: true,    // ¡Esta es la clave para el error "Stack too deep"!
    },
  },
  networks: {
    ganache: {
      url: "http://127.0.0.1:8545", // Puerto de Ganache CLI en Gitpod
      accounts: [
        // ¡ADVERTENCIA! NUNCA uses claves privadas reales en producción.
        // Usa una de las claves privadas de las cuentas que Ganache CLI te muestra al iniciar.
        // Esta es una clave privada comúnmente usada por la primera cuenta de Ganache por defecto para desarrollo.
        // Si tu Ganache genera otra, reemplázala.
        "0x4fd822bd2772a58d5157cfdd03bfbbf9e022b89b523df478afdf7ea2497b38b1" 
      ]
    }
  }
};