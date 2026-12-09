# Valopedia

Archivo de campo no oficial de VALORANT: agentes, mapas, arsenal, rangos y un
tablero táctico para diseñar y exportar estrategias.

## Stack

- React 18 + TypeScript (Vite)
- three.js para la esfera de agentes del hero
- zod para validar los tableros importados
- Vitest para tests, ESLint + Prettier para calidad de código

## Desarrollo

```bash
npm install
npm run dev
```

La app usa rutas por hash (`#/tablero`, `#/meta`), así que funciona en cualquier
hosting estático sin configurar rewrites.

## Scripts

| Script                 | Descripción                                |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo                     |
| `npm run build`        | Typecheck + build de producción en `dist/` |
| `npm run preview`      | Sirve el build localmente                  |
| `npm run typecheck`    | Comprueba tipos con `tsc --noEmit`         |
| `npm run lint`         | ESLint                                     |
| `npm run test`         | Tests con Vitest                           |
| `npm run test:watch`   | Tests en modo watch                        |
| `npm run format`       | Formatea con Prettier                      |
| `npm run format:check` | Verifica el formato sin modificar archivos |

## Variables de entorno

Copia `.env.example` a `.env` y ajusta lo que necesites:

- `VITE_APK_URL`: URL pública del APK. Si está vacía se usa
  `/descargas/valopedia.apk`. El APK no se versiona en el repositorio; publícalo
  en GitHub Releases o en un almacenamiento externo.

## Estructura

```
src/
  components/     UI de la landing, el tablero y Meta
  content/        Datos estáticos (mapas, marcadores, formas)
  hooks/          Hooks reutilizables (historial, reveal, meta del documento)
  lib/            Lógica: caché, exportación, validación, almacenamiento
  styles/         Tokens y estilos globales
  types/          Tipos compartidos
```

## Datos y licencias

Proyecto fan no oficial. VALORANT y Riot Games son marcas de Riot Games, Inc.
Los datos de referencia provienen de [valorant-api.com](https://valorant-api.com).
