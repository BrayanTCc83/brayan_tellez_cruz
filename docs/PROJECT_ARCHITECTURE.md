# Arquitectura y convenciones del frontend Astro + React

## 1. Objetivo

Este documento define la estructura de directorios, las
responsabilidades de cada capa y las convenciones de implementación que
deben respetarse al desarrollar y mantener este proyecto.

El objetivo principal de esta arquitectura es mantener el código:

-   **Limpio:** cada archivo debe tener una responsabilidad clara.
-   **Organizado:** los recursos deben ubicarse en directorios
    previsibles.
-   **Modular:** las características deben poder desarrollarse y
    modificarse de forma independiente.
-   **Reutilizable:** la lógica compartida debe estar centralizada y no
    duplicarse.
-   **Fácil de navegar:** cualquier desarrollador debe poder localizar
    rápidamente una vista, servicio, validación o componente.
-   **Mantenible:** las correcciones y ampliaciones deben tener un
    impacto acotado y predecible.

El proyecto utiliza Astro y React. Astro será responsable de las rutas,
el renderizado y la integración con la API; React se utilizará
únicamente en los componentes que necesiten interactividad en el
navegador.

La API del proyecto será implementada mediante endpoints de Astro y
actuará como intermediaria entre el frontend y Strapi. Strapi es un
servicio externo: este proyecto contempla su consumo, no la
implementación de su backend.

**Estas convenciones son obligatorias para cualquier código nuevo o
modificado.** Antes de crear archivos o cambiar la organización
existente, se debe revisar el proyecto y reutilizar las soluciones que
ya cumplan estas responsabilidades.

------------------------------------------------------------------------

## 2. Estructura general

La estructura objetivo de `src` es:

``` text
src/
├── common/
│   ├── models/
│   └── validations/
│
├── config/
│
├── types/
│
├── backend/
│   ├── common/
│   │   ├── utils/
│   │   └── middlewares/
│   │
│   └── features/
│       └── [feature]/
│           ├── controllers/
│           ├── services/
│           ├── queries/
│           ├── models/
│           └── validations/
│
├── frontend/
│   ├── common/
│   │   ├── components/
│   │   │   └── react/
│   │   ├── styles/
│   │   ├── layouts/
│   │   └── guards/
│   │
│   ├── errors/
│   │
│   └── features/
│       └── [feature]/
│           ├── views/
│           ├── components/
│           │   └── react/
│           ├── models/
│           ├── styles/
│           └── seo/
│
└── pages/
    ├── api/
    │   └── [lang]/
    └── [lang]/
```

Además, en la raíz de `src` se encuentra:

``` text
middleware.ts
```

Los nombres entre corchetes, como `[feature]` y `[lang]`, representan
`[feature]` es un marcador ilustrativo; `[lang]` sí es un directorio literal de ruta dinámica de Astro.

------------------------------------------------------------------------

## 3. Recursos compartidos: `src/common`

Contiene recursos independientes de una característica concreta y que
pueden ser utilizados tanto por el frontend como por la API de Astro.

### 3.1. `src/common/models`

Contendrá los modelos compartidos entre el frontend y la API de Astro
que se conecta con Strapi.

Aquí se definirán los modelos correspondientes a los Content Types de
Strapi y otros contratos de datos que deban ser conocidos por ambas
capas.

Reglas:

-   Los modelos compartidos deben declararse una sola vez.
-   El frontend y el backend deben importar estos modelos en lugar de
    mantener definiciones duplicadas.
-   Los modelos deben representar el contrato de datos real de Strapi.
-   No deben colocarse aquí modelos exclusivos de una característica del
    frontend o de la API.
-   Los modelos específicos de una característica deben permanecer en el
    directorio `models` de dicha característica.
-   Cuando sea necesario distinguir entre una respuesta de la API de
    Strapi y un modelo normalizado para la aplicación, ambos contratos
    deben quedar identificados explícitamente.

Los contratos concretos de Strapi se documentarán exclusivamente en [STRAPI_MODELS.md](./STRAPI_MODELS.md). Consultar ese documento antes de implementar consultas o modelos.

### 3.2. `src/common/validations`

Contendrá validaciones reutilizables de atributos y parámetros comunes,
implementadas mediante **Zod**.

Su finalidad es evitar que cada característica vuelva a definir
validaciones equivalentes.

Se deben exponer esquemas pequeños y reutilizables que puedan combinarse
en validaciones más específicas.

Ejemplo de validaciones comunes para parámetros de paginación y
búsqueda:

