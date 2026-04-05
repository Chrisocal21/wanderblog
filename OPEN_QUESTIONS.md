# Wanderblog — Open Questions

> Unresolved decisions that need answers before or during the build. Resolve these early — several affect architecture.

---

## Resolve Before Writing Code

**These are deferred for now — build works standalone without them:**

- [ ] **Does she have a domain?** Build works on localhost/Vercel preview domain. Configure custom domain when ready.
- [ ] **What email address should notification emails come from?** Email integration comes later. Mock for now.
- [ ] **Does she have an existing subscriber list to import?** If migrating from WordPress, handle during backend setup.

---

## Product Decisions

- [ ] **How many photos per post typically?** A few casual shots vs. full travel galleries of 20+ changes how the gallery block needs to behave.
- [ ] **Should readers be able to browse by trip?** Dedicated trip pages (all posts from Japan 2026 in one place) are valuable but add Phase 2 complexity.
- [ ] **Does she want a visible subscriber count on the homepage?** Some bloggers like "Join 500 readers" social proof. Others find it embarrassing when the number is small.

---

## Design Questions (Mostly Answered)

- [x] **What's the blog's visual identity?** Default provided with customizable brand colors and theme (light/dark/auto).
- [x] **Light mode or dark mode?** Both supported, user-selectable.
- [ ] **How prominent should the subscribe form be?** Subtle footer vs. modal popup vs. sticky banner — these have very different conversion rates and very different feels.
- [ ] **Does she want an About page?** Standard for a personal blog. Start as static page, make editable in Phase 2.

---

## Technical Unknowns

- [ ] **What's the expected image volume per post?** Affects R2 storage planning and whether Cloudflare Image Resizing is worth enabling at launch.
- [ ] **Does she need a custom 404 / error page?** Small detail but worth noting before handoff.

---

## Post-Launch Questions

- [ ] **What happens if Resend hits the free tier limit (3k emails/month)?** At what subscriber count does she need to upgrade? Plan for this before it happens.
- [ ] **Who handles domain renewal?** Make sure it's not set to auto-expire.
- [ ] **What's the backup plan for D1 data?** Cloudflare doesn't offer D1 backups out of the box — worth setting up a periodic export to R2.

---

## Answered Questions

| Question | Decision | When |
|---|---|---|
| What's the stack? | React + Vite + Tailwind + CF Workers + D1 + R2 + Resend + BlockNote | Session 1 |
| What block editor? | BlockNote (better React support than EditorJS) | Session 1 |
| Auth approach? | Cloudflare Access (magic link) — configured per deployment | Session 1 |
| Who owns hosting? | Chris owns infrastructure, she just writes | Session 1 |
| Email provider? | Resend (free tier, domain email support) — configured later | Session 1 |
| Comments at launch? | No — adds moderation overhead, Phase 3 at earliest | Session 1 |
| Admin route? | `/admin` (path-based, simpler than subdomain) | Pre-build |
| Double opt-in? | Yes — build it right from the start | Pre-build |
| Autosave location? | Browser localStorage for development, D1 for production | Pre-build |
| Trip tag required? | Optional field | Pre-build |
| Theme support? | Light + Dark + Auto (system preference), user-customizable | Pre-build |
| Development approach? | Standalone with localStorage first, backend integration later | Pre-build |
