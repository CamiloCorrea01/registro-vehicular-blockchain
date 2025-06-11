package main

import (
	"encoding/json"
	"fmt"
	"testing"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/hyperledger/fabric-chaincode-go/shim"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

// MockChaincodeStub simula el ChaincodeStubInterface de Fabric
type MockChaincodeStub struct {
	shim.ChaincodeStubInterface
	state map[string][]byte
	mock.Mock
}

// GetState simula la lectura del estado del ledger
func (m *MockChaincodeStub) GetState(key string) ([]byte, error) {
	args := m.Called(key)
	// CORRECCIÓN: Manejar el caso donde el retorno es nil.
	// Si el primer argumento retornado por el mock es nil, se debe convertir explícitamente a []byte(nil)
	// para evitar un panic de conversión de interfaz.
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]byte), args.Error(1)
}

// PutState simula la escritura en el estado del ledger
func (m *MockChaincodeStub) PutState(key string, value []byte) error {
	args := m.Called(key, value)
	m.state[key] = value // Actualiza el estado interno del mock para pruebas encadenadas
	return args.Error(0)
}

// MockTransactionContext simula el TransactionContextInterface de Fabric
type MockTransactionContext struct {
	contractapi.TransactionContextInterface
	stub *MockChaincodeStub
	mock.Mock
}

// GetStub simula la obtención del stub del chaincode
func (m *MockTransactionContext) GetStub() shim.ChaincodeStubInterface {
	args := m.Called()
	return args.Get(0).(*MockChaincodeStub)
}

// TestRegistrarPropietarioPrivado_Success prueba el registro exitoso de un propietario
func TestRegistrarPropietarioPrivado_Success(t *testing.T) {
	contract := new(PropietarioPrivateContract)

	// Configurar el mock stub y context
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockStub)

	vin := "TESTVIN001"
	cedula := "1012345678"

	// Definir la expectativa para PutState
	expectedPropietario := PropietarioPrivate{VIN: vin, CedulaPropietario: cedula}
	expectedPropietarioJSON, _ := json.Marshal(expectedPropietario)
	mockStub.On("PutState", vin, expectedPropietarioJSON).Return(nil)

	// Invocar la función del chaincode
	err := contract.RegistrarPropietarioPrivado(mockCtx, vin, cedula)
	assert.Nil(t, err, "RegistrarPropietarioPrivado no debería retornar un error")

	// Verificar que PutState fue llamado
	mockStub.AssertCalled(t, "PutState", vin, expectedPropietarioJSON)
}

// TestRegistrarPropietarioPrivado_EmptyInput prueba la validación de entrada vacía
func TestRegistrarPropietarioPrivado_EmptyInput(t *testing.T) {
	contract := new(PropietarioPrivateContract)

	// Configurar el mock stub y context (no se necesita comportamiento específico de GetStub/PutState para estas pruebas de error de validación)
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockStub)

	// Caso de prueba: VIN vacío
	err := contract.RegistrarPropietarioPrivado(mockCtx, "", "12345")
	assert.NotNil(t, err, "RegistrarPropietarioPrivado debería retornar un error para VIN vacío")
	assert.Contains(t, err.Error(), "El VIN no puede estar vacío", "Mensaje de error incorrecto para VIN vacío")

	// Caso de prueba: Cédula vacía
	err = contract.RegistrarPropietarioPrivado(mockCtx, "VIN123", "")
	assert.NotNil(t, err, "RegistrarPropietarioPrivado debería retornar un error para Cédula vacía")
	assert.Contains(t, err.Error(), "La Cédula del Propietario no puede estar vacía", "Mensaje de error incorrecto para Cédula vacía")
}

// TestLeerPropietarioPrivado_Success prueba la lectura exitosa de un propietario
func TestLeerPropietarioPrivado_Success(t *testing.T) {
	contract := new(PropietarioPrivateContract)

	// Configurar el mock stub y context
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockStub)

	vin := "TESTVIN002"
	cedula := "2023456789"
	propietarioToStore := PropietarioPrivate{VIN: vin, CedulaPropietario: cedula}
	propietarioToStoreJSON, _ := json.Marshal(propietarioToStore)

	// Simular que los datos existen en el ledger para GetState
	mockStub.On("GetState", vin).Return(propietarioToStoreJSON, nil)

	// Invocar la función del chaincode
	retrievedPropietario, err := contract.LeerPropietarioPrivado(mockCtx, vin)
	assert.Nil(t, err, "LeerPropietarioPrivado no debería retornar un error")
	assert.NotNil(t, retrievedPropietario, "retrievedPropietario no debería ser nil")
	assert.Equal(t, vin, retrievedPropietario.VIN, "VIN no coincide")
	assert.Equal(t, cedula, retrievedPropietario.CedulaPropietario, "Cédula del Propietario no coincide")
}

// TestLeerPropietarioPrivado_NotFound prueba la lectura de un propietario no existente
func TestLeerPropietarioPrivado_NotFound(t *testing.T) {
	contract := new(PropietarioPrivateContract)

	// Configurar el mock stub y context
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockStub)

	nonExistentVIN := "NONEXISTENTVIN"
	// Simular que no se encuentra nada para este VIN
	// CORRECCIÓN: Pasar []byte(nil) explícitamente para el mock
	mockStub.On("GetState", nonExistentVIN).Return([]byte(nil), nil)

	// Invocar la función del chaincode
	retrievedPropietario, err := contract.LeerPropietarioPrivado(mockCtx, nonExistentVIN)
	assert.NotNil(t, err, "LeerPropietarioPrivado debería retornar un error para un VIN no existente")
	assert.Contains(t, err.Error(), fmt.Sprintf("los datos privados del propietario para el VIN %s no existen", nonExistentVIN), "Mensaje de error incorrecto para VIN no existente")
	assert.Nil(t, retrievedPropietario, "retrievedPropietario debería ser nil para un VIN no existente")
}

// TestLeerPropietarioPrivado_ErrorReadingState prueba errores al leer el estado
func TestLeerPropietarioPrivado_ErrorReadingState(t *testing.T) {
	contract := new(PropietarioPrivateContract)

	// Configurar el mock stub y context
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockCtx.stub) // Asegúrate de retornar el stub real del mock

	errorVIN := "ERRORVIN"
	// Simular un error al llamar a GetState
	mockStub.On("GetState", errorVIN).Return(nil, fmt.Errorf("error simulado de GetState"))

	// Invocar la función del chaincode
	retrievedPropietario, err := contract.LeerPropietarioPrivado(mockCtx, errorVIN)
	assert.NotNil(t, err, "LeerPropietarioPrivado debería retornar un error si GetState falla")
	assert.Contains(t, err.Error(), "fallo al leer del estado del mundo", "Mensaje de error incorrecto para fallo de GetState")
	assert.Nil(t, retrievedPropietario, "retrievedPropietario debería ser nil si GetState falla")
}

// TestInitLedger prueba la función InitLedger
func TestInitLedger(t *testing.T) {
	contract := new(PropietarioPrivateContract)
	mockStub := &MockChaincodeStub{state: make(map[string][]byte)}
	mockCtx := &MockTransactionContext{stub: mockStub}
	mockCtx.On("GetStub").Return(mockStub)

	err := contract.InitLedger(mockCtx)
	assert.Nil(t, err, "InitLedger no debería retornar un error")
	// Para este InitLedger, no se esperan cambios de estado específicos, solo que se ejecute sin errores.
}
