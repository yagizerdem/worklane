## Development Rules

- Do not add unnecessary comments.
- Keep the code clean and readable.
- Do not introduce new testing frameworks.
- Do not left unused test files and other unnecessary files after writing code.
- File naming convention is kebab-case, is a spesific framework enforces use other cases otherwise use kebab-case.
- Use lower camel case for variable and function names.
- Use PascalCase for class and react component names.
- Use the path aliases defined in `tsconfig.json` (e.g. `@components/...`, `@lib/...`, `@models/...`, `@app/...`) for imports instead of relative paths like `./` or `../`.
- Colocate components with the module they belong to. A component used by only one module (e.g. auth) goes in a `components` folder at that module's level (e.g. `src/app/auth/components/login-form.tsx`, imported as `@app/auth/components/...`). Only components shared across modules go in `src/components` (`src/components/ui` for shadcn primitives). When a module component starts being used by another module, move it to `src/components`.
- Navigate between internal pages without a full page reload: use `<Link>` from `next/link` for clickable links and `useRouter` from `next/navigation` (`router.push`, `router.replace`, `router.back`) for programmatic navigation. In Server Actions use `redirect` from `next/navigation`. Never use `window.location`, `location.href` or a plain `<a>` tag for internal routes; plain `<a>` is only for external URLs.

## Design Rules

- All UI must be mobile-first and mobile-friendly. Write base styles for the smallest screen and add larger layouts with Tailwind breakpoint prefixes (`sm:`, `md:`, `lg:`); do not design for desktop first and patch mobile with `max-*` overrides.
- Every page must work at a 320px viewport width without horizontal scrolling.
- Interactive elements (buttons, links, inputs) must have touch targets of at least 44x44px and must not rely on hover alone.
- Use responsive typography and spacing, and respect safe-area insets on devices with notches.

## API Route Rules

- Every API route handler (`src/app/api/**/route.ts`) must be wrapped with `withErrorHandler` from `@lib/with-error-handler`. Do not write try/catch blocks for error responses inside handlers; throw an `AppError` (e.g. `AppError.badRequest(...)`, `AppError.notFound(...)`) and let the wrapper turn it into a response.
- Every API route must return a body of type `IApiResponse<T>` from `@auxiliary/api-response`. Build it with the `ApiResponse` helpers (e.g. `ApiResponse.ok(data)`, `ApiResponse.created(data)`) and use its `httpStatusCode` as the response status.

## Commit guidelines

- Write meaningful commit messages.
- Follow the project's commit message conventions.
- Test your changes before committing.
- Do not commit unfinished or broken code.
- Write commit messages in English.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
