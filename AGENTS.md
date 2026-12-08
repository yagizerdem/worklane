## Development Rules

- Do not add unnecessary comments.
- Keep the code clean and readable.
- Do not introduce new testing frameworks.
- Do not left unused test files and other unnecessary files after writing code.
- File naming convention is kebab-case, is a spesific framework enforces use other cases otherwise use kebab-case.
- Use lower camel case for variable and function names.
- Use PascalCase for class and react component names.
- Use the path aliases defined in `tsconfig.json` (e.g. `@components/...`, `@lib/...`, `@models/...`, `@app/...`) for imports instead of relative paths like `./` or `../`.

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
