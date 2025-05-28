 # Sistema de Trazabilidad Vehicular basado en Blockchain

 Este proyecto tiene como objetivo desarrollar un prototipo funcional de un sistema de información descentralizada e híbrido para la trazabilidad, seguridad y transparencia en el registro de vehículos en Colombia, utilizando tecnología Blockchain.

 ## Stack Tecnológico 
 
 -**Frontend:** React + Tailwind CSS
 -**Backend:** Node.js + Express + MongoDB
 -**Blockchain:** Solidity (Ethereum) + Hyperledger (privado)
 -**API:** Web3.js / REST API
 -**Contenedores:** Docker
 
 ## Objetivos del Proyecto
 
 - Garantizar la autenticidad de la propiedad vehicular
 - Reducir el fraude en el proceso de traspaso
 - Integrar contratos inteligentes (Smart Contracts)
 - Registrar historial completo de un vehículo

 ## Modulos del Proyecto
 
 | Fase         | Estado       |
 |------------  |--------------|
 | Fase inicial | Arquitectura | 
 | Fase 2       | Blockchain   |
 | Fase 3       | Frontend     |
 | Fase 4       | Backend      |
 | Global       | Documentación|

##  Índice

- [🎯 Objetivo General](#-objetivo-general)
- [📦 Estructura del Repositorio](#-estructura-del-repositorio)
- [🚀 Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [🧪 Metodología XP](#-metodología-xp)
- [🗂 Gestión con GitHub Projects](#-gestión-con-github-projects)
- [📥 Instalación Local](#-instalación-local)
- [📆 Cronograma General](#-cronograma-general)
- [📄 Documentación](#-documentación)
- [📫 Contacto](#-contacto)

---


## Estructura del Repositorio

```bash
registro-vehicular-blockchain/
│
├── blockchain/           # Contratos inteligentes (Solidity)
│   └── RegistroVehicular.sol
│
├── backend/              # API REST con Node.js y Express
│   ├── controllers/
│   ├── routes/
│   └── services/
│
├── frontend/             # Aplicación cliente en React + Tailwind
│   ├── src/
│   └── public/
│
├── docs/                 # Documentación técnica y normativa
│   ├── normativa.md
│   ├── casos_de_uso.md
│   └── arquitectura.md
│
└── README.md             # Este archivo
