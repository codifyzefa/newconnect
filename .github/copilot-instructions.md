# Copilot / AI Agent Instructions for `zoom` (Zoom-clone)

This file gives concise, actionable guidance for AI coding agents working in this repository.

**Project Summary**
- Built with Next.js (app router), TypeScript, Tailwind CSS and shadcn-style UI primitives.
- Uses Clerk for auth and Stream (getstream) Video SDK for real-time video and calls.
- App is organized under the `app/` directory (Next.js 13+ app router). UI primitives live in `components/ui`.

**Important files & directories**
- `app/` : Next.js app routes and nested `layout.tsx` files (app router). See `app/(auth)` and `app/(root)` for guarded/public sections.
- `components/` : Reusable components. Many are client components (look for `"use client"`).
- `components/ui/` : Design-system primitives (button, input, card, dialog). Follow these patterns when adding UI.
- `providers/StreamClientProvider.tsx` : Stream client integration — primary integration point for video SDK.
- `actions/stream.actions.ts` : Helper actions for call/session behavior — search for usages before changing.
- `hooks/` : Data-fetch hooks (`useGetCalls.ts`, `useGetCallById.ts`) — follow naming & return shapes.
- `middleware.ts` : Global Next middleware (used for routing/auth checks). Review before changing routing behavior.
- `tailwind.config.ts` & `app/globals.css` : Tailwind setup and Stream CSS overrides — editing affects global styles.
- `next.config.mjs` : Next.js configuration.
- `package.json` : Common scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.

**Environment & Secrets**
- Required env vars (see `README.md`):
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
  - `NEXT_PUBLIC_STREAM_API_KEY`, `STREAM_SECRET_KEY`
- Do not hardcode secrets. Follow existing `.env` usage in README.

**Architecture & patterns you must know**
- App-router layout: pages are nested via folders and `layout.tsx`. Add new feature routes inside `app/` with route segment folders and a `page.tsx`.
- Client vs Server components: files with `"use client"` are client components. Many UI pieces and Stream integrations must run client-side.
- Provider pattern: `StreamClientProvider` wraps app to supply Stream client — modify usage only if you understand Stream SDK lifecycle.
- Hooks: prefer the repo's `useX` hooks for data fetching and mutations to keep consistent caching/shape.
- UI primitives: use `components/ui/*` for consistent theming and accessibility instead of ad-hoc components.

**Common developer workflows**
- Start dev server: `npm install` then `npm run dev` (Next runs on `localhost:3000`).
- Build for production: `npm run build` then `npm run start`.
- Linting: `npm run lint`.

**What to search for before changes**
- `Stream` / `stream` / `StreamClientProvider` — to identify video integration points.
- `Clerk` / `clerk` — to find auth flows and protected routes (also in `app/(auth)` pages).
- `"use client"` — to verify component runtime environment (client vs server).

**Examples of in-repo guidance**
- To add a new meeting page: create `app/new-meeting/page.tsx` and, if needed, a `layout.tsx` and use existing `components/MeetingSetup.tsx` for device setup.
- To modify call lifecycle: update `actions/stream.actions.ts` and `providers/StreamClientProvider.tsx` together — tests are manual; keep API key handling unchanged.
- To add a new UI control: create the primitive in `components/ui/` and use it across `components/*` for consistency.

**Restrictions & gotchas**
- Avoid moving Stream provider into a server component — Stream SDK usage is client-side.
- Do not change middleware routing without checking `app/(auth)` and Clerk usage.
- Many components assume Tailwind utility classes and global CSS overrides in `app/globals.css`.

If anything above is unclear or you'd like more examples (small PRs demonstrating patterns), tell me which area to expand. Ready to iterate.
