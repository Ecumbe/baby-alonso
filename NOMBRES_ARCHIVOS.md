# Lista Actualizada de Elementos, Imágenes PNG y Fuentes

Esta guía refleja los archivos reales que ya tienes en `assets/`, los espacios PNG disponibles en cada sección (con sus coordenadas actuales) y las 5 fuentes configuradas en [css/fonts.css](css/fonts.css).

> Si algún espacio todavía aparece como **Pendiente**, la invitación lo oculta automáticamente sin errores hasta que coloques el archivo en su carpeta.

---

## 1. Fondos (`assets/images/backgrounds/`)

| Archivo | Slot / Sección | Estado | Notas |
| :--- | :--- | :--- | :--- |
| `fondo-bienvenidapj.png` | `welcome-bg` — **Pantalla de Bienvenida** | ✅ Cargado | Independiente al fondo de la invitación. Entra difuminado y encuadrado arriba. |
| `fondo-invitacion.png` | **Invitación Principal** (`.invitation-main`) | ✅ Cargado | Fondo continuo tipo papel tapiz para toda la invitación (definido en [css/components.css](css/components.css)). |
| `fondo-modal-nombre.png` | `gate-bg` — **Modal de Nombre** *(opcional)* | ⏳ Pendiente | Fondo detrás del recuadro *"Ingresa un nombre y un apellido"*. |
| `fondo-detalles.png` | `details-bg` — **Sección Fecha y Lugar** *(opcional)* | ⏳ Pendiente | Fondo decorativo detrás de la tarjeta de detalles. |

*(Nota: también tienes `fondo-bienvenidaj.jpg` en la carpeta; actualmente no está asignado en [js/config.js](js/config.js).)*

---

## 2. Personajes PNG (`assets/images/characters/`)

| Archivo | Slot / Sección | Coordenadas actuales | Estado |
| :--- | :--- | :--- | :--- |
| `pooh-bienvenida.png` | `welcome-pooh` — **Pantalla de Bienvenida** | `x: 50% \| y: 77% \| w: 62%` | ✅ Cargado *(sube desde abajo tipo parallax)* |
| `pooh-principal.png` | `hero-pooh` — **Sección Hero** | `x: 50% \| y: 72% \| w: 56%` | ⏳ Pendiente |
| `personaje-modal.png` | `gate-character` — **Modal de Nombre** *(opcional)* | `x: 20% \| y: 84% \| w: 32%` | ⏳ Pendiente |
| `amigos-detalles.png` | `details-friend` — **Sección Detalles** *(opcional)* | `x: 80% \| y: 20% \| w: 30%` | ⏳ Pendiente |
| `pooh-despedida.png` | `rsvp-pooh` — **Sección Final / Buenos Deseos** *(opcional)* | `x: 50% \| y: 88% \| w: 44%` | ⏳ Pendiente |

---

## 3. Decoraciones PNG (`assets/images/decorations/`)

| Archivo | Slot / Sección | Coordenadas actuales | Estado |
| :--- | :--- | :--- | :--- |
| `nubes-bienvenida.png` | `welcome-clouds` — **Bienvenida (nube izquierda)** | `x: 22% \| y: 15% \| w: 38%` | ⏳ Pendiente *(tiene animación flotante)* |
| `globos-hero.png` | `hero-deco-top` — **Sección Hero (arriba)** | `x: 50% \| y: 14% \| w: 75%` | ⏳ Pendiente *(tiene animación flotante)* |
| `abejita.png` | `gate-top-deco` (**Modal**) y `countdown-bee` (**Cuenta regresiva**) | Modal: `x: 82% \| y: 15% \| w: 24%`<br>Cuenta: `x: 16% \| y: 22% \| w: 22%` | ⏳ Pendiente *(tiene animación flotante)* |
| `tarro-miel.png` | `countdown-honey` — **Sección Cuenta Regresiva** | `x: 84% \| y: 78% \| w: 26%` | ⏳ Pendiente |
| `regalos-deco.png` | `gifts-deco` — **Sección Vestimenta y Obsequios** | `x: 20% \| y: 18% \| w: 28%` | ⏳ Pendiente |

---

## 4. Fuentes Cargadas (`assets/fonts/`)

Las 5 fuentes de tu carpeta ya están declaradas en [css/fonts.css](css/fonts.css) y listas para usarse en [css/variables.css](css/variables.css):

| Archivo en `assets/fonts/` | Nombre en CSS (`font-family`) | Uso actual en la invitación | Estado |
| :--- | :--- | :--- | :--- |
| `pooh.ttf` | `'PoohFont'` | `--font-display`: **"Allonso"** (bienvenida y hero), títulos de secciones y encabezados. | ✅ Cargada |
| `hello honey.otf` | `'HelloHoney'` | `--font-script`: texto **"está por llegar"** en la pantalla de bienvenida. | ✅ Cargada |
| `Sephora & Hayden.ttf` | `'SephoraFont'` | `--font-serif`: citas de Winnie Pooh y respaldo elegante. | ✅ Cargada |
| `Piglet.ttf` | `'PigletFont'` | Declarada y lista para usar en cualquier texto o detalle si deseas cambiarla. | ✅ Cargada |
| `Baltime.ttf` | `'BaltimeFont'` | Declarada como respaldo de `--font-body` (junto con `Quicksand` para buena lectura en formularios). | ✅ Cargada |

> **¿Quieres intercambiar alguna fuente o agregar más PNGs?**
> - Para cambiar qué fuente usa cada bloque, solo ajusta las variables en [css/variables.css](css/variables.css) (por ejemplo, cambiar `'PoohFont'` por `'PigletFont'` o `'BaltimeFont'`).
> - Si subes algún archivo con otro nombre o extensión (`.jpg`, `.webp`, `.png`), actualiza su ruta en `PNG_ASSETS` dentro de [js/config.js](js/config.js).

---

## 5. Cómo cambiar la fuente y el color de `"está por llegar"` (y `"Allonso"`)

### Cambiar la fuente de `"está por llegar"`
1. Abre [css/variables.css](css/variables.css) en la **línea 25**:
   ```css
   --font-script: 'HelloHoney', 'SephoraFont', 'Cormorant Garamond', Georgia, serif;
   ```
2. Cambia `'HelloHoney'` por cualquiera de tus otras fuentes cargadas:
   - `'SephoraFont'` (`Sephora & Hayden.ttf`)
   - `'PigletFont'` (`Piglet.ttf`)
   - `'BaltimeFont'` (`Baltime.ttf`)
   - `'PoohFont'` (`pooh.ttf`)

### Cambiar el color (y tamaño) de `"está por llegar"` y `"Allonso"`
Abre [css/components.css](css/components.css):
- Para **`"está por llegar"`** (`.welcome-arrival`, **líneas 52–58**):
  ```css
  .welcome-arrival {
    font-size: clamp(1.85rem, 7.5vw, 2.5rem);
    font-weight: 400;
    color: #9e6a12; /* <-- Cambia aquí el color (ej. #4f3523, #6d8b74, #c9922a) */
    line-height: 1.15;
    text-shadow: 0 2px 14px rgba(255, 255, 255, 0.95);
  }
  ```
- Para **`"Allonso"`** (`.welcome-title`, **líneas 42–50**):
  ```css
  .welcome-title {
    font-size: clamp(4.2rem, 18vw, 6.2rem);
    color: #4f3523; /* <-- Cambia aquí el color de "Allonso" */
    ...
  }
  ```