-   `page`: número entero mayor o igual a 1.
-   `pageSize`: número entero mayor o igual a 1.
-   `search`: cadena de entre 1 y 50 caracteres cuando se proporcione.
    Debe admitir caracteres alfanuméricos, letras acentuadas y
    caracteres propios del español, como `ñ`. No debe admitir comillas,
    arrobas ni otros caracteres que no formen parte del conjunto
    permitido.

Para `search`, se debe definir una expresión regular con una lista
permitida de caracteres, en lugar de intentar bloquear únicamente
algunos caracteres peligrosos.

Las validaciones deben considerar que los parámetros de una URL llegan
normalmente como cadenas. Cuando corresponda, Zod debe convertirlos de
manera controlada antes de validarlos.

Ejemplo conceptual:

``` typescript
import { z } from "zod";

export const pageSchema = z.coerce
    .number()
    .int()
    .min(1);

export const pageSizeSchema = z.coerce
    .number()
    .int()
    .min(1);

export const searchSchema = z
    .string()
    .min(1)
    .max(50)
    .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ]+$/);
```

Se admiten espacios ordinarios para búsquedas de varias palabras; no se admite puntuación. Normalizar a NFC y ampliar el conjunto de letras solo si el contrato lo requiere.

Reglas:

-   Las validaciones comunes deben exportarse para poder reutilizarlas.
-   Las validaciones compuestas de una característica deben ubicarse en
    `src/backend/features/[feature]/validations`.
-   No se deben duplicar esquemas comunes dentro de cada característica.
-   Los esquemas deben producir errores que puedan interpretarse de
    forma consistente por la capa de controladores y middlewares.

------------------------------------------------------------------------

## 4. Configuración: `src/config`

Contendrá las configuraciones de la aplicación construidas a partir de
las variables de entorno.

Las configuraciones deben agruparse según su contexto y responsabilidad.
Por ejemplo:

-   Configuración de Strapi.
-   Configuración del frontend.
-   Configuración de webhooks.
-   Otras configuraciones generales que se incorporen posteriormente.

Reglas:

-   El resto de la aplicación debe importar configuraciones desde este
    directorio, en lugar de acceder repetidamente a `import.meta.env` o
    a variables de entorno.
-   Las variables deben validarse al construir la configuración.
-   Los secretos deben permanecer exclusivamente en el entorno del
    servidor.
-   Nunca se deben exponer tokens privados mediante variables `PUBLIC_`.
-   Las configuraciones del navegador y del servidor deben mantenerse
    separadas.
-   No se deben utilizar valores sensibles como valores por defecto.
-   Los nombres de las variables deben documentarse en `.env.example`,
    sin incluir secretos reales.

Ejemplo conceptual:

``` text
src/config/
├── strapi.ts
├── frontend.ts
└── webhooks.ts
```

La estructura definitiva puede ampliarse conforme aparezcan nuevas
necesidades.

------------------------------------------------------------------------

## 5. Tipos globales: `src/types`

Contendrá declaraciones TypeScript, principalmente archivos `.d.ts`,
necesarias para que TypeScript interprete correctamente:

-   Las variables de entorno.
-   Las configuraciones generales.
-   Las extensiones de tipos de Astro.
-   Otros contratos globales que realmente necesiten declaración global.

Reglas:

-   No utilizar este directorio como almacén general de interfaces.
-   Los modelos de dominio compartidos deben permanecer en
    `src/common/models`.
-   Los tipos exclusivos de una característica deben permanecer en su
    característica.
-   Las declaraciones globales deben limitarse a los casos en los que
    TypeScript necesite conocerlas globalmente.

------------------------------------------------------------------------

## 6. Backend de Astro: `src/backend`

Contendrá exclusivamente los recursos que implementan la lógica de la
API de Astro.

La API será responsable de validar las solicitudes, ejecutar las reglas
de negocio, comunicarse con Strapi y devolver respuestas controladas al
frontend.

No debe contener componentes visuales ni lógica de presentación.

### 6.1. `src/backend/common`

Contendrá recursos compartidos entre las diferentes características de
la API.

#### 6.1.1. `src/backend/common/utils`

Contendrá funciones y utilidades reutilizables por distintas
características del backend.

Ejemplos:

-   Transformación de respuestas.
-   Construcción de respuestas HTTP.
-   Funciones auxiliares para la comunicación con Strapi.
-   Conversión o normalización de datos.
-   Utilidades que no pertenezcan exclusivamente a una característica.

No se deben colocar aquí funciones que solamente utilice una
característica.

