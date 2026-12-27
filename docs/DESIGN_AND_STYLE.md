# DESIGN_AND_STYLE — Personal website

## 1. Purpose and mandatory design rules

Este documento define las reglas de diseño visual y estilo para la migración del sitio personal de Brayan Téllez Cruz a Astro + React. Debe leerse junto con [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) y [STRAPI_MODELS.md](./STRAPI_MODELS.md).

La finalidad no es diseñar un sitio nuevo desde cero, sino **conservar la identidad visual existente, corregir sus problemas de consistencia y responsividad y extenderla a las nuevas características**.

El sitio debe reconocerse como un portafolio de tecnología y programación con una presentación editorial para artículos, reseñas y aprendizaje. La identidad se caracteriza por:

- Fondo oscuro de tono azul casi negro, con modo claro alternativo.
- Gama violeta como color distintivo de marca.
- Tipografía Ubuntu, encabezados de color violeta y small-caps.
- Superficies discretas y sombras suaves, bordes redondeados, poco ornamento.
- Composición modular de tarjetas, cuadrículas y contenido editorial.
- Uso de imágenes reales de proyectos, capturas de pantalla, fotografías, ilustraciones propias y miniaturas de vídeos.
- Iconografía tecnológica con los colores característicos de cada tecnología y plataforma.
- Navegación superior sticky, breadcrumb, selector de idioma, control de tema y acceso a suscripciones.
- Animaciones breves y funcionales; galerías de imágenes animadas como rasgo distintivo existente.

### Scope for Junie

- Revisar el markup Astro y los componentes React existentes antes de diseñar reemplazos.
- Conservar el logotipo, favicon, fotografía, iconos, imágenes y otros recursos propios disponibles. No crear una identidad de marca distinta ni sustituir imágenes propias por recursos genéricos.
- No introducir un framework CSS, una biblioteca de componentes ni un nuevo sistema de iconos sin autorización.
- Mantener el diseño compatible con contenidos variables procedentes de Strapi.
- No solicitar a Strapi que controle estilos arbitrarios de la interfaz. Los componentes del frontend determinan su presentación.
- Astro se utiliza para layouts, páginas y contenido estático. React solo donde exista interactividad efectiva (carrusel, selector interactivo, formularios, editor TryYourself, etc.).
- Conservar las decisiones de arquitectura, seguridad y SEO ya documentadas.

**Interpretación:** los valores de la sección 2 y los patrones de las secciones siguientes se extraen de los trece CSS anteriores. Las recomendaciones de mejora se identifican expresamente; no deben confundirse con características ya implementadas. No se ha realizado una auditoría visual del sitio desplegado.

## 2. Design tokens and brand identity

### 2.1. Original color palette

Fuente: `global.css`. Estos son los colores originales que deben conservarse como base de marca.

| CSS variable | RGB / RGBA original | Uso |
| --- | --- | --- |
| --main-color | rgb(113, 39, 156) / #71279C | Violeta principal; navegación activa, acciones, bordes y acentos |
| --second-color | rgb(138, 98, 153) / #8A6299 | Violeta secundario; enlaces, pies de imagen y hover |
| --third-color | rgb(155, 95, 175) / #9B5FAF | Encabezados y acentos de navegación |
| --pale-color | rgb(201, 201, 201) / #C9C9C9 | Texto auxiliar en modo oscuro |
| --dark-color | rgb(2, 15, 26) / #020F1A | Fondo oscuro y texto del tema claro |
| --light-color | rgb(242, 234, 243) / #F2EAF3 | Texto claro y fondo del tema claro |
| --shadow-color | rgba(5, 12, 17, 0.4) | Superficies y sombra base |
| --shadow-color-black | rgba(0, 0, 0, 0.95) | Fondos superpuestos y navegación al desplazarse |
| --shadow-color-dark | rgba(46, 17, 53, 0.15) | Superficie violeta sutil |
| --shadow-color-dark-deep | rgba(46, 17, 53, 0.5) | Fondo de controles flotantes |
| --error-color | rgb(151, 45, 50) / #972D32 | Estado de error |
| --success-color | rgb(45, 151, 86) / #2D9756 | Estado de éxito |

No reemplazar la gama violeta por azules, verdes u otros colores como acento principal. Los colores tecnológicos se reservan para sus respectivos iconos y etiquetas.

### 2.2. Theme semantics

El CSS anterior dispone de `body.light` y `body.dark`. Mantener ambos modos; el tema oscuro es el valor inicial histórico cuando no existe una elección previa.

| Role | Dark | Light |
| --- | --- | --- |
| Page background | --dark-color | --light-color |
| Main text | --light-color | --dark-color |
| Heading/accent | Violet palette | Violet palette, adjusted for contrast if necessary |
| Secondary text | --pale-color | Dark muted text |
| Card background | Subtle dark shadow / tinted surface | Subtle light tinted surface |
| Navigation/footer when black | Explicit light foreground | Explicit light foreground |

El CSS histórico contiene dos valores de --pale-color en modo claro: rgb(73, 73, 73) en body y rgb(170, 140, 173) en sus descendientes. No reproducir esta diferencia accidental. Mantener el primero como texto secundario claro y reservar el segundo para superficies/acento suave, si es útil.

Centralizar las variables y sus sobreescrituras de tema en un único archivo. No redefinir tokens en `* { ... }` ni por cada descendiente. Los componentes consumen tokens semánticos. Ejemplo de adaptación inicial, no sustitución de todas las reglas originales:

```css
:root {
    color-scheme: dark;

    --main-color: #71279C;
    --second-color: #8A6299;
    --third-color: #9B5FAF;
    --pale-color: #C9C9C9;
    --dark-color: #020F1A;
    --light-color: #F2EAF3;
    --shadow-color: rgba(5, 12, 17, 0.4);
    --shadow-color-black: rgba(0, 0, 0, 0.95);
    --shadow-color-dark: rgba(46, 17, 53, 0.15);
    --shadow-color-dark-deep: rgba(46, 17, 53, 0.5);
    --error-color: #972D32;
    --success-color: #2D9756;

    --text-heading-color: var(--third-color);
    --text-content-color: var(--light-color);
    --background-color: var(--dark-color);
    --surface-color: var(--shadow-color);
    --surface-hover-color: var(--shadow-color-dark);
    --overlay-color: var(--shadow-color-black);
    --overlay-text-color: var(--light-color);

    --spacing-xs: 5px;
    --spacing-sm: 10px;
    --spacing-md: 15px;
    --spacing-lg: 20px;
    --spacing-xl: 25px;
    --radius-sm: 8px;
    --radius-md: 10px;
    --radius-lg: 15px;
    --radius-pill: 25px;
    --transition-fast: 150ms;
    --transition-normal: 300ms;
    --standard-size-fr: 25px;
    --standart-size-fr: var(--standard-size-fr);
}

:root[data-theme="light"],
body.light {
    color-scheme: light;

    --pale-color: #494949;
    --text-content-color: var(--dark-color);
    --text-heading-color: var(--main-color);
    --background-color: var(--light-color);
    --surface-color: rgba(46, 17, 53, 0.07);
    --surface-hover-color: rgba(46, 17, 53, 0.12);
}
```

