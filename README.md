# 🚗 Registro Vehicular con Blockchain Híbrida – Proyecto de Grado

Este repositorio contiene el desarrollo del prototipo de un sistema de información basado en **blockchain híbrida** (Ethereum pública + Hyperledger privada), con el objetivo de mejorar la **trazabilidad y transparencia en el proceso de compra y venta de vehículos usados** en Colombia.

🔐 El sistema garantiza integridad, descentralización, y acceso a historiales verificables mediante **contratos inteligentes**.

---

## 📚 Índice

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

## 🎯 Objetivo General

Desarrollar un sistema de información híbrido que registre el historial vehicular de forma segura, descentralizada y accesible, empleando tecnologías blockchain, smart contracts, y arquitectura MERN.

---

## 📦 Estructura del Repositorio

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
