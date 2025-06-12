const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    // Asegúrate de que el propietario del contrato sea la misma cuenta que usará tu backend
    // Para pruebas, generalmente es la primera cuenta de Ganache.
    const [deployer] = await ethers.getSigners();
    console.log("Desplegando RegistroVehicularPublico con la cuenta:", deployer.address);

    const RegistroVehicularPublico = await ethers.getContractFactory("RegistroVehicularPublico");
    const registroVehicular = await RegistroVehicularPublico.deploy();

    await registroVehicular.waitForDeployment();

    console.log("RegistroVehicularPublico desplegado en:", registroVehicular.target);

    // --- Guardar la dirección y ABI en el directorio del backend ---
    // Ajusta esta ruta si tu backend no está en un nivel superior
    // Se asume que el script se ejecuta desde blockchain/ethereum/
    const contractsDir = path.resolve(__dirname, '../../backend/contracts'); 

    if (!fs.existsSync(contractsDir)) {
        fs.mkdirSync(contractsDir);
    }

    const contractData = {
        address: registroVehicular.target,
        abi: JSON.parse(registroVehicular.interface.formatJson())
    };

    fs.writeFileSync(
        path.join(contractsDir, "RegistroVehicularPublico.json"),
        JSON.stringify(contractData, null, 2)
    );

    console.log("Dirección y ABI de RegistroVehicularPublico guardados en:", path.join(contractsDir, "RegistroVehicularPublico.json"));
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
