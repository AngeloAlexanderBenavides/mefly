# 02 · Identidad Gráfica

Esta guía consolida la línea gráfica propuesta a partir de las tres referencias visuales del proyecto y la alinea con el **Avatar 2D/2.5D editorial por capas** y el flujo **B2B2C / WhatsApp** para mantener coherencia en mobile, web, tarjetas compartibles y piezas de marca.

> **Versión interactiva lista para abrir en navegador:** [`design-system/linea-grafica.html`](../design-system/linea-grafica.html) · Tokens listos para código: [`tokens.css`](../design-system/tokens.css) y [`tokens.json`](../design-system/tokens.json).

---

## 1. Referencias visuales base

| `me Fly` (Trazo grueso) | `me Flow` (Trazo fino) | Referencia Share Card (9:16) |
| :---: | :---: | :---: |
| ![Logo me Fly](../assets/brand/logo-me-fly.jpg) | ![Logo me Flow](../assets/brand/logo-me-flow.jpg) | ![Referencia Share Card](../assets/brand/ref-share-card.jpg) |

---

## 2. Análisis comparativo: `me Fly` vs. `me Flow`

Ambas propuestas comparten un activo visual muy potente y reconocible: **la silueta del vestido sustituyendo a la letra `l`**. Esa decisión debe conservarse como el núcleo de la identidad sin importar el nombre final.

| Criterio | `me Fly` | `me Flow` |
| :--- | :--- | :--- |
| **Peso y geometría** | Trazo grueso, redondeado, compacto y de alto contraste (`F`, `y` robustas). | Trazo fino monolineal, más abierto y ligero (`F`, `o`, `w`). |
| **Detalle del vestido (`l`)** | Escote cuadrado suave, falda con mayor volumen y **lazo lateral** con caída dinámica. | Escote redondo más estilizado, falda más esbelta y **lazo centrado** clásico. |
| **Legibilidad en tamaños pequeños** | **Excelente.** Funciona muy bien como ícono de app, favicon y marca de agua blanca sobre fotos complejas (como se ve en `ref-share-card.jpg`). | **Media-baja** en el trazo actual. Al reducirlo a 24–48 px o sobre una foto luminosa, las líneas finas de la `F`, `o`, `w` pierden presencia; requeriría una versión *bold/óptica*. |
| **Personalidad y sonido** | Corto (2 sílabas), enérgico, juvenil, memorable, fácil de decir en español e inglés. Evoca estilo *fly* (genial/elevado) y ligereza al elegir look. | Fluido, femenino, editorial y relajado. Evoca *"mi estilo fluye"* sin esfuerzo. |
| **Uso en URL / redes** | Compacto (`mefly.app`, `@mefly`), destaca mejor en el pie de una Share Card. | Más largo pero también intuitivo (`meflow.app`). |

**Decisión oficial de marca (Fase 0):**
- **Logo oficial:** **`me Fly`** — trazo grueso redondeado, gran legibilidad en tamaños pequeños (ícono de app y marca de agua sobre fotos), vestido con lazo lateral. Conservar la **silueta del vestido como isotipo independiente** (loader de procesamiento, favicon y sello minimalista).
- **`me Flow`** queda archivado únicamente como referencia comparativa en esta tabla.
- **Siguiente paso gráfico:** vectorizar **`me Fly`** en SVG limpio y pulir el espaciado entre el vestido y las letras `F` / `y`.

---

## 3. Concepto estético general

> **"Editorial Minimalist meets Everyday Chic"**

La regla de oro en una aplicación de moda es que **las prendas y el look de la usuaria siempre son los protagonistas**. Por eso la interfaz evita colores estridentes y fondos recargados: se comporta como un showroom o lookbook cálido y luminoso, usando superficies neutras, aire generoso y tipografía elegante.

---

## 4. Paleta de colores (*Design Tokens*)

### A. Base neutra (común para todas las opciones)

