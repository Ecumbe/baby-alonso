// ============================================================================
// CONFIGURACIÓN PRINCIPAL DEL PROYECTO
// ============================================================================
export const CONFIG = {
  // Cambia a `false` cuando ya hayas colocado todas tus imágenes PNG
  // y quieras desactivar el modo de coordenadas.
  // También puedes forzarlo por URL con ?coords=1 o ?coords=0
  DEBUG_COORDS: true,

  // Credenciales públicas de Supabase (Project URL y publishable key)
  // Conectado al proyecto Supabase: inv (jcxhadjnmyphnnxufmny)
  SUPABASE_URL: 'https://jcxhadjnmyphnnxufmny.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_2LgelI6UuNo5bnmKqI9w6g_JhzndiQH',

  // Datos del Baby Shower
  EVENT: {
    babyName: 'Alonso Benjamín',
    welcomeLine1: 'Alonso',
    welcomeLine2: 'está por llegar',
    heroMessage: 'Cuando la esperanza brilla más fuerte, nace un arcoíris. Ven a festejar con nosotros este nuevo comienzo con la llegada de',
    parents: 'Con todo el amor de mamá Laura y papá Julio',
    dateISO: '2027-01-30T15:00:00',
    dateLabel: 'Sábado, 30 de enero de 2027',
    timeLabel: '15h00 PM',
    placeName: 'Eventos Mundo Fiesta',
    address: 'C. 15C N-E, Dr. Miguel Ángel Jijón Terán, 090513 Guayaquil',
    mapUrl: 'https://maps.app.goo.gl/gNMX24cyjcGzUSPo9?g_st=aw',
  },

  // Rutas conectadas a tus archivos reales en assets/images/
  PNG_ASSETS: {
    // Pantalla de Bienvenida (independiente a la invitación)
    'welcome-bg': 'assets/images/backgrounds/fondo-bienvenidapj.png?v=2',
    'welcome-clouds': 'assets/images/decorations/nubes-bienvenida.png',
    'welcome-clouds-right': 'assets/images/decorations/nubes-bienvenida.png',
    'welcome-pooh': 'assets/images/characters/pooh-bienvenida.png',

    // Modal de Nombre
    'gate-bg': 'assets/images/backgrounds/fondo-modal-nombre.png',
    'gate-top-deco': 'assets/images/decorations/abejita.png',
    'gate-character': 'assets/images/characters/personaje-modal.png',

    // Invitación Principal (fondo diferente al de bienvenida)
    'hero-deco-top': 'assets/images/decorations/globos-hero.png',
    'hero-pooh': 'assets/images/characters/pooh-principal.png',

    // Secciones internas
    'countdown-bee': 'assets/images/decorations/abejita.png',
    'countdown-honey': 'assets/images/decorations/tarro-miel.png',
    'details-bg': 'assets/images/backgrounds/fondo-detalles.png',
    'details-friend': 'assets/images/characters/amigos-detalles.png',
    'gifts-deco': 'assets/images/decorations/regalos-deco.png',
    'gifts-ui': 'assets/images/decorations/ui.png',
    'rsvp-pooh': 'assets/images/characters/pooh-despedida.png',
    'rsvp-sticker': 'assets/images/decorations/asistencia.png',
    'rsvp-wish-pooh': 'assets/images/decorations/pooh.png',
  },
};