La variable histórica --standart-size-fr tiene un error ortográfico. Propuesta: usar --standard-size-fr como nombre preferido y mantener un alias durante la migración; no romper selectores y estilos existentes.

Comprobar contraste real sobre las superficies compuestas. No asumir que los colores originales de encabezados, texto auxiliar o errores cumplen contraste en ambas variantes. Para texto normal se exige una relación mínima objetivo de 4.5:1, y para texto grande y elementos gráficos relevantes, 3:1. Si un color de marca no cumple, ajustar el token semántico de texto/estado sin modificar innecesariamente el color base. No usar solo color para comunicar éxito, error, selección o derecho de acceso.

Persistir la elección de tema sin bloquear el render. Aplicar el valor válido antes de la primera pintura cuando sea posible y evitar el parpadeo de tema e inconsistencias de hidratación. No cambiar dinámicamente el color de cada elemento con JavaScript.

### 2.3. Technology and social palette

Fuente: `lang-buttons.css`. Conservar el color asociado a cada tecnología y plataforma.

| CSS variable | Value |
| --- | --- |
| --ts-color | #3178C6 |
| --js-color | #F7DF1E |
| --react-color | #61DAFB |
| --youtube-color | #FF0000 |
| --linkedin-color | #0077B5 |
| --github-color | #E4E4E4 (dark); #181717 (light) |
| --html-color | #E34F26 |
| --css-color | #1572B6 |
| --django-color | #092E20 |
| --py-color | #FFD43B |
| --c-color | #A8B9CC |
| --cpp-color | #00599C |
| --csharp-color | #68217A |
| --godot-color | #478CBF |

Cada etiqueta utiliza una variable local --color. En reposo el icono y texto utilizan el color de la tecnología; al hacer hover la etiqueta cambia a ese fondo y el contenido adopta un color de primer plano con contraste suficiente. No invertir siempre a --background-color: en modo claro/oscuro algunos colores no admiten esa combinación. Si el icono proviene de Strapi, conservarlo; si es desconocido usar una etiqueta neutra con nombre legible. El color de TechnologyModel debe validarse como color permitido, nunca inyectarse como declaración CSS arbitraria.

## 3. Typography

Fuente original: Ubuntu Regular, servida localmente desde `/fonts/Ubuntu-Regular.ttf`, peso 400, font-display: swap.

```css
@font-face {
    font-family: Ubuntu;
    font-display: swap;
    font-style: normal;
    font-weight: 400;
    src: url("/fonts/Ubuntu-Regular.ttf") format("truetype");
}

body {
    font-family: Ubuntu, system-ui, sans-serif;
    font-size: 1rem;
    line-height: 1.5;
    color: var(--text-content-color);
    background-color: var(--background-color);
}

button,
input,
select,
textarea {
    font: inherit;
}
```

Conservar Ubuntu. Añadir pesos bold reales solo si los archivos están disponibles; no declarar pesos con recursos inexistentes. Añadir un fallback que soporte glifos chinos para las páginas zh, utilizando fuentes del sistema o recursos ya disponibles. Los bloques de código deben usar una fuente monoespaciada, no Ubuntu proporcional.

### 3.1. Dynamic type scale

| Element | Original font-size |
| --- | --- |
| h1 | clamp(24px, 5vw, 48px) |
| h2 | clamp(20px, 4vw, 36px) |
| h3 | clamp(18px, 3vw, 24px) |
| h4 | clamp(16px, 2.6vw, 20px) |
| h5 | clamp(14px, 2.2vw, 18px) |
| h6 | clamp(12px, 1.8vw, 16px) |
| Body / paragraphs / links | clamp(14px, 1.8vw, 18px) |
| Caption | clamp(10px, 1.2vw, 14px), italic |
| Home section headings | clamp(18px, 3vw, 24px), secondary violet |
| Project card headings | 22px (allow responsive adaptation) |

- Encabezados con font-variant: small-caps y color violeta; aplicar a h1–h6, no a todo el texto.
- Mantener una jerarquía semántica clara. Una página tiene un título principal h1; no seleccionar niveles según su apariencia.
- Párrafos con line-height: 1.5; listas en contenido editorial alrededor de 1.8.
- Metadatos y pies de figura en tamaño menor, pero legibles. Elevar el mínimo histórico de 10px a 12px si se requiere para lectura.
- El CSS anterior establece line-height: 0.6 global para span. Eliminar esa regla global; texto normal y etiquetas deben tener line-height suficiente.
- Mantener la intención editorial de los párrafos justificados de proyectos/lecciones en escritorio si no genera huecos excesivos; usar alineación al inicio en móviles y textos largos localizados, especialmente zh.
- No forzar textos de una sola línea ni alturas fijas cuando el contenido pueda variar entre idiomas. Permitir wrap, overflow-wrap: anywhere cuando sea necesario, y usar min-width: 0 en hijos de grid/flex.
- Preferir unidades relativas y permitir zoom del navegador. No reducir texto para hacer caber tarjetas.

## 4. Layout, spacing and responsive system

### 4.1. Original layout

El diseño utiliza body como grid centrado, con padding y gap de 25px. Los breakpoints originales son 450px (artículos), 600px, 800px, 900px (figuras editoriales) y 1250px. En global.css:

| Viewport | Historical grid |
| --- | --- |
| >=1250px | 12 columns of 75px |
| 800–1249px | 10 columns of 75px |
| 600–799px | 9 columns of 70px |
| <600px | 4 flexible columns |

Mantener los puntos de cambio visual, pero **no copiar literalmente sus columnas rígidas**: una cuadrícula de nueve columnas de 70px más ocho gaps de 25px ya excede 800px sin contar el padding; algunas páginas declaran doce o cinco áreas incluso cuando el grid global contiene diez, nueve o cuatro columnas.