#### 6.1.2. `src/backend/common/middlewares`

Contendrá los middlewares que podrán utilizar los controladores de la
API.

Se contemplan, inicialmente, los siguientes:

**A. Middleware de autenticación y control de uso**

La aplicación permitirá dos modalidades de participación en comentarios:

1.  Comentarios anónimos, sujetos a un límite máximo de comentarios por
    dirección IP.
2.  Comentarios realizados por usuarios que decidan registrarse mediante
    su correo electrónico para recibir actualizaciones y participar en
    los comentarios.

Este middleware deberá determinar el contexto de la solicitud y aplicar
las restricciones correspondientes:

-   Identificar si la solicitud corresponde a un usuario autenticado o a
    un visitante anónimo.
-   Aplicar el límite de uso correspondiente a visitantes anónimos.
-   Identificar al usuario registrado cuando exista una sesión válida.
-   Evitar que una identidad proporcionada libremente por el cliente se
    considere autenticada.
-   Proporcionar al controlador o servicio el contexto de autorización
    necesario.

Los límites deberán aplicarse en el servidor. No se debe confiar
exclusivamente en datos enviados por el navegador.

La identificación por IP debe considerar la configuración de proxy y
cabeceras confiables del entorno de despliegue. No se deben aceptar
cabeceras de IP arbitrarias como prueba de identidad.

**B. Middleware de manejo de errores**

Será responsable de centralizar el tratamiento de errores producidos
durante la ejecución de los controladores y sus dependencias.

Debe permitir:

-   Identificar errores conocidos de la aplicación.
-   Transformar errores de validación en respuestas HTTP adecuadas.
-   Manejar errores de Strapi.
-   Evitar exponer información interna o sensible.
-   Registrar los errores inesperados.
-   Devolver una estructura de respuesta consistente.

El manejo de errores debe evitar que cada controlador implemente bloques
`try/catch` repetitivos.

**C. Middleware de validación**

Será responsable de ejecutar los esquemas Zod correspondientes a los
parámetros `query`, `body` y, cuando sea necesario, `params` de cada
endpoint.

Debe:

-   Recibir o conocer el esquema que corresponde a la solicitud.
-   Validar los datos antes de ejecutar el servicio.
-   Permitir la conversión controlada de valores.
-   Detener la ejecución cuando la validación falle.
-   Proporcionar datos validados y tipados al controlador.
-   Lanzar el error de validación correspondiente para que lo gestione
    el mecanismo centralizado de errores.

Las validaciones comunes se importarán desde `src/common/validations`;
las validaciones específicas, desde la característica correspondiente.

### 6.2. `src/backend/features`

Contendrá las características funcionales de la API.

Cada característica debe tener su propio directorio y mantener separadas
las responsabilidades de control, negocio, consultas y validación.

Estructura:

``` text
src/backend/features/
└── [feature]/
    ├── controllers/
    ├── services/
    ├── queries/
    ├── models/
    └── validations/
```

#### `controllers/`

Contendrá los controladores que gestionan las solicitudes de los
endpoints de Astro.

Responsabilidades:

-   Recibir la solicitud y la respuesta.
-   Obtener los parámetros necesarios.
-   Ejecutar los validadores y middlewares correspondientes mediante la
    abstracción definida para los controladores.
-   Invocar los servicios.
-   Construir y devolver la respuesta HTTP.

Los controladores no deben contener consultas directas a Strapi ni
implementar reglas de negocio complejas.

#### `services/`

Contendrá los servicios que implementan las operaciones y reglas de
negocio de cada característica.

Responsabilidades:

-   Recibir datos previamente validados.
-   Coordinar las operaciones necesarias.
-   Invocar las consultas correspondientes.
-   Transformar o normalizar resultados cuando sea responsabilidad de la
    característica.
-   Propagar errores conocidos o inesperados hacia el mecanismo
    centralizado de errores.

Los servicios no deben depender de componentes visuales ni de objetos
propios del navegador.

#### `queries/`

Contendrá las consultas a Strapi que utilizarán los servicios de la
característica.

Responsabilidades:

-   Definir los parámetros de las consultas.
-   Especificar `fields`, `populate`, `filters`, `sort` y `pagination`
    cuando corresponda.
-   Ejecutar las solicitudes mediante el cliente centralizado de Strapi.
-   Mantener las consultas separadas de las reglas de negocio.

No se deben realizar consultas directas a Strapi desde controladores o
componentes del frontend.

#### `models/`

Contendrá los modelos exclusivos de la característica del backend.

