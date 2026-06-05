# BodyTrack

Aplicación de escritorio para el seguimiento de composición corporal y planificación nutricional. Desarrollada con **Electron + React + TypeScript**.

## Funcionalidades

- **Gestión de usuarios** — Crear, editar y eliminar perfiles con foto.
- **Registro de medidas** — 15 métricas corporales por registro (peso, IMC, grasa corporal, músculo, agua, masa ósea, etc.).
- **Semáforo de salud** — Indicador visual verde/ámbar/rojo por métrica según rangos por género.
- **Calculadora de macronutrientes** — TMB (Mifflin-St Jeor), TDEE, distribución de proteínas/carbohidratos/grasas para déficit/mantenimiento/superávit.
- **Plan de comidas con IA** — Generación de planes de 5 comidas al día mediante Groq API (LLaMA 3) con alimentos colombianos y medidas caseras.
- **Comparación histórica** — Seleccioná 2 registros para ver deltas, mejoras/empeoramientos y exportar a PDF.
- **Proyecciones de peso** — Estimación semanal, mensual y trimestral según déficit/superávit calórico.
- **Equivalencias de ejercicio** — Minutos de caminata, running, bici, natación, pesas o baile para quemar calorías equivalentes.
- **Recordatorios** — Notificación del sistema si pasan 21+ días sin registrar medidas.
- **Backup de base de datos** — Exportación con `pg_dump` mediante diálogo nativo de guardado.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Shell de escritorio | Electron 41 (contextIsolation + preload) |
| Frontend | React 19, Vite 8, TypeScript 6 |
| Estilos | Tailwind CSS 4 |
| Gráficos | Recharts 3 |
| PDF | jsPDF |
| Base de datos | PostgreSQL |
| APIs de IA | Groq (LLaMA 3) |
| Empaquetado | electron-builder |

## Dependencias principales

### Producción
- `react`, `react-dom` — UI
- `recharts` — gráficos de evolución
- `jspdf` — exportación de reportes PDF
- `pg` — conexión a PostgreSQL
- `tailwindcss`, `@tailwindcss/vite` — estilos
- `dotenv` — variables de entorno

### Desarrollo
- `electron` — runtime de escritorio
- `vite` — bundler del frontend
- `typescript` — tipado
- `electronmon` — hot reload de Electron
- `concurrently`, `wait-on` — orquestación de dev
- `electron-builder` — empaquetado

## Requisitos

- Node.js 20+
- PostgreSQL en ejecución
- Clave de API de Groq (opcional, para planes de comida)

## Instalación

```bash
git clone <repo>
cd bodytrack
npm install
```

Crear archivo `.env` en la raíz:

```env
ANTHROPIC_API_KEY=tu_clave
GEMINI_API_KEY=tu_clave
```

Configurar la conexión a PostgreSQL en `electron/db/connection.ts`.

## Uso

```bash
# Desarrollo (React + Electron simultáneo)
npm run dev

# Solo frontend
npm run dev:react

# Solo Electron (espera que Vite esté en puerto 5173)
npm run dev:electron

# Build de producción
npm run build
```

## Estructura

```
src/           — Aplicación React (Vite build → dist/render)
electron/      — Main process + preload (tsc → dist/electron)
shared/        — Tipos y funciones compartidas
migrations/    — Migraciones SQL
```
