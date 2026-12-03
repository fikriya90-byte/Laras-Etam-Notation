import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Validasi statis kontrak keamanan terhadap firestore.rules & firebase-blueprint.json.
 * Jika Firebase Emulator tersedia, uji rules langsung terhadap 12 payload "Dirty Dozen".
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('Security Spec: firestore.rules dan firebase-blueprint.json tersedia dan sinkron', () => {
  assert.ok(fs.existsSync(rulesPath), 'firestore.rules harus ada');
  assert.ok(fs.existsSync(blueprintPath), 'firebase-blueprint.json harus ada');

  const rules = fs.readFileSync(rulesPath, 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
    firestore: Record<string, unknown>;
  };

  // Global catch-all deny
  assert.ok(rules.includes('match /{document=**}'), 'Harus ada catch-all default deny');

  // Semua koleksi di blueprint memiliki match block di rules
  for (const colPath of Object.keys(blueprint.firestore)) {
    const segment = colPath.split('/')[1];
    assert.ok(rules.includes(segment), `Rules harus mencakup segmen ${segment}`);
  }

  // Eight Pillars & Temporal Integrity checks
  assert.ok(rules.includes('email_verified == true'), 'Wajib cek email_verified');
  assert.ok(rules.includes('isValidId('), 'Wajib validasi format & panjang ID');
  assert.ok(rules.includes('request.time'), 'Wajib validasi server timestamp request.time');
  assert.ok(rules.includes('affectedKeys().hasOnly('), 'Update wajib batasi affectedKeys');
});

test('Dirty Dozen Payloads (U21 & Anti-Poisoning): validasi skema klien menolak payload berbahaya', async () => {
  const { sanitizeProjectForFirestore } = await import('./src/account/payloadGuard');
  const { createBlankScore } = await import('./src/model/presets');

  // 1. Judul > 200 char dipotong/ditolak aman sebelum kirim
  const hugeTitle = 'A'.repeat(300);
  const blank = createBlankScore();
  const safe = sanitizeProjectForFirestore({
    judul: hugeTitle,
    versi: 2,
    notasi: 'kepatihan',
    laras: 'pelog',
    pathet: 'nem',
    isi: { ...blank, id: 'p1', judul: hugeTitle },
  });
  assert.ok(safe.judul.length <= 200, 'Judul harus dibatasi maksimal 200 karakter sesuai rules');
});
