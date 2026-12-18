# Invitación Baby Shower — Temática Winnie Pooh Baby

Proyecto web 100% responsive (móvil y escritorio) en HTML, CSS y JavaScript modular, conectado a **Supabase** para registrar asistencias y mensajes, con **Modo Coordenadas** para ubicar imágenes PNG y fondos con precisión antes de publicarlo.

---

## Estructura de Carpetas

```text
babyshower-winnie-pooh/
├── index.html                  # Estructura principal (Bienvenida -> Nombre -> Invitación)
├── README.md                   # Esta guía
├── assets/
│   ├── fonts/                  # Tus fuentes personalizadas (.woff2, .ttf, .otf)
│   └── images/
│       ├── backgrounds/        # Fondos de pantalla y secciones
│       ├── characters/         # PNGs transparentes de Winnie Pooh Baby y amigos
│       └── decorations/        # PNGs de globos, abejitas, nubes, tarros de miel
├── css/
│   ├── variables.css           # Colores pastel, tipografías y capas
│   ├── fonts.css               # Reglas @font-face para tus fuentes locales
│   ├── base.css                # Base responsive y sistema de slots PNG (%)
│   ├── animations.css          # Animación de salida de bienvenida y scroll aparecer/desaparecer
│   ├── components.css          # Tarjetas, botones miel, formularios y cuenta regresiva
│   └── debug-coords.css        # Cuadrícula e inspector visual de coordenadas
├── js/
│   ├── config.js               # Credenciales Supabase, datos del evento, PNGs y switch DEBUG_COORDS
│   ├── supabase-client.js      # Conexión a Supabase (guardar asistencia y deseos)
│   ├── welcome.js              # Flujo: Bienvenida animada -> Registro de nombre -> Invitación
│   ├── scroll-animations.js    # Animaciones al deslizar (entrar y desaparecer)
│   ├── debug-coords.js         # Inspector interactivo de coordenadas X% / Y%
│   └── main.js                 # Arranque de la app
└── supabase/
    └── schema.sql              # Tablas `invitados` y `mensajes_bebe` + políticas RLS
```

---

## 1. Cómo usar el Modo Coordenadas (para tus PNGs)

1. Por defecto, `DEBUG_COORDS: true` está activo en `js/config.js`.
2. Abre la invitación en tu navegador o celular. Verás:
   - Una cuadrícula porcentual cada 10% sobre cada sección (`welcome`, `name-gate`, `hero`, `countdown`, `details`, `gifts`, `rsvp`).
   - Los marcadores azules de los espacios PNG (`data-png-slot`).
   - Una barra flotante abajo llamada **Modo Coordenadas**.
3. Toca o haz clic en cualquier punto donde quieras colocar un PNG (por ejemplo, Winnie Pooh o unos globos) y pulsa **Copiar**.
4. Obtendrás un texto como: `sección: hero | x: 48.5% | y: 65.0%`. Con eso puedes indicarnos exactamente dónde quieres cada PNG y de qué tamaño (`--w: ...%`).
5. **Cuando todo esté listo**: cambia `DEBUG_COORDS: false` en `js/config.js` y la cuadrícula + barra desaparecerán por completo. (También puedes probar temporalmente agregando `?coords=0` o `?coords=1` al final de la URL).

---

## 2. Cómo agregar tus Fuentes e Imágenes PNG

- **Fuentes**: Copia tus archivos `.ttf` o `.woff2` dentro de `assets/fonts/` y descomenta los bloques `@font-face` en `css/fonts.css`.
- **Imágenes PNG y Fondos**: Copia tus archivos dentro de `assets/images/backgrounds/`, `characters/` o `decorations/`, y coloca sus rutas dentro de `PNG_ASSETS` en `js/config.js` (o en Supabase Storage si prefieres servir imágenes pesadas desde la nube).

---

## 3. Conectar con Supabase

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo (**Run**).
3. Ve a **Project Settings -> API**, copia:
   - **Project URL**
   - **anon public key**
4. Pégalos en `js/config.js` dentro de `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
5. Para revisar quién confirmó asistencia, entra en **Table Editor -> `invitados`** dentro de tu panel de Supabase.

---

## 4. Subir a GitHub y Publicar (Hosting + Supabase)

> **Nota importante sobre distribución**: **Supabase** funciona como tu base de datos (PostgreSQL para guardar asistencias y deseos) y opcionalmente como CDN de imágenes en **Supabase Storage**. Para servir el sitio web (`index.html` con MIME HTML real y HTTPS gratis), la mejor práctica al subirlo a **GitHub** es activar **GitHub Pages** (Settings -> Pages -> Deploy from branch `main`) o conectar tu repositorio de GitHub a **Vercel / Cloudflare Pages**, apuntando a tu proyecto de Supabase.

### Pasos rápidos para probar en local mientras editas
Como es HTML/CSS/JS puro (módulos ES), ábrelo con un servidor local (por ejemplo, la extensión **Live Server** en tu editor, o `python -m http.server 5500` si tienes Python instalado) para evitar bloqueos CORS de `file://`.
