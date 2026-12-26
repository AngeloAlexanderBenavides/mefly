# 01 · Visión y Producto

## 1. Visión y el problema que resolvemos

Las aplicaciones tradicionales de armario virtual fallan casi siempre en dos puntos:
1. **Onboarding agotador (*cold start*):** piden fotografiar, recortar y etiquetar 10 a 20 prendas manualmente (10–20 minutos), provocando abandono el primer día antes de percibir valor.
2. **Experiencia fría y estática:** muestran una cuadrícula plana de fotos sueltas sin sensación de "vestir" a un personaje ni conexión emocional.

**Nuestra tesis:** eliminar el "armario vacío" desde el segundo uno con un **Avatar 2D/2.5D interactivo por capas** y un **Armario Semilla**, permitir digitalizar ropa real poco a poco desde **una sola foto de cuerpo completo**, y unirlo con la viralidad estilo **Strava** y la conversión real de **boutiques por WhatsApp (B2B2C en LATAM)**.

> [!IMPORTANT]
> **Decisión de alcance — Descarte de 3D en esta etapa:**
> En pruebas previas reales, convertir imágenes 2D de prendas a modelos 3D consumía alrededor de **7 GB de RAM y 2 GB de VRAM por prenda** sin alcanzar la calidad deseada. Para un lanzamiento rápido, bien armado y sin quemar presupuesto en cómputo, **el 3D queda descartado en el MVP y V2**. Apostamos por un **Avatar 2D/2.5D editorial por capas** (costo de cómputo ~\$0, carga instantánea en cualquier celular y alta estética).

> El análisis de mercado, métricas competitivas y modelo de negocio completo están documentados en [05 · Estrategia, Competencia y Negocio](./05-estrategia-competencia-y-negocio.md).

---

## 2. Propuesta de valor (4 pilares)

### Pilar 1 · Onboarding en < 60s: Arquetipo de 1 toque + Armario Semilla 2D
- **Cuidado de imagen corporal:** las pruebas de usuario advierten que exigir medidas exactas o una foto obligatoria de cuerpo entero al inicio genera **rechazo por inseguridades de imagen corporal** y fricción.
- Al entrar, la usuaria elige un **"Arquetipo de Estilo" en un solo toque** (sin formularios ni cámara obligatoria). La personalización visual básica (tono de piel, cabello o silueta 2D) es opcional y posterior.
- Recibe al instante un **Armario Semilla** pre-cargado con básicos universales recortados con estética de revista (camisetas neutras, jeans, blazer, zapatillas, bolso) para vestir a su avatar en **menos de 60 segundos**.

### Pilar 2 · Extracción progresiva en 1 sola foto (*Zero-Friction*)
Cuando la usuaria quiere incorporar su ropa real, reemplaza o amplía su Armario Semilla con una única selfie en espejo o foto de outfit. El sistema detecta, separa y recorta automáticamente todas las piezas visibles en PNG limpio:
- **Parte superior y capas:** camisetas, tops, blusas, camisas, suéteres, chaquetas, abrigos, blazers.
- **Parte inferior y piezas completas:** pantalones, jeans, faldas, shorts, vestidos, monos.
- **Calzado:** tenis/zapatillas, botas, tacones, sandalias, mocasines.
- **Accesorios:** bolsos/carteras, gafas de sol o lentes, bufandas, gorras/sombreros, cinturones y joyería destacada.

Con una confirmación de un toque, las prendas pasan al armario listas para combinarse sobre el avatar.

### Pilar 3 · Avatar 2D/2.5D interactivo + Estilista por clima y estilo
Un punto medio ideal entre las cuadrículas aburridas (Whering, Acloset, Indyx) y el costo prohibitivo del 3D:
- Un **figurín/avatar 2D/2.5D por capas** con micro-animaciones suaves (al cambiar una prenda, encajar el calzado o alternar capas de abrigo) ofrece satisfacción lúdica e inmediata sin latencia ni VRAM.
- El recomendador sugiere combinaciones diarias según:
  - **Clima local en tiempo real** (sol, calor, frío, lluvia, viento).
  - **Estilo y ocasión** (Casual Chic, Urbano, Oficina, Noche, Minimalista, Deportivo).
  - **Rotación real** (rescatar prendas olvidadas y evitar repetir siempre lo mismo).

### Pilar 4 · Loop viral *"Efecto Strava"* *(y B2B2C en Stand-By)*
- **Crecimiento orgánico (B2C activo desde el MVP):** la misma selfie del día genera una **Share Card 9:16** (o sticker PNG transparente) para IG Stories / TikTok / WhatsApp con el estilo **dinámico según el look**, número de prendas, mini-avatar y sello sutil `me Fly`, mientras guarda las prendas en segundo plano.
- **B2B2C / Ventas directas por WhatsApp *(en Stand-By estratégico)*:** la idea de boutiques (*"Pruébatelo en tu Armario"* y *"Pedir este conjunto por WhatsApp"*) queda documentada para una etapa posterior; toda la energía actual se enfoca en construir un excelente producto core B2C primero.

---

## 3. Público objetivo