Los modelos compartidos entre frontend y backend deben permanecer en
`src/common/models`.

#### `validations/`

Contendrá las validaciones compuestas y específicas de la
característica.

Estas validaciones deben reutilizar los esquemas comunes de
`src/common/validations`.

Se ejecutarán antes de invocar el servicio correspondiente.

------------------------------------------------------------------------

## 7. Frontend: `src/frontend`

Contendrá los recursos utilizados para construir la interfaz del sitio.

Debe mantenerse separado del backend y no debe implementar consultas
directas a Strapi.

El frontend consumirá los endpoints de la API de Astro, que será
responsable de comunicarse con Strapi.

### 7.1. `src/frontend/common`

Contendrá recursos reutilizables entre distintas características del
frontend.

#### 7.1.1. `components/`

Componentes de uso frecuente en diferentes secciones del sitio.

Deben ser componentes verdaderamente compartidos y no elementos que
pertenezcan exclusivamente a una característica.

##### `components/react/`

`src/frontend/common/components/react` contiene componentes React compartidos entre características. Los componentes interactivos exclusivos de una característica permanecen en su propio `components/react/`. `src/common` sigue reservado a contratos y validaciones independientes de la interfaz.

#### 7.1.2. `styles/`

Estilos compartidos del frontend, como:

-   Variables CSS.
-   Tipografías.
-   Estilos globales.
-   Reglas de normalización.
-   Clases reutilizables.
-   Otros estilos transversales.

Los estilos específicos de una característica deben permanecer dentro de
ella.

#### 7.1.3. `layouts/`

Contendrá los componentes que representan estructuras fijas de
organización del contenido.

Por ejemplo, un `BaseLayout` puede incluir:

-   Header con barra de navegación superior.
-   Un espacio principal para el contenido mediante un `slot`.
-   Footer.
-   Un slot específico para componentes SEO, cuando corresponda.

Los layouts deben concentrar la estructura compartida y no implementar
la lógica particular de una vista.

#### 7.1.4. `guards/`

Contendrá componentes o mecanismos de protección del frontend que
ejecuten verificaciones antes de mostrar una vista o continuar con su
renderizado.

Su comportamiento será conceptualmente similar al de los middlewares del
backend, pero adaptado al ciclo de renderizado de Astro.

Responsabilidades:

-   Ejecutar comprobaciones previas.
-   Verificar parámetros o condiciones necesarias para una vista.
-   Determinar si la vista puede continuar.
-   Comunicar el resultado de la comprobación.
-   Permitir que se muestre el componente de error correspondiente
    cuando una condición no se cumpla.

Los guards deben validar el idioma solicitado, recuperar contenido a través de la API de Astro y comprobar que el resultado existe, pertenece al idioma solicitado y satisface el modelo de vista. Para un recurso individual ausente en ese idioma, devolver un error de contenido no disponible (normalmente 404). Para listados, excluir elementos de otros idiomas y distinguir un listado legítimamente vacío de un error de API. No realizar fallback silencioso a otro idioma. Si una respuesta contiene elementos de otro idioma, tratarlo como incumplimiento del contrato y no mostrarlos; corregir el filtro en el backend para mantener la paginación consistente.

Los guards no deben sustituir las validaciones de seguridad del backend.
Cualquier regla de autorización o seguridad debe verificarse también en
el servidor.

#### 7.2. `src/frontend/errors`

Contendrá los componentes visuales que representan los errores que
pueden producirse durante la preparación o renderización de una vista.

Los guards podrán determinar qué error corresponde mostrar.

Ejemplos:

-   Recurso no encontrado.
-   Parámetros inválidos.
-   Acceso no autorizado.
-   Error al recuperar información.
-   Error inesperado.

Los componentes de error deben mantener una presentación coherente con
el diseño del sitio.

### 7.3. `src/frontend/features`

Contendrá las características funcionales del frontend.

Cada característica debe organizar sus vistas, componentes, modelos,
estilos y configuración SEO de manera independiente.

Estructura:

``` text
src/frontend/features/
└── [feature]/
    ├── views/
    ├── components/
    │   └── react/
    ├── models/
    ├── styles/
    └── seo/
```

#### `views/`

Contendrá las vistas correspondientes a las páginas o secciones de una
característica.

Una vista debe concentrarse en presentar la información y coordinar sus
componentes.

No debe contener consultas directas a Strapi ni implementar lógica de
negocio del backend.

#### `components/`

Contendrá los componentes Astro reutilizables dentro de la
característica.