### 4.2. Target responsive implementation

La propuesta utiliza un shell centrado y fluido, con grid por vista, sin imponer grid-template-areas global a todas las páginas. Como referencia, el ancho de escritorio original de 12 columnas y 11 gaps de 25px suma 1175px de área útil. Mantener un ancho útil aproximado de 1175px con márgenes externos de hasta 25px. Permitir ampliación deliberada de una vista si su contenido lo justifica (editor/diagrama), no por un mínimo rígido.

```css
*,
*::before,
*::after {
    box-sizing: border-box;
}

html {
    min-height: 100%;
}

body {
    min-height: 100dvh;
    margin: 0;
}

.site-shell {
    width: min(1175px, calc(100% - 2 * var(--page-gutter)));
    margin-inline: auto;
    display: flex;
    flex-direction: column;
    gap: var(--page-gutter);
}

:root {
    --page-gutter: 25px;
}

@media (max-width: 799px) {
    :root {
        --page-gutter: 20px;
    }
}

@media (max-width: 599px) {
    :root {
        --page-gutter: 15px;
    }
}
```

Usar minmax(0, 1fr) en columnas flexibles, width: 100%, max-width: 100% y min-width: 0 en los contenedores apropiados. Para listas fluidas, usar repeat(auto-fit, minmax(min(100%, 280px), 1fr)) o la dimensión de tarjeta indicada. No ocultar un desbordamiento de todo el documento con overflow-x: hidden: corregir su origen.

Escala de separación original: 5, 10, 15, 20 y 25px. 40px para bloques editoriales con espacio suficiente, no para todas las tarjetas. La mayoría de paneles usan padding 15px y gap 15px; los listados 15–20px entre tarjetas.

### 4.3. Breakpoint rules

- >=1250px: conservar la distribución amplia del home, navegación con texto e icono, proyectos alternados, artículo/curso con espacio de lectura.
- 800–1249px: conservar paneles lado a lado si caben; reducir espacios y columnas. Iconos de navegación pueden ocultarse como en el original si queda texto suficiente.
- 600–799px: tablet compacta; algunos paneles en dos columnas, galerías ajustables, etiquetas de tecnologías compactas.
- <600px: navegación compacta, contenido principal de una sola columna salvo tarjetas pequeñas que quepan sin perder legibilidad. No forzar 4 columnas reales de contenido.
- <=450px: artículos en una sola columna.
- <=900px: figuras editoriales centradas sin floats y con ancho limitado al contenedor.

Definir intervalos sin solapamiento en los límites. Es válido usar los mismos media queries de forma mobile-first (min-width: 600px y min-width: 800px). Los valores intermedios deben funcionar sin scroll horizontal a escala de página.

## 5. Common layout components

### 5.1. Header and navigation

Fuente: `global.css`, `nav.header-navigation`.

- Barra horizontal sticky, separada 25px del borde superior en escritorio; reducir al gutter en móvil.
- Altura visual de 50px en escritorio, adaptable en móvil para texto multilínea.
- Radio 25px/pill; fondo con sombra oscura discreta; estado scrolled con fondo más opaco.
- Enlaces centrados con iconos de aproximadamente 25px y gap de 15px.
- Item activo relleno --main-color, texto/icono de contraste adecuado, aria-current="page".
- Hover tenue en estado inactivo. Mantener indicador de foco claramente visible.
- El CSS anterior cambia el header a rojo mediante nav-sentinel:hover. Eliminar esa regla de depuración; no forma parte de la identidad violeta.
- No conservar anchor widths fijos históricos de 275/200/80px si la cantidad de rutas crece. Usar flex con distribución adaptable; en móvil conservar patrón icono sobre etiqueta compacta o navegación desplegable accesible si no caben todas las opciones.
- No ocultar destinos ni crear navegación exclusivamente mediante hover. Verificar desbordamientos con rutas adicionales (reviews, courses, etc.).

### 5.2. Breadcrumb

- Componente común bajo la navegación; sticky alrededor de 100px cuando exista espacio, sin tapar contenido.
- Contenedor con radio 8px, fondo violeta tenue, items con padding 10px y separador inclinado como en el CSS original.
- En móvil permitir wrap o scroll horizontal localizado en breadcrumb, sin cortar el último elemento.
- El elemento actual se distingue visualmente y con aria-current; enlaces ancestros operativos. Asegurar overflow de títulos extensos.
- No usar z-index global en todos los nav. Crear escala centralizada para header, contenido sticky, controles flotantes y overlays.

### 5.3. Language controller and theme switch

- Selector de idioma flotante inferior derecho; original 100 × 50px con radio 25px.
- Abrir lista por encima del botón, separación aproximada 10px, radio 10px y fondo violeta oscuro. Mantener texto legible al expandir.
- Mostrar únicamente idiomas disponibles para el recurso actual cuando corresponda; identificar idioma seleccionado y nombre nativo. No usar una bandera como única etiqueta.
- Operable con teclado, Escape para cerrar, aria-expanded y retorno de foco. No depender de hover.
- Interruptor claro/oscuro de 64 × 34px, borde violeta 2px, perilla de aproximadamente 25px, ilustraciones sol/luna y desplazamiento 300ms.
- Posicionar controles flotantes con safe-area y reservar espacio inferior para que no cubran enlaces, botones o mensajes de error en móvil.

### 5.4. Footer and subscription

- Footer principal negro, centrado, con copyright y enlaces a redes sociales. Original: altura 250px, separación 20px.
- Sustituir height fija por min-height ajustable y padding suficiente; en móvil agrupar/partir etiquetas. El primer plano debe ser claro también bajo el tema light.
- Botón de notificaciones flotante inferior izquierdo, como .notify, con superficie violeta oscura, contraste visible y texto accesible.
- No duplicar header/footer en vistas. BaseLayout controla estos elementos y reserva el slot SEO.
- La acción de suscripción debe ser funcional y mostrar estado real. No confundir suscripción con registro autenticado.

### 5.5. Surface, button and tag patterns

| Component | Visual rule |
| --- | --- |
| Standard panel / .container | Shadow surface, radius 10px, padding 15px, gap 15px, soft shadow 0 3px 4px |
| Technology/social tag | Transparent, radius 15px, min-height 50px, icon 40px, bold label |
| Compact action | Border 1px transparent, radius 10px, padding 5px, violet border/text on hover |
| Primary submit | Filled secondary violet; hover main violet; radius 8px |
| Secondary action | Transparent or subtle tinted surface with adequate outline |
| Icon control | Original icons 25–40px; touch area target 44px minimum where possible |
| Selected state | Main violet background or distinct outline, plus semantic selected/current indication |

