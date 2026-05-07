# bodytrack

Electron + React desktop app with Vite and TypeScript.

## Commands

```bash
npm run dev        # Run both React (port 5173) and Electron
npm run dev:react  # Vite dev server only
npm run dev:electron  # Compile Electron + run electronmon
npm run build     # vite build + tsc for electron
```

## Structure

- `src/` - React app (Vite builds to `dist/render`)
- `electron/` - Electron main + preload (tsc builds to `dist/electron`)
- `shered/` - Shared types (note: typo in folder name, not `shared`)
- `migrations/` - SQL migrations (currently empty)

## Build order

1. `npm run dev:react` (starts Vite on port 5173)
2. `npm run dev:electron` (waits for Vite, then compiles + runs Electron)

## Notes

- `electron/main.ts`: `isDev` is hardcoded to `true` (line 4)
- Electron uses contextIsolation + preload for security
- `electron/db/connection.ts` uses `pg` for PostgreSQL
- electronmon watches `dist/electron` only