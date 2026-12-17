# Google Analytics 4

Measurement ID: `G-041DLEE65F`. The shared Next.js root layout renders `AnalyticsConsent`, covering all current public routes and future `/blog/[slug]` articles without per-page code.

`next/script` loads the Google tag once, after hydration and only after analytics consent. No GA/GTM request is made before acceptance or after a saved decline. The small consent UI is the only visible addition; existing sections, forms, links, styles and content are unchanged. Choices expire after 180 days. Storage failures leave tracking off unless the visitor explicitly accepts in the current document. Analytics settings allows withdrawal, disables the property immediately, clears its first-party cookies, and reloads to unload Google listeners. Cross-tab choice changes reload other tabs.

Consent Mode v2 starts with all four purposes denied, then grants analytics storage only. Google signals and ad personalization are disabled. No custom form values or user identifiers are sent. The Google tag still receives normal usage and technical data after acceptance. Review the site's privacy notice, GA data retention and data-sharing settings for your business and audience; code alone cannot certify legal compliance. In GA Enhanced Measurement, disable **Form interactions** and **Site search** if form metadata or search terms should not be collected. Never put personal information in page URLs or titles.

The supplied `GTM-K8D7L5HB` container is deliberately not loaded: this implementation installs GA directly and the repository contained no existing Google trackers. The supplied GTM snippet did not configure the measurement ID. Do not add the container or another GA integration alongside this one. Its account configuration and any tags injected by hosting or external services must be checked separately on the live site.

## Required GA property setting

In GA Admin → Data streams → choose the web stream for **khamsangtrek.in** → Enhanced measurement → gear → Page views → Show advanced settings, enable **Page changes based on browser history events**, and keep **Page loads** enabled. Labels may vary slightly in the current UI.

GA owns both initial page views and history-based navigation tracking. There is intentionally no manual route-change `page_view` sender, preventing double counting. This account setting cannot be enabled through repository changes. Confirm there is no additional GTM tag or connected tag sending page views to the same property.

## Deploy and verify

1. Deploy this checkout to the existing Vercel project that serves `https://khamsangtrek.in`. These local changes do not update production until deployed. No analytics environment variables are required.
2. Check the stream's measurement ID is `G-041DLEE65F` and enable the history setting above.
3. Open a fresh private browser window with tracking extensions disabled. In DevTools → Network, filter for `googletagmanager` and `collect`. Before choosing consent there should be no Google analytics requests. Decline: there should still be none. Reload: the decline should persist.
4. Open Analytics settings and accept. Expect one `gtag/js?id=G-041DLEE65F` script and a GA `g/collect` request containing `tid=G-041DLEE65F` and `en=page_view`. Google may batch events, so inspect payloads as well as request URLs. No `gtm.js?id=GTM-K8D7L5HB` should load from this implementation.
5. Open [Tag Assistant](https://tagassistant.google.com/), connect the live domain and accept analytics in that debug browser. Confirm one Google tag for this measurement ID and consent showing analytics granted, advertising purposes denied.
6. Visit Home, About, Services, a service detail, Blog, an article and Contact. Test direct loads, navigation, refresh, and browser Back/Forward. In GA → Admin → DebugView, verify exactly one `page_view` for each actual page navigation, with the expected `page_location` and title. Clicking an anchor within a page should not create a new page view. Use GA Realtime to confirm active visitors; normal reports can take 24–48 hours.
7. Withdraw via Analytics settings → Decline analytics. The page reloads, `_ga` and `_ga_041DLEE65F` cookies should disappear, and subsequent page navigation must produce no GA requests. Check another open tab also stops tracking.
8. Test on mobile and desktop, including existing contact forms. Blocking analytics must never prevent navigation or form use.

Automated checks: `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm build`. Automated local tests cannot prove delivery into the live GA property or inspect its account settings.

References: [Next.js script loading](https://nextjs.org/docs/app/guides/scripts), [Google basic consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode), [GA single-page navigation](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications).