- **Usuaria principal (B2C):** Mujeres de 18 a 35 años que disfrutan de la moda cotidiana, buscan inspiración visual en Instagram/TikTok/Pinterest, toman selfies de sus looks y quieren decidir qué ponerse sin fricción ni inseguridades.
- **Cliente comercial aliado (B2B2C):** Boutiques de moda femenina y marcas independientes (especialmente en LATAM) que ya cierran gran parte de sus ventas por WhatsApp e Instagram y necesitan aumentar conversión, subir ticket promedio (*AOV*) y reducir devoluciones sin pagar costos de producción 3D.

---

## 4. Flujos de usuario clave (*User Journeys*)

1. **Onboarding sin fricción (< 60 segundos):**
   - Bienvenida → elección de **Arquetipo de Estilo** en 1 toque *(sin medidas ni foto obligatoria)* → aparece el **Avatar 2D/2.5D** con el **Armario Semilla** cargado → la usuaria prueba combinaciones y vive su primera recompensa visual en segundos.
2. **Reemplazo progresivo / OOTD diario + Share Card (Loop Strava):**
   - Botón central de cámara → toma o sube una selfie de cuerpo completo → elige plantilla de Share Card o sticker transparente → comparte en IG Stories / TikTok / WhatsApp mientras las prendas nuevas se recortan y se suman al armario (o suman +1 uso si ya existían).
3. **¿Qué me pongo hoy? (Inicio *Avatar-First* + deslizar por zona sin ir al armario):**
   - Lo **primero que ve la usuaria** al abrir la app es su **Avatar 2D/2.5D ya vestido con la recomendación del día**, diferenciándose por completo de las cuadrículas tradicionales tipo Acloset.
   - El **clima real** vive integrado dentro del propio escenario del avatar (con sugerencia en una línea).
   - Para ajustar el look **sin entrar al armario**, basta **deslizar horizontalmente directo sobre cada zona del avatar** (abrigo, top/vestido, inferior, calzado) o tocar las flechas laterales. Además, se puede **fijar (`🔒`)** una prenda favorita y pulsar **`Otra idea`** para mezclar solo el resto.
4. **Gestión ligera del armario (Gratis e ilimitado):**
   - Rejilla filtrable por categoría, color y temporada, con opción de alternar entre básicos semilla, prendas propias y prendas guardadas de tiendas (*wishlist*).
5. **Flujo B2B2C — *"Pruébatelo en tu Armario"* + Pedir por WhatsApp *(Stand-By Post-MVP)*:**
   - Reservado para cuando el producto core B2C esté validado y pulido. La usuaria abriría una prenda de boutique desde un enlace/QR, la combinaría con sus prendas en el avatar y enviaría la tarjeta del conjunto por WhatsApp.

---

## 5. Estrategia multiplataforma (Mobile-First + Web responsiva)

| Plataforma | Rol principal | Prioridad |
| :--- | :--- | :--- |
| **App Móvil (Expo — iOS / Android)** | **Foco principal (100% de la energía):** experiencia táctil del Avatar 2D/2.5D, cámara nativa, selfie diaria, clima por GPS, notificaciones matutinas y compartir directo a IG Stories / TikTok / WhatsApp. | **P0 (Prioridad total)** |
| **Web Responsiva (Complemento)** | Adaptación limpia de vistas clave, enlaces públicos de looks compartidos y acceso desde navegador (base lista para futuro widget B2B2C si se reactiva). | **P1 (Complementaria)** |

---

## 6. Alcance: MVP vs. V2 / V3

### MVP (Lanzamiento rápido y bien armado)
- Arquetipos de Estilo de 1 toque (sin medidas corporales obligatorias).
- **Avatar 2D/2.5D interactivo por capas** (render instantáneo en cliente, micro-animaciones suaves, ~\$0 servidor).
- **Armario Semilla 2D** (~12–15 básicos universales limpios) usable en < 60 segundos.
- Extracción progresiva desde **1 foto de cuerpo completo** → recortes PNG transparentes + etiquetas automáticas + asignación de capa/ancla + confirmación en 1 toque.
- Armario gratuito e ilimitado filtrable por categoría y color.
- **Share Card estilo Strava** (9:16 + Sticker PNG transparente).

### V1.5 / V2 (Retención y madurez del producto core)
- Motor de recomendación por **clima real + ocasión + rotación**.
- Avatar 2D personalizable ampliado (tono de piel, cabello, silueta base tipo *paper-doll editorial*).
- Reconstrucción *flat-lay* mejorada para prendas ocluidas, detección de duplicados e historial/calendario de **Looks**.
- Web responsiva complementaria para explorar el armario en pantalla grande.

### V3 / Stand-By (Con producto core consolidado)
- **Módulo B2B2C / Piloto con boutiques y ventas por WhatsApp** *(actualmente en Stand-By).*
- **Virtual Try-On 2D fotorrealista con IA** vía API bajo demanda (*"Ver este outfit en foto real"*).
- Planificador inteligente de maletas/viajes según clima destino.
- *(Reevaluar 3D únicamente si la tecnología baja drásticamente de costo/cómputo o existe presupuesto dedicado.)*
