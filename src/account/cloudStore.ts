import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  EditorPreferences,
  EditorShortcutMap,
  MotifItem,
  PerangkatProfile,
  Score,
  Section,
} from '../model/types';
import { migrateAndValidateScoreJson } from '../model/migration';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  extractBagianChunksForFirestore,
  sanitizeFirestoreId,
  sanitizeProjectForFirestore,
  stripUndefinedDeep,
} from './payloadGuard';

export interface CloudProjectRecord {
  projectId: string;
  judul: string;
  score: Score;
  updatedAtMs: number;
  hasPendingWrites: boolean;
  fromCache: boolean;
}

export type SettingsDocType = 'preferences' | 'shortcuts' | 'motifs' | 'styles';

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export async function ensureUserProfileDoc(
  user: User,
  acceptedPrivacyAt?: string
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        displayName: (user.displayName || 'Pengguna Laras Etam').slice(0, 120),
        email: (user.email || '').slice(0, 200),
        acceptedPrivacyAt: acceptedPrivacyAt ?? new Date().toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: (user.displayName || snap.data()?.displayName || 'Pengguna Laras Etam').slice(
          0,
          120
        ),
        email: (user.email || snap.data()?.email || '').slice(0, 200),
        ...(acceptedPrivacyAt ? { acceptedPrivacyAt: acceptedPrivacyAt.slice(0, 64) } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

async function hydrateChunkedScore(
  uid: string,
  projectId: string,
  baseScore: Score
): Promise<Score> {
  const path = `users/${uid}/projects/${projectId}/bagian`;
  try {
    const snap = await getDocs(
      query(collection(db, 'users', uid, 'projects', projectId, 'bagian'), orderBy('urutan', 'asc'))
    );
    const sections: Section[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data && data.data) {
        sections.push(data.data as Section);
      }
    });
    if (sections.length > 0) {
      return { ...baseScore, bagian: sections };
    }
    return baseScore;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveProjectToCloud(
  user: User,
  score: Score
): Promise<{ projectId: string; chunked: boolean }> {
  if (!user.emailVerified) {
    throw new Error('Verifikasi email diperlukan sebelum menyimpan ke Cloud Firestore.');
  }

  const uid = sanitizeFirestoreId(user.uid, 'user');
  const projectId = sanitizeFirestoreId(score.id, 'score');
  const path = `users/${uid}/projects/${projectId}`;
  const docRef = doc(db, 'users', uid, 'projects', projectId);

  const sanitized = sanitizeProjectForFirestore({
    judul: score.judul,
    versi: score.versi,
    notasi: score.notasi,
    laras: score.laras,
    pathet: score.pathet,
    isi: { ...score, id: projectId },
  });

  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        judul: sanitized.judul,
        versi: sanitized.versi,
        notasi: sanitized.notasi,
        laras: sanitized.laras,
        pathet: sanitized.pathet,
        isi: sanitized.isi,
        chunkedBagian: Boolean(sanitized.chunkedBagian),
        ...(sanitized.bagianIds ? { bagianIds: sanitized.bagianIds } : {}),
        updatedAt: serverTimestamp(),
      });
    }

    if (sanitized.chunkedBagian) {
      const chunks = extractBagianChunksForFirestore(score);
      for (const ch of chunks) {
        const chPath = `${path}/bagian/${ch.bagianId}`;
        const chRef = doc(db, 'users', uid, 'projects', projectId, 'bagian', ch.bagianId);
        try {
          const chSnap = await getDoc(chRef);
          if (!chSnap.exists()) {
            await setDoc(chRef, {
              projectId,
              bagianId: ch.bagianId,
              urutan: ch.urutan,
              data: ch.data,
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(chRef, {
              urutan: ch.urutan,
              data: ch.data,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, chPath);
        }
      }
    }

    return { projectId, chunked: Boolean(sanitized.chunkedBagian) };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProjectFromCloud(user: User, projectIdRaw: string): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const projectId = sanitizeFirestoreId(projectIdRaw, 'score');
  const path = `users/${uid}/projects/${projectId}`;

  try {
    const bagianSnap = await getDocs(
      collection(db, 'users', uid, 'projects', projectId, 'bagian')
    );
    for (const d of bagianSnap.docs) {
      await deleteDoc(d.ref);
    }
    await deleteDoc(doc(db, 'users', uid, 'projects', projectId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeUserCloudProjects(
  user: User,
  onChange: (records: CloudProjectRecord[]) => void
): () => void {
  if (!user.emailVerified) {
    onChange([]);
    return () => undefined;
  }

  const uid = sanitizeFirestoreId(user.uid, 'user');
  const colPath = `users/${uid}/projects`;
  const q = query(collection(db, 'users', uid, 'projects'), orderBy('updatedAt', 'desc'));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      void (async () => {
        const list: CloudProjectRecord[] = [];
        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          const rawScore = data?.isi;
          const migrated = migrateAndValidateScoreJson(rawScore);
          if (!migrated.ok) continue;

          let score = migrated.score;
          if (data?.chunkedBagian) {
            score = await hydrateChunkedScore(uid, docSnap.id, score);
          }
          list.push({
            projectId: docSnap.id,
            judul: typeof data?.judul === 'string' ? data.judul : score.judul,
            score,
            updatedAtMs: timestampToMs(data?.updatedAt),
            hasPendingWrites: docSnap.metadata.hasPendingWrites,
            fromCache: docSnap.metadata.fromCache,
          });
        }
        onChange(list);
      })();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, colPath);
    }
  );
}

export async function saveUserSettingsDoc(
  user: User,
  docType: SettingsDocType,
  payload: Record<string, unknown>
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}/settings/${docType}`;
  const ref = doc(db, 'users', uid, 'settings', docType);
  const cleanPayload = stripUndefinedDeep(payload);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        docType,
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadUserSettingsBundle(user: User): Promise<{
  preferences?: Partial<EditorPreferences>;
  shortcuts?: Partial<EditorShortcutMap>;
  motifs?: MotifItem[];
}> {
  if (!user.emailVerified) return {};
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}/settings`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'settings'));
    const out: {
      preferences?: Partial<EditorPreferences>;
      shortcuts?: Partial<EditorShortcutMap>;
      motifs?: MotifItem[];
    } = {};
    snap.forEach((d) => {
      const data = d.data();
      if (data?.docType === 'preferences' && data.payload) {
        out.preferences = data.payload as Partial<EditorPreferences>;
      } else if (data?.docType === 'shortcuts' && data.payload) {
        out.shortcuts = data.payload as Partial<EditorShortcutMap>;
      } else if (data?.docType === 'motifs' && data.payload?.items) {
        out.motifs = data.payload.items as MotifItem[];
      }
    });
    return out;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function savePerangkatToCloud(
  user: User,
  profile: PerangkatProfile
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const pid = sanitizeFirestoreId(profile.id, 'perangkat');
  const path = `users/${uid}/perangkat/${pid}`;
  const ref = doc(db, 'users', uid, 'perangkat', pid);

  try {
    const snap = await getDoc(ref);
    const cleanTuning = stripUndefinedDeep(profile.tuning);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: pid,
        nama: profile.nama.slice(0, 120) || 'Perangkat',
        keterangan: (profile.keterangan || '').slice(0, 300),
        tuning: cleanTuning,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        nama: profile.nama.slice(0, 120) || 'Perangkat',
        keterangan: (profile.keterangan || '').slice(0, 300),
        tuning: cleanTuning,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadPerangkatFromCloud(user: User): Promise<PerangkatProfile[]> {
  if (!user.emailVerified) return [];
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}/perangkat`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'perangkat'));
    const list: PerangkatProfile[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data?.id && data?.nama && data?.tuning) {
        list.push({
          id: String(data.id),
          nama: String(data.nama),
          keterangan: typeof data.keterangan === 'string' ? data.keterangan : '',
          tuning: data.tuning,
          soundMode: 'sintesis',
        });
      }
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Mengunduh seluruh data akun pengguna dalam format JSON (hak subjek data UU No. 27 Tahun 2022).
 */
export async function exportAllUserAccountDataJson(user: User): Promise<string> {
  if (!user.emailVerified) {
    throw new Error('Akun harus terverifikasi untuk mengunduh seluruh data cloud.');
  }
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const profileSnap = await getDoc(doc(db, 'users', uid));
  const projectsSnap = await getDocs(collection(db, 'users', uid, 'projects'));
  const settingsSnap = await getDocs(collection(db, 'users', uid, 'settings'));
  const perangkatSnap = await getDocs(collection(db, 'users', uid, 'perangkat'));

  const projects: unknown[] = [];
  for (const p of projectsSnap.docs) {
    const d = p.data();
    if (d?.chunkedBagian && d?.isi) {
      const hydrated = await hydrateChunkedScore(uid, p.id, d.isi as Score);
      projects.push({ id: p.id, ...d, isi: hydrated });
    } else {
      projects.push({ id: p.id, ...d });
    }
  }

  return JSON.stringify(
    {
      dieksportPada: new Date().toISOString(),
      aplikasi: 'Laras Etam',
      regulasi: 'Ekspor data pribadi mengacu pada prinsip UU No. 27 Tahun 2022',
      profil: profileSnap.exists() ? profileSnap.data() : { uid },
      proyek: projects,
      pengaturan: settingsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      perangkatTuning: perangkatSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    },
    null,
    2
  );
}

/**
 * Menghapus seluruh koleksi pengguna di Firestore sebelum deleteUser() pada Auth (U22).
 */
export async function deleteAllUserCloudData(user: User): Promise<void> {
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const basePath = `users/${uid}`;

  try {
    const projectsSnap = await getDocs(collection(db, 'users', uid, 'projects'));
    for (const p of projectsSnap.docs) {
      const bagSnap = await getDocs(collection(db, 'users', uid, 'projects', p.id, 'bagian'));
      for (const b of bagSnap.docs) {
        await deleteDoc(b.ref);
      }
      await deleteDoc(p.ref);
    }

    const settingsSnap = await getDocs(collection(db, 'users', uid, 'settings'));
    for (const s of settingsSnap.docs) {
      await deleteDoc(s.ref);
    }

    const perangkatSnap = await getDocs(collection(db, 'users', uid, 'perangkat'));
    for (const pr of perangkatSnap.docs) {
      await deleteDoc(pr.ref);
    }

    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, basePath);
  }
}

/**
 * OPSIONAL (F21.1): Membuat tautan baca-saja publik di /shared/{shareId}.
 */
export async function createReadOnlyShareLink(
  user: User,
  score: Score
): Promise<{ shareId: string; url: string }> {
  if (!user.emailVerified) {
    throw new Error('Masuk dan verifikasi email terlebih dahulu untuk membagikan partitur.');
  }
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const shareId = sanitizeFirestoreId(`share-${score.id.slice(0, 12)}-${Date.now().toString(36)}`, 'share');
  const path = `shared/${shareId}`;
  const ref = doc(db, 'shared', shareId);

  try {
    await setDoc(ref, {
      shareId,
      ownerUid: uid,
      judul: (score.judul || 'Partitur').slice(0, 200),
      isPublic: true,
      scoreData: stripUndefinedDeep(score),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const url = `${window.location.origin}${window.location.pathname}?shared=${encodeURIComponent(shareId)}`;
    return { shareId, url };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadSharedScoreById(shareIdRaw: string): Promise<Score | null> {
  const shareId = sanitizeFirestoreId(shareIdRaw, 'share');
  const path = `shared/${shareId}`;
  try {
    const snap = await getDoc(doc(db, 'shared', shareId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const migrated = migrateAndValidateScoreJson(data?.scoreData);
    return migrated.ok ? migrated.score : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}
