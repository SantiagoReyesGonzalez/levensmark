export interface AdminEnv {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
}

const COOKIE_NAME = 'levensmark_admin';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return toHex(sig);
}

function getSigningSecret(env: AdminEnv): string {
  if (env.ADMIN_SESSION_SECRET && env.ADMIN_SESSION_SECRET.trim().length > 0) {
    return env.ADMIN_SESSION_SECRET.trim();
  }
  return `${env.ADMIN_PASSWORD ?? ''}::levensmark-session-key`;
}

export function isAdminConfigured(env: AdminEnv): boolean {
  return Boolean(env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length > 0);
}

export function verifyPassword(input: string, env: AdminEnv): boolean {
  if (!isAdminConfigured(env)) return false;
  const enc = new TextEncoder();
  return timingSafeEqualBytes(enc.encode(input), enc.encode(env.ADMIN_PASSWORD!.trim()));
}

export async function createSessionCookie(request: Request, env: AdminEnv): Promise<string> {
  const exp = String(Date.now() + SESSION_TTL_MS);
  const sig = await signPayload(exp, getSigningSecret(env));
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [
    `${COOKIE_NAME}=${exp}.${sig}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(request: Request): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function readCookieValue(request: Request, name: string): string | null {
  const raw = request.headers.get('Cookie');
  if (!raw) return null;
  for (const chunk of raw.split(';')) {
    const [k, ...rest] = chunk.trim().split('=');
    if (k === name) {
      return rest.join('=');
    }
  }
  return null;
}

export async function verifyAdminSession(request: Request, env: AdminEnv): Promise<boolean> {
  if (!isAdminConfigured(env)) return false;
  const token = readCookieValue(request, COOKIE_NAME);
  if (!token) return false;

  const [expStr, providedSig] = token.split('.');
  if (!expStr || !providedSig) return false;

  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;

  const expectedSig = await signPayload(expStr, getSigningSecret(env));
  const enc = new TextEncoder();
  return timingSafeEqualBytes(enc.encode(providedSig), enc.encode(expectedSig));
}
