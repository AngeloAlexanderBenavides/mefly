# 03 · Arquitectura y Pipeline de IA

Este documento define una arquitectura **rápida, ligera y de muy bajo costo** pensada para lanzar una versión sólida cuanto antes: **Avatar 2D/2.5D por capas (0 GB VRAM)** + **extracción multiprenda desde 1 sola foto** + **B2B2C WhatsApp en minutos**.

---

## 1. Decisión de Arquitectura (ADR-01): Descarte de 2D→3D en el MVP

- **Contexto:** Se evaluó convertir fotos 2D de prendas a modelos 3D para vestir un avatar 3D interactivo.
- **Hallazgo real de pruebas previas:** Cada prenda consumía aproximadamente **7 GB de RAM y 2 GB de VRAM**, con alto costo de cómputo/tiempo y una calidad visual que aún no cumplía el estándar esperado. Con apenas **50 prendas**, el costo y esfuerzo de procesamiento resultan inviables para una prueba rápida con presupuesto acotado.
- **Decisión:** Descartar la generación 2D→3D y el renderizado 3D en esta etapa. Adoptar un **Avatar 2D/2.5D Editorial por Capas** (SVG/PNG + sombras suaves de profundidad + micro-animaciones fluidas en cliente) alimentado directamente por **recortes 2D limpios**.
- **Consecuencia positiva extra:** Además de ahorrar meses y costos de GPU, **habilita onboarding B2B2C en minutos**: una boutique pequeña solo sube sus fotos actuales de Instagram o WhatsApp sin pagar modelado 3D.

---

## 2. Pipeline híbrido: *"1 foto → prendas 2D listas para el Avatar"*

```mermaid
flowchart TD
    A["1. Selfie / Foto de Outfit"] --> B["Validacion rapida en cliente (luz, encuadre)"]
    B --> C["2. VLM Inventario Semantico (JSON ligero)"]
    C --> D["3. Segmentacion 2D Serverless (pago por uso)"]
    D --> D1["Ropa principal (SegFormer / SCHP)"]
    D --> D2["Accesorios y calzado (Grounding DINO + SAM 2)"]
    D1 --> E["4. Normalizacion 2D + Asignacion de Ancla/Capa"]
    D2 --> E
    E --> F["5. Confirmacion rapida (1 toque)"]
    F --> G["Armario Digital + Avatar 2D/2.5D (Postgres + Storage)"]
    B -.->|"En paralelo (latencia baja)"| H["Share Card estilo Strava"]
```

### Detalle de las 5 etapas
1. **Validación rápida (cliente):** orientación, resolución mínima, iluminación aceptable y aviso suave si el encuadre corta demasiado la cabeza o el calzado.
2. **Inventario semántico con VLM (Gemini Flash / GPT-4o-mini):**
   - Costo de fracciones de centavo por foto.
   - Devuelve JSON estructurado: `category`, `subcategory`, `primary_color`, `secondary_color`, `material_hint`, `season`, `style_tags`, `occlusion` y **`anchor_slot`** (`head`, `neck`, `torso`, `outer`, `legs`, `feet`, `side_bag`).
   - Alimenta directamente las etiquetas automáticas de la **Share Card** (`Casual Chic`, `Urbano`, `3 prendas`).
3. **Segmentación 2D bajo demanda (Serverless GPU — 0 servidores 24/7):**
   - **Prendas principales:** **SegFormer-B2-Clothes** o **SCHP**.
   - **Accesorios complejos** (bolsos, gafas, bufandas, gorras, zapatos): **Grounding DINO** (guiado por el JSON del VLM) + **SAM 2**.
   - Se ejecuta vía API de pago por uso (**Replicate**, **Fal.ai** o **Modal**): si nadie sube fotos, **el costo GPU es \$0**.
4. **Normalización 2D para el Avatar:**
   - Recorte limpio en PNG/WebP transparente (compresión agresiva `< 80–150 KB` por prenda).
   - Centrado en lienzo estándar, corrección suave de exposición/bordes y recorte de *padding* vacío.
   - Asignación automática de `anchor_slot`, `layer_order` (`z-index`) y escala base según categoría.
   - *(En V2, para piezas muy tapadas u ocluidas, se podrá activar opcionalmente reconstrucción **flat-lay** por API.)*
5. **Confirmación rápida *Human-in-the-Loop* (3 segundos):**
   - Bandeja limpia con las miniaturas detectadas: la usuaria puede desmarcar falsos positivos o ajustar un nombre con 1 toque antes de guardar.

---

## 3. Motor del Avatar 2D/2.5D en cliente (Costo servidor ~\$0)

