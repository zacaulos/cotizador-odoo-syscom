# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 16 App Router project for a Syscom/Odoo quoting workflow.

- `src/app/page.tsx`: main application page and UI entry point.
- `src/app/layout.tsx`: root layout and app metadata.
- `src/app/globals.css`: global Tailwind/CSS styles.
- `src/app/api/syscom/products/route.ts`: Syscom product search API bridge.
- `public/`: static assets served from the site root.
- `PROYECTO_COTIZADOR.md`: product and architecture notes.

Keep feature code under `src/app` until a shared module is justified. Use the `@/*` TypeScript path alias for imports from `src`.

## Build, Test, and Development Commands

- `npm run dev`: start the local Next.js development server.
- `npm run build`: create a production build and validate Next.js output.
- `npm run start`: serve the production build locally.
- `npm run lint`: run ESLint with Next.js core web vitals and TypeScript rules.

Use `npm` because this repository includes `package-lock.json`.

## Coding Style & Naming Conventions

Write TypeScript and React components with strict type checking enabled. Use 2-space indentation, named exports for reusable helpers, and clear camelCase identifiers. React component files should use PascalCase when components are split out, while App Router files must keep Next.js names such as `page.tsx`, `layout.tsx`, and `route.ts`.

This project uses Next.js 16. Before changing framework APIs, routing behavior, or file conventions, read the relevant guide in `node_modules/next/dist/docs/` and follow any deprecation notes.

## Testing Guidelines

No test framework is configured yet. For now, run `npm run lint` and `npm run build` before submitting changes. When adding tests, prefer colocated `*.test.ts` or `*.test.tsx` files near the code they cover, and document the new test command in `package.json` and this guide.

## Commit & Pull Request Guidelines

Recent history uses short, imperative commit subjects, for example `Initial commit: Cotizador Web architecture and API bridge`. Keep commits focused and describe the user-visible change or integration touched.

Pull requests should include a concise summary, validation steps run, linked issue or task context, and screenshots for UI changes. Call out any new environment variables or integration behavior.

## Security & Configuration Tips

Keep secrets in `.env.local`; do not commit credentials. The Syscom API route expects `SYSCOM_BASE_URL`, `SYSCOM_CLIENT_ID`, and `SYSCOM_CLIENT_SECRET`. Validate error handling around external services and avoid logging access tokens or customer quote data.
