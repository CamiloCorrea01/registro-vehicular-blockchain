/*
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

const fs = require('fs');
const path = require('path');
const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');

async function main() {
  try {
    // ================================
    // 1. Detectar la raíz del proyecto
    // ================================
    const projectRoot = path.resolve(__dirname, '..');

    // ================================
    // 2. Cargar el connection profile
    // ================================
    const ccpPath = path.resolve(
      projectRoot,
      'fabric-setup/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json'
    );
    console.log(`👉 Usando connection profile: ${ccpPath}`);

    if (!fs.existsSync(ccpPath)) {
      throw new Error(`No se encontró el connection profile en: ${ccpPath}`);
    }

    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // ================================
    // 3. Configurar CA
    // ================================
    const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
    const caTLSCACerts = caInfo.tlsCACerts.pem;
    const ca = new FabricCAServices(
      caInfo.url,
      { trustedRoots: caTLSCACerts, verify: false },
      caInfo.caName
    );

    // ================================
    // 4. Cargar wallet
    // ================================
    const walletPath = path.join(__dirname, 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    console.log(`📂 Wallet path: ${walletPath}`);

    // ================================
    // 5. Verificar si el usuario ya existe
    // ================================
    const userIdentity = await wallet.get('appUser');
    if (userIdentity) {
      console.log('✅ La identidad "appUser" ya existe en el wallet.');
      return;
    }

    // ================================
    // 6. Verificar que el admin exista
    // ================================
    const adminIdentity = await wallet.get('admin');
    if (!adminIdentity) {
      console.log('❌ El admin no existe en el wallet. Primero ejecuta enrollAdmin.js');
      return;
    }

    // ================================
    // 7. Construir un proveedor de identidades con admin
    // ================================
    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, 'admin');

    // ================================
    // 8. Registrar y enrolar el usuario appUser
    // ================================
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
      mspId: 'Org1MSP',
      type: 'X.509',
    };

    await wallet.put('appUser', x509Identity);
    console.log('🎉 Usuario "appUser" registrado e importado al wallet con éxito.');
  } catch (error) {
    console.error(`❌ Error al registrar usuario: ${error.message}`);
    process.exit(1);
  }
}

main();
