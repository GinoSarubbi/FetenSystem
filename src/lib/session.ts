import { EncryptJWT, jwtDecrypt } from "jose";

export const SESSION_COOKIE_NAME = "session";

export type Session = {
  email: string;
  name?: string;
  refreshToken: string;
};

function getSessionKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("Falta SESSION_SECRET en las variables de entorno");
  }
  const key = Buffer.from(secret, "base64");
  if (key.length !== 32) {
    throw new Error("SESSION_SECRET tiene que ser 32 bytes en base64 (ej: openssl rand -base64 32)");
  }
  return key;
}

export async function encryptSession(session: Session): Promise<string> {
  return new EncryptJWT({ ...session })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .encrypt(getSessionKey());
}

export async function decryptSession(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtDecrypt(token, getSessionKey());
    if (typeof payload.email !== "string" || typeof payload.refreshToken !== "string") {
      return null;
    }
    return {
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : undefined,
      refreshToken: payload.refreshToken,
    };
  } catch {
    return null;
  }
}
