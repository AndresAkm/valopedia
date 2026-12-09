# AGENTS.md

Guía para agentes que trabajen en este repositorio.

## Comandos

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run test        # vitest run
npm run build       # typecheck + vite build
```

Antes de dar una tarea por terminada ejecuta `typecheck`, `lint`, `test` y
`build`.

## Convenciones

- TypeScript estricto; no uses `any` sin justificarlo.
- Estilo Prettier: sin punto y coma, comillas simples, comas finales,
  ancho de 80.
- No añadas comentarios salvo que aporten contexto no evidente.
- Mensajes de commit en español, en imperativo o tercera persona.
- No commitees binarios grandes (`*.apk`, `dist/`); usa releases externas.

## Arquitectura

- `src/lib/apiCache.ts` y `src/lib/iconCache.ts` cachean datos e iconos de la
  API (localStorage y Cache API) con fallback offline.
- `src/lib/exportBoard.ts` genera PNG/JSON y video con `MediaRecorder`.
- `src/lib/boardSchema.ts` valida y sanitiza tableros importados con zod.
- `src/lib/boardStorage.ts` persiste tableros en localStorage.
- `src/hooks/useBoardHistory.ts` gestiona undo/redo por pasos.
- Las rutas son por hash (`#/tablero`, `#/meta`) definidas en `src/App.tsx`.

## Cuidado

- `react-hooks/set-state-in-effect` está desactivado: hay efectos de carga
  asíncrona que sincronizan estado de forma intencional.
- El tablero es sensible a gestos (pointer events); prueba zoom, paneo y
  colocación de tokens tras cambios en `BoardCanvas`.