Las tarjetas no interactivas pueden mantener su fondo sin hover; no simular interactividad mediante cursor:pointer. Para las tecnologías que solo informan, usar span/list item en lugar de button sin acción. Si una etiqueta enlaza a una página real, usar anchor. En tablet y móvil se puede ocultar el texto visual de una etiqueta de tecnología como hace el original, siempre que su nombre accesible permanezca y exista una forma de identificarla sin hover.

## 6. Home / About page

Fuente: `about-me.css` y los componentes originales de presentación. La página principal debe conservar su composición modular, con perfil, formación, proyecto destacado, habilidades, presentación, idiomas, vídeos, hobbies y proyectos recientes. Las secciones se alimentan del modelo de vista ya procesado; no mostrar paneles vacíos para datos opcionales que no estén disponibles.

### 6.1. Desktop composition

Original desktop grid areas:

```text
Header       Header       Header
Profile      Featured project
Education    Featured project
Skills       Skills
About        Latest videos
Languages    Latest videos
Hobbies      Recent projects
Footer       Footer
```

Más precisamente, a partir de 1250px la composición anterior deja un margen de una columna a cada lado y distribuye perfil/formación en cuatro columnas y proyecto destacado en seis; presentación/idiomas en seis y vídeos en cuatro; hobbies en cuatro y proyectos en seis. En el rango 800–1249px la distribución es la misma utilizando todo el ancho.

Implementar esta jerarquía con una grid local al HomeView y columnas proporcionales, en lugar de replicar las anchuras fijas. Las zonas pueden variar en altura según el contenido; no rellenar huecos con texto decorativo.

### 6.2. Tablet and mobile

- 600–799px: perfil junto a formación e idiomas; proyecto destacado, habilidades y presentación en filas completas; vídeos y hobbies pueden quedar lado a lado; últimos proyectos en fila completa.
- <600px: preservar el orden móvil histórico: perfil, formación, proyecto destacado, habilidades, idiomas, vídeos, presentación, hobbies, proyectos recientes y footer.
- Asegurar que el orden de lectura y el tab order sean coherentes con el orden visual. No utilizar CSS grid para mover acciones a posiciones que contradigan la secuencia del DOM.

### 6.3. Home components

- Profile: fotografía cuadrada 1:1, object-fit: cover, al ancho del panel; esquinas superiores suaves y nombre/credenciales centrados debajo. No cortar el rostro de forma accidental; conservar los assets anteriores.
- Education / Experience: cada registro en fila con logo de aproximadamente 60px, radio 10px, texto y gap 15px; si el texto es largo permitir varias líneas. No fijar alturas históricas de 200/250px cuando existan más registros.
- Skills: iconos 40 × 40px, etiquetas descriptivas en negrita y superficie transparente; cuadrícula fluida con mínimo de referencia 270px limitado al ancho real. Usar hover solo si existe una acción.
- Featured project: nombre, subtítulo, descripción breve, tecnologías, carrusel 16:10 y enlaces disponibles. No repetir el proyecto destacado como una entrada de contenido independiente.
- About: texto y listas narrativas, con espaciado de contenido normal.
- Languages: etiquetas con código/nombre y nivel de competencia. No confundir los idiomas que domina el autor con la selección de idioma del sitio.
- Latest videos / Hobbies: imágenes o miniaturas 16:9, object-fit: cover, radio 10px. El CSS histórico revela el título mediante overlay negro casi opaco con texto violeta al hover. Mantener ese efecto como complemento, pero el título indispensable debe estar disponible también por texto visible, foco, tacto y tecnologías de asistencia. No mostrar un título exclusivamente mediante CSS content attr(data-title).
- Recent projects: tarjetas compactas con título, captura y descripción, tags al pie. En escritorio conservar imagen izquierda/texto derecha (ancho histórico 200px para imagen); en tablet/móvil convertir a columnas/stack cuando sea necesario. Tratar el overlay de descripción como una ayuda, no como el único lugar donde se muestra.

## 7. Projects

### 7.1. Project listing

Fuentes: `projects.css`, `projectcard.css`.

El listado de proyectos tiene un patrón visual propio, distinto al listado de artículos. Preservar el ritmo de tres tarjetas: primera a ancho completo con imagen/galería al lado del texto; siguientes dos a media anchura, una con texto antes de imágenes y la otra con imágenes antes del texto.

```text
Desktop / >=800px, if sufficient container width:

┌─────────────────────────────────────────────────┐
│      Animated images       │ Title & description │
│                            │ Project actions     │
│                            │ Technology tags     │
└─────────────────────────────────────────────────┘

┌───────────────────────┐  ┌───────────────────────┐
│ Title & description   │  │ Animated images       │
│ Actions / tech tags   │  │ Title & description   │
│ Animated images       │  │ Actions / tech tags   │
└───────────────────────┘  └───────────────────────┘
```

Usar grid local con dos columnas minmax(0, 1fr); primera tarjeta del ciclo ocupa ambas columnas. Si una tarjeta no tiene galería suficiente, mostrar la portada estática en el mismo espacio. La última tarjeta sin pareja debe quedar alineada y sin ancho excesivo; no inventar proyectos para completar filas.

Medidas de referencia originales:
- Gap de listado y tarjeta: 20px.
- Padding de cuerpo y footer de tarjeta: 20px; gap interno 15px.
- Radio 10px.
- Galería amplia: contenedor cuadrado de 460px con imágenes de 300px.
- Galería de media anchura: captura de 400px, franja de altura aproximada 267px.
- Tablet 600–799px: tarjeta horizontal, galería cuadrada aproximadamente 280px, captura 200px.
- Móvil <600px: tarjeta vertical, imagen antes del cuerpo y tecnologías al pie; capturas hasta 280px.

Estas medidas son límites de referencia, no min-width obligatorios. La zona media se adapta a su espacio disponible. No mantener 460px cuando el ancho de tarjeta no permite una columna de texto legible. Colapsar a una sola columna por debajo de 800px o antes si es necesario.

### 7.2. Animated image composition

