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

    // === 2. Configurar CA ===
    const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(
      caInfo.url,
      { trustedRoots: caTLSCACerts, verify: false },
      caInfo.caName
    );

    // === 3. Cargar wallet ===
    const walletPath = path.join(__dirname, process.env.FABRIC_WALLET_PATH);
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    console.log(`👉 Wallet path: ${walletPath}`);

    // === 4. Verificar si el usuario ya existe ===
    const userIdentity = await wallet.get('appUser');
    if (userIdentity) {
      console.log('✅ La identidad "appUser" ya existe en el wallet.');
      return;
    }

    // === 5. Verificar que el admin exista ===
    const adminIdentity = await wallet.get('admin');
    if (!adminIdentity) {
      console.log('❌ El admin no existe en el wallet. Primero ejecuta enrollAdmin.js');
      return;
    }

    // === 6. Construir un proveedor de identidades con admin ===
    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, 'admin');

    // === 7. Registrar y enrolar el usuario appUser ===
    const secret = await ca.register(
      {
        affiliation: 'org1.department1',
        enrollmentID: 'appUser',
        role: 'client',
      },
      adminUser
    );

    const enrollment = await ca.enroll({
      enrollmentID: 'appUser',
      enrollmentSecret: secret,
    });

    const x509Identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: process.env.FABRIC_MSPID,
      type: 'X.509',
    };

    await wallet.put('appUser', x509Identity);
    console.log('✅ Usuario "appUser" registrado e importado al wallet con éxito.');
  } catch (error) {
    console.error(`❌ Error al registrar usuario: ${error.message}`);
    process.exit(1);
  }
}

main();
