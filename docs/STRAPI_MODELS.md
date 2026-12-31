# STRAPI_MODELS — Personal website

## 1. Scope and mandatory instructions for the coding agent

Este documento define el contrato objetivo de datos para la migración del sitio personal de Brayan Téllez Cruz a Astro + React con Strapi 5 como CMS externo. Complementa [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md); la arquitectura y las convenciones de código se mantienen en ese documento, excepto cuando este contrato actualiza explícitamente las convenciones de nombres y ubicación de modelos.

**Estado:** propuesta de modelos aprobada como base de implementación del frontend. Strapi todavía no existe; los UID, campos, cardinalidades y endpoints de este documento son el contrato previsto, no una API desplegada ni verificada.

- Implementar únicamente la aplicación Astro. No instalar, crear ni modificar Strapi, sus esquemas, base de datos, plugins ni infraestructura.
- Los contratos públicos compartidos pertenecen directamente a `src/common/models/NameModel.ts`, sin subcarpetas por dominio. Los modelos sensibles y contratos internos de Strapi pertenecen a `src/backend/features/[feature]/models`.
- Todas las interfaces, identificadores, rutas fijas, comentarios de código, logs y errores técnicos deben estar en inglés. Indentación de cuatro espacios, comillas dobles, punto y coma, TypeScript estricto.
- Los nombres de archivos de código propios usan UpperCamelCase (PascalCase), según el ejemplo `NameModel.ts`; todos los archivos de modelos usan el sufijo `Model.ts`. Aplicar el mismo criterio a componentes, vistas, servicios, controladores, validadores, utilidades y estilos (por ejemplo, `ProjectView.astro`, `ProjectCard.tsx`, `ProjectService.ts`, `ProjectStyles.css`). Conservar el lower camelCase de atributos, funciones y variables, y los nombres de directorios existentes. Los archivos y segmentos cuyo nombre determina una ruta o es exigido por Astro, Node o sus herramientas (por ejemplo, `index.astro`, `[slug].astro`, `middleware.ts`, `astro.config.mjs`, `package.json`) mantienen su nombre obligatorio; las URLs públicas no cambian.
- No inventar endpoints, campos adicionales o mecanismos de autenticación que no estén definidos aquí. Si falta una decisión, documentar el bloqueo.
- Usar los modelos como contratos de destino; validar las respuestas reales en tiempo de ejecución. Una aserción TypeScript no valida JSON.
- Mantener temporalmente los contenidos anteriores o fixtures tipados para desarrollar sin Strapi. Los mocks deben ser explícitos, separados de producción; nunca sustituir un error real por objetos vacíos o datos ficticios.
- Las vistas reciben modelos ya preparados por servicios y guards, nunca parámetros crudos ni un conjunto de traducciones para seleccionar.
- Conservar el diseño, funcionalidades y SEO existentes. No exponer secretos ni datos privados a React, HTML, logs o respuestas públicas.

## 2. Internationalization strategy

El campo de idioma será una relación personalizada con `Language`, no el campo nativo `locale` de Strapi i18n. Separar los datos invariantes de cada entidad y los textos localizados en colecciones de traducciones independientes.

| Entity | Translation | Invariant data |
| --- | --- | --- |
| Project | ProjectTranslation | slug, images, cover, clients, technologies, URLs, dates, requireLegalAdvice |
| Article | ArticleTranslation | slug, cover, visibility, featured |
| Course | CourseTranslation | slug, cover, access, price, currency, technologies |
| CourseModule | CourseModuleTranslation | slug, order, course |
| Lesson | LessonTranslation | slug, order, module, preview access |
| Review | ReviewTranslation | slug, book, rating, reading date |
| Profile | ProfileTranslation | name, photo, social links, featured project |

Reglas de relación:

- Cada traducción pertenece a exactamente una entidad principal y exactamente un idioma; relación padre 1:N traducciones; idioma 1:N traducciones.
- Debe existir como máximo una traducción por par (entidad, idioma). Esta restricción compuesta debe verificarse en el CMS cuando se implemente; el cliente no debe elegir arbitrariamente entre duplicados.
- Una entidad principal tiene un `documentId` estable y un slug invariante. Una traducción tiene su propio `documentId`. No confundirlos.
- Los slugs de cursos, proyectos, artículos y reseñas son únicos dentro de su tipo. Los slugs de módulos son únicos dentro del curso; los de lecciones deben ser únicos dentro de todo el curso, porque la URL pública identifica la lección por curso y slug.
- Idiomas iniciales: `es`, `en`, `zh`. La configuración de Astro debe disponer además de traducciones estáticas de interfaz. `Language.isEnabled` determina disponibilidad; no admitir un idioma que no esté habilitado en ambos sistemas.
- No aplicar fallback silencioso. Si falta una traducción publicada, la página de detalle responde 404; un listado vacío válido responde 200 con datos vacíos. Un fallo de red o contrato no equivale a vacío.
- Filtrar por idioma antes de paginar; poblar solo la traducción correspondiente; comprobar integridad y disponibilidad después de recibirla.
- Filtrar también módulos y lecciones disponibles en el idioma solicitado; generar el índice y navegación a partir de dichas lecciones. Si una lección no tiene traducción publicada, no generar su enlace.
- Auxiliares invariantes como tecnologías, clientes, autores y ediciones de libros no se filtran por el idioma de la interfaz. `Book.language` identifica el idioma de la edición; `Comment.language` identifica el idioma de la conversación.
- Los SEO canonical, alternate/hreflang y sitemap solo deben anunciar versiones realmente publicadas. No generar el producto cartesiano de todos los slugs por todos los idiomas.

## 3. File structure

Crear los archivos necesarios de forma incremental. Cada interfaz mostrada en las siguientes secciones debe residir en el archivo indicado, con imports explícitos mediante `import type` cuando corresponda. Los bloques contienen las definiciones de referencia; añadir imports en la implementación, no duplicar modelos. Los encabezados que solo indican un nombre de archivo `*Model.ts` se refieren a archivos directamente en `src/common/models/`; los que indican una ruta completa conservan esa ubicación, especialmente los modelos privados del backend y los específicos del frontend. Los imports y sus rutas deben coincidir exactamente con la capitalización de los archivos.

```text
src/common/models/
├── StrapiModel.ts
├── StrapiResponseModel.ts
├── StrapiErrorModel.ts
├── StrapiQueryModel.ts
├── PaginationModel.ts
├── LanguageModel.ts
├── MediaModel.ts
├── SeoModel.ts
├── RichContentModel.ts
├── TranslationModel.ts
├── ProjectModel.ts
├── ProjectTranslationModel.ts
├── TechnologyModel.ts
├── ClientModel.ts
├── ArticleModel.ts
├── ArticleTranslationModel.ts
├── CourseModel.ts
├── CourseTranslationModel.ts
├── CourseModuleModel.ts
├── LessonModel.ts
├── LessonTranslationModel.ts
├── TryYourselfModel.ts
├── ExerciseModel.ts
├── ExamModel.ts
├── QuestionModel.ts
├── CourseIndexModel.ts
├── ReviewModel.ts
├── ReviewTranslationModel.ts
├── BookModel.ts
├── BookAuthorModel.ts
├── CommentModel.ts
├── UserModel.ts
├── SubscriberModel.ts
├── NotificationPreferencesModel.ts
├── ProfileModel.ts
├── ProfileTranslationModel.ts
├── EducationModel.ts
├── ExperienceModel.ts
├── SkillModel.ts
├── HobbyModel.ts
└── YoutubeVideoModel.ts

src/backend/features/
├── comments/models/CommentRecordModel.ts
├── comments/models/CommentRateLimitModel.ts
├── users/models/UserRecordModel.ts
├── subscriptions/models/SubscriberRecordModel.ts
├── courses/models/EnrollmentModel.ts
├── courses/models/AssessmentModel.ts
└── youtube/models/YoutubeVideoRecordModel.ts
```

