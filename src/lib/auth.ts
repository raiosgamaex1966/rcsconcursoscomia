export const SESSION_COOKIE_NAME = "rcs_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 dias

export type UserRole = "admin" | "aluno";

export interface SessionPayload {
  email: string;
  role: UserRole;
  exp: number;
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.DATABASE_URL ||
    "rcs-concursos-local-dev-secret-2026"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function signBytes(data: Uint8Array): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new Uint8Array(data));
  return new Uint8Array(sig);
}

export async function createSessionToken(email: string, role: UserRole = "admin"): Promise<string> {
  const payload: SessionPayload = {
    email: email.trim().toLowerCase(),
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadB64 = toBase64Url(payloadBytes);
  const sigBytes = await signBytes(new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(sigBytes);
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = await signBytes(new TextEncoder().encode(payloadB64));
  const providedSig = fromBase64Url(sigB64);
  if (!providedSig || providedSig.length !== expectedSig.length) return null;

  let diff = 0;
  for (let i = 0; i < expectedSig.length; i += 1) {
    diff |= expectedSig[i] ^ providedSig[i];
  }
  if (diff !== 0) return null;

  const payloadBytes = fromBase64Url(payloadB64);
  if (!payloadBytes) return null;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionPayload;
    if (!parsed.email || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function authenticateCredentials(
  email: string,
  password: string,
): { email: string; role: UserRole } | null {
  const cleanEmail = email.trim().toLowerCase();

  const adminEmail = (process.env.ADMIN_EMAIL || "robsoncordeiro1966@gmail.com")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "@#$Binho2028";

  if (cleanEmail === adminEmail && password === adminPassword) {
    return { email: cleanEmail, role: "admin" };
  }

  const studentEmail = (process.env.TEST_STUDENT_EMAIL || "aluno@rcsconcursos.com.br")
    .trim()
    .toLowerCase();
  const studentPassword = process.env.TEST_STUDENT_PASSWORD || "Aluno@2026";

  if (cleanEmail === studentEmail && password === studentPassword) {
    return { email: cleanEmail, role: "aluno" };
  }

  return null;
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  return authenticateCredentials(email, password)?.role === "admin";
}
