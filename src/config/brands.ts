export type Brand = {
  /** Slug estable, se usa en la URL/query y como id en el toggle. */
  id: string;
  /** Nombre para mostrar en la interfaz. */
  label: string;
  /**
   * Prefijo de las variables de entorno propias de esta marca, ej. "NIBEPO_AIKE"
   * busca AIRTABLE_BASE_ID__NIBEPO_AIKE, AIRTABLE_FIELD_FECHA__NIBEPO_AIKE, etc.
   * Ver src/lib/brandEnv.ts para cómo se resuelven.
   */
  envPrefix: string;
  /** Carpeta dentro de agents/ con la voz-de-marca.md de esta marca. */
  agentFolder: string;
  /** Descripción corta del negocio, se usa en el prompt de "Generar con IA". */
  description: string;
};

/**
 * Única marca completamente configurada hoy. Para sumar Mía Colors o Rabieta:
 * 1. Agregar una entrada acá (id, label, envPrefix, agentFolder, description).
 * 2. Crear agents/copywriter-<slug>/voz-de-marca.md (copiar la estructura de
 *    agents/copywriter-nibepo-aike/voz-de-marca.md).
 * 3. Cargar en .env.local las variables con el sufijo __<ENVPREFIX> de esa marca
 *    (ver .env.local.example). No hace falta tocar código en ningún otro lado:
 *    el toggle y el resto de la app leen esta lista.
 */
export const BRANDS: Brand[] = [
  {
    id: "nibepo-aike",
    label: "Nibepo Aike",
    envPrefix: "NIBEPO_AIKE",
    agentFolder: "copywriter-nibepo-aike",
    description: 'un alojamiento en la Patagonia',
  },
  {
    id: "mia-colors",
    label: "Mía Colors",
    envPrefix: "MIA_COLORS",
    agentFolder: "copywriter-mia-colors",
    // TODO: completar con la descripción real del negocio (no se inventó).
    description: "",
  },
];

export const DEFAULT_BRAND_ID = BRANDS[0].id;

export function getBrand(id?: string | null): Brand {
  return BRANDS.find((b) => b.id === id) ?? BRANDS[0];
}
