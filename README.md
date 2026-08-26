# Nibepo Aike · Mesa de copys

Interfaz interna para que Flor lea la estrategia cargada en Airtable, escriba
el copy de cada día y lo suba a Airtable con un botón, sin editar la base a mano.

## Qué hace

1. Trae de una tabla de Airtable (una por mes, ej. "Octubre 26") las filas
   con Fecha, Formato, Pilar y Estrategia.
2. Muestra cada fila con un campo de texto para escribir/editar el Copy.
3. Al tocar **OK · subir a Airtable**, hace `PATCH` sobre esa fila: carga el
   campo Copy y marca Estado como "Copy listo".
4. El checkbox "Solo pendientes" filtra las filas que todavía no tienen Copy.

5. **Generar con IA**: arma un borrador con Claude a partir de la Estrategia,
   en slides `S1/S2/S3...` (Historia, Reel) o `P1/P2/P3...` (Carrousel), cada
   uno con el texto en español, una línea `-`, y la traducción al inglés.
   Claude decide solo cuántos slides hacen falta.
6. **Sincronizar traducción**: toma el texto en español que Flor escribió o
   editó a mano y actualiza/completa las líneas en inglés de cada slide, sin
   tocar el español.

## El agente / memoria de marca

En `agents/copywriter-nibepo-aike/` vive `voz-de-marca.md`: la estructura
exacta por Formato (Historia, Carrousel, Reel) y notas de estilo que se
suman con el tiempo. `/api/generate` lo lee en cada request y lo agrega al
prompt. Es un archivo de texto — se edita a mano, no hace falta tocar
código para sumar una nota, pero si ya está deployado en Vercel hace falta
un redeploy para que el cambio se vea reflejado. Ver el `AGENT.md` de esa
carpeta para más detalle.

## Cómo "aprende" el estilo de Flor

No hay una base de datos nueva ni fine-tuning: cada vez que genera un copy,
la app busca en Airtable (la tabla del mes actual + las 2 anteriores) los
copys ya marcados como aprobados del mismo Formato, y se los pasa a Claude
como ejemplos de referencia de tono y estilo. Cuantos más meses pasen y más
copys apruebe Flor, más ejemplos tiene para citar — todo dentro del mismo
Airtable que ya usan.

Nota: por ahora asumí que "Reel" usa la misma estructura de slides que
"Historia" (`S1, S2...`). Si en la práctica un Reel necesita otra lógica,
se ajusta fácil en `src/app/api/generate/route.ts` (función `formatoTemplateRules`).

**Importante**: al generar, la fila que se está editando siempre se excluye
de sus propios ejemplos (si no, en filas ya aprobadas la IA terminaba
"citándose a sí misma" y devolvía el mismo texto que ya estaba puesto).

### Tracking opcional: ¿el copy final vino de la IA?

Si creás en Airtable dos columnas nuevas — una casilla (checkbox) y una de
texto largo — y completás `AIRTABLE_FIELD_GENERADO_IA` y
`AIRTABLE_FIELD_BORRADOR_IA` en `.env.local`, cada vez que Flor aprueba un
copy la app también guarda si ese copy se generó con IA en esta sesión y
cuál fue el borrador original. Comparando esa columna con el "Copy" final
se puede ver más adelante qué tan seguido lo deja tal cual vs. lo reescribe.
Es opcional: sin esas columnas, todo lo demás sigue funcionando igual.

## Multi-marca

La interfaz tiene un toggle de marca en el header (se esconde solo si hay
una sola marca configurada). Cada marca es su propia base de Airtable y su
propia carpeta `agents/copywriter-<marca>/` con su `voz-de-marca.md`.

Hoy solo **Nibepo Aike** está configurada. Para sumar Mía Colors, Rabieta,
u otra marca de la agencia:

1. Agregarla en `src/config/brands.ts` (id, label, `envPrefix`, carpeta de
   agente, descripción real del negocio).
2. Crear `agents/copywriter-<slug>/voz-de-marca.md` con su tono.
3. En `.env.local`, agregar sus variables con el sufijo `__<ENVPREFIX>`
   (ver el bloque de ejemplo en `.env.local.example`) — `AIRTABLE_PAT` puede
   compartirse entre marcas si el mismo token tiene acceso a todas las
   bases; `AIRTABLE_BASE_ID` y los `AIRTABLE_FIELD_*` sí son por marca.

No hace falta tocar componentes ni rutas: el toggle y las llamadas a la API
leen la lista de `src/config/brands.ts` solas.

## Setup

1. **Airtable → Personal Access Token**: `airtable.com/create/tokens`.
   Scopes: `data.records:read` y `data.records:write`. Acceso: la base de
   Nibepo Aike (y las de cualquier otra marca que sumes).
2. Copiá `.env.local.example` a `.env.local` y completá, para Nibepo Aike
   (la marca default, sin sufijo):
   - `AIRTABLE_PAT`
   - `AIRTABLE_BASE_ID` (está en la URL de Airtable, empieza con `app...`)
   - Los `AIRTABLE_FIELD_*` **tienen que matchear exacto** el nombre interno
     de cada campo en tu tabla de Airtable (mayúsculas y todo). Si algo no
     carga, seguramente sea un nombre de campo que no coincide.
   - `AIRTABLE_ESTADO_LISTO_VALUE`: el valor exacto que usa el campo Estado
     para "aprobado" (por default "Copy listo").
   Para cualquier otra marca, las mismas variables pero con el sufijo
   `__<ENVPREFIX>` de esa marca (ver "Multi-marca" arriba).
3. Instalar dependencias y levantar en local:

```bash
npm install
npm run dev
```

Abrís `http://localhost:3000`.

## Sobre el nombre de la tabla

Como cada mes es una tabla distinta dentro de la base ("Octubre 26",
"Noviembre 26", etc.), el campo "Tabla / mes" de la interfaz viene
precargado con el mes actual pero es editable — así no hay que redeployar
nada para cambiar de mes, solo escribís el nombre exacto de la tabla y
tocás "Cargar".

## Deploy

Pensado para Vercel (mismo flujo que ya usás en la app de reportes):

```bash
vercel
```

y cargar las mismas variables de entorno del `.env.local` en el dashboard
de Vercel (Project Settings → Environment Variables).