- **Consumo:** **0 GB VRAM**, `< 50 MB RAM`, render en `< 50 ms` incluso en celulares de gama baja/media en LATAM.
- **Cómo logra sensación *2.5D* premium:**
  - Base vectorial o PNG transparente de alta nitidez (silueta editorial estilo `ref-share-card.jpg` o figurín 2D *paper-doll* en V2).
  - Capas ordenadas por `layer_order` (`z-index`):
    1. Fondo editorial cálido (`Ivory Silk`) + sombra suave de piso.
    2. Silueta base del avatar.
    3. Calzado (`feet`) → Inferior (`legs`) → Top base (`torso`) → Abrigo/chaqueta (`outer`) → Vestido (`full_body`) → Bufanda (`neck`) → Bolso (`side_bag`) → Gafas (`face`) → Gorra/sombrero (`head`).
  - **Micro-interacciones fluidas:** al equipar o quitar una prenda, animación tipo *spring* + ligera sombra de profundidad por capa (`Framer Motion` en Web / `React Native Reanimated` + `Skia` en App).
  - **Exportación directa a PNG** desde el navegador o móvil (`html-to-image` / Canvas / `react-native-view-shot`) para generar al instante la **Share Card 9:16**, el **Sticker PNG transparente** y la **Tarjeta WhatsApp**.

---

## 4. Arquitectura B2B2C ultra-ágil para boutiques + WhatsApp

Como no existe barrera 3D, el onboarding comercial es rapidísimo:
1. **Carga de catálogo en minutos:** la boutique sube sus fotos normales de producto (de Instagram, WhatsApp o estudio). El backend quita el fondo automáticamente en ~2 segundos, detecta categoría/color/ancla y deja la prenda lista.
2. **Enlace web sin instalación (*deep-link* ligero):**
   - `https://app.tu-dominio.com/try?store=boutique-x&product=blazer-camel`
   - Abre al instante en cualquier celular desde Instagram/WhatsApp; si la usuaria no tiene cuenta, elige su **Arquetipo de 1 toque** y ve la prenda montada sobre el avatar junto a básicos del Armario Semilla.
3. **Pedido por WhatsApp (`wa.me`):**
   - Genera y guarda brevemente la imagen de la **Tarjeta WhatsApp** (avatar vistiendo prendas propias + piezas de la tienda).
   - Registra el clic en `whatsapp_order_intents` para medir atribución y ROI real de la boutique.
   - Abre WhatsApp hacia el número de la tienda con mensaje prellenado:
     > *"Hola [Boutique], armé este conjunto en [me Fly/me Flow] y me encantó: [Prenda A - SKU], [Prenda B - SKU]. Ver look: [link]"*

---

## 5. Motor de recomendaciones (Clima + Estilo)

Sistema híbrido ligero y explicable:
1. **Clima real:** **Open-Meteo** (gratuito para iniciar) o **WeatherAPI** → temperatura, sensación térmica, viento y lluvia.
2. **Filtro térmico por capas:** `< 16 °C` prioriza `outer`; lluvia prioriza calzado cerrado.
3. **Scoring de combinación:** armonía cromática, coincidencia de `style_tags`, rotación (evitar repetir prendas usadas ayer) y soporte de **prenda ancla** (*"armar look alrededor de este blazer"* — propio o de boutique).
4. **Capa LLM ligera:** elige el top 3 final y redacta una frase breve con voz de marca.

---

## 6. Stack tecnológico *Lean* (rápido de lanzar y mantener)

Pensado para **solo founder o equipo pequeño**, compartiendo TypeScript y minimizando piezas de infraestructura:

| Capa | Recomendación principal | Alternativa válida | Por qué |
| :--- | :--- | :--- | :--- |
| **Web mobile-first / PWA + B2B2C** | **Next.js (TypeScript) + Tailwind** | Vite + React | **Camino más rápido para lanzar:** funciona en iOS/Android desde el navegador sin esperar revisión de tiendas, y sirve a la vez para el enlace B2B2C y Share Cards. |
| **App Móvil (opcional Día 1 o Fase 3B)** | **React Native (Expo)** | Flutter | Reutiliza TypeScript, design tokens y lógica del monorepo cuando se quiera presencia en App Store / Play Store y notificaciones push nativas. |
| **Avatar 2D/2.5D + Cards** | **SVG/PNG + Canvas / Framer Motion** *(Web)* · **Skia / Reanimated** *(Expo)* | — | 0 dependencias pesadas, 60 FPS en cualquier gama media, exportación PNG inmediata. |
| **Backend Core + DB + Storage** | **Supabase** (Postgres + Auth + Storage + RLS) | Firebase | Ahorra meses de backend; buckets privados para selfies y públicos/CDN para recortes de boutiques. |
| **Orquestación IA** | **Next.js API / Edge + Python FastAPI** *(solo si se personaliza post-proceso)* | Workers serverless puros | Permite integrar VLM + Replicate/Fal.ai/Modal sin mantener GPUs encendidas. |
| **GPU Serverless (pago por foto)** | **Fal.ai / Replicate / Modal** | RunPod Serverless | Pago estricto por segundo de inferencia (centavos por foto procesada). |

