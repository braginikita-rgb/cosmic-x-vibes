<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep active tour dates and venues in `src/data/shows.ts` and reuse them in the blog and concert listings so reschedules stay consistent.
- Store newly supplied app media as files in `public/media` (the site is also hosted outside Lovable, where Lovable Assets URLs do not load) and use responsive variants to keep page downloads small.
- Bundle all SSR dependencies with `ssr.noExternal: true` during builds because the published Worker cannot resolve npm packages at runtime; leave development resolution to Vite so CommonJS dependencies work in preview.
- Build the server with the `workerd` resolve condition (`ssr.resolve.conditions` in `vite.config.ts`) because Node builds of packages such as react-dom/server call `createRequire` at start-up, which makes every published page answer 500.
- Prerender static pages in `scripts/mirror-static-output.mjs` by calling the built server entry in-process (TanStack prerender stays disabled) because external hosting build environments refuse connections to a temporary local server; add new routes to its page list.
- An artist whose tickets are not on sale yet gets `saleStartsAt` in `src/data/shows.ts`; the countdown and queue button read it, so opening sales means removing it and adding `ticketUrl`s.
- The presale queue posts only to the `/api/presale-queue` route (logic in `src/lib/presale-queue.ts`, real database and mail calls in `presale-queue.server.ts`), which requires consent and saves through the service-role-only `join_presale_queue_consented` function; the browser never calls the database directly, so consent cannot be skipped, and the externally hosted static copy calls the published Lovable URL.
- The PRE ORDER confirmation is sent from the owner's Hostinger mailbox (`hostinger-mail.server.ts`, token in the `HOSTINGER_MAIL_TOKEN` secret) because the Lovable sender domain cannot be verified; `presale-confirmation.ts` reserves the one send per entry in the database first (`reserve_presale_confirmation` / `complete_presale_confirmation`) so parallel or repeated signups never send twice. Other emails keep the Lovable setup.
- A database change that needs the owner's approval is drafted in `sql/`, applied unchanged through the migration tool once approved and then removed from `sql/`, because one database serves both preview and the published site.
