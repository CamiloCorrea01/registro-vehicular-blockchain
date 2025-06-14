// tests/RegistroVehicularPublico.test.js
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");

let registro;
let owner;
let addr1;
let addr2;

const vin1 = "VINTEST123456789";
const placa1 = "ABC-123";
const marca1 = "Chevrolet";
const modelo1 = "2020";
const linea1 = "Onix";
const color1 = "Blanco";
const hashDoc1 = "0x68617368446f63436f6e747261746f496e736372697063696f6e310000000000";
const propietarioHash1 = "0x68617368434350726f706965746172696f310000000000000000000000000000";
const propietarioHash2 = "0x68617368434350726f706965746172696f320000000000000000000000000000";
const fixedTimestamp = 1749513018;

async function deployContract() {
  [owner, addr1, addr2] = await ethers.getSigners();
  const RegistroVehicularPublico = await ethers.getContractFactory("RegistroVehicularPublico");
  const deployedContract = await RegistroVehicularPublico.connect(owner).deploy();
  await deployedContract.waitForDeployment();
  return deployedContract;
}

describe("RegistroVehicularPublico", function () {
  describe("Inscripción Inicial", function () {
    beforeEach(async function () {
      registro = await deployContract();
    });

    it("Debe registrar un vehículo nuevo como INSCRIPCION_INICIAL y emitir evento", async function () {
      const tx = await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
        true, false, true, true, false, "VALIDADO", propietarioHash1,
        "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
      );
      await expect(tx).to.emit(registro, "EventoVehicularRegistrado").withArgs(
        vin1, placa1, "INSCRIPCION_INICIAL", propietarioHash1, anyValue
      );
    });

    it("No debe permitir INSCRIPCION_INICIAL si el VIN ya tiene historial", async function () {
      await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
        true, false, true, true, false, "VALIDADO", propietarioHash1,
        "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
      );
      try {
        await registro.registrarEventoVehicular(
          vin1, placa1, hashDoc1, fixedTimestamp + 1, propietarioHash1,
          true, false, true, true, false, "VALIDADO", propietarioHash1,
          "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
        );
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("REGISTRO_ERROR");
      }
    });

    it("Debe asociar la placa al VIN correctamente", async function () {
      await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
        true, false, true, true, false, "VALIDADO", propietarioHash1,
        "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
      );
      const vinPorPlaca = await registro.obtenerVinAsociadoAPlaca(placa1);
      expect(vinPorPlaca).to.equal(vin1);
    });
  });

  describe("Traspaso de Vehículo", function () {
    beforeEach(async function () {
      registro = await deployContract();
      await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
        true, false, true, true, false, "VALIDADO", propietarioHash1,
        "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
      );
    });

    it("Debe registrar un TRASPASO para un vehículo existente", async function () {
      const tx = await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp + 100, propietarioHash2,
        true, true, true, true, false, "VALIDADO", propietarioHash2,
        "TRASPASO", marca1, modelo1, linea1, color1
      );
      await expect(tx).to.emit(registro, "EventoVehicularRegistrado").withArgs(
        vin1, placa1, "TRASPASO", propietarioHash2, anyValue
      );
    });

    it("No debe permitir TRASPASO si la placa no coincide", async function () {
      try {
        await registro.registrarEventoVehicular(
          vin1, "XYZ-987", hashDoc1, fixedTimestamp + 101, propietarioHash2,
          true, true, true, true, false, "VALIDADO", propietarioHash2,
          "TRASPASO", marca1, modelo1, linea1, color1
        );
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("REGISTRO_ERROR");
      }
    });

    it("No debe permitir TRASPASO si el VIN no existe", async function () {
      try {
        await registro.registrarEventoVehicular(
          "VINNOEXISTE", "NEW-123", hashDoc1, fixedTimestamp + 102, propietarioHash2,
          true, true, true, true, false, "VALIDADO", propietarioHash2,
          "TRASPASO", marca1, modelo1, linea1, color1
        );
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("REGISTRO_ERROR");
      }
    });
  });

  describe("Control de Acceso", function () {
    beforeEach(async function () {
      [owner, addr1, addr2] = await ethers.getSigners();
      const factory = await ethers.getContractFactory("RegistroVehicularPublico", owner);
      registro = await factory.deploy();
      await registro.waitForDeployment();
    });

    it("Solo el owner debe poder registrar eventos", async function () {
      try {
        const registroAddr1 = registro.connect(addr1);
        await registroAddr1.registrarEventoVehicular(
          vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
          true, false, true, true, false, "VALIDADO", propietarioHash1,
          "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
        );
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        // console.log("Mensaje de error completo:", error.message);
        // expect(error.message).to.match(/Ownable: caller is not the owner/i);
        expect(error.message).to.include('OwnableUnauthorizedAccount')
      }
    });

    it("El owner debe ser el desplegador", async function () {
      expect(await registro.owner()).to.equal(owner.address);
    });
  });

  describe("Funciones de Consulta", function () {
    beforeEach(async function () {
      registro = await deployContract();
      await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp, propietarioHash1,
        true, false, true, true, false, "VALIDADO", propietarioHash1,
        "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
      );
      await registro.registrarEventoVehicular(
        vin1, placa1, hashDoc1, fixedTimestamp + 100, propietarioHash2,
        true, true, true, true, false, "VALIDADO", propietarioHash2,
        "TRASPASO", marca1, modelo1, linea1, color1
      );
    });

    it("Debe obtener el historial completo por VIN", async function () {
      const info = await registro.obtenerInfoVehiculoYHistorial(vin1);
      expect(info.vin).to.equal(vin1);
      expect(info.historial.length).to.equal(2);
    });

    it("Debe obtener el historial completo por Placa", async function () {
      const info = await registro.obtenerInfoVehiculoYHistorial(placa1);
      expect(info.vin).to.equal(vin1);
      expect(info.historial.length).to.equal(2);
    });

    it("Debe devolver el propietario actual", async function () {
      const actual1 = await registro.obtenerPropietarioActual(vin1);
      const actual2 = await registro.obtenerPropietarioActual(placa1);
      expect(actual1).to.equal(propietarioHash2);
      expect(actual2).to.equal(propietarioHash2);
    });

    it("Debe revertir si no existe el VIN", async function () {
      try {
        await registro.obtenerInfoVehiculoYHistorial("VIN_NO_EXISTE");
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("CONSULTA_ERROR");
      }
    });

    it("Debe revertir si no existe la placa", async function () {
      try {
        await registro.obtenerInfoVehiculoYHistorial("ABC-999");
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("CONSULTA_ERROR");
      }
    });

    it("Debe revertir si se consulta propietario de VIN no existente", async function () {
      try {
        await registro.obtenerPropietarioActual("VIN_NO_EXISTE");
        expect.fail("Se esperaba una excepción, pero no se lanzó.");
      } catch (error) {
        expect(error.message).to.include("CONSULTA_ERROR");
      }
    });
  });
});
