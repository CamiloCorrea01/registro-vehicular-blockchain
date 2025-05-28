---
# Product Backlog - Prototipo MVP Trazabilidad Vehicular con Blockchain

Este backlog está diseñado bajo la metodología **Extreme Programming (XP)**, priorizando la entrega de valor, el feedback continuo y la refactorización constante. Cada historia de usuario es una funcionalidad específica, orientada a satisfacer los objetivos del MVP: garantizar un registro seguro y transparente de vehículos para verificar su historial y legalidad.

Las iteraciones serán de 2 semanas, con un enfoque en pruebas automatizadas y despliegue continuo.

---
## Épica 1: Registro de Vehículos en Blockchain

### Historias de Usuario

* **US.1.1: Como usuario, quiero registrar un nuevo vehículo en la plataforma, para que su información principal (VIN, placa, propietario, documento de compraventa) quede almacenada de forma inmutable en la blockchain.**
    * **Criterios de Aceptación:**
        * La plataforma debe permitir la entrada de VIN, Placa, Cédula del Propietario, y subir el documento de compraventa (generando su hash SHA256).
        * Los datos deben ser validados según el formato mínimo requerido por la Secretaría de Tránsito (VIN, Placa, Cédula Propietario).
        * El sistema debe registrar la fecha de traspaso de manera automática.
        * La transacción debe ser inmutable en la blockchain.
        * El estado inicial del registro debe ser "Pendiente".
    * **Estimación:** 5 puntos (Grande)
    * **Prioridad:** Alta

* **US.1.2: Como organismo de tránsito autorizado, quiero validar el registro de un vehículo, para que su estado cambie a "Validado" y quede oficialmente en la blockchain híbrida.**
    * **Criterios de Aceptación:**
        * Debe existir un rol de "Organismo de Tránsito".
        * El organismo de tránsito puede ver los registros con estado "Pendiente".
        * El organismo de tránsito puede cambiar el estado a "Validado" o "Rechazado".
        * Al validar, se genera un registro en la parte pública de la blockchain con datos no sensibles (VIN, Placa, Hash del documento).
        * Al rechazar, se debe solicitar un motivo de rechazo.
    * **Estimación:** 8 puntos (Muy Grande)
    * **Prioridad:** Alta

* **US.1.3: Como propietario, quiero asegurar que mis datos personales (cédula) se manejen en la parte privada de la blockchain, para cumplir con la Ley 1581 de 2012 (protección de datos personales).**
    * **Criterios de Aceptación:**
        * Los campos como "Cédula del Propietario" no deben ser visibles en la parte pública de la blockchain.
        * Solo los usuarios autorizados (ej. Organismos de Tránsito, con permisos específicos) deben poder acceder a esta información en la parte privada.
        * El sistema debe requerir consentimiento explícito del titular al registrar información personal.
    * **Estimación:** 5 puntos (Grande)
    * **Prioridad:** Alta

---
## Épica 2: Consulta de Historial Vehicular

### Historias de Usuario

* **US.2.1: Como potencial comprador, quiero consultar el historial básico de un vehículo (VIN, placa, estado del registro), para verificar su legalidad y existencia en el sistema.**
    * **Criterios de Aceptación:**
        * La plataforma debe tener una interfaz pública para buscar por VIN o Placa.
        * La consulta debe mostrar el VIN, Placa y el "Estado del Registro" (Validado/Rechazado).
        * No se deben mostrar datos personales del propietario en esta consulta.
        * La información debe ser obtenida directamente de la blockchain pública, garantizando la inmutabilidad.
    * **Estimación:** 3 puntos (Mediano)
    * **Prioridad:** Alta

* **US.2.2: Como organismo de tránsito autorizado, quiero acceder a todo el historial de un vehículo, incluyendo datos sensibles (historial de propietarios, documentos asociados), para fines de auditoría y trámites.**
    * **Criterios de Aceptación:**
        * El usuario debe autenticarse con un rol de "Organismo de Tránsito".
        * La consulta debe mostrar todos los campos registrados: VIN, Placa, Cédula del Propietario, Hash del documento de compraventa, Fecha de traspaso, Estado del registro, y un historial de propietarios anteriores (si aplica).
        * Debe haber un mecanismo seguro para acceder a los datos privados del historial.
    * **Estimación:** 8 puntos (Muy Grande)
    * **Prioridad:** Media

