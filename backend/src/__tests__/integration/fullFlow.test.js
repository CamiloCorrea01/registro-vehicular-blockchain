
process.env.JWT_SECRET = "c1l2a3v4e5_b6l7o8c9k10c11h12a13i14n15";

const request = require('supertest');
const app = require('../../app'); 
const mongoose = require('mongoose');
const User = require('../../models/User');
const TransferRequest = require('../../models/TransferRequest');
const { generateKeccak256Hash } = require('../../utils/hashUtils');
const bcrypt = require('bcryptjs'); // Necesario para hashear las contraseñas en el test

// Importa y resetea los mocks para cada suite de pruebas
const ethereumServiceMock = require('../../services/ethereumService.mock');
const fabricServiceMock = require('../../services/fabricService.mock');

// Variables para almacenar tokens y IDs de prueba
let user1Token, organismoTranToken, nuevoUsuarioToken;
let user1Id, organismoTranId, nuevoUsuarioId;
const user1Cedula = "123456789";
const organismoTranResponsableId = "ORGTRANSITO001";
const nuevoUsuarioCedula = "987654321";

// Definimos las contraseñas en texto plano para los tests
const plainPasswordUser1 = "password123";
const plainPasswordOrganismo = "orgpass123";
const plainPasswordNuevoUsuario = "newpass123";

// Configuración de la base de datos de prueba
process.env.MONGODB_URI = 'mongodb+srv://dapp_user:Dapp098B1L2O3C4H5A6I7N@registrovehicularcluste.slgag7u.mongodb.net/test_registro_vehicular_integration?retryWrites=true&w=majority&appName=RegistroVehicularCluster';

// Las conexiones a DB y operaciones de setup pueden tardar.
jest.setTimeout(30000);

