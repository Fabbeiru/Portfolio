# Notas de aprendizaje del proyecto

Documento vivo para repasar conceptos y decisiones a medida que el portfolio evoluciona.
Se agrega a mano (o con ayuda de Claude) cuando aparece algo nuevo digno de recordar.

## Índice
- [Conceptos generales](#conceptos-generales)
- [Decisiones de este proyecto](#decisiones-de-este-proyecto)

---

## Conceptos generales

### `data-*` attributes (HTML)
Atributos personalizados que se pueden poner en cualquier elemento HTML (`data-loquesea="valor"`).
Son estándar desde HTML5; el navegador no les da ningún significado propio, son solo un lugar
donde guardar datos de tu aplicación (leíbles desde CSS con `[data-x="y"]` o desde JS con
`el.dataset.x`).

### `prefers-color-scheme` vs. toggle manual con `data-theme`
`prefers-color-scheme: dark` es una media query nativa que detecta si el sistema operativo del
usuario está en modo oscuro. No permite que el usuario la anule manualmente ni que se recuerde
su elección. Por eso los sitios con botón de dark/light mode combinan:
`data-theme` (atributo propio) + JS (togglea el atributo) + `localStorage` (recuerda la elección
entre visitas). Lo nativo detecta preferencia de sistema; lo custom da control manual persistente.

### XSS (Cross-Site Scripting)
Ocurre cuando un atacante logra que su propio JavaScript se ejecute dentro de una página, en el
navegador de otro usuario, con los mismos privilegios que el código legítimo del sitio (puede leer
cookies, robar sesiones, redirigir, etc.). Ejemplo clásico: un formulario de comentarios que
inserta el texto del usuario sin filtrar vía `innerHTML` — si alguien escribe una etiqueta
`<script>`, se ejecuta para todo el que vea ese comentario después.

**Regla práctica:** evitar `innerHTML` con datos que no controles tú al 100% (o incluso como
hábito general), preferir `textContent` o construir el DOM con `createElement`.

### Subresource Integrity (SRI)
Atributo `integrity="sha384-..."` en un `<script>` o `<link>` que apunta a un archivo alojado en
otro dominio. Es un hash del contenido exacto esperado; si el archivo descargado no coincide
(CDN comprometido, ataque man-in-the-middle), el navegador se niega a usarlo.
No aplica a recursos que se auto-actualizan del lado del proveedor (ej. Font Awesome Kit), porque
el hash quedaría desactualizado constantemente. Tampoco hace falta en archivos que tú mismo
empaquetas (bundle propio = mismo origen, sin necesidad de verificar integridad de terceros).

### Content-Security-Policy (CSP)
Lista blanca de orígenes permitidos para cargar scripts, estilos, imágenes, fuentes, etc. Se
declara normalmente como header HTTP; en GitHub Pages (que no permite headers custom) se pone
como `<meta http-equiv="Content-Security-Policy" content="...">` en el `<head>`. Es "defensa en
profundidad": no evita que algo se inyecte, pero limita lo que ese algo puede hacer si el
origen no está en la lista blanca.

### Self-hosting de fuentes vs. cargarlas desde un CDN (Google Fonts, etc.)
Cuando usas `<link href="https://fonts.googleapis.com/...">`, el navegador de cada visitante hace
una petición a servidores de Google para bajar el CSS y después los archivos `.woff2` de la
fuente. "Self-hostear" significa bajar esos archivos una vez y servirlos tú mismo desde tu propio
dominio (`build/fonts/...`), como ya se hizo aquí con los íconos de Font Awesome
(`build/fonts/fa-brands-400.woff2`, `fa-solid-900.woff2` — generados por esbuild a partir del
paquete `@fortawesome/fontawesome-free` en `node_modules`, no puestos a mano).

Ventajas de self-hostear:
- **Privacidad**: sin self-host, el navegador del visitante hace una petición directa a Google
  (o al CDN que sea) cada vez que carga la página — ese tercero puede ver la IP y el user-agent
  de quien visita tu portfolio, aunque no haya cookies de por medio.
- **Rendimiento**: una petición menos a un dominio externo (aunque `preconnect` mitiga bastante
  esto), y no dependes de que ese servidor externo esté arriba o responda rápido.
- **CSP más simple**: con todo self-hosteado, `style-src`/`font-src` pueden ser solo `'self'`, sin
  necesidad de listar `fonts.googleapis.com`/`fonts.gstatic.com` como excepciones.

Cómo se hizo aquí (dic 2026), con el mismo patrón que Font Awesome:
1. Los `.woff2` vienen de los paquetes npm `@fontsource/nunito` y `@fontsource/permanent-marker`
   (las mismas fuentes de Google Fonts, empaquetadas para instalarlas con npm).
2. `src/styles/fonts.css` declara los `@font-face` apuntando a esos archivos en `node_modules`;
   el loader `.woff2` de esbuild los copia a `build/fonts/` al compilar. Solo subset `latin`
   (cubre á, é, ñ...) y solo los pesos que ya se usaban (Nunito 200/400/700).
3. Se quitaron del `<head>` el `<link>` a googleapis.com y los `preconnect`, y el CSP quedó en
   `style-src 'self'` y `font-src 'self'` (sin excepciones de Google ni `'unsafe-inline'`, que
   no hacía falta: asignar `el.style.x` desde JS no es "estilo inline" a ojos del CSP).

### Bundler / build step (esbuild)
Herramienta que toma código fuente organizado en varios archivos (con `import`/`export` reales,
o `@import` en CSS) y genera uno o pocos archivos finales optimizados para servir al navegador.
Permite escribir el código dividido por dominio (legible, mantenible) sin pagar el costo de
muchas peticiones HTTP en producción. No requiere adoptar un framework de UI (React/Vue) — es una
capa de herramientas independiente del framework.

### ES Modules (`import`/`export`) vs. scripts sueltos
Cada archivo declara explícitamente qué expone (`export function algo() {}`) y qué necesita de
otros archivos (`import { algo } from './otro.js'`). Contraste con la forma vieja (varios
`<script>` sueltos compartiendo variables globales): con módulos, las dependencias entre archivos
quedan explícitas y el bundler puede resolverlas y empaquetarlas en orden correcto automáticamente.

---

## Decisiones de este proyecto

### Por qué separamos HTML/CSS/JS en `src/` + build step, y no solo múltiples `<link>`/`<script>`
El JS estaba inline dentro de `index.html` (tedioso de mantener) y el CSS ya estaba en un único
archivo de ~1500 líneas. La opción más simple —varios archivos sueltos con múltiples
`<link>`/`<script>`— funciona, pero cada archivo extra es una petición HTTP adicional sin
optimización. Elegimos introducir un build step con **esbuild** (un único dependency de
desarrollo, sin necesidad de configurar nada complejo) para poder escribir el código dividido por
dominio en `src/` y que se compile a los `build/script.js` / `build/style.css` que realmente
sirve el sitio. Fuente de verdad = `src/`; lo que se publica = `build/` (generado). `assets/`
quedó aparte, reservado solo para imágenes estáticas (logos, capturas de proyectos) que no pasan
por ningún build.

### Por qué no usamos React/Vue/etc.
El pedido era aprender buenas prácticas de organización y tooling, no adoptar un framework de UI.
esbuild + ES modules + CSS con `@import` da la mayoría del beneficio de organización sin la
complejidad de componentes, virtual DOM, JSX, estado reactivo, etc. — innecesario para un sitio
mayormente estático.

### Por qué GitHub Actions se dejó para después
Se decidió primero dejar el código en buen estado (organización, legibilidad, seguridad básica)
y recién después automatizar el build + deploy con un workflow de GitHub Actions. Evita mezclar
"aprender a organizar código" con "aprender CI/CD" en el mismo paso.

### `build/script.js` y `build/style.css` siguen versionados en git
Aunque son archivos *generados* (no se editan a mano), GitHub Pages sirve el repo tal cual está —
no hay build en el servidor. Hasta que no exista el GitHub Action que compile automáticamente en
cada push, estos archivos generados deben seguir commiteados y actualizados manualmente con
`npm run build` antes de cada push, o el sitio publicado queda desactualizado (sigue sirviendo la
versión vieja) o directamente roto (si `build/` nunca se generó, esos archivos no existen y el
sitio carga sin estilos ni JS).

### Tema sin destello: `theme-init.js` en el `<head>`
El script principal va con `defer` (se ejecuta después de pintar), así que si él decidía el tema,
quien usa modo oscuro veía primero la página en claro. `build/theme-init.js` es un script mínimo que
se carga en el `<head>` sin `defer` y pone `data-theme` antes del primer pintado. Va en archivo
aparte y no inline porque el CSP solo permite scripts de `'self'`. Además, la preferencia solo se
guarda en `localStorage` cuando el usuario pulsa el botón: mientras no lo haga, la web sigue al
sistema operativo (también si cambia con la página abierta).

### Imágenes: WebP al doble del tamaño en que se muestran
Las capturas de proyectos se ven a 150px como mucho en la tarjeta y a ~350px en el modal (es la
misma imagen), así que se guardan en WebP a 720px de ancho como máximo: el doble de lo mostrado,
para que se vean nítidas en pantallas de alta densidad ("2x"/Retina), sin agrandar las que ya eran
más pequeñas. Pasaron de ~1,9 MB en PNG a ~180 KB en total sin diferencia visible. Cada `<img>`
lleva `width`/`height` con sus dimensiones reales (el navegador reserva el hueco antes de
descargarla y la página no "salta") y las de proyectos `loading="lazy"` (no se descargan hasta
acercarse a ellas). `myLogo.png` se mantiene en PNG solo para `og:image`, porque algunas redes no
aceptan WebP en la vista previa al compartir. El favicon pasó a ser un `.ico` real de 32 y 48px
(antes era un PNG de 1024px renombrado, 196 KB).

### `assets/` vs. `build/`
Separados a propósito para que la carpeta diga, con solo mirarla, qué se edita a mano y qué no:
`assets/` son imágenes estáticas (logos, capturas de proyectos, preview del README) que subís vos
mismo y nunca cambian por un build; `build/` es *todo* lo que genera esbuild (`script.js`,
`style.css`, `fonts/`) y se sobrescribe por completo cada vez que corre `npm run build`. Antes
convivían en `assets/`, lo cual funcionaba pero no dejaba esa distinción a la vista.
