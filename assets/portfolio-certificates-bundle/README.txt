Portfolio certificate assets bundle
====================================

certificates/ contains original uploaded certificate files.
previews/ contains optimized WEBP previews for cards/ticker UI.
certificates-manifest.json contains reviewed titles, issuers, types, and dates as printed.

Important:
- Android Bug Bounty and Ultimate JavaScript Strings documents explicitly state they are course-completion validations, not certifications. Keep that distinction in the UI.
- UniHack date is preserved exactly as printed (12/11/2026); do not infer date format.
- The uploaded COVID-19 vaccination certificate was intentionally excluded because it is a personal health document and is not appropriate for a public portfolio.
- Do not expose certificate IDs, QR codes, or personal identifiers in ticker text. Full originals should only be opened by user action.