Si un componente solamente tiene utilidad dentro de una característica,
debe permanecer aquí y no trasladarse a los componentes comunes.

##### `components/react/`

Contendrá los componentes que necesiten React para funcionar.

Se utilizarán para funcionalidades que requieran interactividad del lado
del cliente.

No se debe utilizar React cuando un componente Astro pueda resolver el
mismo requerimiento sin hidratación.

#### `models/`

Contendrá los modelos específicos que deben cumplir las vistas Astro y
los componentes de la característica.

Los modelos compartidos entre características o capas deben ubicarse en
`src/common/models`.

#### `styles/`

Contendrá los estilos reutilizables dentro de las vistas y componentes
de la característica.

No se deben trasladar estilos exclusivos de una característica al
directorio global.

#### `seo/`

Contendrá los componentes y recursos de configuración SEO ajustados a
las vistas y componentes de la característica.

Su finalidad será generar o proporcionar los metadatos correspondientes,
por ejemplo:

-   Título.
-   Descripción.
-   URL canónica.
-   Open Graph.
-   Twitter Cards.
-   Imagen de previsualización.
-   Metadatos estructurados cuando correspondan.

Los componentes SEO deben recibir información tipada y adaptarse al
contenido de cada vista.

------------------------------------------------------------------------

## 8. Páginas y endpoints de Astro: `src/pages`

Este directorio será el punto de entrada de las rutas de Astro.

Debe contener archivos pequeños cuya responsabilidad principal sea
conectar una URL con la vista o controlador correspondiente.

### 8.1. Páginas del frontend

Las páginas disponibles para los visitantes estarán organizadas por
idioma cuando corresponda. Los segmentos fijos de todas las rutas públicas y API deben estar en inglés, independientemente de `[lang]`: `/es/home`, `/en/home`, `/es/projects`. Los slugs dinámicos de contenido respetan el contrato del CMS. Astro utiliza `src/pages/[lang]/`, no `src/lang/pages/[lang]/`, salvo configuración explícita de un directorio fuente diferente.

Ejemplo:

``` text
src/pages/
└── [lang]/
    └── home.astro
```

Las páginas no deben concentrar toda la implementación de una
característica. Deben importar la vista correspondiente, recuperar los
parámetros necesarios y componer los guards y layouts.

Ejemplo de organización:

```astro
---
import HomeView from "@/frontend/features/home/views/HomeView.astro";
import BaseLayout from "@/frontend/common/layouts/BaseLayout.astro";
import HomeSeo from "@/frontend/features/home/seo/HomeSeo.astro";
import ContentError from "@/frontend/errors/ContentError.astro";
import { prepareHomeContent } from "@/frontend/features/home/guards";

const result = await prepareHomeContent(Astro);

if (!result.ok) {
    Astro.response.status = result.status;
}
---

{result.ok ? (
    <BaseLayout>
        <HomeSeo slot="seo" content={result.data} />
        <HomeView content={result.data} />
    </BaseLayout>
) : (
    <ContentError error={result.error} />
)}
```

El ejemplo es ilustrativo: `prepareHomeContent` compone los guards comunes, valida el idioma y los parámetros, consulta la API de Astro y prepara el modelo de vista. Su implementación específica puede ubicarse en `src/frontend/features/home/guards.ts`. Los guards reutilizables permanecen en `src/frontend/common/guards`. El resultado es una unión discriminada de éxito con datos procesados o error con estado HTTP. No se debe confiar en un componente envolvente con slots para transmitir datos a sus hijos o garantizar que estos no se evalúen antes de la validación. La vista y el SEO reciben contenido procesado, no parámetros crudos.

Reglas:

-   Las páginas deben ser fáciles de leer.
-   La lógica de presentación debe delegarse a las vistas.
-   La lógica compartida debe delegarse a componentes comunes.
-   Los parámetros deben validarse antes de utilizarlos.
-   Los componentes SEO deben corresponder a la página o característica.
-   Migrar los segmentos fijos existentes al inglés; conservar enlaces antiguos mediante redirecciones cuando corresponda y actualizar canonical, sitemap y navegación.

### 8.2. Endpoints: `src/pages/api`

Contendrá los endpoints de la API implementados mediante las API Routes
de Astro.

Los archivos de esta carpeta deben actuar como adaptadores entre las
solicitudes HTTP y los controladores del backend.

Ejemplo:

``` text
src/pages/api/
└── [lang]/
    └── projects.ts
```

El archivo del endpoint debe limitarse a importar el controlador y
conectarlo con la configuración necesaria.

Ejemplo conceptual:

``` typescript
// Imports.
import type { APIRoute } from "astro";

import { getAllProjectsController } from "@/backend/features/projects/controllers";

// Export the HTTP method.
export const GET: APIRoute = (context) =>
    getAllProjectsController(context);
```

La firma definitiva debe adaptarse a la implementación real de
`mainController` y al contrato de Astro. No se deben inventar tipos ni
firmas para hacer coincidir el ejemplo.

Reglas:

-   Los endpoints no deben contener reglas de negocio.
-   No deben ejecutar consultas directamente a Strapi.
-   Deben delegar el procesamiento a los controladores.
-   Deben mantener una estructura pequeña y predecible.
-   Deben exponer únicamente los métodos HTTP necesarios.

------------------------------------------------------------------------

### 8.3. Origen de los parámetros

`params` es un término genérico, no una única propiedad de Astro. Distinguir siempre:

- `routeParams`: `Astro.params` en páginas o `context.params` en endpoints.
- `queryParams`: `Astro.url.searchParams` o `new URL(request.url).searchParams`.
- `body`: `await request.json()` o `await request.formData()` según `Content-Type`; leer el cuerpo una sola vez.

Validar cada origen con su esquema Zod y combinar únicamente los valores ya validados. No permitir que un parámetro de query o body sobrescriba el idioma validado de la ruta. Los endpoints Astro reciben un `APIContext` y devuelven `Response`, no un par Express `req, res`.

## 9. Middleware global: `middleware.ts`

El archivo `middleware.ts`, ubicado en la raíz de `src`, contendrá la
configuración global del middleware de Astro.

Entre sus responsabilidades estará limitar el acceso directo a los
endpoints de la API que deban consumirse exclusivamente desde las
páginas del propio sitio.

La implementación debe considerar que:

-   Las solicitudes deben validarse en el servidor.
-   No se debe confiar exclusivamente en la cabecera `Referer` u
    `Origin`, ya que pueden faltar o falsificarse.
-   Las comprobaciones de origen deben utilizar una lista explícita de
    orígenes permitidos cuando correspondan.
-   Los endpoints deben validar sus propios datos y aplicar sus propias
    reglas de autorización.
-   Las operaciones sensibles deben protegerse frente a solicitudes CSRF
    cuando se utilicen credenciales basadas en cookies.
-   Las rutas públicas que necesiten ser consumidas desde otros
    contextos deben declararse explícitamente.

**Importante:** una solicitud procedente del propio frontend no
constituye por sí sola una identidad autenticada. Las restricciones de
acceso, los límites por IP y la autenticación de usuarios deben
aplicarse en el servidor mediante los mecanismos correspondientes.

------------------------------------------------------------------------

## 10. Flujo de ejecución del frontend

El flujo esperado para una página será:

1.  Astro recibe la solicitud de la página.
2.  La página recupera los parámetros de la URL.
3.  Se ejecutan los guards: validan idioma y parámetros, consultan la API de Astro, verifican disponibilidad y transforman los datos al modelo de vista.
4.  Si una comprobación falla, se presenta el componente de error
    apropiado.
5.  Si las comprobaciones tienen éxito, se renderiza el layout.
6.  El layout presenta los metadatos SEO y el contenido de la vista.
7.  La vista y el SEO reciben exclusivamente el contenido ya validado y procesado; no vuelven a consultar el CMS ni reciben parámetros crudos como sustituto del contenido.

La vista no debe conocer los detalles internos de Strapi ni realizar
consultas directas al CMS.

Cuando necesite información dinámica, deberá consumir la capa
correspondiente del frontend o el endpoint de Astro definido para esa
operación.

------------------------------------------------------------------------

## 11. Flujo de ejecución del backend

El flujo esperado para un endpoint será:

1.  Astro recibe la solicitud HTTP.
2.  El endpoint de `src/pages/api` delega la ejecución al controlador
    correspondiente.
3.  `mainController` establece el contexto de ejecución y centraliza el
    tratamiento de errores.
4.  El controlador recupera los parámetros necesarios.
5.  Se ejecutan los validadores de `query`, `body` o `params`.
6.  Se ejecutan los middlewares de autenticación, límites y otras
    condiciones necesarias.
7.  El controlador invoca el servicio correspondiente.
8.  El servicio ejecuta la consulta de Strapi mediante el módulo de
    `queries`.
9.  La consulta devuelve los datos o propaga el error correspondiente.
10. El servicio devuelve el resultado al controlador.
11. El controlador construye la respuesta HTTP.
12. `mainController` garantiza que los errores no controlados se
    transformen en respuestas consistentes.

