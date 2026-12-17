# Roadmap

- [x] Replace network-based prerender with in-process page rendering for the external hosting build

- [x] Fix repeated publication connection failure and verify all nine routes through TanStack's temporary preview-server startup path

- [x] Correct SSR dependency bundling and verify the publication error

- [x] Update tour poster and April dates/venues everywhere
- [x] Add bilingual postponement blog announcement dated October 18, 2026
- [x] Verify schedule rules and public pages

- [x] Add Legal Notice page from the supplied document
- [x] Add Privacy Policy page from the supplied document
- [x] Add bilingual FAQ page
- [x] Add all three links to the footer
- [x] Verify pages, links, language switch, layout, and build
- [x] Add Terms and Refund Policy from the supplied document
- [x] Verify the refund page, footer link, mobile layout, and build

- [x] Set Rocket × Lildrughill sale countdown to December 19 and verify
- [x] Confirm exact sale time: December 19, 00:00 Moscow time
- [x] Verify countdown timezone conversion
- [x] PRE ORDER window with consent checkbox, server-side consent check, teaser confirmation email, Privacy Policy section 5
- [x] Consent migration applied as `drizzle/migrations/0001_presale_queue_consent.sql`; server-only function verified with the service key
- [ ] Published site answered 500 on every page (server bundle called createRequire); fixed in `vite.config.ts`, verified in a local Worker — goes live with the owner's next publish
- [ ] Owner adds the `HOSTINGER_MAIL_TOKEN` secret (Project Settings → Secrets); until then PRE ORDER signups are saved and no confirmation is sent
- [ ] Unsubscribe requests arrive by email at info@xxxsoundxxx.com and are handled by hand: set `presale_queue.unsubscribed_at` for that address
- [ ] xxxsoundxxx.com answers `/api/presale-queue` with the site HTML (no live API there) — PRE ORDER there depends on the published Lovable URL
- [ ] Publish — waiting for the owner's explicit command; afterwards rebuild and upload the static copy to Hostinger
- [ ] First real confirmation email — waiting for DNS verification of notify.xxxsoundxxx.com (NS ns3.lovable.cloud, ns4.lovable.cloud)
- [ ] After publishing: propose revoking browser access to the old `join_presale_queue` function (needs owner approval)
