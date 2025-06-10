// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

// Definición de las estructuras de datos
struct EventoVehicular {
    uint256 idEvento;
    string tipoEvento; // Ej: "INSCRIPCION_INICIAL", "TRASPASO", "ROBO", "RECUPERACION", etc.
    bytes32 hashDocumento; // Hash del documento que respalda el evento (ej: contrato de compraventa, denuncia)
    uint256 fechaEvento; // Timestamp del evento
    bytes32 propietarioHash; // Hash de la identificación del propietario (ej: hash de la cédula, NIT)
    bool soatVigenteAlEvento; // Estado del SOAT al momento del evento
    bool tecnomecanicaVigenteAlEvento; // Estado de la tecnomecánica al momento del evento
    bool impuestosAlDiaAlEvento; // Estado de los impuestos al momento del evento
    bool prendasAlDiaAlEvento; // Estado de las prendas (gravámenes) al momento del evento
    bool multasPendientesAlEvento; // Estado de las multas pendientes al momento del evento
    string estadoRegistro; // Ej: "PENDIENTE_VALIDACION", "VALIDADO", "RECHAZADO"
    bytes32 responsableRegistroHash; // Hash de la identificación de quien registra (ej: hash de la entidad de tránsito, notaría)
}

struct InfoVehiculo {
    string vin; // Vehicle Identification Number (Identificador único del vehículo)
    string placa; // Placa del vehículo
    string marca;
    string modelo;
    string linea;
    string color;
    EventoVehicular[] historial; // Historial de eventos del vehículo
}

