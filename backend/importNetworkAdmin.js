// backend/importNetworkAdmin.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Wallets } = require('fabric-network');

async function main() {
  try {
    // ================================
    // 1. Calcular rutas dinámicas
    // ================================
    const projectRoot = path.resolve(__dirname, '..');
    const orgBase = path.join(
      projectRoot,
      'fabric-setup',
      'fabric-samples',
      'test-network',
      'organizations',
      'peerOrganizations',
      'org1.example.com'
    );

    const signCertsDir = path.join(orgBase, 'users', 'Admin@org1.example.com', 'msp', 'signcerts');
    const keystoreDir = path.join(orgBase, 'users', 'Admin@org1.example.com', 'msp', 'keystore');

    if (!fs.existsSync(signCertsDir) || !fs.existsSync(keystoreDir)) {
      console.error('❌ No encontré los certificados/keystore en las rutas esperadas:');
      console.error('signcerts:', signCertsDir);
      console.error('keystore:', keystoreDir);
      process.exit(1);
    }

    // ================================
    // 2. Cargar certificado y clave
    // ================================
    const certFiles = fs.readdirSync(signCertsDir).filter(f => f.endsWith('.pem'));
    const keyFiles = fs.readdirSync(keystoreDir);

    if (certFiles.length === 0 || keyFiles.length === 0) {
      console.error('❌ No se encontraron archivos de certificado o clave en los directorios.');
      process.exit(1);
    }

    const certPath = path.join(signCertsDir, certFiles[0]);
    const keyPath = path.join(keystoreDir, keyFiles[0]);

    const certificate = fs.readFileSync(certPath, 'utf8');
    const privateKey = fs.readFileSync(keyPath, 'utf8');

    // ================================
    // 3. Configurar wallet en backend
    // ================================
    const walletPath = path.join(__dirname, process.env.FABRIC_WALLET_PATH || 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const mspId = process.env.FABRIC_MSPID || 'Org1MSP';

    const x509Identity = {
      credentials: { certificate, privateKey },
      mspId: mspId,
      type: 'X.509',
    };

    // Sobrescribe admin si ya existe
    await wallet.put('admin', x509Identity);

    console.log('✅ Admin importado en wallet:', walletPath);
    console.log('   Certificado:', certPath);
    console.log('   Clave privada:', keyPath);
  } catch (err) {
    console.error('❌ Error importando admin:', err);
    process.exit(1);
  }
}

main();
