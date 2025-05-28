---
# Requisitos Funcionales y No Funcionales - Prototipo MVP Trazabilidad Vehicular con Blockchain

Este documento detalla los requisitos funcionales y no funcionales para el **Producto Mínimo Viable (MVP)** del sistema de trazabilidad vehicular basado en blockchain. Está diseñado para complementar el backlog, ofreciendo una visión más granular de las capacidades esperadas del sistema y las restricciones que guiarán su desarrollo.

---
## Requisitos Funcionales (RF)

Los requisitos funcionales describen **qué** el sistema debe hacer.

### RF1: Gestión de Registro de Vehículos

* **RF1.1: Registro Inicial de Vehículo:** El sistema debe permitir a un usuario autorizado (ej. un vendedor, un concesionario) ingresar los **datos mínimos** de un vehículo (**VIN, Placa, Cédula del propietario, Hash del documento de compraventa**) para su registro inicial en la blockchain.
* **RF1.2: Generación de Hash de Documento:** El sistema debe **generar automáticamente un hash SHA256** del documento de compraventa proporcionado para su almacenamiento en la blockchain.
* **RF1.3: Asignación de Fecha de Traspaso:** El sistema debe registrar automáticamente la **fecha y hora del traspaso** al momento de cada transacción de propiedad en la blockchain.
* **RF1.4: Actualización del Estado del Registro:** El sistema debe permitir a un organismo de tránsito autorizado **cambiar el estado de un registro de vehículo a "Validado" o "Rechazado"**, con la posibilidad de especificar un motivo de rechazo.
* **RF1.5: Registro de Historial de Propietarios:** El sistema debe registrar y mantener un **historial inmutable** de todos los propietarios anteriores de un vehículo en la blockchain.

### RF2: Consulta y Verificación

* **RF2.1: Consulta Pública de Información Básica:** El sistema debe permitir a cualquier usuario **consultar información pública** de un vehículo (**VIN, Placa, Estado del registro**) mediante una interfaz web.
* **RF2.2: Consulta Detallada para Autoridades:** El sistema debe permitir a los organismos de tránsito autorizados **acceder a toda la información registrada de un vehículo**, incluyendo datos sensibles (**cédula del propietario, historial completo de transacciones y documentos asociados en formato hash**).
* **RF2.3: Verificación de Autenticidad de Documentos:** El sistema debe permitir la **verificación del hash del documento de compraventa contra el documento original** para confirmar su autenticidad.

### RF3: Gestión de Roles y Permisos

* **RF3.1: Autenticación de Usuarios:** El sistema debe implementar un **mecanismo de autenticación** para los usuarios que interactúan con la plataforma (ej. propietarios, organismos de tránsito).
* **RF3.2: Control de Acceso Basado en Rol:** El sistema debe **restringir el acceso a funcionalidades y datos específicos** según el rol del usuario (ej. solo organismos de tránsito pueden validar registros o ver datos sensibles).

### RF4: Integración con Blockchain

* **RF4.1: Interacción con Smart Contracts:** El sistema debe **interactuar con los contratos inteligentes** desplegados en la blockchain para realizar operaciones como registro, actualización y consulta de datos vehiculares.
* **RF4.2: Almacenamiento en Blockchain Híbrida:** El sistema debe asegurar que los **datos sensibles se almacenen en la parte privada de la blockchain (Hyperledger)**, mientras que los **datos públicos y hashes de documentos se almacenen en la parte pública (Ethereum)**.

---
## Requisitos No Funcionales (RNF)

Los requisitos no funcionales describen **cómo** el sistema debe funcionar, abarcando aspectos de calidad, rendimiento y restricciones.

### RNF1: Seguridad

* **RNF1.1: Protección de Datos Sensibles:** El sistema debe garantizar la **protección de datos personales** de acuerdo con la **Ley 1581 de 2012**, asegurando que la información sensible solo sea accesible por entidades autorizadas en la parte privada de la blockchain.
* **RNF1.2: Integridad de los Datos:** La blockchain debe garantizar la **inmutabilidad y la integridad criptográfica** de todos los registros de vehículos.
* **RNF1.3: Autenticación Segura:** El sistema debe implementar **mecanismos de autenticación robustos** para prevenir accesos no autorizados.
* **RNF1.4: Firmas Digitales:** El sistema debe estar preparado para **soportar el uso de firmas digitales certificadas (Ley 527 de 1999)** en futuras integraciones, aunque para el MVP se limitará a la gestión de hashes.

### RNF2: Rendimiento

* **RNF2.1: Tiempo de Respuesta de Consulta Pública:** Las consultas públicas de información básica del vehículo deben responder en **menos de 3 segundos**.
* **RNF2.2: Tiempo de Procesamiento de Registro:** El registro de un nuevo vehículo en la blockchain debe completarse en un **tiempo máximo de 10 segundos**, una vez confirmada la transacción en la red.
* **RNF2.3: Escalabilidad:** La arquitectura del sistema debe ser diseñada para permitir la **escalabilidad futura**, aunque el MVP se enfocará en un número limitado de usuarios y transacciones.

### RNF3: Usabilidad (UX/UI)

* **RNF3.1: Interfaz Intuitiva:** La interfaz de usuario debe ser **clara y fácil de navegar** para facilitar el registro y la consulta de vehículos.
* **RNF3.2: Retroalimentación al Usuario:** El sistema debe proporcionar **retroalimentación clara y oportuna** al usuario sobre el estado de sus operaciones (ej. "Registro exitoso", "Transacción en proceso").

### RNF4: Confiabilidad

* **RNF4.1: Disponibilidad:** El sistema debe estar **disponible el 95% del tiempo** durante las horas laborales.
* **RNF4.2: Resistencia a Fallos:** La naturaleza descentralizada de la blockchain debe contribuir a la **resistencia a fallos** del sistema.

### RNF5: Mantenibilidad

* **RNF5.1: Código Limpio y Documentado:** El código fuente debe ser **limpio, modular y estar bien documentado** para facilitar futuras modificaciones y mejoras.
* **RNF5.2: Facilidad de Despliegue:** El sistema debe ser **fácil de desplegar** utilizando herramientas como Docker y pipelines de CI/CD.

### RNF6: Cumplimiento Normativo

* **RNF6.1: Regulación de Datos Personales:** El sistema debe cumplir con la **Ley 1581 de 2012** sobre la protección de datos personales.
* **RNF6.2: Normativa de Tránsito:** El sistema debe alinearse con la **Ley 769 de 2002 y la Resolución 12379 de 2012** en cuanto a los campos de datos y procesos de registro vehicular.

### RNF7: Restricciones

* **RNF7.1: No Integración Directa con RUNT (MVP):** El MVP **no realizará integración directa con las APIs del RUNT** debido a su inexistencia pública. Se simulará la validación y el registro.
* **RNF7.2: Datos de Ejemplo:** Para el MVP, se utilizarán únicamente **datos de ejemplo** para validar el funcionamiento del sistema, no datos reales de vehículos o personas.
* **RNF7.3: Alcance del MVP:** El alcance se limitará al registro y consulta de la propiedad y el documento de compraventa iniciales, **sin abordar el historial completo de mantenimientos, multas, embargos, etc.**, aunque la arquitectura debe permitir su extensión.