La animación histórica de projectcard.css utiliza tres capturas 16:9 con bordes 1px violetas, esquinas de 10px, movimientos/rotación escalonados y un ciclo de 8s ease-in-out. Las tarjetas anchas muestran imágenes inclinadas que se desplazan y salen del cuadro; las compactas deslizan capturas horizontalmente.

Conservar ese lenguaje visual si no perjudica lectura y rendimiento:

- Usar imágenes reales de cada proyecto, en su orden editorial.
- Mantener media en un contenedor de tamaño estable y overflow controlado; evitar saltos de layout.
- Usar transforms y opacity en lugar de animar top/left cuando sea práctico.
- No asumir que siempre hay exactamente tres imágenes. Admitir 0, 1, 2 o más; una portada o una imagen se muestra estática. Limitar la animación a un subconjunto razonable, con el resto disponible en detalle.
- Evitar animaciones continuas imposibles de pausar: proporcionar mecanismo accesible para detener movimiento que dura más de 5s; respetar prefers-reduced-motion. No animar múltiples tarjetas fuera del viewport.
- Las capturas no deben bloquear el enlace principal ni robar foco.

### 7.3. Project detail

Fuente: `project.css`, `carousel.css`.

- Columna de detalle centrada; ancho original max(975px, 50vw) debe sustituirse por max-width fluido, sin mínimos que excedan el viewport. Referencia de ancho máximo 975px.
- Mantener h1 con icono/logotipo del sitio si corresponde; título en violeta, subtítulo, fecha y ficha del autor (avatar circular de 100px en escritorio).
- La ficha de autor y fecha se distribuye en fila cuando existe espacio y se apila en móvil. No usar padding horizontal fijo de 50px en móvil.
- Secciones de descripción, galería, objetivos, enlaces, tecnologías y clientes, separadas por 20px.
- Enlaces a web/repositorio solo si el contrato de Project lo permite. No mostrar acciones vacías ni divulgar URLs privadas.
- Tecnologías en tags flex-wrap, gap 10px.
- Clientes: logo con object-fit: contain, fondo contrastante, radio aproximado 25px; tamaño original 200px, adaptable. Mostrar nombre y enlace solo cuando exista. No forzar crop circular de logos cuadrados/rectangulares.
- El CSS histórico incluye comentarios y estrellas dentro de proyectos. Según el contrato funcional actual, no introducir comentarios de usuarios en proyectos: trasladar únicamente el patrón visual útil a artículos, cursos y reseñas.

## 8. Articles and reviews

### 8.1. Article listing

Fuentes: `blogs.css`, `article.css`.

- Tarjetas en grid con gap 20px y superficies compartidas de radio aproximado 8px.
- >=800px: grid auto-fill, ancho de referencia 400px por tarjeta; diseño horizontal con foto cuadrada de hasta 200px a la izquierda y cuerpo a la derecha. Adaptar 200px si compite con el texto.
- 600–799px: tarjetas verticales fluidas, mínimo de referencia 250px.
- 451–599px: dos columnas cuando el ancho físico y la longitud del texto lo permiten; portadas superiores. Si una tarjeta quedaría ilegible, reducir a una columna.
- <=450px: una columna.
- Título visible (referencia 1.5em centrado), descripción y metadatos de fecha/tiempo de lectura como información secundaria. Mantener imágenes cuadradas de listado, centradas con cover.
- Las acciones secundarias con icono pueden ir en una esquina de la tarjeta, siguiendo visualmente el botón histórico. Implementarlas solo cuando sean funcionalmente necesarias.
- La tarjeta puede ser navegable, pero no colocar un anchor absoluto encima de otros botones sin organizar su área de interacción. Usar enlace principal semántico y acciones independientes; los controles no deben quedar cubiertos.

### 8.2. Article detail

Fuentes: `blogpost.css`.

- Encabezado de artículo centrado: h1 violeta principal con línea inferior fina 1px, h2/subtítulo centrado, autor, fecha, duración y otros metadatos secundarios.
- Portada ancha 16:9, object-fit: cover; reservar su proporción para evitar desplazamientos.
- Columna de lectura centrada, ancho máximo de referencia 975px para portada/área general; el texto editorial puede tener una medida más estrecha (aproximadamente 65–80 caracteres por línea en escritura latina) para facilitar lectura.
- Contenido rico con separación de 20px y adecuada jerarquía h2/h3.
- Los bloques de imagen admitían alineación centrada/izquierda/derecha, con texto alrededor en escritorio, margen 20px y anchura de referencia 300px o 25vw. Mantener únicamente si la información de alineación existe en el modelo confirmado; no inventar un campo de Strapi. La composición por defecto es centrada. A <=900px eliminar floats y adaptar al contenedor.
- Pies de figura centrados, cursivos y violetas de contraste suficiente. El texto auxiliar gris original debe utilizar un token semántico.
- No renderizar HTML crudo sin sanitizar; seguir el contrato de RichContent.

### 8.3. Book reviews (new design derived from articles)

No existe un CSS específico de reseñas entre los archivos anteriores. Extender el lenguaje editorial existente, sin crear una estética diferente.

- Listado similar al de artículos, pero portada del libro en proporción original o contenedor vertical con object-fit: contain; no recortar títulos o autores impresos.
- Detalle con portada, nombre del libro, autores, datos bibliográficos disponibles, calificación opcional y texto de reseña.
- Mostrar rating numérico 1–5 junto con indicadores de estrellas discretos, inspirados en la puntuación histórica; no utilizar solo estrellas o color como información.
- Advertencia de spoilers visible antes de la reseña cuando corresponda; control de expansión accesible si se necesita ocultar contenido.
- Utilizar la portada del libro o la imagen SEO disponible del modelo; no inventar imágenes, títulos, reseñas ni calificaciones.

## 9. Courses and learning

Fuentes: `learn.css` (listado), `learn-cover.css` (lección/temario).

### 9.1. Course cards and course detail

- Listado de tarjetas con grid auto-fill, mínimo de referencia 280px, gap 15px, superficies comunes.
- Portada, título, descripción, nivel, precio o indicación de acceso gratuito y enlace principal. No recargar con badgets redundantes.
- Mostrar los precios con el formato de moneda e idioma correspondiente a CourseModel; no inventar descuentos, precios, cupos o disponibilidad.
- La tarjeta adopta el enlace compacto de borde transparente que se revela en violeta al hover.
- Detalle del curso: portada, introducción, objetivos, requisitos y temario ordenado por módulos; usar la misma jerarquía visual de artículos.
- Lecciones gratuitas, de muestra y protegidas deben identificarse mediante etiquetas de estado legibles y no solo color. Si no existe acceso, mostrar la acción correspondiente según el estado real; nunca entregar contenido protegido para luego cubrirlo con CSS.

