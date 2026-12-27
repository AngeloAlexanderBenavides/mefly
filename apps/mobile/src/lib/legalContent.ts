export interface LegalClause {
  num: string;
  title: string;
  paragraphs: ReadonlyArray<string>;
}

export const LEGAL_LAST_UPDATED = '26 de diciembre de 2026';

export const TERMS_SECTIONS: ReadonlyArray<LegalClause> = [
  {
    num: '1',
    title: 'Aceptación de los Términos y Alcance del Servicio',
    paragraphs: [
      'Al acceder, descargar, crear una cuenta o utilizar la aplicación web y móvil me Fly ("la Plataforma", "el Servicio"), aceptas de manera expresa, libre e informada estos Términos y Condiciones de Uso, así como nuestra Política de Privacidad. Si no estás de acuerdo con alguna disposición, debes abstenerte de utilizar el Servicio.',
      'me Fly es un clóset digital inteligente diseñado para ayudarte a organizar prendas, recibir sugerencias diarias según el clima local, llevar un calendario de outfits (OOTD), generar tarjetas editoriales compartibles y, de forma opcional, mostrar una vitrina pública de tu estilo.',
    ],
  },
  {
    num: '2',
    title: 'Elegibilidad, Cuenta y Seguridad de Acceso',
    paragraphs: [
      'Para utilizar funciones de sincronización en la nube debes tener al menos 16 años (o la mayoría de edad digital aplicable en tu país). Si utilizas el Servicio siendo menor de 18 años, declaras contar con el consentimiento de tu representante legal.',
      'Puedes explorar me Fly en modo invitado con almacenamiento local en tu dispositivo o registrarte mediante correo electrónico y contraseña o proveedores federados (como Google). Eres responsable de mantener la confidencialidad de tus credenciales, del uso que se realice desde tu sesión y de mantener un correo electrónico válido y accesible.',
      'Al solicitar el cambio de correo electrónico desde Configuración, el cambio no surtirá efecto definitivo hasta que completes la verificación mediante los enlaces de confirmación enviados al correo registrado y/o al nuevo correo.',
    ],
  },
  {
    num: '3',
    title: 'Propiedad Intelectual de me Fly y Licencia de Uso',
    paragraphs: [
      'Todos los derechos sobre la marca "me Fly", logotipos, tipografías licenciadas, diseños de interfaz, plantillas editoriales de revista, código fuente, algoritmos de recomendación, ilustraciones base y documentación pertenecen a me Fly o a sus respectivos licenciantes y están protegidos por la legislación aplicable de propiedad intelectual.',
      'me Fly te concede una licencia personal, limitada, no exclusiva, revocable e intransferible para acceder y usar la Plataforma únicamente con fines personales y no comerciales, conforme a estos Términos.',
      'Queda prohibido copiar, descompilar, realizar ingeniería inversa, revender, alquilar, extraer datos de forma automatizada (scraping) o reproducir las plantillas editoriales con fines comerciales sin autorización escrita previa.',
    ],
  },
  {
    num: '4',
    title: 'Contenido del Usuario y Recortes de Prendas',
    paragraphs: [
      'Conservas la plena titularidad de tus fotos de perfil, nombres personalizados, notas, etiquetas y recortes de prendas que subas o generes dentro de la Plataforma ("Contenido del Usuario").',
      'Nos concedes únicamente una licencia técnica limitada, mundial y gratuita durante el tiempo que mantengas tu cuenta activa para alojar, procesar, optimizar, recortar y mostrar tu Contenido del Usuario con el exclusivo fin de prestar el Servicio (incluyendo mostrar tu vitrina si decides activar tu Perfil Público).',
      'Declaras y garantizas que tienes los derechos necesarios sobre las fotografías que subes y que no contienen material ilícito, difamatorio, violento, sexualmente explícito ni imágenes de terceros sin su consentimiento.',
    ],
  },
  {
    num: '5',
    title: 'Procesamiento con Inteligencia Artificial y Limitaciones',
    paragraphs: [
      'La función de extracción automática de prendas utiliza modelos de visión artificial e generación/aislamiento de imagen para identificar prendas y generar recortes sin fondo en formato optimizado.',
      'Los resultados generados por IA tienen carácter orientativo y pueden presentar imprecisiones en color, textura, nombre sugerido, categoría o bordes de recorte. Siempre podrás editar manualmente el nombre, categoría, color, notas o eliminar cualquier prenda detectada.',
      'Las sugerencias de estilo y capas según el clima son recomendaciones algorítmicas recreativas y no sustituyen el criterio personal ni alertas meteorológicas oficiales.',
    ],
  },
  {
    num: '6',
    title: 'Perfil Público, Enlaces Compartidos y Conducta en Comunidad',
    paragraphs: [
      'Si activas la opción "Perfil público en comunidad", autorizas que cualquier persona con tu enlace único (mefly-two.vercel.app/u/tu-slug) visualice únicamente tu nombre público, identificador (slug), estilo principal, rutina resumida, ciudad, foto de perfil (si agregaste una), conteo de prendas/outfits y tu vitrina de looks destacados.',
      'Tu correo electrónico, notas privadas de prendas, fechas exactas de uso detallado e identificadores técnicos internos nunca se muestran en tu perfil público.',
      'Puedes desactivar el perfil público en cualquier momento desde Configuración. Al hacerlo, tu enlace dejará de exhibir tus looks y foto de perfil de forma inmediata.',
      'Está estrictamente prohibido utilizar perfiles públicos o tarjetas compartibles para suplantar identidades, acosar, difundir spam, enlaces maliciosos o contenido ilegal.',
    ],
  },
  {
    num: '7',
    title: 'Disponibilidad del Servicio, Filas de Espera y Cuotas',
    paragraphs: [
      'me Fly opera sobre infraestructura en la nube y proveedores de IA sujetos a límites de concurrencia. En momentos de alta demanda, el procesamiento de fotos puede colocarse temporalmente en una cola de espera automática o reintentarse sin cargo adicional.',
      'Nos reservamos el derecho de aplicar límites razonables de uso por cuenta o dispositivo para proteger la estabilidad del Servicio y prevenir abusos o tráfico automatizado.',
      'Podemos realizar mantenimientos programados o de emergencia que suspendan temporalmente ciertas funciones sin responsabilidad por interrupciones transitorias.',
    ],
  },
  {
    num: '8',
    title: 'Planes, Funciones Gratuitas y Cambios Futuros',
    paragraphs: [
      'Actualmente me Fly ofrece acceso gratuito a sus funciones principales de organización, extracción de prendas, calendario y tarjetas editoriales. En el futuro podremos introducir planes opcionales de suscripción, funciones avanzadas o integraciones con tiendas.',
      'Cualquier función paga futura se comunicará con claridad, precio y condiciones antes de realizar cualquier cobro, y nunca se aplicarán cargos automáticos sin tu aceptación expresa.',
    ],
  },
  {
    num: '9',
    title: 'Servicios de Terceros e Integraciones Externas',
    paragraphs: [
      'La Plataforma se apoya en servicios de terceros para funcionar correctamente, incluyendo infraestructura de autenticación y base de datos, almacenamiento privado, alojamiento web, APIs de pronóstico meteorológico y geolocalización aproximada, y motores de visión artificial.',
      'No controlamos ni asumimos responsabilidad por la disponibilidad, exactitud continua o políticas independientes de dichos terceros, aunque seleccionamos proveedores reconocidos y aplicamos prácticas de minimización de datos.',
    ],
  },
  {
    num: '10',
    title: 'Exclusión de Garantías y Limitación de Responsabilidad',
    paragraphs: [
      'El Servicio se proporciona "tal cual" y "según disponibilidad", sin garantías expresas ni implícitas de funcionamiento ininterrumpido, exactitud absoluta de recortes IA o idoneidad para un propósito comercial específico.',
      'En la máxima medida permitida por la ley aplicable, me Fly, sus creadores y colaboradores no serán responsables por daños indirectos, incidentales, lucro cesante, pérdida de oportunidades comerciales ni pérdidas derivadas del uso de información compartida voluntariamente por el usuario en redes sociales.',
      'Recomendamos conservar copias locales de tus fotografías importantes fuera de la Plataforma.',
    ],
  },
  {
    num: '11',
    title: 'Suspensión, Terminación y Eliminación de Cuenta',
    paragraphs: [
      'Puedes dejar de usar el Servicio y cerrar tu sesión en cualquier momento. También puedes eliminar prendas individuales y solicitar la eliminación total de tu cuenta y sus datos asociados.',
      'Nos reservamos el derecho de suspender o cancelar cuentas que infrinjan estos Términos, comprometan la seguridad de la Plataforma o incurran en abuso técnico, fraude o vulneración de derechos de terceros.',
    ],
  },
  {
    num: '12',
    title: 'Modificaciones, Ley Aplicable y Contacto',
    paragraphs: [
      'Podemos actualizar estos Términos periódicamente para reflejar nuevas funciones, cambios legales o mejoras operativas. Publicaremos la fecha de última actualización dentro de esta misma sección. El uso continuo del Servicio tras una actualización implica su aceptación.',
      'Estos Términos se interpretarán conforme a las leyes de protección al consumidor y comercio electrónico aplicables en la jurisdicción del operador de me Fly (República del Ecuador) y, cuando corresponda, las normas imperativas del país de residencia de la persona usuaria.',
      'Si tienes dudas, reclamos o solicitudes legales relacionadas con estos Términos, puedes escribirnos a través del canal de soporte oficial de me Fly.',
    ],
  },
];

