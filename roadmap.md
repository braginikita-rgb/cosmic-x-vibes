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

- [x] Set Rocket × Lildrughill sale countdown to Friday, December 25, 2026, 18:00 Frankfurt time and verify timezone conversion
- [x] Add the standalone Rocket × Lildrughill announcement page at /rocket-lildrughill with the short /ssg link and include both in the static export
- [x] PRE ORDER window with consent checkbox, server-side consent check, teaser confirmation email, Privacy Policy section 5
- [x] Consent migration applied as `drizzle/migrations/0001_presale_queue_consent.sql`; server-only function verified with the service key
- [x] Fix published Worker startup and verify the published PRE ORDER endpoint without creating entries
- [x] Owner added HOSTINGER_MAIL_TOKEN through protected Secrets
- [x] Confirm database uniqueness and atomic single-confirmation reservation; test repeated email, case/space variants and concurrent requests with mocks
- [x] Owner approved the current PRE ORDER publication; 57 tests and build checks passed
- [ ] Real Hostinger delivery remains unverified; GET /api/v1/me returned 403, cause unconfirmed. No real test sends without permission.
- [ ] Manual unsubscribe handling remains an owner operation when requests arrive at info@xxxsoundxxx.com