---
## Épica 3: Infraestructura y Base Tecnológica

### Historias de Usuario

* **US.3.1: Como desarrollador, quiero implementar contratos inteligentes para el registro y validación de vehículos, para automatizar la lógica de negocio en la blockchain.**
    * **Criterios de Aceptación:**
        * Desarrollo de contratos inteligentes en Solidity para registrar vehículos.
        * Contrato para gestionar el estado del registro (Pendiente, Validado, Rechazado).
        * Contrato para vincular el hash del documento de compraventa.
        * Los contratos deben ser probados usando TDD.
    * **Estimación:** 13 puntos (Épica)
    * **Prioridad:** Alta

* **US.3.2: Como desarrollador, quiero configurar una red blockchain híbrida (Ethereum/Hyperledger), para asegurar la privacidad de datos y la transparencia de los registros.**
    * **Criterios de Aceptación:**
        * Configuración de una instancia de Ethereum (para la parte pública y smart contracts).
        * Configuración de una instancia de Hyperledger (para la parte privada y datos sensibles).
        * Definición de los mecanismos de comunicación entre ambas redes.
        * Validación de la conectividad y funcionamiento básico de ambas partes.
    * **Estimación:** 13 puntos (Épica)
    * **Prioridad:** Alta

* **US.3.3: Como desarrollador, quiero establecer el stack MERN (MongoDB, Express.js, React, Node.js) y Web3.js, para construir la interfaz de usuario y la conexión con la blockchain.**
    * **Criterios de Aceptación:**
        * Configuración de un entorno de desarrollo con Node.js y Express.js.
        * Configuración de MongoDB para almacenamiento auxiliar (si es necesario para la interfaz).
        * Creación de una aplicación React básica.
        * Integración de Web3.js para interactuar con los contratos inteligentes de Ethereum.
        * Pruebas de conexión exitosa entre la aplicación web y la blockchain.
    * **Estimación:** 8 puntos (Muy Grande)
    * **Prioridad:** Media

---
## Épica 4: Pruebas y Despliegue (Integración Continua)

### Historias de Usuario

* **US.4.1: Como desarrollador, quiero implementar pruebas unitarias y de integración para los contratos inteligentes y la lógica de backend, para asegurar su correcto funcionamiento.**
    * **Criterios de Aceptación:**
        * Cobertura de pruebas significativa para los smart contracts (Solidity).
        * Pruebas para las APIs de backend (Node.js/Express.js).
        * Uso de un framework de pruebas adecuado (ej. Truffle, Jest).
        * Las pruebas deben ejecutarse automáticamente en el pipeline de CI.
    * **Estimación:** 5 puntos (Grande)
    * **Prioridad:** Alta

* **US.4.2: Como desarrollador, quiero configurar un pipeline de Integración Continua y Despliegue Continuo (CI/CD) usando GitHub y Docker, para automatizar la construcción y despliegue del prototipo.**
    * **Criterios de Aceptación:**
        * Repositorio GitHub configurado con acciones de CI/CD.
        * Dockerfile para la aplicación backend y frontend.
        * El pipeline debe construir las imágenes de Docker.
        * El pipeline debe ejecutar las pruebas automáticamente.
        * El pipeline debe desplegar el prototipo a un entorno de pruebas tras pasar las pruebas.
    * **Estimación:** 8 puntos (Muy Grande)
    * **Prioridad:** Media

* **US.4.3: Como parte del equipo de desarrollo, quiero documentar la arquitectura, los contratos inteligentes y el proceso de despliegue, para facilitar futuras extensiones y el mantenimiento del sistema.**
    * **Criterios de Aceptación:**
        * Documento de arquitectura de la solución (blockchain híbrida, stack MERN).
        * Documentación de cada smart contract (funciones, parámetros, eventos).
        * Guía de despliegue del prototipo.
        * Diagramas relevantes (flujo de proceso actual vs. propuesto con blockchain).
    * **Estimación:** 3 puntos (Mediano)
    * **Prioridad:** Baja