### 11.1. Ejemplo de controlador

Ubicación ilustrativa:

``` text
src/backend/features/projects/controllers/getAllProjects.ts
```

Ejemplo conceptual:

``` typescript
export const getAllProjectsController = mainController(
    async (context) => {
        const { request } = context;
        // Read request parameters.
        const routeParams = context.params;
        const queryParams = new URL(request.url).searchParams;

        // Validate input.
        const validatedParams = await validateProjectQuery({ routeParams, queryParams });

        // Run the required middlewares.
        await authenticateOrApplyLimit(context);

        // Call the service.
        const result = await projectService.getAll(validatedParams);

        // Return the response.
        return jsonResponse(result, 200);
    }
);
```

Este ejemplo representa las responsabilidades esperadas, no una firma
definitiva. La API real de `mainController`, los controladores y los
middlewares debe diseñarse de forma compatible con Astro.

### 11.2. Responsabilidad de `mainController`

`mainController` será una abstracción común encargada de centralizar el
ciclo de ejecución y el tratamiento de errores de los controladores.

Debe:

-   Recibir o envolver la función del controlador.
-   Ejecutar el flujo de procesamiento definido.
-   Capturar errores síncronos y asíncronos.
-   Convertir errores conocidos en respuestas HTTP apropiadas.
-   Evitar que se filtren detalles internos.
-   Devolver una respuesta consistente.

Los controladores no deben repetir bloques de manejo de errores que ya
sean responsabilidad de `mainController`.

### 11.3. Responsabilidad de los servicios y las queries

El servicio invocará la query correspondiente y devolverá el resultado
al controlador.

La query será responsable de comunicarse con Strapi utilizando el
cliente centralizado.

Si Strapi devuelve un error, la query deberá propagarlo o transformarlo
a un error de aplicación conocido. El servicio no debe ocultar errores
inesperados ni devolver resultados ficticios.

------------------------------------------------------------------------

### 11.4. Idioma como relación de Strapi

Cada contenido tiene una relación de idioma definida por el contrato de Strapi. El idioma de la ruta debe validarse y propagarse desde el controlador hasta el servicio y la query. La query debe combinar el filtro de idioma con los filtros normales mediante `$and`, evitando que el consumidor pueda sobrescribirlo. Esto aplica a recursos individuales y listados; filtrar antes de paginar. No usar el parámetro nativo `locale` de Strapi como sustituto de la relación personalizada. El nombre real de la relación y su campo identificador se obtienen de `STRAPI_MODELS.md`.

### 11.5. Constructor común de queries REST

Ubicación: `src/backend/common/utils/buildStrapiQuery.ts`. El método recibe un objeto de configuración y devuelve un objeto JSON compatible con los parámetros REST de Strapi 5. `ordering` se transforma a `sort`. La serialización HTTP es un paso separado mediante `qs`, que conserva filtros y populate anidados.

```typescript
import qs from "qs";

type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];

interface JsonObject {
    [key: string]: JsonValue;
}

export interface StrapiQueryOptions {
    fields?: string[];
    pagination?: { page: number; pageSize: number };
    filters?: JsonObject;
    ordering?: string[];
    populate?: "*" | string[] | JsonObject;
}

export function buildStrapiQuery({
    fields,
    pagination,
    filters,
    ordering,
    populate,
}: StrapiQueryOptions): JsonObject {
    return {
        ...(fields !== undefined ? { fields } : {}),
        ...(pagination !== undefined ? { pagination: { ...pagination } } : {}),
        ...(filters !== undefined ? { filters } : {}),
        ...(ordering !== undefined ? { sort: ordering } : {}),
        ...(populate !== undefined ? { populate } : {}),
    };
}

export function buildLanguageFilters(
    language: string,
    relationField: string,
    identifierField: string,
    filters?: JsonObject,
): JsonObject {
    const languageFilter = {
        [relationField]: {
            [identifierField]: { $eq: language },
        },
    };

    return {
        $and: filters ? [filters, languageFilter] : [languageFilter],
    };
}

export function serializeStrapiQuery(query: JsonObject): string {
    return qs.stringify(query, { encodeValuesOnly: true });
}
```

Ejemplo de uso dentro de una query (los nombres de campos son ilustrativos, no un contrato confirmado):

```typescript
const query = buildStrapiQuery({
    fields: ["title", "documentId"],
    pagination: { page: 1, pageSize: 10 },
    filters: buildLanguageFilters("es", "language", "code", {
        title: { $containsi: "Astro" },
    }),
    ordering: ["title:asc"],
    populate: ["cover", "language"],
});

const endpoint = `projects?${serializeStrapiQuery(query)}`;
```

