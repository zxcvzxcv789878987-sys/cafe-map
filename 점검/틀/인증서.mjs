// 점검이 도는 동안만 쓰는 인증서를 그 자리에서 만든다. 파일로 남기지 않는다.
import { generateKeyPairSync, sign, randomBytes } from 'node:crypto';
const len = (n) => n < 128 ? Buffer.from([n]) : n < 256 ? Buffer.from([0x81, n]) : Buffer.from([0x82, n >> 8, n & 255]);
const tlv = (t, ...b) => { const x = Buffer.concat(b); return Buffer.concat([Buffer.from([t]), len(x.length), x]); };
const seq = (...b) => tlv(0x30, ...b);
const oid = (...hex) => tlv(6, Buffer.from(hex));
const utc = (d) => tlv(0x17, Buffer.from(d.toISOString().replace(/[-:T]/g, '').slice(2, 14) + 'Z'));
export function makeCert() {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const alg = seq(oid(0x2a, 0x86, 0x48, 0xce, 0x3d, 4, 3, 2));                       // ecdsa-with-SHA256
  const name = seq(tlv(0x31, seq(oid(0x55, 4, 3), tlv(0x0c, Buffer.from('cafe-map check')))));
  const serial = Buffer.concat([Buffer.from([1]), randomBytes(8)]);
  const day = 864e5, now = Date.now();
  const tbs = seq(tlv(0xa0, tlv(2, Buffer.from([2]))), tlv(2, serial), alg, name, seq(utc(new Date(now - day)), utc(new Date(now + 2 * day))), name, publicKey.export({ type: 'spki', format: 'der' }));
  const cert = seq(tbs, alg, tlv(3, Buffer.from([0]), sign('sha256', tbs, privateKey)));
  return { key: privateKey.export({ type: 'pkcs8', format: 'pem' }), cert: '-----BEGIN CERTIFICATE-----\n' + cert.toString('base64').replace(/(.{64})/g, '$1\n') + '\n-----END CERTIFICATE-----\n' };
}
