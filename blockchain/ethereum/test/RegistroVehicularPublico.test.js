const { expect } = require("chai");
const { ethers } = require("hardhat"); // Usa 'ethers' de hardhat

describe("RegistroVehicularPublico", function () {
    let registro;
    let owner;
    let addr1;
    let addr2;

    // Datos de prueba consistentes
    const vin1 = "VINTEST123456789";
    const placa1 = "ABC-123";
    const hashDoc1 = ethers.utils.formatBytes32String("hashDocContratoInscripcion1"); // Usar formatBytes32String para bytes32
    const propietarioHash1 = ethers.utils.formatBytes32String("hashCCPropietario1");
    const marca1 = "Chevrolet";
    const modelo1 = "2020";
    const linea1 = "Onix";
    const color1 = "Blanco";

    const propietarioHash2 = ethers.utils.formatBytes32String("hashCCPropietario2");
    const hashDoc2 = ethers.utils.formatBytes32String("hashDocContratoTraspaso1");
    const placa2Diferente = "XYZ-987"; // Placa diferente para probar que la inmutabilidad funciona.

    beforeEach(async function () {
        // Obtenemos las cuentas de prueba de Hardhat (similares a las de Ganache)
        [owner, addr1, addr2] = await ethers.getSigners();
        
        // Desplegamos el contrato antes de cada prueba
        const RegistroVehicularPublico = await ethers.getContractFactory("RegistroVehicularPublico");
        registro = await RegistroVehicularPublico.deploy();
        await registro.waitForDeployment(); // Espera a que el contrato esté completamente desplegado
    });

    describe("Inscripción Inicial", function () {
        it("Debe registrar un vehículo nuevo como INSCRIPCION_INICIAL y emitir evento", async function () {
            const timestamp = Math.floor(Date.now() / 1000); // Current Unix timestamp
            await expect(registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, timestamp, propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            ))
            .to.emit(registro, "EventoVehicularRegistrado")
            .withArgs(vin1, placa1, "INSCRIPCION_INICIAL", propietarioHash1, timestamp);

            const info = await registro.obtenerInfoVehiculoYHistorial(vin1);
            expect(info.vin).to.equal(vin1);
            expect(info.placa).to.equal(placa1);
            expect(info.marca).to.equal(marca1);
            expect(info.historial.length).to.equal(1);
            expect(info.historial[0].tipoEvento).to.equal("INSCRIPCION_INICIAL");
            expect(info.historial[0].propietarioHash).to.equal(propietarioHash1);
        });

        it("No debe permitir INSCRIPCION_INICIAL si el VIN ya tiene historial", async function () {
            // Primero, registrar una inscripción inicial
            await registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            );

            // Intentar registrar otra INSCRIPCION_INICIAL para el mismo VIN
            await expect(registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            )).to.be.revertedWith("Eventos posteriores a INSCRIPCION_INICIAL deben ser TRASPASO.");
        });

        it("Debe asociar la placa al VIN correctamente en la inscripción inicial", async function () {
            await registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            );
            
            const vinPorPlaca = await registro.placaAVIN(placa1);
            expect(vinPorPlaca).to.equal(vin1);
        });
    });

    describe("Traspaso de Vehículo", function () {
        beforeEach(async function () {
            // Realizar una inscripción inicial primero para que exista el vehículo
            await registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            );
        });

        it("Debe registrar un TRASPASO para un vehículo existente y emitir evento", async function () {
            const timestamp = Math.floor(Date.now() / 1000);
            await expect(registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc2, timestamp, propietarioHash2,
                true, true, true, true, false, "VALIDADO", propietarioHash2,
                "TRASPASO", "", "", "", "" // Marca, modelo, etc., no cambian en traspaso, pueden ir vacíos
            ))
            .to.emit(registro, "EventoVehicularRegistrado")
            .withArgs(vin1, placa1, "TRASPASO", propietarioHash2, timestamp);

            const info = await registro.obtenerInfoVehiculoYHistorial(vin1);
            expect(info.historial.length).to.equal(2);
            expect(info.historial[1].tipoEvento).to.equal("TRASPASO");
            expect(info.historial[1].propietarioHash).to.equal(propietarioHash2);
            expect(info.historial[1].soatVigenteAlEvento).to.be.true; // SOAT al día para el traspaso
        });

        it("No debe permitir TRASPASO si la placa no coincide con la registrada", async function () {
            // Intentar traspasar con una placa diferente a la registrada
            await expect(registro.connect(owner).registrarEventoVehicular(
                vin1, placa2Diferente, hashDoc2, Math.floor(Date.now() / 1000), propietarioHash2,
                true, true, true, true, false, "VALIDADO", propietarioHash2,
                "TRASPASO", "", "", "", ""
            )).to.be.revertedWith("La placa para el traspaso no coincide con la placa registrada del vehiculo.");
        });

        it("No debe permitir registrar un evento TRASPASO si el VIN no existe (debe ser INSCRIPCION_INICIAL)", async function () {
            const vinNoExistente = "VINNOEXISTE";
            await expect(registro.connect(owner).registrarEventoVehicular(
                vinNoExistente, placa2Diferente, hashDoc2, Math.floor(Date.now() / 1000), propietarioHash2,
                true, true, true, true, false, "VALIDADO", propietarioHash2,
                "TRASPASO", "", "", "", ""
            )).to.be.revertedWith("Primer evento para este VIN debe ser INSCRIPCION_INICIAL.");
        });
    });

    describe("Control de Acceso", function () {
        it("Solo el owner debe poder registrar eventos vehiculares", async function () {
            // Intento de registro por una cuenta no autorizada (addr1)
            await expect(registro.connect(addr1).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            )).to.be.revertedWith("Solo el propietario autorizado puede realizar esta accion.");
        });

        it("El owner debe ser el desplegador del contrato", async function () {
            expect(await registro.owner()).to.equal(owner.address);
        });
    });

    describe("Funciones de Consulta", function () {
        beforeEach(async function () {
            // Inscripción inicial
            await registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc1, Math.floor(Date.now() / 1000), propietarioHash1,
                true, false, true, true, false, "VALIDADO", propietarioHash1,
                "INSCRIPCION_INICIAL", marca1, modelo1, linea1, color1
            );
            // Un traspaso (para tener un historial de dos eventos)
            await registro.connect(owner).registrarEventoVehicular(
                vin1, placa1, hashDoc2, Math.floor(Date.now() / 1000) + 100, propietarioHash2, // Diferente timestamp para orden
                true, true, true, true, false, "VALIDADO", propietarioHash2,
                "TRASPASO", "", "", "", ""
            );
        });

        it("Debe obtener la información del vehículo y su historial completo por VIN", async function () {
            const info = await registro.obtenerInfoVehiculoYHistorial(vin1);
            expect(info.vin).to.equal(vin1);
            expect(info.placa).to.equal(placa1);
            expect(info.marca).to.equal(marca1);
            expect(info.modelo).to.equal(modelo1);
            expect(info.linea).to.equal(linea1);
            expect(info.color).to.equal(color1);
            expect(info.historial.length).to.equal(2);
            expect(info.historial[0].propietarioHash).to.equal(propietarioHash1);
            expect(info.historial[1].propietarioHash).to.equal(propietarioHash2);
        });

        it("Debe obtener la información del vehículo y su historial completo por placa", async function () {
            const info = await registro.obtenerInfoVehiculoYHistorial(placa1);
            expect(info.vin).to.equal(vin1);
            expect(info.placa).to.equal(placa1);
            expect(info.marca).to.equal(marca1);
            expect(info.historial.length).to.equal(2);
            expect(info.historial[0].propietarioHash).to.equal(propietarioHash1);
            expect(info.historial[1].propietarioHash).to.equal(propietarioHash2);
        });

        it("Debe devolver el propietario actual correctamente", async function () {
            const currentPropietarioHash = await registro.obtenerPropietarioActual(vin1);
            expect(currentPropietarioHash).to.equal(propietarioHash2);

            const currentPropietarioHashByPlaca = await registro.obtenerPropietarioActual(placa1);
            expect(currentPropietarioHashByPlaca).to.equal(propietarioHash2);
        });

        it("Debe revertir si el vehículo no se encuentra por VIN en la consulta", async function () {
            await expect(registro.obtenerInfoVehiculoYHistorial("VIN_NO_EXISTE"))
                .to.be.revertedWith("Vehiculo no encontrado por VIN.");
        });

        it("Debe revertir si el vehículo no se encuentra por placa en la consulta", async function () {
            await expect(registro.obtenerInfoVehiculoYHistorial("ABC-999"))
                .to.be.revertedWith("Vehiculo no encontrado por placa.");
        });

        it("Debe revertir si se intenta obtener el propietario actual de un VIN no existente", async function () {
            await expect(registro.obtenerPropietarioActual("VIN_NO_EXISTE"))
                .to.be.revertedWith("No hay historial para este vehiculo.");
        });
    });
});
