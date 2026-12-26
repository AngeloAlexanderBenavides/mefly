# 04 · Roadmap por Fases

Al descartar el 3D pesado y dejar el módulo B2B2C/WhatsApp **en Stand-By**, el roadmap queda **100% enfocado en construir una app móvil B2C excelente** (`me Fly`): validar la calidad real del recorte IA `1 foto → prendas 2D`, pulir el diseño **mobile-first** y lanzar un MVP sólido con retención real.

---

## Visión general

```mermaid
flowchart LR
    F0["Fase 0: Completada"] --> F1["Fase 1: UI/UX Mobile-First"]
    F1 --> F2["Fase 2: PoC IA (1 foto -> 2D)"]
    F2 --> F3["Fase 3: MVP App Movil"]
    F3 --> F4["Fase 4: Clima + Looks + Web"]
    F4 -.->|"Stand-By Post-MVP"| F5["Fase 5: B2B2C WhatsApp y Escala"]
```

---

## Detalle por fase

### Fase 0 · Marca, producto e identidad base *(COMPLETADA)*
- **Resultado:**
  - Documentación consolidada (`README.md` y `docs/01`–`05`).
  - Línea gráfica interactiva creada (`design-system/linea-grafica.html`, `tokens.css`, `tokens.json`).
  - **Decisiones cerradas:** **`me Fly`** + **Modo Claro (*Ivory Silk*)** + **Blush Terracotta** + **Playfair Display / Plus Jakarta Sans** + **Avatar 2D/2.5D** + **100% Mobile-First** + **B2B2C en Stand-By**.
- **Pendiente menor:** vectorizar el logo oficial **`me Fly`** en SVG limpio antes de publicar.

### Fase 1 · Diseño UI/UX Mobile-First *(siguiente paso)*
- **Objetivo:** Refinar cada pantalla móvil (y su adaptación limpia a web) usando las *skills* de diseño que se incorporen al proyecto.
- **Entregables:**
  - Flujo móvil pulido: Onboarding **Arquetipo 1 toque**, **Armario Semilla 2D**, **Avatar 2D/2.5D interactivo**, Cámara + Confirmación rápida, Armario ilimitado, pestaña **Looks**, Perfil y **Share Card dinámica estilo Strava** (9:16 + Sticker PNG).
  - Prueba rápida con 3–5 usuarias reales para confirmar que todo se siente ágil, claro y emocionante.
- **Definición de hecho:** Pantallas móviles aprobadas y listas para implementar.

### Fase 2 · PoC única y enfocada: IA `1 foto → recortes 2D limpios` *(punto crítico)*
- **Objetivo:** Validar la pieza técnica más difícil **antes** de construir toda la app.
- **Entregables:**
  - Script/endpoint ligero: VLM (inventario JSON + `anchor_slot` + estilo/etiquetas dinámicas) + segmentación 2D (*SegFormer / Grounding DINO + SAM 2* en Fal.ai / Replicate / Modal).
  - Prueba con **20–30 fotos reales variadas** (mirror selfies, luz exterior, chaqueta sobre top, faldas, bolsos, gafas, bufandas, gorras, calzado).
  - Validación visual de cómo **encajan los recortes reales sobre el Avatar 2D/2.5D**.
  - Reporte real de: **precisión, tiempo promedio y costo exacto por foto** (centavos por imagen).
- **Definición de hecho:** ≥ 80–85% de prendas detectadas con recortes limpios que luzcan bien sobre el avatar y costo unitario viable.

### Fase 3 · MVP App Móvil (`me Fly` — B2C Core)
- **Objetivo:** Lanzar una primera versión móvil muy bien armada y medir emoción, retención y compartidos orgánicos.
- **Entregables:**
  - App móvil **React Native (Expo)** conectada a Supabase (Auth, Postgres, Storage privado) y al pipeline IA.
  - Arquetipos de 1 toque + **Armario Semilla 2D** (~12–15 básicos).
  - Subida/captura de 1 foto → confirmación rápida → armario **gratis e ilimitado** filtrable por categoría y color.
  - **Share Card estilo Strava** (9:16 con etiquetas dinámicas por look) y **Sticker PNG transparente** listos para IG Stories / TikTok / WhatsApp.
- **Definición de hecho:** Una usuaria nueva viste a su avatar en **< 60 segundos**, sube su primera selfie y comparte su Share Card sin abandonar.

### Fase 4 · Estilista por clima, Looks guardados y Web responsiva
- **Objetivo:** Activar la retención diaria y completar la presencia web.
- **Entregables:**
  - Motor de recomendación por **clima real (Open-Meteo) + estilo/ocasión + rotación** + `wear_logs`.
  - Pestaña **Looks** (favoritos, historial/calendario, crear combinaciones manuales o fijando una *prenda ancla*).
  - Avatar 2D personalizable ampliado (tono de piel, cabello, silueta base *paper-doll editorial*) y mejora *flat-lay* para prendas muy ocluidas.
  - Web responsiva complementaria (enlaces públicos de looks y vista amplia del armario).
- **Definición de hecho:** Retención D7/D30 medida y base sólida de usuarias activas.

### Fase 5 · Stand-By / Post-MVP (B2B2C WhatsApp y monetización)
- **Estado:** **En Stand-By** hasta consolidar las Fases 1–4.
- **Alcance futuro:**
  - Piloto B2B2C con **1–3 boutiques reales** (carga de fotos 2D en minutos + enlace *"Pruébatelo en tu Armario"* + botón **"Pedir este conjunto por WhatsApp"**).
  - Panel autoservicio para tiendas y atribución `whatsapp_order_intents`.
  - *Opcional V3:* Virtual Try-On 2D fotorrealista por API bajo demanda y planificador de viajes.

---

## Tabla de decisiones (Fase 0)

| # | Decisión | Resultado | Estado |
| :--- | :--- | :--- | :--- |
| 1 | **Nombre y logo oficial** | **`me Fly`** (`me Flow` archivado) | ✅ Confirmado |
| 2 | **Tema y paleta de acento** | **Modo Claro (`#FAF8F5`) + Blush Terracotta (`#C98A7E`)** | ✅ Confirmado |
| 3 | **Tipografía** | **Playfair Display + Plus Jakarta Sans** | ✅ Confirmado |
| 4 | **Avatar** | **2D/2.5D editorial por capas** *(3D descartado en esta etapa)* | ✅ Confirmado |
| 5 | **Prioridad de plataforma** | **100% Mobile-First** + web responsiva complementaria | ✅ Confirmado |
| 6 | **B2B2C / Ventas por WhatsApp** | **En Stand-By** hasta consolidar el producto core | ✅ Confirmado |
| 7 | **Próximo paso inmediato** | Recibir *skills* de diseño → Fase 1 (UI/UX Mobile-First) / Fase 2 (PoC IA) | En curso |