| Token | Nombre | Hex | Uso principal |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | **Ivory Silk** | `#FAF8F5` | Fondo principal de la app y del escenario del avatar (cálido, menos clínico que `#FFFFFF`). |
| `--bg-surface` | **Warm Alabaster** | `#F2EDE6` | Tarjetas de prendas, contenedores del armario, chips inactivos. |
| `--border-subtle` | **Linen Sand** | `#D8CCBC` | Bordes finos, divisores, estados hover/disabled. |
| `--text-primary` | **Obsidian Ink** | `#18181A` | Texto principal, logo en modo claro, botones primarios (coincide con el negro del logo). |
| `--text-secondary` | **Stone Grey** | `#6E6A66` | Etiquetas secundarias, subtítulos, metadatos (clima, fecha, cantidad de usos). |
| `--surface-pure` | **Gallery White** | `#FFFFFF` | Modales, fondos de prendas recortadas en modo galería y textos sobre foto. |

### B. Dirección de acento oficial (**Blush Terracotta** + Modo Claro)

La base **Ivory Silk (`#FAF8F5`)** con **Blush Terracotta (`#C98A7E` / `#F0DDD8`)** queda aprobada como identidad principal de **`me Fly`**. Las otras dos opciones se conservan solo como archivo histórico:

| Dirección | Token primario | Hex | Tint suave | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **Opción A · Blush Terracotta** | `--accent-primary` | `#C98A7E` | `#F0DDD8` | **Oficial (Aprobada)** |
| Opción B · Champagne Espresso | `--accent-primary` | `#B08D57` | `#3E2F28` | Archivada |
| Opción C · Soft Mauve / Lavender Chic | `--accent-primary` | `#9D8CA1` | `#EAE4ED` | Archivada |

### C. Colores semánticos y modo oscuro editorial

- **Éxito / Prenda guardada:** `#5E8B73` (Sage Green suave)
- **Acción WhatsApp *(contextual solo en botón B2B2C)*:** verde sobrio integrado `#2F7D57` o estilo *Obsidian Ink* con ícono WhatsApp para no romper la estética editorial.
- **Alerta / Clima lluvia-frío:** `#647C94` (Slate Blue)
- **Cálido / Sol:** `#D9A45B` (Warm Amber)
- **Error / Eliminar:** `#B85A5A` (Muted Crimson)
- **Modo oscuro editorial (opcional V2 / cámara):** Fondo `#121214`, superficie `#1C1C1F`, borde `#2D2D31`, texto `#FAF8F5`.

---

## 5. Sistema tipográfico

Inspirado directamente en el contraste de [`ref-share-card.jpg`](../assets/brand/ref-share-card.jpg) (etiquetas limpias en mayúsculas + títulos editoriales con serifa sobre fotografía):

| Rol | Familia sugerida | Peso / Estilo | Uso |
| :--- | :--- | :--- | :--- |
| **Display / Editorial (Serif)** | **Playfair Display**, **Cormorant Garamond** o **Instrument Serif** | SemiBold / Regular / Italic | Títulos de looks (*"Casual Chic"*, *"Urbano"*), encabezados de revista, métricas grandes en Share Cards. |
| **UI / Cuerpo / Etiquetas (Sans)** | **Plus Jakarta Sans** o **DM Sans** | Regular, Medium, SemiBold | Navegación, botones, descripciones, labels en mayúsculas con *tracking* amplio (`LOOK`, `PRENDAS`, `ESTILO`). |

> Las terminaciones redondeadas y limpias de **Plus Jakarta Sans** o **DM Sans** dialogan de forma natural con la geometría del logo (`me Fly` / `me Flow`).

### Escala base sugerida (Mobile)
- **Share Card Metric:** Serif `32–44 px`, line-height `1.05`, sombra sutil si va sobre foto.
- **H1 Pantalla:** Serif `28 px`, line-height `1.15`.
- **H2 Sección:** Sans SemiBold `18 px`, line-height `1.3`.
- **Body:** Sans Regular `15 px`, line-height `1.45`.
- **Overline / Label:** Sans SemiBold `11 px`, mayúsculas, `letter-spacing: 0.14em`.
- **Caption:** Sans Regular `12 px`, color `--text-secondary`.

---

## 6. Dirección visual del Avatar 2D/2.5D Editorial por Capas

En coherencia con el descarte del 3D por alto costo de cómputo en esta etapa, el avatar se diseña como una pieza **editorial, ligera e instantánea** que se siente viva y especial (muy lejos de una cuadrícula aburrida de fotos sueltas):