---

## 7. Modelo de datos inicial (simplificado y sin 3D)

| Tabla | Campos clave | Propósito |
| :--- | :--- | :--- |
| `users` | `id`, `email`, `display_name`, `archetype_id`, `style_preferences[]`, `avatar_config_json`, `city_coords` | Perfil, Arquetipo de 1 toque, preferencias 2D y ciudad. |
| `avatar_templates` | `id`, `name`, `style_tags[]`, `base_svg_url`, `anchors_json`, `default_outfit_json` | Siluetas/arquetipos base con coordenadas normalizadas (`anchor_slot` x/y/escala). |
| `source_photos` | `id`, `user_id`, `storage_path`, `taken_at`, `processing_status`, `detected_style`, `weather_snapshot_json` | Fotos originales / selfies para auditoría, re-procesado y Share Cards. |
| `garments` | `id`, `user_id`, `source_photo_id`, `is_starter`, `category`, `subcategory`, `name`, `primary_color`, `season[]`, `style_tags[]`, `warmth_level`, `image_cutout_url`, `anchor_slot`, `layer_order`, `offset_json`, `wear_count` | Cada prenda del armario (propia o semilla) lista para vestirse en el avatar 2D/2.5D. |
| `outfits` | `id`, `user_id`, `title`, `style_label`, `occasion`, `source`, `share_card_url`, `weather_snapshot_json` | Looks guardados, recomendados o creados desde selfie/boutique. |
| `outfit_garments` | `outfit_id`, `garment_id`, `store_product_id`, `layer_order` | Mezcla prendas propias y prendas de boutiques aliadas. |
| `stores` | `id`, `slug`, `name`, `whatsapp_phone`, `instagram_handle`, `logo_url`, `plan_tier`, `is_active` | Boutiques y marcas aliadas B2B2C. |
| `store_products` | `id`, `store_id`, `sku`, `name`, `price`, `currency`, `category`, `primary_color`, `anchor_slot`, `image_cutout_url`, `photo_url`, `stock_status` | Catálogo 2D limpio de la tienda (cargado desde fotos normales en minutos). |
| `whatsapp_order_intents` | `id`, `store_id`, `user_id`, `product_ids[]`, `avatar_card_url`, `source_channel`, `created_at` | Trazabilidad y atribución de clics/ventas por WhatsApp. |
| `wear_logs` | `id`, `user_id`, `outfit_id`, `worn_on`, `notes` | Historial real de uso para rotación y analítica futura. |

---

## 8. Riesgos técnicos y mitigaciones

| Riesgo | Impacto | Mitigación práctica |
| :--- | :--- | :--- |
| **Alineación visual de recortes 2D sobre el avatar** | Una blusa o pantalón puede quedar desproporcionado o descentrado. | Coordenadas normalizadas por `anchor_slot` + recorte ajustado al *bounding box* real de la prenda + gesto simple (arrastrar/zoom leve opcional) si la usuaria quiere afinarlo. |
| **Oclusión y capas en fotos de usuarias** | Chaqueta tapa la camiseta o un brazo cruza el bolso. | Guardar `occlusion`, usar confirmación rápida de 1 toque y priorizar prendas con buena visibilidad; en V2 ofrecer mejora *flat-lay* por API para prendas tapadas. |
| **Costo variable de IA por foto** | Gasto excesivo si hay uso masivo gratuito. | Usar VLM económico (Flash / mini), segmentación serverless de centavos solo al subir foto, compresión WebP y límites razonables en el reprocesado (nunca limitar el tamaño del armario). |
| **Latencia percibida (4–12 s)** | Impaciencia al subir una selfie. | **Flujo asíncrono:** la Share Card con la foto original se previsualiza al instante mientras los recortes terminan en segundo plano con animación del vestido del logo. |
| **Privacidad de fotos personales** | Desconfianza al subir fotos de cuerpo entero. | Onboarding sin foto obligatoria, buckets privados con RLS, URLs firmadas, no entrenar modelos públicos con fotos de usuarias y borrado definitivo real. |
