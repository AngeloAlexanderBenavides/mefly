# me Fly — Closet Virtual Inteligente (Mobile-First)

Aplicación **mobile-first (iOS / Android)** con companion web responsiva, backend propio e inteligencia artificial, pensada para mujeres que quieren probar looks sobre un **Avatar 2D/2.5D interactivo por capas** desde el primer minuto, digitalizar su armario **sin fricción desde una sola foto**, recibir recomendaciones según **clima y estilo**, y compartir sus outfits al estilo **Strava**.

> **Estado actual:** **MVP Funcional construido (App Expo + Backend FastAPI + Migración SQL de Supabase)** — Listo para probar en Web, iOS y Android (Expo Go), con modo local activo y listo para conectar tu proyecto Supabase `me-fly` apenas se libere el cupo gratuito en `Deviu`. Ventas directas B2B2C / WhatsApp siguen **en Stand-By**.

---

## Cómo ejecutar el proyecto en tu PC

### 1. Backend FastAPI (clima real Open-Meteo, recomendaciones y análisis de fotos)
```powershell
& "f:\Angelo Archivos\myfly\services\api\.venv\Scripts\python.exe" -m uvicorn app.main:app --app-dir "f:\Angelo Archivos\myfly\services\api" --reload --port 8000
```
- Salud del servicio: `http://localhost:8000/health`
- Documentación interactiva Swagger: `http://localhost:8000/docs`

### 2. App Móvil / Web (Expo React Native)
```powershell
cd "f:\Angelo Archivos\myfly\apps\mobile"
npx.cmd expo start --web
```
*(O `npx.cmd expo start` y escanea el QR con **Expo Go** en tu celular.)*

### 3. Conectar Supabase (`me-fly`)
Copia [`apps/mobile/.env.example`](./apps/mobile/.env.example) a `apps/mobile/.env` y pega `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_KEY` (`sb_publishable_...`). La migración lista con RLS y bucket privado `wardrobe` está en [`supabase/migrations/0001_initial_schema.sql`](./supabase/migrations/0001_initial_schema.sql).

---

## Estructura del repositorio

| Carpeta | Contenido |
| :--- | :--- |
| [`apps/mobile/`](./apps/mobile/) | App **Expo (iOS / Android / Web)** con **Onboarding editorial de 3 pasos**, **arte fashion real generado** (avatar editorial + 10 prendas de estudio, cero SVGs dibujados a mano), swipe por look, Armario, Calendario OOTD, Share Card y cliente Supabase. |
| [`services/api/`](./services/api/) | Backend **Python FastAPI**: clima en vivo (Open-Meteo), recomendador respetando candados (`🔒`) y `GarmentExtractor` listo para conectar Gemini Vision + SAM 2. |
| [`supabase/migrations/`](./supabase/migrations/) | Esquema Postgres listo para producción (`profiles`, `source_photos`, `garments`, `outfits`, `outfit_garments`, `wear_logs`), RLS, índices FK y bucket privado `wardrobe`. |
| [`design-system/`](./design-system/) | Línea gráfica interactiva y tokens CSS/JSON ([`linea-grafica.html`](./design-system/linea-grafica.html)). |
| [`docs/`](./docs/) | Documentación estratégica y técnica (`01`–`05`). |

---

## Documentación del proyecto

| Documento | Qué contiene |
| :--- | :--- |
| [01 · Visión y Producto](./docs/01-vision-y-producto.md) | Problema (*cold start*), nota de descarte 3D, los 4 pilares de valor, Arquetipos de 1 toque + Armario Semilla 2D, flujos clave (incl. B2B2C WhatsApp) y alcance MVP vs. V2/V3. |
| [02 · Identidad Gráfica](./docs/02-identidad-grafica.md) | Análisis comparativo `me Fly` vs `me Flow`, paleta de colores con tokens, sistema tipográfico, dirección visual del **Avatar 2D/2.5D Editorial por Capas**, sistema de Share Cards (incl. Tarjeta WhatsApp) y tono de voz. |
| [03 · Arquitectura y Pipeline de IA](./docs/03-arquitectura-y-pipeline-ia.md) | ADR-01 (descarte 2D→3D: ~7 GB RAM + 2 GB VRAM/prenda), pipeline `1 foto → recortes 2D limpios`, motor ligero del Avatar 2D/2.5D (costo servidor ~\$0), flujo B2B2C WhatsApp en minutos, stack lean y modelo de datos. |
| [04 · Roadmap por Fases](./docs/04-roadmap-por-fases.md) | Plan rápido y disciplinado de Fase 0 a Fase 5, PoC única de IA (`1 foto → recortes 2D`), piloto con boutiques LATAM, criterios de cierre y decisiones abiertas. |
| [05 · Estrategia, Competencia y Negocio](./docs/05-estrategia-competencia-y-negocio.md) | Comparativa vs. Whering / Acloset / Indyx, por qué falla la conversión, pivote pragmático de 3D a 2D/2.5D, palanca B2B2C + WhatsApp (18–25% proyectado) y monetización saludable. |

