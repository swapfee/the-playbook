# The Playbook

Next.js 16 App Router application for The Playbook trading education presentation.

## Project structure

- `app/layout.tsx` - Root document, global stylesheet, metadata, and viewport settings
- `app/page.tsx` - Presentation route, loaded client-side for browser-dependent charts and effects
- `src/App.tsx` - Existing presentation slides, contents, and navigation
- `src/components/` - Reusable menus, visual effects, and chart components
- `src/data/` - Presentation chart datasets
- `src/index.css` - Tailwind CSS v4 and presentation styles
- `next.config.ts` - Next.js development-origin and response-header configuration
- `postcss.config.mjs` - Tailwind CSS v4 PostCSS integration
- `package.json` - Next.js development, production, typecheck, and formatting scripts
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Commands

- `pnpm dev` - Start the Next.js development server
- `pnpm check` - Run TypeScript checks
- `pnpm build` - Create the production build
- `pnpm start` - Serve the production build
- `pnpm format` - Format with oxfmt

## Styling and behavior

Tailwind CSS v4 is loaded through `@tailwindcss/postcss`; global presentation styles and theme tokens are in `src/index.css`. Keep the presentation's existing Raleway typography, layout, content, and interaction behavior intact when making changes. The presentation and its chart components are intentionally client-side because they use browser APIs and TradingView Lightweight Charts. Chart setup belongs in effects after the container mounts and must clean up observers, listeners, and chart instances.
