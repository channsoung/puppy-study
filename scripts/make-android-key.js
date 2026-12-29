/**
 * Makes the key that signs the Android app, outside this public repository. Run it once:
 *   npm run android:key
 */
const { Buffer } = require('node:buffer');
const { generateKeyPairSync, randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const forge = require('node-forge');

const folder = path.resolve(process.argv[2] ?? path.join(os.homedir(), 'puppy-study-android-key'));
if (fs.existsSync(folder)) {
  console.error(`Stopped, because this folder already exists: ${folder}`);
  console.error('It may hold the key your installed app needs. Nothing was changed.');
  process.exit(1);
}

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 4096,
  privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});
const key = forge.pki.privateKeyFromPem(privateKey);
const certificate = forge.pki.createCertificate();
certificate.publicKey = forge.pki.setRsaPublicKey(key.n, key.e);
certificate.serialNumber = `01${randomBytes(8).toString('hex')}`;
certificate.validity.notAfter.setFullYear(certificate.validity.notBefore.getFullYear() + 30);
const name = [{ name: 'commonName', value: 'Puppy Study' }];
certificate.setSubject(name);
certificate.setIssuer(name);
certificate.sign(key, forge.md.sha256.create());

const password = randomBytes(24).toString('base64url');
const store = forge.pkcs12.toPkcs12Asn1(key, [certificate], password, {
  algorithm: '3des',
  friendlyName: 'puppy-study',
});
const file = Buffer.from(forge.asn1.toDer(store).getBytes(), 'binary');

fs.mkdirSync(folder, { recursive: true });
fs.writeFileSync(path.join(folder, 'puppy-study.p12'), file, { mode: 0o600 });
fs.writeFileSync(path.join(folder, 'ANDROID_KEYSTORE_BASE64.txt'), file.toString('base64'), { mode: 0o600 });
fs.writeFileSync(path.join(folder, 'ANDROID_KEYSTORE_PASSWORD.txt'), password, { mode: 0o600 });

console.log(`Made the key in ${folder}`);
console.log('Add the two .txt files to GitHub as repository secrets with the same names, without .txt.');
console.log('Keep a private copy of the folder. Without it, updates cannot be installed over the app.');
