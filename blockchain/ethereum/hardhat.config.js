require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  networks: {
    localhost: { // Asegúrate de tener esta configuración
      url: "http://127.0.0.1:8545", // Puerto de Ganache/Hardhat Network
      // La clave privada de la cuenta de Ganache que será el owner y pagará el gas
      // ¡ADVERTENCIA! NUNCA uses claves privadas directamente en código para producción.
      // Aquí es para un entorno de prueba. Usa una de las claves que te da ganache-cli.
      accounts: [`0xac0974bec39a17e36ba4a6b4d238ff944bac478cbb621e06dff007f0f624fd84`] // Ejemplo de primera clave de Ganache
    }
  }
};
