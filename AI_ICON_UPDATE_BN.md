# RogiLipi V6 — AI Icon Update

Base: RogiLipi_V6_Royal_AI_Local_QA_Preview.zip. This is a local preview, not a production release.
- Four provider buttons now have distinct embedded, locally drawn SVG brand-style icons. Official SVG artwork could not be downloaded because network access was unavailable. These are approximations, not verified official logos.
- Existing provider names, data-action, disabled state and AI handoff remain unchanged. No external image requests are added.
- The existing gold-cross and case-hero WebP bytes are embedded in their existing image tags; original files remain. Browser assertions check successful image decoding.
- Premium CSS version and public shell cache version bumped consistently. No database or patient-storage changes.
- 100/100 automated tests pass. Chromium local fallback checks four icon styles, image loads, 22 categories, 190 entries, case search, custom disease, Submit visibility, six panels and no horizontal overflow at 320–820px.
- Full React build, live login, Supabase, actual AI handoff, sync and production security checks remain unverified. Existing Local QA report limitations still apply. Use synthetic cases only until security validation.