### 9.2. Lesson layout

El diseño anterior divide la página en contenido principal y sidebar de temario en el lado derecho, con proporción aproximada de 9:3 en escritorio (7:3 en rango medio).
- >=800px: contenido principal fluido + sidebar derecho sticky en top aproximado de 100px; usar grid minmax(0, 1fr) y una columna de sidebar de ancho suficiente. Si el índice es largo, permitir scroll vertical localizado sin quedar bajo el header.
- 600–799px: mantener ambas columnas únicamente si son legibles; de lo contrario, utilizar la disposición compacta.
- <600px: original apila lección, navegación anterior/siguiente y temario. Mantener acceso visible al temario mediante enlace o control plegable si el índice queda por debajo; evitar un sidebar sticky que reduzca el área de lectura.
- Lección actual destacada en violeta y negrita con aria-current. El índice se genera de los módulos/lecciones disponibles por idioma.
- Navegación anterior y siguiente centrada, botones transparentes con hover violeta y radio 5px; gap histórico 100px, reducir y permitir wrap en móvil. No mostrar una acción navegable cuando no existe lección destino.
- No copiar la cuadrícula histórica de cinco celdas en el breakpoint móvil cuando la global contiene cuatro.

### 9.3. RichContent educational blocks

Compartir el renderer entre artículos, proyectos, lecciones y reseñas. Los estilos base de tipografía y spacing son los mismos; las particularidades educativas se agrupan en la feature de cursos.

| Block | Original style and target adaptations |
| --- | --- |
| Image | Figura centrada, ancho de referencia 350px, margen 25px, caption violeta |
| Video | Figura centrada de hasta 80% del ancho, iframe 16:9, radio 10px, sin borde |
| Code | Área centrada de ~80% del ancho, pestaña de lenguaje encima, fondo .container, scroll local |
| Table | Área de hasta ~80%, encabezado con fondo de sombra, celdas padding 10px, caption violeta |
| Definition list | Términos en negrita; texto con line-height 1.5 |
| Quote / callout | Extensión nueva: superficie tenue con borde/acento violeta y espacio interno 15px; diferenciar warning con texto/icono |

Adaptaciones obligatorias:
- Los anchos max(80%, 300px) históricos deben cambiar a width fluido con max-width, y en móvil ocupar hasta el 100% del contenedor.
- El pre histórico tiene height: 500px; usar altura natural más max-height cuando el código sea largo. Mantener scroll horizontal dentro del bloque, no del documento. Fuente monoespaciada, espacios en blanco preservados. Etiqueta de lenguaje legible. Si se ofrece copiar, confirmar copia real y proporcionar foco.
- Tablas dentro de un wrapper con overflow-x: auto; conservar table, thead, th, tbody, caption semánticos. No convertir una tabla en un conjunto de tarjetas si se pierden relaciones entre columnas.
- Vídeos con título accesible, proporción reservada, sin autoplay intrusivo; únicamente orígenes autorizados en el renderer.
- Imágenes no editoriales pueden tener radio moderado; no modificar la proporción de gráficos técnicos.

### 9.4. Learning graph

El CSS anterior contempla .graph-container: nodos circulares 60px con borde 2px, fondo #D8CFCF, flechas #F3E3F3 de 2px y tooltip oscuro con texto rosado, radio 10px. Hover escala nodo a 1.1.

Conservar esta estética solo si se mantiene la funcionalidad del diagrama con los datos de curso. Para móvil no copiar width: 600px, scale: .5 y márgenes negativos; utilizar SVG adaptable con viewBox o contenedor de scroll/zoom controlado, etiquetas legibles y una representación textual alternativa del orden de aprendizaje. El tooltip debe mostrarse también por foco/tacto. Las flechas y nodos no deben implicar dependencias entre lecciones que no estén definidas.

### 9.5. TryYourself, exercises and assessments (new)

No se han facilitado CSS anteriores de un editor interactivo o examen. Derivar su diseño de los bloques de código, paneles existentes y formularios.

- TryYourself: panel con encabezado de ejemplo, archivos/pestañas de lenguaje, editor y vista previa. Dos áreas lado a lado si hay espacio; en móvil se apilan. Paneles con radio 10px, superficies acordes al tema y controles violeta para Run/Reset cuando sean operativos.
- Editor con fuente monoespaciada y altura adaptable; área de resultado bien delimitada. Mantener foco y feedback de ejecución, carga, éxito y error.
- Ejercicios: instrucciones claras, entrada/editor, pistas colapsables y acciones. No mostrar soluciones privadas ni simulaciones de evaluación como si fueran reales.
- Examen: una pregunta claramente identificada, opciones semánticas con radio o checkbox según el tipo, progreso y botón de envío, estado real de tiempo cuando aplique. No basar la corrección de respuestas en estilos o atributos CSS.
- No introducir nuevas dependencias de editor/runner, pago o evaluación sin que exista el contrato funcional. Si la funcionalidad aún no está disponible, no mostrar un control que aparenta funcionar.

## 10. Carousel

Fuente: `carousel.css`. El carrusel es un componente común React reutilizable tanto en HomeView como ProjectView.

| Property | Original |
| --- | --- |
| Frame | Full width, 16:10 aspect ratio, radius 10px, overflow hidden |
| Images | Full width, 16:10, object-fit: contain, black background |
| Previous/next | Circular 40px controls; 20px from sides, vertically centered |
| Controls color | Translucent violet background, purple icons, white hover |
| Selector | Pill background, gap 10px, padding 10px, radius 20px |
| Dot | 20px circle, 2px purple border, active purple fill |
| Slide transition | 500ms ease-in-out |

Mantener la captura íntegra con contain (diferente de la portada cover), fondo negro intencional dentro de galería, estabilidad de layout y controls superpuestos. Usar transform translateX para transiciones si es práctico. Sustituir place-self: anchor-center y top: 80% por anclaje convencional al bottom/centro, evitando cubrir imágenes o controles.

- 0 imágenes: no montar el carrusel vacío; mostrar portada si existe.
- 1 imagen: mostrarla sin controles inertes.
- Varias imágenes: navegación anterior/siguiente y selección por índice; labels localizados, estado activo accesible.
- Ocultar slides no activos de tecnologías de asistencia cuando corresponda; no mantener elementos invisibles enfocables.
- Adaptar botones a áreas táctiles de 44px y respetar el espacio disponible. Para muchas imágenes, usar indicadores compactos o scroll localizado sin salir del marco.
- Soportar teclado (flechas cuando el carrusel está enfocado), pausa del autoavance si lo hay, y reduced motion. No producir autoplay no controlable.

