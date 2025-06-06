# Guía Rápida: Preparación del Entorno de Desarrollo en Gitpod

¡Hola! Esta guía es para explicarte de forma sencilla qué hemos hecho para que tu proyecto de blockchain esté listo para funcionar rápidamente en Gitpod.

## ¿Cuál es el Objetivo de Este Paso?

El objetivo principal es que, cada vez que abras este proyecto en Gitpod, **no tengas que preocupar por instalar y configurar manualmente las herramientas necesarias**. Gitpod hará todo el trabajo por ti. Esto significa:

* **Menos tiempo de espera:** Empezarás a trabajar casi al instante.
* **Menos errores:** Las configuraciones complejas se harán automáticamente, reduciendo la posibilidad de fallos.
* **Todos trabajan igual:** Tu equipo y tú siempre tendrán el mismo entorno de desarrollo, evitando problemas de "en mi máquina funciona".

## ¿Qué se ha hecho exactamente?

Hemos configurado un archivo especial (`.gitpod.yml`) que le dice a Gitpod cómo preparar tu "espacio de trabajo" (que es como tu computadora virtual en la nube) de la siguiente manera:

1.  **Software Base:** Nos aseguramos de que Node.js y npm (herramientas esenciales para el desarrollo web y de smart contracts) estén siempre disponibles y listos para usar, aprovechando lo que Gitpod ya ofrece.
2.  **Herramientas para Ethereum:** Instalamos automáticamente programas específicos como:
    * **Truffle y Hardhat:** Son marcos de trabajo que te ayudan a construir, probar e implementar tus contratos inteligentes en Ethereum.
    * **Ganache CLI:** Es una red de blockchain local que te permite probar tus contratos sin necesidad de conectarte a una red real (como Ethereum Mainnet), haciendo las pruebas más rápidas y gratuitas.
3.  **Configuración de Hyperledger Fabric:** Esta es la parte más grande. Configuramos todo lo necesario para trabajar con redes de blockchain empresariales como Fabric:
    * **Descarga de Componentes:** Bajamos los archivos y programas (binarios) de Fabric y sus "imágenes Docker" (plantillas para crear los servidores de la red).
    * **Organización del Entorno:** Pusimos estos archivos en un lugar específico dentro de tu espacio de trabajo para que estén organizados.
    * **Acceso Fácil:** Ajustamos la configuración de tu terminal para que puedas usar los comandos de Fabric (como `peer` o `orderer`) directamente, sin tener que escribir rutas largas.
4.  **Verificación Automática:** Los mismos pasos de configuración incluyen una pequeña prueba para asegurarnos de que todo se instaló correctamente.

## ¿Cómo puedes empezar a usarlo?

¡Es muy fácil! Simplemente haz clic en el siguiente enlace. Gitpod se encargará de abrir tu proyecto y prepararlo para que empieces a desarrollar:

[Abrir Proyecto en Gitpod](https://gitpod.io/#https://github.com/Camilo-Correa/registro-vehicular-blockchain/tree/feature/env-blockchain)

---