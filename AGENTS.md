# Personal Website — Project Agent Instructions

## Project Overview

This is a new personal website for Brayan Téllez Cruz, built from scratch using Astro, React and TypeScript.

The previous website is used exclusively as a visual, functional and content reference.

The new application must follow the architecture, content models and visual specifications defined in the project documentation.

## Mandatory Documentation

Before planning or implementing any functionality, read:

- `docs/DESIGN_AND_STYLE.md`
- `docs/STRAPI_MODELS.md`
- `docs/DESIGN_AND_STYLE.md`

These documents are the authoritative project specifications.

Do not modify their requirements without explicit approval.

## Technology Stack

- Astro
- React
- TypeScript
- CSS
- Zod
- Strapi 5 REST API
- Node.js
- npm

Use compatible dependency versions.

Do not introduce additional frameworks or unnecessary dependencies.

## Project Scope

Build the Astro application from scratch.

The application is responsible for:

- Public pages and layouts.
- Frontend components.
- Astro API endpoints.
- Content localization.
- Validation and error handling.
- Communication with Strapi.
- Authentication and authorization integration.
- SEO and responsive design.

Strapi is an external service that has not been implemented yet.

Do not create, install or configure Strapi itself.

## Development Requirements

- Follow the feature-based directory structure defined in the architecture document.
- Implement shared models according to STRAPI_MODELS.md.
- Follow all visual requirements defined in DESIGN_AND_STYLE.md.
- Use Astro for routing, rendering and SEO.
- Use React only when client-side interactivity is necessary.
- Use explicit, typed fixtures while Strapi is unavailable.
- Keep mock data isolated from production integrations.
- Never invent undocumented API contracts.
- Never expose private credentials to the browser.

## Code Conventions

- All code, identifiers, filenames, comments, technical errors and logs must be written in English.
- All fixed URL segments must be in English.
- Use four spaces for indentation.
- Use double quotes and semicolons.
- Use strict TypeScript.
- Avoid any and unnecessary type assertions.
- Keep code modular, maintainable and easy to navigate.
- Do not duplicate shared models, functions, validations or styles.

## Visual Requirements

The new website must preserve the visual identity of the previous version as described in DESIGN_AND_STYLE.md.

Do not introduce a different visual identity.

Use the established color palette, typography, components, themes and responsive patterns.

Support Spanish, English and Chinese content.

## Implementation Workflow

1. Read the mandatory documentation.
2. Inspect the current project state.
3. Identify the requirements for the requested implementation phase.
4. Present an implementation plan.
5. Implement only the approved phase.
6. Verify formatting, TypeScript and build compatibility.
7. Report results and pending requirements.

Do not implement unrelated features.

## Restrictions

- Do not modify the Strapi backend.
- Do not invent functional authentication, payment or notification integrations.
- Do not expose private information.
- Do not modify project specifications without approval.
- Do not create Git commits or push changes unless explicitly requested.
- Report missing requirements before making significant architectural decisions.
