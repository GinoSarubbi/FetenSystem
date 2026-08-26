import { DEFAULT_BRAND_ID, type Brand } from "@/config/brands";

/**
 * Variables que, si el token/valor sin prefijo funciona para todas las
 * marcas (ej. un Personal Access Token de Airtable con acceso a todas las
 * bases de la agencia), caen a `${varName}` sin prefijo para CUALQUIER
 * marca, no solo la default. Nunca incluir acá `AIRTABLE_BASE_ID`: mezclar
 * bases por accidente escribiría contenido en el Airtable equivocado.
 */
const CROSS_BRAND_FALLBACK_VARS = new Set(["AIRTABLE_PAT"]);

/**
 * Busca primero `${varName}__${brand.envPrefix}` (específica de la marca).
 * Si no está y la marca es la default, cae a `${varName}` sin prefijo —
 * así el `.env.local` que ya existe para Nibepo Aike sigue funcionando
 * igual sin renombrar nada. Lo mismo pasa para cualquier marca si
 * `varName` está en CROSS_BRAND_FALLBACK_VARS.
 *
 * Para el resto de las variables en marcas que NO son la default, no hay
 * fallback cruzado: si falta la variable con prefijo, se considera no
 * configurada (nunca cae en la base de otra marca por accidente).
 */
export function brandEnv(varName: string, brand: Brand): string | undefined {
  const prefixed = process.env[`${varName}__${brand.envPrefix}`];
  if (prefixed) return prefixed;

  if (brand.id === DEFAULT_BRAND_ID || CROSS_BRAND_FALLBACK_VARS.has(varName)) {
    return process.env[varName] || undefined;
  }

  return undefined;
}

/** Igual que brandEnv, pero tira error si falta — para variables obligatorias. */
export function requireBrandEnv(varName: string, brand: Brand): string {
  const value = brandEnv(varName, brand);
  if (!value) {
    throw new Error(
      `Falta ${varName}__${brand.envPrefix} en las variables de entorno (marca: ${brand.label})`
    );
  }
  return value;
}