Los modelos compartidos de contenido de pago son contratos de tipo, no autorización para enviar datos al navegador. Las proyecciones de listado y detalle deben especificar explícitamente lo que se devuelve. No serializar un registro privado completo con `...record`.

## 4. Strapi REST contract

### 4.1. Base types

Strapi 5 utiliza atributos aplanados dentro de `data` y `documentId` para identificar documentos. No crear un modelo v4 con `attributes`. Las relaciones, media, componentes y Dynamic Zones requieren populate explícito. Referencia: [REST API](https://docs.strapi.io/cms/api/rest), [Populate & Select](https://docs.strapi.io/cms/api/rest/populate-select).

**StrapiModel.ts**

```typescript
export interface StrapiModel {
    id: number;
    documentId: string;
    createdAt: string;
    updatedAt: string;
    publishedAt?: string | null;
}

export interface ComponentModel {
    id: number;
}
```

`publishedAt` solo aplica a tipos con Draft & Publish. Los componentes no tienen `documentId` propio. Los tipos de plugins (Users & Permissions, Upload) no deben extender este modelo sin corroborar su respuesta.

**PaginationModel.ts**

```typescript
export interface PaginationParams {
    page: number;
    pageSize: number;
}

export interface PaginationModel extends PaginationParams {
    pageCount: number;
    total: number;
}
```

**StrapiErrorModel.ts**

```typescript
export interface StrapiErrorModel {
    status: number;
    name: string;
    message: string;
    details: unknown;
}
```

**StrapiResponseModel.ts**

```typescript
export interface StrapiResponse<T, M = Record<string, unknown>> {
    data: T;
    meta: M;
}

export type StrapiCollectionResponse<T> = StrapiResponse<
    T[],
    { pagination: PaginationModel }
>;

export type StrapiSingleResponse<T> = StrapiResponse<T | null>;

export interface StrapiErrorResponse {
    data: null;
    error: StrapiErrorModel;
}
```

`StrapiCollectionResponse` corresponde a consultas con paginación por página y conteo habilitado. Otras proyecciones o endpoints pueden devolver metadata diferente; comprobar el contrato de cada endpoint. `response.ok` se verifica antes de procesar `data`; si existe error estructurado, mapearlo a las clases HTTP definidas en el proyecto. Los errores de transporte o payload inválido no deben convertirse en una colección vacía.

**StrapiQueryModel.ts**

```typescript
export type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | JsonObject;

export interface JsonObject {
    [key: string]: JsonValue;
}

export interface StrapiQueryOptions {
    fields?: string[];
    pagination?: PaginationParams;
    filters?: JsonObject;
    ordering?: string[];
    populate?: "*" | string[] | JsonObject;
}
```

El constructor común definido en el documento de arquitectura convierte `ordering` en `sort` y serializa mediante `qs`. No crear un segundo cliente o constructor de queries. Las interfaces siguientes describen recursos completos una vez poblados y validados; una respuesta REST parcial no se tipa automáticamente como modelo completo. Un campo no solicitado se omite y una relación solicitada sin valor será `null` o `[]` según cardinalidad. Definir proyecciones por query y validar antes de normalizar.

## 5. Shared content types

### 5.1. Language

**LanguageModel.ts**

```typescript
export interface LanguageModel extends StrapiModel {
    name: string;
    nativeName: string;
    code: string;
    isEnabled: boolean;
}

export interface LanguageParams {
    lang: string;
}
```

| Field | Strapi type | Rule |
| --- | --- | --- |
| name | Short text | Required |
| nativeName | Short text | Required |
| code | Short text | Required, unique; BCP 47 code |
| isEnabled | Boolean | Required, default true |

Collection: `languages`. Initial records: Spanish / Español / es; English / English / en; Chinese / 中文 / zh.

### 5.2. Media

**MediaModel.ts**

```typescript
export interface MediaFormatModel {
    url: string;
    width: number;
    height: number;
    size: number;
    mime: string;
    ext: string;
}

export interface MediaModel {
    id: number;
    documentId?: string;
    name: string;
    alternativeText: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    url: string;
    mime: string;
    ext: string;
    size: number;
    formats?: Record<string, MediaFormatModel> | null;
}
```

Corresponde al plugin Upload. Resolver las URL relativas contra la base de Strapi mediante el helper centralizado; no asumir que todos los archivos disponen de dimensiones o variantes. No emplear un endpoint de subida desde la UI pública. Alt y caption localizados pueden vivir en el bloque o traducción sin duplicar el archivo.

### 5.3. SEO and translation base

**SeoModel.ts**

```typescript
export interface SeoModel extends ComponentModel {
    title: string | null;
    description: string | null;
    keywords: string[];
    image: MediaModel | null;
}
```

Componente `shared.seo`: campos opcionales, keywords JSON array (default []), imagen media simple. Astro genera valores derivados cuando falta SEO específico; canonical y hreflang no se almacenan como URLs constantes.

**TranslationModel.ts**

```typescript
export interface TranslationModel extends StrapiModel {
    language: LanguageModel;
}

export interface LocalizedIdentity {
    documentId: string;
    translationDocumentId: string;
    language: LanguageModel;
    translationPublishedAt: string;
}
```

Cada entidad padre y su traducción conservan timestamps independientes. Para el DTO de detalle, `documentId` es el del padre.

## 6. RichContent

Los proyectos, artículos, reseñas y lecciones reutilizan una Dynamic Zone con componentes conocidos. No usar HTML sin sanitizar. Migrar los antiguos `fragments`, `sections`, `content_under` y `extra` a bloques ordenados, conservando enlaces, estilos de texto, imágenes, vídeos, código y tablas.

**RichContentModel.ts**

```typescript
export interface ContentBlock extends ComponentModel {
    __component: string;
}

export type TextMark =
    | "bold"
    | "italic"
    | "underline"
    | "strikethrough"
    | "code";

export type InlineNode =
    | { type: "text"; text: string; marks: TextMark[] }
    | { type: "link"; url: string; children: { text: string; marks: TextMark[] }[] };

export interface HeadingBlock extends ContentBlock {
    __component: "content.heading";
    level: 2 | 3 | 4 | 5 | 6;
    text: string;
}

export interface ParagraphBlock extends ContentBlock {
    __component: "content.paragraph";
    content: InlineNode[];
}

export interface ImageBlock extends ContentBlock {
    __component: "content.image";
    image: MediaModel;
    alt: string | null;
    caption: string | null;
}

export interface VideoBlock extends ContentBlock {
    __component: "content.video";
    url: string;
    caption: string | null;
}

export interface CodeBlock extends ContentBlock {
    __component: "content.code";
    language: string;
    code: string;
    filename: string | null;
}

export interface TableBlock extends ContentBlock {
    __component: "content.table";
    headers: string[];
    rows: string[][];
    caption: string | null;
}

export interface ListBlock extends ContentBlock {
    __component: "content.list";
    ordered: boolean;
    items: InlineNode[][];
}

export interface QuoteBlock extends ContentBlock {
    __component: "content.quote";
    content: InlineNode[];
    attribution: string | null;
}

export interface CalloutBlock extends ContentBlock {
    __component: "content.callout";
    variant: "info" | "warning" | "tip";
    title: string | null;
    content: InlineNode[];
}

export type RichContentBlock =
    | HeadingBlock
    | ParagraphBlock
    | ImageBlock
    | VideoBlock
    | CodeBlock
    | TableBlock
    | ListBlock
    | QuoteBlock
    | CalloutBlock
    | TryYourselfModel;

export type RichContent = RichContentBlock[];
```

| Component UID | Attributes and Strapi types |
| --- | --- |
| content.heading | level integer 2–6; text short text |
| content.paragraph | content JSON (InlineNode[]) |
| content.image | image media single required; alt, caption nullable text |
| content.video | url text; caption nullable text |
| content.code | language short text; code long text; filename nullable text |
| content.table | headers, rows JSON; caption nullable text |
| content.list | ordered boolean default false; items JSON |
| content.quote | content JSON; attribution nullable text |
| content.callout | variant enumeration; title nullable text; content JSON |
| learning.try-yourself | See section 9 |

All text content is localized by the owning translation. Arrays preserve editorial order. Validate JSON nodes, allowed URL protocols, rectangular table rows, enum values and block discriminator. Unknown block types are contract errors; report a safe error rather than rendering unsafe markup. Render through `src/frontend/common/components/RichContent.astro`; hydrate only interactive blocks. YouTube embed URLs must use an allowlist; arbitrary user code runs in an isolated sandbox with no session credentials.

## 7. Projects

### 7.1. Technology and client

**TechnologyModel.ts, ClientModel.ts**

```typescript
export interface TechnologyModel extends StrapiModel {
    name: string;
    slug: string;
    icon: MediaModel | null;
    color: string | null;
}

export interface ClientModel extends StrapiModel {
    name: string;
    slug: string;
    logo: MediaModel | null;
    website: string | null;
}
```

Collection types: technologies, clients. name required short text; slug required unique UID; icon/logo optional single media; website nullable URL text; color nullable text validated as CSS hex. Project N:M Technology and Project N:M Client. No localized copies of the same technology or client.

### 7.2. Project

**ProjectModel.ts**

```typescript
export interface ProjectModel extends StrapiModel {
    slug: string;
    cover: MediaModel;
    images: MediaModel[];
    technologies: TechnologyModel[];
    clients: ClientModel[];
    repositoryUrl: string | null;
    projectUrl: string | null;
    realizationDate: string | null;
    isPublic: boolean;
    requireLegalAdvice: boolean;
    isFeatured: boolean;
    isVisible: boolean;
    translations: ProjectTranslationModel[];
}

export interface LocalizedProjectModel extends
    Omit<ProjectModel, "translations">,
    LocalizedIdentity {
    title: string;
    subtitle: string | null;
    description: string;
    content: RichContent;
    objectives: string;
    seo: SeoModel | null;
}

export type ProjectSummaryModel = Pick<
    LocalizedProjectModel,
    "documentId" | "slug" | "title" | "subtitle" | "description" |
    "cover" | "technologies" | "realizationDate" | "language" |
    "translationDocumentId" | "translationPublishedAt" | "isFeatured" |
    "requireLegalAdvice"
>;
```

**ProjectTranslationModel.ts**

```typescript
export interface ProjectTranslationModel extends TranslationModel {
    title: string;
    subtitle: string | null;
    description: string;
    content: RichContent;
    objectives: string;
    seo: SeoModel | null;
}
```

| Field | Type / rules |
| --- | --- |
| Project.slug | UID, required unique |
| cover, images | Media: cover required single, images multiple |
| technologies, clients | N:M, arrays |
| repositoryUrl, projectUrl | Nullable URL text |
| realizationDate | Nullable date (YYYY-MM-DD) |
| isPublic | Boolean default false; controls publishing project and repository links, not page visibility |
| requireLegalAdvice | Required boolean; invariant across languages |
| isFeatured, isVisible | Boolean default false |
| translations | 1:N ProjectTranslation, inverse of ProjectTranslation.project |
| ProjectTranslation.project | N:1 Project, required |
| language | N:1 Language, required |
| title, description | Required text (short/long) |
| subtitle | Nullable short text |
| content | Dynamic Zone, required for publication |
| objectives | Localized long text (string), not a JSON array |
| seo | Optional shared.seo |

The inverse parent relation is required in Strapi; it is not included in the nested translation projection to avoid recursive serialization. Never return repositoryUrl or projectUrl publicly when isPublic is false: normalize both to null. The requireLegalAdvice flag is an invariant property of Project and is inherited by LocalizedProjectModel; include it in list and detail projections and validate it as a boolean. Do not infer its value from isPublic or isVisible, or invent legal workflows based on it. Objectives are localized plain text and must be validated as a string, not split into arrays. Project comments appeared in the old UI; the current scope only allows comments on articles, courses and reviews.

Migration mapping: name → title; subname/subtitle → subtitle; description[] → description + content; code/urlgit → repositoryUrl; website/projectUrl/urlweb → projectUrl after verifying values; realization → realizationDate; images endpoint → media relation; legacy objectives[] → objectives (join the former items with newline separators, preserving their order and text); clients → related Client. Inspect existing data before inferring dates or meaning of fields.

## 8. Articles

**ArticleModel.ts, ArticleTranslationModel.ts**

```typescript
export interface ArticleModel extends StrapiModel {
    slug: string;
    cover: MediaModel | null;
    isVisible: boolean;
    isFeatured: boolean;
    translations: ArticleTranslationModel[];
}

export interface ArticleTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    readingTime: number;
    seo: SeoModel | null;
}

export interface LocalizedArticleModel extends
    Omit<ArticleModel, "translations">,
    LocalizedIdentity {
    title: string;
    description: string;
    content: RichContent;
    readingTime: number;
    seo: SeoModel | null;
}

export type ArticleSummaryModel = Pick<
    LocalizedArticleModel,
    "documentId" | "slug" | "title" | "description" | "cover" |
    "readingTime" | "language" | "translationDocumentId" |
    "translationPublishedAt"
>;
```

Article: slug required unique UID; cover optional single media; isVisible/isFeatured boolean default false; translations 1:N. ArticleTranslation: article N:1 required; language N:1 required; title required short text; description required long text; content Dynamic Zone; readingTime integer minutes >= 1 (per translation); seo optional component. Reading time can be derived when migrating and maintained per translation. The author is the site's owner; reuse Profile for author presentation rather than duplicate it on every article. If multiple authors become a requirement, revisit the contract.

Migration: blog ID → invariant slug; subtitle → description; poster and alt → media; fragments → RichContent; duration → readingTime; creation_date/update_date → preserve editorial dates separately if required (Strapi timestamps should not be overwritten blindly). Old slug redirects: `/[lang]/blogs/[id]` → `/[lang]/articles/[slug]`.

## 9. Courses and learning

Hierarchy: Course 1:N CourseModule 1:N Lesson. Each entity has independent translations. LessonTranslation owns its exercises and exams; a TryYourself block can occur at any point within its rich content.

### 9.1. Course

**CourseModel.ts, CourseTranslationModel.ts**

```typescript
export type CourseAccess = "free" | "paid";
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CurrencyType = "MXN" | "USD" | "EUR";

export interface CourseModel extends StrapiModel {
    slug: string;
    cover: MediaModel;
    technologies: TechnologyModel[];
    access: CourseAccess;
    level: CourseLevel;
    price: number | null;
    currency: CurrencyType;
    repositoryUrl: string | null;
    isVisible: boolean;
    isFeatured: boolean;
    modules: CourseModuleModel[];
    translations: CourseTranslationModel[];
}

export interface CourseTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    objectives: string[];
    requirements: string[];
    seo: SeoModel | null;
}

export interface LocalizedCourseModel extends
    Omit<CourseModel, "translations" | "modules">,
    LocalizedIdentity {
    title: string;
    description: string;
    content: RichContent;
    objectives: string[];
    requirements: string[];
    seo: SeoModel | null;
    index: CourseModuleIndexModel[];
}

export type CourseSummaryModel = Pick<
    LocalizedCourseModel,
    "documentId" | "slug" | "title" | "description" | "cover" |
    "technologies" | "access" | "level" | "price" | "currency" |
    "language" | "translationDocumentId" | "translationPublishedAt"
>;
```

| Field | Strapi type / rule |
| --- | --- |
| slug | UID required unique |
| cover | Required single media |
| technologies | N:M Technology |
| access | Enumeration, default free |
| level | Enumeration, default beginner |
| price | Decimal nullable; positive for paid courses |
| currency | Short text nullable; ISO 4217 uppercase code for paid courses |
| repositoryUrl | Nullable URL text |
| isVisible, isFeatured | Boolean default false |
| modules | 1:N CourseModule |
| translations | 1:N CourseTranslation |
| CourseTranslation.course | Required N:1 Course |
| language | Required N:1 Language |
| title, description | Required short/long text |
| content | Dynamic Zone |
| objectives, requirements | JSON string arrays, default [] |
| seo | Optional shared.seo |

El cliente debe normalizar y validar el decimal si Strapi lo devuelve como texto. El precio es invariante entre traducciones; el formateo de moneda corresponde al frontend. Para cursos gratuitos price y currency son null. No usar aritmética de punto flotante para cobros: el futuro servicio de pago utilizará cantidades en unidades menores validadas por el servidor.

### 9.2. Modules and lessons

**CourseModuleModel.ts**

```typescript
export interface CourseModuleModel extends StrapiModel {
    slug: string;
    order: number;
    lessons: LessonModel[];
    translations: CourseModuleTranslationModel[];
}

export interface CourseModuleTranslationModel extends TranslationModel {
    title: string;
    description: string | null;
}
```

CourseModule: required slug, integer order >= 1, course N:1 required, lessons 1:N, translations 1:N. CourseModuleTranslation: module N:1 required, language N:1 required, title required short text, description nullable long text.

**LessonModel.ts, LessonTranslationModel.ts**

```typescript
export interface LessonModel extends StrapiModel {
    slug: string;
    order: number;
    isVisible: boolean;
    isPreview: boolean;
    translations: LessonTranslationModel[];
}

export interface LessonTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    duration: number;
    exercises: ExerciseModel[];
    exams: ExamModel[];
    seo: SeoModel | null;
}
```

Lesson: slug UID or validated short text required; order integer >= 1; isVisible/isPreview boolean default false; module N:1 required; translations 1:N. LessonTranslation: lesson N:1 required; language N:1 required; title/description required; content Dynamic Zone; duration integer minutes >= 0; exercises/exams 1:N; seo optional component. Sort modules and lessons by order ascending, with documentId as stable tie-breaker. Enforce unique order within each parent on CMS writes.

### 9.3. Course index

**CourseIndexModel.ts** — DTO computed by Astro; not a Strapi collection.

```typescript
export interface LessonIndexModel {
    documentId: string;
    slug: string;
    title: string;
    order: number;
    duration: number;
    isPreview: boolean;
    canAccess: boolean;
}

export interface CourseModuleIndexModel {
    documentId: string;
    slug: string;
    title: string;
    order: number;
    lessons: LessonIndexModel[];
}

export interface LessonNavigationModel {
    previous: LessonIndexModel | null;
    next: LessonIndexModel | null;
}

export interface LessonViewData {
    course: CourseSummaryModel;
    lesson: LessonModel;
    index: CourseModuleIndexModel[];
    navigation: LessonNavigationModel;
}
```

No almacenar índices duplicados. Recuperar únicamente los campos de resumen de los módulos/lecciones disponibles y componer el índice por idioma. `canAccess` lo determina el backend mediante el contexto de sesión, no un valor confiado al cliente. Las respuestas que incluyen acceso personalizado no deben cachearse de manera pública.

Migration: old learn ID → course slug; themes/flow → ordered modules and lessons; resume → description; git → repositoryUrl; keywords → SEO; sections and code, table, video, img entries → RichContent; lesson ID → lesson slug. If the old course lacks modules, migrate to a single initial module without inventing educational content.

### 9.4. TryYourself

**TryYourselfModel.ts**

```typescript
export interface CodeFileModel {
    filename: string;
    language: string;
    content: string;
    isEditable: boolean;
}

export interface TryYourselfModel extends ContentBlock {
    __component: "learning.try-yourself";
    title: string;
    description: string | null;
    runtime: "web" | "javascript" | "python" | "sql";
    files: CodeFileModel[];
    showPreview: boolean;
    allowReset: boolean;
}
```

Component `learning.try-yourself`: title required text; description optional text; runtime enumeration required; files JSON array; showPreview/allowReset default true. Validate filenames, size, language and structure. The initial implementation may support web only; do not claim to execute Python or SQL without an explicitly configured and isolated runtime. Execute user code using a restricted sandbox; never with site cookies, server secrets or access to the parent page. Apply resource and execution limits.

### 9.5. Exercises

**ExerciseModel.ts**

```typescript
export type ExerciseType = "theoretical" | "coding" | "practical";

export interface ExerciseModel extends StrapiModel {
    title: string;
    description: string;
    type: ExerciseType;
    instructions: RichContent;
    initialFiles: CodeFileModel[];
    order: number;
    points: number;
    hints: string[];
}
```

Exercise: lessonTranslation N:1 required; title, description required text; type enum required; instructions Dynamic Zone; initialFiles JSON default []; order integer >=1; points nonnegative integer; hints JSON string[] default []. Los ejercicios pueden ser no evaluables (points 0). Los casos de prueba y soluciones privadas no pertenecen al modelo frontend.

### 9.6. Exams and questions

**ExamModel.ts, QuestionModel.ts**

```typescript
export type QuestionType =
    | "single-choice"
    | "multiple-choice"
    | "true-false"
    | "open-answer"
    | "coding";

export interface QuestionOptionModel {
    optionId: string;
    text: string;
}

export interface QuestionModel extends StrapiModel {
    type: QuestionType;
    question: RichContent;
    options: QuestionOptionModel[];
    points: number;
    order: number;
}

export interface ExamModel extends StrapiModel {
    title: string;
    description: string;
    questions: QuestionModel[];
    passingScore: number;
    duration: number | null;
    maxAttempts: number | null;
    order: number;
}
```

Exam: lessonTranslation N:1 required; title/description text; questions 1:N; passingScore integer percentage 0–100; duration optional positive minutes; maxAttempts optional positive integer; order integer >= 1. Question: exam N:1 required; type enum; question Dynamic Zone; options JSON array with stable IDs; points positive integer; order integer >=1.

Multiple/single-choice require at least two options; true-false exactly two; open-answer and coding generally have no options. Never rely on array positions as option identifiers. Do not return correct answers, solutions or hidden tests to the browser.

### 9.7. Private assessment records

**src/backend/features/courses/models/AssessmentModel.ts**

```typescript
export interface PrivateQuestionRecord extends QuestionModel {
    correctOptionIds: string[];
    referenceAnswer: string | null;
    gradingRubric: string | null;
}

export interface PrivateExerciseRecord extends ExerciseModel {
    solutionFiles: CodeFileModel[];
    hiddenTests: unknown[];
}
```

These fields are proposed private CMS fields (JSON/text). The future Strapi API must enforce permissions and support authorized server-side grading; if private fields are excluded by its ordinary REST serializer, define a separately authorized server contract later. Do not enable public read access to answer keys. No grading endpoints, attempts or persistence are assumed operational yet. Open-answer/manual grading rules and coding runtimes remain pending. Do not implement automatic grading or progress tracking without that specification.

### 9.8. Paid course access

**src/backend/features/courses/models/EnrollmentModel.ts**

```typescript
export type EnrollmentStatus = "active" | "expired" | "revoked";

export interface EnrollmentModel extends StrapiModel {
    user: { id: number };
    course: { documentId: string };
    status: EnrollmentStatus;
    enrolledAt: string;
    expiresAt: string | null;
}
```

Enrollment: user N:1 Users & Permissions; course N:1 Course; status enumeration; enrolledAt required datetime; expiresAt nullable datetime. One entitlement per user/course (or a uniquely identifiable active entitlement if a historical model is later needed).

Authorization sequence: confirm course and lesson are public in the requested language; free course or preview → allow; paid lesson → authenticated user plus valid active enrollment and non-expired access. A lesson's isPreview must not override publication or visibility. Avoid fetching protected lesson content before verifying access; verify again at the relevant API endpoint. Use a server-only token and restrict Strapi permissions so clients cannot bypass Astro. Private course media must also use authorized delivery; public Upload URLs alone cannot protect paid assets.

Payment provider, purchase flow, refunds and financial transaction models remain unspecified. Do not create real checkout or grant access based on client claims.

## 10. Book reviews

**BookAuthorModel.ts, BookModel.ts**

```typescript
export interface BookAuthorModel extends StrapiModel {
    name: string;
    slug: string;
    photo: MediaModel | null;
    website: string | null;
}

export interface BookModel extends StrapiModel {
    title: string;
    originalTitle: string | null;
    slug: string;
    authors: BookAuthorModel[];
    cover: MediaModel | null;
    isbn: string | null;
    publisher: string | null;
    publicationYear: number | null;
    pages: number | null;
    language: LanguageModel;
    genres: string[];
}
```

BookAuthor: name required, slug unique required UID, photo optional media, website nullable URL text. Book: title required short text, originalTitle nullable, slug required unique UID, authors N:M (at least one where known), cover optional single media, isbn nullable unique per known edition (validate and normalize), publisher nullable text, publicationYear nullable integer, pages nullable positive integer, language N:1 required (edition language), genres JSON string[] default [].

**ReviewModel.ts, ReviewTranslationModel.ts**

```typescript
export interface ReviewModel extends StrapiModel {
    slug: string;
    book: BookModel;
    rating: number | null;
    readingDate: string | null;
    isVisible: boolean;
    isFeatured: boolean;
    translations: ReviewTranslationModel[];
}

export interface ReviewTranslationModel extends TranslationModel {
    title: string;
    description: string;
    content: RichContent;
    containsSpoilers: boolean;
    seo: SeoModel | null;
}

export interface LocalizedReviewModel extends
    Omit<ReviewModel, "translations">,
    LocalizedIdentity {
    title: string;
    description: string;
    content: RichContent;
    containsSpoilers: boolean;
    seo: SeoModel | null;
}

export type ReviewSummaryModel = Pick<
    LocalizedReviewModel,
    "documentId" | "slug" | "title" | "description" | "book" |
    "rating" | "readingDate" | "containsSpoilers" |
    "language" | "translationDocumentId" | "translationPublishedAt"
>;
```

Review: slug unique required UID; book required N:1 Book; rating nullable integer 1–5; readingDate nullable date; isVisible/isFeatured boolean default false; translations 1:N. ReviewTranslation: review N:1 required; language N:1 required; title/description required text; content Dynamic Zone; containsSpoilers boolean default false; seo optional component. Book cover is reused in review listings, with SEO image override if required.

## 11. Comments and moderation

Only Article, Course and Review allow user comments; projects are excluded from this version. One shared collection, not separate collections per content type.

**CommentModel.ts** — public DTO and input.

```typescript
export type CommentStatus =
    | "pending"
    | "approved"
    | "rejected"
    | "spam";

export type CommentTarget = "article" | "course" | "review";

export interface CommentAuthorModel {
    displayName: string;
    isRegistered: boolean;
}

export interface CommentModel extends StrapiModel {
    content: string;
    author: CommentAuthorModel;
    language: LanguageModel;
    status: "approved";
    targetType: CommentTarget;
    targetDocumentId: string;
    parentDocumentId: string | null;
}

export interface CreateCommentInput {
    content: string;
    anonymousName?: string;
    parentDocumentId?: string;
}

export interface CreateCommentResult {
    documentId: string;
    status: "pending";
}
```

Use route params for target type/documentId and language. The backend derives author, status and identity. Never accept a user ID, moderation status, email or IP provided by the browser as proof of identity. Public responses contain approved comments only; the creator receives a minimal acknowledgement of pending moderation.

**src/backend/features/comments/models/CommentRecordModel.ts**

```typescript
export interface CommentRecord extends StrapiModel {
    content: string;
    language: LanguageModel;
    status: CommentStatus;
    anonymousName: string | null;
    user: { id: number } | null;
    article: { documentId: string } | null;
    course: { documentId: string } | null;
    review: { documentId: string } | null;
    parent: { documentId: string } | null;
}
```

| Field | Strapi type / rule |
| --- | --- |
| content | Required long text, plain text |
| language | Required N:1 Language |
| status | Enum default pending |
| anonymousName | Nullable text, optional display alias |
| user | Nullable N:1 Users & Permissions user |
| article/course/review | Nullable N:1 relations; exactly one required across the three |
| parent | Nullable self-reference N:1; same target and language |
 
Reply depth and content length should be constrained (initial proposal: 1–2000 characters and display name up to 80; confirm before enforcing). No raw HTML; escape text when rendering. Anonymous alias can default to a localized anonymous label. For a registered writer use the account display name or a generic localized label; never expose the email as display name. Public thread queries must filter approved status, matching target and language, and must never reveal private parent records. Apply moderation and prohibit cycles.

### 11.1. Rate limiting

**src/backend/features/comments/models/CommentRateLimitModel.ts**

```typescript
export interface CommentRateLimitModel {
    identifier: string;
    commentCount: number;
    windowStartedAt: string;
    expiresAt: string;
}
```

Backend-only limiter, not a public Strapi content type. Use a persistent atomic shared store (implementation not selected) for multiple server instances. For anonymous comments derive a keyed identifier from a trusted client IP with a server-side HMAC secret; configure proxy trust correctly and avoid blindly trusting forwarded headers. For authenticated users derive a separate account identifier. Set limits and window through configuration, not hardcoded assumptions. Return 429 when exceeded; prevent concurrent requests from bypassing the count. Expire and minimize identifiers. Do not return them or log raw IPs or sensitive content.

## 12. Users, email subscriptions and authentication

Keep authentication and notification consent separate. Registration needs only an email; no mandatory public username or password in the Astro UI. A subscriber need not create an authenticated account.

**UserModel.ts**

```typescript
export interface UserModel {
    id: number;
    documentId?: string;
    displayName: string | null;
    preferredLanguage: LanguageModel | null;
}
```

**src/backend/features/users/models/UserRecordModel.ts**

```typescript
export interface UserRecord extends UserModel {
    email: string;
    confirmed: boolean;
    blocked: boolean;
}
```

Uses Strapi Users & Permissions plugin identity rather than creating a duplicate User collection. Exact plugin response shape and custom displayName/preferredLanguage fields must be adapted to the implemented backend. Do not assume plugin records expose the same identifiers as ordinary documents. Email is private, normalized and unique. Public comments contain only CommentAuthorModel; authenticated account endpoints may return only the account's own permitted fields.

Passwordless login is a future custom contract: email verification via single-use, expiring magic link or code; no authentication token until verification; rate limits and non-enumerating responses. Sessions server-verified, cookie HttpOnly/Secure/SameSite as appropriate, CSRF protection for mutations. Since this backend does not exist, Junie must not simulate a successful authentication in production. Implement the public UI and explicit integration boundary only until the endpoints are defined and verified.

**NotificationPreferencesModel.ts**

```typescript
export interface NotificationPreferencesModel extends ComponentModel {
    newArticles: boolean;
    newCourses: boolean;
    newLessons: boolean;
    newReviews: boolean;
    contentUpdates: boolean;
    newYoutubeVideos: boolean;
}
```

**SubscriberModel.ts**

```typescript
export type SubscriptionStatus =
    | "pending"
    | "active"
    | "unsubscribed";

export type NotificationPreferencesInput =
    Omit<NotificationPreferencesModel, "id">;

export interface SubscribeInput {
    email: string;
    language: string;
    preferences?: NotificationPreferencesInput;
}

export interface SubscriptionResult {
    accepted: boolean;
}
```

**src/backend/features/subscriptions/models/SubscriberRecordModel.ts**

```typescript
export interface SubscriberModel extends StrapiModel {
    email: string;
    language: LanguageModel;
    status: SubscriptionStatus;
    preferences: NotificationPreferencesModel;
    subscribedAt: string;
    confirmedAt: string | null;
    unsubscribedAt: string | null;
}
```

Collection Subscriber: unique normalized email, language N:1 required, status enum default pending, preferences required single component shared.notification-preferences (boolean per category; default false unless explicitly selected), subscribedAt datetime required, confirmedAt/unsubscribedAt nullable datetime. The subscription UI may offer all notification categories with explicit opt-in; do not infer consent from login or comment registration. Confirm email and provide unsubscribe mechanism. Return a generic response to a subscription request, never disclose existing subscription records. Never allow public list/read/update of subscribers. Email delivery provider, confirmation token persistence, templates and webhook contracts are pending future implementation.

## 13. Personal profile

Profile is a Single Type; its text is translated in ProfileTranslation. Other resources on the old home page remain supported.

**ProfileModel.ts, ProfileTranslationModel.ts**

```typescript
export interface ProfileModel extends StrapiModel {
    name: string;
    photo: MediaModel;
    email: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    youtubeUrl: string | null;
    featuredProject: ProjectModel | null;
    education: EducationModel[];
    experience: ExperienceModel[];
    skills: SkillModel[];
    hobbies: HobbyModel[];
    spokenLanguages: SpokenLanguageModel[];
    translations: ProfileTranslationModel[];
}

export interface ProfileTranslationModel extends TranslationModel {
    credentials: string;
    introduction: string;
    content: RichContent;
    seo: SeoModel | null;
}

export interface LocalizedProfileModel extends
    Omit<ProfileModel, "translations" | "email" | "featuredProject">,
    LocalizedIdentity {
    credentials: string;
    introduction: string;
    content: RichContent;
    seo: SeoModel | null;
    featuredProject: ProjectSummaryModel | null;
}
```

name and photo required; social URLs optional; email optional and private by default; featuredProject N:1 optional; education/experience/skills/hobbies/spokenLanguages repeatable components; translations 1:N. ProfileTranslation: profile N:1 required; language N:1 required; credentials/introduction required text; content Dynamic Zone; seo optional component. Do not confuse the profile contact email with user/subscriber email. A public contact address, if intended, must be expressly authorized as a distinct public field.

**EducationModel.ts, ExperienceModel.ts, SkillModel.ts, HobbyModel.ts**

```typescript
export interface LocalizedLabel {
    languageCode: string;
    title: string;
    description: string | null;
}

export interface EducationModel extends ComponentModel {
    institution: string;
    logo: MediaModel | null;
    startDate: string | null;
    endDate: string | null;
    labels: LocalizedLabel[];
}

export interface ExperienceModel extends ComponentModel {
    organization: string;
    logo: MediaModel | null;
    startDate: string | null;
    endDate: string | null;
    labels: LocalizedLabel[];
}

export interface SkillModel extends ComponentModel {
    key: string;
    icon: MediaModel | null;
    labels: LocalizedLabel[];
}

export interface HobbyModel extends ComponentModel {
    key: string;
    image: MediaModel | null;
    labels: LocalizedLabel[];
}

export interface SpokenLanguageModel extends ComponentModel {
    language: LanguageModel;
    proficiency: string;
}
```

These small repeatable profile components contain invariant institution/org/key/media and localized labels as JSON, avoiding unnecessary independent collections. Their labels have exactly one entry per language code. Invariant fields institution/organization/key required text; dates optional date; media optional single; labels required JSON array. SpokenLanguage uses a relation to Language and required proficiency text (e.g., native, B2, HSK 2); it is distinct from available interface languages. The service can normalize labels into display-ready component DTOs with a single selected title/description; do not send all labels to views. If editors require independent search/publication for these components, discuss a separate content type rather than silently changing the contract.

**Home presentation contract** (frontend-specific: `src/frontend/features/home/models/HomeViewModel.ts`):

```typescript
export interface HomeViewModel {
    profile: LocalizedProfileViewModel;
    latestProjects: ProjectSummaryModel[];
    latestVideos: YoutubeVideoModel[];
}

export interface LocalizedProfileViewModel extends
    Omit<LocalizedProfileModel, "education" | "experience" | "skills" | "hobbies"> {
    education: (Omit<EducationModel, "labels"> & LocalizedLabel)[];
    experience: (Omit<ExperienceModel, "labels"> & LocalizedLabel)[];
    skills: (Omit<SkillModel, "labels"> & LocalizedLabel)[];
    hobbies: (Omit<HobbyModel, "labels"> & LocalizedLabel)[];
}
```

Home guard validates the main profile; optional blocks with no localized label are not rendered. Featured project must be visible and translated; no duplicate MainProject collection. For an optional YouTube outage decide explicitly whether to show its unavailable state; do not silently claim an empty channel.

Migration: credentials, content.header and description[] → ProfileTranslation; skills/hobbies dictionaries → localized labels; schools → education; language proficiency → spokenLanguages; mainproject → featuredProject; recent projects and videos remain independently queried.

## 14. YouTube

**YoutubeVideoModel.ts** — public normalized external video contract.

```typescript
export interface YoutubeVideoModel {
    videoId: string;
    title: string;
    description: string;
    thumbnailUrl: string;
    videoPublishedAt: string;
}
```

**src/backend/features/youtube/models/YoutubeVideoRecordModel.ts**

```typescript
export interface YoutubeVideoRecord extends
    StrapiModel,
    YoutubeVideoModel {
    notificationSentAt: string | null;
}
```

YoutubeVideo collection: videoId unique required, title and description text, thumbnailUrl required URL text, videoPublishedAt required datetime, notificationSentAt nullable datetime. YouTube API results are not Strapi REST results; keep their raw response models backend-only and normalize them. Use videoId as deduplication key. Sending notifications must be idempotent per event and recipient, with retry handling; a single timestamp is not enough to guarantee deduplicated delivery after partial failure. Do not send mail while rendering Astro pages. Synchronization mechanism and mail provider remain pending.

## 15. Strapi content type registry

The following identifiers are agreed **target names** for future Strapi configuration. Use them in mocks and frontend integration configuration; verify them against the real API before deployment. All paths in this table are relative to the Strapi base URL, not Astro routes.

| Content type | UID | REST path | CMS kind | Draft & Publish |
| --- | --- | --- | --- | --- |
| Language | api::language.language | /api/languages | Collection | No |
| Profile | api::profile.profile | /api/profile | Single | Yes |
| ProfileTranslation | api::profile-translation.profile-translation | /api/profile-translations | Collection | Yes |
| Technology | api::technology.technology | /api/technologies | Collection | No |
| Client | api::client.client | /api/clients | Collection | No |
| Project | api::project.project | /api/projects | Collection | Yes |
| ProjectTranslation | api::project-translation.project-translation | /api/project-translations | Collection | Yes |
| Article | api::article.article | /api/articles | Collection | Yes |
| ArticleTranslation | api::article-translation.article-translation | /api/article-translations | Collection | Yes |
| Course | api::course.course | /api/courses | Collection | Yes |
| CourseTranslation | api::course-translation.course-translation | /api/course-translations | Collection | Yes |
| CourseModule | api::course-module.course-module | /api/course-modules | Collection | Yes |
| CourseModuleTranslation | api::course-module-translation.course-module-translation | /api/course-module-translations | Collection | Yes |
| Lesson | api::lesson.lesson | /api/lessons | Collection | Yes |
| LessonTranslation | api::lesson-translation.lesson-translation | /api/lesson-translations | Collection | Yes |
| Exercise | api::exercise.exercise | /api/exercises | Collection | Yes |
| Exam | api::exam.exam | /api/exams | Collection | Yes |
| Question | api::question.question | /api/questions | Collection | Yes |
| Book | api::book.book | /api/books | Collection | No |
| BookAuthor | api::book-author.book-author | /api/book-authors | Collection | No |
| Review | api::review.review | /api/reviews | Collection | Yes |
| ReviewTranslation | api::review-translation.review-translation | /api/review-translations | Collection | Yes |
| Comment | api::comment.comment | /api/comments | Collection | No |
| User | plugin::users-permissions.user | Plugin contract, to verify | Plugin | No |
| Subscriber | api::subscriber.subscriber | /api/subscribers | Collection | No |
| Enrollment | api::enrollment.enrollment | /api/enrollments | Collection | No |
| YoutubeVideo | api::youtube-video.youtube-video | /api/youtube-videos | Collection | No |

Component UIDs: shared.seo; shared.notification-preferences; profile.education; profile.experience; profile.skill; profile.hobby; profile.spoken-language; learning.try-yourself; content.* as specified in Section 6. These are embedded components, not standalone REST collections.

For collection detail, use `/api/<plural-api-id>/<documentId>` when querying by a verified Strapi documentId; public URL slug lookup uses collection filtering, not a fabricated slug endpoint. All Strapi API access by the application uses a least-privilege server-only token, with specifically authorized write flows. CMS public role should not expose records that bypass Astro access, translation, moderation or data projection rules. Draft & Publish and isVisible are separate controls; both must allow public access on the parent, and each translation must be published. Do not request draft content publicly.

## 16. Query and service rules

Use the existing architecture's `buildStrapiQuery`, `serializeStrapiQuery` and centralized HTTP client. For translated parents, adapt the language filter helper to the nested `translations.language.code` path. Do not use the earlier direct language relation example on the parent itself.

### 16.1. List projects in a language

```typescript
const languageFilter = {
    language: {
        code: { $eq: lang },
        isEnabled: { $eq: true },
    },
    publishedAt: { $notNull: true },
};

const query = buildStrapiQuery({
    fields: ["slug", "realizationDate", "isFeatured", "isVisible", "requireLegalAdvice"],
    pagination: { page, pageSize },
    filters: {
        $and: [
            { isVisible: { $eq: true } },
            { translations: languageFilter },
            ...(search ? [{
                translations: {
                    $and: [
                        languageFilter,
                        { title: { $containsi: search } },
                    ],
                },
            }] : []),
        ],
    },
    ordering: ["realizationDate:desc", "documentId:asc"],
    populate: {
        cover: true,
        technologies: {
            populate: { icon: true },
        },
        translations: {
            filters: languageFilter,
            fields: ["title", "subtitle", "description", "publishedAt"],
            populate: { language: true },
        },
    },
});

const endpoint = `projects?${serializeStrapiQuery(query)}`;
```

Set `status=published` for content types with Draft & Publish where supported, and verify publication semantics and deep-filter behavior against the deployed Strapi instance. The filter and nested populate must select the same translated content. Never filter after pagination as the normal approach. If real CMS behavior cannot guarantee matching translated content, query the translation collection with parent filters before pagination or define an authorized custom contract with the backend owner; do not fake totals.

For detail queries include the parent slug filter, request exactly one matching translation, the detail relations, and the required Dynamic Zone population (use the per-component `on` syntax documented by Strapi for nested media). For articles/reviews/courses use the same pattern; nested lessons and modules need equivalent availability rules. Never simply use `populate=*` as a guarantee of all nested relations.

Example service normalization (with a fully validated ProjectModel, not the partial list projection):

```typescript
export function localizeProject(
    project: ProjectModel,
    lang: string,
): LocalizedProjectModel {
    const matches = project.translations.filter(
        (translation) =>
            translation.language.code === lang &&
            translation.language.isEnabled &&
            Boolean(translation.publishedAt),
    );

    if (!project.isVisible || !project.publishedAt || matches.length === 0) {
        throw new NotFoundError("Project is not available in this language");
    }

    if (matches.length !== 1) {
        throw new Error("Duplicate project translations");
    }

    const { translations, ...parent } = project;
    const translation = matches[0];

    if (!translation?.publishedAt) {
        throw new Error("Invalid translation publication date");
    }

    return {
        ...parent,
        repositoryUrl: parent.isPublic ? parent.repositoryUrl : null,
        projectUrl: parent.isPublic ? parent.projectUrl : null,
        requireLegalAdvice: parent.requireLegalAdvice,
        translationDocumentId: translation.documentId,
        translationPublishedAt: translation.publishedAt,
        language: translation.language,
        title: translation.title,
        subtitle: translation.subtitle,
        description: translation.description,
        content: translation.content,
        objectives: translation.objectives,
        seo: translation.seo,
    };
}
```

In production use an explicit allowlist DTO projection, especially for private or unrecognized fields. Use the existing HTTP error classes. List normalizers must work with independently typed list projections, not cast them to full ProjectModel. Only load rich content for detail views. Guard must verify the resulting DTO and render the view with content rather than params:

```astro
<ProjectView project={result.data} />
```

### 16.2. Astro endpoint boundaries

| Astro route | Purpose |
| --- | --- |
| GET /api/[lang]/projects | Paginated ProjectSummaryModel list |
| GET /api/[lang]/projects/[slug] | LocalizedProjectModel |
| GET /api/[lang]/articles | Paginated ArticleSummaryModel list |
| GET /api/[lang]/articles/[slug] | LocalizedArticleModel |
| GET /api/[lang]/courses | Paginated CourseSummaryModel list |
| GET /api/[lang]/courses/[slug] | LocalizedCourseModel, index only for lessons |
| GET /api/[lang]/courses/[slug]/[lesson] | LessonViewData after access check |
| GET /api/[lang]/reviews | Paginated ReviewSummaryModel list |
| GET /api/[lang]/reviews/[slug] | LocalizedReviewModel |
| GET /api/[lang]/profile | LocalizedProfileViewModel |
| GET /api/[lang]/comments/[targetType]/[documentId] | Approved comments for language and target |
| POST /api/[lang]/comments/[targetType]/[documentId] | Create moderated comment |
| POST /api/[lang]/subscriptions | Request email subscription |
| GET /api/youtube/latest | Normalized YoutubeVideoModel[] |

These are target Astro routes, not confirmed Strapi custom endpoints. Authentication, verification, unsubscribe, exam submission, purchase and notification dispatch routes will be specified separately before real implementation.

Every route validates routeParams, queryParams and/or body through Zod. Use the common page, pageSize and search schemas from architecture. Require page >= 1, pageSize >= 1 and enforce a bounded maximum chosen in config; search 1–50 permitted characters. Do not allow arbitrary populate fields from the browser. Validate slug, documentId and targetType. Use `lang` from validated route, never let body or query override it. Use standardized `mainController`, typed services and error handling.

### 16.3. Public page routes

```text
/[lang]
/[lang]/projects
/[lang]/projects/[slug]
/[lang]/articles
/[lang]/articles/[slug]
/[lang]/courses
/[lang]/courses/[slug]
/[lang]/courses/[slug]/[lesson]
/[lang]/reviews
/[lang]/reviews/[slug]
/[lang]/about
/[lang]/subscription
```

Fixed route segments always in English. Preserve legacy blogs and learn links using permanent redirects when equivalent content exists. The site's language switcher uses available published translations. Use SSR for personalized/protected content and mutations; static generation may query public content during build but must only generate existing language/slug pairs. Do not prerender protected course content.

## 17. Implementation and acceptance checklist

Implement by independent feature with the same conventions and use fixtures until API contracts can be verified. No Strapi installation within Astro.

1. Shared Strapi, language, media, SEO, translations and RichContent contracts.
2. Projects and profile; migrate galleries and technology/client relations.
3. Articles and book reviews; map legacy fragments and SEO.
4. Courses, modules, lessons and computed index.
5. Interactive components and assessment contracts; enforce isolation; defer grading and purchases until backend exists.
6. Comment DTOs, validation and moderation interface; backend-only rate limit contract and identity checks.
7. Subscription and authentication boundaries, enrollment authorization.
8. YouTube normalization and future notification integration.

Tests to include:

- Valid translated project shares images, URLs and requireLegalAdvice across languages; parent identity never becomes translation identity.
- Project list and detail return requireLegalAdvice as a boolean (including false); localized objectives is a string, not an array. Course objectives and requirements remain arrays. Missing or incorrectly typed fields are contract errors.
- All project-owned source files follow UpperCamelCase/PascalCase; shared model files are directly in src/common/models/ and use the Model.ts suffix; imports match exact case on Linux.
- Missing/disabled language, unpublished parent/translation and duplicate translation.
- Distinguish 404, empty list, upstream error and invalid payload; verify pagination and language/filter conjunction.
- Unpopulated media or nullable fields are handled without unsafe casts.
- RichContent block order retained, invalid JSON or unknown discriminator detected, malicious links and HTML blocked.
- Lesson ordering and previous/next navigation skip missing translations; paid content and assets not exposed to unauthorized session.
- Question answers, private tests, emails, IP-derived identifiers and unapproved comments never leak.
- Exactly one comment target; valid parent relationship; rate limit cannot be bypassed by parallel requests.
- Subscription does not automatically authenticate; login does not automatically subscribe; confirmation/unsubscribe controls documented.
- Public sitemap and hreflang only contain valid available translations.
- TypeScript strict checks, formatting and build run when project dependencies permit.

### Outstanding integration decisions

The contract is a frontend design, not a verified Strapi deployment. Before enabling production, confirm the precise schemas and payloads, relation permissions, publication rules, media storage, actual enabled languages, comment limits/windows, auth verification/session endpoints, notification provider/consent lifecycle, payment provider and enrollment rules, assessment storage and execution/grade runtimes. If the actual API differs, report the discrepancy and obtain approval before adjusting this document or the architecture.

### Official reference

- Strapi 5 REST API: https://docs.strapi.io/cms/api/rest
- REST parameters: https://docs.strapi.io/cms/api/rest/parameters
- Populate and select: https://docs.strapi.io/cms/api/rest/populate-select
- Sort and pagination: https://docs.strapi.io/cms/api/rest/sort-pagination