---

## Sistema de diseño

- **[`design-system/linea-grafica.html`](./design-system/linea-grafica.html)** — Guía visual interactiva *(ábrela en tu navegador)* con la paleta oficial, tipografía, flujo en 5 pasos y kit de componentes.
- **[`design-system/tokens.css`](./design-system/tokens.css)** — Tokens CSS variables listos para usar en Web/PWA.
- **[`design-system/tokens.json`](./design-system/tokens.json)** — Tokens en JSON exportables para móvil/web/Figma.

**Referencias UI archivadas en [`assets/ui-references/`](./assets/ui-references/):**
- [`ref-01-home-acloset.jpg`](./assets/ui-references/ref-01-home-acloset.jpg), [`ref-02-home-outfits.png`](./assets/ui-references/ref-02-home-outfits.png) — Inicio, clima, tabs y cuadrícula de outfits.
- [`ref-03-feed-ideas.jpg`](./assets/ui-references/ref-03-feed-ideas.jpg) — Tendencias e ideas de looks.
- [`ref-04-planner-calendar.png`](./assets/ui-references/ref-04-planner-calendar.png) — Planificador semanal OOTD.

---

## Referencias visuales de marca

Los archivos originales de referencia se encuentran archivados en [`assets/brand/`](./assets/brand/):

- [`logo-me-fly.jpg`](./assets/brand/logo-me-fly.jpg) — Propuesta de logo **me Fly** (trazo grueso redondeado, vestido con lazo lateral).
- [`logo-me-flow.jpg`](./assets/brand/logo-me-flow.jpg) — Propuesta de logo **me Flow** (trazo fino monolineal, vestido más estilizado con lazo central).
- [`ref-share-card.jpg`](./assets/brand/ref-share-card.jpg) — Maqueta 9:16 de la tarjeta compartible estilo *Strava* (`LOOK Casual Chic / PRENDAS 3 / ESTILO Urbano`, silueta de avatar y marca de agua `me Fly · estilo diario`).

---

## Decisiones cerradas (Fase 0)

- [x] **Nombre y logo oficial:** **`me Fly`** (trazo grueso redondeado, vestido con lazo lateral; `me Flow` queda archivado como referencia).
- [x] **Paleta y tema base:** **Modo Claro (*Ivory Silk* `#FAF8F5`)** + acento **Blush Terracotta (`#C98A7E` / `#F0DDD8`)** + neutros y semánticos definidos.
- [x] **Tipografía:** **Playfair Display** (Editorial Serif) + **Plus Jakarta Sans** (UI Sans).
- [x] **Enfoque de avatar:** **Avatar 2D/2.5D Editorial por Capas** *(3D descartado en esta etapa por ~7 GB RAM + 2 GB VRAM por prenda en pruebas previas)*.
- [x] **Prioridad de plataforma:** **100% Mobile-First** (toda la energía en app móvil; web responsiva como complemento limpio).
- [x] **Alcance comercial:** **B2B2C / ventas directas por WhatsApp en Stand-By** hasta tener un excelente producto core B2C.

## Próximo paso

- [ ] Eliminar/pausar `Devi` en Supabase Dashboard para crear el proyecto **`me-fly`**, aplicar `0001_initial_schema.sql` y activar `.env`.
- [ ] Conectar **Gemini Vision + SegFormer/SAM 2** dentro de `services/api/app/services/extractor.py` para recortes multiprenda automáticos reales.
