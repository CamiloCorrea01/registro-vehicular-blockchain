# Registro Vehicular Descentralizado - Backend
Este repositorio contiene el código del backend para la aplicación de Registro Vehicular. Su función principal es ser el "orquestador", conecta la interfaz de usuario con dos sistemas de registro digital (blockchains: Ethereum pública y Hyperledger Fabric privada) y una base de datos tradicional (MongoDB).

## Backend como orquestador:

Ethereum (Blockchain Pública): Para un historial transparente e inalterable de los vehículos. Aquí se registra quién es el dueño (con un código anónimo) y los eventos importantes, como los traspasos. Cualquiera puede ver esta información.

Hyperledger Fabric (Blockchain Privada): Para guardar de forma segura datos sensibles y privados de los dueños, como su número de identificación real. Solo personas autorizadas (como un Organismo de Tránsito) pueden ver esta información, garantizando la privacidad.

MongoDB (Base de Datos Tradicional): Para la información de los usuarios y para gestionar procesos temporales, como las solicitudes de traspaso.

## Procesos clave:

- Registro Inicial: Un Organismo de Tránsito registra un vehículo nuevo. El backend guarda la información básica en la blockchain pública y los datos privados del dueño en la privada, manteniéndolos conectados.

- Solicitud de Traspaso: Un Vendedor inicia el proceso para cambiar la propiedad de su vehículo. El backend verifica que es el dueño y guarda la solicitud en la base de datos, esperando la aprobación oficial.

- Aprobación del Traspaso: El Organismo de Tránsito revisa y aprueba la solicitud. El backend actualiza la propiedad en ambas blockchains, completando el traspaso.

- Verificación del Comprador: Una vez hecho el traspaso, el Comprador puede revisar el historial público del vehículo para confirmar que la propiedad ha cambiado a su favor.

## Descripción del Proyecto
Este proyecto combina la transparencia de Ethereum con la privacidad de Hyperledger Fabric para el registro y traspaso de vehículos, usando MongoDB para la gestión de usuarios y solicitudes. El backend ofrece una API REST para estas operaciones.

### Características Principales
- API RESTful para todas las operaciones.

- Sistema de autenticación y roles con JWT.

- Integración (actualmente con simulaciones) con Ethereum y Hyperledger Fabric.

- Uso de MongoDB.

- Generación de códigos de seguridad (hashes).

- Pruebas automáticas para los flujos principales.

- Documentación de la API con Swagger UI.

## API Endpoints
Todos los detalles de la API están en la documentación de Swagger UI. Accede a ella en tu navegador cuando el servidor esté corriendo:

* [Documentación Interactiva de API - Servidor Local Generalmente(Swagger UI)](http://localhost:3000/api-docs/)
 

## endpoints implementados son:

### Rutas de Autenticación (/api/auth)
* POST /api/auth/register: Registra un nuevo usuario.

* POST /api/auth/login: Inicia sesión y obtiene un token JWT.

### Rutas de Vehículos (/api/vehicles)
* GET /api/vehicles/:identifier/history: Consulta el historial público de un vehículo.

* GET /api/vehicles/me/vehicles: Lista los vehículos que posee el usuario autenticado.

* POST /api/vehicles/initial-registration: Registra la inscripción inicial de un nuevo vehículo (solo Organismo de Tránsito).

* POST /api/vehicles/transfer-request: Inicia una solicitud de traspaso (solo propietario).

* POST /api/vehicles/complete-transfer: Completa un traspaso (solo Organismo de Tránsito).

### Rutas de Organismo de Tránsito (/api/organismo-transito)
* GET /api/organismo-transito/pending-transfers: Obtiene las solicitudes de traspaso pendientes de aprobación.

## Estrategia de Simulación (Mocks)
Para el desarrollo y pruebas, el backend usa "mocks" (simulaciones) de Ethereum y Hyperledger Fabric. USE_MOCKS en .env controla si se usan estas simulaciones o los sistemas reales.

## Pruebas Automatizadas
Usamos Jest y Supertest para probar el código.

## Licencia
Este proyecto usa la Licencia MIT. Eres libre de usar, copiar, modificar y distribuir el código, siempre que incluyas el aviso de licencia. Es ideal para proyectos académicos por su flexibilidad.


