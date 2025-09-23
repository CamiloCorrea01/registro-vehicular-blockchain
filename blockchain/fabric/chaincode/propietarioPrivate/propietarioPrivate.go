package main

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// PropietarioPrivateContract define la estructura del contrato inteligente
type PropietarioPrivateContract struct {
	contractapi.Contract
}

// PropietarioPrivate es la estructura para almacenar los datos privados del propietario
type PropietarioPrivate struct {
	VIN            string `json:"vin"`
	CedulaPropietario string `json:"cedulaPropietario"`
}

// InitLedger se ejecuta cuando el chaincode es instanciado o actualizado.
// En este caso, no necesitamos inicializar datos privados específicos.
func (s *PropietarioPrivateContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
	return nil
}

// RegistrarPropietarioPrivado registra la cédula del propietario de forma privada para un VIN dado.
// Esta función está diseñada para ser invocada solo por organizaciones autorizadas (ej. Organismo de Tránsito).
// La privacidad se asegura a través de las políticas de endoso del chaincode y, opcionalmente,
// a través de colecciones de datos privados (Private Data Collections - PDC) para escenarios de privacidad más estrictos.
func (s *PropietarioPrivateContract) RegistrarPropietarioPrivado(ctx contractapi.TransactionContextInterface, vin string, cedulaPropietario string) error {
	// Validar que los datos de entrada no estén vacíos
	if vin == "" {
		return fmt.Errorf("El VIN no puede estar vacío")
	}
	if cedulaPropietario == "" {
		return fmt.Errorf("La Cédula del Propietario no puede estar vacía")
	}

	// Crear el objeto PropietarioPrivate
	propietario := PropietarioPrivate{
		VIN:            vin,
		CedulaPropietario: cedulaPropietario,
	}

	// Serializar el objeto a JSON
	propietarioJSON, err := json.Marshal(propietario)
	if err != nil {
		return fmt.Errorf("fallo al serializar los datos del propietario: %v", err)
	}

	// Almacenar los datos privados usando el VIN como clave.
	// Estos datos serán almacenados en el estado del ledger de los peers que endorsen la transacción,
	// y la visibilidad estará controlada por las políticas de Fabric.
	return ctx.GetStub().PutState(vin, propietarioJSON)
}

// LeerPropietarioPrivado recupera la cédula del propietario para un VIN dado.
// Esta función solo puede ser invocada por entidades con los permisos adecuados.
func (s *PropietarioPrivateContract) LeerPropietarioPrivado(ctx contractapi.TransactionContextInterface, vin string) (*PropietarioPrivate, error) {
	// Validar que el VIN no esté vacío
	if vin == "" {
		return nil, fmt.Errorf("El VIN no puede estar vacío para la consulta")
	}

	// Obtener los datos del estado del ledger
	propietarioJSON, err := ctx.GetStub().GetState(vin)
	if err != nil {
		return nil, fmt.Errorf("fallo al leer del estado del mundo: %v", err)
	}
	if propietarioJSON == nil {
		return nil, fmt.Errorf("los datos privados del propietario para el VIN %s no existen", vin)
	}

	// Deserializar los datos a la estructura PropietarioPrivate
	var propietario PropietarioPrivate
	err = json.Unmarshal(propietarioJSON, &propietario)
	if err != nil {
		return nil, fmt.Errorf("fallo al deserializar los datos del propietario: %v", err)
	}

	return &propietario, nil
}

// ActualizarPropietarioPrivado actualiza la cédula del propietario de un vehículo (VIN)
func (s *PropietarioPrivateContract) ActualizarPropietarioPrivado(ctx contractapi.TransactionContextInterface, vin string, nuevaCedula string) error {
	if vin == "" {
		return fmt.Errorf("El VIN no puede estar vacío")
	}
	if nuevaCedula == "" {
		return fmt.Errorf("La nueva cédula del propietario no puede estar vacía")
	}

	// Verificar que ya exista un propietario para ese VIN
	propietarioJSON, err := ctx.GetStub().GetState(vin)
	if err != nil {
		return fmt.Errorf("fallo al leer del estado del mundo: %v", err)
	}
	if propietarioJSON == nil {
		return fmt.Errorf("no existe un propietario registrado para el VIN %s", vin)
	}

	// Sobrescribir con la nueva cédula
	propietario := PropietarioPrivate{
		VIN:              vin,
		CedulaPropietario: nuevaCedula,
	}
	updatedJSON, err := json.Marshal(propietario)
	if err != nil {
		return fmt.Errorf("fallo al serializar los datos del propietario: %v", err)
	}

	return ctx.GetStub().PutState(vin, updatedJSON)
}


func main() {
	// Crear una nueva instancia del chaincode
	chaincode, err := contractapi.NewChaincode(&PropietarioPrivateContract{})
	if err != nil {
		fmt.Printf("Error al crear el chaincode propietarioPrivate: %v", err)
		return
	}

	// Iniciar el chaincode
	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error al iniciar el chaincode propietarioPrivate: %v", err)
	}
}