describe('End-to-End Backend Flows', () => {
    beforeAll(async () => {
        // Conectar a la base de datos de prueba
        await mongoose.connect(process.env.MONGODB_URI);
    });

    beforeEach(async () => {
        // Limpiar la base de datos y reiniciar mocks antes de cada test para un estado limpio
        if (mongoose.connection.db) {
            await mongoose.connection.db.dropDatabase();
            console.log('Base de datos de prueba limpiada.');
        } else {
            console.warn('MongoDB connection.db not available in beforeEach. Skipping dropDatabase.');
        }
        
        // Resetear los datos mockeados de Ethereum y Fabric
        ethereumServiceMock.resetMockData();
        fabricServiceMock.resetFabricMockData();

        try {
            const user1 = await User.create({
                username: "usuario1", email: "usuario1@example.com", password: plainPasswordUser1,
                role: "usuario", cedula: user1Cedula
            });
            user1Id = user1._id;
            console.log('Usuario 1 creado exitosamente:', user1);
        } catch (error) {
            console.error('Error al crear Usuario 1:', error.message);
        }

        try {
            const organismoTran = await User.create({
                username: "organismotran", email: "organismo@example.com", password: plainPasswordOrganismo,
                role: "organismo_transito", responsableId: organismoTranResponsableId
            });
            organismoTranId = organismoTran._id;
            console.log('Organismo de Tránsito creado exitosamente:', organismoTran);
        } catch (error) {
            console.error('Error al crear Organismo de Tránsito:', error.message);
        }

        try {
            const nuevoUsuario = await User.create({
                username: "nuevo_usuario", email: "nuevo@example.com", password: plainPasswordNuevoUsuario,
                role: "usuario", cedula: nuevoUsuarioCedula
            });
            nuevoUsuarioId = nuevoUsuario._id;
            console.log('Nuevo Usuario creado exitosamente:', nuevoUsuario);
        } catch (error) {
            console.error('Error al crear Nuevo Usuario:', error.message);
        }

        console.log('\nIntentando logins...');
        const authResUser1 = await request(app).post('/api/auth/login').send({ email: "usuario1@example.com", password: plainPasswordUser1 });
        user1Token = authResUser1.body.token;
        // --- Depuración: Log de la respuesta de login ---
        console.log('Respuesta de Login (Usuario 1):', authResUser1.statusCode, authResUser1.body);
        console.log('Token de Usuario 1:', user1Token);


        const authResOrg = await request(app).post('/api/auth/login').send({ email: "organismo@example.com", password: plainPasswordOrganismo });
        organismoTranToken = authResOrg.body.token;


        const authResNuevoUsuario = await request(app).post('/api/auth/login').send({ email: "nuevo@example.com", password: plainPasswordNuevoUsuario });
        nuevoUsuarioToken = authResNuevoUsuario.body.token;

    });

    afterAll(async () => {
        // Desconectar y cerrar la base de datos de prueba
        if (mongoose.connection.db) {
            await mongoose.connection.db.dropDatabase();
            console.log('Base de datos de prueba limpiada al finalizar.');
        } else {
            console.warn('MongoDB connection.db not available in afterAll. Skipping dropDatabase.');
        }
        await mongoose.connection.close();
    });

    // --- Pruebas de los Flujos ---

    describe('Flujo 1: Consulta de Trazabilidad Pública de un Vehículo', () => {
        it('should allow public access to vehicle history by VIN', async () => {
            const res = await request(app).get('/api/vehicles/VIN123/history');
            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('vin', 'VIN123');
            expect(res.body.historial.length).toBeGreaterThan(0);
            expect(res.body.currentPropietarioHash).toEqual(generateKeccak256Hash(user1Cedula));
        });

        it('should return 404 for non-existent vehicle history', async () => {
            const res = await request(app).get('/api/vehicles/NONEXISTENTVIN/history');
            expect(res.statusCode).toEqual(404); // Se espera un 404 para un vehículo no encontrado
            // Verifica el mensaje específico si es necesario
            // expect(res.body.message).toContain('Vehículo con identificador NONEXISTENTVIN no encontrado.');
        });
    });

    describe('Flujo 2: Inscripción Inicial de un Vehículo Nuevo (Organismo de Tránsito)', () => {
        const newVin = "NEWVEHICLE999";
        const newPlaca = "ABC-XYZ";
        const newOwnerCedula = nuevoUsuarioCedula; // Usamos la cédula del nuevo usuario

        it('should allow organismotran to register a new vehicle', async () => {
            const res = await request(app)
                .post('/api/vehicles/initial-registration')
                .set('Authorization', `Bearer ${organismoTranToken}`)
                .send({
                    vin: newVin,
                    placa: newPlaca,
                    marca: "TestMarca",
                    modelo: "TestModelo",
                    linea: "TestLinea",
                    color: "TestColor",
                    cedulaPropietario: newOwnerCedula,
                    hashDocumento: "0xinitialDocHash",
                    fechaEvento: Math.floor(Date.now() / 1000),
                    soatVigente: true,
                    tecnomecanicaVigente: true,
                    impuestosAlDia: true,
                    prendasAlDia: false,
                    multasPendientes: false
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body.message).toContain('Vehículo registrado exitosamente con inscripción inicial.');
            expect(res.body.vin).toEqual(newVin);
            expect(res.body.propietarioHash).toEqual(generateKeccak256Hash(newOwnerCedula));

            // Verificar que el mock de Ethereum se actualizó
            const historyRes = await request(app).get(`/api/vehicles/${newVin}/history`);
            expect(historyRes.statusCode).toEqual(200);
            expect(historyRes.body.currentPropietarioHash).toEqual(generateKeccak256Hash(newOwnerCedula));
            expect(historyRes.body.historial[0].tipoEvento).toEqual("INSCRIPCION_INICIAL");
        });

        it('should prevent non-organismotran from registering a vehicle', async () => {
            const res = await request(app)
                .post('/api/vehicles/initial-registration')
                .set('Authorization', `Bearer ${user1Token}`) // Usuario normal
                .send({ vin: "FAILVIN", placa: "FAIL-1", cedulaPropietario: "123" });
            expect(res.statusCode).toEqual(403);
            expect(res.body.message).toContain('Acceso denegado');
        });

        it('should reject if VIN already exists for initial registration', async () => {
            // Primero, registramos uno
            await request(app)
                .post('/api/vehicles/initial-registration')
                .set('Authorization', `Bearer ${organismoTranToken}`)
                .send({
                    vin: "EXISTINGVIN", placa: "EX-IST", marca: "M", modelo: "M", linea: "M", color: "M",
                    cedulaPropietario: user1Cedula, hashDocumento: "0xabc", fechaEvento: Date.now() / 1000,
                    soatVigente: true, tecnomecanicaVigente: true, impuestosAlDia: true, prendasAlDia: false, multasPendientes: false
                });

            // Intentamos registrar el mismo VIN de nuevo
            const res = await request(app)
                .post('/api/vehicles/initial-registration')
                .set('Authorization', `Bearer ${organismoTranToken}`)
                .send({
                    vin: "EXISTINGVIN", placa: "EX-IST-2", marca: "M2", modelo: "M2", linea: "M2", color: "M2",
                    cedulaPropietario: nuevoUsuarioCedula, hashDocumento: "0xdef", fechaEvento: Date.now() / 1000,
                    soatVigente: true, tecnomecanicaVigente: true, impuestosAlDia: true, prendasAlDia: false, multasPendientes: false
                });
            expect(res.statusCode).toEqual(500); // El mock lanza un error con 500
            expect(res.body.message).toContain('VIN EXISTINGVIN ya existe para INSCRIPCION_INICIAL');
        });
    });

    describe('Flujo 3: Solicitud de Traspaso (Iniciada por Usuario Propietario)', () => {
        it('should allow owner to initiate a transfer request', async () => {
            const res = await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`) // usuario1 es dueño de VIN123
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xnewTransferContract"
                });
            expect(res.statusCode).toEqual(201);
            expect(res.body.message).toContain('Solicitud de traspaso iniciada exitosamente.');
            expect(res.body).toHaveProperty('requestId');

            // Verificar que la solicitud existe en la DB
            const transferRequest = await TransferRequest.findById(res.body.requestId);
            expect(transferRequest).toBeDefined();
            expect(transferRequest.vehicleVIN).toEqual("VIN123");
            expect(transferRequest.status).toEqual("PENDING_ORG_TRANSITO_APPROVAL");
            expect(transferRequest.requesterUser.toString()).toEqual(user1Id.toString());
        });

        it('should prevent non-owner from initiating a transfer request', async () => {
            const res = await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${nuevoUsuarioToken}`) // nuevo_usuario no es dueño de VIN123 inicialmente
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: user1Cedula,
                    documentHash: "0xanotherContract"
                });
            expect(res.statusCode).toEqual(403);
            expect(res.body.message).toContain('Usted no es el propietario registrado de este vehículo');
        });

        it('should prevent duplicate pending transfer requests for the same VIN by the same user', async () => {
            // Iniciar la primera solicitud
            await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xdoc1"
                });

            // Intentar una segunda solicitud idéntica
            const res = await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xdoc2"
                });

            expect(res.statusCode).toEqual(400); // MongoDB unique index error
            expect(res.body.message).toContain('Ya existe una solicitud de traspaso activa para este vehículo a su nombre.');
        });

        it('should reject if new owner cedula is not a registered user', async () => {
            const nonRegisteredCedula = "999999999"; // Cédula que no existe en DB

            const res = await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: nonRegisteredCedula,
                    documentHash: "0xinvalidUserDoc"
                });
            expect(res.statusCode).toEqual(400);
            expect(res.body.message).toContain('La cédula del comprador no corresponde a un usuario registrado en la plataforma.');
        });
    });

    describe('Flujo 4: Registro de Traspaso (Realizado por Organismo de Tránsito)', () => {
        let createdRequestId;

        beforeEach(async () => {
            // Asegurarse de que haya una solicitud pendiente para completar
            const res = await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({
                    vehicleVIN: "VIN123",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xrequestdoc"
                });
            createdRequestId = res.body.requestId;
        });

        it('should allow organismotran to complete a transfer', async () => {
            const res = await request(app)
                .post('/api/vehicles/complete-transfer')
                .set('Authorization', `Bearer ${organismoTranToken}`)
                .send({
                    requestId: createdRequestId,
                    vin: "VIN123",
                    placa: "ABC-123",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xfinaltransferdoc",
                    fechaEvento: Math.floor(Date.now() / 1000),
                    soatVigente: true, tecnomecanicaVigente: true, impuestosAlDia: true,
                    prendasAlDia: false, multasPendientes: false
                });

            expect(res.statusCode).toEqual(200);
            expect(res.body.message).toContain('Traspaso completado y registrado exitosamente');
            expect(res.body.vin).toEqual("VIN123");
            expect(res.body.nuevoPropietarioHash).toEqual(generateKeccak256Hash(nuevoUsuarioCedula));

            // Verificar que el mock de Ethereum se actualizó
            const historyRes = await request(app).get('/api/vehicles/VIN123/history');
            expect(historyRes.statusCode).toEqual(200);
            expect(historyRes.body.currentPropietarioHash).toEqual(generateKeccak256Hash(nuevoUsuarioCedula));
            const lastEvent = historyRes.body.historial[historyRes.body.historial.length - 1];
            expect(lastEvent.tipoEvento).toEqual("TRASPASO");
            expect(lastEvent.propietarioHash).toEqual(generateKeccak256Hash(nuevoUsuarioCedula));

            // Verificar que la solicitud en MongoDB se ha marcado como COMPLETADA
            const completedRequest = await TransferRequest.findById(createdRequestId);
            expect(completedRequest.status).toEqual('COMPLETED');
            
            // Verificar lista de vehículos del vendedor (usuario1)
            const user1VehiclesRes = await request(app)
                .get('/api/vehicles/me/vehicles')
                .set('Authorization', `Bearer ${user1Token}`);
            expect(user1VehiclesRes.statusCode).toEqual(200);
            expect(user1VehiclesRes.body).not.toEqual(expect.arrayContaining([
                expect.objectContaining({ vin: 'VIN123' })
            ]));
            
            // Verificar lista de vehículos del comprador (nuevo_usuario)
            const nuevoUsuarioVehiclesRes = await request(app)
                .get('/api/vehicles/me/vehicles')
                .set('Authorization', `Bearer ${nuevoUsuarioToken}`);
            expect(nuevoUsuarioVehiclesRes.statusCode).toEqual(200);
            expect(nuevoUsuarioVehiclesRes.body).toEqual(expect.arrayContaining([
                expect.objectContaining({ vin: 'VIN123' }),
                expect.objectContaining({ vin: 'VIN456' }),  // Si VIN789 ya era suyo por registro inicial
            ]));
        });

        it('should prevent non-organismotran from completing a transfer', async () => {
            const res = await request(app)
                .post('/api/vehicles/complete-transfer')
                .set('Authorization', `Bearer ${user1Token}`) // Usuario normal
                .send({ requestId: createdRequestId, vin: "VIN123", newOwnerCedula: nuevoUsuarioCedula });
            expect(res.statusCode).toEqual(403);
            expect(res.body.message).toContain('Acceso denegado');
        });

        it('should return 404 if transfer request not found or not pending', async () => {
            const nonExistentId = new mongoose.Types.ObjectId(); // Un ID que no existe
            const res = await request(app)
                .post('/api/vehicles/complete-transfer')
                .set('Authorization', `Bearer ${organismoTranToken}`)
                .send({ requestId: nonExistentId.toString(), vin: "VIN123", newOwnerCedula: nuevoUsuarioCedula, documentHash: "0xmock", fechaEvento: Date.now() / 1000 });
            expect(res.statusCode).toEqual(404);
            expect(res.body.message).toContain('Solicitud de traspaso no encontrada o no está pendiente de aprobación.');
        });
    });

    describe('GET /api/organismo-transito/pending-transfers', () => {
        it('should show pending transfer requests for organismotran', async () => {
            // Crear una solicitud pendiente para esta prueba
            await request(app)
                .post('/api/vehicles/transfer-request')
                .set('Authorization', `Bearer ${user1Token}`)
                .send({
                    vehicleVIN: "VINPENDING",
                    newOwnerCedula: nuevoUsuarioCedula,
                    documentHash: "0xpendingdoc"
                });

            const res = await request(app)
                .get('/api/organismo-transito/pending-transfers')
                .set('Authorization', `Bearer ${organismoTranToken}`);
            
            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
            expect(res.body).toEqual(expect.arrayContaining([
                expect.objectContaining({
                    vehicleVIN: "VINPENDING",
                    newOwnerCedula: nuevoUsuarioCedula,
                    status: "PENDING_ORG_TRANSITO_APPROVAL"
                })
            ]));
        });

        it('should prevent non-organismotran from viewing pending transfers', async () => {
            const res = await request(app)
                .get('/api/organismo-transito/pending-transfers')
                .set('Authorization', `Bearer ${user1Token}`); // Usuario normal
            expect(res.statusCode).toEqual(403);
            expect(res.body.message).toContain('Acceso denegado');
        });
    });
});