## 11. Forms, comments and user interactions

Fuentes: `form.css`, `project.css` (patrón antiguo de comentarios).

### 11.1. Form design

- Panel centrado, borde sólido 2px --second-color, radio 10px, fondo coherente con el tema.
- El CSS histórico usa width: 50vw, inputs width: max(40vw, 200px), padding vertical 3em y gap 3.5em. Conservar la sensación de espacio sin esas proporciones rígidas: usar width: 100%, max-width apropiado (orientativamente 480–600px para formularios simples), padding entre 15 y 40px y gap 20–30px según tamaño y mensajes.
- Inputs sin borde completo, con línea inferior de 2px y label flotante al foco/estado completo. No ocultar label ni depender del hover para leerlo. Usar input + label según el markup real, o una variante de label permanente en textarea/selector.
- Borde/label cambia a violeta al foco; añadir una indicación visible también en focus-visible.
- Submit con fondo --second-color, radio 8px; hover violeta principal, disabled con opacidad/tonos de superficie y semántica disabled.
- El CSS anterior implementa errores mediante pseudo-elementos y texto hardcodeado 'Completado'. Reemplazar por mensajes DOM localizados, asociados con aria-describedby y aria-invalid. Reservar espacio natural para mensajes de varias líneas; no posicionarlos absolutamente debajo del campo.
- Usar texto explicativo mínimo, pertinente; validación, estados de carga, éxito, error y enlace de cancelación cuando corresponda.
- No usar overlay de formulario absoluto de height 100dvh que tape contenido o desaparezca bajo teclado móvil. El formulario debe permitir scroll de página.

### 11.2. Comment UI

Los comentarios anteriores utilizaban tarjetas de radio 10px, ancho 400px, cabecera con avatar y nombre, scroll horizontal, gap 20px y puntuación. El nuevo contrato permite comentarios en artículos, cursos y reseñas, no en proyectos.

- Conservar el estilo de superficie, bordes, avatar circular o icono genérico, nombre público, fecha y texto.
- Para conversaciones e hilos priorizar una lista vertical responsiva, más legible que el carousel histórico de comentarios. Si se usa una franja horizontal para una selección especial, limitar el ancho de tarjeta a min(400px, 100%) y aplicar scroll-snap únicamente ahí.
- No utilizar white-space: nowrap global en comentarios. Permitir envolver texto, URLs largas y respuestas anidadas; limitar la indentación en móvil.
- Usuario anónimo / registrado se distingue con texto discreto, nunca revelar correo o IP. Mostrar feedback de comentario pendiente y límite alcanzado cuando provengan de la API.
- El formulario de comentario reutiliza patrones de campo, labels, acciones y feedback. No renderizar estrellas de puntuación para comentarios si el modelo no las contempla.

### 11.3. Subscription / authentication / error views

Extensiones no presentes como sistemas completos en los CSS de referencia. Reutilizar BaseLayout, colores, paneles y formulario. Para suscripción por correo, un campo claro, preferencias disponibles y acción que refleje el estado de la API. Para autenticación sin contraseña, presentar los pasos de verificación reales cuando existan, sin asumir que están implementados.

Errores 400, 403, 404, 429 y 5xx deben mantener identidad de marca, título claro, explicación útil localizada y acción de retorno/reintento pertinente; no simular éxito. No revelar errores técnicos, secretos o respuestas internas de Strapi al visitante.

## 12. Media, brand assets and icons

- Reutilizar los recursos existentes del portafolio y las rutas de assets verificadas. Migrar gradualmente las imágenes que procedan de Strapi mediante un helper que resuelva URL relativa/absoluta.
- Mantener el logotipo BPP propio y favicon ya existentes. No redibujar ni recolorear el logotipo si no está autorizado.
- Mantener SVG existentes para tecnologías, redes sociales y habilidades. Si provienen de Strapi, renderizarlos como imágenes o mediante un mecanismo seguro; no insertar SVG remoto sin sanitizar en el DOM.
- Evitar la regla histórica img { background-color: black; } global. Reservar fondo negro para galerías o logos que lo requieran, manteniendo transparencias e imágenes claras en otros contextos.
- Asegurar dimensiones intrínsecas o aspect-ratio estable; lazy-load contenido fuera de pantalla y priorizar la imagen principal cuando proceda.
- Usar cover para fotografías/miniaturas y contain para capturas, libros y logotipos que necesitan verse completos.
- Textos alternativos localizados según el modelo o contexto; imágenes decorativas con alt vacío. No duplicar caption y alt innecesariamente.
- Dejar que contenido CMS de título/descripción/caption pueda ocupar el espacio necesario, sin fuentes diminutas ni clipping.

## 13. CSS architecture and naming

Respetar la arquitectura aprobada. Organización objetivo (nombres de archivo orientativos; reutilizar los que ya existan si cumplen el propósito):

```text
src/frontend/common/
├── styles/
│   ├── tokens.css
│   ├── typography.css
│   ├── base.css
│   ├── themes.css
│   ├── components.css
│   └── utilities.css
├── layouts/
│   └── BaseLayout.astro
└── components/
    ├── Header.astro
    ├── Footer.astro
    ├── Breadcrumb.astro
    ├── RichContent.astro
    └── react/
        ├── Carousel.tsx
        └── ThemeSwitch.tsx

src/frontend/features/
├── home/styles/home.css
├── projects/styles/projects.css
├── articles/styles/articles.css
├── courses/styles/courses.css
├── reviews/styles/reviews.css
└── [feature]/styles/
```