contract RegistroVehicularPublico is Ownable {
    mapping(string => InfoVehiculo) private vehiculos; // VIN => InfoVehiculo
    mapping(string => string) private placaAVIN; // Placa => VIN
    uint256 private nextEventoId = 1; // Contador para el ID de eventos

    // Evento para notificar el registro de un nuevo evento vehicular
    event EventoVehicularRegistrado(
        string indexed vin,
        string indexed placa,
        string tipoEvento,
        bytes32 indexed propietarioHash,
        uint256 fechaEvento
    );

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Registra un evento en el historial de un vehículo.
     * Solo el propietario del contrato (entidad autorizada) puede llamar a esta función.
     * @param _vin VIN del vehículo.
     * @param _placa Placa del vehículo.
     * @param _hashDocumento Hash del documento que respalda el evento.
     * @param _fechaEvento Timestamp del evento.
     * @param _propietarioHash Hash de la identificación del propietario actual.
     * @param _soatVigente Estado del SOAT.
     * @param _tecnomecanicaVigente Estado de la tecnomecánica.
     * @param _impuestosAlDia Estado de los impuestos.
     * @param _prendasAlDia Estado de las prendas.
     * @param _multasPendientes Estado de las multas.
     * @param _estadoRegistro Estado de validación del registro.
     * @param _responsableRegistroHash Hash de la identificación de quien registra.
     * @param _tipoEvento Tipo de evento ("INSCRIPCION_INICIAL", "TRASPASO", etc.).
     * @param _marca Marca del vehículo (solo para INSCRIPCION_INICIAL).
     * @param _modelo Modelo del vehículo (solo para INSCRIPCION_INICIAL).
     * @param _linea Línea del vehículo (solo para INSCRIPCION_INICIAL).
     * @param _color Color del vehículo (solo para INSCRIPCION_INICIAL).
     */
    function registrarEventoVehicular(
        string calldata _vin,
        string calldata _placa,
        bytes32 _hashDocumento,
        uint256 _fechaEvento,
        bytes32 _propietarioHash,
        bool _soatVigente,
        bool _tecnomecanicaVigente,
        bool _impuestosAlDia,
        bool _prendasAlDia,
        bool _multasPendientes,
        string calldata _estadoRegistro,
        bytes32 _responsableRegistroHash,
        string calldata _tipoEvento,
        string calldata _marca,
        string calldata _modelo,
        string calldata _linea,
        string calldata _color
    ) external onlyOwner {
        // CORRECCIÓN 2: Verificar la existencia del vehículo por la longitud del VIN
        bool vehiculoExiste = (bytes(vehiculos[_vin].vin).length != 0);

        if (keccak256(abi.encodePacked(_tipoEvento)) == keccak256(abi.encodePacked("INSCRIPCION_INICIAL"))) {
            require(!vehiculoExiste, "REGISTRO_ERROR: El VIN ya esta registrado. No se puede realizar otra INSCRIPCION_INICIAL.");
            // La siguiente línea ya verifica si la placa está asociada a otro VIN, lo cual es redundante si el VIN ya existe.
            // Para INSCRIPCION_INICIAL, necesitamos que la placa no esté asociada a NINGÚN VIN, y que la placa no esté vacía.
            require(bytes(placaAVIN[_placa]).length == 0, "REGISTRO_ERROR: La placa ya esta asociada a otro VIN.");
            require(bytes(_placa).length > 0, "REGISTRO_ERROR: La placa no puede estar vacia para INSCRIPCION_INICIAL.");
            require(bytes(_marca).length > 0, "REGISTRO_ERROR: La marca no puede estar vacia para INSCRIPCION_INICIAL.");

            vehiculos[_vin] = InfoVehiculo({
                vin: _vin,
                placa: _placa,
                marca: _marca,
                modelo: _modelo,
                linea: _linea,
                color: _color,
                historial: new EventoVehicular[](0) // Inicializa un historial vacío
            });
            placaAVIN[_placa] = _vin;

        } else {
            require(vehiculoExiste, "REGISTRO_ERROR: El primer evento para un VIN nuevo debe ser INSCRIPCION_INICIAL.");
            require(keccak256(abi.encodePacked(vehiculos[_vin].placa)) == keccak256(abi.encodePacked(_placa)), "REGISTRO_ERROR: La placa para el traspaso no coincide con la placa registrada del vehiculo.");
            
            // Actualiza la placa si es un traspaso con cambio de placa (aunque no está contemplado en el tipo de evento actual, es una lógica común)
            // if (keccak256(abi.encodePacked(_placa)) != keccak256(abi.encodePacked(vehiculos[_vin].placa))) {
            //     delete placaAVIN[vehiculos[_vin].placa]; // Elimina la asociación antigua
            //     vehiculos[_vin].placa = _placa;         // Actualiza la placa en el vehículo
            //     placaAVIN[_placa] = _vin;               // Crea la nueva asociación
            // }

            // Para cualquier otro evento que no sea INSCRIPCION_INICIAL
            require(keccak256(abi.encodePacked(_tipoEvento)) == keccak256(abi.encodePacked("TRASPASO")), "REGISTRO_ERROR: Eventos posteriores a INSCRIPCION_INICIAL deben ser TRASPASO.");
        }

        // Añadir el nuevo evento al historial del vehículo
        vehiculos[_vin].historial.push(EventoVehicular({
            idEvento: nextEventoId++,
            tipoEvento: _tipoEvento,
            hashDocumento: _hashDocumento,
            fechaEvento: _fechaEvento,
            propietarioHash: _propietarioHash,
            soatVigenteAlEvento: _soatVigente,
            tecnomecanicaVigenteAlEvento: _tecnomecanicaVigente,
            impuestosAlDiaAlEvento: _impuestosAlDia,
            prendasAlDiaAlEvento: _prendasAlDia,
            multasPendientesAlEvento: _multasPendientes,
            estadoRegistro: _estadoRegistro,
            responsableRegistroHash: _responsableRegistroHash
        }));

        emit EventoVehicularRegistrado(_vin, _placa, _tipoEvento, _propietarioHash, _fechaEvento);
    }

    /**
     * @dev Obtiene la información completa de un vehículo y su historial.
     * Puede buscar por VIN o por Placa.
     * @param _identificador VIN o Placa del vehículo.
     * @return InfoVehiculo struct completo.
     */
    function obtenerInfoVehiculoYHistorial(string calldata _identificador)
        external
        view
        returns (InfoVehiculo memory)
    {
        InfoVehiculo storage vehiculo = vehiculos[_identificador];
        if (bytes(vehiculo.vin).length == 0) { // Si no se encuentra por VIN (VIN está vacío)
            // Si no se encuentra por VIN, intentar por Placa
            string memory vinPorPlaca = placaAVIN[_identificador];
            if (bytes(vinPorPlaca).length > 0) { // Si se encuentra un VIN asociado a la placa
                vehiculo = vehiculos[vinPorPlaca];
            } else {
                revert("CONSULTA_ERROR: Vehiculo no encontrado por VIN ni por Placa.");
            }
        }
        return vehiculo;
    }

    /**
     * @dev Obtiene el hash del propietario actual de un vehículo.
     * Puede buscar por VIN o por Placa.
     * @param _identificador VIN o Placa del vehículo.
     * @return bytes32 Hash de la identificación del propietario actual.
     */
    function obtenerPropietarioActual(string calldata _identificador)
        external
        view
        returns (bytes32)
    {
        InfoVehiculo storage vehiculo = vehiculos[_identificador];
        if (bytes(vehiculo.vin).length == 0) { // Si no se encuentra por VIN (VIN está vacío)
            // Si no se encuentra por VIN, intentar por Placa
            string memory vinPorPlaca = placaAVIN[_identificador];
            if (bytes(vinPorPlaca).length > 0) { // Si se encuentra un VIN asociado a la placa
                vehiculo = vehiculos[vinPorPlaca];
            } else {
                revert("CONSULTA_ERROR: Vehiculo no encontrado por VIN ni por Placa.");
            }
        }

        require(vehiculo.historial.length > 0, "CONSULTA_ERROR: El vehiculo no tiene historial de eventos.");
        return vehiculo.historial[vehiculo.historial.length - 1].propietarioHash;
    }

    /**
     * @dev Obtiene el VIN asociado a una placa.
     * @param _placa La placa a buscar.
     * @return El VIN asociado a la placa.
     */
    // CORRECCIÓN 1: Renombrar la función para evitar conflicto con el mapping
    function obtenerVinAsociadoAPlaca(string calldata _placa) external view returns (string memory) {
        return placaAVIN[_placa];
    }
}