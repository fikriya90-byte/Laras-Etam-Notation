import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export interface AuthErrorFriendly {
  code: string;
  message: string;
}

export function mapFirebaseAuthError(err: unknown): AuthErrorFriendly {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : 'unknown';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return { code, message: 'Jendela masuk Google ditutup sebelum selesai.' };
    case 'auth/popup-blocked':
      return {
        code,
        message: 'Pop-up diblokir peramban. Izinkan pop-up untuk masuk dengan Google.',
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'Metode masuk Email/Sandi belum diaktifkan di Firebase Console proyek ini. Aktifkan di Authentication > Sign-in method atau gunakan Masuk dengan Google.',
      };
    case 'auth/email-already-in-use':
      return { code, message: 'Alamat email ini sudah terdaftar. Silakan masuk.' };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { code, message: 'Email atau kata sandi tidak cocok.' };
    case 'auth/weak-password':
      return { code, message: 'Kata sandi terlalu lemah (minimal 6 karakter).' };
    case 'auth/invalid-email':
      return { code, message: 'Format alamat email tidak valid.' };
    case 'auth/too-many-requests':
      return { code, message: 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.' };
    case 'auth/requires-recent-login':
      return {
        code,
        message: 'Demi keamanan, silakan keluar lalu masuk kembali sebelum menghapus akun.',
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message:
          'Domain situs ini belum diizinkan di Firebase Console. Tambahkan domain GitHub Pages Anda di Authentication > Settings > Authorized domains.',
      };
    default:
      return {
        code,
        message: err instanceof Error ? err.message : 'Gagal memproses autentikasi akun.',
      };
  }
}

export function subscribeAuthState(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function loginWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
  }
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) throw new Error('Tidak ada pengguna yang sedang masuk.');
  await sendEmailVerification(auth.currentUser);
}

export async function refreshCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutAccount(): Promise<void> {
  await signOut(auth);
}

export async function deleteFirebaseAuthUser(user: User): Promise<void> {
  await deleteUser(user);
}
