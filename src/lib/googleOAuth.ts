import { OAuth2Client } from "google-auth-library";

const SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar",
];

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} en las variables de entorno`);
  return value;
}

export function getOAuthClient(): OAuth2Client {
  return new OAuth2Client({
    clientId: requiredEnv("GOOGLE_OAUTH_CLIENT_ID"),
    clientSecret: requiredEnv("GOOGLE_OAUTH_CLIENT_SECRET"),
    redirectUri: requiredEnv("GOOGLE_OAUTH_REDIRECT_URI"),
  });
}

export function getAuthUrl(): string {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });
}

export async function exchangeCodeForTokens(code: string) {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

export async function verifyIdToken(idToken: string): Promise<{ email: string; name?: string }> {
  const client = getOAuthClient();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: requiredEnv("GOOGLE_OAUTH_CLIENT_ID"),
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new Error("El token de Google no trajo un email");
  }
  return { email: payload.email, name: payload.name };
}

/** Access token fresco a partir del refresh_token guardado en la sesión. */
export async function getAccessTokenForUser(refreshToken: string): Promise<string> {
  const client = getOAuthClient();
  client.setCredentials({ refresh_token: refreshToken });
  const { token } = await client.getAccessToken();
  if (!token) {
    throw new Error("No se pudo renovar el token de Google — puede que haga falta volver a loguearse");
  }
  return token;
}