export const PRIVACY_SECTIONS: ReadonlyArray<LegalClause> = [
  {
    num: '1',
    title: 'Responsable del Tratamiento y Marco Legal',
    paragraphs: [
      'me Fly trata tus datos personales bajo principios de licitud, lealtad, transparencia, minimización y seguridad, en línea con estándares internacionales como la Ley Orgánica de Protección de Datos Personales (LOPDP) de Ecuador y principios equivalentes del RGPD/GDPR.',
      'Esta Política explica qué datos recopilamos, cómo protegemos tus imágenes, cuándo compartimos información técnica con proveedores y cómo ejercer tus derechos de acceso, rectificación y eliminación.',
    ],
  },
  {
    num: '2',
    title: 'Categorías de Datos que Recopilamos',
    paragraphs: [
      'Datos de cuenta e identidad: nombre, apellido, correo electrónico (cuando te registras), identificador único de usuario (UUID), slug público generado automáticamente y foto de perfil opcional.',
      'Preferencias de clóset y contexto: estilo principal (arquetipo), ocupación o rutina diaria, código de vestimenta habitual, país, ciudad seleccionada o detectada (coordenadas aproximadas para el clima), recordatorio diario y su hora configurada.',
      'Contenido del clóset: recortes individuales de prendas sin fondo, nombres, categorías, colores, marcas opcionales, notas personales, estado de lavandería, contador de usos y outfits registrados en tu calendario.',
      'Datos técnicos mínimos: eventos agregados de uso anónimo (por ejemplo, pantalla visitada o paso completado del onboarding) vinculados a un identificador local aleatorio para mejorar la experiencia y corregir errores.',
    ],
  },
  {
    num: '3',
    title: 'Política Estricta sobre Fotos Originales y Recortes',
    paragraphs: [
      'Tu privacidad visual es nuestra prioridad principal. Cuando subes una fotografía de cuerpo entero o un outfit para extraer prendas, la imagen original se procesa temporalmente en memoria para detectar y aislar cada pieza.',
      'me Fly NO almacena de forma permanente tu fotografía original de cuerpo entero en el servidor ni en tu galería en la nube. Únicamente guardamos los recortes individuales de cada prenda (formato WebP optimizado) dentro de una carpeta privada exclusiva de tu cuenta.',
      'Las fotos de portada/selfies que eliges dentro de la sección Looks o Share para crear una tarjeta editorial se procesan localmente en tu dispositivo y no se envían a análisis de IA ni se almacenan en nuestros servidores.',
      'La foto de perfil que subas voluntariamente en Perfil sí se almacena en tu carpeta privada protegida para mostrarse en todos tus dispositivos al iniciar sesión y en tu perfil público si así lo permites.',
    ],
  },
  {
    num: '4',
    title: 'Finalidades y Base Legal del Tratamiento',
    paragraphs: [
      'Ejecución del servicio: crear y sincronizar tu clóset, mostrar tu avatar o foto de perfil, recordar tus looks diarios, calcular recomendaciones según el clima y mantener tu hora de recordatorio.',
      'Consentimiento explícito: procesar las imágenes que eliges subir, acceder opcionalmente a la ubicación del navegador (GPS) cuando pulsas "Detectar", abrir la cámara cuando lo autorizas y publicar tu vitrina si activas "Perfil público en comunidad".',
      'Interés legítimo de seguridad y mejora: proteger el backend frente a abusos, gestionar colas de procesamiento y analizar métricas agregadas de navegación para optimizar pantallas y tiempos de carga.',
    ],
  },
  {
    num: '5',
    title: 'Subprocesadores e Infraestructura de Terceros',
    paragraphs: [
      'Para operar el Servicio de manera confiable, ciertos datos se procesan mediante proveedores bajo estrictas obligaciones de confidencialidad y cifrado en tránsito (TLS/HTTPS):',
      '• Autenticación, base de datos y almacenamiento privado: Supabase (con aislamiento por fila RLS).',
      '• Alojamiento de aplicación web y API: Vercel.',
      '• Extracción y recorte de prendas con IA: Google Gemini Vision y Cloudflare Workers AI (enviamos únicamente la imagen temporal para el análisis solicitado).',
      '• Pronóstico meteorológico y búsqueda de ciudades: Open-Meteo y BigDataCloud (solo se consultan coordenadas o nombre de ciudad, nunca tu identidad ni tus fotos).',
    ],
  },
  {
    num: '6',
    title: 'Control de Visibilidad: Perfil Público vs. Privado',
    paragraphs: [
      'Tú decides en todo momento si tu perfil es visible mediante el interruptor "Perfil público en comunidad" dentro de Perfil > Configuración.',
      'Cuando está activo, el enlace público (/u/tu-slug) expone exclusivamente: nombre visible, slug, estilo, rutina resumida, ciudad/país, foto de perfil, contadores generales y tu vitrina de outfits con enlaces firmados temporales.',
      'Cuando lo desactivas, tu enlace muestra únicamente un aviso de "Este perfil es privado" y no devuelve ni tu foto, ni tu ciudad, ni tus prendas. Nunca vendemos ni cedemos tu correo electrónico a anunciantes ni terceros.',
    ],
  },
  {
    num: '7',
    title: 'Seguridad Técnica y Aislamiento de Datos',
    paragraphs: [
      'Aplicamos seguridad a nivel de fila (Row Level Security) en todas las tablas de usuario, garantizando que cada cuenta autenticada solo pueda leer, editar o eliminar sus propias prendas, outfits y registros.',
      'El bucket de almacenamiento de imágenes es privado y está segmentado por identificador único de usuario ({user_id}/...). Los enlaces de visualización se firman temporalmente y caducan automáticamente.',
      'No obstante, ningún sistema digital es invulnerable al 100%; por ello monitoreamos buenas prácticas de configuración y minimizamos los datos retenidos.',
    ],
  },
  {
    num: '8',
    title: 'Plazos de Conservación y Eliminación',
    paragraphs: [
      'Conservamos tu información de cuenta, recortes y outfits mientras mantengas tu cuenta activa. En modo invitado, tus datos viven únicamente en el almacenamiento local de tu navegador o dispositivo hasta que borres los datos del sitio o desinstales la app.',
      'Cuando eliminas una prenda desde su ficha, tanto su registro en base de datos como su archivo WebP asociado en almacenamiento privado se eliminan de forma permanente.',
      'Los registros temporales de análisis y los enlaces firmados de imágenes expiran automáticamente tras un corto periodo.',
    ],
  },
  {
    num: '9',
    title: 'Tus Derechos de Protección de Datos (ARCO / RGPD)',
    paragraphs: [
      'En cualquier momento puedes ejercer tus derechos de: (a) Acceso para conocer qué datos tuyos almacenamos; (b) Rectificación para editar tu nombre, correo, estilo, ciudad, hora de recordatorio o prendas directamente desde la app; (c) Supresión para borrar prendas, tu foto de perfil o tu cuenta completa; (d) Oposición o revocación desactivando el perfil público, el recordatorio o permisos de cámara/ubicación en tu navegador.',
      'Si nos contactas para una solicitud de privacidad, podremos verificar tu identidad para proteger tu cuenta antes de ejecutar cambios definitivos.',
    ],
  },
  {
    num: '10',
    title: 'Menores de Edad, Cambios y Contacto',
    paragraphs: [
      'No recopilamos conscientemente datos personales de menores de 16 años sin consentimiento de sus padres o tutores legales. Si detectas que un menor ha proporcionado datos sin autorización, contáctanos para proceder a su eliminación.',
      'Podemos actualizar esta Política de Privacidad cuando incorporemos nuevas funciones o requisitos regulatorios. Te recomendamos revisar periódicamente la fecha de última actualización mostrada al inicio de este documento.',
      'Para ejercer derechos de privacidad o resolver inquietudes sobre el tratamiento de tus datos en me Fly, utiliza el canal oficial de soporte vinculado a la Plataforma.',
    ],
  },
];
