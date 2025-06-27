
const { keccak256 } = require('ethers/lib/utils'); // utilidad de ethers para keccak256

/**
 * @dev Genera el hash Keccak256 de una cadena de texto.
 * @param {string} text La cadena de texto a hashear cedula
 * @returns {string} El hash Keccak256 en formato hexadecimal (bytes32).
 */
const generateKeccak256Hash = (text) => {
    if (!text || typeof text !== 'string') {
        throw new Error('El texto para hashear debe ser una cadena no vacía.');
    }
    return keccak256(Buffer.from(text));
};

module.exports = {
    generateKeccak256Hash
};