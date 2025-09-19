require('dotenv').config();
const fs = require('fs');
const path = require('path');
const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');

async function main() {
  try {
    // === 1. Cargar el connection profile ===
    const ccpPath = process.env.FABRIC_CONNECTION_PROFILE_PATH;
    console.log("👉 Usando connection profile:", ccpPath);
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // === 2. Extraer datos de la CA de Org1 ===
    const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(
      caInfo.url,
      { trustedRoots: caTLSCACerts, verify: false },
      caInfo.caName
    );

    // === 3. Preparar el wallet ===
    const walletPath = path.join(__dirname, process.env.FABRIC_WALLET_PATH);
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    console.log(`👉 Wallet path: ${walletPath}`);

    // === 4. Verificar si ya existe el admin ===
    const identity = await wallet.get('admin');
    if (identity) {
      console.log('✅ La identidad "admin" ya existe en el wallet.');
      return;
    }

    // === 5. Enroll admin ===
    const enrollment = await ca.enroll({
      enrollmentID: 'admin',
      enrollmentSecret: 'adminpw',
    });

    const x509Identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: process.env.FABRIC_MSPID,
      type: 'X.509',
    };

    await wallet.put('admin', x509Identity);
    console.log('✅ Admin importado al wallet con éxito.');
  } catch (error) {
    console.error(`❌ Error al importar admin: ${error.message}`);
    process.exit(1);
  }
}

main();
