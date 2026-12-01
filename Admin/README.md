# Portfolio analytics

Open `https://www.zacklacanna.dev/admin/`. Configure these **Azure App Service application settings**, never source-controlled configuration:

- `Admin__Username`: your chosen username.
- `Admin__Password`: a unique password of at least 16 characters, preferably password-manager generated.
- `Analytics__DataPath`: optional; defaults to `/home/data/portfolio-analytics` in Azure and `.local-data/analytics` locally.

In Azure: PortfolioV2 > Settings > Environment variables > App settings. Add the two credentials, apply, and restart if prompted. No GitHub secret or frontend environment variable is needed. Missing credentials or a short password disables login with HTTP 503; there is no default account. Do not paste credentials into chat. Changing either credential invalidates existing admin sessions.

Cookie authentication: HttpOnly, Secure in production, SameSite Strict, eight-hour absolute expiry. Login has a global limit of ten requests per five minutes. POST endpoints require same-origin Origin headers; login uses JSON only. API data requires the admin scheme. The HTML/JS shell is public but contains no visit data. Admin responses are no-store and noindex. Encryption keys persist beside the telemetry, outside the public web root.

Collection covers the React portfolio: page views, sections visible for at least 1.5 seconds, experience/project detail opens, and link clicks including resume links. It respects DNT and GPC and excludes authenticated admin activity unless the administrator explicitly enables test browsing. Test traffic is marked server-side and shown separately from real visitor totals. It also records coarse browser/OS families, primary language, UTM medium/campaign/content, 25% scroll milestones, and estimated foreground-tab time by section or card. It does not collect resume viewer page activity, legacy site activity, real names, raw IPs, or verified country/city. Session storage identifies browser-tab visits; counts are estimates, not unique people. Referral hosts and optional `utm_source` provide attribution (e.g. `https://www.zacklacanna.dev/?utm_source=linkedin`). Browsers and `noreferrer` links may hide referrers.

Daily JSONL files have a 1 MB/day write cap and a rolling 90-day retention period, pruned on the next write. Records and keys survive normal deployments via Azure's persistent `/home` storage. Back these up privately if required. This first version assumes a single App Service worker. Before scaling out, replace the file store and in-process rate limits with shared storage and distributed limits. No paid service has been provisioned.

Run `python3 scripts/check-analytics.py` after `dotnet build ZackV2.csproj`. The integration check runs an isolated local host with temporary credentials/data and verifies authorization, login, CSRF rejection, collection, privacy, retention, restart persistence, logout, credential rotation, and unconfigured login.

## Dashboard workflow

The dashboard auto-refreshes every 15 seconds while visible. Collection status shows the last received event in the selected date period (visitor or test). To test your own clicks while signed in, enable **my test browsing**, open the portfolio using the provided link, interact with it, and view **My test traffic**. Disable test browsing when finished. Browser DNT/GPC and blockers still prevent collection in test mode. Test mode is scoped to this hostname and the authenticated admin session; it cannot be activated by an anonymous visitor.

Visit journeys show up to 100 recent daily anonymous visit IDs, source/medium/campaign/content, referral host, coarse browser/OS/language, timezone, entry and last viewed item, scroll milestones, visible time, and a chronological page/section/card/link timeline. Search journeys by source, project, or device. Old records remain readable and show Unknown for newly added fields. No identity, employer, or recruiting intent is inferred. Resume and contact metrics are outbound link clicks, not proof of a download, read, or inquiry. Foreground-tab time is an estimate, not attention; blocked or lost final events undercount it. Session IDs remain tab-scoped and daily hashed, without cross-browser or cross-device linking.

The campaign link builder creates public UTM labels for posts, job applications, or resumes. Do not put personal names or contact details in campaign labels. Run `node scripts/check-analytics-client.mjs` to verify the client collector and dashboard auto-refresh/test-mode behavior without a browser.
