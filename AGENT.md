# AGENT.md — Nibepo Aike · Mesa de copys

Contexto para cualquier agente (Claude Code u otro) que trabaje sobre este
repo. Es la app interna para que Flor (copywriter en una agencia) lea la
estrategia de contenido que carga su compañera en Airtable, escriba o genere
el copy del día, y lo suba con un botón — sin tocar la base a mano. Soporta
varias marcas de la agencia con un toggle; cada marca es su propia base de
Airtable y su propia voz de marca.

## Regla de oro

**Nunca escribir en Airtable sin que Flor toque "OK · subir a Airtable".**
Nada se persiste antes de esa confirmación explícita — ni siquiera el
borrador que genera la IA. Si en algún momento se agrega escritura
automática (por ejemplo, autoguardar mientras escribe), esa regla no se
toca: solo el botón OK escribe en la base.

## Cómo está armado

- Next.js 14 (App Router) + TypeScript + Tailwind, todo bajo `src/`. Deploy
  en Vercel.
- Alias de importación `@/*` → `./src/*` (`tsconfig.json`).
- `src/config/brands.ts` — la lista de marcas (`BRANDS`). Cada una define
  `id`, `label`, `envPrefix`, `agentFolder` y `description`. Agregar una
  marca nueva es sumar una entrada acá + sus variables de entorno + su
  carpeta en `agents/` — no hay que tocar componentes ni rutas.
- `src/lib/brandEnv.ts` — resuelve variables de entorno por marca, con el
  patrón `VAR__<ENVPREFIX>`. Para la marca default (`nibepo-aike`) cae a la
  variable sin prefijo si no existe la versión con prefijo, así el
  `.env.local` que ya existía sigue funcionando sin renombrar nada. Para
  cualquier otra marca NO hay fallback cruzado: si falta su variable con
  prefijo, tira error en vez de leer sin querer la base de otra marca.
- `src/lib/airtable.ts` — acceso a la REST API de Airtable (`fetchRows`,
  `approveRow`, `fetchApprovedExamples`), todas reciben la `Brand` activa
  como primer parámetro.
- `src/lib/dates.ts` — cada mes es una **tabla distinta** dentro de la
  misma base de Airtable ("Agosto 26", "Septiembre 26"...). Acá vive el
  cálculo del nombre de tabla actual y de meses anteriores
  (`prevTableNames`).
- `src/lib/anthropic.ts` — llamada a la API de Claude (modelo
  `claude-sonnet-5`). No depende de la marca.
- `src/lib/agent.ts` — lee `agents/<brand.agentFolder>/voz-de-marca.md`.
- `src/app/api/generate` — arma el borrador de copy en slides `S1/S2/...`
  (Historia, Reel) o `P1/P2/...` (Carrousel), cada uno con texto en
  español, una línea `-`, y su traducción al inglés. Busca ejemplos ya
  aprobados del mismo Formato en la tabla actual + las 2 anteriores **de
  la marca activa** como referencia de tono, y **siempre excluye la fila
  que se está generando** de sus propios ejemplos.
- `src/app/api/translate` — sincroniza la traducción al inglés de lo que
  Flor escribió/editó a mano, sin tocar el español. No depende de la marca.
- `src/app/api/rows` y `src/app/api/rows/[id]` — listar y aprobar filas,
  reciben `brandId` (query param en GET, body en PATCH).
- `src/components/` — un componente por carpeta (`Componente/Componente.tsx`
  + `index.ts` de re-export). `RowCard`/`RowList` son "tontos" (reciben
  props, no hacen fetch); toda la lógica de datos vive en
  `src/hooks/useCopyRows.ts`.
- `src/hooks/useCopyRows.ts` — todo el estado de la mesa de copys (marca
  activa, tabla, filas, borradores, loading/error) y las funciones que
  llaman a la API. Recarga automáticamente al cambiar de marca.

## Multi-marca

Implementado con un toggle en el header (`BrandSwitcher`, se esconde solo
si hay una sola marca en `BRANDS`). Hoy **solo Nibepo Aike** tiene sus
variables de entorno configuradas. Para sumar Mía Colors o Rabieta:

1. Agregar la entrada en `src/config/brands.ts` (id, label, envPrefix,
   agentFolder, description real del negocio — no inventar).
2. Crear `agents/copywriter-<slug>/voz-de-marca.md`.
3. Cargar en `.env.local` las variables con sufijo `__<ENVPREFIX>` (ver
   `.env.local.example`).

No romper el flujo de Nibepo Aike al hacerlo: sigue leyendo sus variables
sin prefijo.

## Cómo "aprende" el estilo de cada marca

No hay base de datos aparte ni fine-tuning: la memoria vive en el propio
Airtable de cada marca.

- Cada copy aprobado queda en la tabla del mes con Status "Copy listo" —
  eso es lo que se usa como ejemplo few-shot al generar. Más meses y más
  copys aprobados = mejores ejemplos, sin tocar código.
- Opcionalmente (variables `AIRTABLE_FIELD_GENERADO_IA` /
  `AIRTABLE_FIELD_BORRADOR_IA`, con o sin sufijo de marca), cada aprobación
  también guarda si el copy final vino de un borrador de IA y cuál era ese
  borrador original.

## Convenciones

- Español, directo, sin comentarios de más en el código.
- Un componente por carpeta bajo `src/components/`; lógica de datos en
  hooks (`src/hooks/`), nunca en los componentes de UI.
- Toda variable de entorno nueva se documenta en `.env.local.example`.
- Antes de dar por terminado un cambio, correr `npm run build` para
  validar TypeScript y que las rutas compilen (no hace falta tener
  credenciales reales de Airtable/Claude para eso, alcanza con valores
  dummy en `.env.local`).
- Para convenciones de arquitectura React/Next.js de este proyecto
  (estructura de carpetas, cuándo crear un hook, cuándo un componente
  nuevo), ver `agents/react-nibepo-copy/AGENT.md`.
- Para quién puede acceder a la URL deployada en Vercel (Vercel
  Authentication, Password Protection, Trusted IPs, bypass de
  automatización) — no confundir con auth de usuarios dentro de la app,
  que no existe hoy — ver `agents/vercel-auth-nibepo-copy/AGENT.md`.
- Para login/sesión/protección de páginas y rutas dentro del código de la
  app (quién es cada usuario una vez que la request ya llegó al servidor
  — hoy no existe ningún tipo de auth acá) ver
  `agents/auth-integracion-nibepo-copy/AGENT.md`.
