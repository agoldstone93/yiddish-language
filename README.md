This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

1. Run `npm install`

1. Run the development server:

    ```bash
    npm run dev
    # or
    yarn dev
    # or
    pnpm dev
    # or
    bun dev
    ```

1. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Decap CMS (Admin)

The CMS configuration is managed in a single file: [public/admin/config.yml](public/admin/config.yml)

### Local Development (with Decap local backend)

```bash
npm run dev
npx decap-server   # in another terminal
```

- `config.base.yml` (tracked) holds the real CMS config with `local_backend: false`
- `config.local.yml` (gitignored) only contains `local_backend: true`
- The script `scripts/switch-decap-config.mjs` merges these into `config.yml` (gitignored)
- Decap CMS reads `/admin/config.yml`

### Testing Production Mode Locally

```bash
npm run dev:prod
```

This copies `config.base.yml` to `config.yml` (no local backend) so you can test Netlify Identity.

### Notes

- Edit `public/admin/config.base.yml` for any CMS changes
- Keep `public/admin/config.yml` out of git (it’s generated)
- `config.local.yml` is optional; if missing, prod mode is used

## Testing

Strategy: a testing **trophy**, not a pyramid. This is a static, content-driven site, so the risks are the grammar engine and the YAML content, not UI plumbing.

1. **Static analysis (base):** TypeScript, ESLint and `next build` run in CI. The build statically generates every page, so it catches broken pages.
2. **Unit tests:** only for pure logic with many edge cases (`src/lib/grammar/*`, `searchNormalise`). Prefer table-driven `it.each`.
3. **Integration tests (largest layer):**
   - Data-driven tests over the real content, e.g. `src/lib/content.test.ts` validates every verb, noun and category in one place.
   - Component tests via Testing Library that assert user-visible behaviour (e.g. `VerbSearch`). Only for components with real interaction.
4. **E2E (very thin, not yet added):** at most a few Playwright smoke tests, added only if a regression slips past everything above.

Guidelines:

- Test behaviour and invariants, not implementation. Don't test constants, re-exports or trivial getters.
- Prefer one data-driven test over many hand-written cases.
- When fixing a bug, add a test that pins it.
- Don't write tests for `pages/` just for coverage; `next build` covers them.
- Coverage is a guide for `src/lib`, not a goal for UI.

```bash
npm run test:run        # run once
npm run test:coverage   # with v8 coverage
```

## Contributing

If you'd like to contribute to this repository, feel free to open a pull request or get in touch if you have any questions.
