// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20; // Actualizado a 0.8.20 para compatibilidad con hardhat-toolbox más reciente

contract RegistroVehicularPublico {

    // Estructura para cada evento en el historial del vehículo
    struct TraspasoEvent {
        uint256 eventoId;                       // Un contador para cada evento dentro del historial del VIN
        string tipoEvento;                      // "INSCRIPCION_INICIAL" o "TRASPASO"
        bytes32 hashDocumentoPrincipalEvento;  // Hash SHA256 de la factura de venta o contrato de compraventa
        uint256 fechaEventoTimestamp;           // Unix timestamp del evento (fecha de registro en blockchain)
        bytes32 propietarioHash;                // Hash SHA256 de la cédula del propietario en ESTE evento
        bool soatVigenteAlEvento;              // true si el SOAT estaba vigente en la fecha del evento
        bool revisionTecnoMecanicaVigenteAlEvento; // true si la RTM estaba vigente en la fecha del evento
        bool sinMultasPendientes;              // true si el vehículo y propietarios estaban paz y salvo de multas
        bool sinImpuestosPendientes;           // true si el vehículo estaba paz y salvo de impuestos
        bool sinPrendaOEmbargoActivo;          // true si no tiene prenda o embargo activo en el momento del evento
        string estadoRegistroPublico;           // "VALIDADO", "RECHAZADO"
        bytes32 hashDocIdentidadPropietario;    // Hash SHA256 de la cédula del propietario (para verificación)
    }

    // Estructura para almacenar los datos base del vehículo y su historial
    struct VehiculoInfo {
        string placa; // La placa se establece una única vez y NO cambia en este MVP
        string marca;
        string modelo;
        string linea;
        string color;
        TraspasoEvent[] historial; // Array de eventos de traspaso para este VIN
    }

    // Mapeo principal: VIN (clave única) a la información del vehículo y su historial
    mapping(string => VehiculoInfo) public vehiculos;
    // Mapeo secundario para buscar por placa, establecido en INSCRIPCION_INICIAL y no cambia
    mapping(string => string) public placaAVIN; // placa -> VIN

    // Evento para notificar cuando un nuevo evento (inscripción o traspaso) es registrado
    event EventoVehicularRegistrado(
        string indexed vin,
        string indexed placa, // Placa original del vehículo
        string tipoEvento,
        bytes32 propietarioHash,
        uint256 fechaEventoTimestamp
    );

    // Dirección autorizada para registrar eventos (simulando el backend del Organismo de Tránsito)
    // En un proyecto real, se usaría un rol o un sistema de gestión de acceso más complejo
    address public owner;

    // Constructor para establecer el owner
    constructor() {
        owner = msg.sender;
    }

    // Modificador para restringir el acceso a ciertas funciones solo al owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Solo el propietario autorizado puede realizar esta accion.");
        _;
    }

    // Función para registrar un evento (inscripción inicial o traspaso)
    // Solo puede ser llamada por la dirección autorizada (owner)
    function registrarEventoVehicular(
        string memory _vin,
        string memory _placa, // Placa que debe coincidir con la registrada en INSCRIPCION_INICIAL si existe
        bytes32 _hashDocumentoPrincipalEvento,
        uint256 _fechaEventoTimestamp,
        bytes32 _propietarioHash,
        bool _soatVigenteAlEvento,
        bool _revisionTecnoMecanicaVigenteAlEvento,
        bool _sinMultasPendientes,
        bool _sinImpuestosPendientes,
        bool _sinPrendaOEmbargoActivo,
        string memory _estadoRegistroPublico,
        bytes32 _hashDocIdentidadPropietario,
        string memory _tipoEvento, // "INSCRIPCION_INICIAL" o "TRASPASO"
        string memory _marca,    // Se usará para INSCRIPCION_INICIAL
        string memory _modelo,
        string memory _linea,
        string memory _color
    ) public onlyOwner { // Aplica el modificador onlyOwner
        VehiculoInfo storage vehiculo = vehiculos[_vin];

        // Lógica para INSCRIPCION_INICIAL
        if (vehiculo.historial.length == 0) {
            require(keccak256(abi.encodePacked(_tipoEvento)) == keccak256(abi.encodePacked("INSCRIPCION_INICIAL")), "Primer evento para este VIN debe ser INSCRIPCION_INICIAL.");
            
            // Asignar los datos base del vehículo que serán inmutables
            vehiculo.placa = _placa;
            vehiculo.marca = _marca;
            vehiculo.modelo = _modelo;
            vehiculo.linea = _linea;
            vehiculo.color = _color;
            placaAVIN[_placa] = _vin; // Asociar la placa al VIN para búsqueda
        } 
        // Lógica para TRASPASO
        else {
            require(keccak256(abi.encodePacked(_tipoEvento)) == keccak256(abi.encodePacked("TRASPASO")), "Eventos posteriores a INSCRIPCION_INICIAL deben ser TRASPASO.");
            // Si el vehículo ya existe, la placa debe coincidir con la placa original registrada
            require(keccak256(abi.encodePacked(vehiculo.placa)) == keccak256(abi.encodePacked(_placa)), "La placa para el traspaso no coincide con la placa registrada del vehiculo.");
        }
        
        // Añadir el nuevo evento al historial del vehículo
        uint256 newEventoId = vehiculo.historial.length + 1; // Generar ID de evento secuencial
        vehiculo.historial.push(TraspasoEvent(
            newEventoId,
            _tipoEvento,
            _hashDocumentoPrincipalEvento,
            _fechaEventoTimestamp,
            _propietarioHash,
            _soatVigenteAlEvento,
            _revisionTecnoMecanicaVigenteAlEvento,
            _sinMultasPendientes,
            _sinImpuestosPendientes,
            _sinPrendaOEmbargoActivo,
            _estadoRegistroPublico,
            _hashDocIdentidadPropietario
        ));

        emit EventoVehicularRegistrado(_vin, vehiculo.placa, _tipoEvento, _propietarioHash, _fechaEventoTimestamp);
    }

    // Función de consulta pública para obtener información del vehículo y su historial completo
    function obtenerInfoVehiculoYHistorial(string memory _identificador) public view returns (
        string memory vin,
        string memory placa, // Ahora es 'placa' sin 'Actual', ya que es inmutable
        string memory marca,
        string memory modelo,
        string memory linea,
        string memory color,
        TraspasoEvent[] memory historialEventos
    ) {
        string memory actualVin = _identificador;
        // Si el identificador es una placa, buscar el VIN correspondiente
        if (vehiculos[_identificador].historial.length == 0) { // Si no se encuentra como VIN directo
            actualVin = placaAVIN[_identificador];
            require(keccak256(abi.encodePacked(actualVin)) != keccak256(abi.encodePacked("")), "Vehiculo no encontrado por placa.");
        }
        
        require(vehiculos[actualVin].historial.length > 0, "Vehiculo no encontrado por VIN.");

        VehiculoInfo storage info = vehiculos[actualVin];
        return (
            actualVin,
            info.placa, // Devuelve la placa inmutable
            info.marca,
            info.modelo,
            info.linea,
            info.color,
            info.historial
        );
    }

    // Función auxiliar para obtener el propietario actual
    function obtenerPropietarioActual(string memory _identificador) public view returns (bytes32) {
        string memory actualVin = _identificador;
        if (vehiculos[_identificador].historial.length == 0) {
            actualVin = placaAVIN[_identificador];
            require(keccak256(abi.encodePacked(actualVin)) != keccak256(abi.encodePacked("")), "Vehiculo no encontrado por placa.");
        }
        
        require(vehiculos[actualVin].historial.length > 0, "No hay historial para este vehiculo.");
        return vehiculos[actualVin].historial[vehiculos[actualVin].historial.length - 1].propietarioHash;
    }
}
