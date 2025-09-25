const hre = require("hardhat");
const path = require("path");

// Ruta al ABI 
const contratoPath = path.join(__dirname, "../../../backend/contracts/RegistroVehicularPublico.json");

const contratoJson = require(contratoPath);

async function main() {
  const [owner] = await hre.ethers.getSigners();

  // Dirección del contrato
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // Crear instancia del contrato
  const registro = new hre.ethers.Contract(
    contractAddress,
    contratoJson.abi,
    owner
  );

  // VIN a consultar
  const VIN = "VIN789";

  console.log(`🔎 Consultando historial para VIN: ${VIN}...\n`);

  const historial = await registro.obtenerInfoVehiculoYHistorial(VIN);

  // ver respuesta de hitorial
  console.log("=== Información del Vehículo ===");
  console.log(`VIN: ${historial[0]}`);
  console.log(`Placa: ${historial[1]}`);
  console.log(`Marca: ${historial[2]}`);
  console.log(`Modelo: ${historial[3]}`);
  console.log(`Línea: ${historial[4]}`);
  console.log(`Color: ${historial[5]}`);
  console.log("\n=== Historial de Eventos ===");

  historial[6].forEach((evento, i) => {
    console.log(`\nEvento #${i + 1}`);
    console.log(`  Tipo: ${evento[1]}`);
    console.log(`  Fecha: ${new Date(Number(evento[3]) * 1000).toLocaleString()}`);
    console.log(`  Propietario: ${evento[4]}`);
    console.log(`  Documento: ${evento[2]}`);
    console.log(`  SOAT: ${evento[5] ? "Vigente" : "No Vigente"}`);
    console.log(`  Tecnomecánica: ${evento[6] ? "Vigente" : "No Vigente"}`);
    console.log(`  Impuestos: ${evento[7] ? "Al día" : "Pendientes"}`);
    console.log(`  Prendas: ${evento[8] ? "Al día" : "Pendientes"}`);
    console.log(`  Multas: ${evento[9] ? "Al día" : "Pendientes"}`);
    console.log(`  Estado: ${evento[10]}`);
    console.log(`  Responsable Registro: ${evento[11]}`);
  });
}

// run
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
