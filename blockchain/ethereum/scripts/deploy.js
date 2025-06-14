// blockchain/ethereum/scripts/deploy.js
const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    // Asegúrate de que el propietario del contrato sea la misma cuenta que usará tu backend
    // Para pruebas con Hardhat Network, la primera cuenta es prefinanciada y se usa por defecto.
    const [deployer] = await ethers.getSigners();
    console.log("Desplegando RegistroVehicularPublico con la cuenta:", deployer.address);
    // Para Hardhat Network, el balance será muy alto (10000 ETH de prueba por defecto)
    console.log("Balance de la cuenta:", (await ethers.provider.getBalance(deployer.address)).toString());


    const RegistroVehicularPublico = await ethers.getContractFactory("RegistroVehicularPublico");
    const registroVehicular = await RegistroVehicularPublico.deploy();

    await registroVehicular.waitForDeployment();

    console.log("RegistroVehicularPublico desplegado en:", registroVehicular.target);

    // --- Guardar la dirección y ABI en el directorio del backend ---
    // Ajusta esta ruta para que apunte a la carpeta 'backend/contracts' desde 'blockchain/ethereum/scripts'
    // La ruta correcta para tu estructura es:
    // /workspace/registro-vehicular-blockchain/backend/contracts
    const backendContractsDir = path.resolve(__dirname, '../../../backend/contracts');

    // Crea el directorio si no existe (incluyendo subdirectorios si son necesarios)
    if (!fs.existsSync(backendContractsDir)) {
        fs.mkdirSync(backendContractsDir, { recursive: true });
    }

    const contractData = {
        address: registroVehicular.target,
        abi: JSON.parse(registroVehicular.interface.formatJson('json')) // Usar 'json' para el formato ABI
    };

    fs.writeFileSync(
        path.join(backendContractsDir, "RegistroVehicularPublico.json"),
        JSON.stringify(contractData, null, 2)
    );

    console.log("Dirección y ABI de RegistroVehicularPublico guardados en:", path.join(backendContractsDir, "RegistroVehicularPublico.json"));
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });