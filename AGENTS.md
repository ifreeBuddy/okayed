<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent Operating Rules

## 1. Source of Truth & Scope Lock
* Treat `prompt.md` as the sole specification for architecture, folder structure, and features, and `design.md` as the sole specification for UI, layout, and styling.
* **Zero Scope Creep:** Never add unrequested features, extra pages, billing/payment logic, or unapproved third-party libraries.
* **Strict Design Adherence:** Never deviate from `design.md`. Use only the defined hex tokens, `8px` spacing scale, border radii (`rounded-lg` / `rounded-full`), and exact screen layouts. Do not invent new color palettes, gradients, or heavy shadows.

---

## 2. Modular Component Architecture
* **Never Build Monolithic Files:** Do not cram an entire page, state machine, and UI markup into a single `page.tsx` file. Keep pages thin—compose them from focused components.
* **Reuse Before Creating:** Before building a new UI element, check `src/components/ui/` (`Button`, `Badge`, `Modal`, `Input`) and feature folders (`src/components/dashboard/`, `src/components/review/`).
* **Single Responsibility:** Extract any UI block exceeding ~80 lines or any reusable visual pattern (status pills, pin markers, upload dropzones, modal dialogs) into its own dedicated component file with typed props.
* **Separation of Concerns:** Keep database queries in `src/db/`, storage/auth helpers in `src/lib/`, validation schemas in `src/lib/validators.ts`, and pure UI rendering inside `src/components/`.

---

## 3. Code Commenting Standards
* **Describe Actual Implementation Only:** Write comments that explain *what the code does* and *why* (e.g., percentage coordinate normalization, presigned URL expiration rules, Neon S3 path-style requirement).
* **No Prompt Artifacts:** Never copy, quote, or reference user prompts, chat instructions, or planning notes inside code comments (e.g., never write `// User asked for zero-login review` or `// Step 2 from prompt`).
* **No Noise Comments:** Do not write comments that merely restate the line below them (e.g., avoid `// Set loading to true` above `setLoading(true)`). Keep comments concise, technical, and placed only where logic is non-obvious.

---

## 4. Stack-Specific Guardrails
* **Neon Object Storage:** Always initialize `S3Client` with `forcePathStyle: true` and `requestChecksumCalculation: "WHEN_REQUIRED"`. Never pass `ACL` parameters in upload commands. Serve private files exclusively via short-lived presigned URLs.
* **Download Lock Enforcement:** Only generate a presigned download `GET` URL in `/api/review/[token]` when `lock_download` is `false` or `status === "approved"`.
* **Creator vs. Client Auth:** Protect `/dashboard` and creator APIs with Neon Managed Better Auth (`src/proxy.ts` and server session checks). Keep `/r/[token]` and `/api/review/[token]` completely accessible without login.
* **Type Safety:** Run TypeScript in strict mode. Validate all incoming API request bodies and file sizes (max 20 MB) with Zod (`src/lib/validators.ts`) before touching the database or storage.


