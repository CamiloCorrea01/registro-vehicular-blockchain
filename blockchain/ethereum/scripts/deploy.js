const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Desplegando contratos con la cuenta:", deployer.address);

  // Asegúrate de que el nombre del contrato coincida exactamente con el archivo .sol
  const RegistroVehicularPublico = await hre.ethers.getContractFactory("RegistroVehicularPublico");
  const registro = await RegistroVehicularPublico.deploy();

  await registro.waitForDeployment();

  console.log("RegistroVehicularPublico desplegado en la dirección:", registro.target);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