### Progresión visual (0 GB VRAM)
1. **Nivel 1 · MVP — Silueta Editorial Translúcida / Figurín por Capas** *(fiel a [`ref-share-card.jpg`](../assets/brand/ref-share-card.jpg))*:
   - Base estilizada SVG/PNG con contorno sutil y sombra proyectada cálida sobre fondo **Ivory Silk**.
   - Las prendas reales recortadas se montan en capas (`z-index`: calzado → inferior → top → abrigo → bolso/gafas/bufanda/gorra) con **micro-animaciones suaves** (deslizamiento, escala y *spring* al equipar cada prenda) y un leve efecto de profundidad (*drop shadow* suave por capa = sensación **2.5D**).
   - **Ventajas:** costo de servidor ~\$0, peso mínimo (< 150 KB de base), elegante, inclusivo y coherente al 100% con la identidad visual de la Share Card.
2. **Nivel 2 · V1.5 / V2 — Avatar 2D Ilustrado Personalizable (*Paper-Doll Editorial*)**:
   - Capas vectoriales ligeras (< 200 KB en total) para elegir tono de piel, peinado y silueta base opcional con estética de ilustración de revista contemporánea (evitando look infantil).
3. **Opcional V3 — Virtual Try-On 2D fotorrealista por API**:
   - Botón opcional bajo demanda (*"Ver en foto real"*) cuando ya existan ingresos que cubran el costo por imagen.

### Arquetipos de Estilo de 1 toque (Onboarding inclusivo)
Para evitar fricción e inseguridades de imagen corporal, al entrar la usuaria solo toca una tarjeta visual:
- **Casual Chic** (básicos neutros, blazer, tenis blancos)
- **Urbano Minimal** (siluetas rectas, tonos piedra/negro, crossbody)
- **Oficina Moderna** (pantalón sastre, camisa/top, mocasín/tacón bajo)
- **Boho Cálido** (vestidos fluidos, tonos tierra, sandalias)
- **Streetwear Relax** (capas oversize, denim amplio, gorra/sneakers)

---

## 7. Sistema de Share Cards (*"Strava de Outfits"*)

Las etiquetas de la tarjeta (`LOOK`, `PRENDAS`, `ESTILO`) son **dinámicas según cada outfit** (el texto *"Urbano / 3"* de la maqueta es solo un ejemplo ilustrativo).

1. **Story Editorial (9:16 — 1080×1920 px):**
   Foto completa de la usuaria con bloque lateral minimalista en blanco (estilo/ocasión dinámicos, conteo de prendas), mini-avatar/silueta del outfit y sello `me Fly · estilo diario`.
2. **Feed / Post (4:5 — 1080×1350 px):**
   Versión ideal para Instagram Feed, carruseles o Pinterest, con opción de mostrar el avatar 2D/2.5D junto a las prendas en una franja inferior limpia.
3. **Sticker PNG Transparente (mecánica estrella de Strava):**
   Exporta **solo** el bloque tipográfico + silueta minimalista con las prendas + logo en fondo transparente para pegar sobre cualquier historia o video en IG Stories / TikTok.
4. **Tarjeta *"Pedir por WhatsApp"* (B2B2C — *Stand-By Post-MVP*):**
   Formato reservado para una fase futura cuando se reactive el módulo de boutiques.

---

## 8. Tono de voz y principios de UI

- **Voz:** Cercana, inspiradora y sin pretensiones —como una amiga con buen gusto (*"Hoy pide capas ligeras"*, *"Prueba este look en tu avatar"*, *"3 prendas nuevas en tu armario"*). Cero jerga técnica de IA.
- **Principios de UI (Mobile-First · *Avatar-First*):**
  - *Bordes suaves tipo cápsula (pill):* botones primarios con `border-radius: 9999px` y tarjetas con `16–20 px`, coherentes con los remates redondeados del logo.
  - *Inicio diferente a Acloset:* en lugar de una cuadrícula o perfil, el **Avatar 2D/2.5D vestido con el outfit diario** ocupa el centro total de la pantalla con **clima integrado en cápsula translúcida** y **carriles horizontales por zona** (deslizar para cambiar abrigo, top, inferior o calzado sin salir al armario).
  - *Navegación clara:* **Inicio** (Avatar + Clima + Swipe) / **Armario** / **[+ Cámara]** / **Looks** (Calendario + Guardados e Ideas) / **Perfil**.
