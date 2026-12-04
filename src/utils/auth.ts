import { AuthUser, StoredAccount } from '../types';

const ACCOUNTS_KEY = 'hued_student_accounts_v1';
const SESSION_KEY = 'hued_student_session_v1';

export const DEMO_CREDENTIALS = {
  studentId: '23S1010045',
  email: '23s1010045@dhsphue.edu.vn',
  password: '123456',
  fullName: 'Nguyễn Minh Anh',
  major: 'Sư phạm Toán học',
};

export async function hashPassword(password: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`hued_salt_v1:${password}`);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic encoding if subtle crypto is unavailable
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export function getStoredAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
}

export async function ensureDemoAccountSeeded(): Promise<void> {
  const accounts = getStoredAccounts();
  const exists = accounts.some(
    (a) => a.studentId.toLowerCase() === DEMO_CREDENTIALS.studentId.toLowerCase()
  );
  if (!exists) {
    const passwordHash = await hashPassword(DEMO_CREDENTIALS.password);
    const demoAccount: StoredAccount = {
      id: 'demo-student-hued',
      studentId: DEMO_CREDENTIALS.studentId,
      fullName: DEMO_CREDENTIALS.fullName,
      email: DEMO_CREDENTIALS.email,
      major: DEMO_CREDENTIALS.major,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    saveStoredAccounts([demoAccount, ...accounts]);
  }
}

export function getCurrentSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || !parsed.id || !parsed.studentId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(user: AuthUser): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function loginWithCredentials(
  identifier: string,
  password: string
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  await ensureDemoAccountSeeded();
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) {
    return { ok: false, error: 'Vui lòng nhập mã sinh viên hoặc email.' };
  }
  if (!password) {
    return { ok: false, error: 'Vui lòng nhập mật khẩu.' };
  }

  const accounts = getStoredAccounts();
  const matched = accounts.find(
    (acc) =>
      acc.studentId.toLowerCase() === normalized || acc.email.toLowerCase() === normalized
  );

  if (!matched) {
    return {
      ok: false,
      error: 'Không tìm thấy tài khoản sinh viên này. Bạn có thể đăng ký mới hoặc dùng tài khoản mẫu.',
    };
  }

  const passwordHash = await hashPassword(password);
  if (matched.passwordHash !== passwordHash) {
    return { ok: false, error: 'Mật khẩu không chính xác. Vui lòng thử lại.' };
  }

  const user: AuthUser = {
    id: matched.id,
    studentId: matched.studentId,
    fullName: matched.fullName,
    email: matched.email,
    major: matched.major,
    isDemo: matched.id === 'demo-student-hued',
  };
  saveSession(user);
  return { ok: true, user };
}

export async function registerStudentAccount(input: {
  studentId: string;
  fullName: string;
  email: string;
  major: string;
  password: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  await ensureDemoAccountSeeded();

  const studentId = input.studentId.trim().toUpperCase();
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();

  if (studentId.length < 4) {
    return { ok: false, error: 'Mã sinh viên cần có ít nhất 4 ký tự (VD: 23S1010045).' };
  }
  if (fullName.length < 2) {
    return { ok: false, error: 'Vui lòng nhập họ và tên đầy đủ.' };
  }
  if (!email.includes('@') || !email.includes('.')) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'Mật khẩu cần có tối thiểu 6 ký tự.' };
  }

  const accounts = getStoredAccounts();
  const duplicate = accounts.find(
    (a) => a.studentId.toUpperCase() === studentId || a.email.toLowerCase() === email
  );
  if (duplicate) {
    return {
      ok: false,
      error: 'Mã sinh viên hoặc email này đã được đăng ký trước đó.',
    };
  }

  const passwordHash = await hashPassword(input.password);
  const newAccount: StoredAccount = {
    id: `sv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId,
    fullName,
    email,
    major: input.major,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  saveStoredAccounts([newAccount, ...accounts]);

  const user: AuthUser = {
    id: newAccount.id,
    studentId: newAccount.studentId,
    fullName: newAccount.fullName,
    email: newAccount.email,
    major: newAccount.major,
    isDemo: false,
  };
  saveSession(user);
  return { ok: true, user };
}

export async function loginAsDemoStudent(): Promise<AuthUser> {
  await ensureDemoAccountSeeded();
  const user: AuthUser = {
    id: 'demo-student-hued',
    studentId: DEMO_CREDENTIALS.studentId,
    fullName: DEMO_CREDENTIALS.fullName,
    email: DEMO_CREDENTIALS.email,
    major: DEMO_CREDENTIALS.major,
    isDemo: true,
  };
  saveSession(user);
  return user;
}