- Tokens/base/themes se importan una sola vez en BaseLayout. No crear hojas globales diferentes por página.
- CSS propio de componente en style scoped de Astro o CSS Module cuando sea útil para React; estilos reutilizados dentro de una feature en su carpeta styles.
- Evitar selectores globales `body`, `article`, `main`, `footer`, `h2`, `#main` provenientes de CSS de una sola feature. Encapsularlos con clase raíz de vista o scope.
- Nombres en inglés (kebab-case para clases, custom properties y keyframes). Ejemplos: .project-card, .course-index, .article-detail, .comment-form. Conservar los nombres existentes cuando sea viable y corregir typos durante migraciones coordinadas: previus → previous; puntuation → rating si corresponde.
- Formato CSS: cuatro espacios; punto y coma en cada declaración; una propiedad por línea; agrupar reglas por responsabilidad; comentarios técnicos en inglés.
- No usar IDs para styling reutilizable; reservarlos para anchors, semántica o comportamiento cuando corresponda.
- Evitar !important salvo excepción justificada y documentada. No recurrir a selectores de alta especificidad para resolver conflictos de CSS de otras features.
- Usar estados explícitos con clases o atributos semánticos (aria-current, aria-expanded, aria-selected, disabled), no confiar en estilos o JavaScript aislados.
- El CSS anterior usa anidación nativa. Mantenerla solo si el pipeline y targets reales la soportan; no asumir que existe Sass. Usar CSS plano si se necesita compatibilidad.
- No introducir utilidades duplicadas por feature. Los valores comunes derivan de tokens y componentes existentes.

## 14. Accessibility, interaction and responsive QA

Añadir una capa funcional consistente sin sacrificar la identidad histórica:

```css
:focus-visible {
    outline: 2px solid var(--focus-color, var(--third-color));
    outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
    .project-card .images-container img,
    .carousel-items img {
        animation: none;
        transition: none;
    }
}
```

El ejemplo de reduced-motion exige además ajustar el estado del componente para mostrar una imagen estática válida; desactivar animaciones no debe dejar imágenes fuera del viewport u opacas.

- Mantener la clase visually-hidden equivalente a la implementación histórica para labels y texto accesible; no ocultar contenido relevante con display:none.
- No eliminar outline de inputs/botones sin reemplazo. Los focus rings deben contrastar también con violetas y fondos claros.
- Hover tiene equivalente focus/active cuando comunica datos o acciones. No depender de hover en pantallas táctiles.
- Usar enlaces para navegación y botones para acciones. No anidar botones en anchors. No utilizar div clicable como sustituto sin semántica.
- Áreas táctiles preferentemente de 44 × 44px. Aumentar el área efectiva de dots y controles pequeños sin perder su apariencia.
- La navegación sticky no debe cubrir anchors de sección ni elementos enfocados; reservar scroll-margin-top.
- La animación no debe impedir acceder al contenido estático ni dificultar lectura; detenerla cuando el usuario así lo decide.
- Soportar zoom hasta 200%, textos largos y contenidos ES/EN/ZH. Evitar clipping y desplazamiento horizontal de página.
- Mantener estados de carga, vacío, error y contenido parcial distinguibles. Los mensajes útiles no dependen exclusivamente de color.

## 15. Migration matrix and known issues

| Historical stylesheet | Responsibility to preserve | Required correction or adaptation |
| --- | --- | --- |
| global.css | Brand tokens, Ubuntu, theme, nav, footer, breadcrumb, controls | Fluid layout, scoped typography, remove red debug sentinel, fix light-mode foreground and global span/img overrides |
| about-me.css | Profile dashboard and section order, skills, hobbies, projects, videos | Local responsive grid, accessible overlays, flexible heights |
| lang-buttons.css | Technology colors, icon tags, skills | Centralize variables, remove duplicate React selector, ensure contrast, distinguish labels from actions |
| projectcard.css | Three-card visual rhythm and animated screenshots | Flexible dimensions, handle arbitrary media count, pause/reduced motion |
| projects.css | List layout and breadcrumb | Match grid area count to actual columns, remove conflicting body rules |
| project.css | Editorial project view, gallery, technologies, clients | Replace max(975px,50vw), flexible avatar/clients, remove project comments feature |
| carousel.css | 16:10 frame, arrows and dots | Stable position, keyboard, touch targets, empty/single media support |
| blogs.css | Listing shell and breadcrumb | Reuse common shell, no fixed 12-column global template |
| article.css | Article card arrangement at breakpoints | Contained grid widths, independent action layers and clickable regions |
| blogpost.css | Article typography, centered title, cover and figures | Fluid editorial width; responsive figures; scoped heading styles |
| learn.css | Course grid and learning graph | Fluid nodes/graph, avoid scale-based mobile layout and negative margins |
| learn-cover.css | Lesson content, sticky syllabus, multimedia, code, tables | Remove implicit columns and fixed container mins, local scrolling |
| form.css | Floating labels, violet border, feedback, submit | Responsive panel, accessible messages and focus, no hardcoded locale |

No trasladar errores del CSS anterior solo por consistencia visual. En particular, no copiar width: fit-content en body, min-width derivado de max(975px,50vw), grid-template-areas de tamaño distinto al grid, footer con altura fija si hay más contenido, line-height: 0.6 para todo span, inputs con texto de error en pseudo-elementos, o imágenes con fondo negro indiscriminado.

## 16. Acceptance criteria for Junie

Antes de finalizar una migración de UI:

1. Identificar las hojas CSS originales relacionadas con la feature y comparar el markup anterior con el nuevo.
2. Mantener tokens, tipografía, identidad, orden de secciones y patrones de componente; justificar cualquier desviación significativa.
3. Usar contenido real o fixtures tipadas que incluyan títulos largos, traducciones faltantes, imágenes ausentes, una y varias imágenes, listas vacías y metadatos opcionales.
4. Verificar los dos temas y los idiomas ES, EN y ZH.
5. Revisar al menos los anchos 320, 390, 450, 600, 768, 800, 900, 1024, 1250 y 1440px. Comprobar límites exactos de media query y zoom.
6. Verificar navegación sticky, breadcrumb, controles flotantes, carruseles, formularios y teclado, sin solapamientos ni recortes.
7. Verificar que cards, artículos, lecciones, código, tablas, diagramas y galerías no generan overflow horizontal de página. Los scrolls internos justificados deben ser utilizables.
8. Revisar contraste, focus, estados disabled/current, mensajes de error y reduced motion.
9. Confirmar que los datos de la vista se mantienen procesados por guards/servicios, que CSS no controla seguridad y que no se expone contenido protegido.
10. Ejecutar las comprobaciones, formato y build disponibles; si se dispone de entorno de navegador, comparar capturas reales del diseño original y migrado. Reportar cambios, limitaciones y diferencias pendientes.

**Final instruction:** preserve the original visual identity, improve maintainability and responsive behavior, and implement new features using the same visual language. Do not redesign the site or override established colors and typography without explicit approval. This guide specifies design; the actual implementation and visual testing remain part of the migration in the Astro project.