El cliente HTTP centralizado añade la URL base y `/api/`. Validar y limitar los campos, filtros y populate permitidos en cada característica; no aceptar consultas arbitrarias del navegador. Los nombres de relación e identificador deben proceder de configuración interna verificada, nunca del usuario. Instalar `qs` y `@types/qs` si no están disponibles. El ejemplo define una interfaz de referencia; debe comprobarse contra los contratos reales antes de integrarse.

## 12. Convenciones generales de implementación

Además de la estructura anterior, todo el código debe cumplir las
siguientes reglas:

### Organización

-   Cada archivo debe tener una responsabilidad clara.
-   No crear archivos genéricos que acumulen funcionalidades sin
    relación.
-   No duplicar funciones, modelos o validaciones.
-   Mantener cerca de cada característica los recursos que solamente le
    pertenecen.
-   Compartir recursos únicamente cuando exista una necesidad real de
    reutilización.
-   Evitar dependencias circulares entre módulos.

### Idioma del código

Todos los identificadores, nombres de archivos, comentarios de código, mensajes de logs, errores técnicos y segmentos fijos de rutas deben estar en inglés. Los textos visibles al visitante deben localizarse según el idioma solicitado. No registrar tokens, correos ni cuerpos sensibles en logs.

### TypeScript

-   Mantener el tipado estricto.
-   Evitar `any`.
-   Utilizar `unknown` cuando el tipo no esté determinado.
-   Definir explícitamente los contratos entre capas.
-   No duplicar modelos compartidos.
-   No realizar conversiones de tipo sin justificación.

### Formato

-   Utilizar cuatro espacios de indentación.
-   Utilizar punto y coma.
-   Utilizar comillas dobles.
-   Mantener finales de línea LF.
-   Respetar la configuración de Prettier del proyecto.
-   Mantener nombres descriptivos.
-   Evitar funciones excesivamente extensas.
-   Preferir funciones pequeñas con responsabilidades concretas.

### Astro y React

-   Utilizar Astro para páginas, layouts y componentes principalmente
    estáticos.
-   Utilizar React únicamente cuando exista una necesidad real de
    interactividad en el cliente.
-   Evitar hidratación innecesaria.
-   No trasladar lógica del backend al navegador.
-   Mantener las vistas independientes de la fuente de datos.

### Cambios y mantenimiento

Antes de modificar código:

1.  Inspeccionar los archivos relacionados.
2.  Identificar las responsabilidades actuales.
3.  Buscar implementaciones reutilizables.
4.  Comprobar las dependencias y los contratos existentes.

Después de modificar código:

1.  Verificar imports y tipos.
2.  Ejecutar las validaciones de formato disponibles.
3.  Ejecutar las comprobaciones de TypeScript.
4.  Ejecutar el build cuando sea posible.
5.  Informar los archivos modificados y las decisiones tomadas.

No reorganizar ni reescribir archivos ajenos a la tarea sin una
justificación concreta.

------------------------------------------------------------------------

## 13. Contratos externos

La definición de Content Types, atributos, relaciones, identificadores de idioma y modelos TypeScript se mantiene en [STRAPI_MODELS.md](./STRAPI_MODELS.md). Este documento define únicamente la arquitectura. Si el contrato aún no está disponible, solicitarlo y no inventar campos ni relaciones.

## 14. Instrucción final para el agente

Esta arquitectura tiene como propósito mantener el proyecto limpio,
organizado, modular y fácil de navegar para facilitar futuras
revisiones, correcciones y ampliaciones.

Por lo tanto:

1.  Debes respetar esta estructura al crear o modificar archivos.
2.  No debes cambiar las responsabilidades asignadas a los directorios
    sin justificarlo.
3.  No debes duplicar recursos compartidos.
4.  No debes colocar lógica de negocio en las páginas ni en los
    componentes visuales.
5.  No debes colocar consultas a Strapi fuera de la capa de queries del
    backend.
6.  No debes inventar modelos ni contratos de API.
7.  Debes revisar el código existente antes de proponer o realizar
    cambios.
8.  Si una necesidad no encaja en esta arquitectura, debes explicar el
    motivo y proponer una solución antes de modificar su estructura.

La prioridad es la claridad, consistencia y mantenibilidad del código,
no reducir artificialmente el número de archivos ni concentrar
responsabilidades en módulos demasiado grandes.
