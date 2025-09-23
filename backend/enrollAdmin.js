/*
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
    try {
        // Detectar la raíz del proyecto (sube 1 nivel desde backend/)
        const projectRoot = path.resolve(__dirname, '..');

        // ================================
        // 1. Cargar el connection profile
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
        // 2. Crear el cliente de Fabric-CA
        // ================================
        const caInfo = ccp.certificateAuthorities['ca.org1.example.com'];
        const caTLSCACerts = caInfo.tlsCACerts.pem;
        const ca = new FabricCAServices(
            caInfo.url,
            { trustedRoots: caTLSCACerts, verify: false },
            caInfo.caName
        );

        // ================================
        // 3. Preparar el wallet local
        // ================================
        const walletPath = path.join(__dirname, 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        console.log(`📂 Wallet path: ${walletPath}`);

        // ================================
        // 4. Verificar si admin ya existe
        // ================================
        const identity = await wallet.get('admin');
        if (identity) {
            console.log('✅ Admin ya está en el wallet');
            return;
        }

        // ================================
        // 5. Enrollar al admin
        // ================================
        const enrollment = await ca.enroll({
            enrollmentID: 'admin',
            enrollmentSecret: 'adminpw',
        });

        const x509Identity = {
            credentials: {
                certificate: enrollment.certificate,
                privateKey: enrollment.key.toBytes(),
            },
            mspId: 'Org1MSP',
            type: 'X.509',
        };
        await wallet.put('admin', x509Identity);
        console.log('🎉 Admin enrolado y guardado en el wallet');
    } catch (error) {
        console.error(`❌ Error al importar admin: ${error.message}`);
        process.exit(1);
    }
}

main();
